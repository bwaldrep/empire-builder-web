import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { C, act, fail, giveTrack, newGame, playGame } from './__fixtures__/helpers.ts';
import { id, tinyMap, twoPlayers } from './__fixtures__/tiny.ts';
import {
  LOG_LIMIT,
  applyAction,
  areAdjacent,
  canDiscardHand,
  cloneState,
  createGame,
  getMapIndex,
  neighbourIds,
  quizBonusError,
  winCashOf,
} from './index.ts';
import type { Action, GameContent, GameState } from './types.ts';

describe('game length (winCash option)', () => {
  function linked(s: GameState, cash: number): GameState {
    s.players[0].cash = cash;
    giveTrack(s, 0, [id(2, 3), id(2, 4), id(3, 4), id(4, 5), id(4, 6), id(4, 7), id(4, 8), id(4, 9)]);
    return s;
  }

  it('stores the effective target; default is rules.winCash', () => {
    assert.equal(newGame().winCash, C.rules.winCash);
    const s = createGame(C, { seed: 1, players: twoPlayers, winCash: 350 });
    assert.equal(s.winCash, 350);
    assert.equal(winCashOf(C, s), 350);
    assert.throws(() => createGame(C, { seed: 1, players: twoPlayers, winCash: 0 }));
  });

  it('the win check uses the game target', () => {
    const base = createGame(C, { seed: 1, players: twoPlayers, winCash: 350 });
    const s = linked(playGameFrom(base), 300);
    assert.equal(act(s, { type: 'endTurn', player: 0 }).phase, 'play');
    const t = linked(playGameFrom(base), 350);
    const won = act(t, { type: 'endTurn', player: 0 });
    assert.equal(won.phase, 'gameOver');
    assert.equal(won.winner, 0);
  });

  it('old saves without winCash fall back to rules.winCash', () => {
    const s = linked(playGame(), C.rules.winCash);
    delete s.winCash;
    assert.equal(winCashOf(C, s), C.rules.winCash);
    assert.equal(act(s, { type: 'endTurn', player: 0 }).phase, 'gameOver');
  });
});

/** Same as helpers.playGame but starting from a given new game. */
function playGameFrom(fresh: GameState): GameState {
  const s = playGame();
  return { ...s, winCash: fresh.winCash };
}

describe('quiz bonus', () => {
  it('adds an allowed amount at the start of the turn, once, and logs it', () => {
    const s = playGame();
    const cash = s.players[0].cash;
    const t = act(s, { type: 'quizBonus', player: 0, amount: 2 });
    assert.equal(t.players[0].cash, cash + 2);
    assert.match(t.log[t.log.length - 1].text, /answered a geography question: \+ƒ2M/);
    assert.match(fail(t, { type: 'quizBonus', player: 0, amount: 1 }), /already/);
    // It is not an "action" for the discard rule: the hand may still be discarded.
    assert.ok(canDiscardHand(t, 0));
  });

  it('only amounts from rules.quizBonusOptions (default [1, 2])', () => {
    const s = playGame();
    assert.match(fail(s, { type: 'quizBonus', player: 0, amount: 3 }), /allowed/);
    assert.match(fail(s, { type: 'quizBonus', player: 0, amount: 0 }), /allowed/);
    assert.match(fail(s, { type: 'quizBonus', player: 0, amount: 'x' } as unknown as Action), /allowed/);
    const custom: GameContent = { ...C, rules: { ...C.rules, quizBonusOptions: [5] } };
    const r = applyAction(custom, s, { type: 'quizBonus', player: 0, amount: 5 });
    assert.ok(r.ok && r.state.players[0].cash === s.players[0].cash + 5);
    assert.ok(!applyAction(custom, s, { type: 'quizBonus', player: 0, amount: 1 }).ok);
  });

  it('only for the current player, before any other action, not after game over', () => {
    const s = playGame();
    assert.match(fail(s, { type: 'quizBonus', player: 1, amount: 1 }), /not this player/);
    const built = act(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] });
    assert.match(fail(built, { type: 'quizBonus', player: 0, amount: 1 }), /start of your turn/);
    const next = act(act(s, { type: 'quizBonus', player: 0, amount: 1 }), { type: 'endTurn', player: 0 });
    assert.equal(quizBonusError(C, next, 1, 1), null);
    const over = { ...s, phase: 'gameOver' as const };
    assert.match(fail(over, { type: 'quizBonus', player: 0, amount: 1 }), /over/);
  });

  it('also allowed at the start of an opening build turn', () => {
    const s = newGame();
    const p = s.turn.player;
    const t = act(s, { type: 'quizBonus', player: p, amount: 1 });
    assert.equal(t.players[p].cash, s.players[p].cash + 1);
  });
});

describe('engine housekeeping', () => {
  it('keeps only the most recent LOG_LIMIT log entries', () => {
    let s = playGame();
    for (let i = 0; i < LOG_LIMIT + 50; i++) {
      s = act(s, { type: 'quizBonus', player: s.turn.player, amount: 1 });
      s = act(s, { type: 'endTurn', player: s.turn.player });
    }
    assert.equal(s.log.length, LOG_LIMIT);
    const r = applyAction(C, s, { type: 'quizBonus', player: s.turn.player, amount: 1 });
    assert.ok(r.ok);
    assert.equal(r.state.log.length, LOG_LIMIT);
    assert.match(r.state.log[LOG_LIMIT - 1].text, /geography/);
  });

  it('cloneState is a deep copy equal to the input', () => {
    const s = act(playGame(), { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] });
    const c = cloneState(s);
    assert.deepEqual(c, s);
    assert.notEqual(c.track, s.track);
    assert.notEqual(c.players[0], s.players[0]);
    assert.notEqual(c.players[0].hand, s.players[0].hand);
    assert.notEqual(c.turn.capitalExits, s.turn.capitalExits);
    assert.notEqual(c.log, s.log);
    c.players[0].hand.push(999);
    assert.ok(!s.players[0].hand.includes(999));
  });

  it('areAdjacent matches neighbourIds and the flat neighbour table', () => {
    const idx = getMapIndex(tinyMap);
    for (let a = 0; a < idx.size; a++) {
      const ns = neighbourIds(tinyMap, a);
      assert.deepEqual([...idx.nb.subarray(a * 6, a * 6 + ns.length)], ns);
      for (let b = 0; b < idx.size; b++) assert.equal(areAdjacent(tinyMap, a, b), ns.includes(b));
    }
    assert.equal(areAdjacent(tinyMap, -1, 0), false);
    assert.equal(areAdjacent(tinyMap, idx.size, 0), false);
  });
});
