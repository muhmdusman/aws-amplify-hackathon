/**
 * Label placement shared by both renderers. Labels whose anchor is well
 * outside the canvas are hidden (not piled up at the edge); labels that
 * would overlap move one row up or down, or sideways, and are dropped if
 * there is no room. A label keeps the spot it had last frame when it can,
 * so labels don't jump around while things move.
 */
export interface LabelBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  priority: number;
}

export interface Placed {
  id: string;
  x: number;
  y: number;
}

/**
 * Candidate spots as [rows down, half-widths right]: the anchor, one row up or
 * down, then shifted so an edge sits at the anchor. Never further: a label
 * moved two rows away could be read as belonging to something else.
 */
const SPOTS: [number, number][] = [
  [0, 0],
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];
const ALL = SPOTS.map((_, i) => i);

export function placeLabels(boxes: LabelBox[], width: number, height: number, margin = 28, memory?: Map<string, number>): Placed[] {
  const out: Placed[] = [];
  const taken: { x0: number; y0: number; x1: number; y1: number }[] = [];
  const sorted = [...boxes].sort((a, b) => b.priority - a.priority);
  for (const b of sorted) {
    if (b.x < -margin || b.x > width + margin || b.y < -margin || b.y > height + margin) continue;
    const last = memory?.get(b.id);
    const order = last !== undefined && last > 0 ? [last, ...ALL.filter((k) => k !== last)] : ALL;
    for (const k of order) {
      const [row, side] = SPOTS[k];
      const x0 = Math.min(Math.max(b.x - b.w / 2 + side * (b.w / 2 + 4), 4), Math.max(4, width - b.w - 4));
      const y0 = Math.min(Math.max(b.y - b.h / 2 + row * (b.h + 5), 4), Math.max(4, height - b.h - 4));
      const r = { x0, y0, x1: x0 + b.w, y1: y0 + b.h };
      if (taken.some((t) => r.x0 < t.x1 + 2 && r.x1 > t.x0 - 2 && r.y0 < t.y1 + 2 && r.y1 > t.y0 - 2)) continue;
      taken.push(r);
      out.push({ id: b.id, x: x0, y: y0 });
      memory?.set(b.id, k);
      break;
    }
  }
  return out;
}

/** Placement order: highlighted labels first, then names (they stay put), then arrow and bar labels. */
export function labelPriority(kind: string, highlighted: boolean): number {
  return (highlighted ? 10 : 0) + (kind === "label" ? 3 : 2);
}
