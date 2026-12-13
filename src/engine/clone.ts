/**
 * Fast deep copy of a GameState for the reducer (replaces structuredClone,
 * which dominated applyAction's cost).
 *
 * GameState is plain JSON by contract. Two fields get special handling:
 *  - `track` maps edge keys to numbers, so a shallow spread is a full copy;
 *  - `log` entries are never mutated once written (the engine only appends and
 *    trims), so the array is copied but the entries are shared.
 * Everything else (including fields added later) is deep-copied generically.
 */
import type { GameState } from './types.ts';

function clonePlain<T>(v: T): T {
  if (typeof v !== 'object' || v === null) return v;
  if (Array.isArray(v)) {
    const n = v.length;
    const out = new Array(n);
    for (let i = 0; i < n; i++) out[i] = clonePlain(v[i]);
    return out as T;
  }
  const out: Record<string, unknown> = {};
  for (const k in v) out[k] = clonePlain((v as Record<string, unknown>)[k]);
  return out as T;
}

export function cloneState(state: GameState): GameState {
  const out: Record<string, unknown> = {};
  for (const k in state) {
    const v = (state as unknown as Record<string, unknown>)[k];
    if (k === 'track' && v && typeof v === 'object') out[k] = { ...(v as Record<string, number>) };
    else if (k === 'log' && Array.isArray(v)) out[k] = v.slice();
    else out[k] = clonePlain(v);
  }
  return out as unknown as GameState;
}
