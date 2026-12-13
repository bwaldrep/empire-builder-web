import type { GameContent, GameState } from '../../engine/types';
import { mapModel } from '../map/geometry';

interface Props {
  content: GameContent;
  state: GameState;
  viewer: number | null;
  canAct: boolean;
  onDump: (goodId: string) => void;
  onLocate: () => void;
}

export function TrainPanel({ content, state, viewer, canAct, onDump, onLocate }: Props) {
  const pid = viewer ?? state.turn.player;
  const me = state.players[pid];
  const spec = content.rules.trains[me.train];
  const goods = new Map(content.goods.map((g) => [g.id, g]));
  const model = mapModel(content);
  const here = me.position != null ? model.cityAt.get(me.position) : undefined;
  const isTurn = pid === state.turn.player;
  const movesLeft = Math.max(0, state.turn.speed - state.turn.moved);
  return (
    <div className="pad train">
      <div className="kv">
        <span>Train</span>
        <b>{spec?.name ?? me.train}</b>
      </div>
      <div className="kv">
        <span>Speed · capacity</span>
        <b>
          {spec?.speed} · {spec?.capacity}
        </b>
      </div>
      {isTurn && state.phase === 'play' && (
        <div className="kv">
          <span>Moves left this turn</span>
          <b>
            {movesLeft} / {state.turn.speed}
          </b>
        </div>
      )}
      <div className="kv">
        <span>Location</span>
        <b>
          {me.position == null ? 'Not placed yet' : here ? here.name : `Milepost ${me.position}`}{' '}
          {me.position != null && (
            <button className="link" onClick={onLocate}>
              locate
            </button>
          )}
        </b>
      </div>
      {me.ferryPending && <p className="hint">On a ferry — next turn starts across the water at half speed.</p>}
      {me.skipNextTurn && <p className="warn">Derailed: this player loses their next turn.</p>}
      <h3 className="section-label">
        Loads ({me.loads.length}/{spec?.capacity ?? '?'})
      </h3>
      <ul className="loads">
        {me.loads.map((g, i) => (
          <li key={i} className="load">
            <span aria-hidden>{goods.get(g)?.icon ?? '•'}</span> {goods.get(g)?.name ?? g}
            {canAct && here && (
              <button className="btn btn-small" onClick={() => onDump(g)}>
                Dump
              </button>
            )}
          </li>
        ))}
        {Array.from({ length: Math.max(0, (spec?.capacity ?? 0) - me.loads.length) }).map((_, i) => (
          <li key={`e${i}`} className="load empty">
            empty slot
          </li>
        ))}
      </ul>
    </div>
  );
}
