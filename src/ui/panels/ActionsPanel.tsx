import type { GameContent, GameState, TrainType } from '../../engine/types';
import { ConfirmButton } from '../components/ConfirmButton';
import { money } from '../engine-helpers';

export type Mode = 'build' | 'move';

interface Props {
  content: GameContent;
  state: GameState;
  canAct: boolean;
  mode: Mode;
  lock: 'initial' | 'place' | null;
  onMode: (m: Mode) => void;
  onUpgrade: (to: TrainType) => void;
  onDiscard: () => void;
  onEndTurn: () => void;
}

export function ActionsPanel({ content, state, canAct, mode, lock, onMode, onUpgrade, onDiscard, onEndTurn }: Props) {
  const me = state.players[state.turn.player];
  const rules = content.rules;
  const budgetLeft = Math.max(0, rules.buildBudgetPerTurn - state.turn.spent);
  const movesLeft = Math.max(0, state.turn.speed - state.turn.moved);
  const spec = rules.trains[me.train];
  const round = state.initialIndex < state.players.length ? 1 : 2;
  return (
    <div className="pad actions">
      {lock === 'initial' ? (
        <p className="banner">
          <b>Build only</b> — opening round {round} of {rules.initialBuildTurns}. Start from a capital; tap a start milepost,
          then a destination.
        </p>
      ) : lock === 'place' ? (
        <p className="banner">
          <b>Place your train</b> — tap any city on your track.
        </p>
      ) : (
        <div className="seg seg-wide" role="group" aria-label="Map mode">
          <button className={mode === 'move' ? 'on' : ''} disabled={!canAct} onClick={() => onMode('move')}>
            Move · {movesLeft} left
          </button>
          <button className={mode === 'build' ? 'on' : ''} disabled={!canAct} onClick={() => onMode('build')}>
            Build · {money(budgetLeft)} left
          </button>
        </div>
      )}
      <p className="hint">
        {mode === 'build' || lock === 'initial'
          ? 'Build: tap a start milepost (a capital or your track), then a destination. Building ends movement for this turn.'
          : lock === 'place'
            ? 'Your train can start at any city your track reaches.'
            : 'Move: tap a destination on track. Using an opponent’s track costs a fee.'}
      </p>
      {state.phase === 'play' && spec && spec.upgradesTo.length > 0 && (
        <>
          <h3 className="section-label">Upgrade train ({money(rules.upgradeCost)}, uses this turn’s build)</h3>
          <div className="stack">
            {spec.upgradesTo.map((t) => {
              const s = rules.trains[t];
              return (
                <ConfirmButton key={t} className="btn" disabled={!canAct} onConfirm={() => onUpgrade(t)}>
                  {s.name} — speed {s.speed}, capacity {s.capacity}
                </ConfirmButton>
              );
            })}
          </div>
        </>
      )}
      <h3 className="section-label">Turn</h3>
      <div className="row-2">
        {state.phase === 'play' && (
          <ConfirmButton className="btn" disabled={!canAct} confirmLabel="Discard all 3?" onConfirm={onDiscard}>
            Discard hand
          </ConfirmButton>
        )}
        <button className="btn btn-primary" disabled={!canAct} onClick={onEndTurn}>
          End turn
        </button>
      </div>
    </div>
  );
}
