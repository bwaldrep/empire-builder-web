// Deterministic contract-card generator.
//
// payout ≈ f(lattice distance from the nearest supplier, terrain difficulty of the
// cheapest build route, scarcity of the good). See docs/CONTENT.md.
import type { CityDef, CityKind, ContractCard, Demand, GoodDef, MapDef, MilepostId } from '../../engine/types.ts';
import { neighbours, rng } from './lattice.ts';

export interface DemandOption extends Demand { hops: number; from: string }
interface Edge { j: number; hops: number; cost: number }

const TERRAIN_COST: Record<string, number> = { '.': 1, h: 2, P: 5, j: 3 };
const CITY_COST: Record<CityKind, number> = { village: 3, town: 3, capital: 5 };
const RIVER = 2, LAKE = 3;
/** A ferry crossing costs a turn-ish of momentum: count it as this many mileposts. */
const FERRY_HOPS = 6;
/** Below this many mileposts from the nearest supplier a demand is too trivial. */
const MIN_HOPS = 6;

export const PAYOUT_MIN = 8;
export const PAYOUT_MAX = 60;

/**
 * Build a graph over land mileposts. Returns a function giving, from a source
 * milepost, arrays `hops[]` (BFS steps, ferries = FERRY_HOPS) and `cost[]`
 * (cheapest build cost, Dijkstra).
 */
export function makeGraph(map: MapDef): (src: MilepostId) => { hops: number[]; cost: number[] } {
  const { cols, rows } = map;
  const n = cols * rows;
  const land = (i: number): boolean => map.terrainGrid[Math.floor(i / cols)][i % cols] !== ' ';
  const cityAt = new Map<number, CityDef>();
  const capitalOf = new Map<number, string>();
  for (const c of map.cities) {
    cityAt.set(c.milepost, c);
    if (c.kind === 'capital') {
      capitalOf.set(c.milepost, c.id);
      const cc = c.milepost % cols, cr = Math.floor(c.milepost / cols);
      for (const [x, y] of neighbours(cc, cr, cols, rows)) capitalOf.set(y * cols + x, c.id);
    }
  }
  const waterCost = new Map<string, number>();
  for (const w of map.water) for (const [a, b] of w.edges) {
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    waterCost.set(k, (waterCost.get(k) ?? 0) + (w.kind === 'river' ? RIVER : LAKE));
  }
  const adj: Edge[][] = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) {
    if (!land(i)) continue;
    for (const [x, y] of neighbours(i % cols, Math.floor(i / cols), cols, rows)) {
      const j = y * cols + x;
      if (!land(j)) continue;
      // build cost of entering j from i
      let cost: number;
      const capI = capitalOf.get(i), capJ = capitalOf.get(j);
      if (capJ && capJ === capI) cost = 0;
      else if (capJ) cost = CITY_COST.capital;
      else if (cityAt.has(j)) cost = CITY_COST[cityAt.get(j)!.kind];
      else cost = TERRAIN_COST[map.terrainGrid[y][x]];
      cost += waterCost.get(i < j ? `${i}-${j}` : `${j}-${i}`) ?? 0;
      adj[i].push({ j, hops: 1, cost });
    }
  }
  for (const f of map.ferries) {
    const [a, b] = f.ends;
    adj[a].push({ j: b, hops: FERRY_HOPS, cost: f.cost });
    adj[b].push({ j: a, hops: FERRY_HOPS, cost: f.cost });
  }
  return function from(src: MilepostId) {
    const hops: number[] = new Array<number>(n).fill(Infinity);
    const cost: number[] = new Array<number>(n).fill(Infinity);
    // small graphs: simple O(V^2)-ish Dijkstra with a binary-insertion queue is plenty
    for (const [arr, key] of [[hops, 'hops'], [cost, 'cost']] as const) {
      arr[src] = 0;
      const q: [number, number][] = [[0, src]];
      while (q.length) {
        const [d, u] = q.pop()!;
        if (d > arr[u]) continue;
        for (const e of adj[u]) {
          const nd = d + e[key];
          if (nd < arr[e.j]) {
            arr[e.j] = nd;
            let lo = 0, hi = q.length;
            while (lo < hi) { const mid = (lo + hi) >> 1; if (q[mid][0] > nd) lo = mid + 1; else hi = mid; }
            q.splice(lo, 0, [nd, e.j]);
          }
        }
      }
    }
    return { hops, cost };
  };
}

function rawPayout(hops: number, cost: number, scarcity: number): number {
  return 1 + 0.85 * hops + 0.2 * cost + scarcity;
}

/** Every legal (city, good) demand with its payout. */
export function demandTable(map: MapDef, goods: GoodDef[]): DemandOption[] {
  const from = makeGraph(map);
  const fields = new Map<string, { hops: number[]; cost: number[] }>();
  for (const c of map.cities) if (c.supplies.length) fields.set(c.id, from(c.milepost));
  const table: DemandOption[] = [];
  for (const g of goods) {
    const suppliers = map.cities.filter((c) => c.supplies.includes(g.id));
    const scarcity = (g.supply <= 3 ? 3 : 0) + (suppliers.length === 1 ? 4 : suppliers.length === 2 ? 1.5 : 0);
    for (const dest of map.cities) {
      if (dest.supplies.includes(g.id)) continue;
      let best: { score: number; hops: number; cost: number; from: string } | null = null;
      for (const s of suppliers) {
        const f = fields.get(s.id)!;
        const h = f.hops[dest.milepost], k = f.cost[dest.milepost];
        const score = rawPayout(h, k, scarcity);
        if (!best || score < best.score) best = { score, hops: h, cost: k, from: s.id };
      }
      if (!best || !Number.isFinite(best.score) || best.hops < MIN_HOPS) continue;
      const payout = Math.max(PAYOUT_MIN, Math.min(PAYOUT_MAX, Math.round(best.score)));
      table.push({ cityId: dest.id, goodId: g.id, payout, hops: best.hops, from: best.from });
    }
  }
  return table;
}

const KIND_WEIGHT: Record<CityKind, number> = { capital: 3, town: 2, village: 1.2 };

/**
 * Generate `count` cards with ids starting at `firstId`. Each card's three demands
 * use three different goods, cities and regions.
 */
export function generateContracts(
  map: MapDef,
  goods: GoodDef[],
  { count = 120, firstId = 1, seed = 0x5eed1e }: { count?: number; firstId?: number; seed?: number } = {},
): { cards: ContractCard[]; table: DemandOption[] } {
  const rand = rng(seed);
  const table = demandTable(map, goods);
  const cityById = new Map(map.cities.map((c) => [c.id, c]));
  const regionOf = (cityId: string): string => {
    const m = cityById.get(cityId)!.milepost;
    return map.regionGrid[Math.floor(m / map.cols)][m % map.cols];
  };
  const usesGood = new Map<string, number>(), usesCity = new Map<string, number>();
  const cards: ContractCard[] = [];
  for (let k = 0; k < count; k++) {
    const demands: DemandOption[] = [];
    // card "shape": one short, one medium, one long haul (shuffled) keeps hands interesting
    const bands: [number, number][] = [[8, 20], [18, 35], [30, 60]];
    for (let i = bands.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bands[i], bands[j]] = [bands[j], bands[i]]; }
    for (const [lo, hi] of bands) {
      const pool = table.filter((d) =>
        d.payout >= lo && d.payout <= hi &&
        !demands.some((x) => x.goodId === d.goodId || x.cityId === d.cityId || regionOf(x.cityId) === regionOf(d.cityId)));
      if (pool.length === 0) throw new Error(`card ${firstId + k}: no demand fits band ${lo}-${hi}`);
      let total = 0;
      const w = pool.map((d) => {
        const kw = KIND_WEIGHT[cityById.get(d.cityId)!.kind];
        const x = kw / ((1 + (usesGood.get(d.goodId) ?? 0)) ** 1.5 * (1 + (usesCity.get(d.cityId) ?? 0) / kw));
        total += x;
        return x;
      });
      let t = rand() * total, pick = pool[pool.length - 1];
      for (let i = 0; i < pool.length; i++) { t -= w[i]; if (t <= 0) { pick = pool[i]; break; } }
      demands.push(pick);
      usesGood.set(pick.goodId, (usesGood.get(pick.goodId) ?? 0) + 1);
      usesCity.set(pick.cityId, (usesCity.get(pick.cityId) ?? 0) + 1);
    }
    const [a, b, c] = demands.map(({ cityId, goodId, payout }): Demand => ({ cityId, goodId, payout }));
    cards.push({ kind: 'contract', id: firstId + k, demands: [a, b, c] });
  }
  return { cards, table };
}
