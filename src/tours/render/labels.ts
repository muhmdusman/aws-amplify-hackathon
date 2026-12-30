/**
 * Label placement shared by both renderers. Labels whose anchor is well
 * outside the canvas are hidden (not piled up at the edge); labels that
 * would overlap are nudged up or down, and dropped if there is no room.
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

const OFFSETS = [0, -1, 1, -2, 2];

export function placeLabels(boxes: LabelBox[], width: number, height: number, margin = 28): Placed[] {
  const out: Placed[] = [];
  const taken: { x0: number; y0: number; x1: number; y1: number }[] = [];
  const sorted = [...boxes].sort((a, b) => b.priority - a.priority);
  for (const b of sorted) {
    if (b.x < -margin || b.x > width + margin || b.y < -margin || b.y > height + margin) continue;
    // Try the anchor first, then one and two rows above and below it.
    for (const k of OFFSETS) {
      const x0 = Math.min(Math.max(b.x - b.w / 2, 4), Math.max(4, width - b.w - 4));
      const y0 = Math.min(Math.max(b.y - b.h / 2 + k * (b.h + 3), 4), Math.max(4, height - b.h - 4));
      const r = { x0, y0, x1: x0 + b.w, y1: y0 + b.h };
      if (taken.some((t) => r.x0 < t.x1 + 2 && r.x1 > t.x0 - 2 && r.y0 < t.y1 + 2 && r.y1 > t.y0 - 2)) continue;
      taken.push(r);
      out.push({ id: b.id, x: x0, y: y0 });
      break;
    }
  }
  return out;
}
