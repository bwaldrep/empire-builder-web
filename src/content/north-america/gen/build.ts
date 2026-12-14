// Rasterises the North America design (gen/design.ts) onto the milepost lattice
// and checks the design invariants. Deterministic; no I/O. Adapted from the
// South America rasteriser; differences: hills are given in km, large lakes are
// holes in the land, the remainder country is the United States, and regions are
// plain nearest-seed regions.
import type { CityKind } from '../../../engine/types.ts';
import { neighbours, pos, hexDist, pointInPoly, physDist, crossesPolyline, distToPolyline, hash2, ROW_H } from '../../gen/lattice.ts';
import type { Cell, Pt } from '../../gen/lattice.ts';
import {
  CITIES, COLS, COUNTRIES, COUNTRY_POLYS, FEATURES, FERRIES, HILLS, ISLANDS, JUNGLE, LAKE_HOLES,
  MAINLAND, MASSIFS, PASSES, RANGES, REGIONS, ROWS, SPACING_KM, WATER, project,
} from './design.ts';
import type { LL } from './design.ts';

export type Grid = string[][];
export interface CityOut { id: string; name: string; kind: CityKind; at: Cell; supplies: string[]; country: string }
export interface WaterOut { id: string; name: string; kind: 'river' | 'lake'; edges: [Cell, Cell][] }
export interface FerryOut { id: string; name: string; ends: [Cell, Cell]; cost: number }
export interface FeatureOut { id: string; name: string; kind: (typeof FEATURES)[number]['kind']; at: Cell }

const P = (ll: LL): Pt => project(ll);
const poly = (xs: LL[]): Pt[] => xs.map(P);
const id = (c: number, r: number): number => r * COLS + c;
const inB = (c: number, r: number): boolean => c >= 0 && r >= 0 && c < COLS && r < ROWS;

/** Smooth value noise in [0,1). */
function valueNoise(x: number, y: number, scale: number, salt: number): number {
  const gx = x / scale, gy = y / scale;
  const x0 = Math.floor(gx), y0 = Math.floor(gy);
  const fx = gx - x0, fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0, salt), b = hash2(x0 + 1, y0, salt);
  const c = hash2(x0, y0 + 1, salt), d = hash2(x0 + 1, y0 + 1, salt);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
const warp = ([x, y]: Pt): Pt => [x + (valueNoise(x, y, 2.6, 31) - 0.5) * 0.7, y + (valueNoise(x, y, 2.6, 47) - 0.5) * 0.7];

/** Distance (lattice units) to a range crest and the interpolated peak half-width there. */
function rangeDist(p: Pt, line: [number, number, number][]): { d: number; w: number } {
  let best = { d: Infinity, w: 0 };
  const Q = [p[0], p[1] * ROW_H];
  for (let i = 0; i + 1 < line.length; i++) {
    const a = P([line[i][0], line[i][1]]), b = P([line[i + 1][0], line[i + 1][1]]);
    const A = [a[0], a[1] * ROW_H], B = [b[0], b[1] * ROW_H];
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const t = Math.max(0, Math.min(1, ((Q[0] - A[0]) * dx + (Q[1] - A[1]) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(Q[0] - (A[0] + t * dx), Q[1] - (A[1] + t * dy));
    if (d < best.d) best = { d, w: line[i][2] + t * (line[i + 1][2] - line[i][2]) };
  }
  return best;
}

const MAIN = poly(MAINLAND);
const ISL = Object.fromEntries(Object.entries(ISLANDS).map(([k, v]) => [k, poly(v)]));
const LAKES = Object.values(LAKE_HOLES).map((l) => ({ poly: poly(l.outline), pad: l.pad }));
/** Lake holes also take mileposts within `pad` lattice units of the shore, so they read at lattice scale. */
const inLakeHole = (p: Pt): boolean => LAKES.some((l) => pointInPoly(p, l.poly) || distToPolyline(p, [...l.poly, l.poly[0]]) < l.pad);

export function buildTerrain(): { grid: Grid; island: (string | null)[] } {
  const grid: Grid = [];
  const island: (string | null)[] = new Array(COLS * ROWS).fill(null);
  const jungle = JUNGLE.map(poly);
  const lakeCell = new Set<number>();
  for (let r = 0; r < ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < COLS; c++) {
      const p = pos(c, r);
      const isl = Object.entries(ISL).find(([, pl]) => pointInPoly(p, pl))?.[0] ?? null;
      const inLake = inLakeHole(p);
      if (inLake) lakeCell.add(id(c, r));
      const land = isl !== null || (!inLake && pointInPoly(warp(p), MAIN));
      if (!land) { row.push(' '); continue; }
      island[id(c, r)] = isl;
      let t = '.';
      if (jungle.some((j) => pointInPoly(p, j))) t = 'j';
      for (const h of HILLS) {
        const [cx, cy] = P(h.at);
        const dx = ((p[0] - cx) * SPACING_KM) / h.rx, dy = ((p[1] - cy) * ROW_H * SPACING_KM) / h.ry;
        if (dx * dx + dy * dy < 1 - hash2(c, r, 7) * 0.3) t = 'h';
      }
      for (const rg of RANGES) {
        const { d, w } = rangeDist(p, rg.line);
        const wob = hash2(c, r, 3) * 0.3;
        if (rg.peaks && d < w + wob) t = 'P';
        else if (d < w + rg.hillBand + wob && t !== 'P') t = 'h';
      }
      for (const m of MASSIFS) {
        const d = physDist(p, P(m.at));
        if (d < m.r + 0.35) t = 'P';
        else if (d < m.r + 1.2 && t !== 'P') t = 'h';
      }
      for (const ps of PASSES) if (t === 'P' && physDist(p, P(ps.at)) < ps.r) t = 'h';
      row.push(t);
    }
    grid.push(row);
  }
  // tidy: drop mainland specks, fill single-cell holes
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (island[id(c, r)]) continue;
    const ns = neighbours(c, r, COLS, ROWS);
    const landN = ns.filter(([x, y]) => grid[y][x] !== ' ').length;
    if (grid[r][c] !== ' ' && landN <= 1) grid[r][c] = ' ';
    else if (grid[r][c] === ' ' && landN === 6 && !lakeCell.has(id(c, r)) && !ns.some(([x, y]) => island[id(x, y)])) grid[r][c] = '.';
  }
  // moat: islands are never lattice-adjacent to the mainland (the island gives way)
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (grid[r][c] === ' ' || !island[id(c, r)]) continue;
    if (neighbours(c, r, COLS, ROWS).some(([x, y]) => !island[id(x, y)] && grid[y][x] !== ' ')) {
      grid[r][c] = ' ';
      island[id(c, r)] = null;
    }
  }
  return { grid, island };
}

export function preview(grid: Grid, marks: Record<number, string> = {}): string {
  return grid.map((row, r) => (r % 2 ? ' ' : '') + row.map((ch, c) => marks[r * COLS + c] ?? (ch === ' ' ? '~' : ch)).join(' ')).join('\n');
}

function* latticeEdges(): Generator<[Cell, Cell]> {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    for (const [nc, nr] of neighbours(c, r, COLS, ROWS)) if (id(nc, nr) > id(c, r)) yield [[c, r], [nc, nr]];
  }
}

export function buildCountries(grid: Grid): Grid {
  const polys = Object.entries(COUNTRY_POLYS).map(([cid, xs]) => [COUNTRIES.find((k) => k.id === cid)!.char, poly(xs)] as const);
  const rest = COUNTRIES.find((k) => k.id === 'us')!.char;
  return grid.map((row, r) => row.map((ch, c) => {
    if (ch === ' ') return ' ';
    const p = pos(c, r);
    return polys.find(([, pl]) => pointInPoly(p, pl))?.[0] ?? rest;
  }));
}

export function buildRegions(grid: Grid): Grid {
  return grid.map((row, r) => row.map((ch, c) => {
    if (ch === ' ') return ' ';
    const p = pos(c, r);
    let best = '', bd = Infinity;
    for (const reg of REGIONS) for (const s of reg.seeds) {
      const d = physDist(p, P(s));
      if (d < bd) { bd = d; best = reg.id; }
    }
    return best;
  }));
}

/**
 * Rasterise everything and validate design invariants.
 */
export function buildNorthAmerica(): {
  grid: Grid;
  problems: string[];
  regionGrid: Grid;
  countryGrid: Grid;
  cities: CityOut[];
  water: WaterOut[];
  ferries: FerryOut[];
  features: FeatureOut[];
} {
  const { grid, island } = buildTerrain();
  const problems: string[] = [];
  const land = (c: number, r: number): boolean => inB(c, r) && grid[r][c] !== ' ';
  let countryGrid = buildCountries(grid);
  const charOf = new Map(COUNTRIES.map((k) => [k.id, k.char]));
  const idOfChar = new Map(COUNTRIES.map((k) => [k.char, k.id]));

  // ---- place cities: capitals first; jitter to the nearest valid milepost
  const placed: CityOut[] = [];
  const clusterCells = new Set<number>();
  const order = [...CITIES].sort((a, b) => ['capital', 'town', 'village'].indexOf(a.kind) - ['capital', 'town', 'village'].indexOf(b.kind));
  for (const city of order) {
    const target = P(city.ll);
    const cands: [number, Cell][] = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = physDist(pos(c, r), target);
      if (d <= 3.2) cands.push([d, [c, r]]);
    }
    cands.sort((a, b) => a[0] - b[0] || id(...a[1]) - id(...b[1]));
    const ok = (c: number, r: number): boolean => {
      if (!land(c, r) || (grid[r][c] === 'P' && city.kind !== 'capital')) return false;
      if (island[id(c, r)] !== (city.island ?? null)) return false;
      if (countryGrid[r][c] !== charOf.get(city.country)) return false;
      if (clusterCells.has(id(c, r))) return false;
      for (const o of placed) {
        const min = o.kind === 'capital' || city.kind === 'capital' ? 3 : 2;
        if (hexDist(c, r, o.at[0], o.at[1]) < min) return false;
      }
      if (city.kind === 'capital') {
        const ns = neighbours(c, r, COLS, ROWS);
        if (ns.length < 6 || ns.some(([x, y]) => !land(x, y) || island[id(x, y)] !== island[id(c, r)])) return false;
      }
      return true;
    };
    const hit = cands.find(([, [c, r]]) => ok(c, r));
    if (!hit) { problems.push(`${city.id}: no valid milepost near its location`); continue; }
    const at = hit[1];
    placed.push({ id: city.id, name: city.name, kind: city.kind, at, supplies: city.supplies, country: city.country });
    if (city.kind === 'capital') {
      grid[at[1]][at[0]] = '.';
      clusterCells.add(id(...at));
      for (const [x, y] of neighbours(at[0], at[1], COLS, ROWS)) { grid[y][x] = '.'; clusterCells.add(id(x, y)); }
    }
    if (hit[0] > 1.6) problems.push(`${city.id} moved ${hit[0].toFixed(1)} units from its real location`);
  }
  const cities = CITIES.map((c) => placed.find((p) => p.id === c.id)).filter((c): c is CityOut => !!c);
  countryGrid = buildCountries(grid); // unchanged land set, but recompute for safety
  for (const c of cities) {
    const ch = countryGrid[c.at[1]][c.at[0]];
    if (idOfChar.get(ch) !== c.country) problems.push(`${c.id} lands in ${idOfChar.get(ch)} not ${c.country}`);
  }

  // ---- ferries
  const cityAt = new Map(cities.map((c) => [c.id, c]));
  const ferries: FerryOut[] = [];
  for (const f of FERRIES) {
    const ends = f.ends.map((e): Cell | null => {
      if (typeof e === 'string') {
        const [cid, toward] = e.split('@');
        const city = cityAt.get(cid);
        if (!city) return null;
        if (!toward) return city.at;
        // capital port: the cluster milepost nearest the other city
        const other = cityAt.get(toward)!;
        const cluster: Cell[] = [city.at, ...neighbours(city.at[0], city.at[1], COLS, ROWS)];
        cluster.sort((a, b) => physDist(pos(...a), pos(...other.at)) - physDist(pos(...b), pos(...other.at)));
        return cluster[0];
      }
      let best: Cell | null = null, bd = Infinity;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (island[id(c, r)] !== (e.island ?? null)) continue;
        if (!land(c, r) || grid[r][c] === 'P' || cities.some((x) => x.at[0] === c && x.at[1] === r) || clusterCells.has(id(c, r))) continue;
        const d = physDist(pos(c, r), P(e.at));
        if (d < bd) { bd = d; best = [c, r]; }
      }
      return best;
    });
    if (!ends[0] || !ends[1]) { problems.push(`ferry ${f.id} has an unresolved end`); continue; }
    for (const [c, r] of ends as Cell[]) if (!land(c, r)) problems.push(`ferry ${f.id} end (${c},${r}) is water`);
    ferries.push({ id: f.id, name: f.name, ends: [ends[0], ends[1]], cost: f.cost });
  }

  // ---- water crossings
  const water: WaterOut[] = [];
  for (const w of WATER) {
    const line = poly(w.line);
    const edges: [Cell, Cell][] = [];
    for (const [a, b] of latticeEdges()) {
      if (!land(...a) || !land(...b)) continue;
      if (!crossesPolyline(pos(...a), pos(...b), line)) continue;
      // Inside a capital cluster track is pre-built and free: no crossing there.
      if (clusterCells.has(id(...a)) && clusterCells.has(id(...b))) continue;
      edges.push([a, b]);
    }
    if (edges.length === 0) problems.push(`${w.id} crosses nothing`);
    water.push({ id: w.id, name: w.name, kind: w.kind, edges });
  }

  // ---- feature labels: nearest land milepost
  const features: FeatureOut[] = FEATURES.map((f) => {
    let best: Cell = [0, 0], bd = Infinity;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!land(c, r)) continue;
      const d = physDist(pos(c, r), P(f.at));
      if (d < bd) { bd = d; best = [c, r]; }
    }
    if (bd > (f.kind === 'other' ? 2.5 : 1.5)) problems.push(`feature ${f.id} label is ${bd.toFixed(1)} from land`);
    return { id: f.id, name: f.name, kind: f.kind, at: best };
  });

  return { grid, problems, regionGrid: buildRegions(grid), countryGrid, cities, water, ferries, features };
}
