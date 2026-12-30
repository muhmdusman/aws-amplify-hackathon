"use client";
/**
 * The stage store is everything a renderer needs: which scene and cue, the
 * parameters, the camera view, what to show and highlight, and the clock.
 * Renderers read it with getState() inside their frame loops (no React
 * re-renders per frame); UI components subscribe with selectors.
 */
import { createContext, useContext, useEffect } from "react";
import { useStore } from "zustand";
import { createStore, type StoreApi } from "zustand/vanilla";
import type { Params, View } from "./types";

export interface StageState {
  sceneId: string;
  cue: string;
  params: Params;
  view: View;
  show: string[];
  highlight: string[];
  stage: "3d" | "diagram";
  /** Scene seconds since the step (or replay) started. */
  t: number;
  playing: boolean;
  speed: number;
  timeScale: number;
  /** Bumped whenever the camera should re-frame (step change, replay, param change). */
  epoch: number;
  orbit: boolean;
  reducedMotion: boolean;
  readouts: Record<string, number>;
  /** Read-aloud: the clock waits just before this scene time until the current sentence has been spoken. */
  holdAt: number | null;
  set: (patch: Partial<StageState>) => void;
  tick: (dt: number) => void;
}

export type StageStore = StoreApi<StageState>;

export function createStageStore(init: Pick<StageState, "sceneId" | "cue" | "params" | "view"> & Partial<StageState>): StageStore {
  return createStore<StageState>()((set, get) => ({
    show: [],
    highlight: [],
    stage: "3d",
    t: 0,
    playing: true,
    speed: 1,
    timeScale: 1,
    epoch: 0,
    orbit: false,
    reducedMotion: false,
    readouts: {},
    holdAt: null,
    ...init,
    set: (patch) => set(patch),
    tick: (dt) => {
      const s = get();
      if (!s.playing) return;
      let t = s.t + Math.min(dt, 0.1) * s.speed * s.timeScale;
      // Stop just short of the hold point, so the next sentence doesn't start yet.
      if (s.holdAt !== null && t > s.holdAt - 1e-3) t = Math.max(s.t, s.holdAt - 1e-3);
      if (t !== s.t) set({ t });
    },
  }));
}

export const StageContext = createContext<StageStore | null>(null);

export function useStageApi(): StageStore {
  const s = useContext(StageContext);
  if (!s) throw new Error("useStageApi outside StageContext");
  return s;
}

export function useStage<T>(selector: (s: StageState) => T): T {
  return useStore(useStageApi(), selector);
}

/** Drives the clock with requestAnimationFrame while the tab is visible. */
export function useStageClock(store: StageStore) {
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!document.hidden) store.getState().tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [store]);
}

/** prefers-reduced-motion, kept in the store so renderers can read it per frame. */
export function useReducedMotionSync(store: StageStore) {
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => store.getState().set({ reducedMotion: m.matches });
    apply();
    m.addEventListener("change", apply);
    return () => m.removeEventListener("change", apply);
  }, [store]);
}
