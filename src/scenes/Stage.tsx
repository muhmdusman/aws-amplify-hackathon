"use client";
/**
 * Shared R3F stage: dpr [1,2], pauses when off-screen or the tab is hidden,
 * R resets the camera, WebGL context loss hands off to the 2D fallback.
 */
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { t } from "@/lib/i18n";
import { useLessonStore } from "@/lessons/store";
import { usePalette, useReducedMotion } from "./palette";

type V3 = [number, number, number];

export interface StageProps {
  camera: { position: V3; target: V3; fov?: number };
  children: ReactNode;
  onContextLost?: () => void;
  /** Allow orbiting. The landing hero disables touch rotation to keep page scroll. */
  orbit?: boolean;
  touchAction?: "none" | "pan-y";
  label: string;
}

/**
 * Lesson cameras were authored for a wide desktop canvas (aspect ≈ 1.3).
 * On narrower canvases, move the camera back along the same direction so
 * the same width stays in view and the subject stays centred.
 */
function fitDistance(position: V3, target: V3, aspect: number, fovDeg: number): V3 {
  const REF = 1.3;
  const half = (fovDeg * Math.PI) / 360;
  const k = aspect >= REF ? 1 : Math.tan(Math.atan(Math.tan(half) * REF)) / Math.tan(Math.atan(Math.tan(half) * aspect));
  return [target[0] + (position[0] - target[0]) * k, target[1] + (position[1] - target[1]) * k, target[2] + (position[2] - target[2]) * k];
}

function CameraFit({ target, position }: { target: V3; position: V3 }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  useEffect(() => {
    camera.position.set(...fitDistance(position, target, size.width / Math.max(1, size.height), camera.fov));
    controls?.target.set(...target);
    controls?.update();
    camera.lookAt(...target);
  }, [camera, controls, size.width, size.height, position, target]);
  return null;
}

function CameraReset({ target, position }: { target: V3; position: V3 }) {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "r" || e.key === "R") && !(e.target as HTMLElement).closest("input, textarea, [contenteditable]")) {
        const c = camera as THREE.PerspectiveCamera;
        camera.position.set(...fitDistance(position, target, c.aspect, c.fov));
        controls?.target.set(...target);
        controls?.update();
        invalidate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [camera, controls, position, target, invalidate]);
  return null;
}

export function Stage({ camera, children, onContextLost, orbit = true, touchAction = "none", label }: StageProps) {
  const pal = usePalette();
  const reduced = useReducedMotion();
  const running = useLessonStore((s) => s.running);
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !document.hidden), { threshold: 0.01 });
    io.observe(el);
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={wrap} className="h-full w-full" style={{ touchAction }} role="img" aria-label={label}>
      <Canvas
        dpr={[1, 2]}
        frameloop={visible ? (running ? "always" : "demand") : "never"}
        camera={{ position: camera.position, fov: camera.fov ?? 45, near: 0.05, far: 500 }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            onContextLost?.();
          });
        }}
      >
        <ambientLight intensity={pal.dark ? 0.55 : 0.75} />
        <directionalLight position={[5, 8, 6]} intensity={pal.dark ? 1.1 : 1.3} />
        <directionalLight position={[-6, 3, -4]} intensity={0.35} />
        <OrbitControls
          makeDefault
          target={camera.target}
          enabled={orbit}
          enableDamping={!reduced}
          enablePan={false}
          minDistance={1}
          maxDistance={120}
        />
        <CameraFit target={camera.target} position={camera.position} />
        <CameraReset target={camera.target} position={camera.position} />
        {children}
      </Canvas>
      <span className="sr-only">
        {t("scene.reset")}. {running ? t("scene.pause") : t("scene.play")}.
      </span>
    </div>
  );
}
