"use client";
/**
 * Chooses the renderer. The 2D canvas draws immediately (and is the whole
 * scene when WebGL is missing or lost); three.js loads lazily and takes over
 * once its first frame is ready. Diagram steps always use the 2D canvas.
 */
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useStage } from "../stage";
import { Scene2D } from "./Scene2D";

/** Stands in for the 3D view when its code can't be downloaded (offline, or a dropped connection): the 2D view stays. */
function No3D({ onLost }: { onLost: () => void }) {
  useEffect(() => onLost(), [onLost]);
  return null;
}

const Scene3D = dynamic(
  () =>
    import("./Scene3D").catch(() => ({
      default: No3D as unknown as typeof import("./Scene3D").default,
    })),
  { ssr: false },
);

export function hasWebGL(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get("webgl") === "0") return false;
    return typeof window.WebGL2RenderingContext === "function" || typeof window.WebGLRenderingContext === "function";
  } catch {
    return false;
  }
}

/**
 * defer: "idle" loads three.js as soon as the browser is idle (lesson pages);
 * "interaction" waits for the first pointer or key press, or a few quiet
 * seconds (the landing page, so phones paint fast).
 */
export function SceneView({ label, defer = "idle" }: { label: string; defer?: "idle" | "interaction" }) {
  const stage = useStage((s) => s.stage);
  const [mode, setMode] = useState<"pending" | "3d" | "2d">("pending");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const go = () => setMode(hasWebGL() ? "3d" : "2d");
    if (defer === "interaction") {
      const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
      const t = window.setTimeout(go, 6000);
      const once = () => {
        window.clearTimeout(t);
        go();
      };
      events.forEach((e) => window.addEventListener(e, once, { once: true, passive: true }));
      return () => {
        window.clearTimeout(t);
        events.forEach((e) => window.removeEventListener(e, once));
      };
    }
    const id = window.requestIdleCallback ? window.requestIdleCallback(go, { timeout: 600 }) : window.setTimeout(go, 50);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));
  }, [defer]);

  const diagram = stage === "diagram";
  const use3D = mode === "3d";
  const show2D = !use3D || diagram || !ready;
  return (
    <div className="relative h-full w-full" data-scene-mode={use3D ? (diagram ? "diagram" : ready ? "3d" : "loading") : "2d"}>
      {use3D && (
        <div className={`absolute inset-0 ${diagram || !ready ? "invisible" : ""}`}>
          <Scene3D label={label} active={!diagram} onReady={() => setReady(true)} onLost={() => setMode("2d")} />
        </div>
      )}
      {show2D && (
        <div className="absolute inset-0">
          <Scene2D label={label} pushReadouts={!use3D || diagram || !ready} />
        </div>
      )}
    </div>
  );
}
