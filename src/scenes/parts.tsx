"use client";
import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";

export interface ArrowHandle {
  /** Point the arrow from `from` along `dir` (length = |dir| × scale). */
  set(from: THREE.Vector3, dir: THREE.Vector3, scale?: number): void;
  hide(): void;
}

const UP = new THREE.Vector3(0, 1, 0);
const tmpDir = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();

/** Shaft + cone arrow updated imperatively from useFrame (no re-renders). */
export const Arrow = forwardRef<ArrowHandle, { color: string; radius?: number }>(function Arrow({ color, radius = 0.04 }, ref) {
  const group = useRef<THREE.Group>(null);
  const shaft = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Mesh>(null);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.4 }), [color]);
  useImperativeHandle(ref, () => ({
    set(from, dir, scale = 1) {
      const g = group.current;
      if (!g || !shaft.current || !head.current) return;
      const len = dir.length() * scale;
      if (len < 1e-4) {
        g.visible = false;
        return;
      }
      g.visible = true;
      g.position.copy(from);
      tmpDir.copy(dir).normalize();
      tmpQ.setFromUnitVectors(UP, tmpDir);
      g.quaternion.copy(tmpQ);
      const headLen = Math.min(len * 0.35, radius * 7);
      shaft.current.scale.set(1, Math.max(len - headLen, 1e-3), 1);
      shaft.current.position.set(0, (len - headLen) / 2, 0);
      head.current.position.set(0, len - headLen / 2, 0);
      head.current.scale.set(1, headLen, 1);
    },
    hide() {
      if (group.current) group.current.visible = false;
    },
  }));
  return (
    <group ref={group} visible={false}>
      <mesh ref={shaft} material={mat}>
        <cylinderGeometry args={[radius, radius, 1, 12]} />
      </mesh>
      <mesh ref={head} material={mat}>
        <coneGeometry args={[radius * 2.6, 1, 16]} />
      </mesh>
    </group>
  );
});

/** Convert interleaved 2D samples to 3D points with a mapping function. */
export function toPoints(xy: ArrayLike<number>, map: (x: number, y: number) => [number, number, number]): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i + 1 < xy.length; i += 2) out.push(new THREE.Vector3(...map(xy[i], xy[i + 1])));
  return out;
}
