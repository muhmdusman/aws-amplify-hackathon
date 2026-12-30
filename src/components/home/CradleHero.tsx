"use client";
/** Looping Newton's cradle: canvas first, real 3D after the first interaction or a quiet moment. */
import { useEffect, useMemo } from "react";
import { useLang } from "@/i18n/LangProvider";
import { SceneView } from "@/tours/render/SceneView";
import { createStageStore, StageContext, useReducedMotionSync, useStage, useStageApi, useStageClock } from "@/tours/stage";

const VIEW = { target: [0, 1.0, 0] as [number, number, number], radius: 1.4, w: 2.6, h: 2.1, depth: 1.1, pitch: 12 };

export function CradleHero({ label }: { label: string }) {
  const store = useMemo(() => createStageStore({ sceneId: "cradle", cue: "loop", params: {}, view: VIEW }), []);
  useStageClock(store);
  useReducedMotionSync(store);
  // Respect reduced motion: start paused; the visitor can press Play.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) store.getState().set({ playing: false });
  }, [store]);
  return (
    <StageContext.Provider value={store}>
      <div className="relative h-full min-h-[300px] w-full">
        <SceneView label={label} defer="interaction" />
        <PauseButton />
      </div>
    </StageContext.Provider>
  );
}

function PauseButton() {
  const api = useStageApi();
  const playing = useStage((s) => s.playing);
  const d = useLang().dict.home;
  return (
    <button
      type="button"
      onClick={() => api.getState().set({ playing: !playing })}
      className="absolute bottom-3 end-3 rounded-full border border-line bg-surface/90 px-3 py-1.5 text-sm font-semibold"
      aria-pressed={!playing}
    >
      {playing ? d.pauseAnimation : d.playAnimation}
    </button>
  );
}
