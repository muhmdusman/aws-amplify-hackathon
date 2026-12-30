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

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false });

export function hasWebGL(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get("webgl") === "0") return false;
    return typeof window.WebGL2RenderingContext === "function" || typeof window.WebGLRenderingContext === "function";
  } catch {
    return false;
  }
}

export function SceneView({ label }: { label: string }) {
  const stage = useStage((s) => s.stage);
  const [mode, setMode] = useState<"pending" | "3d" | "2d">("pending");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = window.requestIdleCallback ? window.requestIdleCallback(() => setMode(hasWebGL() ? "3d" : "2d"), { timeout: 600 }) : window.setTimeout(() => setMode(hasWebGL() ? "3d" : "2d"), 50);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));
  }, []);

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
