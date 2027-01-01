/**
 * Renderer-agnostic scene description for guided tours. A scene's frame
 * function returns these primitives; the 3D renderer (three.js) and the 2D
 * renderer (canvas) draw the same list, so both always agree.
 */
export type V3 = [number, number, number];

/** One visual language: force red, velocity blue, acceleration green, momentum purple. */
export type Tone =
  | "force"
  | "velocity"
  | "accel"
  | "momentum"
  | "ink"
  | "muted"
  | "accent"
  | "a"
  | "b"
  | "c"
  | "metal"
  | "wood"
  | "rope"
  | "good"
  | "warn"
  /** Water and other liquids (not an arrow colour). */
  | "water";

export type Surface = "ice" | "wood" | "carpet" | "rubber" | "table" | "track" | "plain" | "moon" | "mars" | "jupiter";

interface Base {
  id: string;
  /** Group names used by step.show / beat.highlight (e.g. "arrows", "lane-ice"). */
  tags?: string[];
  /** Hidden this frame (the primitive still exists, so structure stays stable). */
  hide?: boolean;
  /** Optional primitives (arrows, labels, dots, bars, arcs) are shown only when a step asks; set true to always show. */
  always?: boolean;
}

export type Prim =
  | (Base & { k: "box"; p: V3; s: V3; tone: Tone; rz?: number })
  | (Base & { k: "ball"; p: V3; r: number; tone: Tone })
  | (Base & { k: "puck"; p: V3; r: number; h: number; tone: Tone })
  | (Base & { k: "arrow"; from: V3; v: V3; tone: Tone; label?: string })
  | (Base & { k: "rod"; a: V3; b: V3; tone: Tone; r?: number })
  | (Base & { k: "path"; pts: V3[]; tone: Tone; dashed?: boolean })
  | (Base & { k: "spring"; a: V3; b: V3; tone: Tone; r?: number; coils?: number; /** Wire radius (m); a stiffer spring is often thicker wire. */ wire?: number })
  | (Base & { k: "ground"; x0: number; x1: number; y: number; z0: number; z1: number; surface: Surface })
  | (Base & { k: "label"; p: V3; text: string; tone?: Tone })
  | (Base & { k: "dots"; pts: V3[]; tone: Tone; r?: number; max: number })
  | (Base & { k: "arc"; c: V3; r: number; a0: number; a1: number; tone: Tone; plane: "xy" | "xz" })
  | (Base & { k: "bar"; p: V3; value: number; scale: number; tone: Tone; label?: string })
  | (Base & {
      k: "plot";
      /**
       * Rough world extent [x0, y0, x1, y1], used for camera bounds. Graphs are
       * only drawn in 2D diagram steps, where the renderer sizes them to the canvas.
       */
      box: [number, number, number, number];
      xr: [number, number];
      yr: [number, number];
      xLabel: string;
      yLabel: string;
      series: { pts: [number, number][]; tone: Tone; dashed?: boolean; label?: string }[];
      marker?: { x: number; y: number; tone: Tone };
    });

export type PrimKind = Prim["k"];

export const OPTIONAL_KINDS: ReadonlySet<PrimKind> = new Set(["arrow", "label", "dots", "bar", "arc", "plot"]);

export type Params = Record<string, number>;

export interface Frame {
  prims: Prim[];
  readouts?: Record<string, number>;
}

export interface CueDef {
  /** Seconds of animation; Infinity for continuous (the frame handles periodicity). */
  duration: number;
  /** Repeat after a short hold (default true). */
  loop?: boolean;
  /** Pause at the end before repeating (default 1 s). */
  hold?: number;
}

export interface ReadoutDef {
  label: string;
  unit: string;
  decimals: number;
}

export interface SceneDef {
  id: string;
  /** Projection for 2D: side view with depth offset ("xy") or top-down ("xz"). */
  plane: "xy" | "xz";
  defaults: Params;
  cues: Record<string, CueDef>;
  readouts: Record<string, ReadoutDef>;
  frame(t: number, p: Params, cue: string): Frame;
}

export interface View {
  target: V3;
  /** Radius (m) of the sphere around target that must stay in view. */
  radius: number;
  /** Degrees around the vertical axis; 0 looks from +z toward −z. */
  yaw?: number;
  /** Degrees above the horizontal. */
  pitch?: number;
  /** Fit to the scene's contents; target/radius become the minimum framing. */
  auto?: boolean;
  /** Optional box to frame instead of a sphere: width (x), height (y), depth (z) in metres. */
  w?: number;
  h?: number;
  depth?: number;
}
