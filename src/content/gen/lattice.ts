// Lattice geometry + small utilities shared by the content generators.
// Milepost id = row * cols + col. Odd rows are offset half a step to the right.

/** A point in design space: x = column (+0.5 on odd rows), y = row. */
export type Pt = [number, number];
/** Lattice coordinates [col, row]. */
export type Cell = [number, number];

export const ROW_H = Math.sqrt(3) / 2;

export function neighbours(c: number, r: number, cols: number, rows: number): Cell[] {
  const out: Cell[] = [[c - 1, r], [c + 1, r]];
  const d = r % 2 === 0 ? [-1, 0] : [0, 1];
  for (const dr of [-1, 1]) for (const dc of d) out.push([c + dc, r + dr]);
  return out.filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows);
}

/** Design-space position of a milepost. */
export const pos = (c: number, r: number): Pt => [c + (r % 2 ? 0.5 : 0), r];

/** Hex (odd-r offset) distance in lattice steps. */
export function hexDist(c1: number, r1: number, c2: number, r2: number): number {
  const q1 = c1 - (r1 - (r1 & 1)) / 2;
  const q2 = c2 - (r2 - (r2 & 1)) / 2;
  const dq = q1 - q2, dr = r1 - r2;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

export function pointInPoly([x, y]: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Distance from point to polyline, using physical (isotropic) coordinates. */
export function distToPolyline([x, y]: Pt, line: Pt[]): number {
  let best = Infinity;
  const P = [x, y * ROW_H];
  for (let i = 0; i + 1 < line.length; i++) {
    const A = [line[i][0], line[i][1] * ROW_H], B = [line[i + 1][0], line[i + 1][1] * ROW_H];
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const len2 = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / len2));
    const d = Math.hypot(P[0] - (A[0] + t * dx), P[1] - (A[1] + t * dy));
    if (d < best) best = d;
  }
  return best;
}

export function physDist([x1, y1]: Pt, [x2, y2]: Pt): number {
  return Math.hypot(x1 - x2, (y1 - y2) * ROW_H);
}

function orient(a: Pt, b: Pt, c: Pt): number {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}
/** Proper intersection of segments ab and cd (touching counts as not crossing). */
export function segmentsCross(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
  return o1 * o2 < 0 && o3 * o4 < 0;
}
export function crossesPolyline(a: Pt, b: Pt, line: Pt[]): boolean {
  for (let i = 0; i + 1 < line.length; i++) if (segmentsCross(a, b, line[i], line[i + 1])) return true;
  return false;
}

/** mulberry32 seeded RNG. */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic white noise in [0,1) for integer coordinates. */
export function hash2(x: number, y: number, salt = 0): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(salt, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
