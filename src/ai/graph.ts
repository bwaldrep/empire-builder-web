/**
 * Fast per-turn graph for the AI: typed-array lattice, build costs and a
 * combined "build + travel" Dijkstra.
 *
 * The engine's findPath works on string keys and Maps, which is fine for the
 * UI but too slow for the dozens of searches the planner runs per turn. Here we
 * precompute a static edge table once per content and overlay the dynamic
 * state (track owners, city limits, floods, blizzards) once per turn.
 *
 * Search model (`searchFrom`): states are (milepost, layer).
 *  - layer 0: the train/track at this milepost could be extended by building
 *    (milepost is on our network, a capital, or reached by planned new track);
 *  - layer 1: reached over an opponent's track, so new track cannot start here.
 * Edge kinds:
 *  - FREE: our own track or a capital-cluster edge (no build cost);
 *  - OPP:  an opponent's track (no build cost, pays a fee to ride);
 *  - BUILD: an unbuilt legal edge (pay its build cost), only from layer 0;
 *  - ferries: own (free), others' (fee) or buildable (ferry cost).
 * Weight = buildW * build + steps + oppW * oppSteps; the build/steps/opp
 * components of the best path are tracked alongside.
 */
import { activeEffects, edgeBuildCost, getMapIndex } from '../engine/index.ts';
import type { GameContent, GameState, MilepostId } from '../engine/index.ts';

export const NONE = -1; // not traversable at all
export const OPP = -2; // opponent's track: ride only

/** Movement-equivalent of a ferry crossing (ends movement, half speed next turn). */
export const FERRY_STEPS = 6;

export interface StaticGraph {
  n: number;
  /** nb[a*6+k] = k-th neighbour of a or -1. */
  nb: Int32Array;
  /** rev[a*6+k] = slot of a in its neighbour's list. */
  rev: Int8Array;
  /** Base build cost a -> nb (terrain + water), -1 if unbuildable, 0 for cluster edges. */
  base: Float32Array;
  cluster: Uint8Array; // per slot
  isCap: Uint8Array; // per node
  land: Uint8Array;
  /** Slots that cross water: slot -> water ids. */
  waterSlots: Map<number, string[]>;
  ferries: { id: string; a: number; b: number; cost: number }[];
  ferriesAt: Map<number, number[]>; // node -> indices into ferries
  /** Mileposts per city id. */
  cityNodes: Map<string, number[]>;
}

const staticCache = new WeakMap<GameContent, StaticGraph>();

export function staticGraph(content: GameContent): StaticGraph {
  const hit = staticCache.get(content);
  if (hit) return hit;
  const idx = getMapIndex(content.map);
  const n = idx.size;
  const nb = new Int32Array(n * 6).fill(-1);
  const rev = new Int8Array(n * 6).fill(-1);
  const base = new Float32Array(n * 6).fill(-1);
  const cluster = new Uint8Array(n * 6);
  const isCap = new Uint8Array(n);
  const land = new Uint8Array(n);
  for (let a = 0; a < n; a++) {
    land[a] = idx.terrain[a] === 'none' ? 0 : 1;
    isCap[a] = idx.capitalAt[a] !== null ? 1 : 0;
    const ns = idx.neighbours[a];
    for (let k = 0; k < ns.length && k < 6; k++) nb[a * 6 + k] = ns[k];
  }
  for (let a = 0; a < n; a++) {
    for (let k = 0; k < 6; k++) {
      const b = nb[a * 6 + k];
      if (b < 0) continue;
      for (let j = 0; j < 6; j++) if (nb[b * 6 + j] === a) rev[a * 6 + k] = j;
    }
  }
  // Static build costs via the engine itself on an empty board.
  const blank = {
    track: {},
    activeEvents: [],
    players: [],
    turn: { player: 0 },
  } as unknown as GameState;
  const noTouch = new Map<MilepostId, Set<number>>();
  const waterSlots = new Map<number, string[]>();
  for (let a = 0; a < n; a++) {
    if (!land[a]) continue;
    for (let k = 0; k < 6; k++) {
      const b = nb[a * 6 + k];
      if (b < 0 || !land[b]) continue;
      const c = edgeBuildCost(content, blank, 0, a, b, noTouch);
      if (!c.ok) continue;
      base[a * 6 + k] = c.cost;
      if (idx.capitalAt[a] !== null && idx.capitalAt[a] === idx.capitalAt[b]) cluster[a * 6 + k] = 1;
      const w = idx.waterByEdge.get(a < b ? `${a}-${b}` : `${b}-${a}`);
      if (w && w.length) waterSlots.set(a * 6 + k, w.map((x) => x.id));
    }
  }
  const ferries = content.map.ferries.map((f) => ({ id: f.id, a: f.ends[0], b: f.ends[1], cost: f.cost }));
  const ferriesAt = new Map<number, number[]>();
  ferries.forEach((f, i) => {
    for (const e of [f.a, f.b]) {
      const l = ferriesAt.get(e);
      if (l) l.push(i);
      else ferriesAt.set(e, [i]);
    }
  });
  const g: StaticGraph = {
    n,
    nb,
    rev,
    base,
    cluster,
    isCap,
    land,
    waterSlots,
    ferries,
    ferriesAt,
    cityNodes: idx.cityMileposts,
  };
  staticCache.set(content, g);
  return g;
}

/** Ferry status for the current player. */
export type FerryStatus = 'own' | 'opp' | 'buildable' | 'none';

export interface TurnGraph {
  sg: StaticGraph;
  me: number;
  /** Per slot: build cost (>=0, 0 = own/cluster), OPP or NONE. */
  cost: Float32Array;
  /** Per slot: owner id or -1. */
  owner: Int8Array;
  /** Our network nodes (own track ends + own ferry ports). */
  mine: Uint8Array;
  ferryStatus: FerryStatus[];
  /**
   * Per ferry: 1 if opponents own it and we do not, so we may ride it for the
   * fee (status 'opp', or 'buildable' when it still has room for another owner).
   */
  ferryRide: Uint8Array;
  /** Number of own track segments. */
  ownEdges: number;
}

/** Overlay the dynamic state on the static graph for `me`. */
export function turnGraph(content: GameContent, state: GameState, me: number): TurnGraph {
  const sg = staticGraph(content);
  const { n, nb, rev } = sg;
  const owner = new Int8Array(n * 6).fill(-1);
  const mine = new Uint8Array(n);
  const touchMask = new Int32Array(n);
  let ownEdges = 0;
  for (const key in state.track) {
    const o = state.track[key];
    const i = key.indexOf('-');
    const a = Number(key.slice(0, i));
    const b = Number(key.slice(i + 1));
    touchMask[a] |= 1 << o;
    touchMask[b] |= 1 << o;
    for (let k = 0; k < 6; k++) {
      if (nb[a * 6 + k] === b) {
        owner[a * 6 + k] = o;
        owner[b * 6 + rev[a * 6 + k]] = o;
        break;
      }
    }
    if (o === me) {
      mine[a] = 1;
      mine[b] = 1;
      ownEdges++;
    }
  }
  const ferryStatus: FerryStatus[] = [];
  const ferryRide = new Uint8Array(sg.ferries.length);
  for (let fi = 0; fi < sg.ferries.length; fi++) {
    const f = sg.ferries[fi];
    const owners = state.players.filter((p) => p.ferries.includes(f.id)).map((p) => p.id);
    if (owners.length && !owners.includes(me)) ferryRide[fi] = 1;
    for (const o of owners) {
      touchMask[f.a] |= 1 << o;
      touchMask[f.b] |= 1 << o;
    }
    if (owners.includes(me)) {
      ferryStatus.push('own');
      mine[f.a] = 1;
      mine[f.b] = 1;
    } else if (owners.length >= content.rules.ferryMaxOwners) ferryStatus.push('opp');
    else ferryStatus.push('buildable');
  }
  // City limits: a village/town touched by `limit` other players is closed to us.
  const idx = getMapIndex(content.map);
  const closed = new Uint8Array(n);
  const myBit = 1 << me;
  for (let m = 0; m < n; m++) {
    const t = idx.terrain[m];
    if (t !== 'village' && t !== 'town') continue;
    const mask = touchMask[m];
    if (!mask || mask & myBit) continue;
    let c = 0;
    for (let x = mask; x; x &= x - 1) c++;
    const limit = t === 'village' ? content.rules.villagePlayerLimit : content.rules.townPlayerLimit;
    if (c >= limit) closed[m] = 1;
  }
  // Events: floods and blizzards.
  const flooded = new Set<string>();
  const bliz = new Set<string>();
  for (const { card } of activeEffects(content, state)) {
    if (card.effect.type === 'flood') flooded.add(card.effect.waterId);
    if (card.effect.type === 'blizzard') bliz.add(card.effect.region);
  }
  const cost = new Float32Array(n * 6);
  for (let a = 0; a < n; a++) {
    for (let k = 0; k < 6; k++) {
      const s = a * 6 + k;
      const b = nb[s];
      const base = sg.base[s];
      if (b < 0 || base < 0) {
        cost[s] = NONE;
        continue;
      }
      if (sg.cluster[s]) {
        cost[s] = 0;
        continue;
      }
      const o = owner[s];
      if (o === me) {
        cost[s] = 0;
        continue;
      }
      if (o >= 0) {
        cost[s] = OPP;
        continue;
      }
      if (closed[a] || closed[b]) {
        cost[s] = NONE;
        continue;
      }
      if (flooded.size) {
        const w = sg.waterSlots.get(s);
        if (w && w.some((x) => flooded.has(x))) {
          cost[s] = NONE;
          continue;
        }
      }
      if (bliz.size) {
        const pa = idx.terrain[a] === 'peaks' && idx.region[a] !== null && bliz.has(idx.region[a]!);
        const pb = idx.terrain[b] === 'peaks' && idx.region[b] !== null && bliz.has(idx.region[b]!);
        if (pa || pb) {
          cost[s] = NONE;
          continue;
        }
      }
      cost[s] = base;
    }
  }
  // Ferries whose ports are closed to us by city limits cannot be built.
  sg.ferries.forEach((f, i) => {
    if (ferryStatus[i] === 'buildable' && (closed[f.a] || closed[f.b])) ferryStatus[i] = 'none';
  });
  return { sg, me, cost, owner, mine, ferryStatus, ferryRide, ownEdges };
}

// ------------------------------------------------------------ Search

export interface SearchParams {
  /** Weight of one ƒ of build cost relative to one milepost of travel. */
  buildW: number;
  /** Extra weight per milepost ridden on opponents' track. */
  oppW: number;
  /** If true, only FREE/BUILD edges (own network growth; no riding others' track). */
  buildOnly?: boolean;
}

export interface SearchResult {
  /** Index = node*2 + layer. */
  w: Float64Array;
  build: Float32Array;
  steps: Float32Array;
  opp: Float32Array;
  prev: Int32Array;
}

// Shared heap buffers (single-threaded).
let hk = new Float64Array(1 << 14);
let hv = new Int32Array(1 << 14);
let hn = 0;

function hpush(k: number, v: number): void {
  if (hn >= hk.length) {
    const nk = new Float64Array(hk.length * 2);
    nk.set(hk);
    hk = nk;
    const nv = new Int32Array(hv.length * 2);
    nv.set(hv);
    hv = nv;
  }
  let i = hn++;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (hk[p] <= k) break;
    hk[i] = hk[p];
    hv[i] = hv[p];
    i = p;
  }
  hk[i] = k;
  hv[i] = v;
}

function hpop(): number {
  const top = hv[0];
  const lk = hk[--hn];
  const lv = hv[hn];
  let i = 0;
  for (;;) {
    const l = 2 * i + 1;
    if (l >= hn) break;
    const r = l + 1;
    const m = r < hn && hk[r] < hk[l] ? r : l;
    if (hk[m] >= lk) break;
    hk[i] = hk[m];
    hv[i] = hv[m];
    i = m;
  }
  hk[i] = lk;
  hv[i] = lv;
  return top;
}

/** Effective cost of building the unbuilt edge a->b (slot s), allowing the reverse build direction when b is a legal start. */
function buildEdgeCost(tg: TurnGraph, s: number, b: number): number {
  const c = tg.cost[s];
  if (tg.sg.isCap[b] || tg.mine[b]) {
    const r = tg.cost[b * 6 + tg.sg.rev[s]];
    if (r >= 0 && r < c) return r;
  }
  return c;
}

/**
 * Multi-source Dijkstra. `sources` are [node, layer] pairs.
 */
export function searchFrom(tg: TurnGraph, sources: [number, number][], p: SearchParams): SearchResult {
  const { sg } = tg;
  const n2 = sg.n * 2;
  const w = new Float64Array(n2).fill(Infinity);
  const build = new Float32Array(n2);
  const steps = new Float32Array(n2);
  const opp = new Float32Array(n2);
  const prev = new Int32Array(n2).fill(-1);
  hn = 0;
  for (const [node, layer] of sources) {
    const st = node * 2 + layer;
    if (w[st] === 0) continue;
    w[st] = 0;
    hpush(0, st);
  }
  const { nb, isCap } = sg;
  const mine = tg.mine;
  const cost = tg.cost;
  const buildW = p.buildW;
  const oppW = p.oppW;
  const buildOnly = !!p.buildOnly;
  while (hn > 0) {
    const key = hk[0];
    const st = hpop();
    if (key > w[st]) continue;
    const a = st >> 1;
    const layer = st & 1;
    const b0 = build[st];
    const s0 = steps[st];
    const o0 = opp[st];
    for (let k = 0; k < 6; k++) {
      const s = a * 6 + k;
      const b = nb[s];
      if (b < 0) continue;
      const c = cost[s];
      if (c === NONE) continue;
      let nl: number;
      let db = 0;
      let dopp = 0;
      if (c === OPP) {
        if (buildOnly) continue;
        dopp = 1;
        nl = mine[b] || isCap[b] ? 0 : 1;
      } else if (c === 0) {
        nl = mine[b] || isCap[b] ? 0 : layer;
      } else {
        if (layer !== 0) continue;
        db = buildEdgeCost(tg, s, b);
        nl = 0;
      }
      const nw = key + buildW * db + 1 + oppW * dopp;
      const ns = b * 2 + nl;
      if (nw < w[ns]) {
        w[ns] = nw;
        build[ns] = b0 + db;
        steps[ns] = s0 + 1;
        opp[ns] = o0 + dopp;
        prev[ns] = st;
        hpush(nw, ns);
      }
    }
    const fl = sg.ferriesAt.get(a);
    if (fl) {
      for (const fi of fl) {
        const f = sg.ferries[fi];
        const status = tg.ferryStatus[fi];
        const b = f.a === a ? f.b : f.a;
        // Up to two ways across: ride (own: free; others': fee) and/or build.
        for (let mode = 0; mode < 2; mode++) {
          let db = 0;
          let dopp = 0;
          let nl = 0;
          if (mode === 0) {
            if (status === 'own') nl = 0;
            else if (status === 'opp' || (status === 'buildable' && tg.ferryRide[fi])) {
              // Ride an opponent's ferry for the fee (single-owner ferries included).
              if (buildOnly) continue;
              dopp = FERRY_STEPS;
              nl = mine[b] || isCap[b] ? 0 : 1;
            } else continue;
          } else {
            // A ferry can be built from a port on our network or a capital.
            if (status !== 'buildable' || layer !== 0) continue;
            db = f.cost;
          }
          const nw = key + buildW * db + FERRY_STEPS + oppW * dopp;
          const ns = b * 2 + nl;
          if (nw < w[ns]) {
            w[ns] = nw;
            build[ns] = b0 + db;
            steps[ns] = s0 + FERRY_STEPS;
            opp[ns] = o0 + dopp;
            prev[ns] = st;
            hpush(nw, ns);
          }
        }
      }
    }
  }
  return { w, build, steps, opp, prev };
}

/** Best (lowest weight) state among the given nodes, or -1. */
export function bestState(r: SearchResult, nodes: readonly number[]): number {
  let best = -1;
  let bw = Infinity;
  for (const m of nodes) {
    for (let l = 0; l < 2; l++) {
      const st = m * 2 + l;
      if (r.w[st] < bw) {
        bw = r.w[st];
        best = st;
      }
    }
  }
  return best;
}

/** Milepost path from a source to state `st`. */
export function pathTo(r: SearchResult, st: number): number[] {
  const out: number[] = [];
  let cur = st;
  let guard = 0;
  while (cur !== -1 && guard++ < 100000) {
    out.push(cur >> 1);
    cur = r.prev[cur];
  }
  return out.reverse();
}

/** Slot of edge a->b, or -1 if not lattice neighbours. */
export function slotOf(sg: StaticGraph, a: number, b: number): number {
  for (let k = 0; k < 6; k++) if (sg.nb[a * 6 + k] === b) return a * 6 + k;
  return -1;
}

/** Ferry index linking a and b, or -1. */
export function ferryIndex(sg: StaticGraph, a: number, b: number): number {
  const l = sg.ferriesAt.get(a);
  if (!l) return -1;
  for (const i of l) {
    const f = sg.ferries[i];
    if ((f.a === a && f.b === b) || (f.b === a && f.a === b)) return i;
  }
  return -1;
}
