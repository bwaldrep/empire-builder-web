import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { C, act, fail, giveTrack, newGame, playGame } from './__fixtures__/helpers.ts';
import { id } from './__fixtures__/tiny.ts';
import { checkMove, findPath, isFerryClosed, reachable, stepCost, trainPlacements } from './index.ts';
import type { GameState } from './types.ts';

function ready(): GameState {
  const s = playGame();
  giveTrack(s, 0, [id(2, 3), id(2, 4), id(2, 5)]);
  s.players[0].position = id(2, 2);
  return s;
}

describe('movement', () => {
  it('moves along own track and capital clusters', () => {
    const s = act(ready(), { type: 'move', player: 0, path: [id(2, 2), id(2, 3), id(2, 4), id(2, 5)] });
    assert.equal(s.players[0].position, id(2, 5));
    assert.equal(s.turn.moved, 3);
    const t = act(s, { type: 'move', player: 0, path: [id(2, 5), id(2, 4), id(2, 3), id(1, 2), id(1, 1)] });
    assert.equal(t.turn.moved, 7);
    assert.equal(t.players[0].cash, 50);
  });

  it('refuses moves without track, from the wrong place, or beyond speed', () => {
    const s = ready();
    assert.match(fail(s, { type: 'move', player: 0, path: [id(2, 2), id(2, 3), id(3, 3)] }), /no track/);
    assert.match(fail(s, { type: 'move', player: 0, path: [id(2, 3), id(2, 4)] }), /start where your train is/);
    s.turn.moved = 8;
    assert.match(fail(s, { type: 'move', player: 0, path: [id(2, 2), id(2, 3), id(2, 4)] }), /movement left \(1/);
    assert.match(fail(s, { type: 'move', player: 0, path: [id(2, 2)] }), /two mileposts/);
  });

  it('needs a placed train, the play phase, and no building first', () => {
    const s = ready();
    s.players[0].position = null;
    assert.match(fail(s, { type: 'move', player: 0, path: [id(2, 2), id(2, 3)] }), /Place your train/);
    const b = act(ready(), { type: 'build', player: 0, path: [id(2, 5), id(3, 5)] });
    assert.match(fail(b, { type: 'move', player: 0, path: [id(2, 2), id(2, 3)] }), /after building/);
    const g = newGame();
    assert.match(fail(g, { type: 'move', player: g.turn.player, path: [id(2, 2), id(2, 3)] }), /opening/);
  });

  it('charges the shared-track fee once per opponent per turn', () => {
    const s = ready();
    giveTrack(s, 1, [id(2, 5), id(3, 5), id(4, 5)]);
    const t = act(s, { type: 'move', player: 0, path: [id(2, 2), id(2, 3), id(2, 4), id(2, 5), id(3, 5), id(4, 5)] });
    assert.equal(t.players[0].cash, 46);
    assert.equal(t.players[1].cash, 54);
    assert.deepEqual(t.turn.feesPaidTo, [1]);
    const u = act(t, { type: 'move', player: 0, path: [id(4, 5), id(3, 5)] });
    assert.equal(u.players[0].cash, 46);
  });

  it('cannot use opponent track without the fee', () => {
    const s = ready();
    giveTrack(s, 1, [id(2, 5), id(3, 5)]);
    s.players[0].cash = 3;
    assert.match(fail(s, { type: 'move', player: 0, path: [id(2, 2), id(2, 3), id(2, 4), id(2, 5), id(3, 5)] }), /afford/);
  });

  it('weather doubles step cost (blizzard hills, gale coast)', () => {
    const s = ready();
    giveTrack(s, 0, [id(2, 5), id(2, 6)]);
    s.activeEvents.push({ cardId: 104, expiresAtTurnOf: 1 }); // blizzard N
    assert.equal(stepCost(C, s, id(2, 5), id(2, 6)), 2);
    assert.equal(stepCost(C, s, id(2, 3), id(2, 4)), 1);
    const t = act(s, { type: 'move', player: 0, path: [id(2, 2), id(2, 3), id(2, 4), id(2, 5), id(2, 6)] });
    assert.equal(t.turn.moved, 5);
    const g = playGame();
    g.activeEvents.push({ cardId: 105, expiresAtTurnOf: 1 }); // gale S, distance 1
    assert.equal(stepCost(C, g, id(8, 6), id(8, 7)), 2);
    assert.equal(stepCost(C, g, id(6, 7), id(6, 8)), 1);
    assert.equal(stepCost(C, g, id(2, 3), id(2, 4)), 1); // wrong region
  });
});

describe('ferries (movement)', () => {
  function ferryState(): GameState {
    const s = playGame();
    giveTrack(s, 0, [id(6, 3), id(6, 2), id(6, 1)]);
    s.players[0].ferries = ['sound'];
    s.players[0].position = id(6, 3);
    return s;
  }

  it('boarding ends movement; crossing happens next turn at half speed', () => {
    let s = act(ferryState(), { type: 'move', player: 0, path: [id(6, 3), id(6, 2), id(6, 1), id(8, 1)] });
    assert.equal(s.players[0].position, id(6, 1));
    assert.deepEqual(s.players[0].ferryPending, { ferryId: 'sound', to: id(8, 1) });
    assert.equal(s.turn.moved, s.turn.speed);
    assert.match(fail(s, { type: 'move', player: 0, path: [id(6, 1), id(6, 2)] }), /waiting for the ferry/);
    s = act(s, { type: 'endTurn', player: 0 });
    s = act(s, { type: 'endTurn', player: 1 });
    assert.equal(s.turn.player, 0);
    assert.equal(s.players[0].position, id(8, 1));
    assert.equal(s.players[0].ferryPending, null);
    assert.equal(s.turn.speed, 5);
  });

  it('ferry must be the last hop, must be built, is closed by gales, and charges fees', () => {
    const s = ferryState();
    s.players[0].position = id(6, 1);
    assert.match(fail(s, { type: 'move', player: 0, path: [id(6, 1), id(8, 1), id(9, 1)] }), /ends your movement/);
    const nobody = structuredClone(s);
    nobody.players[0].ferries = [];
    assert.match(fail(nobody, { type: 'move', player: 0, path: [id(6, 1), id(8, 1)] }), /not been built/);
    const gale = structuredClone(s);
    gale.activeEvents.push({ cardId: 105, expiresAtTurnOf: 1 });
    assert.equal(isFerryClosed(C, gale, 'sound'), true);
    assert.match(fail(gale, { type: 'move', player: 0, path: [id(6, 1), id(8, 1)] }), /gale/);
    const north = structuredClone(s);
    north.activeEvents.push({ cardId: 104, expiresAtTurnOf: 1 }); // blizzard, not gale
    assert.equal(isFerryClosed(C, north, 'sound'), false);
    const theirs = structuredClone(s);
    theirs.players[0].ferries = [];
    theirs.players[1].ferries = ['sound'];
    const t = act(theirs, { type: 'move', player: 0, path: [id(6, 1), id(8, 1)] });
    assert.equal(t.players[0].cash, 46);
    assert.equal(t.players[1].cash, 54);
  });
});

describe('reachable and findPath', () => {
  it('reachable lists cost and fees', () => {
    const s = ready();
    giveTrack(s, 1, [id(2, 5), id(3, 5)]);
    const r = reachable(C, s, 0);
    assert.deepEqual(r.get(id(2, 2)), { cost: 0, fee: 0 });
    assert.deepEqual(r.get(id(2, 3)), { cost: 1, fee: 0 });
    assert.deepEqual(r.get(id(2, 5)), { cost: 3, fee: 0 });
    assert.deepEqual(r.get(id(3, 5)), { cost: 4, fee: 4 });
    assert.equal(r.has(id(3, 3)), false);
    s.turn.moved = 7;
    const r2 = reachable(C, s, 0);
    assert.equal(r2.has(id(2, 4)), true);
    assert.equal(r2.has(id(2, 5)), false);
  });

  it('reachable is just the position when movement is not allowed', () => {
    const s = ready();
    s.turn.buildStarted = true;
    assert.deepEqual([...reachable(C, s, 0).keys()], [id(2, 2)]);
  });

  it('every reachable milepost has a legal move path', () => {
    const s = ready();
    giveTrack(s, 1, [id(2, 5), id(3, 5), id(4, 5), id(4, 6)]);
    for (const [m, info] of reachable(C, s, 0)) {
      if (m === id(2, 2)) continue;
      const path = findPath(C, s, 0, id(2, 2), m, 'move')!;
      const r = checkMove(C, s, 0, path);
      assert.ok(r.ok, `path to ${m}`);
      if (r.ok) {
        assert.equal(r.plan.feeTotal, info.fee);
        assert.equal(r.plan.cost, info.cost);
      }
    }
  });

  it('findPath move prefers fewer fees, then fewer steps', () => {
    const s = playGame();
    giveTrack(s, 1, [id(2, 5), id(3, 5), id(4, 6)]);
    giveTrack(s, 0, [id(2, 5), id(3, 4), id(4, 5), id(4, 6)]);
    assert.deepEqual(findPath(C, s, 0, id(2, 5), id(4, 6), 'move'), [id(2, 5), id(3, 4), id(4, 5), id(4, 6)]);
    assert.deepEqual(findPath(C, s, 1, id(2, 5), id(4, 6), 'move'), [id(2, 5), id(3, 5), id(4, 6)]);
    assert.equal(findPath(C, s, 0, id(2, 5), id(8, 8), 'move'), null);
    assert.deepEqual(findPath(C, s, 0, id(2, 5), id(2, 5), 'move'), [id(2, 5)]);
  });
});

describe('placing the train', () => {
  it('places on a city of the own network, once, in the play phase', () => {
    const s = playGame();
    giveTrack(s, 0, [id(2, 3), id(2, 4)]);
    giveTrack(s, 0, [id(4, 4), id(5, 4), id(5, 5)]);
    const spots = trainPlacements(C, s, 0);
    assert.ok(spots.includes(id(2, 2)));
    assert.ok(spots.includes(id(1, 1)));
    assert.ok(spots.includes(id(5, 5)));
    assert.ok(!spots.includes(id(5, 9)));
    assert.match(fail(s, { type: 'placeTrain', player: 0, at: id(2, 4) }), /city/);
    assert.match(fail(s, { type: 'placeTrain', player: 0, at: id(5, 9) }), /not on your network/);
    const t = act(s, { type: 'placeTrain', player: 0, at: id(5, 5) });
    assert.equal(t.players[0].position, id(5, 5));
    assert.match(fail(t, { type: 'placeTrain', player: 0, at: id(2, 2) }), /already/);
    const g = newGame();
    assert.match(fail(g, { type: 'placeTrain', player: g.turn.player, at: id(2, 2) }), /opening/);
  });

  it('a player with no track may start at any capital', () => {
    const s = playGame();
    assert.ok(trainPlacements(C, s, 0).includes(id(5, 9)));
    assert.ok(!trainPlacements(C, s, 0).includes(id(5, 5)));
  });
});
