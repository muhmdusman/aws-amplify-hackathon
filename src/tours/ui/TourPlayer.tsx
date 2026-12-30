"use client";
/**
 * Guided tour player: one idea per step, one visual change per sentence.
 * Desktop: scene left, narration right. Phone: scene on top, narration below.
 */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { readProgress, updateLessonProgress } from "@/lib/progress";
import { SceneView } from "../render/SceneView";
import { cueTime, isVisible } from "../engine";
import { beatTimes, SECTIONS, UNITS, type Section, type Tour, type TourStep } from "../schema";
import { getScene } from "../scenes";
import { createStageStore, StageContext, useReducedMotionSync, useStage, useStageApi, useStageClock, type StageStore } from "../stage";
import { fill, langPath, LANG_INFO, type Lang } from "@/i18n";
import { useLang } from "@/i18n/LangProvider";
import { explainLines, type NarrationPhrases, type Part } from "../narration";
import { LawCard } from "./LawCard";

export const SECTION_LABEL: Record<Section, string> = {
  what: "What is it?",
  see: "See it happen",
  how: "How it works",
  law: "The rule",
  where: "Where you see it",
  try: "Now you try",
  recap: "Recap",
};

interface Nav {
  slug: string;
  title: string;
  /** In this page's language when that lesson is translated, else the English page. */
  href: string;
}

function stepState(tour: Tour, step: TourStep, tryParams: Record<string, number> | null) {
  const scene = getScene(tour.scene);
  const params = { ...scene.defaults, ...step.params, ...(step.section === "try" && tryParams ? tryParams : {}) };
  return { sceneId: tour.scene, cue: step.cue, params, view: step.view, stage: step.stage, timeScale: step.timeScale, orbit: step.section === "try", t: 0 };
}

export function beatAt(times: number[], t: number): number {
  let i = 0;
  for (let k = 0; k < times.length; k++) if (t + 1e-6 >= times[k]) i = k;
  return i;
}

export function TourPlayer({ tour, prev, next, lessonNumber, total }: { tour: Tour; prev: Nav | null; next: Nav | null; lessonNumber: number; total: number }) {
  const store = useMemo<StageStore>(() => createStageStore(stepState(tour, tour.steps[0], null)), [tour]);
  useStageClock(store);
  useReducedMotionSync(store);
  return (
    <StageContext.Provider value={store}>
      <Player tour={tour} prev={prev} next={next} lessonNumber={lessonNumber} total={total} />
    </StageContext.Provider>
  );
}

function Player({ tour, prev, next, lessonNumber, total }: { tour: Tour; prev: Nav | null; next: Nav | null; lessonNumber: number; total: number }) {
  const api = useStageApi();
  const [index, setIndex] = useState(0);
  const [tryParams, setTryParams] = useState<Record<string, number> | null>(null);
  const [symbol, setSymbol] = useState<number | null>(null);
  const step = tour.steps[index];
  const times = useMemo(() => beatTimes(step), [step]);
  const beat = useStage((s) => beatAt(times, s.t));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const unit = UNITS.find((u) => u.id === tour.unit)!;
  const { lang, dict } = useLang();
  const P = dict.player;

  // A link can open one step: /learn/<tour>?step=<step id>. Read after hydration,
  // because the page is prerendered at its first step.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("step");
    const i = id ? tour.steps.findIndex((x) => x.id === id) : -1;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from the URL, an outside source, once after hydration
    if (i > 0) setIndex(i);
  }, [tour]);

  // Keep the address bar on the current step, so it can be shared (no extra history entries).
  useEffect(() => {
    const url = new URL(window.location.href);
    if (index === 0) url.searchParams.delete("step");
    else url.searchParams.set("step", step.id);
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [index, step.id]);

  const [readAloud, setReadAloud] = useReadAloud();
  const [speaking, setSpeaking] = useState<Part | null>(null);
  const voice = useVoiceStatus(lang);
  useNarration(step, beat, times, readAloud, dict.narration, setSpeaking, lang);
  // While a symbol is explained aloud, it lights up in the formula and the scene, as if tapped.
  const shownSymbol = speaking?.startsWith("symbol-") ? Number(speaking.slice(7)) : symbol;

  // Step change: reset the stage for this step.
  useEffect(() => {
    const s = api.getState();
    s.set({ ...stepState(tour, step, tryParams), epoch: s.epoch + 1, playing: true });
    updateLessonProgress(tour.id, { tourStep: index + 1, tourSteps: tour.steps.length, ...(step.section === "recap" ? { completedAt: new Date().toISOString() } : {}) });
    // Each step starts at its heading, not where the last step was scrolled to.
    panelRef.current?.scrollTo({ top: 0 });
    if (firstRender.current) firstRender.current = false;
    else headingRef.current?.focus({ preventScroll: true });
    // tryParams is applied on entering the try step only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, tour, step, index]);

  // What is shown and highlighted follows the current sentence (beat).
  useEffect(() => {
    const show = [...step.show, ...step.beats.slice(0, beat + 1).flatMap((b) => b.show ?? [])];
    const sym = shownSymbol !== null ? step.law?.symbols[shownSymbol] : undefined;
    const highlight = sym ? sym.highlight : (step.beats[beat]?.highlight ?? step.highlight ?? []);
    api.getState().set({ show: sym ? [...show, ...sym.highlight] : show, highlight });
    const v = step.beats[beat]?.view;
    if (v) api.getState().set({ view: v, epoch: api.getState().epoch + 1 });
  }, [api, step, beat, shownSymbol]);

  const go = useCallback(
    (i: number) => {
      setSymbol(null);
      setIndex(Math.max(0, Math.min(tour.steps.length - 1, i)));
    },
    [tour.steps.length],
  );
  const replay = useCallback(() => {
    const s = api.getState();
    s.set({ t: 0, playing: true, epoch: s.epoch + 1 });
  }, [api]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [role=slider], [contenteditable]")) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === " " && !el.closest("button, a")) {
        e.preventDefault();
        api.getState().set({ playing: !api.getState().playing });
      } else if (e.key === "r" || e.key === "R") replay();
      else return;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [api, go, index, replay]);

  const sectionIndex = SECTIONS.indexOf(step.section);
  const isLast = index === tour.steps.length - 1;

  return (
    <main id="main" className="grid h-[calc(100dvh-3.5rem)] grid-rows-[minmax(0,44fr)_auto_minmax(0,56fr)] overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(380px,460px)] lg:grid-rows-[minmax(0,1fr)_auto]" data-tour={tour.id} data-step={step.id} data-steps={tour.steps.length}>
      <section className="relative min-h-0 bg-bg lg:col-start-1 lg:row-start-1" aria-label={P.animation}>
        {/* The 2D canvas draws at once; three.js loads after the first tap or key press, or 6 s, so a phone stays responsive while the page starts. */}
        <SceneView label={step.alt} defer="interaction" />
        {/* While "Read aloud" describes the picture, the description is shown too. */}
        {speaking === "picture" && (
          <p className="pointer-events-none absolute inset-x-3 bottom-3 mx-auto max-w-xl rounded-xl bg-ink/85 px-3 py-2 text-center text-[15px] text-bg" aria-hidden="true" data-testid="picture-caption">
            {step.alt}
          </p>
        )}
      </section>

      <Toolbar onReplay={replay} />

      <aside className="flex min-h-0 flex-col border-line bg-surface lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-s" aria-label={P.lesson}>
        <header className="border-b border-line px-4 pb-3 pt-3 lg:px-5">
          <p className="hidden text-sm text-ink-2 sm:block">
            <Link href={langPath(lang, "/learn")} className="underline-offset-2 hover:underline">
              {fill(P.unit, { n: unit.n, title: dict.units[unit.id] })}
            </Link>{" "}
            · {fill(P.lessonOf, { n: lessonNumber, total })}
          </p>
          <h1 className="font-display text-lg font-extrabold leading-tight lg:text-2xl">{tour.title}</h1>
          <Progress tour={tour} index={index} onGo={go} />
        </header>

        <div ref={panelRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 lg:px-5" id="tour-panel">
          {/* The step heading stays in view while the sentences scroll under it. */}
          <div className="sticky top-0 z-10 -mx-4 bg-surface px-4 pb-1 pt-3 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-2.5 after:bg-linear-to-b after:from-surface after:to-transparent lg:-mx-5 lg:px-5 lg:pt-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-accent" data-testid="section-label">
                {sectionIndex + 1}. {dict.sections[step.section]}
              </p>
              <StepActions readAloud={readAloud} onReadAloud={setReadAloud} stepTitle={step.title} />
            </div>
            <h2 ref={headingRef} tabIndex={-1} className="mt-0.5 font-display text-xl font-extrabold leading-tight outline-none lg:text-2xl">
              {step.title}
            </h2>
          </div>
          <Beats step={step} current={beat} times={times} />
          {readAloud && voice === "no" && (
            <p className="mt-2 rounded-xl bg-surface-2 px-3 py-2 text-sm text-ink-2" role="status">
              {fill(P.noVoice, { language: LANG_INFO[lang].name })}
            </p>
          )}
          <StepExtras tour={tour} step={step} symbol={shownSymbol} onSymbol={setSymbol} tryParams={tryParams} onTryParams={setTryParams} next={next} speaking={speaking} />
        </div>

        <nav className="flex items-center gap-2 border-t border-line px-4 py-3 lg:px-5" aria-label={P.stepNav}>
          {index > 0 ? (
            <button type="button" className="min-h-11 rounded-xl border border-line px-4 font-semibold hover:bg-surface-2" onClick={() => go(index - 1)}>
              {P.back}
            </button>
          ) : prev ? (
            <Link href={prev.href} className="min-h-11 content-center rounded-xl border border-line px-4 font-semibold hover:bg-surface-2">
              {P.prevLesson}
            </Link>
          ) : (
            <span />
          )}
          <span className="mx-auto text-sm text-ink-2" aria-live="polite" data-testid="step-counter">
            {fill(P.stepOf, { n: index + 1, total: tour.steps.length })}
          </span>
          {!isLast ? (
            <button type="button" className="min-h-11 rounded-xl bg-accent px-5 font-semibold text-accent-ink hover:opacity-90" onClick={() => go(index + 1)} data-testid="next-step">
              {P.next}
            </button>
          ) : next ? (
            <Link href={next.href} className="min-h-11 content-center rounded-xl bg-accent px-5 font-semibold text-accent-ink">
              {P.nextLesson}
            </Link>
          ) : (
            <Link href={langPath(lang, "/learn")} className="min-h-11 content-center rounded-xl bg-accent px-5 font-semibold text-accent-ink">
              {P.allLessons}
            </Link>
          )}
        </nav>
      </aside>
    </main>
  );
}

const READ_KEY = "nodal.readAloud";
const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";

/** The read-aloud choice, kept in this browser. Off on the server, so the first render matches. */
function useReadAloud(): [boolean, (on: boolean) => void] {
  const subscribe = useCallback((cb: () => void) => {
    window.addEventListener("nodal:readaloud", cb);
    window.addEventListener("storage", cb);
    return () => {
      window.removeEventListener("nodal:readaloud", cb);
      window.removeEventListener("storage", cb);
    };
  }, []);
  const on = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return canSpeak() && window.localStorage.getItem(READ_KEY) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );
  const set = useCallback((v: boolean) => {
    try {
      if (v) window.localStorage.setItem(READ_KEY, "1");
      else window.localStorage.removeItem(READ_KEY);
    } catch {
      // Storage blocked: the choice lasts for this page only.
    }
    window.dispatchEvent(new Event("nodal:readaloud"));
  }, []);
  return [on, set];
}

/**
 * Reads each sentence aloud as it lights up. While a sentence is still being
 * read, the animation waits at the start of the next one, so words and
 * pictures stay in step at any reading speed.
 */
/** The best voice this device has for a language, if any. */
export function voiceFor(lang: Lang): SpeechSynthesisVoice | null {
  const code = LANG_INFO[lang].speech.toLowerCase();
  const base = code.split("-")[0];
  const voices = window.speechSynthesis.getVoices?.() ?? [];
  return voices.find((v) => v.lang?.toLowerCase().replace("_", "-") === code) ?? voices.find((v) => v.lang?.toLowerCase().startsWith(base)) ?? null;
}

function useNarration(step: TourStep, beat: number, times: number[], on: boolean, phrases: NarrationPhrases, onPart: (p: Part | null) => void, lang: Lang) {
  const api = useStageApi();
  const playing = useStage((s) => s.playing);
  useEffect(() => {
    if (!on || !canSpeak()) {
      api.getState().set({ holdAt: null });
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const text = beat === 0 ? `${step.title}. ${step.beats[0].text}` : step.beats[beat]?.text;
    if (!text) return;
    // After the last sentence, explain what the picture shows and what each card means.
    const queue: { text: string; part: Part | null }[] = [{ text, part: null }, ...(beat === step.beats.length - 1 ? explainLines(step, phrases) : [])];
    const hold = times[beat + 1] ?? null;
    api.getState().set({ holdAt: hold });
    const release = () => {
      if (api.getState().holdAt === hold) api.getState().set({ holdAt: null });
    };
    let i = 0;
    let stopped = false;
    let current: SpeechSynthesisUtterance | null = null;
    let safety = 0;
    const speakItem = () => {
      if (stopped) return;
      if (i >= queue.length) {
        onPart(null);
        return;
      }
      const first = i === 0;
      const item = queue[i++];
      let finished = false;
      const done = () => {
        if (finished || stopped) return;
        finished = true;
        window.clearTimeout(safety);
        if (first) release(); // the sentence is done: the animation may go on
        speakItem();
      };
      // The direction marks that keep "0.5 m" in order on screen mean nothing to a voice.
      const u = new SpeechSynthesisUtterance(item.text.replace(/[\u2066-\u2069]/g, ""));
      u.lang = LANG_INFO[lang].speech;
      const voice = voiceFor(lang);
      if (voice) u.voice = voice;
      u.onend = done;
      u.onerror = done;
      current = u;
      onPart(item.part);
      synth.speak(u);
      // Some devices have no voice and never fire onend: never wait longer than a slow reader would
      // (and not at all while paused).
      const wait = () => (api.getState().playing ? done() : (safety = window.setTimeout(wait, 1000)));
      safety = window.setTimeout(wait, 2000 + item.text.split(/\s+/).length * 600);
    };
    speakItem();
    return () => {
      stopped = true;
      window.clearTimeout(safety);
      if (current) {
        current.onend = null;
        current.onerror = null;
      }
      synth.cancel();
      api.getState().set({ holdAt: null });
      onPart(null);
    };
  }, [api, on, step, beat, times, phrases, onPart, lang]);
  // Pause and Play also pause and resume the voice.
  useEffect(() => {
    if (!on || !canSpeak()) return;
    if (playing) window.speechSynthesis.resume();
    else window.speechSynthesis.pause();
  }, [on, playing]);
}

/** Read aloud, and copy a link to this exact step. */
/** Whether this device has a voice for the language: "unknown" until it lists its voices (some load late). */
function useVoiceStatus(lang: Lang): "yes" | "no" | "unknown" {
  return useSyncExternalStore(
    (cb) => {
      if (!canSpeak()) return () => {};
      window.speechSynthesis.addEventListener?.("voiceschanged", cb);
      return () => window.speechSynthesis.removeEventListener?.("voiceschanged", cb);
    },
    () => (!canSpeak() || !(window.speechSynthesis.getVoices?.() ?? []).length ? "unknown" : voiceFor(lang) ? "yes" : "no"),
    () => "unknown",
  );
}

function StepActions({ readAloud, onReadAloud, stepTitle }: { readAloud: boolean; onReadAloud: (on: boolean) => void; stepTitle: string }) {
  const { dict } = useLang();
  const P = dict.player;
  const [copied, setCopied] = useState(false);
  const speakable = useSyncExternalStore(
    () => () => {},
    canSpeak,
    () => false,
  );

  const copy = async () => {
    const href = window.location.href;
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
    } catch {
      window.prompt(P.copyPrompt, href);
    }
    window.setTimeout(() => setCopied(false), 2000);
  };
  const btn = "grid h-9 w-9 place-items-center rounded-lg text-ink-2 hover:bg-surface-2 hover:text-ink";
  return (
    <div className="flex shrink-0 items-center gap-1">
      {speakable && (
        <button type="button" className={`${btn} ${readAloud ? "bg-accent text-accent-ink hover:bg-accent hover:text-accent-ink" : ""}`} aria-pressed={readAloud} onClick={() => onReadAloud(!readAloud)} title={readAloud ? P.stopReading : P.readAloud}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
            <path d="M15.5 9a4 4 0 0 1 0 6" />
            <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
          </svg>
          <span className="sr-only">{P.readAloud}</span>
        </button>
      )}

      <button type="button" className={btn} onClick={copy} title={P.copyLink}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
          <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
        </svg>
        <span className="sr-only">{fill(P.copyLinkTo, { title: stepTitle })}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? P.linkCopied : ""}
      </span>
      {copied && (
        <span className="text-xs font-semibold text-success" aria-hidden="true">
          {P.copied}
        </span>
      )}
    </div>
  );
}

function Progress({ tour, index, onGo }: { tour: Tour; index: number; onGo: (i: number) => void }) {
  const { dict } = useLang();
  const current = tour.steps[index].section;
  return (
    <nav aria-label={dict.player.steps} className="mt-3">
      <ol className="flex gap-1">
        {tour.steps.map((s, i) => (
          <li key={s.id} className="flex-1">
            <button
              type="button"
              onClick={() => onGo(i)}
              aria-current={i === index ? "step" : undefined}
              aria-label={fill(dict.player.stepButton, { n: i + 1, title: s.title, section: dict.sections[s.section] })}
              title={s.title}
              className={`block h-2.5 w-full rounded-full transition-colors ${i < index ? "bg-accent" : i === index ? "bg-grab ring-2 ring-accent" : "bg-line hover:bg-ink-2"}`}
            />
          </li>
        ))}
      </ol>
      {/* Phones show the current section in the step heading instead. */}
      <p className="mt-1.5 hidden justify-between text-xs text-ink-2 sm:flex" aria-hidden="true">
        {SECTIONS.map((sec) => (
          <span key={sec} className={sec === current ? "font-semibold text-ink" : ""}>
            {dict.sections[sec]}
          </span>
        ))}
      </p>
    </nav>
  );
}

function Beats({ step, current, times }: { step: TourStep; current: number; times: number[] }) {
  const api = useStageApi();
  const { dict } = useLang();
  const list = useRef<HTMLOListElement>(null);
  // Keep the sentence being animated in view on small screens.
  useEffect(() => {
    const el = list.current?.children[current] as HTMLElement | undefined;
    if (current > 0 && el) el.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [current]);
  return (
    <ol ref={list} className="mt-2 flex flex-col gap-2" aria-label={dict.player.explanation}>
      {step.beats.map((b, i) => (
        <li key={i} className="scroll-mt-24">
          <button
            type="button"
            onClick={() => api.getState().set({ t: times[i] + 0.001, playing: true })}
            className={`w-full rounded-xl border-s-4 px-3 py-2 text-start text-[17px] leading-relaxed transition-colors ${
              i === current ? "border-grab bg-grab/10 text-ink" : i < current ? "border-line text-ink" : "border-transparent text-ink-2"
            }`}
            aria-current={i === current ? "true" : undefined}
          >
            <Rich text={b.text} terms={step.terms.map((t) => t.word)} />
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Bold the first mention of each newly defined term. */
function Rich({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  // Word edges that work in any script (\b only knows Latin letters).
  const re = new RegExp(`(?<![\\p{L}\\p{M}])(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{M}])`, "iu");
  const m = re.exec(text);
  if (!m) return <>{text}</>;
  return (
    <>
      {text.slice(0, m.index)}
      <strong>{m[0]}</strong>
      {text.slice(m.index + m[0].length)}
    </>
  );
}

function StepExtras({
  tour,
  step,
  symbol,
  onSymbol,
  tryParams,
  onTryParams,
  next,
  speaking,
}: {
  tour: Tour;
  step: TourStep;
  symbol: number | null;
  onSymbol: (i: number | null) => void;
  tryParams: Record<string, number> | null;
  onTryParams: (p: Record<string, number>) => void;
  next: Nav | null;
  speaking: Part | null;
}) {
  const box = useRef<HTMLDivElement>(null);
  const { lang, dict } = useLang();
  const P = dict.player;
  // The card being read aloud is outlined and kept in view.
  const mark = (part: string, prefix = false) => ((prefix ? speaking?.startsWith(part) : speaking === part) ? " ring-2 ring-grab ring-offset-2 ring-offset-surface" : "");
  useEffect(() => {
    if (!speaking || speaking === "picture") return;
    const key = speaking.startsWith("goal-") ? "goals" : speaking.startsWith("symbol-") ? "law" : speaking;
    box.current?.querySelector(`[data-part="${key}"]`)?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [speaking]);
  return (
    <div ref={box} className="mt-4 flex flex-col gap-3">
      {step.terms.length > 0 && (
        <dl className="flex flex-col gap-2">
          {step.terms.map((t, i) => (
            <div key={t.word} data-part={`term-${i}`} className={`rounded-xl bg-surface-2 px-3 py-2${mark(`term-${i}`)}`}>
              <dt className="text-sm font-semibold text-accent">{fill(P.newWord, { word: t.word })}</dt>
              <dd className="text-[15px]">{t.meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      {step.example && (
        <p data-part="example" className={`rounded-xl border border-line px-3 py-2 text-[15px]${mark("example")}`}>
          <span className="font-semibold">{P.example} </span>
          {step.example}
        </p>
      )}
      {step.misconception && (
        <div data-part="mixup" className={`rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-[15px]${mark("mixup")}`} role="note" aria-label={P.mixUp}>
          <p className="font-semibold">{P.mixUp}</p>
          {/* SVG marks, not ✗/✓ characters: some phone fonts lack those glyphs. */}
          <p className="mt-1 flex gap-2">
            <svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-warn" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
            <span>
              <span className="sr-only">{P.wrong} </span>
              {step.misconception.wrong}
            </span>
          </p>
          <p className="mt-1 flex gap-2">
            <svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8.5l3.2 3.2L13 4.8" />
            </svg>
            <span>
              <span className="sr-only">{P.right} </span>
              {step.misconception.right}
            </span>
          </p>
        </div>
      )}
      {step.law && (
        <div data-part="law" className={`rounded-2xl${mark("law")}`}>
          <LawCard law={step.law} active={symbol} onHover={onSymbol} />
        </div>
      )}
      {step.examples && (
        <ul className="grid gap-2">
          {step.examples.map((e, i) => (
            <li key={e.title} data-part={`ex-${i}`} className={`rounded-xl border border-line px-3 py-2${mark(`ex-${i}`)}`}>
              <p className="font-semibold">{e.title}</p>
              <p className="text-[15px] text-ink-2">{e.text}</p>
            </li>
          ))}
        </ul>
      )}
      {step.section === "try" && step.controls && (
        <div data-part="try" className={`rounded-2xl${mark("try")}`}>
          <TryControls step={step} tryParams={tryParams} onTryParams={onTryParams} />
        </div>
      )}
      {step.section === "try" && step.goals && step.goals.length > 0 && (
        <div data-part="goals" className={`rounded-2xl${mark("goal-", true)}`}>
          <Challenges tourId={tour.id} goals={step.goals} />
        </div>
      )}
      {step.readouts.length > 0 && <Readouts ids={step.readouts} />}
      {step.takeaways && (
        <ol className="flex flex-col gap-2" aria-label={P.takeaways}>
          {step.takeaways.map((k, i) => (
            <li key={k} data-part={`take-${i}`} className={`flex gap-3 rounded-xl bg-surface-2 px-3 py-2 text-[16px]${mark(`take-${i}`)}`}>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent font-bold text-accent-ink" dir="ltr">
                {i + 1}
              </span>
              <span>{k}</span>
            </li>
          ))}
        </ol>
      )}
      {step.quiz && (
        <div data-part="quiz" className={`rounded-2xl${mark("quiz")}`}>
          <Quiz quiz={step.quiz} />
        </div>
      )}
      {step.section === "recap" && (
        <details className="rounded-xl border border-line px-3 py-2 text-[15px]">
          <summary className="cursor-pointer font-semibold">{P.sources}</summary>
          <p className="mt-2 text-ink-2">{P.simplifies}</p>
          <ul className="ms-5 list-disc text-ink-2">
            {tour.simplifications.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="mt-2 text-ink-2">{P.checkedAgainst}</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {tour.sources.map((src) => (
              <li key={src.url}>
                <a href={src.url} className="font-semibold text-accent underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                  {src.title}
                </a>
                <span className="text-ink-2"> · {src.usedFor}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
      {step.section === "recap" && (
        <p className="text-[15px] text-ink-2">
          {next ? (
            <>
              {P.nextUp}{" "}
              <Link className="font-semibold text-accent underline" href={next.href}>
                {next.title}
              </Link>
            </>
          ) : (
            <Link className="font-semibold text-accent underline" href={langPath(lang, "/learn")}>
              {P.backToAll}
            </Link>
          )}
        </p>
      )}
    </div>
  );
}

function TryControls({ step, tryParams, onTryParams }: { step: TourStep; tryParams: Record<string, number> | null; onTryParams: (p: Record<string, number>) => void }) {
  const api = useStageApi();
  const params = useStage((s) => s.params);
  const { dict } = useLang();
  const set = (id: string, v: number) => {
    const p = { ...(tryParams ?? {}), [id]: v };
    onTryParams(p);
    const s = api.getState();
    s.set({ params: { ...s.params, [id]: v }, t: 0, epoch: s.epoch + 1, playing: true });
  };
  return (
    <div className="flex flex-col gap-3 rounded-2xl border-2 border-grab/70 p-3">
      <p className="text-[16px] font-semibold" data-testid="suggestion">
        {fill(dict.player.tryThis, { text: step.suggestion ?? "" })}
      </p>
      {step.controls!.map((c) =>
        c.kind === "range" ? (
          // The label points at the slider by id: wrapping both in one <label> labelled the <output> instead.
          <div key={c.id} className="flex flex-col gap-1">
            <span className="flex justify-between text-[15px] font-semibold">
              <label htmlFor={`try-${c.id}`}>{c.label}</label>
              <output htmlFor={`try-${c.id}`} dir="ltr">
                {params[c.id]?.toFixed(c.decimals)} {c.unit}
              </output>
            </span>
            <input
              id={`try-${c.id}`}
              type="range"
              className="lab-range"
              min={c.min}
              max={c.max}
              step={c.step}
              value={params[c.id] ?? c.min}
              style={{ ["--fill" as string]: `${(((params[c.id] ?? c.min) - c.min) / (c.max - c.min)) * 100}%` }}
              onChange={(e) => set(c.id, Number(e.target.value))}
              aria-valuetext={`${params[c.id]?.toFixed(c.decimals)} ${c.unit}`}
            />
          </div>
        ) : (
          <fieldset key={c.id}>
            <legend className="text-[15px] font-semibold">{c.label}</legend>
            <div className="mt-1 flex flex-wrap gap-1" role="radiogroup" aria-label={c.label}>
              {c.options.map((o) => (
                <button key={o.value} type="button" role="radio" aria-checked={params[c.id] === o.value} onClick={() => set(c.id, o.value)} className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${params[c.id] === o.value ? "bg-accent text-accent-ink" : "bg-surface-2"}`}>
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
        ),
      )}
    </div>
  );
}

type Goal = NonNullable<TourStep["goals"]>[number];
export const goalMet = (g: Goal, v: number | undefined) => v !== undefined && !Number.isNaN(v) && (g.min === undefined || v >= g.min) && (g.max === undefined || v <= g.max);

/** Challenges already met for a tour, read from this browser's progress (updates when progress changes). */
function useStoredGoals(tourId: string): number[] {
  const subscribe = useCallback((cb: () => void) => {
    window.addEventListener("nodal:progress", cb);
    window.addEventListener("storage", cb);
    return () => {
      window.removeEventListener("nodal:progress", cb);
      window.removeEventListener("storage", cb);
    };
  }, []);
  const snap = useSyncExternalStore(
    subscribe,
    () => (readProgress()[tourId]?.goalsDone ?? []).join(","),
    () => "",
  );
  return useMemo(() => (snap ? snap.split(",").map(Number) : []), [snap]);
}

/** "Now you try" challenges: each is met once its readout reaches the target, and stays met. */
function Challenges({ tourId, goals }: { tourId: string; goals: Goal[] }) {
  const values = useStage((s) => s.readouts);
  const stored = useStoredGoals(tourId);
  const metNow = goals.map((g, i) => (goalMet(g, values[g.readout]) ? i : -1)).filter((i) => i >= 0);
  const newly = metNow.filter((i) => !stored.includes(i)).join(",");
  // Saving is the only side effect; the saved list then flows back through useStoredGoals.
  useEffect(() => {
    if (newly) updateLessonProgress(tourId, { goalsDone: newly.split(",").map(Number) });
  }, [newly, tourId]);
  const done = new Set([...stored, ...metNow]);
  const { dict } = useLang();
  const P = dict.player;
  return (
    <section className="rounded-2xl border border-line p-3" aria-labelledby="goals-title" data-testid="challenges">
      <p id="goals-title" className="font-semibold">
        {P.challenges}{" "}
        <span className="text-sm font-normal text-ink-2" aria-live="polite">
          {fill(P.challengesDone, { done: done.size, total: goals.length })}
        </span>
      </p>
      <ul className="mt-2 flex flex-col gap-2">
        {goals.map((g, i) => {
          const ok = done.has(i);
          return (
            <li key={g.text} className="flex items-start gap-2 text-[15px]" data-done={ok ? "true" : "false"}>
              <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${ok ? "goal-pop border-success bg-success text-white" : "border-line"}`} aria-hidden="true">
                {ok && (
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8.5l3.2 3.2L13 4.8" />
                  </svg>
                )}
              </span>
              <span>
                {g.text}
                <span className="sr-only">{` ${ok ? P.goalDone : P.goalNotDone}`}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Readouts({ ids }: { ids: string[] }) {
  const sceneId = useStage((s) => s.sceneId);
  const values = useStage((s) => s.readouts);
  const defs = getScene(sceneId).readouts;
  const { dict, tl } = useLang();
  return (
    <dl className="grid grid-cols-2 gap-2" aria-label={dict.player.readings} data-testid="readouts">
      {ids.map((id) => {
        const d = defs[id];
        const v = values[id];
        return (
          <div key={id} className="rounded-xl bg-surface-2 px-3 py-2">
            <dt className="text-xs text-ink-2">{tl(d.label)}</dt>
            <dd className="font-display text-lg font-semibold" dir="ltr">
              {v === undefined ? "…" : Number.isFinite(v) ? v.toFixed(d.decimals) : dict.player.never} {d.unit}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function Quiz({ quiz }: { quiz: NonNullable<TourStep["quiz"]> }) {
  const [pick, setPick] = useState<string | null>(null);
  const { dict } = useLang();
  return (
    <section className="rounded-2xl border border-line p-3" aria-label={dict.player.quiz}>
      <p className="text-sm text-ink-2">{dict.player.quiz}</p>
      <p className="font-semibold">{quiz.question}</p>
      <div className="mt-2 flex flex-col gap-1.5" role="radiogroup" aria-label={quiz.question}>
        {quiz.options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={pick === o.id} onClick={() => setPick(o.id)} className={`rounded-xl border px-3 py-2 text-start ${pick === o.id ? (o.id === quiz.correctId ? "border-success bg-success/10" : "border-warn bg-warn/10") : "border-line"}`}>
            {o.text}
          </button>
        ))}
      </div>
      {pick && (
        <p className="mt-2 text-[15px]" aria-live="polite">
          <strong>{pick === quiz.correctId ? dict.player.yes : dict.player.notQuite} </strong>
          {quiz.why}
        </p>
      )}
    </section>
  );
}

const SPEEDS = [1, 0.5, 0.25];
const speedLabel = (v: number) => (v === 1 ? "1×" : v === 0.5 ? "½×" : "¼×");

const KEY = [
  { tone: "force", name: "force", swatch: "bg-force" },
  { tone: "velocity", name: "velocity", swatch: "bg-vel" },
  { tone: "accel", name: "acceleration", swatch: "bg-acc" },
] as const satisfies readonly { tone: string; name: "force" | "velocity" | "acceleration"; swatch: string }[];

function Toolbar({ onReplay }: { onReplay: () => void }) {
  const api = useStageApi();
  const playing = useStage((s) => s.playing);
  const speed = useStage((s) => s.speed);
  const sceneId = useStage((s) => s.sceneId);
  const cue = useStage((s) => s.cue);
  const params = useStage((s) => s.params);
  const show = useStage((s) => s.show);
  const { dict } = useLang();
  const P = dict.player;
  // The colour key lists only the kinds of arrow this step shows. Several moments
  // are sampled, because an arrow can start at zero length (a cart at rest).
  const key = useMemo(() => {
    const scene = getScene(sceneId);
    const def = scene.cues[cue] ?? { duration: Infinity };
    const tones = new Set<string>();
    for (const t of [0, 0.5, 1, 2, 3, 5, 8])
      for (const p of scene.frame(cueTime(t, def), params, cue).prims) if (p.k === "arrow" && isVisible(p, show)) tones.add(p.tone);
    return KEY.filter((k) => tones.has(k.tone));
  }, [sceneId, cue, params, show]);
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-y border-line bg-surface px-3 py-2 sm:gap-2 lg:col-start-1 lg:row-start-2 lg:border-b-0" role="toolbar" aria-label={P.controls}>
      {/* Phones show icons only so the controls and colour key fit on one row; the text stays as the accessible name. */}
      <button type="button" className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg bg-surface-2 px-2.5 font-semibold sm:px-3" onClick={() => api.getState().set({ playing: !playing })} aria-pressed={!playing}>
        <svg viewBox="0 0 24 24" className="h-5 w-5 sm:hidden" aria-hidden="true" fill="currentColor">
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
        </svg>
        <span className="sr-only sm:not-sr-only">{playing ? P.pause : P.play}</span>
      </button>
      <button type="button" className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg bg-surface-2 px-2.5 font-semibold sm:px-3" onClick={onReplay}>
        <svg viewBox="0 0 24 24" className="h-5 w-5 sm:hidden" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
          <path d="M4 4.5V9h4.5" />
        </svg>
        <span className="sr-only sm:not-sr-only">{P.replay}</span>
      </button>
      {/* Phones: one button that steps through the speeds. Wider screens: all three at once. */}
      <button
        type="button"
        className="min-h-10 min-w-11 rounded-lg bg-surface-2 px-2 text-sm font-semibold sm:hidden"
        dir="ltr"
        onClick={() => api.getState().set({ speed: SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length] })}
        aria-label={fill(P.speedTap, { speed: speedLabel(speed) })}
      >
        {speedLabel(speed)}
      </button>
      <div className="hidden rounded-lg bg-surface-2 p-0.5 sm:flex" role="radiogroup" aria-label={P.speed} dir="ltr">
        {SPEEDS.map((v) => (
          <button key={v} type="button" role="radio" aria-checked={speed === v} onClick={() => api.getState().set({ speed: v })} className={`min-h-9 rounded-md px-2.5 text-sm font-semibold ${speed === v ? "bg-accent text-accent-ink" : ""}`}>
            {speedLabel(v)}
          </button>
        ))}
      </div>
      {key.length > 0 && (
        <ul className="ms-auto flex items-center gap-2 text-xs sm:gap-3 sm:text-sm" aria-label={P.colourKey}>
          {key.map((k) => (
            <li key={k.tone} className="flex items-center gap-1 sm:gap-1.5">
              <span className={`h-1.5 w-3 rounded-full sm:w-5 ${k.swatch}`} aria-hidden="true" />
              {P[k.name]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
