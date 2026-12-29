"use client";
import { Component, useEffect, useState, type ReactNode } from "react";
import type { Lesson } from "@/lib/schema/lesson";
import { t } from "@/lib/i18n";
import { useLessonStore } from "@/lessons/store";
import { SCENES_2D, SCENES_3D } from "./registry";

type Mode = "detecting" | "3d" | "2d" | "lost";

/**
 * Cheap WebGL check (no context is created). `?webgl=0` forces the 2D
 * fallback. A device that reports WebGL but fails to create a context is
 * caught by the error boundary below and also falls back to 2D.
 */
export function webglAvailable(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get("webgl") === "0") return false;
    return typeof window.WebGL2RenderingContext === "function" || typeof window.WebGLRenderingContext === "function";
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Run after hydration has finished and the main thread is idle. */
function whenIdle(cb: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(cb, { timeout: 800 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(cb, 50);
  return () => clearTimeout(id);
}

export function SceneHost({ lesson }: { lesson: Lesson }) {
  const [mode, setMode] = useState<Mode>("detecting");
  const note = useLessonStore((s) => s.sceneNote);

  useEffect(() => whenIdle(() => setMode(webglAvailable() ? "3d" : "2d")), []);

  const Scene3D = SCENES_3D[lesson.scene];
  const Scene2D = SCENES_2D[lesson.scene];

  return (
    <div className="relative h-full w-full" data-scene-mode={mode}>
      {mode === "detecting" && (
        <div className="grid h-full w-full place-items-center text-ink-2" role="status">
          {t("scene.loading")}
        </div>
      )}
      {mode === "3d" && Scene3D && (
        <SceneBoundary onError={() => setMode("lost")}>
          <Scene3D lesson={lesson} onContextLost={() => setMode("lost")} />
        </SceneBoundary>
      )}
      {(mode === "2d" || mode === "lost") && Scene2D && <Scene2D lesson={lesson} />}
      {(mode === "2d" || mode === "lost") && (
        <p className="pointer-events-none absolute bottom-3 start-3 max-w-[calc(100%-1.5rem)] rounded-md bg-glass px-3 py-1 text-xs text-ink-2" role="status">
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
