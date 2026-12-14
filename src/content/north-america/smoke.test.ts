// Smoke test: the real engine runs a few dozen random legal actions on the
// North America board without errors and without breaking invariants.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAction, checkBuildPath, createGame, deliverableDemands, findPath, getMapIndex, latticeDistance,
  networkNodes, pickupableGoods, reachable, trainPlacements,
} from '../../engine/index.ts';
import { nextRandom, randomInt } from '../../engine/rng.ts';
import type { Action, GameState } from '../../engine/types.ts';
import { northAmerica as C } from './index.ts';

const players = [
  { name: 'Ana', color: '#F2A93B', kind: 'human' as const },
  { name: 'Bruno', color: '#62B8EE', kind: 'ai' as const },
  { name: 'Carla', color: '#2FBF91', kind: 'ai' as const },
];
const pick = <T>(rng: { rng: number }, xs: T[]): T => xs[randomInt(rng, xs.length)];

function candidates(s: GameState, rng: { rng: number }): Action[] {
  const p = s.turn.player;
  const pl = s.players[p];
  const out: Action[] = [{ type: 'endTurn', player: p }];
  const idx = getMapIndex(C.map);
  // build: from the network or a capital towards a random land milepost nearby
  const nodes = [...networkNodes(C, s, p)];
  const caps = C.map.cities.filter((c) => c.kind === 'capital').flatMap((c) => idx.cityMileposts.get(c.id)!);
  const start = nodes.length && nextRandom(rng) < 0.8 ? pick(rng, nodes) : pick(rng, caps);
  const near: number[] = [];
  for (let m = 0; m < idx.size; m++) if (idx.terrain[m] !== 'none' && latticeDistance(C.map, start, m) <= 4) near.push(m);
  const path = findPath(C, s, p, start, pick(rng, near), 'build');
  if (path) {
    for (let len = path.length; len >= 2; len--) {
      // listed twice: building is the main thing to exercise on a new map
      if (checkBuildPath(C, s, p, path.slice(0, len)).ok) { out.push({ type: 'build', player: p, path: path.slice(0, len) }, { type: 'build', player: p, path: path.slice(0, len) }); break; }
    }
  }
  if (s.phase === 'play') {
    if (pl.position === null) {
      const spots = trainPlacements(C, s, p);
      if (spots.length) out.push({ type: 'placeTrain', player: p, at: pick(rng, spots) });
    } else {
      for (const d of deliverableDemands(C, s, p)) out.push({ type: 'deliver', player: p, cardId: d.cardId, demandIndex: d.demandIndex });
      for (const g of pickupableGoods(C, s, p)) out.push({ type: 'pickup', player: p, goodId: g });
      const reach = [...reachable(C, s, p).keys()].filter((m) => m !== pl.position);
      if (reach.length) {
        const mv = findPath(C, s, p, pl.position, pick(rng, reach), 'move');
        if (mv) out.push({ type: 'move', player: p, path: mv });
      }
    }
    for (const f of C.map.ferries) out.push({ type: 'buildFerry', player: p, ferryId: f.id });
  }
  return out;
}

describe('North America smoke test', () => {
  for (const seed of [1, 2, 3]) {
    it(`seed ${seed}: 80 random actions keep the game consistent`, () => {
      const rng = { rng: seed * 104729 + 7 };
      let s = createGame(C, { seed, players });
      assert.equal(s.contentId, 'north-america');
      let applied = 0;
      const kinds = new Set<string>();
      for (let i = 0; i < 80 && s.phase !== 'gameOver'; i++) {
        const action = pick(rng, candidates(s, rng));
        const res = applyAction(C, s, action);
        if (!res.ok) {
          assert.ok(res.error.length > 0);
          continue;
        }
        s = res.state;
        applied++;
        kinds.add(action.type);
        for (const p of s.players) assert.ok(p.cash >= 0, `${p.name} cash`);
        for (const g of C.goods) {
          const carried = s.players.reduce((n, p) => n + p.loads.filter((x) => x === g.id).length, 0);
          assert.equal(s.supply[g.id] + carried, g.supply, `supply of ${g.id}`);
        }
      }
      assert.ok(applied >= 30, `applied ${applied}`);
      assert.ok(kinds.has('build') && kinds.has('endTurn'), [...kinds].join(','));
      assert.deepEqual(JSON.parse(JSON.stringify(s)), s, 'plain JSON');
    });
  }
});
