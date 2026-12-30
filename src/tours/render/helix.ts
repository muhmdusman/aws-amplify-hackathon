/**
 * A coil spring as a tube of constant wire thickness running from y = 0 to
 * y = len. The vertices are rewritten whenever the spring's length changes, so
 * a stretched spring shows open coils and a short one closes up. (Scaling one
 * fixed tube along its length instead flattens the wire into a tall ribbon,
 * which made long springs look like a solid stack of coins.)
 */
export const HELIX_PER_COIL = 16;
export const HELIX_RADIAL = 6;

export const helixVertexCount = (coils: number) => (Math.max(1, Math.round(coils)) * HELIX_PER_COIL + 1) * HELIX_RADIAL;

/** Triangle indices for the tube, wound so the faces point outwards. */
export function helixIndex(coils: number): Uint32Array {
  const n = Math.max(1, Math.round(coils)) * HELIX_PER_COIL;
  const R = HELIX_RADIAL;
  const idx = new Uint32Array(n * R * 6);
  let o = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < R; j++) {
      const a = i * R + j;
      const b = (i + 1) * R + j;
      const c = (i + 1) * R + ((j + 1) % R);
      const d = i * R + ((j + 1) % R);
      idx[o++] = a;
      idx[o++] = d;
      idx[o++] = b;
      idx[o++] = b;
      idx[o++] = d;
      idx[o++] = c;
    }
  return idx;
}

/**
 * Writes positions and unit normals for a helix of `coils` turns, coil radius
 * `r` and length `len` (metres), made of wire of radius `wire`.
 */
export function writeHelix(pos: Float32Array, nrm: Float32Array, coils: number, r: number, len: number, wire: number): void {
  const turns = Math.max(1, Math.round(coils));
  const n = turns * HELIX_PER_COIL;
  const w = turns * Math.PI * 2;
  let o = 0;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const th = f * w;
    const cs = Math.cos(th);
    const sn = Math.sin(th);
    // Along the wire: d/df of (r cos th, f len, r sin th), normalised.
    let tx = -r * sn * w;
    let ty = len;
    let tz = r * cs * w;
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl;
    ty /= tl;
    tz /= tl;
    // Outward from the spring's axis (at right angles to the wire), and the third direction.
    const nx = cs;
    const nz = sn;
    const bx = ty * nz;
    const by = tz * nx - tx * nz;
    const bz = -ty * nx;
    for (let j = 0; j < HELIX_RADIAL; j++) {
      const ph = (j / HELIX_RADIAL) * Math.PI * 2;
      const cp = Math.cos(ph);
      const sp = Math.sin(ph);
      const ux = cp * nx + sp * bx;
      const uy = sp * by;
      const uz = cp * nz + sp * bz;
      pos[o] = r * cs + wire * ux;
      pos[o + 1] = f * len + wire * uy;
      pos[o + 2] = r * sn + wire * uz;
      nrm[o] = ux;
      nrm[o + 1] = uy;
      nrm[o + 2] = uz;
      o += 3;
    }
  }
}

/** Wire radius for a spring prim: given, or in proportion to the coil radius. */
export const wireRadius = (r: number, wire?: number) => wire ?? Math.max(0.004, r * 0.12);
