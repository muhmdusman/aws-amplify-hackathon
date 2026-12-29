import type { Control, Lesson, Outputs, Params } from "@/lib/schema/lesson";

/** \bind{token}{body} → \htmlData{bind=token}{body} (KaTeX trust: htmlData only). */
export function prepareLatex(tex: string): string {
  return tex.replace(/\\bind\{([a-z0-9-]+)\}/g, "\\htmlData{bind=$1}");
}

export function formatNumber(v: number, decimals: number): string {
  if (!Number.isFinite(v)) return "\\infty";
  const abs = Math.abs(v);
  if (abs !== 0 && (abs >= 1e5 || abs < Math.pow(10, -decimals))) {
    const [m, e] = v.toExponential(2).split("e");
    return `${m}\\times10^{${Number(e)}}`;
  }
  return v.toFixed(decimals);
}

export function controlDecimals(c: Control): number {
  return c.kind === "range" ? c.decimals : 0;
}

/** Fill {{token}} placeholders with live numbers. */
export function fillValues(l: Lesson, params: Params, outputs: Outputs): string {
  return l.equation.valuesTemplate.replace(/\{\{([a-z0-9-]+)\}\}/g, (_, token: string) => {
    const b = l.equation.bindings.find((x) => x.token === token);
    if (!b) return "?";
    if (b.controlId) {
      const c = l.controls.find((x) => x.id === b.controlId)!;
      return formatNumber(params[c.id], controlDecimals(c));
    }
    const o = l.outputs.find((x) => x.id === b.outputId)!;
    return formatNumber(outputs[o.id] * o.displayScale, o.decimals);
  });
}

/** Map a slider position in [0,1] to a value, honoring log scale and step. */
export function fromUnit(c: Extract<Control, { kind: "range" }>, u: number): number {
  const t = Math.min(1, Math.max(0, u));
  const raw = c.scale === "log" ? c.min * Math.pow(c.max / c.min, t) : c.min + t * (c.max - c.min);
  return snap(c, raw);
}

export function toUnit(c: Extract<Control, { kind: "range" }>, v: number): number {
  if (c.scale === "log") return Math.log(v / c.min) / Math.log(c.max / c.min);
  return (v - c.min) / (c.max - c.min);
}

export function snap(c: Extract<Control, { kind: "range" }>, v: number): number {
  const clamped = Math.min(c.max, Math.max(c.min, v));
  // Log controls snap relative to magnitude so small values stay reachable.
  const step = c.scale === "log" ? Math.max(c.min, Math.pow(10, Math.floor(Math.log10(clamped)) - 1)) : c.step;
  const snapped = Math.round(clamped / step) * step;
  return Number(Math.min(c.max, Math.max(c.min, snapped)).toFixed(10));
}

/** Keyboard nudge: ±1 step (log controls move ~2% of value), ×10 with PageUp/Down. */
export function nudge(c: Extract<Control, { kind: "range" }>, v: number, dir: number, big = false): number {
  if (c.scale === "log") {
    const factor = Math.pow(big ? 1.5 : 1.05, dir);
    return snap(c, v * factor);
  }
  return snap(c, v + dir * c.step * (big ? 10 : 1));
}
