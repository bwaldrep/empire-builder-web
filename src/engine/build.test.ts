import { describe, expect, it } from 'vitest';
import { C, act, fail, giveTrack, newGame, playGame, resetTurn } from './__fixtures__/helpers';
import { id, threePlayers, twoPlayers } from './__fixtures__/tiny';
import { buildCost, checkBuildPath, connectedCapitals, edgeKey, findPath, legalUpgrades } from './index';
import type { GameState } from './types';

const p0 = (s: GameState) => s.turn.player;

describe('build costs', () => {
  const s = playGame();
  const P = 0;
  it('plain out of a capital', () => {
    expect(buildCost(C, s, P, id(2, 3), id(2, 4))).toBe(1);
  });
  it('river surcharge', () => {
    const t = structuredClone(s);
    giveTrack(t, P, [id(2, 3), id(2, 4)]);
    expect(buildCost(C, t, P, id(2, 4), id(2, 5))).toBe(1 + 2);
  });
  it('hills, peaks, town, village, capital, lake', () => {
    const t = structuredClone(s);
    giveTrack(t, P, [id(2, 5), id(2, 4)]);
    giveTrack(t, P, [id(4, 7), id(4, 8)]);
    giveTrack(t, P, [id(8, 6), id(8, 7)]);
    giveTrack(t, P, [id(5, 3), id(5, 4)]);
    expect(buildCost(C, t, P, id(2, 5), id(2, 6))).toBe(2); // hills
    giveTrack(t, P, [id(2, 5), id(2, 6)]);
    expect(buildCost(C, t, P, id(2, 6), id(2, 7))).toBe(5); // peaks
    expect(buildCost(C, t, P, id(5, 4), id(5, 5))).toBe(3); // town
    expect(buildCost(C, t, P, id(8, 6), id(7, 6))).toBe(3); // village
    expect(buildCost(C, t, P, id(4, 8), id(4, 9))).toBe(5); // into Brack's cluster
    expect(buildCost(C, t, P, id(8, 7), id(8, 8))).toBe(1 + 3); // lake
  });
  it('capital cluster edges and own track cost 0', () => {
    const t = structuredClone(s);
    giveTrack(t, P, [id(2, 3), id(2, 4)]);
    expect(buildCost(C, t, P, id(2, 2), id(2, 3))).toBe(0);
    expect(buildCost(C, t, P, id(2, 3), id(2, 4))).toBe(0);
  });
});

describe('build legality', () => {
  it('builds a path, charges cash and budget, records ownership', () => {
    const s = act(playGame(), { type: 'build', player: 0, path: [id(2, 2), id(2, 3), id(2, 4), id(2, 5)] });
    expect(s.track[edgeKey(id(2, 3), id(2, 4))]).toBe(0);
    expect(s.track[edgeKey(id(2, 4), id(2, 5))]).toBe(0);
    expect(s.track[edgeKey(id(2, 2), id(2, 3))]).toBeUndefined(); // cluster edges are never owned
    expect(s.players[0].cash).toBe(50 - 4);
    expect(s.turn.spent).toBe(4);
    expect(s.turn.buildStarted).toBe(true);
    expect(s.turn.capitalExits.alba).toBe(1);
  });

  it('must start at a capital or own network', () => {
    const s = playGame();
    expect(fail(s, { type: 'build', player: 0, path: [id(4, 0), id(4, 1)] })).toMatch(/capital or extend/);
    expect(buildCost(C, s, 0, id(4, 0), id(4, 1))).toBeNull();
    // A town is not a valid starting point either.
    expect(fail(s, { type: 'build', player: 0, path: [id(5, 5), id(5, 6)] })).toMatch(/capital or extend/);
  });

  it('may extend a disconnected own network', () => {
    const s = playGame();
    giveTrack(s, 0, [id(7, 2), id(7, 3)]);
    const t = act(s, { type: 'build', player: 0, path: [id(7, 3), id(7, 4)] });
    expect(t.track[edgeKey(id(7, 3), id(7, 4))]).toBe(0);
  });

  it('cannot build over the sea or between non-neighbours', () => {
    const s = playGame();
    expect(fail(s, { type: 'build', player: 0, path: [id(1, 1), id(1, 0)] })).toMatch(/sea/);
    expect(fail(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 5)] })).toMatch(/neighbouring/);
  });

  it("cannot build on an opponent's track", () => {
    const s = playGame();
    giveTrack(s, 1, [id(2, 3), id(2, 4)]);
    expect(fail(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] })).toMatch(/belongs to Bo/);
  });

  it('enforces the per-turn budget (atomically)', () => {
    const s = playGame();
    const path = [id(2, 3), id(2, 4), id(2, 5), id(2, 6), id(2, 7)]; // 1 + 3 + 2 + 5 = 11
    const r = checkBuildPath(C, s, 0, path);
    expect(r.ok && r.cost).toBe(11);
    const t = act(s, { type: 'build', player: 0, path });
    expect(t.turn.spent).toBe(11);
    // 5 (peaks) + 2 (hills) + 5 (peaks) would reach 23 > 20: whole action refused
    const more = [id(2, 7), id(3, 7), id(3, 8), id(4, 8)];
    const err = fail(t, { type: 'build', player: 0, path: [id(2, 7), id(3, 7), id(2, 8), id(1, 7)] });
    expect(err).toMatch(/budget/);
    expect(t.track[edgeKey(id(2, 7), id(3, 7))]).toBeUndefined();
    const u = act(t, { type: 'build', player: 0, path: more }); // 5 + 2 + 1 = 8 -> 19
    expect(u.turn.spent).toBe(19);
    expect(fail(u, { type: 'build', player: 0, path: [id(4, 8), id(4, 9)] })).toMatch(/budget.*1M left/);
  });

  it('requires cash', () => {
    const s = playGame();
    s.players[0].cash = 0;
    expect(fail(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] })).toMatch(/cash/);
  });

  it('limits segments out of one capital per turn', () => {
    let s = playGame();
    s = act(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] });
    s = act(s, { type: 'build', player: 0, path: [id(3, 2), id(4, 2)] });
    expect(fail(s, { type: 'build', player: 0, path: [id(3, 1), id(4, 1)] })).toMatch(/At most 2 segments.*Alba/);
    // Another capital is unaffected.
    s = act(s, { type: 'build', player: 0, path: [id(5, 8), id(5, 7)] });
    // Entering a capital from outside also counts.
    resetTurn(s, 0);
    giveTrack(s, 0, [id(3, 3), id(4, 3)]);
    s = act(s, { type: 'build', player: 0, path: [id(1, 1), id(0, 2)] });
    s = act(s, { type: 'build', player: 0, path: [id(1, 2), id(0, 3)] });
    expect(fail(s, { type: 'build', player: 0, path: [id(3, 3), id(2, 3)] })).toMatch(/At most 2/);
  });

  it('village accepts track from at most 2 players, town from 3', () => {
    const four = [...threePlayers, { name: 'Di', color: '#999', kind: 'ai' as const }];
    const s = playGame(four);
    giveTrack(s, 0, [id(6, 6), id(7, 6)]);
    giveTrack(s, 1, [id(7, 7), id(7, 6)]);
    giveTrack(s, 2, [id(8, 5), id(8, 6)]);
    resetTurn(s, 2);
    expect(fail(s, { type: 'build', player: 2, path: [id(8, 6), id(7, 6)] })).toMatch(/Wick.*2 players/);
    // An existing village player may add more track there.
    resetTurn(s, 0);
    const t = act(s, { type: 'build', player: 0, path: [id(7, 6), id(7, 5)] });
    expect(t.track[edgeKey(id(7, 6), id(7, 5))]).toBe(0);

    // Town Tor (5,5): three players OK, fourth refused.
    giveTrack(s, 0, [id(5, 4), id(5, 5)]);
    giveTrack(s, 1, [id(5, 6), id(5, 5)]);
    giveTrack(s, 2, [id(4, 5), id(5, 5)]);
    giveTrack(s, 3, [id(6, 4), id(6, 5)]);
    resetTurn(s, 3);
    expect(fail(s, { type: 'build', player: 3, path: [id(6, 5), id(5, 5)] })).toMatch(/Tor.*3 players/);
  });

  it('only the current player may build', () => {
    const s = playGame();
    expect(fail(s, { type: 'build', player: 1, path: [id(2, 3), id(2, 4)] })).toMatch(/not this player/);
  });

  it('rejects a path that builds nothing', () => {
    const s = playGame();
    expect(fail(s, { type: 'build', player: 0, path: [id(2, 2), id(2, 3)] })).toMatch(/already built/);
    expect(fail(s, { type: 'build', player: 0, path: [id(2, 2)] })).toMatch(/at least two/);
  });

  it('findPath build mode avoids expensive terrain and opponent track', () => {
    const s = playGame();
    const path = findPath(C, s, 0, id(2, 3), id(2, 9), 'build')!;
    expect(path[0]).toBe(id(2, 3));
    expect(path[path.length - 1]).toBe(id(2, 9));
    const r = checkBuildPath(C, { ...s, turn: { ...s.turn, spent: -100 } }, 0, path);
    expect(r.ok).toBe(true);
    // never crosses the peaks
    expect(path).not.toContain(id(2, 7));
    expect(path).not.toContain(id(3, 7));
    // opponent track is impassable
    const t = structuredClone(s);
    giveTrack(t, 1, [id(2, 3), id(2, 4)]);
    const p2 = findPath(C, t, 0, id(2, 3), id(2, 5), 'build')!;
    expect(p2[1]).not.toBe(id(2, 4));
  });
});

describe('ferries', () => {
  it('requires a port on the network, charges cost, max 2 owners', () => {
    let s = playGame(threePlayers);
    expect(fail(s, { type: 'buildFerry', player: 0, ferryId: 'sound' })).toMatch(/port/);
    giveTrack(s, 0, [id(6, 2), id(6, 1)]);
    giveTrack(s, 1, [id(5, 1), id(6, 1)]);
    giveTrack(s, 2, [id(6, 0), id(6, 1)]);
    s = act(s, { type: 'buildFerry', player: 0, ferryId: 'sound' });
    expect(s.players[0].ferries).toEqual(['sound']);
    expect(s.players[0].cash).toBe(42);
    expect(s.turn.spent).toBe(8);
    expect(fail(s, { type: 'buildFerry', player: 0, ferryId: 'sound' })).toMatch(/already own/);
    resetTurn(s, 1);
    s = act(s, { type: 'buildFerry', player: 1, ferryId: 'sound' });
    resetTurn(s, 2);
    expect(fail(s, { type: 'buildFerry', player: 2, ferryId: 'sound' })).toMatch(/2 owners/);
    expect(fail(s, { type: 'buildFerry', player: 2, ferryId: 'nope' })).toMatch(/Unknown ferry/);
  });

  it('ferry ports extend the network', () => {
    let s = playGame();
    giveTrack(s, 0, [id(6, 2), id(6, 1)]);
    s = act(s, { type: 'buildFerry', player: 0, ferryId: 'sound' });
    s = act(s, { type: 'build', player: 0, path: [id(8, 1), id(9, 1)] });
    expect(s.track[edgeKey(id(8, 1), id(9, 1))]).toBe(0);
  });

  it('respects the build budget', () => {
    const s = playGame();
    giveTrack(s, 0, [id(6, 2), id(6, 1)]);
    s.turn.spent = 15;
    expect(fail(s, { type: 'buildFerry', player: 0, ferryId: 'sound' })).toMatch(/budget/);
  });
});

describe('upgrades', () => {
  it('upgrades a freight and ends building', () => {
    let s = playGame();
    expect(legalUpgrades(C, s, 0).sort()).toEqual(['fast', 'heavy']);
    s = act(s, { type: 'upgrade', player: 0, to: 'fast' });
    expect(s.players[0].train).toBe('fast');
    expect(s.players[0].cash).toBe(30);
    expect(s.turn.upgraded).toBe(true);
    expect(fail(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] })).toMatch(/upgraded/);
    expect(fail(s, { type: 'upgrade', player: 0, to: 'express' })).toMatch(/upgraded/);
  });

  it('cannot upgrade after building, to an illegal class, or without cash', () => {
    const s = playGame();
    expect(fail(s, { type: 'upgrade', player: 0, to: 'express' })).toMatch(/cannot be upgraded/);
    const b = act(s, { type: 'build', player: 0, path: [id(2, 3), id(2, 4)] });
    expect(fail(b, { type: 'upgrade', player: 0, to: 'fast' })).toMatch(/already built/);
    const poor = structuredClone(s);
    poor.players[0].cash = 19;
    expect(fail(poor, { type: 'upgrade', player: 0, to: 'heavy' })).toMatch(/cash/);
  });

  it('can upgrade during the opening build', () => {
    const s = newGame(twoPlayers, 3);
    const t = act(s, { type: 'upgrade', player: p0(s), to: 'heavy' });
    expect(t.players[p0(s)].train).toBe('heavy');
  });
});

describe('connected capitals', () => {
  it('counts capitals linked by one network component', () => {
    const s = playGame();
    expect(connectedCapitals(C, s, 0)).toEqual([]);
    giveTrack(s, 0, [id(2, 3), id(2, 4)]);
    expect(connectedCapitals(C, s, 0)).toEqual(['alba']);
    giveTrack(s, 0, [id(4, 8), id(4, 9)]); // touches Brack, separate component
    expect(connectedCapitals(C, s, 0).length).toBe(1);
    // Link them: (2,4) -> ... -> (4,8) across the river along row 3/4.
    giveTrack(s, 0, [id(2, 4), id(3, 4), id(4, 5), id(4, 6), id(4, 7), id(4, 8)]);
    expect(connectedCapitals(C, s, 0).sort()).toEqual(['alba', 'brack']);
    // A different cluster milepost still counts as the same capital.
    expect(connectedCapitals(C, s, 1)).toEqual([]);
  });
});
