/**
 * Web Worker entry for the AI.
 *
 *   const w = new Worker('./ai/worker.js', { type: 'module' });
 *   w.postMessage({ id, contentId: state.contentId, state, player });
 *   w.onmessage = (e) => e.data  // { id, actions } or { id, error }
 */
import { getContent } from '../content/registry.ts';
import type { Action, GameState } from '../engine/index.ts';
import { chooseTurn } from './bot.ts';

export interface AiRequest {
  id: number;
  contentId: string;
  state: GameState;
  player: number;
}

export type AiResponse = { id: number; actions: Action[] } | { id: number; error: string };

/** Minimal dedicated-worker globals (the project compiles against the DOM lib only). */
interface WorkerScope {
  onmessage: ((e: { data: AiRequest }) => void) | null;
  postMessage(msg: AiResponse): void;
}

export function handleRequest(req: AiRequest): AiResponse {
  const id = req?.id ?? -1;
  try {
    const content = getContent(req.contentId) ?? (req.state?.contentId ? getContent(req.state.contentId) : undefined);
    if (!content) return { id, error: `Unknown content "${req.contentId}".` };
    return { id, actions: chooseTurn(content, req.state, req.player) };
  } catch (e) {
    return { id, error: e instanceof Error ? e.message : String(e) };
  }
}

const scope = globalThis as unknown as WorkerScope;
if (typeof (globalThis as { document?: unknown }).document === 'undefined' && 'postMessage' in scope) {
  scope.onmessage = (e) => scope.postMessage(handleRequest(e.data));
}
