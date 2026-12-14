/**
 * Train movement, shared-track fees, ferries and path finding (RULES §5, §8, §9, §10).
 *
 * Weather ("half speed") is modelled per step: a step that starts or ends on a
 * milepost affected by a blizzard (hills/peaks in the region) or a gale (within
 * N of the coast in the region) costs 2 movement points instead of 1.
 */
import { edgeBuildCost, ferryOwners, playersTouching } from './build.ts';
import { activeGales, blizzardRegions, isFerryClosed, log } from './cards.ts';
import { edgeKey, ferryBetween, getMapIndex, isClusterEdge, isValidMilepost, areAdjacent } from './map.ts';
import type { GameContent, GameState, MilepostId } from './types.ts';

// ------------------------------------------------------------ Min-heap

class MinHeap<T> {
  private keys: number[] = [];
  private vals: T[] = [];
  get size(): number {
    return this.keys.length;
  }
  push(key: number, val: T): void {
    const k = this.keys;
    const v = this.vals;
    k.push(key);
    v.push(val);
    let i = k.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (k[p] <= k[i]) break;
      [k[p], k[i]] = [k[i], k[p]];
      [v[p], v[i]] = [v[i], v[p]];
      i = p;
    }
  }
  pop(): [number, T] | undefined {
    const k = this.keys;
    const v = this.vals;
    if (!k.length) return undefined;
    const top: [number, T] = [k[0], v[0]];
    const lk = k.pop()!;
    const lv = v.pop()!;
    if (k.length) {
      k[0] = lk;
      v[0] = lv;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < k.length && k[l] < k[m]) m = l;
        if (r < k.length && k[r] < k[m]) m = r;
        if (m === i) break;
        [k[m], k[i]] = [k[i], k[m]];
        [v[m], v[i]] = [v[i], v[m]];
        i = m;
      }
    }
    return top;
  }
}

// ------------------------------------------------------------ Edge usage

interface MoveCtx {
  slow: (m: MilepostId) => boolean;
}

function makeCtx(content: GameContent, state: GameState): MoveCtx {
  const idx = getMapIndex(content.map);
  const bliz = blizzardRegions(content, state);
  const gales = activeGales(content, state);
  if (bliz.size === 0 && gales.length === 0) return { slow: () => false };
  return {
    slow: (m) => {
      const r = idx.region[m];
      if (r === null) return false;
      const t = idx.terrain[m];
      if ((t === 'hills' || t === 'peaks') && bliz.has(r)) return true;
      return gales.some((g) => g.region === r && idx.coastDist[m] <= g.distance);
    },
  };
}

export type EdgeUse =
  | { ok: true; owners: number[]; ferryId: string | null }
  | { ok: false; error: string };

/**
 * Can `player` move along a -> b? `owners` lists who would be paid
 * (any one of them; empty = free: own track, capital cluster, own ferry).
 */
export function moveEdgeUse(content: GameContent, state: GameState, player: number, a: MilepostId, b: MilepostId): EdgeUse {
  const map = content.map;
  if (areAdjacent(map, a, b)) {
    if (isClusterEdge(map, a, b)) return { ok: true, owners: [], ferryId: null };
    const owner = state.track[edgeKey(a, b)];
    if (owner === undefined) return { ok: false, error: 'There is no track there.' };
    return { ok: true, owners: owner === player ? [] : [owner], ferryId: null };
  }
  const f = ferryBetween(map, a, b);
  if (!f) return { ok: false, error: 'Those mileposts are not connected.' };
  const owners = ferryOwners(state, f.id);
  if (owners.length === 0) return { ok: false, error: `The ${f.name} has not been built.` };
  if (isFerryClosed(content, state, f.id)) return { ok: false, error: `The ${f.name} is closed by a gale.` };
  return { ok: true, owners: owners.includes(player) ? [] : owners, ferryId: f.id };
}

/** Movement points to step a -> b (ferry boarding costs 0 but ends movement). */
export function stepCost(content: GameContent, state: GameState, a: MilepostId, b: MilepostId): number {
  const ctx = makeCtx(content, state);
  return ctx.slow(a) || ctx.slow(b) ? 2 : 1;
}

function stepCostCtx(ctx: MoveCtx, a: MilepostId, b: MilepostId): number {
  return ctx.slow(a) || ctx.slow(b) ? 2 : 1;
}

/** Why the player cannot move right now, or null. */
export function moveBlocker(state: GameState, player: number): string | null {
  if (state.phase === 'gameOver') return 'The game is over.';
  if (state.phase !== 'play') return 'Trains cannot move during the opening build turns.';
  if (state.turn.player !== player) return "It is not this player's turn.";
  const p = state.players[player];
  if (!p) return 'Unknown player.';
  if (p.position === null) return 'Place your train first.';
  if (state.turn.buildStarted) return 'You cannot move after building or upgrading this turn.';
  if (p.ferryPending) return 'Your train is waiting for the ferry; it crosses at the start of your next turn.';
  return null;
}

export interface MovePlan {
  cost: number;
  /** Opponents newly paid, in order. */
  feesTo: number[];
  feeTotal: number;
  /** Where the train ends up this turn. */
  end: MilepostId;
  ferry: { ferryId: string; to: MilepostId } | null;
}

/** Validate a move path and compute its cost/fees without applying it. */
export function checkMove(
  content: GameContent,
  state: GameState,
  player: number,
  path: MilepostId[],
): { ok: true; plan: MovePlan } | { ok: false; error: string } {
  const blocked = moveBlocker(state, player);
  if (blocked) return { ok: false, error: blocked };
  const p = state.players[player];
  if (!Array.isArray(path) || path.length < 2) return { ok: false, error: 'A move needs at least two mileposts.' };
  if (!path.every((m) => isValidMilepost(content.map, m))) return { ok: false, error: 'Milepost is off the map.' };
  if (path[0] !== p.position) return { ok: false, error: 'The move must start where your train is.' };
  const ctx = makeCtx(content, state);
  const fee = content.rules.sharedTrackFee;
  const paid = new Set(state.turn.feesPaidTo);
  const feesTo: number[] = [];
  const left = state.turn.speed - state.turn.moved;
  let cost = 0;
  let ferry: MovePlan['ferry'] = null;
  for (let i = 0; i + 1 < path.length; i++) {
    const a = path[i];
    const b = path[i + 1];
    const use = moveEdgeUse(content, state, player, a, b);
    if (!use.ok) return { ok: false, error: use.error };
    if (use.ferryId) {
      if (i + 2 !== path.length) return { ok: false, error: 'Boarding a ferry ends your movement.' };
      ferry = { ferryId: use.ferryId, to: b };
    } else {
      cost += stepCostCtx(ctx, a, b);
      if (cost > left) return { ok: false, error: `Not enough movement left (${left} remaining).` };
    }
    if (use.owners.length && !use.owners.some((o) => paid.has(o))) {
      const payee = use.owners[0];
      if (p.cash < (feesTo.length + 1) * fee) {
        return { ok: false, error: `You cannot afford the ƒ${fee}M fee to use ${state.players[payee].name}'s track.` };
      }
      paid.add(payee);
      feesTo.push(payee);
    }
  }
  const end = ferry ? path[path.length - 2] : path[path.length - 1];
  return { ok: true, plan: { cost, feesTo, feeTotal: feesTo.length * fee, end, ferry } };
}

export function applyMove(content: GameContent, state: GameState, player: number, path: MilepostId[]): string | null {
  const r = checkMove(content, state, player, path);
  if (!r.ok) return r.error;
  const { plan } = r;
  const p = state.players[player];
  const fee = content.rules.sharedTrackFee;
  for (const o of plan.feesTo) {
    p.cash -= fee;
    state.players[o].cash += fee;
    state.turn.feesPaidTo.push(o);
    log(state, player, `${p.name} paid ƒ${fee}M to ${state.players[o].name} for track use.`);
  }
  p.position = plan.end;
  state.turn.moved += plan.cost;
  state.turn.acted = true;
  const idx = getMapIndex(content.map);
  const cityName = (m: MilepostId) => {
    const c = idx.cityAt[m];
    return c ? idx.cities.get(c)!.name : null;
  };
  const where = cityName(plan.end);
  log(state, player, `${p.name} moved ${plan.cost} milepost(s)${where ? ` to ${where}` : ''}.`);
  if (plan.ferry) {
    p.ferryPending = plan.ferry;
    state.turn.moved = state.turn.speed;
    log(state, player, `${p.name} boarded the ${idx.ferries.get(plan.ferry.ferryId)!.name}.`);
  }
  return null;
}

// ------------------------------------------------------------ Search

function popcount(n: number): number {
  let c = 0;
  while (n) {
    n &= n - 1;
    c++;
  }
  return c;
}

/** Movement neighbours of `a`: lattice edges with track/cluster, plus ferries. */
function moveNeighbours(content: GameContent, state: GameState, player: number, a: MilepostId) {
  const idx = getMapIndex(content.map);
  const out: { b: MilepostId; owners: number[]; ferry: boolean }[] = [];
  for (const b of idx.neighbours[a]) {
    if (isClusterEdge(content.map, a, b)) {
      out.push({ b, owners: [], ferry: false });
      continue;
    }
    const owner = state.track[edgeKey(a, b)];
    if (owner !== undefined) out.push({ b, owners: owner === player ? [] : [owner], ferry: false });
  }
  for (const f of idx.ferriesAt.get(a) ?? []) {
    const b = f.ends[0] === a ? f.ends[1] : f.ends[0];
    const use = moveEdgeUse(content, state, player, a, b);
    if (use.ok) out.push({ b, owners: use.owners, ferry: true });
  }
  return out;
}

function startMask(state: GameState, player: number): number {
  if (state.turn.player !== player) return 0;
  let m = 0;
  for (const o of state.turn.feesPaidTo) m |= 1 << o;
  return m;
}

/**
 * Every milepost the player's train can still reach this turn, with the
 * movement points used and fees payable (fewest fees first, then fewest points).
 * Includes the current position (cost 0). Ferry crossings are not included.
 */
export function reachable(
  content: GameContent,
  state: GameState,
  player: number,
): Map<MilepostId, { cost: number; fee: number }> {
  const out = new Map<MilepostId, { cost: number; fee: number }>();
  const p = state.players[player];
  if (!p || p.position === null) return out;
  out.set(p.position, { cost: 0, fee: 0 });
  if (moveBlocker(state, player)) return out;
  const ctx = makeCtx(content, state);
  const left = state.turn.speed - state.turn.moved;
  const fee = content.rules.sharedTrackFee;
  const init = startMask(state, player);
  const best = new Map<number, number>(); // node*64+mask -> cost
  const heap = new MinHeap<[MilepostId, number]>();
  heap.push(0, [p.position, init]);
  best.set(p.position * 64 + init, 0);
  while (heap.size) {
    const [cost, [a, mask]] = heap.pop()!;
    if ((best.get(a * 64 + mask) ?? Infinity) < cost) continue;
    const fees = popcount(mask & ~init) * fee;
    const prev = out.get(a);
    if (!prev || fees < prev.fee || (fees === prev.fee && cost < prev.cost)) out.set(a, { cost, fee: fees });
    for (const n of moveNeighbours(content, state, player, a)) {
      if (n.ferry) continue;
      const nc = cost + stepCostCtx(ctx, a, n.b);
      if (nc > left) continue;
      let nm = mask;
      if (n.owners.length && !n.owners.some((o) => mask & (1 << o))) nm = mask | (1 << n.owners[0]);
      if (popcount(nm & ~init) * fee > p.cash) continue;
      const key = n.b * 64 + nm;
      if ((best.get(key) ?? Infinity) <= nc) continue;
      best.set(key, nc);
      heap.push(nc, [n.b, nm]);
    }
  }
  return out;
}

/**
 * Cheapest path from -> to.
 *  - 'move': over usable track (any owner), capital clusters and built ferries
 *    (a ferry only as the final hop); fewest fees first, then fewest movement
 *    points. Ignores this turn's movement allowance (useful for planning).
 *  - 'build': over buildable lattice edges; own track/cluster edges cost 0,
 *    other edges cost their build price (ignores budget, cash, connectivity
 *    and capital-exit limits, which are checked when the build is applied).
 */
export function findPath(
  content: GameContent,
  state: GameState,
  player: number,
  from: MilepostId,
  to: MilepostId,
  mode: 'move' | 'build',
  opts: { newOnly?: boolean } = {},
): MilepostId[] | null {
  const map = content.map;
  if (!isValidMilepost(map, from) || !isValidMilepost(map, to) || !state.players[player]) return null;
  if (from === to) return [from];
  return mode === 'move'
    ? findMovePath(content, state, player, from, to)
    : findBuildPath(content, state, player, from, to, opts.newOnly === true);
}

function findMovePath(content: GameContent, state: GameState, player: number, from: MilepostId, to: MilepostId) {
  const ctx = makeCtx(content, state);
  const init = startMask(state, player);
  const W = 1_000_000;
  const best = new Map<number, number>();
  const prev = new Map<number, number>();
  const heap = new MinHeap<number>();
  const s0 = from * 64 + init;
  best.set(s0, 0);
  heap.push(0, s0);
  while (heap.size) {
    const [key, s] = heap.pop()!;
    if ((best.get(s) ?? Infinity) < key) continue;
    const a = Math.floor(s / 64);
    const mask = s % 64;
    if (a === to) {
      const path: MilepostId[] = [];
      let cur: number | undefined = s;
      while (cur !== undefined) {
        path.push(Math.floor(cur / 64));
        cur = prev.get(cur);
      }
      return path.reverse();
    }
    for (const n of moveNeighbours(content, state, player, a)) {
      if (n.ferry && n.b !== to) continue;
      let nm = mask;
      let k = key + (n.ferry ? 0 : stepCostCtx(ctx, a, n.b));
      if (n.owners.length && !n.owners.some((o) => mask & (1 << o))) {
        nm = mask | (1 << n.owners[0]);
        k += W;
      }
      const ns = n.b * 64 + nm;
      if ((best.get(ns) ?? Infinity) <= k) continue;
      best.set(ns, k);
      prev.set(ns, s);
      heap.push(k, ns);
    }
  }
  return null;
}

/**
 * Cheapest build route. Own track and capital-cluster edges cost 0, so between two points already
 * on the player's network the cheapest route is usually existing track. With `newOnly`, free edges
 * are skipped and the route consists only of new segments (used to close loops / build shortcuts).
 */
function findBuildPath(content: GameContent, state: GameState, player: number, from: MilepostId, to: MilepostId, newOnly: boolean) {
  const idx = getMapIndex(content.map);
  const touching = playersTouching(state, content);
  const W = 1000;
  const best = new Float64Array(idx.size).fill(Infinity);
  const prev = new Int32Array(idx.size).fill(-1);
  const heap = new MinHeap<MilepostId>();
  best[from] = 0;
  heap.push(0, from);
  while (heap.size) {
    const [key, a] = heap.pop()!;
    if (best[a] < key) continue;
    if (a === to) {
      const path: MilepostId[] = [];
      for (let cur = to; cur !== -1; cur = prev[cur]) path.push(cur);
      return path.reverse();
    }
    for (const b of idx.neighbours[a]) {
      const c = edgeBuildCost(content, state, player, a, b, touching);
      if (!c.ok) continue;
      if (newOnly && c.cost === 0) continue;
      const k = key + c.cost * W + 1;
      if (best[b] <= k) continue;
      best[b] = k;
      prev[b] = a;
      heap.push(k, b);
    }
  }
  return null;
}

/** Total build cost of the un-built segments along a path (null if any segment is illegal). */
export function pathBuildCost(content: GameContent, state: GameState, player: number, path: MilepostId[]): number | null {
  const touching = playersTouching(state, content);
  let total = 0;
  for (let i = 0; i + 1 < path.length; i++) {
    const c = edgeBuildCost(content, state, player, path[i], path[i + 1], touching);
    if (!c.ok) return null;
    total += c.cost;
  }
  return total;
}

