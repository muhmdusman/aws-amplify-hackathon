"use client";
/**
 * Guided tour player: one idea per step, one visual change per sentence.
 * Desktop: scene left, narration right. Phone: scene on top, narration below.
 */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { updateLessonProgress } from "@/lib/progress";
import { SceneView } from "../render/SceneView";
import { beatTimes, SECTIONS, UNITS, type Section, type Tour, type TourStep } from "../schema";
import { getScene } from "../scenes";
import { createStageStore, StageContext, useReducedMotionSync, useStage, useStageApi, useStageClock, type StageStore } from "../stage";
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
  const firstRender = useRef(true);
  const unit = UNITS.find((u) => u.id === tour.unit)!;

  // Step change: reset the stage for this step.
  useEffect(() => {
    const s = api.getState();
    s.set({ ...stepState(tour, step, tryParams), epoch: s.epoch + 1, playing: true });
    updateLessonProgress(tour.id, { tourStep: index + 1, tourSteps: tour.steps.length, ...(step.section === "recap" ? { completedAt: new Date().toISOString() } : {}) });
    if (firstRender.current) firstRender.current = false;
    else headingRef.current?.focus({ preventScroll: true });
    // tryParams is applied on entering the try step only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, tour, step, index]);

  // What is shown and highlighted follows the current sentence (beat).
  useEffect(() => {
    const show = [...step.show, ...step.beats.slice(0, beat + 1).flatMap((b) => b.show ?? [])];
    const sym = symbol !== null ? step.law?.symbols[symbol] : undefined;
    const highlight = sym ? sym.highlight : (step.beats[beat]?.highlight ?? step.highlight ?? []);
    api.getState().set({ show: sym ? [...show, ...sym.highlight] : show, highlight });
    const v = step.beats[beat]?.view;
    if (v) api.getState().set({ view: v, epoch: api.getState().epoch + 1 });
  }, [api, step, beat, symbol]);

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
    <main id="main" className="grid h-[calc(100dvh-3.5rem)] grid-rows-[minmax(0,44fr)_auto_minmax(0,56fr)] overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(380px,460px)] lg:grid-rows-[minmax(0,1fr)_auto]" data-tour={tour.id} data-step={step.id}>
      <section className="relative min-h-0 bg-bg lg:col-start-1 lg:row-start-1" aria-label="Animation">
        <SceneView label={step.alt} />
      </section>

      <Toolbar onReplay={replay} />

      <aside className="flex min-h-0 flex-col border-line bg-surface lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-s" aria-label="Lesson">
        <header className="border-b border-line px-4 pb-3 pt-3 lg:px-5">
          <p className="hidden text-sm text-ink-2 sm:block">
            <Link href="/learn" className="underline-offset-2 hover:underline">
              Unit {unit.n} · {unit.title}
            </Link>{" "}
            · Lesson {lessonNumber} of {total}
          </p>
          <h1 className="font-display text-xl font-extrabold leading-tight lg:text-2xl">{tour.title}</h1>
          <Progress tour={tour} index={index} onGo={go} />
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 lg:px-5" id="tour-panel">
          <p className="text-sm font-semibold text-accent" data-testid="section-label">
            {sectionIndex + 1}. {SECTION_LABEL[step.section]}
          </p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-1 font-display text-2xl font-extrabold leading-tight outline-none">
            {step.title}
          </h2>
          <Beats step={step} current={beat} times={times} />
          <StepExtras step={step} symbol={symbol} onSymbol={setSymbol} tryParams={tryParams} onTryParams={setTryParams} next={next} />
        </div>

        <nav className="flex items-center gap-2 border-t border-line px-4 py-3 lg:px-5" aria-label="Step navigation">
          {index > 0 ? (
            <button type="button" className="min-h-11 rounded-xl border border-line px-4 font-semibold hover:bg-surface-2" onClick={() => go(index - 1)}>
              Back
            </button>
          ) : prev ? (
            <Link href={`/learn/${prev.slug}`} className="min-h-11 content-center rounded-xl border border-line px-4 font-semibold hover:bg-surface-2">
              Previous lesson
            </Link>
          ) : (
            <span />
          )}
          <span className="mx-auto text-sm text-ink-2" aria-live="polite" data-testid="step-counter">
            Step {index + 1} of {tour.steps.length}
          </span>
          {!isLast ? (
            <button type="button" className="min-h-11 rounded-xl bg-accent px-5 font-semibold text-accent-ink hover:opacity-90" onClick={() => go(index + 1)}>
              Next
            </button>
          ) : next ? (
            <Link href={`/learn/${next.slug}`} className="min-h-11 content-center rounded-xl bg-accent px-5 font-semibold text-accent-ink">
              Next lesson
            </Link>
          ) : (
            <Link href="/learn" className="min-h-11 content-center rounded-xl bg-accent px-5 font-semibold text-accent-ink">
              All lessons
            </Link>
          )}
        </nav>
      </aside>
    </main>
  );
}

function Progress({ tour, index, onGo }: { tour: Tour; index: number; onGo: (i: number) => void }) {
  const current = tour.steps[index].section;
  return (
    <nav aria-label="Lesson steps" className="mt-3">
      <ol className="flex gap-1">
        {tour.steps.map((s, i) => (
          <li key={s.id} className="flex-1">
            <button
              type="button"
              onClick={() => onGo(i)}
              aria-current={i === index ? "step" : undefined}
              aria-label={`Step ${i + 1}: ${s.title} (${SECTION_LABEL[s.section]})`}
              title={s.title}
              className={`block h-2.5 w-full rounded-full transition-colors ${i < index ? "bg-accent" : i === index ? "bg-grab ring-2 ring-accent" : "bg-line hover:bg-ink-2"}`}
            />
          </li>
        ))}
      </ol>
      <p className="mt-1.5 flex justify-between text-xs text-ink-2">
        {SECTIONS.map((sec) => (
          <span key={sec} className={sec === current ? "font-semibold text-ink" : "hidden sm:inline"}>
            {SECTION_LABEL[sec]}
          </span>
        ))}
      </p>
    </nav>
  );
}

function Beats({ step, current, times }: { step: TourStep; current: number; times: number[] }) {
  const api = useStageApi();
  const list = useRef<HTMLOListElement>(null);
  // Keep the sentence being animated in view on small screens.
  useEffect(() => {
    const el = list.current?.children[current] as HTMLElement | undefined;
    if (current > 0 && el) el.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [current]);
  return (
    <ol ref={list} className="mt-3 flex flex-col gap-2" aria-label="Explanation">
      {step.beats.map((b, i) => (
        <li key={i}>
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
  const re = new RegExp(`\\b(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "i");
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
  step,
  symbol,
  onSymbol,
  tryParams,
  onTryParams,
  next,
}: {
  step: TourStep;
  symbol: number | null;
  onSymbol: (i: number | null) => void;
  tryParams: Record<string, number> | null;
  onTryParams: (p: Record<string, number>) => void;
  next: Nav | null;
}) {
  return (
    <div className="mt-4 flex flex-col gap-3">
      {step.terms.length > 0 && (
        <dl className="flex flex-col gap-2">
          {step.terms.map((t) => (
            <div key={t.word} className="rounded-xl bg-surface-2 px-3 py-2">
              <dt className="text-sm font-semibold text-accent">New word: {t.word}</dt>
              <dd className="text-[15px]">{t.meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      {step.example && (
        <p className="rounded-xl border border-line px-3 py-2 text-[15px]">
          <span className="font-semibold">Everyday example. </span>
          {step.example}
        </p>
      )}
      {step.misconception && (
        <div className="rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-[15px]" role="note" aria-label="Common mix-up">
          <p className="font-semibold">Common mix-up</p>
          <p>
            <span aria-hidden="true">✗ </span>
            <span className="sr-only">Wrong: </span>
            {step.misconception.wrong}
          </p>
          <p className="mt-1">
            <span aria-hidden="true">✓ </span>
            <span className="sr-only">Right: </span>
            {step.misconception.right}
          </p>
        </div>
      )}
      {step.law && <LawCard law={step.law} active={symbol} onHover={onSymbol} />}
      {step.examples && (
        <ul className="grid gap-2">
          {step.examples.map((e) => (
            <li key={e.title} className="rounded-xl border border-line px-3 py-2">
              <p className="font-semibold">{e.title}</p>
              <p className="text-[15px] text-ink-2">{e.text}</p>
            </li>
          ))}
        </ul>
      )}
      {step.section === "try" && step.controls && <TryControls step={step} tryParams={tryParams} onTryParams={onTryParams} />}
      {step.readouts.length > 0 && <Readouts ids={step.readouts} />}
      {step.takeaways && (
        <ol className="flex flex-col gap-2" aria-label="Takeaways">
          {step.takeaways.map((k, i) => (
            <li key={k} className="flex gap-3 rounded-xl bg-surface-2 px-3 py-2 text-[16px]">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent font-bold text-accent-ink" dir="ltr">
                {i + 1}
              </span>
              <span>{k}</span>
            </li>
          ))}
        </ol>
      )}
      {step.quiz && <Quiz quiz={step.quiz} />}
      {step.section === "recap" && (
        <p className="text-[15px] text-ink-2">
          {next ? (
            <>
              Next up: <Link className="font-semibold text-accent underline" href={`/learn/${next.slug}`}>{next.title}</Link>
            </>
          ) : (
            <Link className="font-semibold text-accent underline" href="/learn">
              Back to all lessons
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
  const set = (id: string, v: number) => {
    const p = { ...(tryParams ?? {}), [id]: v };
    onTryParams(p);
    const s = api.getState();
    s.set({ params: { ...s.params, [id]: v }, t: 0, epoch: s.epoch + 1, playing: true });
  };
  return (
    <div className="flex flex-col gap-3 rounded-2xl border-2 border-grab/70 p-3">
      <p className="text-[16px] font-semibold" data-testid="suggestion">
        Try this: {step.suggestion}
      </p>
      {step.controls!.map((c) =>
        c.kind === "range" ? (
          <label key={c.id} className="flex flex-col gap-1">
            <span className="flex justify-between text-[15px] font-semibold">
              {c.label}
              <output dir="ltr">
                {params[c.id]?.toFixed(c.decimals)} {c.unit}
              </output>
            </span>
            <input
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
          </label>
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

function Readouts({ ids }: { ids: string[] }) {
  const sceneId = useStage((s) => s.sceneId);
  const values = useStage((s) => s.readouts);
  const defs = getScene(sceneId).readouts;
  return (
    <dl className="grid grid-cols-2 gap-2" aria-label="Live readings" data-testid="readouts">
      {ids.map((id) => {
        const d = defs[id];
        const v = values[id];
        return (
          <div key={id} className="rounded-xl bg-surface-2 px-3 py-2">
            <dt className="text-xs text-ink-2">{d.label}</dt>
            <dd className="font-display text-lg font-semibold" dir="ltr">
              {v === undefined ? "…" : Number.isFinite(v) ? v.toFixed(d.decimals) : "never"} {d.unit}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function Quiz({ quiz }: { quiz: NonNullable<TourStep["quiz"]> }) {
  const [pick, setPick] = useState<string | null>(null);
  return (
    <section className="rounded-2xl border border-line p-3" aria-label="Quick check (optional)">
      <p className="text-sm text-ink-2">Quick check (optional)</p>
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
          <strong>{pick === quiz.correctId ? "Yes. " : "Not quite. "}</strong>
          {quiz.why}
        </p>
      )}
    </section>
  );
}

function Toolbar({ onReplay }: { onReplay: () => void }) {
  const api = useStageApi();
  const playing = useStage((s) => s.playing);
  const speed = useStage((s) => s.speed);
  return (
    <div className="flex flex-wrap items-center gap-2 border-y border-line bg-surface px-3 py-2 lg:col-start-1 lg:row-start-2 lg:border-b-0" role="toolbar" aria-label="Animation controls">
      <button type="button" className="min-h-10 rounded-lg bg-surface-2 px-3 font-semibold" onClick={() => api.getState().set({ playing: !playing })} aria-pressed={!playing}>
        {playing ? "Pause" : "Play"}
      </button>
      <button type="button" className="min-h-10 rounded-lg bg-surface-2 px-3 font-semibold" onClick={onReplay}>
        Replay
      </button>
      <div className="flex rounded-lg bg-surface-2 p-0.5" role="radiogroup" aria-label="Speed">
        {[1, 0.5, 0.25].map((v) => (
          <button key={v} type="button" role="radio" aria-checked={speed === v} onClick={() => api.getState().set({ speed: v })} className={`min-h-9 rounded-md px-2.5 text-sm font-semibold ${speed === v ? "bg-accent text-accent-ink" : ""}`}>
            {v === 1 ? "1×" : v === 0.5 ? "½×" : "¼×"}
          </button>
        ))}
      </div>
      <ul className="ms-auto flex items-center gap-3 text-sm" aria-label="Colour key">
        <li className="flex items-center gap-1.5"><span className="h-1.5 w-5 rounded-full bg-force" aria-hidden="true" />force</li>
        <li className="flex items-center gap-1.5"><span className="h-1.5 w-5 rounded-full bg-vel" aria-hidden="true" />velocity</li>
        <li className="hidden items-center gap-1.5 sm:flex"><span className="h-1.5 w-5 rounded-full bg-acc" aria-hidden="true" />acceleration</li>
      </ul>
    </div>
  );
}
