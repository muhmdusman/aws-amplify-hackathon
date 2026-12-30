"use client";
import { useSyncExternalStore } from "react";

export interface Palette {
  bg: string;
  ink: string;
  ink2: string;
  line: string;
  grid: string;
  accent: string;
  grab: string;
  force: string;
  vel: string;
  exact: string;
  sim: string;
  warn: string;
  surface: string;
  fieldPos: string;
  fieldNeg: string;
  dark: boolean;
}

const VARS: Record<Exclude<keyof Palette, "dark">, string> = {
  bg: "--bg",
  ink: "--ink",
  ink2: "--ink-2",
  line: "--line",
  grid: "--line",
  accent: "--accent",
  grab: "--grab",
  force: "--vector-force",
  vel: "--vector-vel",
  exact: "--exact",
  sim: "--sim",
  warn: "--warn",
  surface: "--surface",
  fieldPos: "--field-pos",
  fieldNeg: "--field-neg",
};

let cached: Palette | null = null;
let cachedTheme = "";

function read(): Palette {
  const theme = document.documentElement.dataset.theme ?? "light";
  if (cached && cachedTheme === theme) return cached;
  const cs = getComputedStyle(document.documentElement);
  const p = Object.fromEntries(Object.entries(VARS).map(([k, v]) => [k, cs.getPropertyValue(v).trim() || "#888"])) as Omit<Palette, "dark">;
  cached = { ...p, dark: theme === "dark" };
  cachedTheme = theme;
  return cached;
}

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}

const SERVER: Palette = {
  bg: "#eef3f6", ink: "#0f1b2d", ink2: "#46566a", line: "#c6d1da", grid: "#c6d1da", accent: "#13315c", grab: "#ffd23f",
  force: "#d62f3b", vel: "#0b7fa6", exact: "#0c8a6a", sim: "#d9480f", warn: "#b4410a", surface: "#ffffff", fieldPos: "#d9480f", fieldNeg: "#1c6fd1", dark: false,
};

export function usePalette(): Palette {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}
