/**
 * Observable game store: owns the live GameState for one game, applies actions
 * through the engine, autosaves after every successful action, animates moves
 * and drives AI turns (with replay speed, Skip and a per-turn summary).
 */
import { applyAction } from '../engine/index.ts';
import type { Action, ActionResult, GameContent, GameState } from '../engine/types.ts';
import { aiTiming, saveGame, stepMsFor } from '../storage/index.ts';
import { runAiTurn } from './ai-bridge.ts';
import { toast } from './components/toasts.ts';
import { contractById, money } from './engine-helpers.ts';
import type { TrainAnim } from './map/draw.ts';
import { mapModel } from './map/geometry.ts';
import { getSettings } from './settings.ts';

const sleep = (ms: number) => (ms > 0 ? new Promise<void>((r) => setTimeout(r, ms)) : Promise.resolve());

interface Step {
  action: Action;
  prev: GameState;
  next: GameState;
}

/** One-line, human-readable summary of an AI turn from the actions it applied. */
export function summariseTurn(content: GameContent, steps: Step[], player: number, name: string): string {
  const model = mapModel(content);
  const place = (id: number) => model.cityAt.get(id)?.name ?? `milepost ${id}`;
  const goodName = (g: string) => content.goods.find((x) => x.id === g)?.name ?? g;
  let buildCost = 0;
  let buildSegs = 0;
  let movedTo: number | null = null;
  const parts: string[] = [];
  for (const { action: a, prev, next } of steps) {
    const spent = prev.players[player].cash - next.players[player].cash;
    switch (a.type) {
      case 'build':
        buildCost += spent;
        buildSegs += a.path.length - 1;
        break;
      case 'buildFerry':
        parts.push(`built ferry ${content.map.ferries.find((f) => f.id === a.ferryId)?.name ?? a.ferryId} (${money(spent)})`);
        break;
      case 'upgrade':
        parts.push(`upgraded to ${content.rules.trains[a.to]?.name ?? a.to}`);
        break;
      case 'placeTrain':
        parts.push(`placed train at ${place(a.at)}`);
        break;
      case 'move':
        movedTo = a.path[a.path.length - 1];
        break;
      case 'pickup':
        parts.push(`picked up ${goodName(a.goodId)}`);
        break;
      case 'deliver': {
        const d = contractById(content, a.cardId)?.demands[a.demandIndex];
        parts.push(
          d ? `delivered ${goodName(d.goodId)} → ${model.cityById.get(d.cityId)?.name ?? d.cityId} (+${money(d.payout)})` : 'delivered',
        );
        break;
      }
      case 'discardHand':
        parts.push('discarded its hand');
        break;
      default:
        break;
    }
  }
  if (movedTo != null) parts.unshift(`moved to ${place(movedTo)}`);
  if (buildSegs) parts.unshift(`built ${buildSegs} segment${buildSegs === 1 ? '' : 's'} (${money(buildCost)})`);
  return `${name}: ${parts.length ? parts.join(' · ') : 'passed'}`;
}

export class GameStore {
  readonly content: GameContent;
  readonly saveId: string;
  state: GameState;
  anim: TrainAnim | null = null;
  aiBusy = false;
  aiLog: string[] = [];

  private listeners = new Set<() => void>();
  private actionListeners = new Set<(action: Action, prev: GameState, next: GameState) => void>();
  private aiKey: string | null = null;
  private skip = false;
  private disposed = false;

  constructor(content: GameContent, saveId: string, state: GameState) {
    this.content = content;
    this.saveId = saveId;
    this.state = state;
  }

  getState(): GameState {
    return this.state;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Called after every successfully applied action (human or AI), before re-render. */
  onAction(fn: (action: Action, prev: GameState, next: GameState) => void): () => void {
    this.actionListeners.add(fn);
    return () => this.actionListeners.delete(fn);
  }

  private emit() {
    for (const l of this.listeners) l();
  }

  /** Start driving AI turns (call once the screen is mounted). */
  start(): void {
    this.maybeRunAi();
  }

  dispose(): void {
    this.disposed = true;
    this.listeners.clear();
    this.actionListeners.clear();
  }

  dispatch(action: Action, opts: { quiet?: boolean; stepMs?: number } = {}): ActionResult {
    let res: ActionResult;
    try {
      res = applyAction(this.content, this.state, action);
    } catch (err) {
      res = { ok: false, error: (err as Error).message || 'Something went wrong' };
    }
    if (!res.ok) {
      if (!opts.quiet) toast(res.error, 'error');
      return res;
    }
    const prev = this.state;
    this.state = res.state;
    for (const l of this.actionListeners) {
      try {
        l(action, prev, res.state);
      } catch (err) {
        console.warn('action listener failed', err);
      }
    }
    const stepMs = opts.stepMs ?? stepMsFor(getSettings().animationSpeed);
    if (action.type === 'move') {
      this.anim =
        stepMs > 0 && action.path.length > 1
          ? { player: action.player, path: action.path, start: performance.now(), msPerStep: stepMs }
          : null;
    }
    saveGame(this.saveId, res.state).catch(() => toast('Autosave failed — storage may be full', 'error'));
    this.emit();
    this.maybeRunAi();
    return res;
  }

  /** Finish the current AI turn without delays or animation. */
  skipAi(): void {
    this.skip = true;
    this.anim = null;
    this.emit();
  }

  // ------------------------------------------------------------------ AI turns

  private maybeRunAi() {
    if (this.disposed) return;
    const s = this.state;
    const p = s.players[s.turn.player];
    if (this.aiBusy || !p || p.kind !== 'ai' || s.phase === 'gameOver') return;
    const key = `${s.turn.number}:${s.turn.player}`;
    if (this.aiKey === key) return;
    this.aiKey = key;
    this.aiBusy = true;
    // run after the current dispatch returns
    queueMicrotask(() => void this.runAi(s.turn.player, s.turn.number));
  }

  private async runAi(player: number, turnNo: number) {
    this.skip = false;
    this.emit();
    const steps: Step[] = [];
    const stillMine = () =>
      !this.disposed &&
      this.state.phase !== 'gameOver' &&
      this.state.turn.player === player &&
      this.state.turn.number === turnNo;
    const timing = () => (this.skip ? { actionMs: 0, stepMs: 0 } : aiTiming(getSettings().aiSpeed));
    const name = this.state.players[player].name;
    const step = (a: Action) => {
      const prev = this.state;
      const res = this.dispatch(a, { quiet: true, stepMs: timing().stepMs });
      if (res.ok) steps.push({ action: a, prev, next: res.state });
      return res;
    };

    await sleep(timing().actionMs);
    let actions: Action[] = [];
    try {
      actions = await runAiTurn(this.content, this.state, player);
    } catch (err) {
      console.error('AI failed', err);
      toast('AI error — ending its turn', 'error');
    }
    for (const a of actions) {
      if (!stillMine()) break;
      const res = step(a);
      if (!res.ok) {
        console.warn('AI action rejected', a, res.error);
        break;
      }
      if (a.type === 'endTurn') break;
      const t = timing();
      await sleep(Math.max(t.actionMs, a.type === 'move' ? (a.path.length - 1) * t.stepMs : 0));
    }
    if (stillMine()) {
      const res = step({ type: 'endTurn', player });
      if (!res.ok) toast(`AI could not end its turn: ${res.error}`, 'error');
    }
    if (this.disposed) return;
    if (steps.length) {
      const line = summariseTurn(this.content, steps, player, name);
      this.aiLog = [line, ...this.aiLog].slice(0, 30);
      toast(line, 'ai');
    }
    this.aiBusy = false;
    this.emit();
    this.maybeRunAi();
  }
}
