"use client";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei/core/Line";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useLessonStore, useLessonStoreApi } from "@/lessons/store";
import { simulateTrajectory, velocityAt } from "@/sim/projectile";
import { Arrow, type ArrowHandle, toPoints } from "../parts";
import { usePalette } from "../palette";
import type { SceneProps } from "../registry";
import { Stage } from "../Stage";

const PAD_X = 30;
const PAD_R = 0.75;
const H = 1 / 240;

function ProjectileContent() {
  const pal = usePalette();
  const api = useLessonStoreApi();
  const theta = useLessonStore((s) => s.params.theta);
  const v = useLessonStore((s) => s.params.v);
  const k = useLessonStore((s) => s.params.k);

  const traj = useMemo(() => simulateTrajectory({ speed: v, angleDeg: theta }, k, H), [v, theta, k]);
  const vac = useMemo(() => (k > 0 ? simulateTrajectory({ speed: v, angleDeg: theta }, 0, 1 / 60) : null), [v, theta, k]);
  const pts = useMemo(() => toPoints(traj.points, (x, y) => [x, y, 0]), [traj]);
  const vacPts = useMemo(() => (vac ? toPoints(vac.points, (x, y) => [x, y, 0]) : null), [vac]);

  const ball = useRef<THREE.Mesh>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const ax = useRef<ArrowHandle>(null);
  const ay = useRef<ArrowHandle>(null);
  const t = useRef(0);
  const from = useMemo(() => new THREE.Vector3(), []);
  const dv = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (api.getState().running) {
      t.current += Math.min(delta, 0.05);
      if (t.current > traj.flightTime + 0.8) t.current = 0;
    }
    const tt = Math.min(t.current, traj.flightTime);
    const i = Math.min(pts.length - 1, Math.floor(tt / H));
    const p = pts[i];
    ball.current?.position.copy(p);
    shadow.current?.position.set(p.x, 0.01, 0);
    const [vx, vy] = velocityAt({ speed: v, angleDeg: theta }, k, tt);
    from.copy(p);
    ax.current?.set(from, dv.set(vx, 0, 0), 0.25);
    ay.current?.set(from, dv.set(0, vy, 0), 0.25);
  });

  const posts = [10, 20, 40, 50];
  const angle = (theta * Math.PI) / 180;

  return (
    <>
      <gridHelper args={[120, 24, pal.line, pal.line]} position={[40, 0, 0]} />
      <mesh position={[PAD_X, 0.03, 0]}>
        <cylinderGeometry args={[PAD_R, PAD_R, 0.06, 40]} />
        <meshStandardMaterial color={pal.grab} />
      </mesh>
      {posts.map((x) => (
        <mesh key={x} position={[x, 0.25, -1.2]}>
          <boxGeometry args={[0.08, 0.5, 0.08]} />
          <meshStandardMaterial color={pal.ink2} />
        </mesh>
      ))}
      <mesh position={[0, 0.4, 0]} rotation-z={angle - Math.PI / 2}>
        <cylinderGeometry args={[0.18, 0.24, 1.2, 16]} />
        <meshStandardMaterial color={pal.accent} />
      </mesh>
      {vacPts && <Line points={vacPts} color={pal.ink2} lineWidth={1.5} dashed dashSize={0.6} gapSize={0.4} />}
      <Line points={pts} color={pal.sim} lineWidth={3} />
      <mesh ref={ball}>
        <sphereGeometry args={[0.35, 24, 16]} />
        <meshStandardMaterial color={pal.force} roughness={0.35} />
      </mesh>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.35, 20]} />
        <meshBasicMaterial color="#000" transparent opacity={0.18} />
      </mesh>
      <Arrow ref={ax} color={pal.vel} radius={0.08} />
      <Arrow ref={ay} color={pal.exact} radius={0.08} />
    </>
  );
}

export default function ProjectileScene3D({ lesson, onContextLost }: SceneProps) {
  return (
    <Stage camera={lesson.hook.initialCamera} onContextLost={onContextLost} label="Projectile launched toward a landing pad 30 metres away">
      <ProjectileContent />
    </Stage>
  );
}
