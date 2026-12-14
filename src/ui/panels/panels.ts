/** Bottom-sheet panels. Each is a pure function of (content, state, ui props) -> element. */
import { connectedCapitals, winCashOf } from '../../engine/index.ts';
import type { CityDef, GameContent, GameState, TrainType } from '../../engine/types.ts';
import { confirmButton, playerChip } from '../components/common.ts';
import { h } from '../dom.ts';
import { contractById, money, safe } from '../engine-helpers.ts';
import { mapModel } from '../map/geometry.ts';

export interface DemandRef {
  cardId: number;
  demandIndex: 0 | 1 | 2;
}

const goodsOf = (content: GameContent) => new Map(content.goods.map((g) => [g.id, g]));

// ------------------------------------------------------------------ contracts

export function contractsPanel(o: {
  content: GameContent;
  state: GameState;
  viewer: number | null;
  deliverable: DemandRef[];
  selected: DemandRef | null;
  onSelect: (d: DemandRef | null) => void;
  onFocusCity: (cityId: string) => void;
  /** Open an atlas card (packs with an atlas only). */
  onLearn?: (atlasId: string) => void;
}): HTMLElement {
  const { content, state, viewer, deliverable, selected } = o;
  if (viewer == null) return h('p', { class: 'hint pad' }, 'Contracts are hidden while the AI plays.');
  const me = state.players[viewer];
  const model = mapModel(content);
  const goods = goodsOf(content);
  return h(
    'div',
    { class: 'contracts' },
    me.hand.length > 0 &&
      h(
        'p',
        { class: 'hint contracts-intro' },
        `${me.hand.length} contract cards. Each offers 3 options: deliver ONE and the whole card is replaced by a new one.`,
      ),
    me.hand.map((cardId, cardNo) => {
      const card = contractById(content, cardId);
      if (!card) return null;
      return h(
        'div',
        { class: 'contract-card', role: 'group', 'aria-label': `Contract card ${cardNo + 1}: choose one of three` },
        h('div', { class: 'contract-head' }, h('span', null, `Card ${cardNo + 1}`), h('span', { class: 'muted' }, 'pick one')),
        card.demands.map((d, i) => {
          const idx = i as 0 | 1 | 2;
          const good = goods.get(d.goodId);
          const city = model.cityById.get(d.cityId);
          const isSel = selected?.cardId === cardId && selected.demandIndex === idx;
          const canDeliver = deliverable.some((x) => x.cardId === cardId && x.demandIndex === idx);
          const carrying = me.loads.includes(d.goodId);
          const suppliers = model.suppliers.get(d.goodId) ?? [];
          return [
            i > 0 && h('div', { class: 'demand-or', 'aria-hidden': 'true' }, 'or'),
            h(
            'div',
            { class: `demand${isSel ? ' sel' : ''}${canDeliver ? ' ready' : ''}` },
            h(
              'button',
              { class: 'demand-main', 'aria-pressed': String(isSel), onclick: () => o.onSelect(isSel ? null : { cardId, demandIndex: idx }) },
              h('span', { class: 'demand-good', 'aria-hidden': 'true' }, good?.icon ?? '•'),
              h('span', { class: 'demand-text' }, h('b', null, good?.name ?? d.goodId), ` → ${city?.name ?? d.cityId}`),
              h('span', { class: 'demand-pay' }, money(d.payout)),
            ),
            (canDeliver || carrying) && h('span', { class: `badge${canDeliver ? ' badge-go' : ''}` }, canDeliver ? 'Deliver here!' : 'On train'),
            isSel &&
              h(
                'div',
                { class: 'demand-detail' },
                h(
                  'div',
                  null,
                  'Supplied by: ',
                  suppliers.length
                    ? suppliers.map((c, j) => [j > 0 ? ', ' : '', h('button', { class: 'link', onclick: () => o.onFocusCity(c.id) }, c.name)])
                    : h('i', null, 'nowhere'),
                  ' ',
                  h('span', { class: 'muted' }, `(${state.supply[d.goodId] ?? 0} left in supply)`),
                ),
                h('button', { class: 'link', onclick: () => o.onFocusCity(d.cityId) }, `Show ${city?.name ?? 'city'} on map`),
                o.onLearn &&
                  h(
                    'div',
                    { class: 'learn-row' },
                    h('button', { class: 'info-chip', onclick: () => o.onLearn!(`good:${d.goodId}`) }, h('span', { class: 'info-i', 'aria-hidden': 'true' }, 'i'), ` About ${good?.name ?? d.goodId}`),
                    h('button', { class: 'info-chip', onclick: () => o.onLearn!(`city:${d.cityId}`) }, h('span', { class: 'info-i', 'aria-hidden': 'true' }, 'i'), ` About ${city?.name ?? d.cityId}`),
                  ),
              ),
            ),
          ];
        }),
      );
    }),
    me.hand.length === 0 && h('p', { class: 'hint pad' }, 'No contracts in hand.'),
  );
}

// ---------------------------------------------------------------------- train

export function trainPanel(o: {
  content: GameContent;
  state: GameState;
  viewer: number | null;
  canAct: boolean;
  onDump: (goodId: string) => void;
  onLocate: () => void;
}): HTMLElement {
  const { content, state } = o;
  const pid = o.viewer ?? state.turn.player;
  const me = state.players[pid];
  const spec = content.rules.trains[me.train];
  const goods = goodsOf(content);
  const here = me.position != null ? mapModel(content).cityAt.get(me.position) : undefined;
  const isTurn = pid === state.turn.player;
  const movesLeft = Math.max(0, state.turn.speed - state.turn.moved);
  const kv = (k: string, ...v: (Node | string | false | null)[]) => h('div', { class: 'kv' }, h('span', null, k), h('b', null, ...v));
  const cap = spec?.capacity ?? 0;
  return h(
    'div',
    { class: 'pad train' },
    kv('Train', spec?.name ?? me.train),
    kv('Speed · capacity', `${spec?.speed} · ${cap}`),
    isTurn && state.phase === 'play' && kv('Moves left this turn', `${movesLeft} / ${state.turn.speed}`),
    kv(
      'Location',
      me.position == null ? 'Not placed yet' : here ? here.name : `Milepost ${me.position}`,
      me.position != null && ' ',
      me.position != null && h('button', { class: 'link', onclick: o.onLocate }, 'locate'),
    ),
    me.ferryPending && h('p', { class: 'hint' }, 'On a ferry — next turn starts across the water at half speed.'),
    me.skipNextTurn && h('p', { class: 'warn' }, 'Derailed: this player loses their next turn.'),
    h('h3', { class: 'section-label' }, `Loads (${me.loads.length}/${cap})`),
    h(
      'ul',
      { class: 'loads' },
      me.loads.map((g) =>
        h(
          'li',
          { class: 'load' },
          h('span', { 'aria-hidden': 'true' }, goods.get(g)?.icon ?? '•'),
          ` ${goods.get(g)?.name ?? g}`,
          o.canAct && here && h('button', { class: 'btn btn-small', onclick: () => o.onDump(g) }, 'Dump'),
        ),
      ),
      Array.from({ length: Math.max(0, cap - me.loads.length) }, () => h('li', { class: 'load empty' }, 'empty slot')),
    ),
  );
}

// -------------------------------------------------------------------- actions

export type Mode = 'build' | 'move';

export function actionsPanel(o: {
  content: GameContent;
  state: GameState;
  canAct: boolean;
  mode: Mode;
  lock: 'initial' | 'place' | null;
  onMode: (m: Mode) => void;
  onUpgrade: (to: TrainType) => void;
  onDiscard: () => void;
  onEndTurn: () => void;
}): HTMLElement {
  const { content, state, canAct, mode, lock } = o;
  const me = state.players[state.turn.player];
  const rules = content.rules;
  const budgetLeft = Math.max(0, rules.buildBudgetPerTurn - state.turn.spent);
  const movesLeft = Math.max(0, state.turn.speed - state.turn.moved);
  const spec = rules.trains[me.train];
  const round = state.initialIndex < state.players.length ? 1 : 2;
  return h(
    'div',
    { class: 'pad actions' },
    lock === 'initial'
      ? h('p', { class: 'banner' }, h('b', null, 'Build only'), ` — opening round ${round} of ${rules.initialBuildTurns}. Start from a capital: tap a start milepost, then a destination.`)
      : lock === 'place'
        ? h('p', { class: 'banner' }, h('b', null, 'Place your train'), ' — tap any city on your track.')
        : h(
            'div',
            { class: 'seg seg-wide', role: 'group', 'aria-label': 'Map mode' },
            h('button', { class: mode === 'move' ? 'on' : '', disabled: !canAct, onclick: () => o.onMode('move') }, `Move · ${movesLeft} left`),
            h('button', { class: mode === 'build' ? 'on' : '', disabled: !canAct, onclick: () => o.onMode('build') }, `Build · ${money(budgetLeft)} left`),
          ),
    h(
      'p',
      { class: 'hint' },
      mode === 'build' || lock === 'initial'
        ? 'Build: tap a start milepost (a capital or your track), then a destination — or set Route to Draw and drag your own line along the dots. Building ends movement for this turn.'
        : lock === 'place'
          ? 'Your train can start at any city your track reaches.'
          : 'Move: tap a destination on track. Using an opponent’s track costs a fee.',
    ),
    state.phase === 'play' &&
      spec &&
      spec.upgradesTo.length > 0 && [
        h('h3', { class: 'section-label' }, `Upgrade train (${money(rules.upgradeCost)}, uses this turn’s build)`),
        h(
          'div',
          { class: 'stack' },
          spec.upgradesTo.map((t) => {
            const s = rules.trains[t];
            return confirmButton(`${s.name} — speed ${s.speed}, capacity ${s.capacity}`, () => o.onUpgrade(t), { disabled: !canAct });
          }),
        ),
      ],
    h('h3', { class: 'section-label' }, 'Turn'),
    h(
      'div',
      { class: 'row-2' },
      state.phase === 'play' && confirmButton('Discard hand', o.onDiscard, { disabled: !canAct, confirmLabel: 'Discard all 3?' }),
      h('button', { class: 'btn btn-primary', disabled: !canAct, onclick: o.onEndTurn }, 'End turn'),
    ),
  );
}

// ------------------------------------------------------------------------ log

export function logPanel(content: GameContent, state: GameState, aiLog: string[]): HTMLElement {
  const capitals = content.map.cities.filter((c) => c.kind === 'capital').length;
  const log = state.log.slice(-150).reverse();
  return h(
    'div',
    { class: 'pad' },
    h(
      'table',
      { class: 'standings' },
      h('thead', null, h('tr', null, h('th', null, 'Player'), h('th', null, 'Cash'), h('th', null, 'Capitals linked'))),
      h(
        'tbody',
        null,
        state.players.map((p) =>
          h(
            'tr',
            { class: p.id === state.turn.player ? 'cur' : '' },
            h('td', null, playerChip(p, p.id, true)),
            h('td', null, money(p.cash)),
            h('td', null, `${safe(() => connectedCapitals(content, state, p.id).length, 0)}`),
          ),
        ),
      ),
    ),
    h(
      'p',
      { class: 'hint' },
      `Win: ${money(winCashOf(content, state))} and ${content.rules.winCapitals} of ${capitals} capitals on one network. `,
      'Only your own track and ferries count. Paying to ride another player’s track doesn’t link your capitals.',
    ),
    aiLog.length > 0 && [h('h3', { class: 'section-label' }, 'Recent AI turns'), h('ul', { class: 'ai-log' }, aiLog.slice(0, 6).map((l) => h('li', null, l)))],
    h('h3', { class: 'section-label' }, 'Game log'),
    h(
      'ol',
      { class: 'log' },
      log.map((e) => {
        const p = e.player != null ? state.players[e.player] : null;
        return h('li', null, h('span', { class: 'log-dot', style: { background: p?.color ?? 'transparent' } }), h('span', { class: 'muted' }, `T${e.turn} `), e.text);
      }),
    ),
  );
}

// ----------------------------------------------------------------- city strip

/** Shown while the current human's train sits in a city: deliver + pickup buttons. */
export function cityStrip(o: {
  content: GameContent;
  state: GameState;
  city: CityDef;
  deliverable: DemandRef[];
  pickupable: string[];
  onPickup: (goodId: string) => void;
  onDeliver: (d: DemandRef) => void;
  /** Open an atlas card (packs with an atlas only). */
  onLearn?: (atlasId: string) => void;
}): HTMLElement {
  const { content, state, city } = o;
  const goods = goodsOf(content);
  const learn = o.onLearn;
  return h(
    'div',
    { class: 'city-strip' },
    learn
      ? h('button', { class: 'city-name city-name-btn', 'aria-label': `About ${city.name}`, onclick: () => learn(`city:${city.id}`) }, city.name, h('span', { class: 'info-i', 'aria-hidden': 'true' }, 'i'))
      : h('span', { class: 'city-name' }, city.name),
    h(
      'div',
      { class: 'city-actions' },
      o.deliverable.map((d) => {
        const dem = contractById(content, d.cardId)?.demands[d.demandIndex];
        if (!dem) return null;
        const g = goods.get(dem.goodId);
        return h('button', { class: 'btn btn-small btn-go', onclick: () => o.onDeliver(d) }, `Deliver ${g?.icon ?? ''} ${g?.name ?? dem.goodId} +${money(dem.payout)}`);
      }),
      city.supplies.map((g) => {
        const pick = h(
          'button',
          { class: 'btn btn-small', disabled: !o.pickupable.includes(g), onclick: () => o.onPickup(g) },
          `${goods.get(g)?.icon ?? ''} ${goods.get(g)?.name ?? g} `,
          h('span', { class: 'muted' }, `(${state.supply[g] ?? 0})`),
        );
        if (!learn) return pick;
        return h(
          'span',
          { class: 'split-btn' },
          pick,
          h('button', { class: 'btn btn-small btn-info', 'aria-label': `About ${goods.get(g)?.name ?? g}`, onclick: () => learn(`good:${g}`) }, h('span', { class: 'info-i', 'aria-hidden': 'true' }, 'i')),
        );
      }),
      city.supplies.length === 0 && o.deliverable.length === 0 && h('span', { class: 'muted' }, 'No goods here'),
    ),
  );
}
