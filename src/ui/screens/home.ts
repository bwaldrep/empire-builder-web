import { defaultContentId, getContent } from '../../content/registry.ts';
import { listSaves } from '../../storage/index.ts';
import type { SaveMeta } from '../../storage/index.ts';
import { logo } from '../components/common.ts';
import { h, mount } from '../dom.ts';
import type { Nav } from '../nav.ts';
import { getSettings } from '../settings.ts';
import { atlasPacks } from './atlas.ts';
import { DEFAULT_SETUP } from './new-game.ts';

function describeSetup(): string {
  const setup = getSettings().lastSetup ?? DEFAULT_SETUP;
  const humans = setup.filter((s) => s.kind === 'human').length;
  const ais = setup.length - humans;
  const map = (getContent(getSettings().lastContentId ?? defaultContentId) ?? getContent(defaultContentId))?.map.name ?? '';
  const who = humans === 1 ? `You vs ${ais} AI` : `${humans} players${ais ? ` + ${ais} AI` : ''}`;
  return map ? `${who} · ${map}` : who;
}

export function homeScreen(root: HTMLElement, nav: Nav): () => void {
  let alive = true;
  const menu = h('nav', { class: 'home-menu' });
  const render = (latest: SaveMeta | null) => {
    mount(
      menu,
      latest &&
        h(
          'button',
          { class: 'btn btn-primary btn-big', onclick: () => nav.openGame(latest.id) },
          'Continue',
          h('span', { class: 'btn-sub' }, `${latest.name} · ${latest.phase === 'initialBuild' ? 'opening' : `turn ${latest.turn}`}`),
        ),
      h(
        'button',
        {
          class: `btn btn-big${latest ? '' : ' btn-primary'}`,
          onclick: () => nav.startGame(getSettings().lastSetup ?? DEFAULT_SETUP),
        },
        'Quick game',
        h('span', { class: 'btn-sub' }, describeSetup()),
      ),
      h('div', { class: 'row-2' }, h('button', { class: 'btn', onclick: nav.newGame }, 'New game…'), h('button', { class: 'btn', onclick: nav.load }, 'Load')),
      h('div', { class: 'row-2' }, h('button', { class: 'btn', onclick: nav.rules }, 'Rules'), h('button', { class: 'btn', onclick: nav.settings }, 'Settings')),
      atlasPacks().length > 0 &&
        h('button', { class: 'btn', onclick: nav.atlas }, 'Atlas & quiz', h('span', { class: 'btn-sub' }, 'Your collection of places, goods and real events')),
    );
  };
  render(null);
  listSaves().then(
    (s) => alive && render(s.find((m) => m.phase !== 'gameOver') ?? null),
    () => undefined,
  );
  mount(
    root,
    h(
      'main',
      { class: 'screen home' },
      h('div', { class: 'home-hero' }, logo(104), h('h1', { class: 'title' }, 'Chalkline Rails'), h('p', { class: 'tagline' }, 'Draw track. Haul goods. Link the capitals.')),
      menu,
      h('p', { class: 'fineprint' }, 'Plays offline. Games are saved on this device only.'),
    ),
  );
  return () => {
    alive = false;
  };
}
