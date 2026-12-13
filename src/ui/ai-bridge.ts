/**
 * Bridge between the UI and the AI opponent.
 *
 * The real bot will run off the main thread in a Web Worker (src/ai/worker.ts)
 * and return the full list of actions for one turn; the UI then replays them
 * one by one through `applyAction` so humans can watch.
 *
 * Intended worker wiring (once src/ai/worker.ts exists):
 *
 *   const worker = new Worker(new URL('../ai/worker.ts', import.meta.url), { type: 'module' });
 *   worker.postMessage({ id, content, state, player });
 *   worker.onmessage = (e) => resolve(e.data.actions);
 *
 * Until then this placeholder just ends the turn so game flow works end to end.
 */
import type { Action, GameContent, GameState } from '../engine/types.ts';

export async function runAiTurn(content: GameContent, state: GameState, player: number): Promise<Action[]> {
  void content;
  void state;
  return [{ type: 'endTurn', player }];
}
