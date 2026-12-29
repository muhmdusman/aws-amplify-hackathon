"use client";
import { useEffect, useState } from "react";
import type { Lesson } from "@/lib/schema/lesson";
import { t } from "@/lib/i18n";
import { useLessonStore } from "@/lessons/store";
import { SCENES_2D, SCENES_3D } from "./registry";

type Mode = "detecting" | "3d" | "2d" | "lost";

/** WebGL check. `?webgl=0` forces the 2D fallback (used by tests and for slow devices). */
export function webglAvailable(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get("webgl") === "0") return false;
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    const ok = !!gl;
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export function SceneHost({ lesson }: { lesson: Lesson }) {
  const [mode, setMode] = useState<Mode>("detecting");
  const note = useLessonStore((s) => s.sceneNote);

  useEffect(() => {
    // Detection must run in the browser after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(webglAvailable() ? "3d" : "2d");
  }, []);

  const Scene3D = SCENES_3D[lesson.scene];
  const Scene2D = SCENES_2D[lesson.scene];

  return (
    <div className="relative h-full w-full" data-scene-mode={mode}>
      {mode === "3d" && Scene3D && <Scene3D lesson={lesson} onContextLost={() => setMode("lost")} />}
      {(mode === "2d" || mode === "lost") && Scene2D && <Scene2D lesson={lesson} />}
      {(mode === "2d" || mode === "lost") && (
        <p className="pointer-events-none absolute start-3 bottom-3 max-w-[calc(100%-1.5rem)] rounded-md bg-glass px-3 py-1 text-xs text-ink-2" role="status">
          {mode === "lost" ? t("scene.lost") : t("scene.fallback")}
        </p>
      )}
      {note && (
        <p className="pointer-events-none absolute inset-x-3 bottom-12 mx-auto max-w-md rounded-lg bg-glass px-3 py-2 text-sm shadow-lab" role="status">
          <strong>{t("scene.highlight")}</strong> {note}
        </p>
      )}
    </div>
  );
}
