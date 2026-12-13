/**
 * Bridge between the UI and the AI opponent, which runs off the main thread
 * in a module Web Worker (dist/ai/worker.js, built from src/ai/worker.ts).
 *
 * Protocol: post { id, contentId, state, player }; receive { id, actions } or
 * { id, error }. If the worker is missing, crashes or times out, the fallback
 * is a plain endTurn so the game never stalls.
 */
import type { Action, GameContent, GameState } from '../engine/types.ts';

interface Reply {
  id: number;
  actions?: Action[];
  error?: string;
}

const TIMEOUT_MS = 20000;

let worker: Worker | null = null;
let broken = false;
let nextId = 1;
const waiting = new Map<number, (r: Reply) => void>();

function getWorker(): Worker | null {
  if (broken) return null;
  if (worker) return worker;
  try {
    worker = new Worker(new URL('./ai/worker.js', document.baseURI), { type: 'module' });
  } catch (err) {
    console.warn('[ai] worker unavailable', err);
    broken = true;
    return null;
  }
  worker.onmessage = (e: MessageEvent<Reply>) => {
    const done = waiting.get(e.data?.id);
    if (done) {
      waiting.delete(e.data.id);
      done(e.data);
    }
  };
  const fail = (why: string) => {
    console.warn('[ai] worker failed:', why);
    broken = true;
    worker?.terminate();
    worker = null;
    for (const [id, done] of waiting) done({ id, error: why });
    waiting.clear();
  };
  worker.onerror = (e) => {
    e.preventDefault();
    fail(e.message || 'worker error (missing file?)');
  };
  worker.onmessageerror = () => fail('message error');
  return worker;
}

const fallback = (player: number): Action[] => [{ type: 'endTurn', player }];

export function runAiTurn(content: GameContent, state: GameState, player: number): Promise<Action[]> {
  const w = getWorker();
  if (!w) return Promise.resolve(fallback(player));
  const id = nextId++;
  return new Promise<Action[]>((resolve) => {
    const timer = setTimeout(() => {
      waiting.delete(id);
      console.warn('[ai] timed out');
      resolve(fallback(player));
    }, TIMEOUT_MS);
    waiting.set(id, (r) => {
      clearTimeout(timer);
      if (r.error || !Array.isArray(r.actions)) {
        if (r.error) console.warn('[ai] error:', r.error);
        resolve(fallback(player));
      } else resolve(r.actions);
    });
    w.postMessage({ id, contentId: state.contentId ?? content.map.id, state, player });
  });
}
