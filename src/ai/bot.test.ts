import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, createGame } from '../engine/index.ts';
import type { Action, GameContent, GameState } from '../engine/index.ts';
import { tinyContent } from '../engine/__fixtures__/tiny.ts';
import { meridia } from '../content/index.ts';
import { chooseTurn } from './bot.ts';
import { handleRequest } from './worker.ts';

const colors = ['#c33', '#33c', '#3a3', '#c90'];
const aiPlayers = (n: number) => Array.from({ length: n }, (_, i) => ({ name: `AI${i + 1}`, color: colors[i], kind: 'ai' as const }));

interface Played {
  state: GameState;
  rounds: number;
  deliveries: number;
}

/** Play a full AI game, asserting every returned action list replays legally. */
function playGame(content: GameContent, n: number, seed: number, roundCap: number): Played {
  let s = createGame(content, { seed, players: aiPlayers(n) });
  let deliveries = 0;
  let turns = 0;
  const maxTurns = (roundCap + 2) * n;
  while (s.phase !== 'gameOver' && turns < maxTurns) {
    const p = s.turn.player;
    const actions = chooseTurn(content, s, p);
    assert.ok(actions.length > 0, 'bot returned no actions');
    const last = actions[actions.length - 1].type;
    assert.ok(last === 'endTurn' || last === 'discardHand', `turn must end with endTurn/discardHand, got ${last}`);
    for (const a of actions) {
      assert.equal(a.player, p);
      const r = applyAction(content, s, a);
      if (!r.ok) assert.fail(`seed ${seed} turn ${s.turn.number}: illegal ${a.type}: ${r.error}`);
      s = r.state;
      if (a.type === 'deliver') deliveries++;
    }
    if (s.log.length > 200) s = { ...s, log: s.log.slice(-20) };
    turns++;
  }
  return { state: s, rounds: Math.ceil(turns / n), deliveries };
}

describe('AI bot', () => {
  it('returns [] when it is not the player\'s turn', () => {
    const s = createGame(tinyContent, { seed: 1, players: aiPlayers(2) });
    const other = 1 - s.turn.player;
    assert.deepEqual(chooseTurn(tinyContent, s, other), []);
  });

  it('plays legal, delivering games on the tiny fixture', () => {
    for (const seed of [1, 2, 3]) {
      const r = playGame(tinyContent, 2, seed, 150);
      assert.ok(r.deliveries > 0, `seed ${seed}: no deliveries`);
    }
  });

  it('is deterministic (same state -> same actions)', () => {
    let s = createGame(meridia, { seed: 7, players: aiPlayers(3) });
    for (let t = 0; t < 12; t++) {
      const a1 = chooseTurn(meridia, s, s.turn.player);
      const a2 = chooseTurn(meridia, structuredClone(s), s.turn.player);
      assert.deepEqual(a1, a2);
      for (const a of a1) {
        const r = applyAction(meridia, s, a);
        assert.ok(r.ok);
        s = r.state;
      }
    }
  });

  it('a 2-player Meridia game reaches a winner', () => {
    for (const seed of [1, 2]) {
      const r = playGame(meridia, 2, seed, 200);
      assert.equal(r.state.phase, 'gameOver', `seed ${seed}: no winner after ${r.rounds} rounds`);
      assert.ok(r.deliveries >= 5);
    }
  });

  it('a 4-player Meridia game reaches a winner', () => {
    const r = playGame(meridia, 4, 3, 200);
    assert.equal(r.state.phase, 'gameOver', `no winner after ${r.rounds} rounds`);
  });

  it('worker handler resolves content and reports errors', () => {
    const s = createGame(meridia, { seed: 5, players: aiPlayers(2) });
    const ok = handleRequest({ id: 3, contentId: s.contentId, state: s, player: s.turn.player });
    assert.equal(ok.id, 3);
    assert.ok('actions' in ok && (ok.actions as Action[]).length > 0);
    const bad = handleRequest({ id: 4, contentId: 'nowhere', state: { ...s, contentId: 'nowhere' }, player: 0 });
    assert.ok('error' in bad);
  });
});
