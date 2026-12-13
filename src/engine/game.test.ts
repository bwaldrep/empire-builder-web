import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { C, act, fail, giveTrack, newGame, playGame, stackDeck } from './__fixtures__/helpers.ts';
import { id, threePlayers, tinyMap, twoPlayers } from './__fixtures__/tiny.ts';
import {
  applyAction,
  canDiscardHand,
  createGame,
  currentPlayer,
  deliverableDemands,
  edgeKey,
  pickupableGoods,
  seatOrder,
  trainSpec,
} from './index.ts';
import type { Action, GameContent, GameState } from './types.ts';

describe('opening build', () => {
  it('two build-only rounds, second in reverse order, then play in seat order', () => {
    let s = newGame(threePlayers, 42);
    const seats = seatOrder(s);
    assert.deepEqual([...seats].sort(), [0, 1, 2]);
    assert.deepEqual(s.initialOrder, [...seats, ...[...seats].reverse()]);
    assert.equal(s.phase, 'initialBuild');
    const seen: number[] = [];
    for (let i = 0; i < 6; i++) {
      seen.push(s.turn.player);
      assert.equal(s.turn.speed, 0);
      s = act(s, { type: 'endTurn', player: s.turn.player });
    }
    assert.deepEqual(seen, s.initialOrder);
    assert.equal(s.phase, 'play');
    assert.equal(s.turn.player, seats[0]);
    assert.equal(s.turn.speed, 9);
    s = act(s, { type: 'endTurn', player: seats[0] });
    assert.equal(s.turn.player, seats[1]);
  });

  it('first track must start at a capital; no movement or discard', () => {
    const s = newGame(twoPlayers, 5);
    const p = s.turn.player;
    assert.match(fail(s, { type: 'build', player: p, path: [id(5, 4), id(5, 5)] }), /capital/);
    assert.match(fail(s, { type: 'discardHand', player: p }), /opening/);
    const t = act(s, { type: 'build', player: p, path: [id(2, 3), id(2, 4)] });
    assert.equal(t.players[p].cash, 49);
    assert.match(fail(s, { type: 'endTurn', player: 1 - p }), /not this player/);
  });
});

describe('loads and deliveries', () => {
  function atBrack(): GameState {
    const s = playGame();
    s.players[0].position = id(5, 10);
    s.players[0].loads = ['coal'];
    s.supply.coal--;
    s.discard.push(...s.players[0].hand);
    s.players[0].hand = [];
    const hand = [1, 2, 3]; // only card 1 has a Brack/coal demand
    stackDeck(s, hand);
    s.deck = s.deck.filter((c) => !hand.includes(c));
    s.players[0].hand = hand;
    return s;
  }

  it('delivers, pays, returns the good and refills the hand', () => {
    const s = atBrack();
    assert.equal(s.players[0].hand.length, 3);
    const dd = deliverableDemands(C, s, 0);
    assert.deepEqual(dd, [{ cardId: 1, demandIndex: 0, demand: { cityId: 'brack', goodId: 'coal', payout: 12 } }]);
    const t = act(s, { type: 'deliver', player: 0, cardId: 1, demandIndex: 0 });
    assert.equal(t.players[0].cash, 62);
    assert.deepEqual(t.players[0].loads, []);
    assert.equal(t.supply.coal, 3);
    assert.ok(!t.players[0].hand.includes(1));
    assert.equal(t.players[0].hand.length, 3);
    assert.ok(t.discard.includes(1));
  });

  it('refuses bad deliveries', () => {
    const s = atBrack();
    assert.match(fail(s, { type: 'deliver', player: 0, cardId: 1, demandIndex: 1 }), /different city/);
    assert.match(fail(s, { type: 'deliver', player: 0, cardId: 999, demandIndex: 0 }), /not in your hand/);
    const empty = structuredClone(s);
    empty.players[0].loads = [];
    assert.match(fail(empty, { type: 'deliver', player: 0, cardId: 1, demandIndex: 0 }), /not carrying/);
    const struck = structuredClone(s);
    struck.activeEvents.push({ cardId: 101, expiresAtTurnOf: 1 });
    assert.match(fail(struck, { type: 'deliver', player: 0, cardId: 1, demandIndex: 0 }), /strike/);
    assert.deepEqual(deliverableDemands(C, struck, 0), []);
    const off = structuredClone(s);
    off.players[0].position = id(4, 4);
    assert.match(fail(off, { type: 'deliver', player: 0, cardId: 1, demandIndex: 0 }), /not in a city/);
  });

  it('pickup rules: supply, capacity, what the city supplies', () => {
    let s = playGame();
    s.players[0].position = id(1, 1); // Alba cluster
    assert.deepEqual(pickupableGoods(C, s, 0), ['coal']);
    assert.match(fail(s, { type: 'pickup', player: 0, goodId: 'iron' }), /does not supply/);
    s = act(s, { type: 'pickup', player: 0, goodId: 'coal' });
    s = act(s, { type: 'pickup', player: 0, goodId: 'coal' });
    assert.equal(s.supply.coal, 1);
    assert.match(fail(s, { type: 'pickup', player: 0, goodId: 'coal' }), /full/);
    s = act(s, { type: 'dump', player: 0, goodId: 'coal' });
    assert.equal(s.supply.coal, 2);
    s.supply.coal = 0;
    assert.match(fail(s, { type: 'pickup', player: 0, goodId: 'coal' }), /No coal left/);
    assert.match(fail(s, { type: 'dump', player: 0, goodId: 'wine' }), /not carrying/);
    s.players[0].train = 'heavy';
    s.supply.coal = 2;
    s = act(s, { type: 'pickup', player: 0, goodId: 'coal' });
    s = act(s, { type: 'pickup', player: 0, goodId: 'coal' });
    assert.equal(s.players[0].loads.length, trainSpec(C, 'heavy').capacity);
  });

  it('can load and unload while moving through cities', () => {
    let s = playGame();
    giveTrack(s, 0, [id(2, 3), id(3, 3), id(4, 3), id(4, 4), id(5, 4), id(5, 5)]);
    s.players[0].position = id(2, 2);
    s = act(s, { type: 'pickup', player: 0, goodId: 'coal' });
    s = act(s, { type: 'move', player: 0, path: [id(2, 2), id(2, 3), id(3, 3), id(4, 3), id(4, 4), id(5, 4), id(5, 5)] });
    s = act(s, { type: 'pickup', player: 0, goodId: 'wine' });
    s = act(s, { type: 'move', player: 0, path: [id(5, 5), id(5, 4)] });
    assert.deepEqual(s.players[0].loads, ['coal', 'wine']);
    assert.equal(s.turn.moved, 7);
  });
});

describe('discard hand', () => {
  it('replaces the hand and ends the turn, only as the whole turn', () => {
    const s = playGame();
    const before = [...s.players[0].hand];
    assert.equal(canDiscardHand(s, 0), true);
    const t = act(s, { type: 'discardHand', player: 0 });
    assert.equal(t.turn.player, 1);
    assert.equal(t.players[0].hand.length, 3);
    for (const c of before) assert.ok(t.discard.includes(c));
    s.players[0].position = id(2, 2);
    const moved = act(s, { type: 'pickup', player: 0, goodId: 'coal' });
    assert.equal(canDiscardHand(moved, 0), false);
    assert.match(fail(moved, { type: 'discardHand', player: 0 }), /instead/);
  });
});

describe('ferry ports at villages count towards the city limit', () => {
  const map = { ...tinyMap, ferries: [{ id: 'v', name: 'Village Ferry', ends: [id(6, 1), id(9, 1)] as [number, number], cost: 6 }] };
  const C3: GameContent = { ...C, map };
  it('blocks a third player from the ferry, and from land track once the ferry counts', () => {
    const s = playGame(threePlayers);
    giveTrack(s, 1, [id(9, 0), id(9, 1)]);
    giveTrack(s, 2, [id(8, 1), id(9, 1)]);
    giveTrack(s, 0, [id(6, 2), id(6, 1)]);
    const r = applyAction(C3, s, { type: 'buildFerry', player: 0, ferryId: 'v' });
    assert.ok(!r.ok && /Skerry/.test(r.error));
    const s2 = playGame(threePlayers);
    giveTrack(s2, 1, [id(9, 0), id(9, 1)]);
    s2.players[2].ferries = ['v'];
    giveTrack(s2, 0, [id(8, 0), id(8, 1)]);
    const r2 = applyAction(C3, s2, { type: 'build', player: 0, path: [id(8, 1), id(9, 1)] });
    assert.ok(!r2.ok && /Skerry/.test(r2.error));
  });
});

describe('winning', () => {
  function rich(): GameState {
    const s = playGame();
    s.players[0].cash = 250;
    giveTrack(s, 0, [id(2, 3), id(2, 4), id(3, 4), id(4, 5), id(4, 6), id(4, 7), id(4, 8), id(4, 9)]);
    return s;
  }
  it('wins at end of turn with cash and connected capitals', () => {
    const s = act(rich(), { type: 'endTurn', player: 0 });
    assert.equal(s.phase, 'gameOver');
    assert.equal(s.winner, 0);
    assert.match(fail(s, { type: 'endTurn', player: 0 }), /over/);
  });
  it('no win without enough cash or links', () => {
    const poor = rich();
    poor.players[0].cash = 249;
    assert.equal(act(poor, { type: 'endTurn', player: 0 }).phase, 'play');
    const cut = rich();
    delete cut.track[edgeKey(id(4, 7), id(4, 8))];
    assert.equal(act(cut, { type: 'endTurn', player: 0 }).phase, 'play');
  });
});

describe('reducer hygiene', () => {
  it('never mutates its input and never throws', () => {
    const s = playGame();
    const snap = JSON.stringify(s);
    applyAction(C, s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] });
    applyAction(C, s, { type: 'move', player: 0, path: [id(2, 2), id(2, 3)] });
    applyAction(C, s, { type: 'bogus' } as unknown as Action);
    applyAction(C, s, null as unknown as Action);
    applyAction(C, s, { type: 'build', player: 0, path: null } as unknown as Action);
    applyAction(C, s, { type: 'build', player: 9, path: [] });
    assert.equal(JSON.stringify(s), snap);
    assert.equal(currentPlayer(s).id, 0);
  });

  it('state is plain JSON', () => {
    const s = playGame();
    assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
  });
});

describe('determinism', () => {
  const script = (seed: number): GameState => {
    let s = createGame(C, { seed, players: threePlayers });
    for (let i = 0; i < 6; i++) {
      const p = s.turn.player;
      const r = applyAction(C, s, { type: 'build', player: p, path: [id(2, 3 - (i % 2)), id(3, 3 - (i % 2))] });
      if (r.ok) s = r.state;
      s = act(s, { type: 'endTurn', player: p });
    }
    for (let i = 0; i < 6; i++) s = act(s, { type: 'discardHand', player: s.turn.player });
    return s;
  };
  it('same seed + actions => identical state', () => {
    assert.deepEqual(script(123), script(123));
  });
  it('different seeds shuffle differently', () => {
    const a = createGame(C, { seed: 1, players: threePlayers });
    const b = createGame(C, { seed: 2, players: threePlayers });
    assert.notDeepEqual(a.deck, b.deck);
  });
});
