"use client";
/**
 * Landing hero: a live, broken orbit you can fix by dragging Δt in the
 * formula. Starts on the lightweight canvas renderer (fast first paint for
 * phones) and swaps to 3D on the first interaction if WebGL is available.
 */
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { Lesson } from "@/lib/schema/lesson";
import { createLessonStore, LessonStoreContext } from "@/lessons/store";
import { LiveEquation, OutputReadouts } from "@/components/lesson/LiveEquation";
import { Controls } from "@/components/lesson/Controls";
import { webglAvailable } from "@/scenes/SceneHost";

const Orbit2D = dynamic(() => import("@/scenes/fallback2d").then((m) => m.Orbit2D), { ssr: false });
const Orbit3D = dynamic(() => import("@/scenes/orbit/OrbitScene3D"), { ssr: false });

export function HeroLab({ lesson }: { lesson: Lesson }) {
  const store = useMemo(() => createLessonStore(lesson, { dt: 0.25, method: 0 }), [lesson]);
  const [three, setThree] = useState(false);
  const upgrade = () => {
    if (!three && webglAvailable()) setThree(true);
  };

  return (
    <LessonStoreContext.Provider value={store}>
      <div
        className="relative grid h-full min-h-[420px] grid-rows-[1fr_auto] overflow-hidden rounded-2xl border border-line bg-surface shadow-lab"
        onPointerDownCapture={upgrade}
        onFocusCapture={upgrade}
      >
        <div className="relative min-h-[260px]" style={{ touchAction: "pan-y" }}>
          {three ? (
            <Orbit3D lesson={{ ...lesson, hook: { ...lesson.hook, initialCamera: { position: [0, 3.6, 3.2], target: [0, 0, 0] } } }} onContextLost={() => setThree(false)} />
          ) : (
            <Orbit2D />
          )}
          <p className="pointer-events-none absolute start-3 top-3 rounded-md bg-glass px-2 py-1 text-sm font-semibold">
            This orbit is broken. Shrink Δt to fix it.
          </p>
          <ul className="pointer-events-none absolute end-3 top-3 flex flex-col items-end gap-1 text-xs">
            <li className="rounded-full bg-glass px-2 py-0.5"><span className="me-1 inline-block w-5 border-t-2 border-dashed border-exact align-middle" /> exact circle</li>
            <li className="rounded-full bg-glass px-2 py-0.5"><span className="me-1 inline-block w-5 border-t-[3px] border-sim align-middle" /> computer&apos;s path</li>
          </ul>
        </div>
        <div className="flex flex-col gap-2 border-t border-line p-3">
          <LiveEquation lesson={lesson} compact />
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr]">
            <Controls lesson={{ ...lesson, controls: lesson.controls.slice(0, 1) }} />
            <OutputReadouts lesson={{ ...lesson, outputs: lesson.outputs.slice(0, 1) }} />
          </div>
        </div>
      </div>
    </LessonStoreContext.Provider>
  );
}
