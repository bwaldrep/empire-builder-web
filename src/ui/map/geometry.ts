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
  /** Country id per milepost (null = sea, or a map without a political layer). */
  country: (string | null)[];
  /** Country name labels (world units), largest countries first. */
  countryLabels: MapLabel[];
  /** Physical-feature labels (world units). */
  featureLabels: MapLabel[];
  width: number;
  height: number;
}

export interface MapLabel {
  text: string;
  x: number;
  y: number;
  /** Number of land mileposts (countries) — used to hide labels of small areas when zoomed out. */
  size: number;
  kind?: string;
  /** Fallback anchors inside the same area, tried in order when the main one is crowded. */
  alts?: { x: number; y: number }[];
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
  // political layer (optional)
  const country: (string | null)[] = new Array(count).fill(null);
  const countryLabels: MapLabel[] = [];
  if (map.countries && map.countryGrid) {
    const byChar = new Map(map.countries.map((k) => [k.char, k]));
    const cells = new Map<string, MilepostId[]>();
    for (let id = 0; id < count; id++) {
      const k = byChar.get(map.countryGrid[Math.floor(id / cols)]?.[id % cols] ?? ' ');
      if (!k || idx.terrain[id] === 'none') continue;
      country[id] = k.id;
      const list = cells.get(k.id) ?? [];
      list.push(id);
      cells.set(k.id, list);
    }
    for (const k of map.countries) {
      const list = cells.get(k.id);
      if (!list) continue;
      const cx = list.reduce((a, id) => a + xs[id], 0) / list.length;
      const cy = list.reduce((a, id) => a + ys[id], 0) / list.length;
      // anchor on the country's own milepost nearest its centroid (keeps concave shapes honest)
      const d2 = (id: number) => (xs[id] - cx) ** 2 + (ys[id] - cy) ** 2;
      const sorted = [...list].sort((a, b) => d2(a) - d2(b));
      const best = sorted[0];
      const alts: { x: number; y: number }[] = [];
      for (const id of sorted.slice(1)) {
        if (alts.length >= 6) break;
        const far = [{ x: xs[best], y: ys[best] }, ...alts].every((q) => (q.x - xs[id]) ** 2 + (q.y - ys[id]) ** 2 >= (S * 1.8) ** 2);
        if (far) alts.push({ x: xs[id], y: ys[id] });
      }
      countryLabels.push({ text: k.name.replace(/ \(.*\)$/, ''), x: xs[best], y: ys[best], size: list.length, alts });
    }
    countryLabels.sort((a, b) => b.size - a.size);
  }
  const featureLabels: MapLabel[] = (map.features ?? []).map((f) => ({ text: f.name, x: xs[f.labelAt], y: ys[f.labelAt], size: 0, kind: f.kind }));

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
    country,
    countryLabels,
    featureLabels,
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
