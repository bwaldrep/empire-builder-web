import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { C, act, giveTrack, playGame } from '../../engine/__fixtures__/helpers.ts';
import { id } from '../../engine/__fixtures__/tiny.ts';
import { areAdjacent, checkBuildPath, edgeKey } from '../../engine/index.ts';
import type { GameState } from '../../engine/types.ts';
import { canStartAt, dropLast, evaluateRoute, extendRoute, trimRoute } from './draw-route.ts';

const P = 0;
const ctx = (state: GameState) => ({ content: C, state, player: P });
const statuses = (s: GameState, path: number[]) => evaluateRoute(ctx(s), path).segs.map((x) => x.status);

describe('extendRoute (path editing)', () => {
  it('starts, appends a neighbour and ignores the head itself', () => {
    let p = extendRoute(C, [], id(2, 3));
    assert.deepEqual(p, [id(2, 3)]);
    p = extendRoute(C, p, id(2, 4));
    assert.deepEqual(p, [id(2, 3), id(2, 4)]);
    assert.equal(extendRoute(C, p, id(2, 4)), p);
  });

  it('backtracks onto the previous milepost (and further back to any earlier one)', () => {
    const p = [id(2, 3), id(2, 4), id(2, 5), id(2, 6)];
    assert.deepEqual(extendRoute(C, p, id(2, 5)), [id(2, 3), id(2, 4), id(2, 5)]);
    assert.deepEqual(extendRoute(C, p, id(2, 3)), [id(2, 3)]);
  });

  it('fills a gap with a straight lattice walk (fast swipe)', () => {
    const p = extendRoute(C, [id(2, 3)], id(2, 7));
    assert.deepEqual(p, [id(2, 3), id(2, 4), id(2, 5), id(2, 6), id(2, 7)]);
    const diag = extendRoute(C, [id(4, 3)], id(8, 5));
    assert.equal(diag[diag.length - 1], id(8, 5));
    for (let i = 0; i + 1 < diag.length; i++) assert.ok(areAdjacent(C.map, diag[i], diag[i + 1]));
    assert.equal(diag.length - 1, 4); // hex distance: no detours
  });

  it('never revisits a milepost of the path while filling', () => {
    // head at (3,5); the straight line back toward (3,2) runs through (3,4) and (3,3) already used
    const p = [id(3, 2), id(3, 3), id(3, 4), id(4, 4), id(4, 5), id(3, 5)];
    const q = extendRoute(C, p, id(2, 1));
    assert.equal(new Set(q).size, q.length);
    for (let i = 0; i + 1 < q.length; i++) assert.ok(areAdjacent(C.map, q[i], q[i + 1]));
    assert.deepEqual(q.slice(0, p.length), p);
  });

  it('ignores sea mileposts', () => {
    const p = [id(1, 2)];
    assert.equal(extendRoute(C, p, id(0, 0)), p);
  });

  it('dropLast keeps the start', () => {
    assert.deepEqual(dropLast([1, 2, 3]), [1, 2]);
    assert.deepEqual(dropLast([1]), [1]);
  });
});

describe('canStartAt (engine legality)', () => {
  it('capital mileposts yes, an empty plain no', () => {
    const s = playGame();
    assert.equal(canStartAt(ctx(s), id(2, 2)), true);
    assert.equal(canStartAt(ctx(s), id(2, 3)), true);
    assert.equal(canStartAt(ctx(s), id(5, 0)), false);
  });
  it('own track and own ferry ports yes, an opponent’s track no', () => {
    const s = playGame();
    giveTrack(s, P, [id(5, 1), id(5, 2)]);
    giveTrack(s, 1, [id(7, 9), id(7, 10)]);
    s.players[P].ferries.push('sound');
    assert.equal(canStartAt(ctx(s), id(5, 2)), true);
    assert.equal(canStartAt(ctx(s), id(8, 1)), true);
    assert.equal(canStartAt(ctx(s), id(7, 10)), false);
  });
  it('still true with the budget spent (the drawn route then shows as over budget)', () => {
    const s = playGame();
    s.turn.spent = C.rules.buildBudgetPerTurn;
    assert.equal(canStartAt(ctx(s), id(2, 3)), true);
  });
  it('no when the player cannot build this turn', () => {
    const s = playGame();
    s.turn.upgraded = true;
    assert.equal(canStartAt(ctx(s), id(2, 3)), false);
  });
});

describe('evaluateRoute / trimRoute', () => {
  const line = [id(2, 3), id(2, 4), id(2, 5), id(2, 6)];

  it('prices each segment like the engine', () => {
    const s = playGame();
    const ev = evaluateRoute(ctx(s), line);
    assert.deepEqual(ev.segs.map((x) => [x.status, x.cost]), [['ok', 1], ['ok', 3], ['ok', 2]]);
    assert.equal(ev.cost, 6);
    assert.equal(ev.newSegs, 3);
    assert.equal(ev.error, null);
    const chk = checkBuildPath(C, s, P, line);
    assert.ok(chk.ok && chk.cost === ev.cost);
  });

  it('marks segments past the budget as over and trims them', () => {
    const s = playGame();
    s.turn.spent = 17; // ƒ3M left: 1 + 3 does not fit
    const ev = evaluateRoute(ctx(s), line);
    assert.deepEqual(ev.segs.map((x) => x.status), ['ok', 'over', 'over']);
    assert.match(ev.error ?? '', /budget/);
    const t = trimRoute(ev);
    assert.deepEqual(t.path, [id(2, 3), id(2, 4)]);
    assert.equal(t.trimmed, true);
    assert.equal(t.reason, 'over');
  });

  it('not enough cash also counts as over (amber), not illegal', () => {
    const s = playGame();
    s.players[P].cash = 2;
    assert.deepEqual(statuses(s, line), ['ok', 'over', 'over']);
  });

  it('marks an illegal segment (and everything after it) bad with the reason', () => {
    const s = playGame();
    giveTrack(s, 1, [id(2, 4), id(2, 5)]);
    const ev = evaluateRoute(ctx(s), line);
    assert.deepEqual(ev.segs.map((x) => x.status), ['ok', 'bad', 'bad']);
    assert.match(ev.segs[1].error ?? '', /belongs to Bo/);
    const t = trimRoute(ev);
    assert.deepEqual(t.path, [id(2, 3), id(2, 4)]);
    assert.equal(t.reason, 'bad');
  });

  it('third segment out of a capital in one turn is illegal (engine capital-exit rule)', () => {
    let s = playGame();
    s = act(s, { type: 'build', player: P, path: [id(2, 3), id(2, 4)] });
    s = act(s, { type: 'build', player: P, path: [id(3, 2), id(4, 2)] });
    const ev = evaluateRoute(ctx(s), [id(2, 1), id(2, 0)]);
    assert.equal(ev.segs[0].status, 'bad');
    assert.match(ev.segs[0].error ?? '', /At most 2 segments/);
  });

  it('runs along own track for free, then branches', () => {
    const s = playGame();
    giveTrack(s, P, [id(2, 3), id(2, 4), id(2, 5)]);
    const path = [id(2, 3), id(2, 4), id(2, 5), id(3, 5), id(4, 5)];
    const ev = evaluateRoute(ctx(s), path);
    assert.deepEqual(ev.segs.map((x) => x.status), ['free', 'free', 'ok', 'ok']);
    const t = trimRoute(ev);
    assert.deepEqual(t.path, path);
    assert.equal(t.trimmed, false);
    const after = act(s, { type: 'build', player: P, path: t.path });
    assert.equal(after.track[edgeKey(id(2, 5), id(3, 5))], P);
    assert.equal(after.track[edgeKey(id(3, 5), id(4, 5))], P);
  });

  it('a shortcut between two points of own track (trailing own track trimmed)', () => {
    const s = playGame();
    giveTrack(s, P, [id(4, 3), id(4, 4), id(4, 5), id(4, 6)]);
    // drawn from (4,3) through row 3 down to (4,6), then on along own track to (4,5)
    const path = [id(4, 3), id(3, 3), id(3, 4), id(3, 5), id(4, 6), id(4, 5)];
    const ev = evaluateRoute(ctx(s), path);
    assert.deepEqual(ev.segs.map((x) => x.status), ['ok', 'ok', 'ok', 'ok', 'free']);
    const t = trimRoute(ev);
    assert.deepEqual(t.path, path.slice(0, 5));
    assert.equal(t.trimmed, false);
  });

  it('only free segments: nothing to build', () => {
    const s = playGame();
    giveTrack(s, P, [id(2, 3), id(2, 4)]);
    const t = trimRoute(evaluateRoute(ctx(s), [id(2, 3), id(2, 4)]));
    assert.equal(t.path.length, 1);
  });

  it('incremental evaluation matches a full evaluation after appends and backtracks', () => {
    const s = playGame();
    s.turn.spent = 12;
    let path: readonly number[] = [id(2, 3)];
    let ev = evaluateRoute(ctx(s), path);
    for (const target of [id(2, 4), id(2, 5), id(3, 5), id(3, 4), id(2, 5), id(2, 6), id(2, 7), id(1, 7)]) {
      path = extendRoute(C, path, target);
      ev = evaluateRoute(ctx(s), path, ev);
      assert.deepEqual(ev, evaluateRoute(ctx(s), path));
    }
  });
});
