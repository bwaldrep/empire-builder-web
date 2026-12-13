/**
 * Thin, defensive wrappers around the engine's read-only helpers. The UI asks
 * the engine for every rule decision; these only guard against a helper
 * throwing so a rendering pass can never crash the game screen.
 */
import type { ContractCard, GameContent } from '../engine/types.ts';

export function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch (err) {
    console.warn('[engine helper failed]', err);
    return fallback;
  }
}

const contractCache = new WeakMap<GameContent, Map<number, ContractCard>>();
export function contractById(content: GameContent, id: number): ContractCard | undefined {
  let m = contractCache.get(content);
  if (!m) {
    m = new Map(content.contracts.map((c) => [c.id, c]));
    contractCache.set(content, m);
  }
  return m.get(id);
}

export const money = (n: number) => `ƒ${n}M`;
