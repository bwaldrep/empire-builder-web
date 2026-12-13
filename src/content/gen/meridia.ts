// Hand-placed shape primitives describing the fictional continent of Meridia.
// `buildMeridia()` rasterises them onto the milepost lattice and returns a plain
// MapDef-shaped object (see src/engine/types.ts). Fully deterministic.
import type { CityKind } from '../../engine/types.ts';
import {
  neighbours, pos, hexDist, pointInPoly, distToPolyline, physDist, crossesPolyline, hash2,
} from './lattice.ts';
import type { Cell, Pt } from './lattice.ts';

export interface CityDesign { id: string; name: string; kind: CityKind; at: Cell; supplies: string[] }
export interface WaterDesign { id: string; name: string; line: Pt[] }
export interface FerryDesign { id: string; name: string; ends: [Cell, Cell]; cost: number }
export interface RegionDesign { id: string; name: string; seeds: Pt[] }
export interface WaterOut { id: string; name: string; kind: 'river' | 'lake'; edges: [Cell, Cell][] }
export type Grid = string[][];

export const COLS = 44;
export const ROWS = 52;

// ------------------------------------------------------------------ coastline
// Coordinates are design space: x = column (+0.5 on odd rows), y = row.

const MAINLAND: Pt[] = [
  // north coast, west to east, with the Bay of Lanterns cutting south
  [4.5, 6], [8, 3.6], [12, 2.6], [16, 3.2], [18.6, 5],
  [19.6, 8.4], [21.4, 11.6], [24, 11.8], [25.8, 9], [26.4, 5.2],
  [28.5, 3.2], [32, 2.8], [34.2, 4.6], [35.6, 7.4], [38.2, 9.4],
  // east coast, with Gullwater Sound biting west
  [39.6, 13], [39.4, 17.2], [37.6, 18.6], [33.4, 19.8], [32.2, 21.6],
  [34.6, 23], [38.6, 23.2], [41, 25.6], [41.6, 30], [40.8, 35],
  [39.4, 39.4], [37, 43], [33.6, 45.2],
  // south coast
  [29.4, 46.2], [26, 45.8], [22.4, 46.6], [18.4, 46.2], [15.8, 44.4],
  // Hollow Bay, between the south coast and the Corran peninsula
  [14.6, 41.6], [12.6, 39.2], [10.8, 40.6], [10, 43.6], [8.4, 47.4],
  // Corran peninsula tip and its western shore
  [6, 49.4], [3.4, 48.8], [2.6, 45.6], [3.6, 41], [4.8, 36.6], [3.6, 32.4],
  // west coast, south to north
  [1.8, 28], [1.6, 23.4], [2.8, 19], [1.8, 14.4], [2.4, 10], [3.4, 7.6],
];

const ISLANDS: Record<string, Pt[]> = {
  // Isle of Vey, off the north-east cape
  vey: [[38.2, 1.2], [41.6, 1.4], [43, 3.6], [42.4, 6.6], [39.8, 7], [38, 4.6]],
  // Sallow Isle, off the southern coast
  sallow: [[18.4, 48.4], [23, 48.2], [27.6, 48.6], [28.6, 50.6], [24.4, 51.4], [19.2, 51.2]],
};

// ------------------------------------------------------------------ relief

/** The Thornspine: the great diagonal range splitting Meridia NW→SE. */
const THORNSPINE: Pt[] = [[7.6, 12.4], [11.6, 15.4], [15.6, 18.6], [19.6, 22.4], [23.4, 26.2], [27, 30.4], [29.6, 35.4], [30.6, 39]];
/** Passes through the Thornspine (peaks lowered to hills). */
const PASSES: { name: string; at: Pt; r: number }[] = [
  { name: 'Kestrel Gap', at: [13.6, 17.2], r: 1.6 },
  { name: 'Saddle of Orrow', at: [21.6, 24.2], r: 1.6 },
  { name: 'Lowmere Pass', at: [28.4, 33.2], r: 1.5 },
];
/** Isolated peak massifs. */
const MASSIFS: { name: string; at: Pt; r: number }[] = [
  { name: 'Ember Fells', at: [36.4, 33.6], r: 1.6 },
  { name: 'Hob Crag', at: [5.4, 43], r: 1.0 },
];
/** Hill country (ellipses: centre, rx, ry). */
const HILLS: { name: string; at: Pt; rx: number; ry: number }[] = [
  { name: 'Bramble Downs', at: [20.5, 38.5], rx: 4.6, ry: 4.2 },
  { name: 'Corran Heights', at: [5.6, 40.5], rx: 2.4, ry: 5.2 },
  { name: 'Wold of Aster', at: [7, 9], rx: 3.4, ry: 2.6 },
  { name: 'Ember foothills', at: [36.2, 34], rx: 3.4, ry: 3.6 },
  { name: 'Vey uplands', at: [40.4, 3.4], rx: 1.6, ry: 1.6 },
  { name: 'Quill Ridge', at: [31, 10.5], rx: 2.4, ry: 1.8 },
];

// ------------------------------------------------------------------ water

export const RIVERS: WaterDesign[] = [
  { id: 'sable', name: 'River Sable', line: [[16.3, 20.1], [12.9, 22.3], [9.1, 21.3], [5.1, 22.7], [0.7, 22.1]] },
  { id: 'ambrel', name: 'River Ambrel', line: [[21.3, 21.7], [23.1, 18.1], [20.9, 14.7], [22.7, 10.3]] },
  { id: 'tessaly', name: 'River Tessaly', line: [[27.3, 28.3], [31.1, 27.7], [35.3, 29.3], [38.1, 31.3], [42.7, 31.7]] },
  { id: 'wend', name: 'River Wend', line: [[24.7, 30.1], [21.3, 33.3], [17.9, 37.7], [18.7, 42.1], [17.3, 47.3]] },
];
export const LAKES: WaterDesign[] = [
  { id: 'mirrow', name: 'Mirrow Water', line: [[27.7, 14.3], [30.3, 15.1], [33.1, 17.1]] },
  { id: 'ondine', name: 'Lake Ondine', line: [[7.3, 26.3], [9.7, 28.1], [11.1, 31.3]] },
];

// ------------------------------------------------------------------ cities
// [col, row] are lattice coordinates.

export const CITIES: CityDesign[] = [
  // Capitals (7-milepost clusters) — supply 0–1 goods each
  { id: 'aurellis', name: 'Aurellis', kind: 'capital', at: [12, 7], supplies: ['glass'] },
  { id: 'quillonne', name: 'Quillonne', kind: 'capital', at: [31, 6], supplies: [] },
  { id: 'velmora', name: 'Velmora', kind: 'capital', at: [36, 14], supplies: ['machinery'] },
  { id: 'dunmarrow', name: 'Dunmarrow', kind: 'capital', at: [7, 18], supplies: [] },
  { id: 'tolvane', name: 'Tolvane', kind: 'capital', at: [17, 29], supplies: ['machinery'] },
  { id: 'corrastel', name: 'Corrastel', kind: 'capital', at: [6, 34], supplies: [] },
  { id: 'brannoch', name: 'Brannoch', kind: 'capital', at: [25, 43], supplies: ['lampoil'] },
  { id: 'saffrenne', name: 'Saffrenne', kind: 'capital', at: [34, 39], supplies: ['saffron'] },

  // Towns
  { id: 'pellory', name: 'Pellory', kind: 'town', at: [18, 5], supplies: ['fish', 'pottery'] },
  { id: 'callowmere', name: 'Callowmere', kind: 'town', at: [27, 9], supplies: ['tea'] },
  { id: 'portvey', name: 'Port Vey', kind: 'town', at: [39, 5], supplies: ['fish', 'pearls'] },
  { id: 'ambervane', name: 'Ambervane', kind: 'town', at: [29, 17], supplies: ['cheese', 'cattle'] },
  { id: 'gullhaven', name: 'Gullhaven', kind: 'town', at: [31, 22], supplies: ['fish'] },
  { id: 'orrow', name: 'Orrow', kind: 'town', at: [21, 24], supplies: ['coal', 'iron'] },
  { id: 'sablehaven', name: 'Sablehaven', kind: 'town', at: [3, 23], supplies: ['salt', 'cattle'] },
  { id: 'ondermere', name: 'Ondermere', kind: 'town', at: [12, 26], supplies: ['cheese', 'honey'] },
  { id: 'penmorrow', name: 'Penmorrow', kind: 'town', at: [7, 43], supplies: ['copper', 'wool'] },
  { id: 'calvessa', name: 'Calvessa', kind: 'town', at: [19, 45], supplies: ['wine', 'citrus'] },
  { id: 'solenne', name: 'Solenne', kind: 'town', at: [30, 42], supplies: ['wine', 'olives'] },
  { id: 'sallowport', name: 'Sallowport', kind: 'town', at: [22, 49], supplies: ['citrus', 'pearls'] },

  // Villages
  { id: 'asterholm', name: 'Asterholm', kind: 'village', at: [7, 9], supplies: ['coal', 'wool'] },
  { id: 'merrowquay', name: 'Merrow Quay', kind: 'village', at: [13, 4], supplies: ['salt'] },
  { id: 'ninefold', name: 'Ninefold', kind: 'village', at: [19, 11], supplies: ['honey'] },
  { id: 'highquill', name: 'Highquill', kind: 'village', at: [31, 11], supplies: ['tea'] },
  { id: 'mirrowby', name: 'Mirrowby', kind: 'village', at: [33, 17], supplies: ['glass'] },
  { id: 'veyholt', name: 'Veyholt', kind: 'village', at: [41, 3], supplies: ['timber', 'wool'] },
  { id: 'rhosk', name: 'Rhosk', kind: 'village', at: [33, 27], supplies: ['iron', 'lampoil'] },
  { id: 'tessmouth', name: 'Tessmouth', kind: 'village', at: [39, 30], supplies: ['indigo'] },
  { id: 'embersett', name: 'Embersett', kind: 'village', at: [37, 36], supplies: ['iron', 'gems'] },
  { id: 'gapstone', name: 'Gapstone', kind: 'village', at: [13, 17], supplies: ['timber', 'cheese'] },
  { id: 'crowhold', name: 'Crowhold', kind: 'village', at: [24, 20], supplies: ['timber', 'truffles'] },
  { id: 'lowmere', name: 'Lowmere', kind: 'village', at: [28, 33], supplies: ['copper', 'gems'] },
  { id: 'fallowby', name: 'Fallowby', kind: 'village', at: [11, 21], supplies: ['grain'] },
  { id: 'fennick', name: 'Fennick', kind: 'village', at: [5, 28], supplies: ['wool', 'cattle'] },
  { id: 'harrowmead', name: 'Harrowmead', kind: 'village', at: [13, 33], supplies: ['grain'] },
  { id: 'tregallan', name: 'Tregallan', kind: 'village', at: [4, 48], supplies: ['fish'] },
  { id: 'mennick', name: 'Mennick', kind: 'village', at: [9, 38], supplies: ['olives'] },
  { id: 'hollindown', name: 'Hollin Down', kind: 'village', at: [21, 38], supplies: ['honey', 'truffles'] },
  { id: 'wendle', name: 'Wendle', kind: 'village', at: [19, 33], supplies: ['grain', 'pottery'] },
  { id: 'thessaro', name: 'Thessaro', kind: 'village', at: [24, 36], supplies: ['saffron'] },
  { id: 'ilsa', name: 'Ilsa', kind: 'village', at: [26, 50], supplies: ['salt'] },
  { id: 'cindra', name: 'Cindra', kind: 'village', at: [31, 45], supplies: ['indigo'] },
];

/** Regions for events: seed points (nearest wins) + the Thornspine corridor. */
export const REGIONS: RegionDesign[] = [
  { id: 'N', name: 'Lanterncoast', seeds: [[14, 7], [27, 8]] },
  { id: 'E', name: 'Ambermarch', seeds: [[36, 12], [37, 24], [40, 4]] },
  { id: 'H', name: 'Thornspine Highlands', seeds: [] },
  { id: 'W', name: 'Sablemarch', seeds: [[6, 20], [10, 26]] },
  { id: 'C', name: 'Corran Peninsula', seeds: [[6, 40]] },
  { id: 'S', name: 'Sunmere', seeds: [[22, 40], [33, 38], [24, 50]] },
];
const HIGHLAND_WIDTH = 3.2;

export const FERRIES: FerryDesign[] = [
  { id: 'lanternbay', name: 'Lantern Bay Ferry', ends: [[18, 5], [26, 5]], cost: 8 },
  { id: 'veypacket', name: 'Vey Packet', ends: [[33, 5], [39, 5]], cost: 8 },
  { id: 'gullwater', name: 'Gullwater Crossing', ends: [[39, 18], [38, 24]], cost: 6 },
  { id: 'sallowsound', name: 'Sallow Sound Ferry', ends: [[24, 47], [23, 49]], cost: 6 },
  { id: 'longsallow', name: 'Long Sallow Run', ends: [[4, 48], [19, 50]], cost: 14 },
];

// ------------------------------------------------------------------ rasterise

/** Smooth value noise in [0,1) (bilinear over a coarse hash lattice). */
function valueNoise(x: number, y: number, scale: number, salt: number): number {
  const gx = x / scale, gy = y / scale;
  const x0 = Math.floor(gx), y0 = Math.floor(gy);
  const fx = gx - x0, fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0, salt), b = hash2(x0 + 1, y0, salt);
  const c = hash2(x0, y0 + 1, salt), d = hash2(x0 + 1, y0 + 1, salt);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
/** Displace a sample point so polygon edges become an organic coastline. */
function coastWarp([x, y]: Pt): Pt {
  return [x + (valueNoise(x, y, 3.6, 11) - 0.5) * 3.2, y + (valueNoise(x, y, 3.6, 23) - 0.5) * 3.2];
}

export function buildTerrain(): Grid {
  const grid: Grid = [];
  for (let r = 0; r < ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < COLS; c++) {
      const p = pos(c, r);
      const q = coastWarp(p);
      const land = pointInPoly(q, MAINLAND) || Object.values(ISLANDS).some((poly) => pointInPoly(p, poly));
      if (!land) { row.push(' '); continue; }
      let t = '.';
      for (const h of HILLS) {
        const dx = (p[0] - h.at[0]) / h.rx, dy = (p[1] - h.at[1]) / h.ry;
        const n = hash2(c, r, 7) * 0.35;
        if (dx * dx + dy * dy < 1 - n) t = 'h';
      }
      const dRange = distToPolyline(p, THORNSPINE);
      const wobble = hash2(c, r, 3) * 0.6;
      if (dRange < 1.35 + wobble * 0.5) t = 'P';
      else if (dRange < 2.7 + wobble && t === '.') t = 'h';
      for (const m of MASSIFS) {
        const d = physDist(p, m.at);
        if (d < m.r) t = 'P';
        else if (d < m.r + 1.2 && t === '.') t = 'h';
      }
      for (const ps of PASSES) if (t === 'P' && physDist(p, ps.at) < ps.r) t = 'h';
      row.push(t);
    }
    grid.push(row);
  }
  // tidy: drop land specks, fill enclosed single-cell holes
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ns = neighbours(c, r, COLS, ROWS);
    const landN = ns.filter(([x, y]) => grid[y][x] !== ' ').length;
    if (grid[r][c] !== ' ' && landN <= 1) grid[r][c] = ' ';
    else if (grid[r][c] === ' ' && landN === 6) grid[r][c] = '.';
  }
  return grid;
}

export function preview(grid: Grid, marks: Record<number, string> = {}): string {
  return grid.map((row, r) => (r % 2 ? ' ' : '') + row.map((ch, c) => marks[r * COLS + c] ?? (ch === ' ' ? '~' : ch)).join(' ')).join('\n');
}

export { hexDist, crossesPolyline };

export function buildRegions(grid: Grid): Grid {
  return grid.map((row, r) => row.map((ch, c) => {
    if (ch === ' ') return ' ';
    const p = pos(c, r);
    if (distToPolyline(p, THORNSPINE) < HIGHLAND_WIDTH) return 'H';
    let best = '', bd = Infinity;
    for (const reg of REGIONS) for (const s of reg.seeds) {
      const d = physDist(p, s);
      if (d < bd) { bd = d; best = reg.id; }
    }
    return best;
  }));
}

const id = (c: number, r: number): number => r * COLS + c;

/** Every lattice edge (each once) as [[c1,r1],[c2,r2]]. */
function* latticeEdges(): Generator<[Cell, Cell]> {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    for (const [nc, nr] of neighbours(c, r, COLS, ROWS)) {
      if (id(nc, nr) > id(c, r)) yield [[c, r], [nc, nr]];
    }
  }
}

/**
 * Rasterise everything and validate design invariants. Returns
 * { map (MapDef-shaped, with [col,row] pairs still symbolic), grid, problems }.
 */
export function buildMeridia(): {
  grid: Grid;
  problems: string[];
  map: { regionGrid: Grid; regions: { id: string; name: string }[]; cities: CityDesign[]; water: WaterOut[]; ferries: FerryDesign[] };
} {
  const grid = buildTerrain();
  const problems: string[] = [];
  const land = (c: number, r: number): boolean => r >= 0 && r < ROWS && c >= 0 && c < COLS && grid[r][c] !== ' ';

  // cities
  for (const city of CITIES) {
    const [c, r] = city.at;
    if (!land(c, r)) problems.push(`${city.id} is not on land`);
    else if (grid[r][c] === 'P') problems.push(`${city.id} sits on peaks`);
    if (city.kind === 'capital') {
      for (const [nc, nr] of neighbours(c, r, COLS, ROWS)) {
        if (!land(nc, nr)) problems.push(`${city.id} cluster (${nc},${nr}) is water`);
        else grid[nr][nc] = '.';
      }
      grid[r][c] = '.';
    }
  }
  for (let i = 0; i < CITIES.length; i++) for (let j = i + 1; j < CITIES.length; j++) {
    const a = CITIES[i], b = CITIES[j];
    const d = hexDist(a.at[0], a.at[1], b.at[0], b.at[1]);
    const min = a.kind === 'capital' || b.kind === 'capital' ? 3 : 2;
    if (d < min) problems.push(`${a.id} and ${b.id} too close (${d})`);
  }
  for (const f of FERRIES) for (const [c, r] of f.ends) if (!land(c, r)) problems.push(`ferry ${f.id} end (${c},${r}) is water`);

  // water crossings
  const capitalCells = new Set<number>();
  for (const city of CITIES) if (city.kind === 'capital') {
    capitalCells.add(id(...city.at));
    for (const [nc, nr] of neighbours(city.at[0], city.at[1], COLS, ROWS)) capitalCells.add(id(nc, nr));
  }
  const water: WaterOut[] = [];
  const all = [...RIVERS.map((x) => ({ ...x, kind: 'river' as const })), ...LAKES.map((x) => ({ ...x, kind: 'lake' as const }))];
  for (const w of all) {
    const edges: [Cell, Cell][] = [];
    for (const [a, b] of latticeEdges()) {
      if (!land(...a) || !land(...b)) continue;
      if (!crossesPolyline(pos(...a), pos(...b), w.line)) continue;
      if (capitalCells.has(id(...a)) && capitalCells.has(id(...b))) problems.push(`${w.id} crosses inside a capital at (${a})`);
      edges.push([a, b]);
    }
    if (edges.length === 0) problems.push(`${w.id} crosses nothing`);
    water.push({ id: w.id, name: w.name, kind: w.kind, edges });
  }

  const regionGrid = buildRegions(grid);
  return {
    grid,
    problems,
    map: {
      regionGrid,
      regions: REGIONS.map(({ id: rid, name }) => ({ id: rid, name })),
      cities: CITIES,
      water,
      ferries: FERRIES,
    },
  };
}
