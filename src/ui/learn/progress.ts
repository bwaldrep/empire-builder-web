/**
 * Atlas collection + quiz stats, persisted per content pack in IndexedDB
 * (store 'atlas', key = content pack id) and shared by every game on the device.
 * Pure merge helpers are exported for tests; the async API caches one record
 * per pack and serialises writes.
 */
import { ATLAS, idbGet, idbPut } from '../../storage/db.ts';

export interface QuizStats {
  answered: number;
  correct: number;
  streak: number;
  best: number;
}

export interface AtlasProgress {
  contentId: string;
  /** Atlas id -> unlock time (ms since epoch). */
  unlocked: Record<string, number>;
  quiz: QuizStats;
}

export function emptyProgress(contentId: string): AtlasProgress {
  return { contentId, unlocked: {}, quiz: { answered: 0, correct: 0, streak: 0, best: 0 } };
}

/** Adds ids to the collection; returns only the ids that were new. Mutates `p`. */
export function applyUnlocks(p: AtlasProgress, ids: string[], now: number): string[] {
  const fresh: string[] = [];
  for (const id of ids) {
    if (Object.prototype.hasOwnProperty.call(p.unlocked, id)) continue;
    p.unlocked[id] = now;
    fresh.push(id);
  }
  return fresh;
}

/** Records one quiz answer (streak, best streak, accuracy). Mutates `p`. */
export function applyAnswer(p: AtlasProgress, correct: boolean): QuizStats {
  const q = p.quiz;
  q.answered++;
  if (correct) {
    q.correct++;
    q.streak++;
    q.best = Math.max(q.best, q.streak);
  } else q.streak = 0;
  return q;
}

export const accuracy = (q: QuizStats): number => (q.answered ? Math.round((q.correct / q.answered) * 100) : 0);

// ------------------------------------------------------------------ persistence

const cache = new Map<string, Promise<AtlasProgress>>();
let chain: Promise<unknown> = Promise.resolve();

function normalise(contentId: string, raw: Partial<AtlasProgress> | undefined): AtlasProgress {
  const base = emptyProgress(contentId);
  if (!raw) return base;
  return { contentId, unlocked: { ...(raw.unlocked ?? {}) }, quiz: { ...base.quiz, ...(raw.quiz ?? {}) } };
}

/** The (cached) progress record for a content pack. Never rejects. */
export function loadProgress(contentId: string): Promise<AtlasProgress> {
  let p = cache.get(contentId);
  if (!p) {
    p = idbGet<AtlasProgress>(ATLAS, contentId).then(
      (raw) => normalise(contentId, raw),
      () => emptyProgress(contentId),
    );
    cache.set(contentId, p);
  }
  return p;
}

function persist(p: AtlasProgress): void {
  const snapshot = JSON.parse(JSON.stringify(p)) as AtlasProgress;
  chain = chain.then(() => idbPut(ATLAS, p.contentId, snapshot)).catch(() => undefined);
}

/** Unlock entries; resolves with the newly unlocked ids. */
export async function unlock(contentId: string, ids: string[]): Promise<string[]> {
  if (ids.length === 0) return [];
  const p = await loadProgress(contentId);
  const fresh = applyUnlocks(p, ids, Date.now());
  if (fresh.length) persist(p);
  return fresh;
}

export async function recordAnswer(contentId: string, correct: boolean): Promise<QuizStats> {
  const p = await loadProgress(contentId);
  const q = applyAnswer(p, correct);
  persist(p);
  return { ...q };
}
