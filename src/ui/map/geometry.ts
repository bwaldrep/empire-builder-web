/**
 * Render-side lattice geometry. Mirrors the documented convention in
 * engine/types.ts (milepost id = row * cols + col, odd rows offset half a step
 * right) so the map can be drawn without reaching into engine internals.
 * This module holds NO game rules — only positions and lookups for drawing
 * and hit-testing.
 */
import type { CityDef, GameContent, MilepostId, Terrain } from '../../engine/types.ts';

/** World units between adjacent mileposts. */
export const S = 10;
export const ROW_H = S * 0.866;

export interface MapModel {
  cols: number;
  rows: number;
  count: number;
  xs: Float32Array;
  ys: Float32Array;
  terrain: Terrain[];
  /** Every milepost of a city (capital: centre + 6 neighbours) -> city. */
  cityAt: Map<MilepostId, CityDef>;
  cityById: Map<string, CityDef>;
  /** Good id -> cities supplying it. */
  suppliers: Map<string, CityDef[]>;
  width: number;
  height: number;
}

export function idOf(row: number, col: number, cols: number): MilepostId {
  return row * cols + col;
}

export function rowCol(id: MilepostId, cols: number): [number, number] {
  return [Math.floor(id / cols), id % cols];
}

export function posOf(row: number, col: number): [number, number] {
  return [col * S + (row & 1 ? S / 2 : 0), row * ROW_H];
}

/** The 6 lattice neighbours (ids may be off-map: callers bounds-check via rows/cols). */
export function neighbours(id: MilepostId, cols: number, rows: number): MilepostId[] {
  const [r, c] = rowCol(id, cols);
  const odd = r & 1;
  const cand: [number, number][] = [
    [r, c - 1],
    [r, c + 1],
    [r - 1, odd ? c : c - 1],
    [r - 1, odd ? c + 1 : c],
    [r + 1, odd ? c : c - 1],
    [r + 1, odd ? c + 1 : c],
  ];
  const out: MilepostId[] = [];
  for (const [rr, cc] of cand) {
    if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) out.push(idOf(rr, cc, cols));
  }
  return out;
}

export function edgeKeyOf(a: MilepostId, b: MilepostId): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

const TERRAIN_CHAR: Record<string, Terrain> = {
  ' ': 'none',
  '.': 'plain',
  h: 'hills',
  P: 'peaks',
};

const cache = new WeakMap<GameContent, MapModel>();

export function mapModel(content: GameContent): MapModel {
  const hit = cache.get(content);
  if (hit) return hit;
  const { cols, rows, terrainGrid, cities } = content.map;
  const count = cols * rows;
  const xs = new Float32Array(count);
  const ys = new Float32Array(count);
  const terrain: Terrain[] = new Array(count);
  for (let r = 0; r < rows; r++) {
    const line = terrainGrid[r] ?? '';
    for (let c = 0; c < cols; c++) {
      const id = idOf(r, c, cols);
      const [x, y] = posOf(r, c);
      xs[id] = x;
      ys[id] = y;
      terrain[id] = TERRAIN_CHAR[line[c] ?? ' '] ?? 'plain';
    }
  }
  const cityAt = new Map<MilepostId, CityDef>();
  const cityById = new Map<string, CityDef>();
  const suppliers = new Map<string, CityDef[]>();
  for (const city of cities) {
    cityById.set(city.id, city);
    terrain[city.milepost] = city.kind;
    cityAt.set(city.milepost, city);
    if (city.kind === 'capital') {
      for (const n of neighbours(city.milepost, cols, rows)) {
        cityAt.set(n, city);
        terrain[n] = 'capital';
      }
    }
    for (const g of city.supplies) {
      const list = suppliers.get(g) ?? [];
      list.push(city);
      suppliers.set(g, list);
    }
  }
  const model: MapModel = {
    cols,
    rows,
    count,
    xs,
    ys,
    terrain,
    cityAt,
    cityById,
    suppliers,
    width: (cols - 1) * S + S / 2,
    height: (rows - 1) * ROW_H,
  };
  cache.set(content, model);
  return model;
}

/** Nearest land milepost to a world point, or null if none within maxDist (world units). */
export function nearestMilepost(m: MapModel, wx: number, wy: number, maxDist: number): MilepostId | null {
  const r0 = Math.round(wy / ROW_H);
  let best: MilepostId | null = null;
  let bestD = maxDist * maxDist;
  const span = Math.ceil(maxDist / ROW_H) + 1;
  const cspan = Math.ceil(maxDist / S) + 1;
  for (let r = r0 - span; r <= r0 + span; r++) {
    if (r < 0 || r >= m.rows) continue;
    const c0 = Math.round((wx - (r & 1 ? S / 2 : 0)) / S);
    for (let c = c0 - cspan; c <= c0 + cspan; c++) {
      if (c < 0 || c >= m.cols) continue;
      const id = idOf(r, c, m.cols);
      if (m.terrain[id] === 'none') continue;
      const dx = m.xs[id] - wx;
      const dy = m.ys[id] - wy;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = id;
      }
    }
  }
  return best;
}
