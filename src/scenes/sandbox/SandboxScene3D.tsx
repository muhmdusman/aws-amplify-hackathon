"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { methodOf, PENDULUM_LENGTH, PENDULUM_THETA0 } from "@/lessons/models";
import { useLessonStore, useLessonStoreApi } from "@/lessons/store";
import { createFixedStepper } from "@/sim/fixedStep";
import { stepMechanical, type Vec } from "@/sim/integrators";
import { pendulumAccel, pendulumEnergy } from "@/sim/oscillators";
import { usePalette } from "../palette";
import type { SceneProps } from "../registry";
import { Stage } from "../Stage";
import { useTelemetry } from "../telemetry";

const TRAIL = 180;

function SandboxContent({ onEnergy }: { onEnergy: (ratio: number) => void }) {
  const pal = usePalette();
  const api = useLessonStoreApi();
  const dt = useLessonStore((s) => s.params.dt);
  const method = useLessonStore((s) => s.params.method);
  const c = useLessonStore((s) => s.params.c);
  const epoch = useLessonStore((s) => s.epoch);

  const state = useRef<Vec>([PENDULUM_THETA0, 0]);
  const stepper = useMemo(() => createFixedStepper(dt, { maxStepsPerFrame: 400 }), [dt]);
  const params = useMemo(() => ({ length: PENDULUM_LENGTH, damping: c }), [c]);
  const accel = useMemo(() => pendulumAccel(params), [params]);
  const e0 = useMemo(() => pendulumEnergy(params, [PENDULUM_THETA0, 0]), [params]);
  const simT = useRef(0);

  // Any change of the physics restarts the swing from the same angle.
  useEffect(() => {
    state.current = [PENDULUM_THETA0, 0];
    simT.current = 0;
    stepper.reset();
  }, [dt, method, c, epoch, stepper]);

  const pivot = useRef<THREE.Group>(null);
  const bar = useRef<THREE.Mesh>(null);
  const barMat = useRef<THREE.MeshStandardMaterial>(null);
  const trailGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3));
    return g;
  }, []);
  const trailIdx = useRef(0);
  const warn = useMemo(() => new THREE.Color(pal.warn), [pal.warn]);
  const ok = useMemo(() => new THREE.Color(pal.exact), [pal.exact]);

  // Bar grows upward from its base: translate the box once, then scale y.
  const barGeo = useMemo(() => new THREE.BoxGeometry(0.16, 1, 0.04).translate(0, 0.5, 0), []);
  useEffect(() => () => {
    trailGeo.dispose();
    barGeo.dispose();
  }, [trailGeo, barGeo]);

  useFrame((_, delta) => {
    if (api.getState().running) {
      const m = methodOf(method);
      stepper.advance(delta, (h) => {
        state.current = stepMechanical(m, 1, accel, simT.current, state.current, h);
        simT.current += h;
      });
    }
    const th = state.current[0];
    if (pivot.current) pivot.current.rotation.z = th;
    const ratio = pendulumEnergy(params, state.current) / e0;
    // 0.5 m of bar = starting energy; capped at 3× so it stays on screen.
    if (bar.current) bar.current.scale.y = 0.5 * Math.min(Math.max(ratio, 0.001), 3);
    barMat.current?.color.copy(ratio > 1.02 ? warn : ok);
    const pos = trailGeo.getAttribute("position") as THREE.BufferAttribute;
    const i = trailIdx.current % TRAIL;
    pos.setXYZ(i, Math.sin(th) * PENDULUM_LENGTH, -Math.cos(th) * PENDULUM_LENGTH, 0);
    pos.needsUpdate = true;
    trailIdx.current++;
    trailGeo.setDrawRange(0, Math.min(trailIdx.current, TRAIL));
    onEnergy(ratio);
  });

  return (
    <>
      <gridHelper args={[4, 16, pal.line, pal.line]} rotation-x={Math.PI / 2} position={[0, -0.6, -0.3]} />
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.6, 0.06, 0.2]} />
        <meshStandardMaterial color={pal.ink2} />
      </mesh>
      <group ref={pivot}>
        <mesh position={[0, -PENDULUM_LENGTH / 2, 0]}>
          <cylinderGeometry args={[0.012, 0.012, PENDULUM_LENGTH, 8]} />
          <meshStandardMaterial color={pal.ink} />
        </mesh>
        <mesh position={[0, -PENDULUM_LENGTH, 0]}>
          <sphereGeometry args={[0.09, 28, 16]} />
          <meshStandardMaterial color={pal.force} roughness={0.3} />
        </mesh>
      </group>
      <points geometry={trailGeo}>
        <pointsMaterial color={pal.sim} size={0.025} sizeAttenuation />
      </points>
      <group position={[1.05, -1.4, 0]}>
        <mesh position={[0, 0.25, -0.02]}>
          <boxGeometry args={[0.2, 0.5, 0.02]} />
          <meshBasicMaterial color={pal.line} />
        </mesh>
        <mesh ref={bar} geometry={barGeo}>
          <meshStandardMaterial ref={barMat} color={pal.exact} />
        </mesh>
      </group>
    </>
  );
}

export default function SandboxScene3D({ lesson, onContextLost }: SceneProps) {
  const { ref, push } = useTelemetry<number>((r) => `Energy now: ${(r * 100).toFixed(0)}% of start`);
  return (
    <div className="relative h-full w-full">
      <Stage camera={lesson.hook.initialCamera} onContextLost={onContextLost} label="Pendulum with an energy bar">
        <SandboxContent onEnergy={push} />
      </Stage>
      <p ref={ref} className="pointer-events-none absolute bottom-3 end-3 rounded-md bg-glass px-2 py-1 text-sm font-semibold" dir="ltr" aria-live="off" />
    </div>
  );
}
