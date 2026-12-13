import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { C, act, fail, freeContracts, giveTrack, newGame, playGame, stackDeck } from './__fixtures__/helpers.ts';
import { id, threePlayers } from './__fixtures__/tiny.ts';
import { drawToHand, resolveEvent } from './cards.ts';
import { buildCost, edgeKey, getEvent, isCityStruck, taxFor } from './index.ts';
import type { EventCard, GameState } from './types.ts';

const ALL_CARDS = C.contracts.length + C.events.length;

function cardCount(s: GameState): number {
  return s.deck.length + s.discard.length + s.players.reduce((n, p) => n + p.hand.length, 0);
}

/** Make player 0 draw `eventId` (then a contract) by delivering nothing: direct draw. */
function drawEvent(s: GameState, eventId: number, drawer = 0): GameState {
  const t = structuredClone(s);
  const p = t.players[drawer];
  const extra = p.hand.pop()!;
  t.discard.push(extra);
  stackDeck(t, [eventId, freeContracts(t)[0]]);
  drawToHand(C, t, drawer);
  assert.equal(p.hand.length, 3);
  return t;
}

describe('deck', () => {
  it('deals contracts only and conserves cards', () => {
    const s = newGame(threePlayers, 7);
    for (const p of s.players) {
      assert.equal(p.hand.length, 3);
      for (const c of p.hand) assert.ok(c < 100, 'only contracts in hand');
    }
    assert.equal(cardCount(s), ALL_CARDS);
    assert.equal(s.activeEvents.length, 0, 'no events resolve during the deal');
  });

  it('reshuffles the discard pile when the deck runs out', () => {
    const s = playGame();
    s.discard.push(...s.deck);
    s.deck = [];
    s.discard.push(s.players[0].hand.pop()!);
    drawToHand(C, s, 0);
    assert.equal(s.players[0].hand.length, 3);
    assert.ok(s.log.some((l) => /reshuffled/.test(l.text)));
    assert.equal(cardCount(s), ALL_CARDS);
  });

  it('stops drawing if only events are left', () => {
    const s = playGame();
    const events = C.events.map((e) => e.id);
    s.deck = [];
    s.discard = [...events];
    s.players[0].hand = [];
    drawToHand(C, s, 0, false);
    assert.equal(s.players[0].hand.length, 0);
  });
});

describe('events', () => {
  it('general strike blocks pickup and delivery until the drawer’s next turn', () => {
    let s = drawEvent(playGame(), 101);
    assert.deepEqual(s.activeEvents, [{ cardId: 101, expiresAtTurnOf: 0 }]);
    s.players[0].position = id(2, 2);
    assert.match(fail(s, { type: 'pickup', player: 0, goodId: 'coal' }), /strike/);
    s = act(s, { type: 'endTurn', player: 0 });
    assert.equal(s.activeEvents.length, 1, 'still active during the opponent turn');
    s = act(s, { type: 'endTurn', player: 1 });
    assert.equal(s.activeEvents.length, 0);
    s = act(s, { type: 'pickup', player: 0, goodId: 'coal' });
    assert.deepEqual(s.players[0].loads, ['coal']);
  });

  it('coastal / inland / regional strikes', () => {
    const coastal = drawEvent(playGame(), 102);
    assert.equal(isCityStruck(C, coastal, 'alba'), true);
    assert.equal(isCityStruck(C, coastal, 'skerry'), true);
    assert.equal(isCityStruck(C, coastal, 'tor'), false);
    assert.equal(isCityStruck(C, coastal, 'brack'), false);
    const north = drawEvent(playGame(), 108);
    assert.equal(isCityStruck(C, north, 'alba'), true);
    assert.equal(isCityStruck(C, north, 'tor'), false);
    const inland: EventCard = { kind: 'event', id: 999, name: 'Inland', text: '', effect: { type: 'strike', scope: 'inland' } };
    const C2 = { ...C, events: [...C.events, inland] };
    const s = playGame();
    resolveEvent(C2, s, inland, 0);
    assert.equal(isCityStruck(C2, s, 'tor'), true);
    assert.equal(isCityStruck(C2, s, 'brack'), true);
    assert.equal(isCityStruck(C2, s, 'alba'), false);
  });

  it('flood destroys track across the river and blocks rebuilding until expiry', () => {
    let s = playGame();
    giveTrack(s, 0, [id(2, 3), id(2, 4), id(2, 5), id(2, 6)]);
    giveTrack(s, 1, [id(0, 4), id(0, 5)]);
    s = drawEvent(s, 103);
    assert.equal(s.track[edgeKey(id(2, 4), id(2, 5))], undefined);
    assert.equal(s.track[edgeKey(id(0, 4), id(0, 5))], undefined);
    assert.equal(s.track[edgeKey(id(2, 3), id(2, 4))], 0);
    assert.equal(s.track[edgeKey(id(2, 5), id(2, 6))], 0);
    assert.match(fail(s, { type: 'build', player: 0, path: [id(2, 4), id(2, 5)] }), /flooded/);
    assert.equal(buildCost(C, s, 0, id(2, 4), id(3, 4)), 1);
    s = act(s, { type: 'endTurn', player: 0 });
    s = act(s, { type: 'endTurn', player: 1 });
    assert.equal(buildCost(C, s, 0, id(2, 4), id(2, 5)), 3);
  });

  it('flood can name a lake', () => {
    const s = playGame();
    giveTrack(s, 0, [id(8, 6), id(8, 7), id(8, 8)]);
    const card: EventCard = { kind: 'event', id: 103, name: 'Mere Flood', text: '', effect: { type: 'flood', waterId: 'mere' } };
    resolveEvent(C, s, card, 0);
    assert.equal(s.track[edgeKey(id(8, 7), id(8, 8))], undefined);
    assert.equal(s.track[edgeKey(id(8, 6), id(8, 7))], 0);
  });

  it('blizzard blocks building in peaks', () => {
    const s = drawEvent(playGame(), 104);
    giveTrack(s, 0, [id(2, 5), id(2, 6)]);
    assert.match(fail(s, { type: 'build', player: 0, path: [id(2, 6), id(2, 7)] }), /blizzard/);
    assert.equal(buildCost(C, s, 0, id(2, 6), id(1, 6)), 2);
  });

  it('derailment: trains near the capital cluster lose a load and their next turn', () => {
    let s = playGame(threePlayers);
    s.players[0].position = id(5, 2); // 2 from cluster milepost (3,2), 3 from the centre
    s.players[0].loads = ['coal', 'iron'];
    s.supply.coal--;
    s.supply.iron--;
    s.players[1].position = id(7, 6);
    s.players[1].loads = ['wine'];
    s.supply.wine--;
    s = drawEvent(s, 106, 2);
    assert.deepEqual(s.players[0].loads, ['coal']);
    assert.equal(s.supply.iron, 3);
    assert.equal(s.players[0].skipNextTurn, true);
    assert.deepEqual(s.players[1].loads, ['wine']);
    assert.equal(s.players[1].skipNextTurn, false);
    // Seats 0,1,2; it's player 0's turn now: end it, 1, 2 ... then 0 is skipped.
    s = act(s, { type: 'endTurn', player: 0 });
    s = act(s, { type: 'endTurn', player: 1 });
    s = act(s, { type: 'endTurn', player: 2 });
    assert.equal(s.turn.player, 1, 'player 0 lost their turn');
    assert.equal(s.players[0].skipNextTurn, false);
    assert.ok(s.log.some((l) => /loses this turn/.test(l.text)));
  });

  it('tax by cash bands', () => {
    assert.equal(taxFor(C.rules, 0), 0);
    assert.equal(taxFor(C.rules, 49), 0);
    assert.equal(taxFor(C.rules, 50), 10);
    assert.equal(taxFor(C.rules, 99), 10);
    assert.equal(taxFor(C.rules, 120), 15);
    assert.equal(taxFor(C.rules, 199), 20);
    assert.equal(taxFor(C.rules, 250), 25);
    const s0 = playGame(threePlayers);
    s0.players[0].cash = 49;
    s0.players[1].cash = 120;
    s0.players[2].cash = 250;
    const s = drawEvent(s0, 107);
    assert.deepEqual(s.players.map((p) => p.cash), [49, 105, 225]);
    assert.equal(s.activeEvents.length, 0);
  });

  it('gale is recorded and expires', () => {
    let s = drawEvent(playGame(), 105, 0);
    assert.equal(getEvent(C, s.activeEvents[0].cardId)?.effect.type, 'gale');
    s = act(s, { type: 'endTurn', player: 0 });
    s = act(s, { type: 'endTurn', player: 1 });
    assert.equal(s.activeEvents.length, 0);
  });
});
