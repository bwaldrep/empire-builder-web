import type { CityDef, GameContent, GameState } from '../../engine/types';
import { contractById, money } from '../engine-helpers';
import type { DemandRef } from './ContractsPanel';

interface Props {
  content: GameContent;
  state: GameState;
  city: CityDef;
  deliverable: DemandRef[];
  onPickup: (goodId: string) => void;
  onDeliver: (d: DemandRef) => void;
}

/** Shown while the current human's train sits in a city: pickup + deliver buttons. */
export function CityStrip({ content, state, city, deliverable, onPickup, onDeliver }: Props) {
  const goods = new Map(content.goods.map((g) => [g.id, g]));
  const me = state.players[state.turn.player];
  const full = me.loads.length >= (content.rules.trains[me.train]?.capacity ?? 0);
  return (
    <div className="city-strip">
      <span className="city-name">{city.name}</span>
      <div className="city-actions">
        {deliverable.map((d) => {
          const dem = contractById(content, d.cardId)?.demands[d.demandIndex];
          if (!dem) return null;
          return (
            <button key={`${d.cardId}-${d.demandIndex}`} className="btn btn-small btn-go" onClick={() => onDeliver(d)}>
              Deliver {goods.get(dem.goodId)?.icon} {goods.get(dem.goodId)?.name} +{money(dem.payout)}
            </button>
          );
        })}
        {city.supplies.map((g) => {
          const left = state.supply[g] ?? 0;
          return (
            <button key={g} className="btn btn-small" disabled={left <= 0 || full} onClick={() => onPickup(g)}>
              {goods.get(g)?.icon} Pick up {goods.get(g)?.name ?? g} <span className="muted">({left})</span>
            </button>
          );
        })}
        {city.supplies.length === 0 && deliverable.length === 0 && <span className="muted">No goods here</span>}
      </div>
    </div>
  );
}
