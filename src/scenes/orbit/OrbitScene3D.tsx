"use client";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei/core/Line";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { methodOf } from "@/lessons/models";
import { useLessonStore, useLessonStoreApi } from "@/lessons/store";
import { runOrbit } from "@/sim/orbit";
import { Arrow, type ArrowHandle, toPoints } from "../parts";
import { usePalette } from "../palette";
import type { SceneProps } from "../registry";
import { Stage } from "../Stage";

const LAP_SECONDS = 5;
const MAX_DOTS = 400;

export function OrbitContent() {
  const pal = usePalette();
  const api = useLessonStoreApi();
  const dt = useLessonStore((s) => s.params.dt);
  const method = useLessonStore((s) => s.params.method);

  const run = useMemo(() => runOrbit(methodOf(method), dt, 1, 4000), [dt, method]);
  const simPts = useMemo(() => toPoints(run.path, (x, y) => [x, 0, -y]), [run]);
  const exactPts = useMemo(() => {
    const p: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      p.push(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)));
    }
    return p;
  }, []);

  const dots = useRef<THREE.InstancedMesh>(null);
  const dotGeo = useMemo(() => new THREE.SphereGeometry(0.022, 8, 6), []);
  const dotMat = useMemo(() => new THREE.MeshBasicMaterial({ color: pal.sim }), [pal.sim]);
  useLayoutEffect(() => {
    const m = dots.current;
    if (!m) return;
    const showDots = run.steps <= MAX_DOTS;
    m.count = showDots ? simPts.length : 0;
    const mat = new THREE.Matrix4();
    for (let i = 0; i < m.count; i++) m.setMatrixAt(i, mat.makeTranslation(simPts[i].x, simPts[i].y, simPts[i].z));
    m.instanceMatrix.needsUpdate = true;
  }, [simPts, run.steps]);
  useLayoutEffect(() => () => {
    dotGeo.dispose();
    dotMat.dispose();
  }, [dotGeo, dotMat]);

  const sat = useRef<THREE.Mesh>(null);
  const arrow = useRef<ArrowHandle>(null);
  const phase = useRef(0);
  const from = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (api.getState().running) phase.current = (phase.current + Math.min(delta, 0.05) / LAP_SECONDS) % 1;
    const n = simPts.length;
    const i = Math.min(n - 2, Math.floor(phase.current * (n - 1)));
    const a = simPts[i];
    const b = simPts[i + 1];
    sat.current?.position.copy(a);
    from.copy(a);
    dir.copy(b).sub(a).normalize().multiplyScalar(0.45);
    arrow.current?.set(from, dir);
  });

  return (
    <>
      <mesh>
        <sphereGeometry args={[0.16, 32, 16]} />
        <meshStandardMaterial color={pal.accent} roughness={0.5} />
      </mesh>
      <polarGridHelper args={[3, 12, 6, 64, pal.line, pal.line]} />
      <Line points={exactPts} color={pal.exact} lineWidth={2.5} dashed dashSize={0.08} gapSize={0.05} />
      <Line points={simPts} color={pal.sim} lineWidth={3} />
      <instancedMesh ref={dots} args={[dotGeo, dotMat, 4001]} frustumCulled={false} />
      <mesh ref={sat}>
        <sphereGeometry args={[0.06, 20, 12]} />
        <meshStandardMaterial color={pal.grab} emissive={pal.grab} emissiveIntensity={0.35} />
      </mesh>
      <Arrow ref={arrow} color={pal.vel} radius={0.015} />
    </>
  );
}

export default function OrbitScene3D({ lesson, onContextLost }: SceneProps) {
  return (
    <Stage camera={lesson.hook.initialCamera} onContextLost={onContextLost} label="Satellite orbit: exact circle and simulated path">
      <OrbitContent />
    </Stage>
  );
}
