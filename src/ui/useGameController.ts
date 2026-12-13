import { useCallback, useEffect, useRef, useState } from 'react';
import { applyAction } from '../engine';
import type { Action, ActionResult, GameContent, GameState } from '../engine/types';
import { aiTiming, saveGame, stepMsFor } from '../storage';
import { runAiTurn } from './ai-bridge';
import { useToast } from './components/Toasts';
import { contractById, money } from './engine-helpers';
import { mapModel } from './map/geometry';
import type { TrainAnim } from './map/draw';
import { useSettings } from './settings';

const sleep = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

/** Builds a one-line, human-readable summary of an AI turn from the actions it applied. */
function summarise(content: GameContent, before: GameState, steps: { action: Action; prev: GameState; next: GameState }[], player: number): string {
  const model = mapModel(content);
  const name = before.players[player]?.name ?? 'AI';
  const place = (id: number | null) => (id == null ? '?' : (model.cityAt.get(id)?.name ?? `milepost ${id}`));
  const goodName = (g: string) => content.goods.find((x) => x.id === g)?.name ?? g;
  let buildCost = 0;
  let buildSegs = 0;
  const parts: string[] = [];
  let movedTo: number | null = null;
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
        parts.push(d ? `delivered ${goodName(d.goodId)} → ${model.cityById.get(d.cityId)?.name ?? d.cityId} (${money(d.payout)})` : 'delivered');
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

/**
 * Owns the live GameState for one game: applies actions through the engine,
 * autosaves after every successful action, animates moves and drives AI turns.
 */
export function useGameController(content: GameContent, saveId: string, initial: GameState) {
  const [state, setState] = useState(initial);
  const [anim, setAnim] = useState<TrainAnim | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiLog, setAiLog] = useState<string[]>([]);
  const stateRef = useRef(initial);
  const skipRef = useRef(false);
  const toast = useToast();
  const [settings] = useSettings();
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const apply = useCallback(
    (action: Action, opts: { quiet?: boolean; stepMs?: number } = {}): ActionResult => {
      let res: ActionResult;
      try {
        res = applyAction(content, stateRef.current, action);
      } catch (err) {
        res = { ok: false, error: (err as Error).message || 'Something went wrong' };
      }
      if (!res.ok) {
        if (!opts.quiet) toast(res.error, 'error');
        return res;
      }
      stateRef.current = res.state;
      setState(res.state);
      const stepMs = opts.stepMs ?? stepMsFor(settingsRef.current.animationSpeed);
      if (action.type === 'move' && stepMs > 0 && action.path.length > 1) {
        setAnim({ player: action.player, path: action.path, start: performance.now(), msPerStep: stepMs });
      } else if (action.type === 'move') {
        setAnim(null);
      }
      saveGame(saveId, res.state).catch(() => toast('Autosave failed — storage may be full', 'error'));
      return res;
    },
    [content, saveId, toast],
  );

  // ------------------------------------------------------------------ AI turns
  const aiTurnRef = useRef<string | null>(null);
  const current = state.players[state.turn.player];
  const aiKey = current?.kind === 'ai' && state.phase !== 'gameOver' ? `${state.turn.number}:${state.turn.player}` : null;

  useEffect(() => {
    if (!aiKey || aiTurnRef.current === aiKey) return;
    aiTurnRef.current = aiKey;
    let cancelled = false;
    skipRef.current = false;
    const player = stateRef.current.turn.player;
    const turnNo = stateRef.current.turn.number;
    const before = stateRef.current;
    const steps: { action: Action; prev: GameState; next: GameState }[] = [];
    const stillMine = () =>
      !cancelled &&
      stateRef.current.phase !== 'gameOver' &&
      stateRef.current.turn.player === player &&
      stateRef.current.turn.number === turnNo;
    const timing = () => (skipRef.current ? { actionMs: 0, stepMs: 0 } : aiTiming(settingsRef.current.aiSpeed));
    const step = (a: Action) => {
      const prev = stateRef.current;
      const res = apply(a, { quiet: true, stepMs: timing().stepMs });
      if (res.ok) steps.push({ action: a, prev, next: res.state });
      return res;
    };

    setAiBusy(true);
    (async () => {
      await sleep(timing().actionMs);
      let actions: Action[] = [];
      try {
        actions = await runAiTurn(content, stateRef.current, player);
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
      if (steps.length) {
        const line = summarise(content, before, steps, player);
        setAiLog((l) => [line, ...l].slice(0, 30));
        toast(line, 'ai');
      }
      if (!cancelled) setAiBusy(false);
    })();
    return () => {
      cancelled = true;
      aiTurnRef.current = null;
      setAiBusy(false);
    };
  }, [aiKey, apply, content, toast]);

  const skipAi = useCallback(() => {
    skipRef.current = true;
    setAnim(null);
  }, []);

  return { state, apply, anim, aiBusy, aiLog, skipAi };
}
