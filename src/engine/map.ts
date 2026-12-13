/**
 * Lattice geometry and static map lookups.
 *
 * Mileposts form a triangular lattice stored in "odd-r" offset coordinates:
 * id = row * cols + col, odd rows are shifted half a step to the right.
 * Every milepost therefore has 6 neighbours:
 *   same row:  (r, c-1), (r, c+1)
 *   even row:  (r-1, c-1), (r-1, c), (r+1, c-1), (r+1, c)
 *   odd row:   (r-1, c),   (r-1, c+1), (r+1, c), (r+1, c+1)
 *
 * All derived lookups are precomputed once per MapDef into a `MapIndex`
 * (cached in a WeakMap keyed by the MapDef object).
 */
import type {
  CityDef,
  EdgeKey,
  FerryDef,
  MapDef,
  MilepostId,
  Terrain,
  WaterCrossing,
} from './types.ts';

// ------------------------------------------------------------ Coordinates

export function toId(map: MapDef, row: number, col: number): MilepostId {
  return row * map.cols + col;
}

export function rowCol(map: MapDef, id: MilepostId): { row: number; col: number } {
  return { row: Math.floor(id / map.cols), col: id % map.cols };
}

export function inBounds(map: MapDef, row: number, col: number): boolean {
  return row >= 0 && row < map.rows && col >= 0 && col < map.cols;
}

export function isValidMilepost(map: MapDef, id: unknown): id is MilepostId {
  return typeof id === 'number' && Number.isInteger(id) && id >= 0 && id < map.rows * map.cols;
}

/** The 6 lattice positions around (row, col), possibly out of bounds. */
export function neighbourCoords(row: number, col: number): [number, number][] {
  const odd = row & 1;
  const left = odd ? col : col - 1; // column of up-left / down-left
  return [
    [row, col - 1],
    [row, col + 1],
    [row - 1, left],
    [row - 1, left + 1],
    [row + 1, left],
    [row + 1, left + 1],
  ];
}

/** In-bounds neighbour ids (regardless of terrain). */
export function neighbourIds(map: MapDef, id: MilepostId): MilepostId[] {
  const { row, col } = rowCol(map, id);
  const out: MilepostId[] = [];
  for (const [r, c] of neighbourCoords(row, col)) {
    if (inBounds(map, r, c)) out.push(toId(map, r, c));
  }
  return out;
}

export function areAdjacent(map: MapDef, a: MilepostId, b: MilepostId): boolean {
  const idx = getMapIndex(map);
  if (!(a >= 0 && a < idx.size)) return false;
  const nb = idx.nb;
  const base = a * 6;
  for (let k = 0; k < 6; k++) if (nb[base + k] === b) return true;
  return false;
}

/** Canonical edge key "a-b" with a < b. */
export function edgeKey(a: MilepostId, b: MilepostId): EdgeKey {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function parseEdgeKey(key: EdgeKey): [MilepostId, MilepostId] {
  const i = key.indexOf('-');
  return [Number(key.slice(0, i)), Number(key.slice(i + 1))];
}

/**
 * Layout position in "lattice units": neighbouring mileposts are exactly
 * 1 unit apart. Multiply by a pixel scale for rendering.
 */
export function milepostXY(map: MapDef, id: MilepostId): { x: number; y: number } {
  const { row, col } = rowCol(map, id);
  return { x: col + (row & 1 ? 0.5 : 0), y: row * (Math.sqrt(3) / 2) };
}

function toCube(row: number, col: number): [number, number, number] {
  const x = col - (row - (row & 1)) / 2;
  const z = row;
  return [x, -x - z, z];
}

/** Lattice (hex) distance in steps, ignoring terrain. */
export function latticeDistance(map: MapDef, a: MilepostId, b: MilepostId): number {
  const pa = rowCol(map, a);
  const pb = rowCol(map, b);
  const ca = toCube(pa.row, pa.col);
  const cb = toCube(pb.row, pb.col);
  return Math.max(Math.abs(ca[0] - cb[0]), Math.abs(ca[1] - cb[1]), Math.abs(ca[2] - cb[2]));
}

// ------------------------------------------------------------ Map index

export interface MapIndex {
  map: MapDef;
  size: number;
  terrain: Terrain[];
  /** Region id per milepost (null = none). */
  region: (string | null)[];
  /** In-bounds neighbours per milepost. */
  neighbours: MilepostId[][];
  /** Flat neighbour table: nb[id*6+k] = k-th in-bounds neighbour of id, or -1 (same order as `neighbours`). */
  nb: Int32Array;
  /** City id at a milepost (whole capital cluster maps to the capital). */
  cityAt: (string | null)[];
  /** Capital id if the milepost is part of a capital cluster. */
  capitalAt: (string | null)[];
  cities: Map<string, CityDef>;
  /** Mileposts belonging to each city (capital: centre + cluster). */
  cityMileposts: Map<string, MilepostId[]>;
  /** Water features crossed by an edge. */
  waterByEdge: Map<EdgeKey, WaterCrossing[]>;
  waterById: Map<string, WaterCrossing>;
  /** Land milepost adjacent to sea / off-map. */
  coastal: boolean[];
  /** Steps over land to the nearest coastal milepost (Infinity if unreachable / sea). */
  coastDist: number[];
  ferries: Map<string, FerryDef>;
  ferriesAt: Map<MilepostId, FerryDef[]>;
}

const cache = new WeakMap<MapDef, MapIndex>();

function charTerrain(ch: string | undefined): Terrain {
  switch (ch) {
    case undefined:
    case ' ':
      return 'none';
    case 'h':
      return 'hills';
    case 'P':
      return 'peaks';
    case 'j':
      return 'jungle';
    default:
      return 'plain';
  }
}

export function getMapIndex(map: MapDef): MapIndex {
  const hit = cache.get(map);
  if (hit) return hit;
  const size = map.rows * map.cols;
  const terrain: Terrain[] = new Array(size);
  const region: (string | null)[] = new Array(size);
  const neighbours: MilepostId[][] = new Array(size);
  for (let r = 0; r < map.rows; r++) {
    const trow = map.terrainGrid[r] ?? '';
    const rrow = map.regionGrid[r] ?? '';
    for (let c = 0; c < map.cols; c++) {
      const id = toId(map, r, c);
      terrain[id] = charTerrain(trow[c]);
      const rc = rrow[c];
      region[id] = rc === undefined || rc === ' ' ? null : rc;
      neighbours[id] = neighbourIds(map, id);
    }
  }

  const nb = new Int32Array(size * 6).fill(-1);
  for (let id = 0; id < size; id++) {
    const ns = neighbours[id];
    for (let k = 0; k < ns.length; k++) nb[id * 6 + k] = ns[k];
  }

  const cityAt: (string | null)[] = new Array(size).fill(null);
  const capitalAt: (string | null)[] = new Array(size).fill(null);
  const cities = new Map<string, CityDef>();
  const cityMileposts = new Map<string, MilepostId[]>();
  for (const city of map.cities) {
    cities.set(city.id, city);
    const mps: MilepostId[] = [city.milepost];
    if (city.kind === 'capital') {
      for (const n of neighbours[city.milepost]) {
        // Cluster neighbours that are sea in the grid are left as sea.
        if (terrain[n] !== 'none') mps.push(n);
      }
    }
    for (const m of mps) {
      terrain[m] = city.kind;
      cityAt[m] = city.id;
      if (city.kind === 'capital') capitalAt[m] = city.id;
    }
    cityMileposts.set(city.id, mps);
  }

  const waterByEdge = new Map<EdgeKey, WaterCrossing[]>();
  const waterById = new Map<string, WaterCrossing>();
  for (const w of map.water) {
    waterById.set(w.id, w);
    for (const [a, b] of w.edges) {
      const k = edgeKey(a, b);
      const list = waterByEdge.get(k);
      if (list) {
        if (!list.includes(w)) list.push(w);
      } else waterByEdge.set(k, [w]);
    }
  }

  const coastal: boolean[] = new Array(size).fill(false);
  for (let id = 0; id < size; id++) {
    if (terrain[id] === 'none') continue;
    const { row, col } = rowCol(map, id);
    for (const [r, c] of neighbourCoords(row, col)) {
      if (!inBounds(map, r, c) || terrain[toId(map, r, c)] === 'none') {
        coastal[id] = true;
        break;
      }
    }
  }
  const coastDist: number[] = new Array(size).fill(Infinity);
  const queue: MilepostId[] = [];
  for (let id = 0; id < size; id++) {
    if (coastal[id]) {
      coastDist[id] = 0;
      queue.push(id);
    }
  }
  for (let qi = 0; qi < queue.length; qi++) {
    const id = queue[qi];
    for (const n of neighbours[id]) {
      if (terrain[n] === 'none' || coastDist[n] !== Infinity) continue;
      coastDist[n] = coastDist[id] + 1;
      queue.push(n);
    }
  }

  const ferries = new Map<string, FerryDef>();
  const ferriesAt = new Map<MilepostId, FerryDef[]>();
  for (const f of map.ferries) {
    ferries.set(f.id, f);
    for (const end of f.ends) {
      const list = ferriesAt.get(end);
      if (list) list.push(f);
      else ferriesAt.set(end, [f]);
    }
  }

  const idx: MapIndex = {
    map,
    size,
    terrain,
    region,
    neighbours,
    nb,
    cityAt,
    capitalAt,
    cities,
    cityMileposts,
    waterByEdge,
    waterById,
    coastal,
    coastDist,
    ferries,
    ferriesAt,
  };
  cache.set(map, idx);
  return idx;
}

// ------------------------------------------------------------ Lookups

export function terrainAt(map: MapDef, id: MilepostId): Terrain {
  return getMapIndex(map).terrain[id] ?? 'none';
}

export function regionAt(map: MapDef, id: MilepostId): string | null {
  return getMapIndex(map).region[id] ?? null;
}

export function cityAt(map: MapDef, id: MilepostId): CityDef | null {
  const idx = getMapIndex(map);
  const cid = idx.cityAt[id];
  return cid ? (idx.cities.get(cid) ?? null) : null;
}

/** Capital id whose cluster contains this milepost, or null. */
export function capitalAt(map: MapDef, id: MilepostId): string | null {
  return getMapIndex(map).capitalAt[id] ?? null;
}

export function cityMileposts(map: MapDef, cityId: string): MilepostId[] {
  return getMapIndex(map).cityMileposts.get(cityId) ?? [];
}

export function isCoastal(map: MapDef, id: MilepostId): boolean {
  return getMapIndex(map).coastal[id] ?? false;
}

/** A city is coastal if any of its mileposts is coastal. */
export function isCityCoastal(map: MapDef, cityId: string): boolean {
  return cityMileposts(map, cityId).some((m) => isCoastal(map, m));
}

/** Both ends inside the same capital cluster: free, pre-built, usable by all. */
export function isClusterEdge(map: MapDef, a: MilepostId, b: MilepostId): boolean {
  const idx = getMapIndex(map);
  if (a === b) return false;
  const ca = idx.capitalAt[a];
  return ca !== null && ca === idx.capitalAt[b] && a !== b;
}

/** Water features an edge crosses. */
export function waterOnEdge(map: MapDef, a: MilepostId, b: MilepostId): WaterCrossing[] {
  return getMapIndex(map).waterByEdge.get(edgeKey(a, b)) ?? [];
}

/** Ferry connecting a and b (in either direction), if any. */
export function ferryBetween(map: MapDef, a: MilepostId, b: MilepostId): FerryDef | null {
  const list = getMapIndex(map).ferriesAt.get(a);
  if (!list) return null;
  for (const f of list) {
    if ((f.ends[0] === a && f.ends[1] === b) || (f.ends[1] === a && f.ends[0] === b)) return f;
  }
  return null;
}

/** All land milepost ids within `radius` lattice steps of `center` (geometric). */
export function milepostsWithin(map: MapDef, center: MilepostId, radius: number): MilepostId[] {
  const out: MilepostId[] = [];
  const idx = getMapIndex(map);
  for (let id = 0; id < idx.size; id++) {
    if (idx.terrain[id] !== 'none' && latticeDistance(map, center, id) <= radius) out.push(id);
  }
  return out;
}
