/**
 * Learning settings. Kept in their own record (settings store, key 'learning')
 * so they never collide with the general Settings shape.
 */
import { idbGet, idbPut, SETTINGS } from '../../storage/db.ts';

export type QuizFrequency = 'off' | 'every' | 'every3';
/** In-game ƒ bonus per correct answer. Hidden until the engine has a bonus action (see quiz.ts TODO). */
export type QuizBonus = 'off' | '1' | '2';

export interface LearnSettings {
  /** Delivery facts, "New city" toasts and the event "What really happens" card. */
  learningToasts: boolean;
  /** Quick question before the human's turn. */
  quizFrequency: QuizFrequency;
  quizBonus: QuizBonus;
}

export const DEFAULT_LEARN: LearnSettings = { learningToasts: true, quizFrequency: 'every3', quizBonus: 'off' };

/** Set to true once the engine supports a quiz bonus action (see quiz.ts). */
export const QUIZ_BONUS_AVAILABLE = false;

let current: LearnSettings = { ...DEFAULT_LEARN };
const listeners = new Set<(s: LearnSettings) => void>();

export async function initLearnSettings(): Promise<void> {
  try {
    const s = await idbGet<Partial<LearnSettings>>(SETTINGS, 'learning');
    current = { ...DEFAULT_LEARN, ...(s ?? {}) };
  } catch {
    current = { ...DEFAULT_LEARN };
  }
}

export function getLearn(): LearnSettings {
  return current;
}

export function updateLearn(patch: Partial<LearnSettings>): void {
  current = { ...current, ...patch };
  void idbPut(SETTINGS, 'learning', current).catch(() => undefined);
  for (const l of listeners) l(current);
}

export function onLearn(fn: (s: LearnSettings) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Should a quiz question be offered at the start of this human turn? */
export function quizDue(freq: QuizFrequency, humanTurnIndex: number): boolean {
  if (freq === 'off') return false;
  if (freq === 'every') return true;
  return humanTurnIndex > 0 && humanTurnIndex % 3 === 0;
}
