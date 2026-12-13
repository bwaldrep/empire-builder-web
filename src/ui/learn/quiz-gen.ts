/**
 * Quiz question generator. Pure and deterministic given a seed: it uses its
 * own tiny RNG (never the game's) and builds questions ONLY from structured
 * content data (city→country, city supplies, water edges, lattice distances,
 * feature label positions, atlas stats) — never by parsing free text.
 */
import { latticeDistance } from '../../engine/index.ts';
import type { CityDef, GameContent, MilepostId } from '../../engine/types.ts';
import { atlasOf } from './atlas-data.ts';

export type QuestionKind = 'cityCountry' | 'countryCity' | 'goodSupplier' | 'nearWater' | 'nearestCapital' | 'featureCountry' | 'stat';

export interface QuizQuestion {
  kind: QuestionKind;
  prompt: string;
  /** Exactly four distinct options. */
  options: string[];
  /** Index of the correct option. */
  answer: number;
  /** Atlas entry whose summary explains the answer. */
  entryId: string;
  /** Optional small print under the prompt (e.g. "as of 2022 census"). */
  note?: string;
}

export interface QuizOptions {
  seed: number;
  /** Atlas ids the player has unlocked; questions about these are preferred. */
  unlocked?: ReadonlySet<string>;
  /** Restrict to these kinds (default: all, with stats rarer). */
  kinds?: QuestionKind[];
}

// ------------------------------------------------------------------ rng

/** mulberry32 over a local closure. */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash for building seeds from strings (save id + turn, …). */
export function hashSeed(...parts: (string | number)[]): number {
  let h = 2166136261;
  for (const ch of parts.join('|')) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type Rng = () => number;
const pickOne = <T>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];

function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Choose a subject, preferring unlocked ones (75 %) when there are any. */
function pickSubject<T>(rng: Rng, xs: readonly T[], idOf: (x: T) => string, unlocked?: ReadonlySet<string>): T | null {
  if (xs.length === 0) return null;
  if (unlocked && unlocked.size) {
    const known = xs.filter((x) => unlocked.has(idOf(x)));
    if (known.length && rng() < 0.75) return pickOne(rng, known);
  }
  return pickOne(rng, xs);
}

/** Build a 4-option question with the correct answer at a random position. */
function make(rng: Rng, kind: QuestionKind, prompt: string, correct: string, wrong: string[], entryId: string, note?: string): QuizQuestion | null {
  const distract = shuffle(rng, [...new Set(wrong)].filter((w) => w !== correct)).slice(0, 3);
  if (distract.length < 3) return null;
  const options = shuffle(rng, [correct, ...distract]);
  return { kind, prompt, options, answer: options.indexOf(correct), entryId, note };
}

// ------------------------------------------------------------------ generators

interface Ctx {
  content: GameContent;
  rng: Rng;
  unlocked?: ReadonlySet<string>;
  has: (id: string) => boolean;
  countryName: Map<string, string>;
  cities: CityDef[];
}

function cityCountry(c: Ctx): QuizQuestion | null {
  const cities = c.cities.filter((x) => x.country && c.countryName.has(x.country) && c.has(`city:${x.id}`));
  const city = pickSubject(c.rng, cities, (x) => `city:${x.id}`, c.unlocked);
  if (!city) return null;
  const right = c.countryName.get(city.country!)!;
  const wrong = [...c.countryName.entries()].filter(([id]) => id !== city.country).map(([, n]) => n);
  return make(c.rng, 'cityCountry', `Which country is ${city.name} in?`, right, wrong, `city:${city.id}`);
}

function countryCity(c: Ctx): QuizQuestion | null {
  const withCities = [...c.countryName.keys()].filter((k) => c.has(`country:${k}`) && c.cities.some((x) => x.country === k));
  const k = pickSubject(c.rng, withCities, (x) => `country:${x}`, c.unlocked);
  if (!k) return null;
  const inside = c.cities.filter((x) => x.country === k);
  const right = pickOne(c.rng, inside);
  const wrong = c.cities.filter((x) => x.country && x.country !== k).map((x) => x.name);
  return make(c.rng, 'countryCity', `Which of these cities is in ${c.countryName.get(k)}?`, right.name, wrong, `country:${k}`);
}

function goodSupplier(c: Ctx): QuizQuestion | null {
  const goods = c.content.goods.filter((g) => c.has(`good:${g.id}`) && c.cities.some((x) => x.supplies.includes(g.id)));
  const good = pickSubject(c.rng, goods, (g) => `good:${g.id}`, c.unlocked);
  if (!good) return null;
  const right = pickOne(c.rng, c.cities.filter((x) => x.supplies.includes(good.id)));
  const wrong = c.cities.filter((x) => !x.supplies.includes(good.id)).map((x) => x.name);
  return make(c.rng, 'goodSupplier', `Where can you load ${good.name}?`, right.name, wrong, `good:${good.id}`);
}

/** Lattice distance from a milepost to the nearest edge end of a water feature. */
function waterDist(content: GameContent, at: MilepostId, edges: [MilepostId, MilepostId][]): number {
  let best = Infinity;
  for (const [a, b] of edges) best = Math.min(best, latticeDistance(content.map, at, a), latticeDistance(content.map, at, b));
  return best;
}

function nearWater(c: Ctx): QuizQuestion | null {
  const water = c.content.map.water.filter((w) => c.has(`water:${w.id}`) && w.edges.length);
  if (water.length < 4) return null;
  // cities sitting right by exactly one river/lake, with at least 3 far-away alternatives
  const cands: { city: CityDef; w: (typeof water)[number]; far: string[] }[] = [];
  for (const city of c.cities) {
    const d = water.map((w) => ({ w, d: waterDist(c.content, city.milepost, w.edges) }));
    const close = d.filter((x) => x.d <= 2);
    if (close.length !== 1) continue;
    const far = d.filter((x) => x.d >= 6).map((x) => x.w.name);
    if (far.length >= 3) cands.push({ city, w: close[0].w, far });
  }
  const q = pickSubject(c.rng, cands, (x) => `water:${x.w.id}`, c.unlocked);
  if (!q) return null;
  return make(c.rng, 'nearWater', `Track out of ${q.city.name} soon meets which river or lake?`, q.w.name, q.far, `water:${q.w.id}`);
}

function nearestCapital(c: Ctx): QuizQuestion | null {
  const capitals = c.cities.filter((x) => x.kind === 'capital');
  if (capitals.length < 4) return null;
  const cands: { city: CityDef; best: CityDef; others: CityDef[] }[] = [];
  for (const city of c.cities) {
    if (city.kind === 'capital') continue;
    const ds = capitals.map((k) => ({ k, d: latticeDistance(c.content.map, city.milepost, k.milepost) })).sort((a, b) => a.d - b.d);
    // a clear winner: the runner-up must be noticeably further away
    if (ds[1].d - ds[0].d < 3) continue;
    cands.push({ city, best: ds[0].k, others: ds.slice(1).map((x) => x.k) });
  }
  const q = pickSubject(c.rng, cands, (x) => `city:${x.city.id}`, c.unlocked);
  if (!q) return null;
  return make(
    c.rng,
    'nearestCapital',
    `Which major city is nearest to ${q.city.name}?`,
    q.best.name,
    q.others.map((x) => x.name),
    `city:${q.city.id}`,
    'Major cities are the big hexagon cities on the board.',
  );
}

function featureCountry(c: Ctx): QuizQuestion | null {
  const model = c.content.map;
  if (!model.countries || !model.countryGrid) return null;
  const byChar = new Map(model.countries.map((k) => [k.char, k.id]));
  const countryAt = (id: MilepostId) => byChar.get(model.countryGrid![Math.floor(id / model.cols)]?.[id % model.cols] ?? ' ') ?? null;
  // Spread-out kinds (ranges, basins) cross many borders: skip them.
  const features = (model.features ?? []).filter((f) => f.kind !== 'range' && f.kind !== 'basin' && c.has(`feature:${f.id}`) && countryAt(f.labelAt));
  const f = pickSubject(c.rng, features, (x) => `feature:${x.id}`, c.unlocked);
  if (!f) return null;
  const home = countryAt(f.labelAt)!;
  // Distractors: countries with no land at all within 8 steps of the label (so never a partial owner).
  const near = new Set<string>();
  const rows = model.rows;
  const cols = model.cols;
  for (let id = 0; id < rows * cols; id++) {
    const k = countryAt(id);
    if (k && latticeDistance(model, id, f.labelAt) <= 8) near.add(k);
  }
  const wrong = [...c.countryName.entries()].filter(([id]) => !near.has(id)).map(([, n]) => n);
  return make(c.rng, 'featureCountry', `Which country holds part of the ${f.name}?`, c.countryName.get(home)!, wrong, `feature:${f.id}`);
}

function stat(c: Ctx): QuizQuestion | null {
  const atlas = atlasOf(c.content)!;
  const byLabel = new Map<string, { id: string; kind: string; title: string; value: string; asOf?: string }[]>();
  for (const e of atlas.entries) {
    for (const s of e.stats ?? []) {
      const list = byLabel.get(s.label) ?? [];
      list.push({ id: e.id, kind: e.kind, title: e.title, value: s.value, asOf: s.asOf });
      byLabel.set(s.label, list);
    }
  }
  const pool: { label: string; id: string; title: string; value: string; asOf?: string; others: string[] }[] = [];
  for (const [label, list] of byLabel) {
    for (const x of list) {
      // distractors: the same figure for other entries, preferring entries of the same kind
      const valuesOf = (ys: typeof list) => [...new Set(ys.filter((y) => y.id !== x.id && y.value !== x.value).map((y) => y.value))];
      const same = valuesOf(list.filter((y) => y.kind === x.kind));
      const others = same.length >= 3 ? same : valuesOf(list);
      if (others.length >= 3) pool.push({ label, ...x, others });
    }
  }
  const q = pickSubject(c.rng, pool, (x) => x.id, c.unlocked);
  if (!q) return null;
  return make(c.rng, 'stat', `What is the ${q.label.toLowerCase()} of ${q.title}?`, q.value, q.others, q.id, q.asOf ? `Figure as of ${q.asOf}.` : undefined);
}

const GENERATORS: Record<QuestionKind, (c: Ctx) => QuizQuestion | null> = {
  cityCountry,
  countryCity,
  goodSupplier,
  nearWater,
  nearestCapital,
  featureCountry,
  stat,
};

/** Relative frequency of each kind (stat questions are occasional). */
const WEIGHTS: [QuestionKind, number][] = [
  ['cityCountry', 3],
  ['goodSupplier', 3],
  ['countryCity', 2],
  ['nearestCapital', 2],
  ['nearWater', 2],
  ['featureCountry', 2],
  ['stat', 1],
];

function context(content: GameContent, rng: Rng, unlocked?: ReadonlySet<string>): Ctx | null {
  const atlas = atlasOf(content);
  if (!atlas) return null;
  return {
    content,
    rng,
    unlocked,
    has: (id) => atlas.byId.has(id),
    countryName: new Map((content.map.countries ?? []).filter((k) => atlas.byId.has(`country:${k.id}`)).map((k) => [k.id, k.name])),
    cities: content.map.cities,
  };
}

function nextQuestion(c: Ctx, kinds?: QuestionKind[], avoid?: Set<string>): QuizQuestion | null {
  const weights = WEIGHTS.filter(([k]) => !kinds || kinds.includes(k));
  for (let attempt = 0; attempt < 24; attempt++) {
    const total = weights.reduce((a, [, w]) => a + w, 0);
    let r = c.rng() * total;
    let kind = weights[0][0];
    for (const [k, w] of weights) {
      r -= w;
      if (r < 0) {
        kind = k;
        break;
      }
    }
    const q = GENERATORS[kind](c);
    if (q && !avoid?.has(q.prompt)) return q;
  }
  return null;
}

/** One question (null if the pack has no atlas or nothing could be generated). */
export function generateQuestion(content: GameContent, opts: QuizOptions): QuizQuestion | null {
  const c = context(content, makeRng(opts.seed), opts.unlocked);
  return c ? nextQuestion(c, opts.kinds) : null;
}

/** `n` questions with distinct prompts (fewer if the pack cannot supply them). */
export function generateQuiz(content: GameContent, n: number, opts: QuizOptions): QuizQuestion[] {
  const c = context(content, makeRng(opts.seed), opts.unlocked);
  if (!c) return [];
  const out: QuizQuestion[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    const q = nextQuestion(c, opts.kinds, seen);
    if (!q) continue;
    seen.add(q.prompt);
    out.push(q);
  }
  return out;
}
