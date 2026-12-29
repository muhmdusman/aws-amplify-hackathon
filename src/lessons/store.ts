"use client";
/**
 * Per-lesson state. React UI subscribes with selectors (updates only on user
 * input). The 3D render loop reads with getState() and never sets state.
 */
import { createStore, type StoreApi } from "zustand/vanilla";
import { useStore } from "zustand";
import { createContext, useContext } from "react";
import type { Lesson, Outputs, Params } from "@/lib/schema/lesson";
import { runModel } from "./models";

export interface LessonState {
  lessonId: string;
  params: Params;
  outputs: Outputs;
  /** Binding token currently being manipulated (highlights the formula). */
  active: string | null;
  /** Bumped when params are replaced wholesale (scene resets its sim). */
  epoch: number;
  running: boolean;
  /** Short note shown on the canvas after "Show me in the scene". */
  sceneNote: string | null;
  setParam: (id: string, v: number) => void;
  setParams: (p: Params, note?: string | null) => void;
  setActive: (token: string | null) => void;
  toggleRunning: () => void;
}

export type LessonStore = StoreApi<LessonState>;

export function createLessonStore(lesson: Lesson, initial: Params): LessonStore {
  let clearActive: ReturnType<typeof setTimeout> | undefined;
  return createStore<LessonState>()((set, get) => ({
    lessonId: lesson.id,
    params: initial,
    outputs: runModel(lesson.id, initial),
    active: null,
    epoch: 0,
    running: true,
    sceneNote: null,
    setParam: (id, v) => {
      const params = { ...get().params, [id]: v };
      set({ params, outputs: runModel(lesson.id, params), active: id });
      clearTimeout(clearActive);
      clearActive = setTimeout(() => set({ active: null }), 1200);
    },
    setParams: (p, note = null) => {
      const params = { ...get().params, ...p };
      set({ params, outputs: runModel(lesson.id, params), epoch: get().epoch + 1, sceneNote: note });
    },
    setActive: (token) => set({ active: token }),
    toggleRunning: () => set({ running: !get().running }),
  }));
}

export const LessonStoreContext = createContext<LessonStore | null>(null);

export function useLessonStore<T>(selector: (s: LessonState) => T): T {
  const store = useContext(LessonStoreContext);
  if (!store) throw new Error("useLessonStore outside LessonStoreContext");
  return useStore(store, selector);
}

export function useLessonStoreApi(): LessonStore {
  const store = useContext(LessonStoreContext);
  if (!store) throw new Error("useLessonStoreApi outside LessonStoreContext");
  return store;
}
