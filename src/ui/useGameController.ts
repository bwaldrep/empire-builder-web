import { useCallback, useEffect, useRef, useState } from 'react';
import { applyAction } from '../engine';
import type { Action, ActionResult, GameContent, GameState } from '../engine/types';
import { saveGame, speedTiming } from '../storage';
import { runAiTurn } from './ai-bridge';
import { useToast } from './components/Toasts';
import type { TrainAnim } from './map/draw';
import { useSettings } from './settings';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Owns the live GameState for one game: applies actions through the engine,
 * autosaves after every successful action, animates moves and drives AI turns.
 */
export function useGameController(content: GameContent, saveId: string, initial: GameState) {
  const [state, setState] = useState(initial);
  const [anim, setAnim] = useState<TrainAnim | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const stateRef = useRef(initial);
  const toast = useToast();
  const [settings] = useSettings();
  const timingRef = useRef(speedTiming(settings.animationSpeed));
  timingRef.current = speedTiming(settings.animationSpeed);

  const apply = useCallback(
    (action: Action, quiet = false): ActionResult => {
      let res: ActionResult;
      try {
        res = applyAction(content, stateRef.current, action);
      } catch (err) {
        res = { ok: false, error: (err as Error).message || 'Something went wrong' };
      }
      if (!res.ok) {
        if (!quiet) toast(res.error, 'error');
        return res;
      }
      stateRef.current = res.state;
      setState(res.state);
      const { stepMs } = timingRef.current;
      if (action.type === 'move' && stepMs > 0 && action.path.length > 1) {
        setAnim({ player: action.player, path: action.path, start: performance.now(), msPerStep: stepMs });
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
    const player = stateRef.current.turn.player;
    const turnNo = stateRef.current.turn.number;
    const stillMine = () =>
      !cancelled &&
      stateRef.current.phase !== 'gameOver' &&
      stateRef.current.turn.player === player &&
      stateRef.current.turn.number === turnNo;

    setAiBusy(true);
    (async () => {
      await sleep(timingRef.current.aiDelayMs);
      let actions: Action[] = [];
      try {
        actions = await runAiTurn(content, stateRef.current, player);
      } catch (err) {
        console.error('AI failed', err);
        toast('AI error — ending its turn', 'error');
      }
      for (const a of actions) {
        if (!stillMine()) break;
        const res = apply(a, true);
        if (!res.ok) {
          console.warn('AI action rejected', a, res.error);
          break;
        }
        const { aiDelayMs, stepMs } = timingRef.current;
        await sleep(Math.max(aiDelayMs, a.type === 'move' ? (a.path.length - 1) * stepMs : 0));
      }
      if (stillMine()) {
        const res = apply({ type: 'endTurn', player }, true);
        if (!res.ok) toast(`AI could not end its turn: ${res.error}`, 'error');
      }
      if (!cancelled) setAiBusy(false);
    })();
    return () => {
      cancelled = true;
      aiTurnRef.current = null;
      setAiBusy(false);
    };
  }, [aiKey, apply, content, toast]);

  return { state, apply, anim, aiBusy };
}
