import { contentPackList, defaultContentId, getContent } from '../../content/registry.ts';
import type { SeatSetup } from '../../storage/index.ts';
import { pageHead } from '../components/common.ts';
import { h, mount } from '../dom.ts';
import type { Nav } from '../nav.ts';
import { PALETTE, SHAPE_GLYPH } from '../palette.ts';
import { GAME_LENGTHS, getLastWinCash, getSettings, setLastWinCash } from '../settings.ts';

export const DEFAULT_SETUP: SeatSetup[] = [
  { name: 'You', color: PALETTE[0].color, kind: 'human' },
  { name: 'Ada', color: PALETTE[1].color, kind: 'ai' },
  { name: 'Bram', color: PALETTE[2].color, kind: 'ai' },
];

/** Nav.startGame plus the game-length option (app.ts forwards it to createGame as `winCash`). */
type StartGameWithOptions = (players: SeatSetup[], seed?: number, contentId?: string, opts?: { winCash?: number }) => void;

const AI_NAMES = ['Ada', 'Bram', 'Cleo', 'Dov', 'Esme', 'Finn', 'Gus'];

function freeColor(seats: SeatSetup[]): string {
  return PALETTE.find((p) => !seats.some((s) => s.color === p.color))?.color ?? PALETTE[0].color;
}

function makeSeat(s: SeatSetup[]): SeatSetup {
  const name = AI_NAMES.find((n) => !s.some((x) => x.name === n)) ?? `Player ${s.length + 1}`;
  return { name, color: freeColor(s), kind: 'ai' };
}

export function newGameScreen(root: HTMLElement, nav: Nav): () => void {
  const last = getSettings().lastSetup;
  let seats: SeatSetup[] = (last && last.length >= 2 ? last : DEFAULT_SETUP).map((s) => ({ ...s }));
  let picker: number | null = null;
  let seed = '';
  const lastMap = getSettings().lastContentId;
  let mapId = lastMap && getContent(lastMap) ? lastMap : defaultContentId;
  let winCash = getLastWinCash();

  const lengthSeg = h('div', { class: 'seg seg-wide game-length', role: 'radiogroup', 'aria-label': 'Game length' });
  const winHint = h('p', { class: 'hint' });
  const renderLength = () => {
    mount(
      lengthSeg,
      GAME_LENGTHS.map((g) =>
        h(
          'button',
          {
            class: g.winCash === winCash ? 'on' : '',
            role: 'radio',
            'aria-checked': g.winCash === winCash ? 'true' : 'false',
            onclick: () => {
              winCash = g.winCash;
              renderLength();
            },
          },
          `${g.label} ƒ${g.winCash}M`,
        ),
      ),
    );
    const content = getContent(mapId);
    const capitals = content ? content.map.cities.filter((c) => c.kind === 'capital').length : 0;
    mount(
      winHint,
      content
        ? `To win: ƒ${winCash}M in cash and ${content.rules.winCapitals} of ${capitals} capitals linked by your track.`
        : `To win: ƒ${winCash}M in cash.`,
    );
  };

  const mapList = h('div', { class: 'map-list', role: 'radiogroup', 'aria-label': 'Map' });
  const renderMaps = () =>
    mount(
      mapList,
      contentPackList.map((p) =>
        h(
          'button',
          {
            class: `map-choice${p.id === mapId ? ' on' : ''}`,
            role: 'radio',
            'aria-checked': p.id === mapId ? 'true' : 'false',
            onclick: () => {
              mapId = p.id;
              renderMaps();
              renderLength();
            },
          },
          h('span', { class: 'map-name' }, p.name, p.id === defaultContentId ? h('span', { class: 'map-tag' }, 'Default') : null),
          h('span', { class: 'map-desc' }, p.description),
        ),
      ),
    );
  renderMaps();

  const countSeg = h('div', { class: 'seg seg-wide seat-count', role: 'group', 'aria-label': 'Number of players' });
  const list = h('ul', { class: 'seat-list' });
  const problemsEl = h('div');
  const startBtn = h('button', { class: 'btn btn-primary btn-big' }, 'Start game');

  const problems = (): string[] => {
    const out: string[] = [];
    const names = seats.map((s) => s.name.trim());
    if (names.some((n) => !n)) out.push('Every player needs a name.');
    if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) out.push('Names must be different.');
    if (new Set(seats.map((s) => s.color)).size !== seats.length) out.push('Pick a different colour for each player.');
    return out;
  };

  const renderProblems = () => {
    const p = problems();
    mount(problemsEl, p.map((t) => h('p', { class: 'warn' }, t)));
    startBtn.disabled = p.length > 0;
  };

  const render = () => {
    mount(
      countSeg,
      [2, 3, 4, 5, 6].map((n) =>
        h(
          'button',
          {
            class: seats.length === n ? 'on' : '',
            onclick: () => {
              const next = seats.slice(0, n);
              while (next.length < n) next.push(makeSeat(next));
              seats = next;
              picker = null;
              render();
            },
          },
          String(n),
        ),
      ),
    );
    mount(
      list,
      seats.map((s, i) => {
        const pal = PALETTE.find((p) => p.color === s.color) ?? PALETTE[0];
        const input = h('input', { class: 'input', value: s.name, maxlength: 16, 'aria-label': `Seat ${i + 1} name` });
        input.addEventListener('input', () => {
          s.name = input.value;
          renderProblems();
        });
        return h(
          'li',
          { class: 'seat' },
          h(
            'div',
            { class: 'seat-row' },
            h(
              'button',
              {
                class: 'swatch',
                style: { color: s.color, borderColor: s.color },
                'aria-label': `Colour: ${pal.name}. Change colour`,
                onclick: () => {
                  picker = picker === i ? null : i;
                  render();
                },
              },
              SHAPE_GLYPH[pal.shape],
            ),
            input,
            h(
              'div',
              { class: 'seg', role: 'group', 'aria-label': 'Player type' },
              (['human', 'ai'] as const).map((k) =>
                h(
                  'button',
                  {
                    class: s.kind === k ? 'on' : '',
                    onclick: () => {
                      s.kind = k;
                      render();
                    },
                  },
                  k === 'human' ? 'Human' : 'AI',
                ),
              ),
            ),
          ),
          picker === i &&
            h(
              'div',
              { class: 'palette' },
              PALETTE.map((p) => {
                const taken = seats.some((x, j) => j !== i && x.color === p.color);
                return h(
                  'button',
                  {
                    class: `swatch${s.color === p.color ? ' on' : ''}`,
                    style: { color: p.color, borderColor: p.color },
                    disabled: taken,
                    title: p.name,
                    'aria-label': `${p.name}${taken ? ' (taken)' : ''}`,
                    onclick: () => {
                      s.color = p.color;
                      picker = null;
                      render();
                    },
                  },
                  SHAPE_GLYPH[p.shape],
                );
              }),
            ),
        );
      }),
    );
    renderProblems();
  };

  const seedInput = h('input', { class: 'input', inputmode: 'numeric', placeholder: 'Random', 'aria-label': 'Game seed' });
  seedInput.addEventListener('input', () => {
    seedInput.value = seedInput.value.replace(/[^\d]/g, '');
    seed = seedInput.value;
  });

  startBtn.addEventListener('click', () => {
    if (problems().length) return;
    const parsed = Number.parseInt(seed, 10);
    setLastWinCash(winCash);
    (nav.startGame as StartGameWithOptions)(
      seats.map((x) => ({ ...x, name: x.name.trim() })),
      Number.isFinite(parsed) ? parsed >>> 0 : undefined,
      mapId,
      { winCash },
    );
  });

  render();
  renderLength();
  mount(
    root,
    h(
      'main',
      { class: 'screen page' },
      pageHead('New game', nav.home),
      h(
        'section',
        { class: 'page-body' },
        h('h2', { class: 'section-label' }, 'Map'),
        mapList,
        h('h2', { class: 'section-label' }, 'Game length'),
        lengthSeg,
        winHint,
        h('h2', { class: 'section-label' }, 'Players'),
        countSeg,
        list,
        h(
          'details',
          { class: 'advanced' },
          h('summary', null, 'Advanced: seed'),
          seedInput,
          h('p', { class: 'hint' }, 'Same seed + same players = same game. Seat order is shuffled by the seed.'),
        ),
        problemsEl,
      ),
      h('footer', { class: 'page-foot' }, startBtn),
    ),
  );
  return () => undefined;
}
