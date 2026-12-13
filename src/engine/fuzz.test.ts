import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { C } from './__fixtures__/helpers.ts';
import { threePlayers, twoPlayers } from './__fixtures__/tiny.ts';
import {
  applyAction,
  canDiscardHand,
  checkBuildPath,
  cityAt,
  createGame,
  deliverableDemands,
  findPath,
  getMapIndex,
  isClusterEdge,
  latticeDistance,
  legalUpgrades,
  networkNodes,
  parseEdgeKey,
  areAdjacent,
  pickupableGoods,
  reachable,
  trainPlacements,
  trainSpec,
} from './index.ts';
import { nextRandom, randomInt } from './rng.ts';
import type { Action, GameState } from './types.ts';

const TOTAL_CARDS = C.contracts.length + C.events.length;

function pick<T>(rng: { rng: number }, arr: T[]): T {
  return arr[randomInt(rng, arr.length)];
}

function buildCandidate(s: GameState, p: number, rng: { rng: number }): Action | null {
  const idx = getMapIndex(C.map);
  const nodes = [...networkNodes(C, s, p)];
  const capitals = C.map.cities.filter((c) => c.kind === 'capital').flatMap((c) => idx.cityMileposts.get(c.id)!);
  const start = nodes.length && nextRandom(rng) < 0.8 ? pick(rng, nodes) : pick(rng, capitals);
  const land = [];
  for (let m = 0; m < idx.size; m++) {
    if (idx.terrain[m] !== 'none' && latticeDistance(C.map, start, m) <= 5) land.push(m);
  }
  const target = pick(rng, land);
  const path = findPath(C, s, p, start, target, 'build');
  if (!path || path.length < 2) return null;
  for (let len = path.length; len >= 2; len--) {
    const sub = path.slice(0, len);
    if (checkBuildPath(C, s, p, sub).ok) return { type: 'build', player: p, path: sub };
  }
  return null;
}

function candidates(s: GameState, rng: { rng: number }): [number, Action][] {
  const p = s.turn.player;
  const pl = s.players[p];
  const out: [number, Action][] = [[6, { type: 'endTurn', player: p }]];
  if (s.phase === 'play') {
    if (pl.position === null) {
      const spots = trainPlacements(C, s, p);
      if (spots.length) out.push([30, { type: 'placeTrain', player: p, at: pick(rng, spots) }]);
    } else {
      for (const d of deliverableDemands(C, s, p)) {
        out.push([60, { type: 'deliver', player: p, cardId: d.cardId, demandIndex: d.demandIndex }]);
      }
      for (const g of pickupableGoods(C, s, p)) out.push([20, { type: 'pickup', player: p, goodId: g }]);
      if (cityAt(C.map, pl.position) && pl.loads.length) {
        out.push([2, { type: 'dump', player: p, goodId: pick(rng, pl.loads) }]);
      }
      const reach = [...reachable(C, s, p).keys()].filter((m) => m !== pl.position);
      if (reach.length) {
        const path = findPath(C, s, p, pl.position, pick(rng, reach), 'move');
        if (path) out.push([20, { type: 'move', player: p, path }]);
      }
      // Try a ferry hop occasionally.
      const f = getMapIndex(C.map).ferriesAt.get(pl.position)?.[0];
      if (f) out.push([5, { type: 'move', player: p, path: [pl.position, f.ends[0] === pl.position ? f.ends[1] : f.ends[0]] }]);
    }
    if (canDiscardHand(s, p)) out.push([1, { type: 'discardHand', player: p }]);
  }
  const b = buildCandidate(s, p, rng);
  if (b) out.push([12, b]);
  out.push([2, { type: 'buildFerry', player: p, ferryId: 'sound' }]);
  const ups = legalUpgrades(C, s, p);
  if (ups.length) out.push([1, { type: 'upgrade', player: p, to: pick(rng, ups) }]);
  return out;
}

function checkInvariants(s: GameState): void {
  const rules = C.rules;
  for (const p of s.players) {
    assert.ok(p.cash >= 0, `cash of ${p.name} is ${p.cash}`);
    assert.equal(p.hand.length, rules.handSize, 'hand size');
    assert.ok(p.loads.length <= trainSpec(C, p).capacity, 'capacity');
  }
  for (const g of C.goods) {
    const carried = s.players.reduce((n, p) => n + p.loads.filter((x) => x === g.id).length, 0);
    assert.equal(s.supply[g.id] + carried, g.supply, `supply of ${g.id}`);
    assert.ok(s.supply[g.id] >= 0);
  }
  const all = [...s.deck, ...s.discard, ...s.players.flatMap((p) => p.hand)];
  assert.equal(all.length, TOTAL_CARDS, 'cards conserved');
  assert.equal(new Set(all).size, TOTAL_CARDS, 'no duplicate cards');
  for (const [k, owner] of Object.entries(s.track)) {
    const [a, b] = parseEdgeKey(k);
    assert.ok(a < b && areAdjacent(C.map, a, b), `bad edge ${k}`);
    assert.ok(!isClusterEdge(C.map, a, b), 'cluster edges are never owned');
    assert.ok(s.players[owner], 'owner exists');
  }
  assert.ok(s.turn.spent <= rules.buildBudgetPerTurn);
  assert.ok(s.turn.moved <= s.turn.speed);
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s, 'plain JSON');
}

function play(seed: number, players = threePlayers, steps = 400): { state: GameState; applied: number; kinds: Set<string> } {
  const rng = { rng: seed * 7919 + 13 };
  let s = createGame(C, { seed, players });
  let applied = 0;
  const kinds = new Set<string>();
  for (let i = 0; i < steps && s.phase !== 'gameOver'; i++) {
    const cands = candidates(s, rng);
    const total = cands.reduce((n, [w]) => n + w, 0);
    let r = nextRandom(rng) * total;
    let action = cands[0][1];
    for (const [w, a] of cands) {
      r -= w;
      if (r < 0) {
        action = a;
        break;
      }
    }
    const res = applyAction(C, s, action);
    if (res.ok) {
      s = res.state;
      applied++;
      kinds.add(action.type);
      checkInvariants(s);
    } else {
      assert.equal(typeof res.error, 'string');
      assert.ok(res.error.length > 0);
    }
  }
  return { state: s, applied, kinds };
}

describe('random legal play (fuzz)', () => {
  for (const seed of [1, 2, 3, 4]) {
    it(`seed ${seed}: invariants hold`, () => {
      const { applied, kinds, state } = play(seed, seed % 2 ? threePlayers : twoPlayers);
      assert.ok(applied > 150, `applied ${applied}`);
      for (const k of ['build', 'endTurn', 'placeTrain', 'move']) assert.ok(kinds.has(k), `never did ${k}`);
      assert.ok(state.log.length > 0);
    });
  }

  it('fuzz games are reproducible', () => {
    assert.deepEqual(play(9, threePlayers, 250).state, play(9, threePlayers, 250).state);
  });

  it('over many seeds, deliveries and events happen', () => {
    const kinds = new Set<string>();
    let events = 0;
    for (let seed = 10; seed < 16; seed++) {
      const r = play(seed, twoPlayers, 500);
      r.kinds.forEach((k) => kinds.add(k));
      events += r.state.log.filter((l) => l.text.startsWith('Event:')).length;
    }
    assert.ok(kinds.has('pickup'), 'pickup');
    assert.ok(kinds.has('deliver'), 'deliver');
    assert.ok(events > 0, 'events drawn');
  });
});
