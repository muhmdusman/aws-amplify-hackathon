"use client";
/** Tone and surface colours from CSS variables, so both themes and both renderers agree. */
import { useSyncExternalStore } from "react";
import type { Surface, Tone } from "../types";

const TONE_VARS: Record<Tone, string> = {
  force: "--vector-force",
  velocity: "--vector-vel",
  accel: "--vector-acc",
  momentum: "--momentum",
  ink: "--ink",
  muted: "--ink-2",
  accent: "--accent",
  a: "--obj-a",
  b: "--obj-b",
  c: "--obj-c",
  metal: "--metal",
  wood: "--wood",
  rope: "--rope",
  good: "--success",
  warn: "--warn",
  water: "--obj-water",
};

const SURFACE_VARS: Record<Surface, string> = {
  ice: "--surf-ice",
  wood: "--surf-wood",
  carpet: "--surf-carpet",
  rubber: "--surf-rubber",
  table: "--surf-wood",
  track: "--surf-track",
  plain: "--surf-plain",
  moon: "--surf-moon",
  mars: "--surf-mars",
  jupiter: "--surf-jupiter",
};

export interface Colors {
  tone: Record<Tone, string>;
  surface: Record<Surface, string>;
  grab: string;
  ink: string;
  ink2: string;
  line: string;
  surface0: string;
  bg: string;
  dark: boolean;
}

let cache: { key: string; value: Colors } | null = null;

function read(): Colors {
  const theme = document.documentElement.dataset.theme ?? "light";
  if (cache && cache.key === theme) return cache.value;
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string) => cs.getPropertyValue(name).trim() || "#888888";
  const value: Colors = {
    tone: Object.fromEntries(Object.entries(TONE_VARS).map(([k, n]) => [k, v(n)])) as Record<Tone, string>,
    surface: Object.fromEntries(Object.entries(SURFACE_VARS).map(([k, n]) => [k, v(n)])) as Record<Surface, string>,
    grab: v("--grab"),
    ink: v("--ink"),
    ink2: v("--ink-2"),
    line: v("--line"),
    surface0: v("--surface"),
    bg: v("--bg"),
    dark: theme === "dark",
  };
  cache = { key: theme, value };
  return value;
}

const FALLBACK: Colors = {
  tone: {
    force: "#d62f3b", velocity: "#0b72a6", accel: "#0c8a4a", momentum: "#7c3aed", ink: "#0f1b2d", muted: "#46566a", accent: "#13315c",
    a: "#e8833a", b: "#5b6b82", c: "#8a6fb0", metal: "#8f9aa6", wood: "#a8743f", rope: "#6b5b4b", good: "#157a46", warn: "#b4410a", water: "#6cc0e5",
  },
  surface: { ice: "#cfe9f5", wood: "#d6b48a", carpet: "#b9897a", rubber: "#5d6066", table: "#d6b48a", track: "#c7cdd4", plain: "#dde4ea", moon: "#c9c9c2", mars: "#d9a27e", jupiter: "#d8c3a0" },
  grab: "#ffd23f", ink: "#0f1b2d", ink2: "#46566a", line: "#c6d1da", surface0: "#ffffff", bg: "#eef3f6", dark: false,
};

function subscribe(cb: () => void) {
  const obs = new MutationObserver(() => {
    cache = null;
    cb();
  });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}

export function useColors(): Colors {
  return useSyncExternalStore(subscribe, read, () => FALLBACK);
}

export function readColors(): Colors {
  return typeof document === "undefined" ? FALLBACK : read();
}
