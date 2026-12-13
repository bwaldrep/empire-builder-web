/**
 * Render-side map model. Positions, terrain and city membership come straight
 * from the engine (milepostXY / getMapIndex) so rendering matches the rules
 * exactly; this module only scales them to world units and adds lookups that
 * drawing and hit-testing need.
 */
import { edgeKey, getMapIndex, milepostXY } from '../../engine/index.ts';
import type { CityDef, GameContent, MilepostId, Terrain } from '../../engine/types.ts';

/** World units between adjacent mileposts. */
export const S = 10;
export const ROW_H = S * (Math.sqrt(3) / 2);

export interface MapModel {
  cols: number;
  rows: number;
  count: number;
  xs: Float32Array;
  ys: Float32Array;
  terrain: Terrain[];
  /** Every milepost of a city (capital: centre + cluster) -> city. */
  cityAt: Map<MilepostId, CityDef>;
  cityById: Map<string, CityDef>;
  /** Good id -> cities supplying it. */
  suppliers: Map<string, CityDef[]>;
  width: number;
  height: number;
}

export const edgeKeyOf = (a: MilepostId, b: MilepostId): string => edgeKey(a, b);

const cache = new WeakMap<GameContent, MapModel>();

export function mapModel(content: GameContent): MapModel {
  const hit = cache.get(content);
  if (hit) return hit;
  const map = content.map;
  const idx = getMapIndex(map);
  const { cols, rows } = map;
  const count = cols * rows;
  const xs = new Float32Array(count);
  const ys = new Float32Array(count);
  let width = 0;
  let height = 0;
  for (let id = 0; id < count; id++) {
    const { x, y } = milepostXY(map, id);
    xs[id] = x * S;
    ys[id] = y * S;
    width = Math.max(width, xs[id]);
    height = Math.max(height, ys[id]);
  }
  const cityAt = new Map<MilepostId, CityDef>();
  const suppliers = new Map<string, CityDef[]>();
  for (const city of map.cities) {
    for (const m of idx.cityMileposts.get(city.id) ?? [city.milepost]) cityAt.set(m, city);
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
    terrain: idx.terrain,
    cityAt,
    cityById: idx.cities,
    suppliers,
    width,
    height,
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
      const id = r * m.cols + c;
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
