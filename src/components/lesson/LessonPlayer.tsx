"use client";
/**
 * Lesson Player: full-bleed scene + a step rail (desktop) or a bottom sheet
 * that never exceeds 35% of the viewport height (mobile).
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Lesson, Params, Preset } from "@/lib/schema/lesson";
import { t, type UiKey } from "@/lib/i18n";
import { readProgress, updateLessonProgress } from "@/lib/progress";
import { createLessonStore, LessonStoreContext } from "@/lessons/store";
import { SceneHost } from "@/scenes/SceneHost";
import { ChallengeStep, CheckStep, ExplainStep, HookStep, PlayStep, PredictStep } from "./steps";
import { LiveEquation } from "./LiveEquation";
import { ShareButton } from "./ShareDialog";

const STEPS = ["hook", "predict", "play", "explain", "challenge", "check"] as const;
type Step = (typeof STEPS)[number];

export function LessonPlayer({
  lesson,
  defaults,
  nextHref,
  shared,
}: {
  lesson: Lesson;
  defaults: Params;
  nextHref: string | null;
  shared?: Preset | null;
}) {
  const store = useMemo(
    () => createLessonStore(lesson, { ...defaults, ...(shared ? shared.params : lesson.hook.brokenPreset) }),
    [lesson, defaults, shared],
  );
  const [step, setStep] = useState<Step>(shared ? "challenge" : "hook");
  const [predicted, setPredicted] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(true);

  useEffect(() => {
    const p = readProgress()[lesson.id];
    // Restoring a saved prediction from localStorage after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (p?.predicted) setPredicted(p.predicted);
  }, [lesson.id]);

  // Keyboard: Space pauses the simulation (when focus isn't on a control).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, button, [role=slider], [role=radio], dialog")) return;
      if (e.key === " ") {
        e.preventDefault();
        store.getState().toggleRunning();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [store]);

  const unlocked = (s: Step) => s === "hook" || s === "predict" || predicted !== null || !!shared;
  const go = (s: Step) => {
    if (!unlocked(s)) return;
    setStep(s);
    setSheetOpen(true);
  };
  const idx = STEPS.indexOf(step);
  const showEquationOverlay = idx >= 3 && step !== "explain";

  const panel = (
    <>
      <Stepper current={step} onGo={go} unlocked={unlocked} />
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-3 text-[16px] leading-relaxed lg:px-5" id="lesson-panel">
        {shared && step === "challenge" && (
          <div className="mb-3 rounded-lg border border-grab bg-grab/20 p-3">
            <p className="font-display text-lg font-extrabold">{t("shared.banner")}</p>
            <p className="text-sm">{t("shared.from")}</p>
            {shared.note && (
              <p className="mt-1 text-sm italic" dir="auto">
                “{shared.note}”
              </p>
            )}
          </div>
        )}
        {step === "hook" && <HookStep lesson={lesson} onNext={() => go("predict")} />}
        {step === "predict" && (
          <PredictStep
            lesson={lesson}
            chosen={predicted}
            onChoose={(id) => {
              setPredicted(id);
              updateLessonProgress(lesson.id, { predicted: id, predictedCorrect: id === lesson.predict.correctId });
            }}
            onNext={() => go("play")}
          />
        )}
        {step === "play" && <PlayStep lesson={lesson} onNext={() => go("explain")} />}
        {step === "explain" && <ExplainStep lesson={lesson} onNext={() => go("challenge")} />}
        {step === "challenge" && <ChallengeStep key={shared ? "shared" : "own"} lesson={lesson} applyPreset={!shared} onNext={() => go("check")} />}
        {step === "check" && <CheckStep lesson={lesson} nextHref={nextHref} />}
        <section className="mt-6 border-t border-line pt-3" aria-label={t("simplifications")}>
          <h2 className="text-sm font-semibold text-ink-2">{t("simplifications")}</h2>
          <ul className="mt-1 flex flex-wrap gap-1">
            {lesson.simplifications.map((s) => (
              <li key={s} className="rounded-full border border-line px-2 py-0.5 text-xs text-ink-2">
                {s}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );

  return (
    <LessonStoreContext.Provider value={store}>
      <main
        id="main"
        data-lesson-root
        className="relative flex h-[calc(100dvh-3.5rem)] flex-col overflow-hidden lg:flex-row"
      >
        <section className="relative min-h-0 flex-1 touch-none" aria-label={`${lesson.title}: interactive scene`}>
          <Link href="/learn#unit-advanced" className="absolute start-3 top-3 z-10 rounded-md bg-glass px-2 py-1 text-sm shadow-lab">
            <svg viewBox="0 0 16 16" className="me-1 inline h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            All lessons
          </Link>
          <SceneHost lesson={lesson} />
          {showEquationOverlay && (
            <div className="pointer-events-auto absolute inset-x-3 bottom-3 z-10 mx-auto hidden max-w-2xl lg:block">
              <LiveEquation lesson={lesson} compact />
            </div>
          )}
        </section>

        <aside
          className={`relative z-20 flex flex-col border-line bg-surface shadow-lab max-lg:rounded-t-2xl max-lg:border-t lg:w-[460px] lg:border-s ${
            sheetOpen ? "max-lg:h-[35dvh]" : "max-lg:h-14"
          }`}
          aria-label="Lesson steps panel"
        >
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2">
            <div className="min-w-0">
              <p className="text-xs text-ink-2">
                Advanced experiment · Grade {lesson.gradeBand} {lesson.subject.replace("-", " ")}
              </p>
              <h1 className="font-display text-lg font-extrabold leading-tight lg:text-xl">{lesson.title}</h1>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <ShareButton lesson={lesson} />
              <button
                type="button"
                className="grid h-9 w-9 place-items-center rounded-md border border-line lg:hidden"
                aria-expanded={sheetOpen}
                aria-controls="lesson-panel"
                aria-label={sheetOpen ? "Collapse panel" : "Expand panel"}
                onClick={() => setSheetOpen((o) => !o)}
              >
                <svg viewBox="0 0 16 16" className={`h-4 w-4 ${sheetOpen ? "" : "rotate-180"}`} aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
              </button>
            </div>
          </div>
          {sheetOpen ? panel : null}
          {!sheetOpen && <span className="sr-only">{t(`steps.${step}` as UiKey)}</span>}
        </aside>
      </main>
    </LessonStoreContext.Provider>
  );
}

function Stepper({ current, onGo, unlocked }: { current: Step; onGo: (s: Step) => void; unlocked: (s: Step) => boolean }) {
  return (
    <nav aria-label={t("steps.label")} className="border-b border-line px-2 py-2">
      <ol className="flex gap-1 overflow-x-auto">
        {STEPS.map((s, i) => {
          const isCurrent = s === current;
          const ok = unlocked(s);
          return (
            <li key={s} className="flex-1">
              <button
                type="button"
                onClick={() => onGo(s)}
                disabled={!ok}
                aria-current={isCurrent ? "step" : undefined}
                title={ok ? undefined : t("steps.locked")}
                className={`flex w-full min-w-14 flex-col items-center gap-0.5 rounded-md px-1 py-1 text-[11px] font-semibold ${
                  isCurrent ? "bg-accent text-accent-ink" : ok ? "text-ink hover:bg-surface-2" : "text-ink-2 opacity-60"
                }`}
              >
                <span dir="ltr">{i + 1}</span>
                <span>{t(`steps.${s}` as UiKey)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
