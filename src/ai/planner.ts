/**
 * Heuristic strategy for the AI: which demands to chase, in what order, and
 * which track to build.
 *
 * Plans are short sequences of pickup/delivery stops (up to 3 demands) drawn
 * from the demands in our own hand. Each is scored as
 *   (payout - build cost of missing track - fees) / estimated turns
 * using per-turn Dijkstra searches over a combined build+travel graph
 * (see graph.ts). The bot is stateless: the plan is recomputed from the game
 * state every time, and the sunk cost of loads already carried and track
 * already laid naturally keeps it committed to what it started.
 *
 * Only public information and our own hand are used.
 */
import { connectedCapitals, getContract, isCityStruck } from '../engine/index.ts';
import type { GameContent, GameState } from '../engine/index.ts';
import { bestState, pathTo, searchFrom, staticGraph, turnGraph } from './graph.ts';
import type { SearchParams, SearchResult, TurnGraph } from './graph.ts';

/** Tunable strategy constants. */
export const TUNE = {
  /** Fraction of build cost charged against a plan (track keeps its value). */
  buildCharge: 0.75,
  /** Extra search weight per milepost ridden on others' track. */
  oppW: 0.8,
  /** Fixed turn overhead added to every plan (favours bigger plans slightly). */
  turnOverhead: 0.5,
  /** How much building overlaps movement (1 = fully sequential). */
  buildTurnFactor: 0.6,
  /** Discard the hand when the best plan scores below this (ƒM per turn). */
  discardScore: 1.2,
  /** Cash to keep after the first / second train upgrade. */
  upgradeKeepFirst: 45,
  upgradeKeepSecond: 70,
  /** Cash kept back during the opening build (the second plan and capital links keep 5 more). */
  openingReserve: 10,
  /**
   * Opening plans must leave at least this much cash after their track is
   * built (else a bot can sink its whole stake into one long route and then be
   * unable to pay fees or build: a permanent discard loop).
   */
  openingFloor: 15,
  /** Spare track-use fees a plan must keep after each leg that rides others' track. */
  feeBuffer: 0,
  /** Upper bound on the cash kept back for a plan's track-use fees when building. */
  feeReserveCap: 4,
  /** Candidate counts. */
  topPairs: 9,
  topTriples: 6,
};

export interface DemandRef {
  cardId: number;
  index: 0 | 1 | 2;
  good: string;
  city: string;
  payout: number;
}

export interface Stop {
  kind: 'pickup' | 'deliver';
  city: string;
  good: string;
  demand: DemandRef;
}

export interface Plan {
  stops: Stop[];
  payout: number;
  build: number;
  steps: number;
  opp: number;
  turns: number;
  value: number;
  score: number;
}

interface Leg {
  w: number;
  build: number;
  steps: number;
  opp: number;
  st: number;
}

export interface PlanCtx {
  content: GameContent;
  state: GameState;
  me: number;
  tg: TurnGraph;
  params: SearchParams;
  speed: number;
  capacity: number;
  /** Search from where the train is (or could start). */
  here: SearchResult;
  hereSources: [number, number][];
  poi: Map<string, SearchResult>;
  legs: Map<string, Leg>;
  /** Cities currently struck. */
  struck: Set<string>;
  /** A plan is infeasible if our cash would dip below this before it pays (opening safety margin). */
  cashFloor: number;
}

export function searchParams(cash: number): SearchParams {
  const buildW = cash < 1 ? 100 : cash < 10 ? 3 : cash < 25 ? 1.6 : 1;
  return { buildW, oppW: TUNE.oppW };
}

/** Where the train is, or could start from (placement / opening build). */
export function hereSources(state: GameState, me: number, tg: TurnGraph): [number, number][] {
  const p = state.players[me];
  const sg = tg.sg;
  if (p.position !== null && state.phase === 'play') {
    const pos = p.position;
    return [[pos, tg.mine[pos] || sg.isCap[pos] ? 0 : 1]];
  }
  const out: [number, number][] = [];
  if (tg.ownEdges > 0 || p.ferries.length) {
    if (state.phase === 'play') {
      // Train placement: any city milepost on our network.
      for (const [, nodes] of sg.cityNodes) {
        if (nodes.some((m) => tg.mine[m])) for (const m of nodes) out.push([m, 0]);
      }
      if (out.length) return out;
    }
    for (let m = 0; m < sg.n; m++) if (tg.mine[m]) out.push([m, 0]);
    return out;
  }
  for (let m = 0; m < sg.n; m++) if (sg.isCap[m]) out.push([m, 0]);
  return out;
}

export function makeCtx(content: GameContent, state: GameState, me: number, tg?: TurnGraph): PlanCtx {
  const graph = tg ?? turnGraph(content, state, me);
  const p = state.players[me];
  const spec = content.rules.trains[p.train];
  const params = searchParams(p.cash);
  const sources = hereSources(state, me, graph);
  const struck = new Set<string>();
  if (state.activeEvents.length) {
    for (const c of content.map.cities) if (isCityStruck(content, state, c.id)) struck.add(c.id);
  }
  return {
    content,
    state,
    me,
    tg: graph,
    params,
    speed: spec.speed,
    capacity: spec.capacity,
    here: searchFrom(graph, sources, params),
    hereSources: sources,
    poi: new Map(),
    legs: new Map(),
    struck,
    cashFloor: 0,
  };
}

/** Re-target an existing context at a new train position (track unchanged). */
export function moveCtx(ctx: PlanCtx, state: GameState): PlanCtx {
  const sources = hereSources(state, ctx.me, ctx.tg);
  const p = state.players[ctx.me];
  const params = searchParams(p.cash);
  const sameParams = params.buildW === ctx.params.buildW;
  const struck = new Set<string>();
  if (state.activeEvents.length) {
    for (const c of ctx.content.map.cities) if (isCityStruck(ctx.content, state, c.id)) struck.add(c.id);
  }
  const spec = ctx.content.rules.trains[p.train];
  return {
    ...ctx,
    state,
    params,
    speed: spec.speed,
    capacity: spec.capacity,
    here: searchFrom(ctx.tg, sources, params),
    hereSources: sources,
    poi: sameParams ? ctx.poi : new Map(),
    legs: new Map(),
    struck,
  };
}

function poiOf(ctx: PlanCtx, city: string): SearchResult {
  let r = ctx.poi.get(city);
  if (!r) {
    const nodes = ctx.tg.sg.cityNodes.get(city) ?? [];
    r = searchFrom(
      ctx.tg,
      nodes.map((m) => [m, 0] as [number, number]),
      ctx.params,
    );
    ctx.poi.set(city, r);
  }
  return r;
}

/** Cost of travelling (and building) from `from` ('' = here) to city `to`. */
export function leg(ctx: PlanCtx, from: string, to: string): Leg {
  const key = `${from}>${to}`;
  let l = ctx.legs.get(key);
  if (l) return l;
  if (from === to) {
    l = { w: 0, build: 0, steps: 0, opp: 0, st: -1 };
  } else {
    const r = from === '' ? ctx.here : poiOf(ctx, from);
    const st = bestState(r, ctx.tg.sg.cityNodes.get(to) ?? []);
    l = st < 0 || !isFinite(r.w[st])
      ? { w: Infinity, build: Infinity, steps: Infinity, opp: 0, st: -1 }
      : { w: r.w[st], build: r.build[st], steps: r.steps[st], opp: r.opp[st], st };
  }
  ctx.legs.set(key, l);
  return l;
}

export function handDemands(content: GameContent, state: GameState, me: number): DemandRef[] {
  const out: DemandRef[] = [];
  for (const cardId of state.players[me].hand) {
    const card = getContract(content, cardId);
    if (!card) continue;
    card.demands.forEach((d, i) => {
      out.push({ cardId, index: i as 0 | 1 | 2, good: d.goodId, city: d.cityId, payout: d.payout });
    });
  }
  return out;
}

/** Supplier cities per good (static). */
const supplierCache = new WeakMap<GameContent, Map<string, string[]>>();
export function suppliersOf(content: GameContent, good: string): string[] {
  let m = supplierCache.get(content);
  if (!m) {
    m = new Map();
    for (const c of content.map.cities) {
      for (const g of c.supplies) {
        const l = m.get(g);
        if (l) l.push(c.id);
        else m.set(g, [c.id]);
      }
    }
    supplierCache.set(content, m);
  }
  return m.get(good) ?? [];
}

interface Item {
  demand: DemandRef;
  /** Supplier city, or null when delivering a load we already carry. */
  supplier: string | null;
  single: number;
}

function scoreOf(ctx: PlanCtx, payout: number, build: number, steps: number, opp: number, stops: Stop[]): Plan {
  const { speed } = ctx;
  const budget = ctx.content.rules.buildBudgetPerTurn;
  let turns = steps / speed + (TUNE.buildTurnFactor * build) / budget;
  for (const s of stops) if (ctx.struck.has(s.city)) turns += 0.5;
  const fees = opp > 0 ? ctx.content.rules.sharedTrackFee * Math.ceil(opp / speed) : 0;
  const value = payout - TUNE.buildCharge * build - fees;
  const score = value / (turns + TUNE.turnOverhead);
  return { stops, payout, build, steps, opp, turns, value, score };
}

/** Evaluate a fixed stop sequence from here. Infeasible (score -Infinity) if we cannot fund it. */
export function evalStops(ctx: PlanCtx, stops: Stop[]): Plan {
  let from = '';
  let b = 0;
  let s = 0;
  let o = 0;
  let payout = 0;
  let cash = ctx.state.players[ctx.me].cash;
  let feasible = true;
  const fee = ctx.content.rules.sharedTrackFee;
  for (const st of stops) {
    const l = leg(ctx, from, st.city);
    b += l.build;
    s += l.steps;
    o += l.opp;
    cash -= l.build + (l.opp > 0 ? fee * Math.ceil(l.opp / ctx.speed) : 0);
    if (cash < ctx.cashFloor) feasible = false;
    // Fee estimates are optimistic (several owners per turn): keep a spare fee after riding.
    if (l.opp > 0 && cash < fee * TUNE.feeBuffer) feasible = false;
    from = st.city;
    if (st.kind === 'deliver') {
      payout += st.demand.payout;
      cash += st.demand.payout;
    }
  }
  const plan = scoreOf(ctx, payout, b, s, o, stops);
  if (!feasible) plan.score = -Infinity;
  return plan;
}

/**
 * Candidate plans, best first. `exclude` removes demands (by card) from consideration.
 */
export function rankPlans(ctx: PlanCtx, excludeCards: Set<number> = new Set()): Plan[] {
  const { content, state, me } = ctx;
  const p = state.players[me];
  const demands = handDemands(content, state, me).filter((d) => !excludeCards.has(d.cardId));
  const carried = new Map<string, number>();
  for (const g of p.loads) carried.set(g, (carried.get(g) ?? 0) + 1);

  const items: Item[] = [];
  for (const d of demands) {
    if (carried.has(d.good)) {
      const stops: Stop[] = [{ kind: 'deliver', city: d.city, good: d.good, demand: d }];
      items.push({ demand: d, supplier: null, single: evalStops(ctx, stops).score });
    }
    if ((state.supply[d.good] ?? 0) <= 0) continue;
    if (p.loads.length >= ctx.capacity && !carried.has(d.good)) {
      // Full train: a pickup is only possible after a delivery; still consider it in combos.
    }
    for (const s of suppliersOf(content, d.good)) {
      if (s === d.city) continue;
      const stops: Stop[] = [
        { kind: 'pickup', city: s, good: d.good, demand: d },
        { kind: 'deliver', city: d.city, good: d.good, demand: d },
      ];
      const sc = p.loads.length >= ctx.capacity ? -Infinity : evalStops(ctx, stops).score;
      items.push({ demand: d, supplier: s, single: sc });
    }
  }
  const plans: Plan[] = [];
  const seen = new Set<string>();
  const add = (pl: Plan) => {
    if (!isFinite(pl.score)) return;
    const k = pl.stops.map((s) => `${s.kind[0]}${s.city}:${s.good}:${s.demand.cardId}`).join('|');
    if (seen.has(k)) return;
    seen.add(k);
    plans.push(pl);
  };

  // Singles.
  for (const it of items) {
    if (!isFinite(it.single)) continue;
    add(evalStops(ctx, itemStops(it)));
  }
  // Combos of 2 and 3 items: DFS over valid stop orders.
  const sorted = items.filter((i) => isFinite(i.single) || i.supplier !== null).sort((a, b) => b.single - a.single);
  const top2 = dedupeItems(sorted).slice(0, TUNE.topPairs);
  for (let i = 0; i < top2.length; i++) {
    for (let j = i + 1; j < top2.length; j++) {
      const combo = [top2[i], top2[j]];
      if (!compatible(combo, carried)) continue;
      orders(ctx, combo, p.loads.length, add);
    }
  }
  if (ctx.capacity >= 3 || p.loads.length >= 2) {
    const top3 = top2.slice(0, TUNE.topTriples);
    for (let i = 0; i < top3.length; i++) {
      for (let j = i + 1; j < top3.length; j++) {
        for (let k = j + 1; k < top3.length; k++) {
          const combo = [top3[i], top3[j], top3[k]];
          if (!compatible(combo, carried)) continue;
          orders(ctx, combo, p.loads.length, add);
        }
      }
    }
  }
  plans.sort((a, b) => b.score - a.score || a.stops.length - b.stops.length);
  return plans;
}

function itemStops(it: Item): Stop[] {
  const d = it.demand;
  const del: Stop = { kind: 'deliver', city: d.city, good: d.good, demand: d };
  return it.supplier === null ? [del] : [{ kind: 'pickup', city: it.supplier, good: d.good, demand: d }, del];
}

/** Keep at most two supplier variants per demand (best ones) for combos. */
function dedupeItems(sorted: Item[]): Item[] {
  const count = new Map<string, number>();
  const out: Item[] = [];
  for (const it of sorted) {
    const k = `${it.demand.cardId}:${it.demand.index}`;
    const c = count.get(k) ?? 0;
    if (c >= 2) continue;
    count.set(k, c + 1);
    out.push(it);
  }
  return out;
}

function compatible(combo: Item[], carried: Map<string, number>): boolean {
  const cards = new Set<number>();
  const need = new Map<string, number>();
  for (const it of combo) {
    if (cards.has(it.demand.cardId)) return false;
    cards.add(it.demand.cardId);
    if (it.supplier === null) need.set(it.demand.good, (need.get(it.demand.good) ?? 0) + 1);
  }
  for (const [g, n] of need) if ((carried.get(g) ?? 0) < n) return false;
  return true;
}

/** Enumerate every pickup-before-delivery order of the combo's stops within capacity. */
function orders(ctx: PlanCtx, combo: Item[], loads0: number, add: (p: Plan) => void): void {
  const n = combo.length;
  const picked = combo.map((it) => it.supplier === null);
  const done = new Array<boolean>(n).fill(false);
  const seq: Stop[] = [];
  const rec = (loads: number) => {
    if (seq.length && done.every((x) => x)) {
      add(evalStops(ctx, seq.slice()));
      return;
    }
    for (let i = 0; i < n; i++) {
      if (done[i]) continue;
      const it = combo[i];
      const d = it.demand;
      if (!picked[i]) {
        if (loads >= ctx.capacity) continue;
        picked[i] = true;
        seq.push({ kind: 'pickup', city: it.supplier!, good: d.good, demand: d });
        rec(loads + 1);
        seq.pop();
        picked[i] = false;
      } else {
        done[i] = true;
        seq.push({ kind: 'deliver', city: d.city, good: d.good, demand: d });
        rec(loads - 1);
        seq.pop();
        done[i] = false;
      }
    }
  };
  rec(loads0);
}

/** Full milepost route for a plan from here through all its stops. */
export function planRoute(ctx: PlanCtx, plan: Plan, maxStops = plan.stops.length): number[] {
  const route: number[] = [];
  let from = '';
  for (const st of plan.stops.slice(0, maxStops)) {
    if (st.city === from) continue;
    const l = leg(ctx, from, st.city);
    if (l.st < 0) break;
    const r = from === '' ? ctx.here : poiOf(ctx, from);
    const part = pathTo(r, l.st);
    appendPath(ctx, route, part);
    from = st.city;
  }
  return route;
}

/** Append a leg, bridging the gap inside a capital cluster if the leg starts at another cluster milepost. */
function appendPath(ctx: PlanCtx, route: number[], part: number[]): void {
  if (!part.length) return;
  if (!route.length) {
    route.push(...part);
    return;
  }
  const last = route[route.length - 1];
  const first = part[0];
  if (last !== first) {
    const sg = ctx.tg.sg;
    let adjacent = false;
    for (let k = 0; k < 6; k++) if (sg.nb[last * 6 + k] === first) adjacent = true;
    if (!adjacent) {
      // Both are in the same capital cluster: go via the centre.
      const capId = ctx.content.map.cities.find(
        (c) => c.kind === 'capital' && (sg.cityNodes.get(c.id) ?? []).includes(last),
      );
      if (capId) route.push(capId.milepost);
    }
    route.push(first);
  }
  for (let i = 1; i < part.length; i++) route.push(part[i]);
}

// ------------------------------------------------------------ Capitals

/**
 * Route that would connect our main network (the component holding the most
 * capitals) to the cheapest capital not yet in it, or null.
 */
export function capitalLinkRoute(
  content: GameContent,
  state: GameState,
  me: number,
  tg: TurnGraph,
): { route: number[]; cost: number; capital: string } | null {
  const sg = staticGraph(content);
  const connected = connectedCapitals(content, state, me);
  const capitals = content.map.cities.filter((c) => c.kind === 'capital');
  const sources: [number, number][] = [];
  const inMain = new Uint8Array(sg.n);
  if (connected.length) {
    const queue: number[] = [];
    for (const id of connected) {
      for (const m of sg.cityNodes.get(id) ?? []) {
        if (!inMain[m]) {
          inMain[m] = 1;
          queue.push(m);
        }
      }
    }
    for (let qi = 0; qi < queue.length; qi++) {
      const a = queue[qi];
      for (let k = 0; k < 6; k++) {
        const s = a * 6 + k;
        const b = sg.nb[s];
        if (b < 0 || inMain[b]) continue;
        if (tg.cost[s] === 0) {
          inMain[b] = 1;
          queue.push(b);
        }
      }
      for (const fi of sg.ferriesAt.get(a) ?? []) {
        if (tg.ferryStatus[fi] !== 'own') continue;
        const f = sg.ferries[fi];
        const b = f.a === a ? f.b : f.a;
        if (!inMain[b]) {
          inMain[b] = 1;
          queue.push(b);
        }
      }
    }
    for (let m = 0; m < sg.n; m++) if (inMain[m]) sources.push([m, 0]);
  } else {
    for (let m = 0; m < sg.n; m++) if (tg.mine[m]) sources.push([m, 0]);
  }
  if (!sources.length) return null;
  const r = searchFrom(tg, sources, { buildW: 1, oppW: 0, buildOnly: true });
  let best: { route: number[]; cost: number; capital: string } | null = null;
  for (const c of capitals) {
    if (connected.includes(c.id)) continue;
    const st = bestState(r, sg.cityNodes.get(c.id) ?? []);
    if (st < 0 || !isFinite(r.w[st])) continue;
    const cost = r.build[st];
    if (!best || cost < best.cost) best = { route: pathTo(r, st), cost, capital: c.id };
  }
  return best;
}
