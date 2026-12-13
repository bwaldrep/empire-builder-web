import { connectedCapitals } from '../../engine/index.ts';
import type { GameContent, GameState, PlayerState } from '../../engine/types.ts';
import { playerChip } from '../components/common.ts';
import { h } from '../dom.ts';
import { money, safe } from '../engine-helpers.ts';

/** Full-screen privacy cover shown when play passes between two different humans. */
export function handOffCover(player: PlayerState, onReveal: () => void): HTMLElement {
  return h(
    'div',
    { class: 'handoff', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Pass the phone to ${player.name}` },
    h(
      'button',
      { class: 'handoff-inner', onclick: onReveal },
      h('span', { class: 'handoff-kicker' }, 'Pass the phone to'),
      h('span', { class: 'handoff-name' }, playerChip(player, player.id)),
      h('span', { class: 'handoff-cta' }, 'Tap to reveal your turn'),
      h('span', { class: 'hint' }, 'Contracts stay hidden until you tap.'),
    ),
  );
}

export function gameOverCard(
  content: GameContent,
  state: GameState,
  on: { onHome: () => void; onNew: () => void; onViewMap: () => void },
): HTMLElement {
  const winner = state.winner != null ? state.players[state.winner] : null;
  const total = content.map.cities.filter((c) => c.kind === 'capital').length;
  const rows = state.players
    .map((p) => ({ p, caps: safe(() => connectedCapitals(content, state, p.id).length, 0) }))
    .sort((a, b) => b.p.cash - a.p.cash);
  return h(
    'div',
    { class: 'overlay gameover', role: 'dialog', 'aria-modal': 'true' },
    h(
      'div',
      { class: 'sheet-card' },
      h('p', { class: 'handoff-kicker' }, 'Game over'),
      winner ? h('h1', { class: 'title-sm' }, playerChip(winner, winner.id), ' wins!') : h('h1', { class: 'title-sm' }, 'Game ended'),
      h(
        'table',
        { class: 'standings' },
        h('thead', null, h('tr', null, h('th', null, 'Player'), h('th', null, 'Cash'), h('th', null, 'Capitals'))),
        h(
          'tbody',
          null,
          rows.map(({ p, caps }) =>
            h('tr', null, h('td', null, playerChip(p, p.id, true)), h('td', null, money(p.cash)), h('td', null, `${caps}/${total}`)),
          ),
        ),
      ),
      h(
        'div',
        { class: 'stack' },
        h('button', { class: 'btn btn-primary btn-big', onclick: on.onNew }, 'New game'),
        h('div', { class: 'row-2' }, h('button', { class: 'btn', onclick: on.onViewMap }, 'View map'), h('button', { class: 'btn', onclick: on.onHome }, 'Home')),
      ),
    ),
  );
}
