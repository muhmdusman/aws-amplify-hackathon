"use client";
import { Line } from "@react-three/drei/core/Line";
import { useMemo } from "react";
import * as THREE from "three";
import { useLessonStore } from "@/lessons/store";
import { CUBIC, secantSlope } from "@/sim/calculus";
import { usePalette } from "../palette";
import type { SceneProps } from "../registry";
import { Stage } from "../Stage";

const X0 = -2.6;
const X1 = 2.8;
/** The graph is drawn at half height so the steep ends stay on screen. */
const SY = 0.5;
const FAN = 6;

function lineThrough(x: number, y: number, m: number, half = 1.6): [THREE.Vector3, THREE.Vector3] {
  const dx = half / Math.sqrt(1 + (m * SY) ** 2);
  return [new THREE.Vector3(x - dx, (y - m * dx) * SY, 0), new THREE.Vector3(x + dx, (y + m * dx) * SY, 0)];
}

function SecantContent() {
  const pal = usePalette();
  const h = useLessonStore((s) => s.params.h);
  const x = useLessonStore((s) => s.params.x);

  const curve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const xx = X0 + ((X1 - X0) * i) / 160;
      pts.push(new THREE.Vector3(xx, CUBIC.f(xx) * SY, 0));
    }
    return new THREE.CatmullRomCurve3(pts);
  }, []);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 200, 0.035, 10, false), [curve]);

  const y = CUBIC.f(x);
  const yq = CUBIC.f(x + h);
  const msec = secantSlope(CUBIC, x, h);
  const mtan = CUBIC.df(x);
  const tangent = lineThrough(x, y, mtan, 2);
  // Ghost fan: the secants for 2h, 4h, … recede behind the current one.
  const fan = Array.from({ length: FAN }, (_, k) => {
    const hk = h * 2 ** (k + 1);
    const m = secantSlope(CUBIC, x, hk);
    const [a, b] = lineThrough(x + hk / 2, (y + CUBIC.f(x + hk)) / 2, m, Math.max(1.2, hk * 0.75));
    a.z = b.z = -0.25 * (k + 1);
    return { a, b, opacity: 0.5 - k * 0.07 };
  });
  const [sa, sb] = lineThrough(x + h / 2, (y + yq) / 2, msec, Math.max(1.4, h * 0.8));

  return (
    <>
      <gridHelper args={[8, 16, pal.line, pal.line]} rotation-x={Math.PI / 2} position={[0, 0, -0.01]} />
      <Line points={[new THREE.Vector3(-3, 0, 0), new THREE.Vector3(3, 0, 0)]} color={pal.ink2} lineWidth={1.5} />
      <Line points={[new THREE.Vector3(0, -2, 0), new THREE.Vector3(0, 2.2, 0)]} color={pal.ink2} lineWidth={1.5} />
      <mesh geometry={tube}>
        <meshStandardMaterial color={pal.accent} roughness={0.4} />
      </mesh>
      {fan.map((f, i) => (
        <Line key={i} points={[f.a, f.b]} color={pal.sim} lineWidth={2} transparent opacity={f.opacity} />
      ))}
      <Line points={tangent} color={pal.exact} lineWidth={3} dashed dashSize={0.12} gapSize={0.07} />
      <Line points={[sa, sb]} color={pal.sim} lineWidth={4} />
      <mesh position={[x, y * SY, 0]}>
        <sphereGeometry args={[0.08, 20, 12]} />
        <meshStandardMaterial color={pal.grab} emissive={pal.grab} emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[x + h, yq * SY, 0]}>
        <sphereGeometry args={[0.07, 20, 12]} />
        <meshStandardMaterial color={pal.sim} />
      </mesh>
    </>
  );
}

export default function SecantScene3D({ lesson, onContextLost }: SceneProps) {
  return (
    <Stage camera={lesson.hook.initialCamera} onContextLost={onContextLost} label="Graph of f(x) with a secant line closing in on the tangent">
      <SecantContent />
    </Stage>
  );
}
