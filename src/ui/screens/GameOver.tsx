import type { GameContent, GameState } from '../../engine/types';
import { connectedCapitals } from '../../engine';
import { PlayerChip } from '../components/PlayerChip';
import { money, safe } from '../engine-helpers';

interface Props {
  content: GameContent;
  state: GameState;
  onHome: () => void;
  onNew: () => void;
  onViewMap: () => void;
}

export function GameOver({ content, state, onHome, onNew, onViewMap }: Props) {
  const winner = state.winner != null ? state.players[state.winner] : null;
  const capitalsTotal = content.map.cities.filter((c) => c.kind === 'capital').length;
  const rows = state.players
    .map((p) => ({ p, caps: safe(() => connectedCapitals(content, state, p.id).length, 0) }))
    .sort((a, b) => b.p.cash - a.p.cash);
  return (
    <div className="overlay gameover" role="dialog" aria-modal="true">
      <div className="sheet-card">
        <p className="handoff-kicker">Game over</p>
        {winner ? (
          <h1 className="title-sm">
            <PlayerChip name={winner.name} color={winner.color} seat={winner.id} /> wins!
          </h1>
        ) : (
          <h1 className="title-sm">Game ended</h1>
        )}
        <table className="standings">
          <thead>
            <tr>
              <th>Player</th>
              <th>Cash</th>
              <th>Capitals</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, caps }) => (
              <tr key={p.id}>
                <td>
                  <PlayerChip name={p.name} color={p.color} seat={p.id} kind={p.kind} small />
                </td>
                <td>{money(p.cash)}</td>
                <td>
                  {caps}/{capitalsTotal}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="stack">
          <button className="btn btn-primary btn-big" onClick={onNew}>
            New game
          </button>
          <div className="row-2">
            <button className="btn" onClick={onViewMap}>
              View map
            </button>
            <button className="btn" onClick={onHome}>
              Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
