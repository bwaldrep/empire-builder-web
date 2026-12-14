// Event highlight areas must match the engine's rule predicates exactly (tiny fixture map).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { act, C, fail, giveTrack, playGame, stackDeck } from '../../engine/__fixtures__/helpers.ts';
import { id, threePlayers } from '../../engine/__fixtures__/tiny.ts';
import { drawToHand } from '../../engine/cards.ts';
import {
  buildCost,
  edgeKey,
  getMapIndex,
  inBlizzard,
  inGale,
  isCityStruck,
  isFerryClosed,
  latticeDistance,
  cityMileposts,
} from '../../engine/index.ts';
import type { GameState } from '../../engine/types.ts';
import { effectHasArea, eventArea, eventLabel, removedTrack } from './event-area.ts';

const idx = getMapIndex(C.map);
const land = [...Array(idx.size).keys()].filter((m) => idx.terrain[m] !== 'none');

/** Player `drawer` draws `eventId` the way the engine does (resolved on draw). */
function drawEvent(s0: GameState, eventId: number, drawer = 0): GameState {
  const s = structuredClone(s0);
  const p = s.players[drawer];
  s.discard.push(p.hand.pop()!);
  const free = C.contracts.map((c) => c.id).find((c) => !s.players.some((q) => q.hand.includes(c)))!;
  stackDeck(s, [eventId, free]);
  drawToHand(C, s, drawer);
  return s;
}

describe('eventArea', () => {
  it('strikes: exactly the cities the engine treats as struck', () => {
    for (const cardId of [101, 102, 108]) {
      const s = drawEvent(playGame(), cardId);
      const area = eventArea(C, s, cardId)!;
      const struck = C.map.cities.filter((c) => isCityStruck(C, s, c.id)).map((c) => c.id);
      assert.deepEqual(area.cities, struck, `card ${cardId}`);
      assert.equal(area.kind, 'strike');
      assert.equal(area.mileposts.length, 0);
      assert.ok(area.bounds.length > 0);
    }
    assert.deepEqual(eventArea(C, playGame(), 108)!.cities, ['alba', 'brack'], 'Brack’s cluster reaches row 4 (North)');
    assert.deepEqual(eventArea(C, playGame(), 101)!.cities.length, C.map.cities.length);
  });

  it('flood: every crossing of the river is blocked, and washed-out track is reported', () => {
    let s = playGame();
    giveTrack(s, 0, [id(2, 3), id(2, 4), id(2, 5), id(2, 6)]);
    giveTrack(s, 1, [id(0, 4), id(0, 5)]);
    const prev = s;
    s = drawEvent(s, 103);
    const area = eventArea(C, s, 103, removedTrack(prev, s))!;
    const ash = C.map.water.find((w) => w.id === 'ash')!;
    assert.equal(area.edges.length, ash.edges.length);
    // every highlighted edge is refused by the build rule while the flood is active
    for (const [a, b] of area.edges) {
      assert.equal(buildCost(C, s, 0, a, b), null, `edge ${a}-${b} must be unbuildable`);
    }
    assert.match(fail(s, { type: 'build', player: 0, path: [id(2, 4), id(2, 5)] }), /flooded/);
    const washed = area.washedOut.map(([a, b]) => edgeKey(a, b)).sort();
    assert.deepEqual(washed, [edgeKey(id(0, 4), id(0, 5)), edgeKey(id(2, 4), id(2, 5))].sort());
    // other removals (not on the river) are ignored
    assert.equal(eventArea(C, s, 103, [edgeKey(id(5, 5), id(5, 6))])!.washedOut.length, 0);
  });

  it('blizzard: hills/peaks in the region, as inBlizzard says', () => {
    const s = drawEvent(playGame(), 104);
    const area = eventArea(C, s, 104)!;
    assert.deepEqual(area.mileposts, land.filter((m) => inBlizzard(C, s, m)));
    assert.ok(area.mileposts.length > 0);
    for (const m of area.mileposts) assert.ok(idx.terrain[m] === 'hills' || idx.terrain[m] === 'peaks');
    assert.ok(area.mileposts.includes(id(2, 7)), 'the peak where building is blocked');
  });

  it('gale: zone and closed ferries, as inGale / isFerryClosed say', () => {
    const s = drawEvent(playGame(), 105);
    const area = eventArea(C, s, 105)!;
    assert.deepEqual(area.mileposts, land.filter((m) => inGale(C, s, m)));
    assert.ok(area.mileposts.length > 0);
    assert.deepEqual(area.ferries, C.map.ferries.filter((f) => isFerryClosed(C, s, f.id)).map((f) => f.id));
    assert.deepEqual(area.ferries, ['sound']);
  });

  it('derailment: the radius around any cluster milepost, and the trains it hits', () => {
    let s = playGame(threePlayers);
    s.players[0].position = id(5, 2); // derails (see engine test)
    s.players[0].loads = ['coal'];
    s.supply.coal--;
    s.players[1].position = id(7, 6); // safe
    const before = s;
    s = drawEvent(s, 106, 2);
    const area = eventArea(C, before, 106)!;
    const centres = cityMileposts(C.map, 'alba');
    assert.deepEqual(area.capitals, ['alba']);
    for (const m of land) {
      const inside = centres.some((c) => latticeDistance(C.map, c, m) <= 2);
      assert.equal(area.mileposts.includes(m), inside, `milepost ${m}`);
    }
    // whoever the engine derailed is exactly who stands in the zone
    const derailed = s.players.filter((p) => p.skipNextTurn).map((p) => p.id);
    assert.deepEqual(area.players, derailed);
    assert.deepEqual(derailed, [0]);
  });

  it('tax has no map area', () => {
    const area = eventArea(C, playGame(), 107)!;
    assert.equal(effectHasArea(C.events.find((e) => e.id === 107)!.effect), false);
    assert.deepEqual([area.mileposts, area.edges, area.cities, area.ferries, area.bounds], [[], [], [], [], []]);
  });

  it('is independent of other active events and of expiry', () => {
    let s = drawEvent(playGame(), 104);
    s = drawEvent(s, 105, 0);
    assert.equal(s.activeEvents.length, 2);
    const both = eventArea(C, s, 105)!;
    const alone = eventArea(C, drawEvent(playGame(), 105), 105)!;
    assert.deepEqual(both.mileposts, alone.mileposts);
    s = act(s, { type: 'endTurn', player: 0 });
    assert.equal(eventArea(C, s, 1), null, 'contract ids are not events');
  });

  it('labels', () => {
    assert.deepEqual(eventLabel(C, C.events.find((e) => e.id === 103)!), { icon: '⚠', text: 'Flood · River Ash' });
    assert.equal(eventLabel(C, C.events.find((e) => e.id === 104)!).text, 'Blizzard · North');
    assert.equal(eventLabel(C, C.events.find((e) => e.id === 102)!).text, 'Strike · coastal cities');
  });
});
