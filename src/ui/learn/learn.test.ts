// Learning layer: quiz generator, atlas helpers and collection merge logic (pure, no DOM).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { meridia } from '../../content/index.ts';
import { southAmerica as C } from '../../content/south-america/index.ts';
import { C as tiny, giveTrack, playGame } from '../../engine/__fixtures__/helpers.ts';
import { id } from '../../engine/__fixtures__/tiny.ts';
import { resolveEvent } from '../../engine/cards.ts';
import { createGame, latticeDistance } from '../../engine/index.ts';
import type { GameState } from '../../engine/types.ts';
import { mapModel } from '../map/geometry.ts';
import { atlasAt, atlasOf, drawnEvents, entryMilepost, firstSentence, floodImpact, unlocksForAction } from './atlas-data.ts';
import { accuracy, applyAnswer, applyUnlocks, emptyProgress } from './progress.ts';
import { generateQuestion, generateQuiz, hashSeed, makeRng } from './quiz-gen.ts';
import type { QuestionKind } from './quiz-gen.ts';
import { quizDue } from './learn-settings.ts';

const city = (id: string) => C.map.cities.find((c) => c.id === id)!;
const cityByName = (name: string) => C.map.cities.find((c) => c.name === name)!;
const countryByName = (name: string) => C.map.countries!.find((k) => k.name === name)!;

describe('quiz generator', () => {
  it('is deterministic for a seed and varies across seeds', () => {
    const a = generateQuiz(C, 10, { seed: 42 });
    const b = generateQuiz(C, 10, { seed: 42 });
    assert.deepEqual(a, b);
    assert.equal(a.length, 10);
    assert.notDeepEqual(a, generateQuiz(C, 10, { seed: 43 }));
    assert.equal(new Set(a.map((q) => q.prompt)).size, 10, 'prompts are distinct');
  });

  it('local rng is a stable mulberry32 and hashSeed is stable', () => {
    const r = makeRng(1);
    const xs = [r(), r(), r()];
    const r2 = makeRng(1);
    assert.deepEqual([r2(), r2(), r2()], xs);
    assert.ok(xs.every((x) => x >= 0 && x < 1));
    assert.equal(hashSeed('a', 1), hashSeed('a', 1));
    assert.notEqual(hashSeed('a', 1), hashSeed('a', 2));
  });

  it('every question has 4 distinct options, one answer and a real atlas entry', () => {
    const atlas = atlasOf(C)!;
    for (let seed = 0; seed < 300; seed++) {
      const q = generateQuestion(C, { seed });
      assert.ok(q, `seed ${seed} produced a question`);
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4, q.prompt);
      assert.ok(q.answer >= 0 && q.answer < 4);
      assert.ok(atlas.byId.has(q.entryId), q.entryId);
    }
  });

  it('answers are true according to the structured map data', () => {
    const kinds: QuestionKind[] = ['cityCountry', 'countryCity', 'goodSupplier', 'nearWater', 'nearestCapital', 'featureCountry', 'stat'];
    const countryNames = new Set(C.map.countries!.map((k) => k.name));
    for (const kind of kinds) {
      const qs = generateQuiz(C, 8, { seed: 5, kinds: [kind] });
      assert.ok(qs.length > 0, `generated ${kind}`);
      for (const q of qs) {
        const right = q.options[q.answer];
        const wrong = q.options.filter((_, i) => i !== q.answer);
        if (kind === 'cityCountry') {
          const c = cityByName(q.prompt.replace('Which country is ', '').replace(' in?', ''));
          assert.equal(countryByName(right).id, c.country);
          for (const w of wrong) assert.notEqual(countryByName(w).id, c.country);
        } else if (kind === 'countryCity') {
          const k = countryByName(q.prompt.replace('Which of these cities is in ', '').replace('?', ''));
          assert.equal(cityByName(right).country, k.id);
          for (const w of wrong) assert.notEqual(cityByName(w).country, k.id);
        } else if (kind === 'goodSupplier') {
          const good = C.goods.find((g) => `good:${g.id}` === q.entryId)!;
          assert.ok(cityByName(right).supplies.includes(good.id));
          for (const w of wrong) assert.ok(!cityByName(w).supplies.includes(good.id), `${w} must not supply ${good.id}`);
        } else if (kind === 'nearestCapital') {
          const c = cityByName(q.prompt.replace('Which major city is nearest to ', '').replace('?', ''));
          const d = (name: string) => latticeDistance(C.map, c.milepost, cityByName(name).milepost);
          for (const w of wrong) assert.ok(d(right) < d(w));
          assert.equal(cityByName(right).kind, 'capital');
        } else if (kind === 'nearWater') {
          const w = C.map.water.find((x) => `water:${x.id}` === q.entryId)!;
          assert.equal(right, w.name);
        } else if (kind === 'featureCountry') {
          assert.ok(countryNames.has(right));
          const f = C.map.features!.find((x) => `feature:${x.id}` === q.entryId)!;
          const m = mapModel(C);
          assert.equal(countryByName(right).id, m.country[f.labelAt]);
        } else if (kind === 'stat') {
          const e = atlasOf(C)!.byId.get(q.entryId)!;
          assert.ok(e.stats!.some((s) => s.value === right));
        }
      }
    }
  });

  it('prefers unlocked entries', () => {
    const unlocked = new Set(['city:lima', 'good:copper', 'country:pe']);
    let hits = 0;
    for (let seed = 0; seed < 60; seed++) {
      const q = generateQuestion(C, { seed, unlocked, kinds: ['cityCountry', 'goodSupplier'] })!;
      if (unlocked.has(q.entryId)) hits++;
    }
    assert.ok(hits > 30, `hits ${hits}`);
  });

  it('returns nothing for a pack without an atlas', () => {
    assert.equal(generateQuestion(meridia, { seed: 1 }), null);
    assert.deepEqual(generateQuiz(meridia, 10, { seed: 1 }), []);
  });
});

describe('atlas helpers', () => {
  it('first sentence trims to one sentence', () => {
    assert.equal(firstSentence('One fact. Another fact.'), 'One fact.');
    assert.equal(firstSentence('No full stop'), 'No full stop');
  });

  it('tap resolution: city, then feature/water, then country', () => {
    const m = mapModel(C);
    const lima = city('lima');
    assert.equal(atlasAt(C, m.xs[lima.milepost], m.ys[lima.milepost]), 'city:lima');
    const f = C.map.features!.find((x) => !m.cityAt.has(x.labelAt))!;
    const got = atlasAt(C, m.xs[f.labelAt], m.ys[f.labelAt]);
    assert.ok(got === `feature:${f.id}` || got?.startsWith('water:'), String(got));
    const [a, b] = C.map.water[0].edges[0];
    assert.equal(atlasAt(C, (m.xs[a] + m.xs[b]) / 2, (m.ys[a] + m.ys[b]) / 2), `water:${C.map.water[0].id}`);
    assert.equal(atlasAt(meridia, 10, 10), null);
    for (const id of ['city:lima', `feature:${f.id}`, `water:${C.map.water[0].id}`, 'country:br', 'good:copper']) {
      assert.notEqual(entryMilepost(C, id), null, id);
    }
  });

  it('reports a lost capital link even when the flood card was reshuffled', () => {
    const prev = playGame();
    const flood = tiny.events.find((e) => e.effect.type === 'flood')!;
    prev.deck = prev.deck.filter((card) => card !== flood.id);
    prev.discard.push(flood.id);
    giveTrack(prev, 0, [id(2, 3), id(2, 4), id(2, 5), id(3, 5), id(4, 6), id(4, 7), id(4, 8), id(4, 9)]);
    const next = structuredClone(prev);
    assert.equal(floodImpact(tiny, prev, next), '');
    resolveEvent(tiny, next, flood, 1);
    assert.deepEqual(drawnEvents(tiny, prev, next), [flood]);
    assert.match(floodImpact(tiny, prev, next), /Ada 2 → 1/);
  });

  it('unlocks from a move, a pickup and drawn events', () => {
    const s = createGame(C, { seed: 3, players: [{ name: 'A', color: '#f00', kind: 'human' }, { name: 'B', color: '#0f0', kind: 'ai' }] });
    const lima = city('lima');
    const next: GameState = structuredClone(s);
    next.players[0].position = lima.milepost;
    const ids = unlocksForAction(C, { type: 'placeTrain', player: 0, at: lima.milepost }, s, next);
    assert.ok(ids.includes('city:lima') && ids.includes('country:pe'), ids.join());
    const supplier = C.map.cities.find((c) => c.supplies.length)!;
    next.players[0].position = supplier.milepost;
    const pick = unlocksForAction(C, { type: 'pickup', player: 0, goodId: supplier.supplies[0] }, s, next);
    assert.ok(pick.includes(`good:${supplier.supplies[0]}`) && pick.includes(`city:${supplier.id}`));
    // a move across a river edge unlocks the river
    const w = C.map.water.find((x) => x.kind === 'river')!;
    const [a, b] = w.edges[0];
    const mv = unlocksForAction(C, { type: 'move', player: 0, path: [a, b] }, s, next);
    assert.ok(mv.includes(`water:${w.id}`), mv.join());
    // drawn events
    const ev = C.events[0];
    const after: GameState = structuredClone(s);
    after.discard = [...s.discard, ev.id];
    assert.deepEqual(drawnEvents(C, s, after).map((e) => e.id), [ev.id]);
    assert.deepEqual(unlocksForAction(meridia, { type: 'placeTrain', player: 0, at: 0 }, s, next), []);
  });
});

describe('collection progress', () => {
  it('merges unlocks and tracks quiz streaks', () => {
    const p = emptyProgress('south-america');
    assert.deepEqual(applyUnlocks(p, ['city:lima', 'country:pe'], 1), ['city:lima', 'country:pe']);
    assert.deepEqual(applyUnlocks(p, ['city:lima', 'good:copper'], 2), ['good:copper']);
    assert.equal(p.unlocked['city:lima'], 1);
    applyAnswer(p, true);
    applyAnswer(p, true);
    applyAnswer(p, false);
    applyAnswer(p, true);
    assert.deepEqual(p.quiz, { answered: 4, correct: 3, streak: 1, best: 2 });
    assert.equal(accuracy(p.quiz), 75);
  });

  it('quiz frequency', () => {
    assert.equal(quizDue('off', 3), false);
    assert.equal(quizDue('every', 1), true);
    assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((i) => quizDue('every3', i)), [false, false, false, true, false, false, true]);
  });
});
