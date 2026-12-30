"use client";
/**
 * three.js renderer for tour scenes. Each primitive mounts once per cue
 * (structure is stable) and is then updated in place every frame from the
 * scene's frame function: no React state changes inside the render loop.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Line } from "@react-three/drei/core/Line";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { autoView, cueTime, fitCamera, isVisible, matchesAny } from "../engine";
import { getScene } from "../scenes";
import { StageContext, useStage, useStageApi, type StageStore } from "../stage";
import type { Prim } from "../types";
import { useColors, type Colors } from "./colors";
import { useLang } from "@/i18n/LangProvider";
import { identity, type Translate } from "@/i18n/labels";
import { helixIndex, helixVertexCount, wireRadius, writeHelix } from "./helix";
import { labelPriority, placeLabels } from "./labels";

type Updater = (p: Prim, vis: boolean, dim: boolean, hl: number) => void;
type Registry = Map<string, Updater>;
const RegistryContext = createContext<Registry | null>(null);

function useRegister(id: string, fn: Updater) {
  const reg = useContext(RegistryContext)!;
  const ref = useRef(fn);
  useLayoutEffect(() => {
    ref.current = fn;
  });
  useLayoutEffect(() => {
    const f: Updater = (...a) => ref.current(...a);
    reg.set(id, f);
    return () => {
      reg.delete(id);
    };
  }, [reg, id]);
}

function useMaterial(color: string, opts: { emissive?: boolean; rough?: number; metal?: number } = {}) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? 0.55, metalness: opts.metal ?? 0.05, transparent: true }), [color, opts.rough, opts.metal]);
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

const tmpV = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);

/** three.js objects are external mutable state; mutate them through helpers. */
function setOpacity(m: THREE.Material, o: number) {
  m.opacity = o;
}
function setVisible(o: THREE.Object3D, v: boolean) {
  o.visible = v;
}

function applyLook(mat: THREE.MeshStandardMaterial, dim: boolean, hl: number, grab: THREE.Color) {
  mat.opacity = dim ? 0.35 : 1;
  mat.depthWrite = !dim;
  if (hl > 0) mat.emissive.copy(grab).multiplyScalar(0.45 * hl);
  else mat.emissive.setRGB(0, 0, 0);
}

/** Arrows glow in their own colour, so a highlighted force stays red (one colour per quantity). */
function applyArrowLook(mat: THREE.MeshStandardMaterial, dim: boolean, hl: number) {
  mat.opacity = dim ? 0.35 : 1;
  mat.depthWrite = !dim;
  if (hl > 0) mat.emissive.copy(mat.color).multiplyScalar(0.5 * hl);
  else mat.emissive.setRGB(0, 0, 0);
}

// Positions are measured from the canvas's left edge, so labels anchor at left-0 even on right-to-left pages.
const LABEL_CLASS =
  "absolute left-0 top-0 whitespace-nowrap rounded-full border-2 bg-surface px-2 py-0.5 text-[12px] font-semibold leading-tight text-ink shadow-lab will-change-transform sm:text-[13px]";

/**
 * Labels live in one plain DOM layer over the canvas (no nested React roots).
 * Each frame the driver projects anchors to screen space; placeLabels keeps
 * them inside the canvas, hides ones anchored far off-screen and stops them
 * overlapping, so labels are never cut off at the edges.
 */
interface LabelEl {
  el: HTMLSpanElement;
  text: string;
  color: string;
  dim: boolean | null;
  shown: boolean;
  /** Measured size for `text`; null when the text changed and needs measuring. */
  size: { w: number; h: number } | null;
}

export class LabelLayer {
  /** Puts label text into the page's language (scene code writes English). */
  private translate: Translate = identity;
  setTranslate(t: Translate) {
    this.translate = t;
  }
  private els = new Map<string, LabelEl>();
  private pending: { id: string; x: number; y: number; text: string; color: string; dim: boolean; priority: number }[] = [];
  private hostEl: HTMLDivElement | null = null;
  private memory = new Map<string, number>();
  private onFonts = () => {
    for (const l of this.els.values()) l.size = null;
  };
  attach(el: HTMLDivElement | null) {
    this.hostEl = el;
    // Web fonts change label widths: measure again once they arrive.
    if (el) document.fonts?.addEventListener?.("loadingdone", this.onFonts);
    else document.fonts?.removeEventListener?.("loadingdone", this.onFonts);
  }
  begin() {
    this.pending = [];
  }
  place(id: string, x: number, y: number, text: string, color: string, dim: boolean, priority: number) {
    this.pending.push({ id, x, y, text: this.translate(text), color, dim, priority });
  }
  /**
   * Writes, then one batched read, then writes: at most one layout per frame,
   * and only when a label's text changed. Hidden labels are shown before they
   * are measured (a display:none element measures 0 wide, which let labels overlap).
   */
  end(width: number, height: number) {
    const host = this.hostEl;
    if (!host) return;
    const items = this.pending.map((p) => {
      let l = this.els.get(p.id);
      if (!l) {
        const el = document.createElement("span");
        el.className = LABEL_CLASS;
        // Each label reads in its own direction (Urdu right to left, "0.1 kg" left to right).
        el.dir = "auto";
        host.appendChild(el);
        l = { el, text: "", color: "", dim: null, shown: true, size: null };
        this.els.set(p.id, l);
      }
      if (l.text !== p.text) {
        l.el.textContent = p.text;
        l.text = p.text;
        l.size = null;
      }
      if (l.color !== p.color) {
        l.el.style.borderColor = p.color;
        l.color = p.color;
      }
      if (l.dim !== p.dim) {
        l.el.style.opacity = p.dim ? "0.45" : "1";
        l.dim = p.dim;
      }
      if (!l.size && !l.shown) {
        l.el.style.display = "";
        l.shown = true;
      }
      return { p, l };
    });
    for (const { l } of items) if (!l.size) l.size = { w: l.el.offsetWidth || 60, h: l.el.offsetHeight || 22 };
    const boxes = items.map(({ p, l }) => ({ id: p.id, x: p.x, y: p.y, w: l.size!.w, h: l.size!.h, priority: p.priority }));
    const placed = new Map(placeLabels(boxes, width, height, 28, this.memory).map((q) => [q.id, q]));
    for (const [id, l] of this.els) {
      const q = placed.get(id);
      if (!q) {
        if (l.shown) {
          l.el.style.display = "none";
          l.shown = false;
        }
        continue;
      }
      if (!l.shown) {
        l.el.style.display = "";
        l.shown = true;
      }
      l.el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
    }
  }
  clear() {
    for (const l of this.els.values()) l.el.remove();
    this.els.clear();
    this.memory.clear();
  }
}

function BoxP({ p, c, grab }: { p: Extract<Prim, { k: "box" }>; c: Colors; grab: THREE.Color }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMaterial(c.tone[p.tone], { rough: p.tone === "metal" ? 0.35 : 0.6, metal: p.tone === "metal" ? 0.4 : 0.02 });
  useRegister(p.id, (q, vis, dim, hl) => {
    const m = mesh.current;
    if (!m || q.k !== "box") return;
    m.visible = vis;
    m.position.set(...q.p);
    m.scale.set(...q.s);
    m.rotation.z = q.rz ?? 0;
    applyLook(mat, dim, hl, grab);
  });
  return (
    <mesh ref={mesh} material={mat}>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  );
}

function BallP({ p, c, grab }: { p: Extract<Prim, { k: "ball" }>; c: Colors; grab: THREE.Color }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMaterial(c.tone[p.tone], { rough: 0.35, metal: p.tone === "metal" ? 0.6 : 0.05 });
  useRegister(p.id, (q, vis, dim, hl) => {
    const m = mesh.current;
    if (!m || q.k !== "ball") return;
    m.visible = vis;
    m.position.set(...q.p);
    m.scale.setScalar(q.r);
    applyLook(mat, dim, hl, grab);
  });
  return (
    <mesh ref={mesh} material={mat}>
      <sphereGeometry args={[1, 32, 20]} />
    </mesh>
  );
}

function PuckP({ p, c, grab }: { p: Extract<Prim, { k: "puck" }>; c: Colors; grab: THREE.Color }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMaterial(c.tone[p.tone], { rough: 0.4 });
  useRegister(p.id, (q, vis, dim, hl) => {
    const m = mesh.current;
    if (!m || q.k !== "puck") return;
    m.visible = vis;
    m.position.set(...q.p);
    m.scale.set(q.r, q.h, q.r);
    applyLook(mat, dim, hl, grab);
  });
  return (
    <mesh ref={mesh} material={mat}>
      <cylinderGeometry args={[1, 1, 1, 40]} />
    </mesh>
  );
}

function RodP({ p, c, grab }: { p: Extract<Prim, { k: "rod" }>; c: Colors; grab: THREE.Color }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMaterial(c.tone[p.tone], { rough: 0.7 });
  useRegister(p.id, (q, vis, dim, hl) => {
    const m = mesh.current;
    if (!m || q.k !== "rod") return;
    const a = new THREE.Vector3(...q.a);
    tmpV.set(...q.b).sub(a);
    const len = tmpV.length();
    m.visible = vis && len > 1e-4;
    m.position.copy(a).addScaledVector(tmpV, 0.5);
    tmpQ.setFromUnitVectors(UP, tmpV.normalize());
    m.quaternion.copy(tmpQ);
    const r = q.r ?? 0.01;
    m.scale.set(r, len, r);
    applyLook(mat, dim, hl, grab);
  });
  return (
    <mesh ref={mesh} material={mat}>
      <cylinderGeometry args={[1, 1, 1, 10]} />
    </mesh>
  );
}

/** Rewrites a spring's tube for a new length or thickness (keeps the wire round). */
function shapeHelix(geo: THREE.BufferGeometry, coils: number, r: number, len: number, wire: number) {
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  const nrm = geo.getAttribute("normal") as THREE.BufferAttribute;
  writeHelix(pos.array as Float32Array, nrm.array as Float32Array, coils, r, len, wire);
  pos.needsUpdate = true;
  nrm.needsUpdate = true;
  geo.computeBoundingSphere();
}

function SpringP({ p, c, grab }: { p: Extract<Prim, { k: "spring" }>; c: Colors; grab: THREE.Color }) {
  const mesh = useRef<THREE.Mesh>(null);
  const shape = useRef({ len: -1, r: -1, wire: -1 });
  const mat = useMaterial(c.tone[p.tone], { rough: 0.3, metal: 0.5 });
  const coils = p.coils ?? 10;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = helixVertexCount(coils);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setIndex(new THREE.BufferAttribute(helixIndex(coils), 1));
    return g;
  }, [coils]);
  useEffect(
    () => () => {
      geo.dispose();
      shape.current = { len: -1, r: -1, wire: -1 };
    },
    [geo],
  );
  useRegister(p.id, (q, vis, dim, hl) => {
    const m = mesh.current;
    if (!m || q.k !== "spring") return;
    const a = new THREE.Vector3(...q.a);
    tmpV.set(...q.b).sub(a);
    const len = tmpV.length();
    m.visible = vis && len > 1e-4;
    m.position.copy(a);
    tmpQ.setFromUnitVectors(UP, tmpV.normalize());
    m.quaternion.copy(tmpQ);
    const r = q.r ?? 0.05;
    const wire = wireRadius(r, q.wire);
    const s = shape.current;
    if (Math.abs(len - s.len) > 1e-4 || r !== s.r || wire !== s.wire) {
      shapeHelix(geo, coils, r, len, wire);
      shape.current = { len, r, wire };
    }
    applyLook(mat, dim, hl, grab);
  });
  return <mesh ref={mesh} geometry={geo} material={mat} />;
}

function GroundP({ p, c }: { p: Extract<Prim, { k: "ground" }>; c: Colors }) {
  const mat = useMaterial(c.surface[p.surface], { rough: p.surface === "ice" ? 0.15 : 0.9, metal: 0 });
  const mesh = useRef<THREE.Mesh>(null);
  useRegister(p.id, (q, vis, dim) => {
    if (!mesh.current || q.k !== "ground") return;
    mesh.current.visible = vis;
    mesh.current.position.set((q.x0 + q.x1) / 2, q.y - 0.03, (q.z0 + q.z1) / 2);
    mesh.current.scale.set(q.x1 - q.x0, 0.06, q.z1 - q.z0);
    setOpacity(mat, dim ? 0.6 : 1);
  });
  return (
    <mesh ref={mesh} material={mat}>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  );
}

function ArrowP({ p, c }: { p: Extract<Prim, { k: "arrow" }>; c: Colors }) {
  const group = useRef<THREE.Group>(null);
  const shaft = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Mesh>(null);
  const color = c.tone[p.tone];
  const mat = useMaterial(color, { rough: 0.45 });
  const r0 = p.tone === "force" ? 0.032 : p.tone === "velocity" ? 0.026 : 0.022;
  useRegister(p.id, (q, vis, dim, hl) => {
    // Highlighted arrows get a little thicker as well as brighter.
    const r = r0 * (1 + 0.3 * hl);
    const g = group.current;
    if (!g || q.k !== "arrow" || !shaft.current || !head.current) return;
    tmpV.set(...q.v);
    const len = tmpV.length();
    const show = vis && len > 0.02;
    g.visible = show;
    if (!show) return;
    g.position.set(...q.from);
    tmpQ.setFromUnitVectors(UP, tmpV.normalize());
    g.quaternion.copy(tmpQ);
    const headLen = Math.min(len * 0.4, r0 * 6);
    shaft.current.scale.set(r, Math.max(len - headLen, 1e-3), r);
    shaft.current.position.y = (len - headLen) / 2;
    head.current.scale.set(r * 2.6, headLen, r * 2.6);
    head.current.position.y = len - headLen / 2;
    applyArrowLook(mat, dim, hl);
  });
  return (
    <group ref={group}>
      <mesh ref={shaft} material={mat}>
        <cylinderGeometry args={[1, 1, 1, 12]} />
      </mesh>
      <mesh ref={head} material={mat}>
        <coneGeometry args={[1, 1, 16]} />
      </mesh>
    </group>
  );
}

function PathP({ p, c }: { p: Extract<Prim, { k: "path" }>; c: Colors }) {
  const ref = useRef<THREE.Object3D>(null);
  const pts = useMemo(() => p.pts.map((q) => new THREE.Vector3(...q)), [p.pts]);
  useRegister(p.id, (q, vis, dim) => {
    if (!ref.current) return;
    ref.current.visible = vis;
    const m = (ref.current as THREE.Mesh).material as THREE.Material | undefined;
    if (m) setOpacity(m, dim ? 0.3 : 1);
  });
  return <Line ref={ref as never} points={pts} color={c.tone[p.tone]} lineWidth={2} dashed={!!p.dashed} dashSize={0.06} gapSize={0.05} transparent />;
}

function DotsP({ p, c }: { p: Extract<Prim, { k: "dots" }>; c: Colors }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 12, 8), []);
  const mat = useMaterial(c.tone[p.tone], { rough: 0.5 });
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  useEffect(() => () => geo.dispose(), [geo]);
  useRegister(p.id, (q, vis, dim) => {
    const m = mesh.current;
    if (!m || q.k !== "dots") return;
    m.visible = vis;
    const r = q.r ?? 0.04;
    m.count = Math.min(q.pts.length, q.max);
    for (let i = 0; i < m.count; i++) m.setMatrixAt(i, m4.makeScale(r, r, r).setPosition(q.pts[i][0], q.pts[i][1], q.pts[i][2]));
    m.instanceMatrix.needsUpdate = true;
    setOpacity(mat, dim ? 0.3 : 1);
  });
  return <instancedMesh ref={mesh} args={[geo, mat, p.max]} frustumCulled={false} />;
}

function ArcP({ p, c }: { p: Extract<Prim, { k: "arc" }>; c: Colors }) {
  const N = 48;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((N + 1) * 3), 3));
    return g;
  }, []);
  const mat = useMemo(() => new THREE.LineBasicMaterial({ color: c.tone[p.tone], transparent: true }), [c, p.tone]);
  const line = useMemo(() => new THREE.Line(geo, mat), [geo, mat]);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  useRegister(p.id, (q, vis, dim) => {
    if (q.k !== "arc") return;
    setVisible(line, vis);
    setOpacity(mat, dim ? 0.3 : 1);
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i <= N; i++) {
      const a = q.a0 + ((q.a1 - q.a0) * i) / N;
      if (q.plane === "xy") pos.setXYZ(i, q.c[0] + q.r * Math.cos(a), q.c[1] + q.r * Math.sin(a), q.c[2]);
      else pos.setXYZ(i, q.c[0] + q.r * Math.cos(a), q.c[1], q.c[2] + q.r * Math.sin(a));
    }
    pos.needsUpdate = true;
  });
  return <primitive object={line} />;
}

function BarP({ p, c }: { p: Extract<Prim, { k: "bar" }>; c: Colors }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMaterial(c.tone[p.tone], { rough: 0.5 });
  useRegister(p.id, (q, vis, dim) => {
    if (!mesh.current || q.k !== "bar") return;
    const w = q.value * q.scale;
    mesh.current.visible = vis && Math.abs(w) > 1e-3;
    mesh.current.position.set(q.p[0] + w / 2, q.p[1], q.p[2]);
    mesh.current.scale.set(Math.max(Math.abs(w), 1e-3), 0.09, 0.09);
    setOpacity(mat, dim ? 0.3 : 1);
  });
  return (
    <mesh ref={mesh} material={mat}>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  );
}

function Prims({ prims, c }: { prims: Prim[]; c: Colors }) {
  const grab = useMemo(() => new THREE.Color(c.grab), [c.grab]);
  return (
    <>
      {prims.map((p) => {
        switch (p.k) {
          case "box":
            return <BoxP key={p.id} p={p} c={c} grab={grab} />;
          case "ball":
            return <BallP key={p.id} p={p} c={c} grab={grab} />;
          case "puck":
            return <PuckP key={p.id} p={p} c={c} grab={grab} />;
          case "rod":
            return <RodP key={p.id} p={p} c={c} grab={grab} />;
          case "spring":
            return <SpringP key={p.id} p={p} c={c} grab={grab} />;
          case "ground":
            return <GroundP key={p.id} p={p} c={c} />;
          case "arrow":
            return <ArrowP key={p.id} p={p} c={c} />;
          case "path":
            return <PathP key={`${p.id}-${p.pts.length}-${p.pts[0]?.join()}-${p.pts.at(-1)?.join()}`} p={p} c={c} />;
          case "dots":
            return <DotsP key={p.id} p={p} c={c} />;
          case "arc":
            return <ArcP key={p.id} p={p} c={c} />;
          case "bar":
            return <BarP key={p.id} p={p} c={c} />;
          default:
            return null;
        }
      })}
    </>
  );
}

/** Per-frame driver: computes the frame and updates every primitive. */
const projected = new THREE.Vector3();
function labelAnchor(p: Prim): [number, number, number] | null {
  if (p.k === "label") return p.p;
  if (p.k === "arrow" && p.label) {
    const len = Math.hypot(p.v[0], p.v[1], p.v[2]) || 1;
    return [p.from[0] + p.v[0] * (1 + 0.16 / len), p.from[1] + p.v[1] * (1 + 0.16 / len) + 0.1, p.from[2] + p.v[2] * (1 + 0.16 / len)];
  }
  if (p.k === "bar" && p.label) return [p.p[0] + (p.value * p.scale) / 2, p.p[1] + 0.22, p.p[2]];
  return null;
}

function Driver({ store, registry, labels, colors }: { store: StageStore; registry: Registry; labels: LabelLayer; colors: Colors }) {
  const lastPush = useRef(0);
  useFrame(({ clock, camera, size }) => {
    const s = store.getState();
    const scene = getScene(s.sceneId);
    const cue = scene.cues[s.cue] ?? { duration: Infinity };
    const f = scene.frame(cueTime(s.t, cue), s.params, s.cue);
    const pulse = s.reducedMotion ? 1 : 0.7 + 0.3 * Math.sin(clock.elapsedTime * 4);
    const hlOn = s.highlight.length > 0;
    labels.begin();
    for (const p of f.prims) {
      const isHl = hlOn && matchesAny(p, s.highlight);
      const vis = isVisible(p, s.show);
      const dim = hlOn && !isHl && p.k !== "ground";
      registry.get(p.id)?.(p, vis, dim, isHl ? pulse : 0);
      const anchor = vis ? labelAnchor(p) : null;
      if (anchor && !(p.k === "arrow" && Math.hypot(p.v[0], p.v[1], p.v[2]) < 0.02)) {
        projected.set(anchor[0], anchor[1], anchor[2]).project(camera);
        if (projected.z < 1) {
          const text = p.k === "label" ? p.text : (p as { label?: string }).label ?? "";
          const color = "tone" in p && p.tone ? colors.tone[p.tone] : colors.line;
          const priority = labelPriority(p.k, isHl);
          labels.place(p.id, (projected.x * 0.5 + 0.5) * size.width, (-projected.y * 0.5 + 0.5) * size.height, text, color, hlOn && !isHl, priority);
        }
      }
    }
    labels.end(size.width, size.height);
    const now = performance.now();
    if (f.readouts && now - lastPush.current > 120) {
      lastPush.current = now;
      s.set({ readouts: f.readouts });
    }
  });
  return null;
}

/** Flies the camera to each step's view, fitted to the canvas's shape. */
function Rig({ store }: { store: StageStore }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const target = useRef(new THREE.Vector3());
  const first = useRef(true);

  useEffect(() => {
    const compute = () => {
      const s = store.getState();
      const scene = getScene(s.sceneId);
      const view = s.view.auto ? autoView(s.view, scene.frame(0, s.params, s.cue).prims) : s.view;
      const { position } = fitCamera(view, size.width / Math.max(1, size.height), camera.fov);
      goal.current = { pos: new THREE.Vector3(...position), target: new THREE.Vector3(...view.target) };
      if (first.current || s.reducedMotion) {
        camera.position.copy(goal.current.pos);
        target.current.copy(goal.current.target);
        camera.lookAt(target.current);
        first.current = false;
      }
    };
    compute();
    let epoch = store.getState().epoch;
    return store.subscribe((s) => {
      if (s.epoch !== epoch) {
        epoch = s.epoch;
        compute();
      }
    });
  }, [store, camera, size.width, size.height]);

  useFrame((_, dt) => {
    const g = goal.current;
    if (!g) return;
    const k = store.getState().reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    camera.position.lerp(g.pos, k);
    target.current.lerp(g.target, k);
    camera.lookAt(target.current);
    if (controls) controls.target.copy(target.current);
    if (camera.position.distanceTo(g.pos) < 1e-3 && target.current.distanceTo(g.target) < 1e-3) goal.current = null;
  });
  return null;
}

function Content({ labels }: { labels: LabelLayer }) {
  const store = useStageApi();
  const sceneId = useStage((s) => s.sceneId);
  const cue = useStage((s) => s.cue);
  const params = useStage((s) => s.params);
  const c = useColors();
  const registry = useMemo<Registry>(() => new Map(), []);
  const prims = useMemo(() => getScene(sceneId).frame(0, params, cue).prims.filter((p) => p.k !== "plot"), [sceneId, cue, params]);
  return (
    <RegistryContext.Provider value={registry}>
      <Prims prims={prims} c={c} />
      <Driver store={store} registry={registry} labels={labels} colors={c} />
      <Rig store={store} />
    </RegistryContext.Provider>
  );
}

export interface Scene3DProps {
  label: string;
  active: boolean;
  onReady?: () => void;
  onLost?: () => void;
}

export default function Scene3D({ label, active, onReady, onLost }: Scene3DProps) {
  const store = useStageApi();
  const orbit = useStage((s) => s.orbit);
  const c = useColors();
  const [labels] = useState(() => new LabelLayer());
  const { tl } = useLang();
  useEffect(() => {
    labels.setTranslate(tl);
  }, [labels, tl]);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    labels.attach(host);
    return () => {
      labels.attach(null);
      labels.clear();
    };
  }, [labels, host]);
  return (
    <div className="relative h-full w-full" style={{ touchAction: orbit ? "none" : "pan-y" }} role="img" aria-label={label} data-testid="scene-3d">
      <Canvas
        dpr={[1, 2]}
        frameloop={active ? "always" : "never"}
        camera={{ fov: 40, near: 0.05, far: 300, position: [0, 2, 8] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            onLost?.();
          });
          requestAnimationFrame(() => onReady?.());
        }}
      >
        <StageContextBridge store={store}>
          <hemisphereLight args={[c.dark ? "#cfe8ff" : "#ffffff", c.dark ? "#0b1d24" : "#b7c3cc", c.dark ? 0.9 : 1.1]} />
          <directionalLight position={[4, 8, 6]} intensity={c.dark ? 1.2 : 1.5} />
          <directionalLight position={[-5, 3, -4]} intensity={0.35} />
          <OrbitControls makeDefault enabled={orbit} enablePan={false} enableDamping minDistance={1} maxDistance={60} />
          <Content labels={labels} />
        </StageContextBridge>
      </Canvas>
      <div ref={setHost} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" />
    </div>
  );
}

/** R3F renders in its own React root; re-provide the stage store inside it. */
function StageContextBridge({ store, children }: { store: StageStore; children: React.ReactNode }) {
  return <StageContext.Provider value={store}>{children}</StageContext.Provider>;
}
