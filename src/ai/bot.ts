/**
 * The AI player: produces the complete list of actions for one turn.
 *
 * Every action is validated by applying it to a working copy of the state as
 * we go, so the returned list always replays legally from the input state.
 * Uses only public information plus the bot's own hand.
 */
import {
  applyAction,
  buildBudgetLeft,
  cityAt,
  cityAtPlayer,
  connectedCapitals,
  deliverableDemands,
  legalUpgrades,
  movementLeft,
  moveEdgeUse,
  pickupableGoods,
  stepCost,
  trainPlacements,
  winCashOf,
} from '../engine/index.ts';
import type { Action, GameContent, GameState, MilepostId, TrainType } from '../engine/index.ts';
import { ferryIndex, OPP, NONE, searchFrom, bestState, pathTo, slotOf, turnGraph } from './graph.ts';
import type { TurnGraph } from './graph.ts';
import {
  TUNE,
  capitalLinkRoute,
  handDemands,
  leg,
  makeCtx,
  moveCtx,
  planRoute,
  rankPlans,
} from './planner.ts';
import type { DemandRef, Plan, PlanCtx } from './planner.ts';

/** Hard cap on actions per turn (safety net against loops). */
const MAX_ACTIONS = 80;

/**
 * Choose every action for `player`'s turn, ending with endTurn (or discardHand).
 * Returns [] if it is not this player's turn. Never throws.
 */
export function chooseTurn(content: GameContent, state: GameState, player: number): Action[] {
  if (!state.players[player] || state.phase === 'gameOver' || state.turn.player !== player) return [];
  let runner: TurnRunner | null = null;
  try {
    runner = new TurnRunner(content, state, player);
    return runner.run();
  } catch {
    // Keep whatever prefix was valid, then end the turn.
    const prefix = runner ? runner.actions.filter((a) => a.type !== 'endTurn' && a.type !== 'discardHand') : [];
    return safeEnd(content, state, player, prefix);
  }
}

/** Alias matching docs/ARCHITECTURE.md. */
export const chooseActions = chooseTurn;

function safeEnd(content: GameContent, state: GameState, player: number, prefix: Action[]): Action[] {
  let s = state;
  const out: Action[] = [];
  for (const a of prefix) {
    const r = applyAction(content, s, a);
    if (!r.ok) break;
    s = r.state;
    out.push(a);
  }
  out.push({ type: 'endTurn', player });
  return out;
}

class TurnRunner {
  content: GameContent;
  me: number;
  ws: GameState;
  actions: Action[] = [];
  ctx: PlanCtx | null = null;
  done = false;

  constructor(content: GameContent, state: GameState, me: number) {
    this.content = content;
    this.me = me;
    // The log is irrelevant to the rules; dropping it keeps the per-action clone cheap.
    this.ws = { ...state, log: [] };
  }

  act(a: Action): boolean {
    if (this.done || this.actions.length >= MAX_ACTIONS) return false;
    const r = applyAction(this.content, this.ws, a);
    if (!r.ok) return false;
    this.ws = r.state;
    this.actions.push(a);
    if (a.type === 'endTurn' || a.type === 'discardHand') this.done = true;
    return true;
  }

  get player() {
    return this.ws.players[this.me];
  }

  run(): Action[] {
    if (this.ws.phase === 'initialBuild') {
      this.openingBuild();
    } else {
      this.ctx = makeCtx(this.content, this.ws, this.me);
      if (!this.ws.turn.acted && this.shouldDiscard()) {
        this.act({ type: 'discardHand', player: this.me });
        if (this.done) return this.actions;
      }
      if (this.player.position === null) this.place();
      if (this.player.position !== null) this.moveLoop();
      this.buildPhase();
    }
    if (!this.done && !this.act({ type: 'endTurn', player: this.me })) {
      // Should never happen; fall back to the valid prefix + endTurn.
      return safeEnd(this.content, this.ws, this.me, []);
    }
    return this.actions;
  }

  // ---------------------------------------------------------- Planning helpers

  refresh(full: boolean): void {
    if (full || !this.ctx) this.ctx = makeCtx(this.content, this.ws, this.me);
    else this.ctx = moveCtx(this.ctx, this.ws);
  }

  bestPlan(): Plan | null {
    const plans = rankPlans(this.ctx!);
    return plans[0] ?? null;
  }

  shouldDiscard(): boolean {
    const best = this.bestPlan();
    if (best && best.score >= TUNE.discardScore) return false;
    // Hold on if we are carrying something deliverable at a profit.
    if (best && best.stops[0]?.kind === 'deliver' && best.value > 0 && best.turns < 6) return false;
    return true;
  }

  // ---------------------------------------------------------- Opening

  openingBuild(): void {
    this.ctx = makeCtx(this.content, this.ws, this.me);
    this.ctx.cashFloor = TUNE.openingFloor;
    let plans = rankPlans(this.ctx);
    if (!plans.length) {
      this.ctx.cashFloor = 0;
      plans = rankPlans(this.ctx);
    }
    const best = plans[0];
    const reserve = TUNE.openingReserve;
    if (best) this.buildRoute(planRoute(this.ctx, best), reserve);
    if (this.budget(reserve) > 0) {
      this.refresh(true);
      this.ctx!.cashFloor = TUNE.openingFloor;
      const cards = new Set(best ? best.stops.map((s) => s.demand.cardId) : []);
      const second = rankPlans(this.ctx, cards)[0];
      if (second) this.buildRoute(planRoute(this.ctx, second), reserve + 5);
    }
    if (this.budget(reserve + 5) > 0) this.linkCapitals(reserve + 5, 2);
  }

  budget(reserve: number): number {
    return Math.min(buildBudgetLeft(this.content, this.ws), this.player.cash - reserve);
  }

  // ---------------------------------------------------------- Train placement

  place(): void {
    const spots = trainPlacements(this.content, this.ws, this.me);
    if (!spots.length) return;
    const best = this.bestPlan();
    let at = spots[0];
    if (best) {
      const route = planRoute(this.ctx!, best, 1);
      if (route.length && spots.includes(route[0])) at = route[0];
    }
    if (this.act({ type: 'placeTrain', player: this.me, at })) this.refresh(false);
  }

  // ---------------------------------------------------------- Movement

  moveLoop(): void {
    for (let iter = 0; iter < 40 && !this.done; iter++) {
      const plan = this.bestPlan();
      const r = this.processCity(plan);
      if (r === 'delivered') {
        this.refresh(true);
        continue;
      }
      if (r === 'acted') {
        this.ctx = { ...this.ctx!, state: this.ws };
        continue;
      }
      if (movementLeft(this.ws) <= 0 || !plan) break;
      if (!this.moveAlong(plan)) break;
      this.refresh(false);
    }
  }

  /** Deliver / dump / pick up at the current city. One action per call. */
  processCity(plan: Plan | null): 'delivered' | 'acted' | 'none' {
    const { content, ws, me } = this;
    const city = cityAtPlayer(content, ws, me);
    if (!city) return 'none';
    const p = this.player;

    const dels = deliverableDemands(content, ws, me).sort((a, b) => b.demand.payout - a.demand.payout);
    for (const d of dels) {
      const ref: DemandRef = {
        cardId: d.cardId,
        index: d.demandIndex,
        good: d.demand.goodId,
        city: d.demand.cityId,
        payout: d.demand.payout,
      };
      if (!this.shouldDeliver(ref, plan)) continue;
      if (this.act({ type: 'deliver', player: me, cardId: d.cardId, demandIndex: d.demandIndex })) return 'delivered';
    }

    const demands = handDemands(content, ws, me);
    for (const g of p.loads) {
      if (!demands.some((d) => d.good === g)) {
        if (this.act({ type: 'dump', player: me, goodId: g })) return 'acted';
      }
    }

    const avail = pickupableGoods(content, ws, me);
    if (!avail.length) return 'none';
    const cap = content.rules.trains[p.train].capacity;
    if (plan) {
      for (const st of plan.stops) {
        if (st.kind === 'pickup' && st.city === city.id && avail.includes(st.good)) {
          if (this.act({ type: 'pickup', player: me, goodId: st.good })) return 'acted';
        }
      }
    }
    // Opportunistic pickup if there is spare room beyond what the plan needs.
    const plannedPickups = plan ? plan.stops.filter((s) => s.kind === 'pickup').length : 0;
    if (p.loads.length + plannedPickups < cap) {
      const g = this.opportunisticGood(city.id, avail, plan);
      if (g && this.act({ type: 'pickup', player: me, goodId: g })) return 'acted';
    }
    return 'none';
  }

  shouldDeliver(d: DemandRef, plan: Plan | null): boolean {
    if (!plan) return true;
    let carriedUses = 0;
    let bestPlannedForGood = 0;
    const pickedInPlan = new Set<string>();
    for (const st of plan.stops) {
      if (st.demand.cardId === d.cardId && st.demand.index === d.index) return true;
      if (st.kind === 'pickup') pickedInPlan.add(st.good);
      if (st.kind === 'deliver') {
        if (st.demand.cardId === d.cardId && st.demand.payout > d.payout) return false;
        if (st.good === d.good && !pickedInPlan.has(st.good)) {
          carriedUses++;
          bestPlannedForGood = Math.max(bestPlannedForGood, st.demand.payout);
        }
      }
    }
    const carried = this.player.loads.filter((g) => g === d.good).length;
    if (carried <= carriedUses && bestPlannedForGood > d.payout) return false;
    return true;
  }

  opportunisticGood(cityId: string, avail: string[], plan: Plan | null): string | null {
    const ctx = this.ctx!;
    const planCards = new Set(plan ? plan.stops.map((s) => s.demand.cardId) : []);
    const carried = new Set(this.player.loads);
    const threshold = Math.max(3, plan ? 0.6 * plan.score : 3);
    let best: string | null = null;
    let bestRate = threshold;
    for (const d of handDemands(this.content, this.ws, this.me)) {
      if (planCards.has(d.cardId) || !avail.includes(d.good) || d.city === cityId || carried.has(d.good)) continue;
      const l = leg(ctx, '', d.city);
      if (!isFinite(l.w)) continue;
      const value = d.payout - TUNE.buildCharge * l.build;
      const turns = l.steps / ctx.speed + (TUNE.buildTurnFactor * l.build) / this.content.rules.buildBudgetPerTurn;
      const rate = value / (turns + TUNE.turnOverhead);
      if (rate > bestRate) {
        bestRate = rate;
        best = d.good;
      }
    }
    return best;
  }

  /** Is `m` a city worth pausing at (something to deliver or pick up)? */
  isStopCity(m: MilepostId, plan: Plan, fromCity: string | null): boolean {
    const c = cityAt(this.content.map, m);
    if (!c || c.id === fromCity) return false;
    if (plan.stops.some((s) => s.city === c.id)) return true;
    const loads = this.player.loads;
    const demands = handDemands(this.content, this.ws, this.me);
    if (demands.some((d) => d.city === c.id && loads.includes(d.good))) return true;
    const cap = this.content.rules.trains[this.player.train].capacity;
    if (loads.length < cap && c.supplies.some((g) => demands.some((d) => d.good === g && (this.ws.supply[g] ?? 0) > 0))) {
      return true;
    }
    return false;
  }

  /** Move along the plan's route as far as track and movement allow. */
  moveAlong(plan: Plan): boolean {
    const { content, me } = this;
    const pos = this.player.position;
    if (pos === null) return false;
    const route = planRoute(this.ctx!, plan);
    if (route.length < 2 || route[0] !== pos) return false;
    const startCity = cityAt(content.map, pos)?.id ?? null;
    const left = movementLeft(this.ws);
    const path: MilepostId[] = [pos];
    let used = 0;
    for (let i = 0; i + 1 < route.length; i++) {
      const a = route[i];
      const b = route[i + 1];
      const use = moveEdgeUse(content, this.ws, me, a, b);
      if (!use.ok) break;
      if (use.ferryId) {
        path.push(b);
        break;
      }
      const c = stepCost(content, this.ws, a, b);
      if (used + c > left) break;
      used += c;
      path.push(b);
      if (i + 2 < route.length && this.isStopCity(b, plan, startCity)) break;
    }
    for (let len = path.length; len >= 2; len--) {
      if (this.act({ type: 'move', player: me, path: path.slice(0, len) })) return true;
    }
    return false;
  }

  // ---------------------------------------------------------- Building

  buildPhase(): void {
    if (this.done) return;
    this.refresh(true);
    const plan = this.bestPlan();
    const p = this.player;
    const rules = this.content.rules;
    const connected = connectedCapitals(this.content, this.ws, this.me).length;
    const needCaps = connected < rules.winCapitals;
    const winCash = winCashOf(this.content, this.ws);

    // Already winning at the end of this turn: spend nothing.
    if (!needCaps && p.cash >= winCash) return;

    const up = this.upgradeChoice(plan, needCaps);
    if (up && this.act({ type: 'upgrade', player: this.me, to: up })) return;

    const linksFirst = needCaps && p.cash >= winCash * 0.8;
    // Keep enough for the fees the plan will pay riding others' track (going
    // broke with a hand that needs fees is a dead end: only discards remain).
    const reserve =
      plan && plan.opp > 0
        ? Math.max(rules.sharedTrackFee, Math.min(TUNE.feeReserveCap, rules.sharedTrackFee * Math.ceil(plan.opp / this.ctx!.speed)))
        : 0;
    if (linksFirst) {
      this.linkCapitals(5, 6);
      const linked = connectedCapitals(this.content, this.ws, this.me).length >= rules.winCapitals;
      if (linked && this.player.cash >= winCash) return;
    }
    if (plan && this.budget(reserve) > 0) {
      this.buildRoute(planRoute(this.ctx!, plan), reserve);
    }
    if (needCaps && this.budget(0) > 0) {
      const cash = this.player.cash;
      if (cash >= winCash * 0.5) this.linkCapitals(5, 6);
      else if (cash >= 70) this.linkCapitals(50, 3);
    }
  }

  upgradeChoice(plan: Plan | null, needCaps: boolean): TrainType | null {
    const legal = legalUpgrades(this.content, this.ws, this.me);
    if (!legal.length) return null;
    const p = this.player;
    const rules = this.content.rules;
    const winCash = winCashOf(this.content, this.ws);
    // Don't drop below the win threshold when everything else is ready.
    if (!needCaps && p.cash >= winCash * 0.7) return null;
    if (plan && plan.build > 4) return null;
    const pick = (legal.includes('fast') ? 'fast' : legal.includes('express') ? 'express' : legal[0]) as TrainType;
    // Cash we want left after paying for the upgrade.
    const keep = p.train === 'freight' ? TUNE.upgradeKeepFirst : TUNE.upgradeKeepSecond;
    if (p.cash - rules.upgradeCost < keep) return null;
    if (needCaps && p.cash >= winCash * 0.5 && pick !== 'fast') return null;
    return pick;
  }

  /** Build towards capitals not yet on our main network, cheapest first. */
  linkCapitals(reserve: number, maxLinks: number): void {
    for (let i = 0; i < maxLinks && this.budget(reserve) > 0; i++) {
      const tg = turnGraph(this.content, this.ws, this.me);
      const link = capitalLinkRoute(this.content, this.ws, this.me, tg);
      if (!link) return;
      if (!this.buildRoute(link.route, reserve)) return;
    }
  }

  /**
   * Build the unbuilt parts of `route` (nearest first) within the budget.
   * Returns true if anything was built.
   */
  buildRoute(route: number[], reserve: number): boolean {
    let any = false;
    let from = 0;
    const blockedStarts: number[] = [];
    for (let guard = 0; guard < 16 && this.budget(reserve) > 0; guard++) {
      const tg = turnGraph(this.content, this.ws, this.me);
      const run = nextRun(tg, route, from);
      if (!run) break;
      if (run.kind === 'ferry') {
        const fid = this.content.map.ferries[run.ferry].id;
        if (this.act({ type: 'buildFerry', player: this.me, ferryId: fid })) any = true;
        from = run.end;
        continue;
      }
      const nodes = route.slice(run.start, run.end + 1);
      const r = this.buildRun(tg, nodes, reserve);
      if (r === 'built') {
        any = true;
        continue; // rescan: the remainder of the run may now be extendable
      }
      if (r === 'nostart') blockedStarts.push(nodes[0]);
      from = run.end;
    }
    // A run we could not start: connect its start to our network first.
    if (blockedStarts.length && this.budget(reserve) > 0) {
      const tg = turnGraph(this.content, this.ws, this.me);
      const conn = connectorRoute(tg, blockedStarts[0]);
      if (conn && conn.length >= 2) {
        // Avoid recursion depth issues: connector routes never need connectors.
        for (let guard = 0; guard < 8 && this.budget(reserve) > 0; guard++) {
          const t2 = turnGraph(this.content, this.ws, this.me);
          const run = nextRun(t2, conn, 0);
          if (!run || run.kind === 'ferry') break;
          if (this.buildRun(t2, conn.slice(run.start, run.end + 1), reserve) !== 'built') break;
          any = true;
        }
      }
    }
    return any;
  }

  /** Try to build (a prefix of) one run of unbuilt edges, from whichever end is legal. */
  buildRun(tg: TurnGraph, nodes: number[], reserve: number): 'built' | 'nostart' | 'nobudget' {
    const sg = tg.sg;
    const isStart = (m: number) => tg.mine[m] === 1 || sg.isCap[m] === 1;
    const fwdOk = isStart(nodes[0]);
    const bwdOk = isStart(nodes[nodes.length - 1]);
    if (!fwdOk && !bwdOk) return 'nostart';
    const costOf = (seq: number[]) => {
      const out: number[] = [];
      for (let i = 0; i + 1 < seq.length; i++) {
        const s = slotOf(sg, seq[i], seq[i + 1]);
        out.push(s < 0 ? Infinity : tg.cost[s]);
      }
      return out;
    };
    const fwd = nodes;
    const bwd = [...nodes].reverse();
    const cf = costOf(fwd);
    const cb = costOf(bwd);
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
    const dirs: [number[], number[]][] = [];
    if (fwdOk && bwdOk) {
      if (sum(cb) < sum(cf)) dirs.push([bwd, cb], [fwd, cf]);
      else dirs.push([fwd, cf], [bwd, cb]);
    } else if (fwdOk) dirs.push([fwd, cf]);
    else dirs.push([bwd, cb]);
    const budget = this.budget(reserve);
    const maxExits = this.content.rules.maxCapitalExitsPerTurn;
    const capAt = (m: number) => (sg.isCap[m] ? (cityAt(this.content.map, m)?.id ?? null) : null);
    for (const [seq, costs] of dirs) {
      const exits: Record<string, number> = { ...this.ws.turn.capitalExits };
      let spent = 0;
      let take = 0;
      for (let i = 0; i < costs.length; i++) {
        const c = costs[i];
        if (!(c > 0) || spent + c > budget) break;
        const ca = capAt(seq[i]);
        const cb2 = capAt(seq[i + 1]);
        const caps = ca !== cb2 ? [ca, cb2].filter((x): x is string => x !== null) : [];
        if (caps.some((x) => (exits[x] ?? 0) >= maxExits)) break;
        for (const x of caps) exits[x] = (exits[x] ?? 0) + 1;
        spent += c;
        take++;
      }
      for (let len = take; len >= 1; len--) {
        if (this.act({ type: 'build', player: this.me, path: seq.slice(0, len + 1) })) return 'built';
      }
    }
    return 'nobudget';
  }
}

type Run = { kind: 'track'; start: number; end: number } | { kind: 'ferry'; ferry: number; start: number; end: number };

/** Next maximal run of buildable unbuilt edges on `route` at or after index `from`. */
function nextRun(tg: TurnGraph, route: number[], from: number): Run | null {
  const sg = tg.sg;
  let i = from;
  while (i + 1 < route.length) {
    const a = route[i];
    const b = route[i + 1];
    const s = slotOf(sg, a, b);
    if (s < 0) {
      const fi = ferryIndex(sg, a, b);
      if (fi >= 0 && tg.ferryStatus[fi] === 'buildable' && (!tg.ferryRide[fi] || mustBuildAcross(tg, route, i + 1))) {
        return { kind: 'ferry', ferry: fi, start: i, end: i + 1 };
      }
      i++;
      continue;
    }
    const c = tg.cost[s];
    if (c === 0 || c === OPP || c === NONE) {
      i++;
      continue;
    }
    let j = i + 1;
    while (j + 1 < route.length) {
      const s2 = slotOf(sg, route[j], route[j + 1]);
      if (s2 < 0) break;
      const c2 = tg.cost[s2];
      if (c2 === 0 || c2 === OPP || c2 === NONE) break;
      j++;
    }
    return { kind: 'track', start: i, end: j };
  }
  return null;
}

/**
 * Would a route that crosses a ferry (that we could also ride) need to build
 * new track starting at the far port `route[j]`? Riding lands on a port that is
 * not on our network, from which new track cannot start; owning the ferry fixes that.
 */
function mustBuildAcross(tg: TurnGraph, route: number[], j: number): boolean {
  const sg = tg.sg;
  const b = route[j];
  if (tg.mine[b] || sg.isCap[b] || j + 1 >= route.length) return false;
  const s = slotOf(sg, b, route[j + 1]);
  if (s < 0) {
    const fi = ferryIndex(sg, b, route[j + 1]);
    return fi >= 0 && tg.ferryStatus[fi] === 'buildable' && !tg.ferryRide[fi];
  }
  const c = tg.cost[s];
  return c > 0;
}

/** Cheapest own-track route from our network (or any capital) to `target`. */
function connectorRoute(tg: TurnGraph, target: number): number[] | null {
  const sources: [number, number][] = [];
  for (let m = 0; m < tg.sg.n; m++) if (tg.mine[m] || tg.sg.isCap[m]) sources.push([m, 0]);
  if (!sources.length) return null;
  const r = searchFrom(tg, sources, { buildW: 1, oppW: 0, buildOnly: true });
  const st = bestState(r, [target]);
  if (st < 0 || !isFinite(r.w[st])) return null;
  return pathTo(r, st);
}
