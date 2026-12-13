import { connectedCapitals } from '../../engine';
import type { GameContent, GameState } from '../../engine/types';
import { PlayerChip } from '../components/PlayerChip';
import { money, safe } from '../engine-helpers';

export function LogPanel({ content, state }: { content: GameContent; state: GameState }) {
  const capitals = content.map.cities.filter((c) => c.kind === 'capital').length;
  const log = state.log.slice(-150).reverse();
  return (
    <div className="pad">
      <table className="standings">
        <thead>
          <tr>
            <th>Player</th>
            <th>Cash</th>
            <th>Capitals</th>
          </tr>
        </thead>
        <tbody>
          {state.players.map((p) => (
            <tr key={p.id} className={p.id === state.turn.player ? 'cur' : ''}>
              <td>
                <PlayerChip name={p.name} color={p.color} seat={p.id} kind={p.kind} small />
              </td>
              <td>{money(p.cash)}</td>
              <td>
                {safe(() => connectedCapitals(content, state, p.id).length, 0)}/{capitals}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint">
        Win: {money(content.rules.winCash)} and {content.rules.winCapitals} of {capitals} capitals linked.
      </p>
      <ol className="log">
        {log.map((e, i) => {
          const p = e.player != null ? state.players[e.player] : null;
          return (
            <li key={i}>
              <span className="log-dot" style={{ background: p?.color ?? 'transparent' }} />
              <span className="muted">T{e.turn}</span> {e.text}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
