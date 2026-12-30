"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RULES } from "@/lessons/models";
import { useLessonStore } from "@/lessons/store";
import { disks, VASE } from "@/sim/calculus";
import { usePalette } from "../palette";
import type { SceneProps } from "../registry";
import { Stage } from "../Stage";

const MAX = 80;

function DisksContent() {
  const pal = usePalette();
  const n = useLessonStore((s) => Math.round(s.params.n));
  const rule = useLessonStore((s) => RULES[Math.round(s.params.rule)] ?? "left");

  // Vase surface: a lathe of r(x), turned so its axis lies along +x.
  const lathe = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 64; i++) {
      const x = VASE.a + ((VASE.b - VASE.a) * i) / 64;
      pts.push(new THREE.Vector2(VASE.r(x), x));
    }
    const g = new THREE.LatheGeometry(pts, 64);
    g.rotateZ(-Math.PI / 2);
    // Draw the glass a little outside the true profile so disk sides never share its surface (no z-fighting).
    g.scale(1, 1.035, 1.035);
    return g;
  }, []);

  const mesh = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 48);
    g.rotateZ(Math.PI / 2);
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: pal.sim, roughness: 0.45, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), [pal.sim]);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const list = disks(VASE, n, rule);
    const mtx = new THREE.Matrix4();
    const col = new THREE.Color();
    const base = new THREE.Color(pal.sim);
    const alt = new THREE.Color(pal.grab);
    m.count = list.length;
    list.forEach((d, i) => {
      const w = (d.x1 - d.x0) * 0.92;
      mtx.makeScale(w, d.radius, d.radius).setPosition((d.x0 + d.x1) / 2, 0, 0);
      m.setMatrixAt(i, mtx);
      m.setColorAt(i, col.copy(base).lerp(alt, i % 2 ? 0.35 : 0));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [n, rule, pal.sim, pal.grab]);

  useLayoutEffect(() => () => {
    lathe.dispose();
    geo.dispose();
    mat.dispose();
  }, [lathe, geo, mat]);

  return (
    <>
      <gridHelper args={[12, 24, pal.line, pal.line]} position={[2, -2.2, 0]} />
      <mesh geometry={lathe} renderOrder={2}>
        <meshStandardMaterial color={pal.accent} transparent opacity={0.16} side={THREE.FrontSide} depthWrite={false} />
      </mesh>
      <instancedMesh ref={mesh} args={[geo, mat, MAX]} frustumCulled={false} />
      <mesh position={[2, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.02, 0.02, 5.2, 8]} />
        <meshBasicMaterial color={pal.ink2} />
      </mesh>
    </>
  );
}

export default function DisksScene3D({ lesson, onContextLost }: SceneProps) {
  return (
    <Stage camera={lesson.hook.initialCamera} onContextLost={onContextLost} label="Vase filled with stacked disks approximating its volume">
      <DisksContent />
    </Stage>
  );
}
