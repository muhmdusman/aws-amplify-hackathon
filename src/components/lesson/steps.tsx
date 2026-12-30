"use client";
/** The six lesson stages. Each is a small component driven by the lesson data. */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lesson } from "@/lib/schema/lesson";
import { hintTier, meetsTarget, updateHold, type HoldState } from "@/lib/challenge";
import { castPrediction, predictionCounts, type VoteCounts } from "@/lib/backend";
import { formatNumber } from "@/lib/equation";
import { t } from "@/lib/i18n";
import { updateLessonProgress } from "@/lib/progress";
import { useLessonStore, useLessonStoreApi } from "@/lessons/store";
import { Controls } from "./Controls";
import { LiveEquation, OutputReadouts } from "./LiveEquation";

const btn = "inline-flex min-h-11 items-center justify-center rounded-lg px-4 font-semibold";
export const primaryBtn = `${btn} bg-accent text-accent-ink hover:opacity-90 disabled:opacity-50`;
export const secondaryBtn = `${btn} border border-line bg-surface text-ink hover:bg-surface-2`;

export function HookStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-display text-2xl font-extrabold leading-tight">{lesson.hook.question}</h2>
      <p className="text-ink-2">{lesson.hook.context}</p>
      <button type="button" className={primaryBtn} onClick={onNext}>
        {t("hook.start")}
      </button>
      <ol className="mt-2 flex flex-col gap-1.5 rounded-xl bg-surface-2 p-3 text-[15px]" aria-label="How this experiment works">
        <li><strong>Predict</strong> what will happen, then see how others voted.</li>
        <li><strong>Play</strong> with the controls and watch the scene change.</li>
        <li><strong>Explain</strong>: drag the symbols in the equation itself.</li>
        <li><strong>Challenge</strong>: hit a target and hold it there.</li>
        <li><strong>Check</strong> three quick questions, with an explanation for every wrong answer.</li>
      </ol>
    </div>
  );
}

/** Random per-vote token so a double-click can't count twice. Not stored, not an identity. */
function nonce(): string {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function PredictStep({
  lesson,
  chosen,
  onChoose,
  onNext,
}: {
  lesson: Lesson;
  chosen: string | null;
  onChoose: (id: string) => void;
  onNext: () => void;
}) {
  const [pick, setPick] = useState<string | null>(chosen);
  const [counts, setCounts] = useState<VoteCounts | null>(null);
  const [offline, setOffline] = useState(false);
  const locked = chosen !== null;

  const refresh = useCallback(async () => {
    const c = await predictionCounts(lesson.id);
    if (c) setCounts(c);
    else setOffline(true);
  }, [lesson.id]);

  // Gen 3 has no WebSockets: poll every 20 s while visible, and on focus.
  useEffect(() => {
    if (!locked) return;
    const tick = () => {
      if (!document.hidden) void refresh();
    };
    const id = window.setInterval(tick, 20000);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", tick);
    };
  }, [locked, refresh]);

  const lock = async () => {
    if (!pick) return;
    onChoose(pick);
    const c = await castPrediction(lesson.id, pick, nonce());
    if (c) setCounts(c);
    else setOffline(true);
  };

  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0;
  const correct = chosen === lesson.predict.correctId;

  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-display text-xl font-extrabold leading-snug">{lesson.predict.prompt}</h2>
      <div role="radiogroup" aria-label={lesson.predict.prompt} className="flex flex-col gap-2">
        {lesson.predict.options.map((o) => {
          const selected = (locked ? chosen : pick) === o.id;
          const share = counts && total > 0 ? (counts[o.id] ?? 0) / total : null;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={locked}
              onClick={() => setPick(o.id)}
              className={`relative overflow-hidden rounded-lg border px-3 py-2 text-start ${
                selected ? "border-accent ring-2 ring-accent" : "border-line"
              } ${locked && o.id === lesson.predict.correctId ? "bg-surface-2" : "bg-surface"}`}
            >
              {share !== null && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 start-0 bg-grab/40 transition-[width] duration-500"
                  style={{ width: `${share * 100}%` }}
                />
              )}
              <span className="relative flex items-center justify-between gap-2">
                <span>{o.text}</span>
                {share !== null && (
                  <span className="shrink-0 text-sm font-semibold" dir="ltr">
                    {Math.round(share * 100)}%{selected && ` · ${t("predict.you")}`}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {!locked ? (
        <button type="button" className={primaryBtn} disabled={!pick} onClick={lock}>
          {t("predict.lock")}
        </button>
      ) : (
        <div className="flex flex-col gap-2" aria-live="polite">
          <p className={`font-semibold ${correct ? "text-success" : "text-warn"}`}>
            {correct ? t("predict.correct") : t("predict.incorrect")}
          </p>
          <p className="text-sm">{lesson.predict.revealExplanation}</p>
          <p className="text-xs text-ink-2">
            {counts ? `${t("predict.class")}: ${t("predict.votes", { count: total })}` : offline ? t("predict.classOffline") : ""}
          </p>
          <button type="button" className={primaryBtn} onClick={onNext}>
            {t("predict.next")}
          </button>
        </div>
      )}
    </div>
  );
}

export function PlayStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <Controls lesson={lesson} />
      <OutputReadouts lesson={lesson} />
      <button type="button" className={primaryBtn} onClick={onNext}>
        {t("play.next")}
      </button>
    </div>
  );
}

export function ExplainStep({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <p>{lesson.explain.intuition}</p>
      <LiveEquation lesson={lesson} />
      <p className="rounded-lg border-s-4 border-grab bg-surface-2 p-3 text-sm">{lesson.explain.keyIdea}</p>
      <Controls lesson={lesson} />
      <button type="button" className={primaryBtn} onClick={onNext}>
        {t("explain.next")}
      </button>
    </div>
  );
}

export function ChallengeStep({ lesson, onNext, applyPreset = true }: { lesson: Lesson; onNext: () => void; applyPreset?: boolean }) {
  const api = useLessonStoreApi();
  const outputs = useLessonStore((s) => s.outputs);
  const c = lesson.challenge;
  const [hold, setHold] = useState<HoldState>({ since: null, done: false });
  const [failed, setFailed] = useState(0);
  const [asked, setAsked] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // A shared link already carries the friend's exact settings.
    if (applyPreset && c.presetOnStart) api.getState().setParams(c.presetOnStart);
  }, [api, c.presetOnStart, applyPreset]);

  // Hold timer: the store is the external source; re-check on every change and every 100 ms.
  useEffect(() => {
    const check = () =>
      setHold((h) => updateHold(h, meetsTarget(c, api.getState().outputs), performance.now(), c.holdSeconds));
    const unsub = api.subscribe(check);
    const id = window.setInterval(check, 100);
    return () => {
      unsub();
      window.clearInterval(id);
    };
  }, [api, c]);

  useEffect(() => {
    if (hold.done) updateLessonProgress(lesson.id, { challengeDone: true });
  }, [hold.done, lesson.id]);

  // A released control that misses the target counts as one attempt.
  useEffect(() => {
    const el = rootRef.current?.closest("[data-lesson-root]");
    if (!el) return;
    const onCommit = () => {
      if (!meetsTarget(c, api.getState().outputs)) setFailed((n) => n + 1);
    };
    el.addEventListener("nodal:commit", onCommit);
    return () => el.removeEventListener("nodal:commit", onCommit);
  }, [api, c]);

  const tier = hintTier(failed, asked);
  const metric = lesson.outputs.find((o) => o.id === c.targetMetric)!;
  const show = (v: number) => `${formatNumber(v * metric.displayScale, metric.decimals).replace(/\\times10\^\{(-?\d+)\}/, "e$1")} ${metric.unit}`;
  const target =
    c.comparator === "within"
      ? `${show(c.targetValue)} ± ${show(c.tolerance)}`
      : `${c.comparator === "below" ? "<" : ">"} ${show(c.targetValue)}`;
  const status = hold.done ? "done" : hold.since !== null ? "holding" : "idle";

  return (
    <div ref={rootRef} className="flex flex-col gap-3">
      <h2 className="font-display text-xl font-extrabold leading-snug">{c.prompt}</h2>
      <div
        className={`flex items-center justify-between gap-2 rounded-lg border p-3 ${
          status === "done" ? "border-success bg-success/10" : status === "holding" ? "border-grab bg-grab/15" : "border-line"
        }`}
        aria-live="polite"
        data-testid="challenge-status"
        data-status={status}
      >
        <div className="text-sm" dir="ltr">
          <div>
            <span className="text-ink-2">{t("challenge.target")}: </span>
            <strong>{target}</strong>
          </div>
          <div>
            <span className="text-ink-2">{t("challenge.current")}: </span>
            <strong>{show(outputs[c.targetMetric])}</strong>
          </div>
        </div>
        <span className="font-semibold">{t(`challenge.status.${status}`)}</span>
      </div>
      {hold.done ? (
        <>
          <p className="font-semibold text-success">{c.winMessage}</p>
          <button type="button" className={primaryBtn} onClick={onNext}>
            {t("challenge.next")}
          </button>
        </>
      ) : (
        <>
          <Controls lesson={lesson} />
          <div className="flex flex-col gap-2">
            {tier >= 1 && <p className="rounded-lg bg-surface-2 p-2 text-sm">💡 {c.hints[0]}</p>}
            {tier >= 2 && <p className="rounded-lg bg-surface-2 p-2 text-sm">🔎 {c.hints[1]}</p>}
            {tier < 2 && (
              <button type="button" className={secondaryBtn} onClick={() => setAsked(tier + 1)}>
                {tier === 0 ? t("challenge.hint") : t("challenge.hint2")}
              </button>
            )}
          </div>
        </>
      )}
      <LiveEquation lesson={lesson} compact />
    </div>
  );
}

export function CheckStep({ lesson, nextHref }: { lesson: Lesson; nextHref: string | null }) {
  const api = useLessonStoreApi();
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [answered, setAnswered] = useState<string | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [wrongOnce, setWrongOnce] = useState(false);
  const [done, setDone] = useState(false);
  const q = lesson.check[i];

  if (done) {
    return (
      <div className="flex flex-col gap-3" aria-live="polite">
        <h2 className="font-display text-2xl font-extrabold">{t("done.title")}</h2>
        <p>{t("done.score", { n: firstTry })}</p>
        <div className="flex flex-wrap gap-2">
          {nextHref && (
            <Link href={nextHref} className={primaryBtn}>
              {t("done.next")}
            </Link>
          )}
          <Link href="/explore" className={secondaryBtn}>
            {t("done.explore")}
          </Link>
        </div>
      </div>
    );
  }

  const submit = () => {
    if (!pick) return;
    setAnswered(pick);
    if (pick === q.correctId) {
      if (!wrongOnce) setFirstTry((n) => n + 1);
      else setCleared((n) => n + 1);
    } else setWrongOnce(true);
  };
  const next = () => {
    if (i === 2) {
      const score = firstTry;
      updateLessonProgress(lesson.id, {
        checkFirstTry: score,
        misconceptionsCleared: cleared,
        completedAt: new Date().toISOString(),
      });
      setDone(true);
      return;
    }
    setI(i + 1);
    setPick(null);
    setAnswered(null);
    setWrongOnce(false);
  };
  const isRight = answered === q.correctId;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold text-ink-2">{t("check.question", { n: i + 1 })}</p>
      <h2 className="font-display text-lg font-extrabold leading-snug">{q.prompt}</h2>
      <div role="radiogroup" aria-label={q.prompt} className="flex flex-col gap-2">
        {q.options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={pick === o.id}
            disabled={isRight}
            onClick={() => {
              setPick(o.id);
              setAnswered(null);
            }}
            className={`rounded-lg border px-3 py-2 text-start ${
              pick === o.id ? "border-accent ring-2 ring-accent" : "border-line"
            } bg-surface`}
          >
            {o.text}
          </button>
        ))}
      </div>
      {answered === null && (
        <button type="button" className={primaryBtn} disabled={!pick} onClick={submit}>
          {t("check.submit")}
        </button>
      )}
      {answered !== null && (
        <div aria-live="polite" className="flex flex-col gap-2">
          {isRight ? (
            <>
              <p className="font-semibold text-success">{t("check.correct")}</p>
              <button type="button" className={primaryBtn} onClick={next}>
                {i === 2 ? t("check.finish") : t("check.next")}
              </button>
            </>
          ) : (
            <div className="rounded-lg border border-warn/50 bg-warn/10 p-3 text-sm">
              <p className="mb-1 font-semibold">{t("check.why")}</p>
              <p>{q.misconceptionFeedback[answered]}</p>
              {q.sceneHighlight && (
                <button
                  type="button"
                  className={`${secondaryBtn} mt-2`}
                  onClick={() => api.getState().setParams(q.sceneHighlight!.preset, q.sceneHighlight!.note)}
                >
                  {t("check.show3d")}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
