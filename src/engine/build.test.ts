import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { C, act, fail, giveTrack, newGame, playGame, resetTurn } from './__fixtures__/helpers.ts';
import { id, threePlayers, twoPlayers } from './__fixtures__/tiny.ts';
import { buildCost, checkBuildPath, connectedCapitals, edgeKey, findPath, legalUpgrades, pathBuildCost, reachable, terrainAt } from './index.ts';
import type { GameContent, GameState } from './types.ts';

const p0 = (s: GameState) => s.turn.player;

describe('build costs', () => {
  const s = playGame();
  const P = 0;
  it('plain out of a capital', () => {
    assert.equal(buildCost(C, s, P, id(2, 3), id(2, 4)), 1);
  });
  it('river surcharge', () => {
    const t = structuredClone(s);
    giveTrack(t, P, [id(2, 3), id(2, 4)]);
    assert.equal(buildCost(C, t, P, id(2, 4), id(2, 5)), 1 + 2);
  });
  it('hills, peaks, town, village, capital, lake', () => {
    const t = structuredClone(s);
    giveTrack(t, P, [id(2, 5), id(2, 4)]);
    giveTrack(t, P, [id(4, 7), id(4, 8)]);
    giveTrack(t, P, [id(8, 6), id(8, 7)]);
    giveTrack(t, P, [id(5, 3), id(5, 4)]);
    assert.equal(buildCost(C, t, P, id(2, 5), id(2, 6)), 2); // hills
    giveTrack(t, P, [id(2, 5), id(2, 6)]);
    assert.equal(buildCost(C, t, P, id(2, 6), id(2, 7)), 5); // peaks
    assert.equal(buildCost(C, t, P, id(5, 4), id(5, 5)), 3); // town
    assert.equal(buildCost(C, t, P, id(8, 6), id(7, 6)), 3); // village
    assert.equal(buildCost(C, t, P, id(4, 8), id(4, 9)), 5); // into Brack's cluster
    assert.equal(buildCost(C, t, P, id(8, 7), id(8, 8)), 1 + 3); // lake
  });
  it('capital cluster edges and own track cost 0', () => {
    const t = structuredClone(s);
    giveTrack(t, P, [id(2, 3), id(2, 4)]);
    assert.equal(buildCost(C, t, P, id(2, 2), id(2, 3)), 0);
    assert.equal(buildCost(C, t, P, id(2, 3), id(2, 4)), 0);
  });
});

describe('jungle terrain', () => {
  // Variant of the tiny map with jungle ('j') at (2,4) and (3,3).
  const put = (row: string, c: number) => row.slice(0, c) + 'j' + row.slice(c + 1);
  const grid = C.map.terrainGrid.map((row, r) => (r === 2 ? put(row, 4) : r === 3 ? put(row, 3) : row));
  const J: GameContent = { ...C, map: { ...C.map, terrainGrid: grid } };
  it('parses the j grid char', () => {
    assert.equal(terrainAt(J.map, id(2, 4)), 'jungle');
    assert.equal(terrainAt(J.map, id(2, 3)), 'capital');
  });
  it('costs rules.terrainCost.jungle (3) to build into', () => {
    assert.equal(J.rules.terrainCost.jungle, 3);
    const s = playGame();
    assert.equal(buildCost(J, s, 0, id(2, 3), id(2, 4)), 3);
    const t = structuredClone(s);
    giveTrack(t, 0, [id(2, 3), id(2, 4)]);
    assert.equal(buildCost(J, t, 0, id(2, 4), id(3, 3)), 3);
    // leaving jungle into plain costs the plain price
    giveTrack(t, 0, [id(2, 4), id(3, 3)]);
    assert.equal(buildCost(J, t, 0, id(3, 3), id(4, 3)), 1);
  });
  it('does not slow movement', () => {
    const s = structuredClone(playGame());
    giveTrack(s, 0, [id(2, 3), id(2, 4), id(3, 3)]);
    s.players[0].position = id(2, 3);
    const r = reachable(J, s, 0);
    assert.equal(r.get(id(2, 4))?.cost, 1);
    assert.equal(r.get(id(3, 3))?.cost, 2);
  });
});

describe('build legality', () => {
  it('builds a path, charges cash and budget, records ownership', () => {
    const s = act(playGame(), { type: 'build', player: 0, path: [id(2, 2), id(2, 3), id(2, 4), id(2, 5)] });
    assert.equal(s.track[edgeKey(id(2, 3), id(2, 4))], 0);
    assert.equal(s.track[edgeKey(id(2, 4), id(2, 5))], 0);
    assert.equal(s.track[edgeKey(id(2, 2), id(2, 3))], undefined); // cluster edges are never owned
    assert.equal(s.players[0].cash, 50 - 4);
    assert.equal(s.turn.spent, 4);
    assert.equal(s.turn.buildStarted, true);
    assert.equal(s.turn.capitalExits.alba, 1);
  });

  it('must start at a capital or own network', () => {
    const s = playGame();
    assert.match(fail(s, { type: 'build', player: 0, path: [id(4, 0), id(4, 1)] }), /capital or extend/);
    assert.equal(buildCost(C, s, 0, id(4, 0), id(4, 1)), null);
    // A town is not a valid starting point either.
    assert.match(fail(s, { type: 'build', player: 0, path: [id(5, 5), id(5, 6)] }), /capital or extend/);
  });

  it('may extend a disconnected own network', () => {
    const s = playGame();
    giveTrack(s, 0, [id(6, 2), id(6, 3)]);
    const t = act(s, { type: 'build', player: 0, path: [id(6, 3), id(6, 4)] });
    assert.equal(t.track[edgeKey(id(6, 3), id(6, 4))], 0);
  });

  it('cannot build over the sea or between non-neighbours', () => {
    const s = playGame();
    assert.match(fail(s, { type: 'build', player: 0, path: [id(1, 1), id(1, 0)] }), /sea/);
    assert.match(fail(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 5)] }), /neighbouring/);
  });

  it("cannot build on an opponent's track", () => {
    const s = playGame();
    giveTrack(s, 1, [id(2, 3), id(2, 4)]);
    assert.match(fail(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] }), /belongs to Bo/);
  });

  it('enforces the per-turn budget (atomically)', () => {
    const s = playGame();
    const path = [id(2, 3), id(2, 4), id(2, 5), id(2, 6), id(2, 7)]; // 1 + 3 + 2 + 5 = 11
    const r = checkBuildPath(C, s, 0, path);
    assert.equal(r.ok && r.cost, 11);
    const t = act(s, { type: 'build', player: 0, path });
    assert.equal(t.turn.spent, 11);
    // 5 (peaks) + 2 + 2 + 2 (hills) would reach 22 > 20: whole action refused
    const more = [id(2, 7), id(3, 7), id(3, 8), id(4, 8)];
    const err = fail(t, { type: 'build', player: 0, path: [id(2, 7), id(3, 7), id(3, 6), id(2, 6), id(1, 6)] });
    assert.match(err, /budget/);
    assert.equal(t.track[edgeKey(id(2, 7), id(3, 7))], undefined);
    const u = act(t, { type: 'build', player: 0, path: more }); // 5 + 2 + 1 = 8 -> 19
    assert.equal(u.turn.spent, 19);
    assert.match(fail(u, { type: 'build', player: 0, path: [id(4, 8), id(4, 9)] }), /budget.*1M left/);
  });

  it('requires cash', () => {
    const s = playGame();
    s.players[0].cash = 0;
    assert.match(fail(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] }), /cash/);
  });

  it('limits segments out of one capital per turn', () => {
    let s = playGame();
    s = act(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] });
    s = act(s, { type: 'build', player: 0, path: [id(3, 2), id(4, 2)] });
    assert.match(fail(s, { type: 'build', player: 0, path: [id(3, 1), id(4, 1)] }), /At most 2 segments.*Alba/);
    // Another capital is unaffected.
    s = act(s, { type: 'build', player: 0, path: [id(5, 8), id(5, 7)] });
    // Entering a capital from outside also counts.
    resetTurn(s, 0);
    giveTrack(s, 0, [id(3, 3), id(4, 3)]);
    s = act(s, { type: 'build', player: 0, path: [id(1, 1), id(0, 2)] });
    s = act(s, { type: 'build', player: 0, path: [id(1, 2), id(0, 3)] });
    assert.match(fail(s, { type: 'build', player: 0, path: [id(3, 3), id(2, 3)] }), /At most 2/);
  });

  it('village accepts track from at most 2 players, town from 3', () => {
    const four = [...threePlayers, { name: 'Di', color: '#999', kind: 'ai' as const }];
    const s = playGame(four);
    giveTrack(s, 0, [id(6, 6), id(7, 6)]);
    giveTrack(s, 1, [id(7, 7), id(7, 6)]);
    giveTrack(s, 2, [id(8, 5), id(8, 6)]);
    resetTurn(s, 2);
    assert.match(fail(s, { type: 'build', player: 2, path: [id(8, 6), id(7, 6)] }), /Wick.*2 players/);
    // An existing village player may add more track there.
    resetTurn(s, 0);
    const t = act(s, { type: 'build', player: 0, path: [id(7, 6), id(7, 5)] });
    assert.equal(t.track[edgeKey(id(7, 6), id(7, 5))], 0);

    // Town Tor (5,5): three players OK, fourth refused.
    giveTrack(s, 0, [id(5, 4), id(5, 5)]);
    giveTrack(s, 1, [id(5, 6), id(5, 5)]);
    giveTrack(s, 2, [id(4, 5), id(5, 5)]);
    giveTrack(s, 3, [id(6, 4), id(6, 5)]);
    resetTurn(s, 3);
    assert.match(fail(s, { type: 'build', player: 3, path: [id(6, 5), id(5, 5)] }), /Tor.*3 players/);
  });

  it('only the current player may build', () => {
    const s = playGame();
    assert.match(fail(s, { type: 'build', player: 1, path: [id(2, 3), id(2, 4)] }), /not this player/);
  });

  it('rejects a path that builds nothing', () => {
    const s = playGame();
    assert.match(fail(s, { type: 'build', player: 0, path: [id(2, 2), id(2, 3)] }), /already built/);
    assert.match(fail(s, { type: 'build', player: 0, path: [id(2, 2)] }), /at least two/);
  });

  it('findPath build mode avoids expensive terrain and opponent track', () => {
    const s = playGame();
    const path = findPath(C, s, 0, id(2, 3), id(2, 9), 'build')!;
    assert.equal(path[0], id(2, 3));
    assert.equal(path[path.length - 1], id(2, 9));
    const r = checkBuildPath(C, { ...s, turn: { ...s.turn, spent: -100 } }, 0, path);
    assert.equal(r.ok, true);
    // never crosses the peaks
    assert.ok(!(path).includes(id(2, 7)));
    assert.ok(!(path).includes(id(3, 7)));
    // opponent track is impassable
    const t = structuredClone(s);
    giveTrack(t, 1, [id(2, 3), id(2, 4)]);
    const p2 = findPath(C, t, 0, id(2, 3), id(2, 5), 'build')!;
    assert.notEqual(p2[1], id(2, 4));
  });
});

describe('ferries', () => {
  it('requires a port on the network, charges cost, max 2 owners', () => {
    let s = playGame(threePlayers);
    assert.match(fail(s, { type: 'buildFerry', player: 0, ferryId: 'sound' }), /port/);
    giveTrack(s, 0, [id(6, 2), id(6, 1)]);
    giveTrack(s, 1, [id(5, 1), id(6, 1)]);
    giveTrack(s, 2, [id(6, 0), id(6, 1)]);
    s = act(s, { type: 'buildFerry', player: 0, ferryId: 'sound' });
    assert.deepEqual(s.players[0].ferries, ['sound']);
    assert.equal(s.players[0].cash, 42);
    assert.equal(s.turn.spent, 8);
    assert.match(fail(s, { type: 'buildFerry', player: 0, ferryId: 'sound' }), /already own/);
    resetTurn(s, 1);
    s = act(s, { type: 'buildFerry', player: 1, ferryId: 'sound' });
    resetTurn(s, 2);
    assert.match(fail(s, { type: 'buildFerry', player: 2, ferryId: 'sound' }), /2 owners/);
    assert.match(fail(s, { type: 'buildFerry', player: 2, ferryId: 'nope' }), /Unknown ferry/);
  });

  it('ferry ports extend the network', () => {
    let s = playGame();
    giveTrack(s, 0, [id(6, 2), id(6, 1)]);
    s = act(s, { type: 'buildFerry', player: 0, ferryId: 'sound' });
    s = act(s, { type: 'build', player: 0, path: [id(8, 1), id(9, 1)] });
    assert.equal(s.track[edgeKey(id(8, 1), id(9, 1))], 0);
  });

  it('respects the build budget', () => {
    const s = playGame();
    giveTrack(s, 0, [id(6, 2), id(6, 1)]);
    s.turn.spent = 15;
    assert.match(fail(s, { type: 'buildFerry', player: 0, ferryId: 'sound' }), /budget/);
  });
});

describe('upgrades', () => {
  it('upgrades a freight and ends building', () => {
    let s = playGame();
    assert.deepEqual(legalUpgrades(C, s, 0).sort(), ['fast', 'heavy']);
    s = act(s, { type: 'upgrade', player: 0, to: 'fast' });
    assert.equal(s.players[0].train, 'fast');
    assert.equal(s.players[0].cash, 30);
    assert.equal(s.turn.upgraded, true);
    assert.match(fail(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] }), /upgraded/);
    assert.match(fail(s, { type: 'upgrade', player: 0, to: 'express' }), /upgraded/);
  });

  it('cannot upgrade after building, to an illegal class, or without cash', () => {
    const s = playGame();
    assert.match(fail(s, { type: 'upgrade', player: 0, to: 'express' }), /cannot be upgraded/);
    const b = act(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] });
    assert.match(fail(b, { type: 'upgrade', player: 0, to: 'fast' }), /already built/);
    const poor = structuredClone(s);
    poor.players[0].cash = 19;
    assert.match(fail(poor, { type: 'upgrade', player: 0, to: 'heavy' }), /cash/);
  });

  it('can upgrade during the opening build', () => {
    const s = newGame(twoPlayers, 3);
    const t = act(s, { type: 'upgrade', player: p0(s), to: 'heavy' });
    assert.equal(t.players[p0(s)].train, 'heavy');
  });
});

describe('connected capitals', () => {
  it('counts capitals linked by one network component', () => {
    const s = playGame();
    assert.deepEqual(connectedCapitals(C, s, 0), []);
    giveTrack(s, 0, [id(2, 3), id(2, 4)]);
    assert.deepEqual(connectedCapitals(C, s, 0), ['alba']);
    giveTrack(s, 0, [id(4, 8), id(4, 9)]); // touches Brack, separate component
    assert.equal(connectedCapitals(C, s, 0).length, 1);
    // Link them: (2,4) -> ... -> (4,8) across the river along row 3/4.
    giveTrack(s, 0, [id(2, 4), id(3, 4), id(4, 5), id(4, 6), id(4, 7), id(4, 8)]);
    assert.deepEqual(connectedCapitals(C, s, 0).sort(), ['alba', 'brack']);
    // A different cluster milepost still counts as the same capital.
    assert.deepEqual(connectedCapitals(C, s, 1), []);
  });
});

describe('shortcuts and loops (newOnly build routes)', () => {
  it('routes over new track only when both ends are already on your network', () => {
    const s = playGame();
    const P = p0(s);
    const t = structuredClone(s);
    giveTrack(t, P, [id(5, 3), id(5, 4), id(5, 5), id(5, 6)]);
    const cheapest = findPath(C, t, P, id(5, 3), id(5, 6), 'build')!;
    assert.equal(pathBuildCost(C, t, P, cheapest), 0, 'cheapest route is the existing track');
    const shortcut = findPath(C, t, P, id(5, 3), id(5, 6), 'build', { newOnly: true })!;
    assert.ok(shortcut && shortcut.length >= 2);
    assert.equal(shortcut[0], id(5, 3));
    assert.equal(shortcut[shortcut.length - 1], id(5, 6));
    for (let i = 0; i + 1 < shortcut.length; i++) {
      assert.equal(t.track[edgeKey(shortcut[i], shortcut[i + 1])], undefined, 'every segment is new');
    }
    const chk = checkBuildPath(C, t, P, shortcut);
    assert.ok(chk.ok);
    assert.equal(chk.segments.length, shortcut.length - 1);
    const after = act(t, { type: 'build', player: P, path: shortcut });
    assert.equal(after.track[edgeKey(shortcut[0], shortcut[1])], P);
  });
});
