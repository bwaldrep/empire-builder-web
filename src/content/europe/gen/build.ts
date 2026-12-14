// Rasterises the Europe design (gen/design.ts) onto the milepost lattice and
// checks the design invariants. Deterministic; no I/O.
import type { CityKind } from '../../../engine/types.ts';
import { neighbours, pos, hexDist, pointInPoly, physDist, crossesPolyline, distToPolyline, hash2, ROW_H } from '../../gen/lattice.ts';
import type { Cell, Pt } from '../../gen/lattice.ts';
import {
  CITIES, COLS, COUNTRIES, COUNTRY_POLYS, FEATURES, FERRIES, FIXED_LINKS, HILLS, KALININGRAD_REGION, LANDS,
  MASSIFS, PASSES, RANGES, REGION_OF_COUNTRY, ROWS, STRAITS, WATER, KEEP, project,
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
const warp = ([x, y]: Pt): Pt => [x + (valueNoise(x, y, 2.6, 31) - 0.5) * 0.35, y + (valueNoise(x, y, 2.6, 47) - 0.5) * 0.35];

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

const LAND_POLYS = LANDS.map((l) => ({ ...l, pts: poly(l.poly), ring: poly([...l.poly, l.poly[0]]) }));
// islands first, the continent last
const LAND_ORDER = [...LAND_POLYS].sort((a, b) => b.rank - a.rank);
const LINKS = FIXED_LINKS.map((f) => ({ ...f, pts: poly(f.line) }));
const STRAIT_P = STRAITS.map((f) => ({ ...f, pts: poly(f.line) }));
const rankOf = new Map(LANDS.map((l) => [l.id, l.rank]));

/** Land group at a design-space point, or null for sea. */
export function landAt(p: Pt): string | null {
  for (const l of LAND_ORDER) if (pointInPoly(l.warp ? warp(p) : p, l.pts)) return l.id;
  let best: string | null = null, bd = Infinity;
  for (const l of LAND_ORDER) {
    const d = distToPolyline(l.warp ? warp(p) : p, l.ring);
    if (d < l.grow && d < bd) { bd = d; best = l.id; }
  }
  return best;
}

/** Share of the segment a→b (between the two end points) that lies over the sea. */
function seaFraction(a: Pt, b: Pt): number {
  let sea = 0;
  const n = 8;
  for (let i = 0; i < n; i++) {
    const t = 0.15 + (0.7 * i) / (n - 1);
    if (!landAt([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])) sea++;
  }
  return sea / n;
}

export interface TerrainOut { grid: Grid; group: (string | null)[]; linkEdges: Map<string, [Cell, Cell][]>; notes: string[] }

export function buildTerrain(): TerrainOut {
  const grid: Grid = [];
  const group: (string | null)[] = new Array(COLS * ROWS).fill(null);
  const notes: string[] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < COLS; c++) {
      const p = pos(c, r);
      const g = landAt(p);
      if (!g) { row.push(' '); continue; }
      group[id(c, r)] = g;
      let t = '.';
      for (const h of HILLS) {
        const [cx, cy] = P(h.at);
        const [ex] = P([h.at[0] + h.rx, h.at[1]]);
        const [, ey] = P([h.at[0], h.at[1] - h.ry]);
        const rx = Math.abs(ex - cx), ry = Math.abs(ey - cy);
        const dx = (p[0] - cx) / rx, dy = (p[1] - cy) / ry;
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
        else if (d < m.r + 1.0 && t !== 'P') t = 'h';
      }
      for (const ps of PASSES) if (t === 'P' && physDist(p, P(ps.at)) < ps.r) t = 'h';
      row.push(t);
    }
    grid.push(row);
  }
  const land = (c: number, r: number): boolean => inB(c, r) && grid[r][c] !== ' ';
  const sameGroupN = (c: number, r: number): number =>
    neighbours(c, r, COLS, ROWS).filter(([x, y]) => land(x, y) && group[id(x, y)] === group[id(c, r)]).length;
  const groupSize = (g: string): number => group.filter((x) => x === g).length;
  const remove = (c: number, r: number, why: string): void => {
    notes.push(`removed (${c},${r}) ${group[id(c, r)]}: ${why}`);
    grid[r][c] = ' ';
    group[id(c, r)] = null;
  };
  // tidy: drop continental specks, fill single-cell holes inside one land group
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ns = neighbours(c, r, COLS, ROWS);
    if (land(c, r) && group[id(c, r)] === 'main' && sameGroupN(c, r) <= 1) { grid[r][c] = ' '; group[id(c, r)] = null; continue; }
    if (!land(c, r) && ns.length === 6 && ns.every(([x, y]) => land(x, y) && group[id(x, y)] === 'main')) {
      grid[r][c] = '.';
      group[id(c, r)] = 'main';
    }
  }
  // separate everything that faces another shore across open sea, except fixed links
  const keep = new Set(KEEP.map((ll) => {
    let best = 0, bd = Infinity;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = physDist(pos(c, r), P(ll));
      if (d < bd) { bd = d; best = id(c, r); }
    }
    return best;
  }));
  const linkEdges = new Map<string, [Cell, Cell][]>();
  for (let pass = 0; pass < 20; pass++) {
    let changed = false;
    linkEdges.clear();
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!land(c, r)) continue;
      for (const [x, y] of neighbours(c, r, COLS, ROWS)) {
        if (id(x, y) < id(c, r) || !land(x, y) || !land(c, r)) continue;
        const a = pos(c, r), b = pos(x, y);
        const link = LINKS.find((l) => crossesPolyline(a, b, l.pts));
        if (link) {
          const list = linkEdges.get(link.id) ?? [];
          list.push([[c, r], [x, y]]);
          linkEdges.set(link.id, list);
          continue;
        }
        const ga = group[id(c, r)]!, gb = group[id(x, y)]!;
        const strait = STRAIT_P.find((l) => crossesPolyline(a, b, l.pts));
        const across = ga !== gb || !!strait || seaFraction(a, b) >= 0.75;
        if (!across) continue;
        let victim: Cell;
        if (ga !== gb) {
          // the smaller land gives way, unless that would erase it
          victim = rankOf.get(ga)! > rankOf.get(gb)! ? [c, r] : [x, y];
          if (groupSize(group[id(...victim)]!) <= 1) {
            notes.push(`WARNING: ${group[id(...victim)]} is down to one milepost`);
            victim = victim[0] === c && victim[1] === r ? [x, y] : [c, r];
          }
        }
        else if (strait) {
          // the milepost reaching furthest into the strait gives way
          victim = distToPolyline(a, strait.pts) < distToPolyline(b, strait.pts) ? [c, r] : [x, y];
        } else victim = sameGroupN(c, r) < sameGroupN(x, y) ? [c, r] : sameGroupN(x, y) < sameGroupN(c, r) ? [x, y] : [x, y];
        if (keep.has(id(...victim))) victim = victim[0] === c && victim[1] === r ? [x, y] : [c, r];
        remove(victim[0], victim[1], ga !== gb ? `touches ${ga === group[id(...victim)] ? gb : ga}` : strait ? `across the ${strait.name}` : `faces (${victim[0] === c && victim[1] === r ? [x, y] : [c, r]}) across the sea`);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return { grid, group, linkEdges, notes };
}

export function preview(grid: Grid, marks: Record<number, string> = {}): string {
  return grid.map((row, r) => (r % 2 ? ' ' : '') + row.map((ch, c) => marks[r * COLS + c] ?? (ch === ' ' ? '~' : ch)).join(' ')).join('\n');
}

function* latticeEdges(): Generator<[Cell, Cell]> {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    for (const [nc, nr] of neighbours(c, r, COLS, ROWS)) if (id(nc, nr) > id(c, r)) yield [[c, r], [nc, nr]];
  }
}

const COUNTRY_P = COUNTRY_POLYS.map(([cid, xs]) => ({ cid, pts: poly(xs) }));
const charOf = new Map(COUNTRIES.map((k) => [k.id, k.char]));
const fixedCountry = new Map(LANDS.filter((l) => l.country).map((l) => [l.id, l.country!]));

/** Distance from a point to a polygon's boundary (0 inside). */
function polyDist(p: Pt, pts: Pt[]): number {
  if (pointInPoly(p, pts)) return 0;
  return distToPolyline(p, [...pts, pts[0]]);
}

export function buildCountries(grid: Grid, group: (string | null)[]): Grid {
  return grid.map((row, r) => row.map((ch, c) => {
    if (ch === ' ') return ' ';
    const g = group[id(c, r)]!;
    const fixed = fixedCountry.get(g);
    if (fixed) return charOf.get(fixed)!;
    const p = pos(c, r);
    const hit = COUNTRY_P.find((k) => pointInPoly(p, k.pts));
    if (hit) return charOf.get(hit.cid)!;
    let best = COUNTRY_P[0], bd = Infinity;
    for (const k of COUNTRY_P) {
      const d = polyDist(p, k.pts);
      if (d < bd) { bd = d; best = k; }
    }
    return charOf.get(best.cid)!;
  }));
}

export function buildRegions(grid: Grid, countryGrid: Grid): Grid {
  const idOfChar = new Map(COUNTRIES.map((k) => [k.char, k.id]));
  const [kx] = P([KALININGRAD_REGION.maxLon, 55]);
  return grid.map((row, r) => row.map((ch, c) => {
    if (ch === ' ') return ' ';
    const k = idOfChar.get(countryGrid[r][c])!;
    if (k === 'ru' && pos(c, r)[0] < kx && pos(c, r)[1] > P([20, 60])[1]) return KALININGRAD_REGION.region;
    return REGION_OF_COUNTRY[k];
  }));
}

/**
 * Rasterise everything and validate design invariants.
 */
export function buildEurope(): {
  grid: Grid;
  problems: string[];
  notes: string[];
  regionGrid: Grid;
  countryGrid: Grid;
  cities: CityOut[];
  water: WaterOut[];
  ferries: FerryOut[];
  features: FeatureOut[];
} {
  const { grid, group, linkEdges, notes } = buildTerrain();
  const problems: string[] = [];
  const land = (c: number, r: number): boolean => inB(c, r) && grid[r][c] !== ' ';
  let countryGrid = buildCountries(grid, group);
  const idOfChar = new Map(COUNTRIES.map((k) => [k.char, k.id]));

  // ---- place cities: capitals first; jitter to the nearest valid milepost
  const placed: CityOut[] = [];
  const clusterCells = new Set<number>();
  const order = [...CITIES].sort((a, b) => ['capital', 'town', 'village'].indexOf(a.kind) - ['capital', 'town', 'village'].indexOf(b.kind));
  for (const city of order) {
    const target = P(city.ll);
    const want = city.land ?? 'main';
    const cands: [number, Cell][] = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = physDist(pos(c, r), target);
      if (d <= 3.2) cands.push([d, [c, r]]);
    }
    cands.sort((a, b) => a[0] - b[0] || id(...a[1]) - id(...b[1]));
    const ok = (c: number, r: number): boolean => {
      if (!land(c, r) || (grid[r][c] === 'P' && city.kind !== 'capital')) return false;
      if (group[id(c, r)] !== want) return false;
      if (countryGrid[r][c] !== charOf.get(city.country)) return false;
      if (clusterCells.has(id(c, r))) return false;
      for (const o of placed) {
        const min = o.kind === 'capital' || city.kind === 'capital' ? 3 : 2;
        if (hexDist(c, r, o.at[0], o.at[1]) < min) return false;
      }
      if (city.kind === 'capital') {
        const ns = neighbours(c, r, COLS, ROWS);
        if (ns.length < 6) return false;
        // `fill`: the cluster may reclaim sea mileposts (a city spanning a strait)
        if (ns.some(([x, y]) => (city.fill ? land(x, y) && group[id(x, y)] !== want : !land(x, y) || group[id(x, y)] !== want))) return false;
        if (ns.some(([x, y]) => clusterCells.has(id(x, y)) || placed.some((o) => o.at[0] === x && o.at[1] === y))) return false;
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
      for (const [x, y] of neighbours(at[0], at[1], COLS, ROWS)) {
        if (!land(x, y)) notes.push(`${city.id} cluster reclaims sea at (${x},${y})`);
        grid[y][x] = '.';
        group[id(x, y)] = want;
        clusterCells.add(id(x, y));
      }
    }
    if (hit[0] > 1.6) problems.push(`${city.id} moved ${hit[0].toFixed(1)} units from its real location`);
  }
  const cities = CITIES.map((c) => placed.find((p) => p.id === c.id)).filter((c): c is CityOut => !!c);
  countryGrid = buildCountries(grid, group);
  for (const c of cities) {
    const ch = countryGrid[c.at[1]][c.at[0]];
    if (idOfChar.get(ch) !== c.country) problems.push(`${c.id} lands in ${idOfChar.get(ch)} not ${c.country}`);
  }
  for (const k of COUNTRIES) {
    if (!countryGrid.some((row) => row.includes(k.char))) problems.push(`country ${k.id} has no milepost`);
  }

  // ---- ferries
  const cityAt = new Map(cities.map((c) => [c.id, c]));
  const usedPorts = new Set<number>();
  const ferries: FerryOut[] = [];
  const coastal = (c: number, r: number): boolean => neighbours(c, r, COLS, ROWS).length < 6 || neighbours(c, r, COLS, ROWS).some(([x, y]) => !land(x, y));
  for (const f of FERRIES) {
    const ends = f.ends.map((e): Cell | null => {
      if (typeof e === 'string') {
        const [cid, toward] = e.split('@');
        const city = cityAt.get(cid);
        if (!city) return null;
        if (!toward) return city.at;
        const other = cityAt.get(toward)!;
        const cluster: Cell[] = [city.at, ...neighbours(city.at[0], city.at[1], COLS, ROWS)];
        cluster.sort((a, b) => physDist(pos(...a), pos(...other.at)) - physDist(pos(...b), pos(...other.at)));
        return cluster[0];
      }
      let best: Cell | null = null, bd = Infinity;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (group[id(c, r)] !== e.land) continue;
        if (!land(c, r) || grid[r][c] === 'P' || cities.some((x) => x.at[0] === c && x.at[1] === r) || clusterCells.has(id(c, r))) continue;
        if (usedPorts.has(id(c, r)) || !coastal(c, r)) continue;
        const d = physDist(pos(c, r), P(e.at));
        if (d < bd) { bd = d; best = [c, r]; }
      }
      if (best && bd > 1.6) problems.push(`ferry ${f.id} port moved ${bd.toFixed(1)} units`);
      return best;
    });
    if (!ends[0] || !ends[1]) { problems.push(`ferry ${f.id} has an unresolved end`); continue; }
    for (const [c, r] of ends as Cell[]) {
      if (!land(c, r)) problems.push(`ferry ${f.id} end (${c},${r}) is water`);
      else if (!coastal(c, r)) problems.push(`ferry ${f.id} end (${c},${r}) is not coastal`);
      usedPorts.add(id(c, r));
    }
    ferries.push({ id: f.id, name: f.name, ends: [ends[0], ends[1]], cost: f.cost });
  }

  // ---- water crossings: rivers, lakes, then fixed links (bridges/tunnels as sounds)
  const water: WaterOut[] = [];
  const inCluster = (a: Cell, b: Cell): boolean => clusterCells.has(id(...a)) && clusterCells.has(id(...b));
  for (const w of WATER) {
    const line = poly(w.line);
    const edges: [Cell, Cell][] = [];
    for (const [a, b] of latticeEdges()) {
      if (!land(...a) || !land(...b)) continue;
      if (!crossesPolyline(pos(...a), pos(...b), line)) continue;
      if (inCluster(a, b)) continue;
      edges.push([a, b]);
    }
    if (edges.length === 0) problems.push(`${w.id} crosses nothing`);
    water.push({ id: w.id, name: w.name, kind: w.kind, edges });
  }
  for (const l of FIXED_LINKS) {
    const edges = (linkEdges.get(l.id) ?? []).filter(([a, b]) => land(...a) && land(...b) && !inCluster(a, b));
    if (edges.length === 0) problems.push(`fixed link ${l.id} crosses nothing`);
    water.push({ id: l.id, name: l.name, kind: 'lake', edges });
  }

  // ---- feature labels: nearest land milepost
  const features: FeatureOut[] = FEATURES.map((f) => {
    let best: Cell = [0, 0], bd = Infinity;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!land(c, r)) continue;
      const d = physDist(pos(c, r), P(f.at));
      if (d < bd) { bd = d; best = [c, r]; }
    }
    if (bd > 1.5) problems.push(`feature ${f.id} label is ${bd.toFixed(1)} from land`);
    return { id: f.id, name: f.name, kind: f.kind, at: best };
  });

  return { grid, problems, notes, regionGrid: buildRegions(grid, countryGrid), countryGrid, cities, water, ferries, features };
}
