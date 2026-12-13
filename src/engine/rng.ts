/**
 * Seeded randomness (mulberry32). The generator state lives in `state.rng`
 * (a 32-bit integer) so saves/replays are fully deterministic.
 */

export interface RngHolder {
  rng: number;
}

/** Normalise any number into a valid 32-bit generator state. */
export function seedToRng(seed: number): number {
  return (Math.floor(Math.abs(seed)) % 4294967296) | 0;
}

/** Returns a float in [0, 1) and advances `holder.rng`. */
export function nextRandom(holder: RngHolder): number {
  let t = (holder.rng = (holder.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Integer in [0, n). */
export function randomInt(holder: RngHolder, n: number): number {
  return Math.floor(nextRandom(holder) * n);
}

/** Fisher–Yates shuffle in place; returns the same array. */
export function shuffleInPlace<T>(holder: RngHolder, arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(holder, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}
