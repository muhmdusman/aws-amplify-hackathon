/** Scene code writes labels in English; this puts every drawn text into the page's language. */
import { identity, type Translate } from "@/i18n/labels";
import type { Prim } from "../types";

export function translatePrims(prims: Prim[], tl: Translate): Prim[] {
  if (tl === identity) return prims;
  return prims.map((p) => {
    switch (p.k) {
      case "label":
        return { ...p, text: tl(p.text) };
      case "arrow":
      case "bar":
        return p.label ? { ...p, label: tl(p.label) } : p;
      case "plot":
        return { ...p, xLabel: tl(p.xLabel), yLabel: tl(p.yLabel), series: p.series.map((x) => (x.label ? { ...x, label: tl(x.label) } : x)) };
      default:
        return p;
    }
  });
}
