import type { GameContent, GameState } from '../../engine/types';
import { contractById, money } from '../engine-helpers';
import { mapModel } from '../map/geometry';

export interface DemandRef {
  cardId: number;
  demandIndex: number;
}

interface Props {
  content: GameContent;
  state: GameState;
  viewer: number | null;
  deliverable: DemandRef[];
  selected: DemandRef | null;
  onSelect: (d: DemandRef | null) => void;
  onFocusCity: (cityId: string) => void;
}

export function ContractsPanel({ content, state, viewer, deliverable, selected, onSelect, onFocusCity }: Props) {
  if (viewer == null) return <p className="hint pad">Contracts are hidden while the AI plays.</p>;
  const me = state.players[viewer];
  const model = mapModel(content);
  const goods = new Map(content.goods.map((g) => [g.id, g]));
  return (
    <div className="contracts">
      {me.hand.map((cardId) => {
        const card = contractById(content, cardId);
        if (!card) return null;
        return (
          <div key={cardId} className="contract-card">
            {card.demands.map((d, idx) => {
              const good = goods.get(d.goodId);
              const city = model.cityById.get(d.cityId);
              const isSel = selected?.cardId === cardId && selected.demandIndex === idx;
              const canDeliver = deliverable.some((x) => x.cardId === cardId && x.demandIndex === idx);
              const carrying = me.loads.includes(d.goodId);
              const suppliers = model.suppliers.get(d.goodId) ?? [];
              return (
                <div key={idx} className={`demand${isSel ? ' sel' : ''}${canDeliver ? ' ready' : ''}`}>
                  <button
                    className="demand-main"
                    onClick={() => onSelect(isSel ? null : { cardId, demandIndex: idx })}
                    aria-pressed={isSel}
                  >
                    <span className="demand-good" aria-hidden>
                      {good?.icon ?? '•'}
                    </span>
                    <span className="demand-text">
                      <b>{good?.name ?? d.goodId}</b> → {city?.name ?? d.cityId}
                    </span>
                    <span className="demand-pay">{money(d.payout)}</span>
                  </button>
                  {(canDeliver || carrying) && (
                    <span className={`badge${canDeliver ? ' badge-go' : ''}`}>{canDeliver ? 'Deliver here!' : 'On train'}</span>
                  )}
                  {isSel && (
                    <div className="demand-detail">
                      <div>
                        Supplied by:{' '}
                        {suppliers.length ? (
                          suppliers.map((c, i) => (
                            <span key={c.id}>
                              {i > 0 && ', '}
                              <button className="link" onClick={() => onFocusCity(c.id)}>
                                {c.name}
                              </button>
                            </span>
                          ))
                        ) : (
                          <i>nowhere</i>
                        )}{' '}
                        <span className="muted">({state.supply[d.goodId] ?? 0} left in supply)</span>
                      </div>
                      <button className="link" onClick={() => onFocusCity(d.cityId)}>
                        Show {city?.name ?? 'city'} on map
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
      {me.hand.length === 0 && <p className="hint pad">No contracts in hand.</p>}
    </div>
  );
}
