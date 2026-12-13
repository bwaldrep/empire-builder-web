import type { PlayerState } from '../../engine/types';
import { PlayerChip } from '../components/PlayerChip';

/** Full-screen privacy cover between human turns in hot-seat games. */
export function HandOff({ player, onReveal }: { player: PlayerState; onReveal: () => void }) {
  return (
    <div className="handoff" role="dialog" aria-modal="true" aria-label={`Pass the phone to ${player.name}`}>
      <button className="handoff-inner" onClick={onReveal}>
        <span className="handoff-kicker">Pass the phone to</span>
        <span className="handoff-name">
          <PlayerChip name={player.name} color={player.color} seat={player.id} />
        </span>
        <span className="handoff-cta">Tap to reveal your turn</span>
        <span className="hint">Contracts stay hidden until you tap.</span>
      </button>
    </div>
  );
}
