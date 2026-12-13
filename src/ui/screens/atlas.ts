/**
 * Atlas collection: every entry of a content pack, grouped by kind with
 * progress counts. Locked entries show as silhouettes; unlocked ones open
 * their card. Quiz stats and a standalone 10-question quiz live here too.
 * Reused inside a game (menu → Atlas) via `atlasView`.
 */
import { contentPackList, defaultContentId, getContent } from '../../content/registry.ts';
import type { GameContent } from '../../engine/types.ts';
import { pageHead } from '../components/common.ts';
import { h, mount } from '../dom.ts';
import { openAtlasCard } from '../learn/atlas-card.ts';
import type { CardOptions } from '../learn/atlas-card.ts';
import { ATLAS_GROUPS, atlasOf } from '../learn/atlas-data.ts';
import { accuracy, loadProgress } from '../learn/progress.ts';
import type { AtlasProgress } from '../learn/progress.ts';
import { runQuizRound } from '../learn/quiz.ts';
import type { Nav } from '../nav.ts';
import { getSettings } from '../settings.ts';

/** Content packs that have an atlas (others hide all learning UI). */
export const atlasPacks = () => contentPackList.filter((p) => atlasOf(getContent(p.id)!) != null);

/** The collection view for one pack. Loads progress itself; re-renders after quizzes. */
export function atlasView(content: GameContent, cardOpts: CardOptions = {}): HTMLElement {
  const el = h('div', { class: 'atlas-view' });
  const atlas = atlasOf(content);
  if (!atlas) {
    mount(el, h('p', { class: 'hint' }, 'This map has no atlas.'));
    return el;
  }
  const render = (p: AtlasProgress) => {
    const got = (id: string) => Object.prototype.hasOwnProperty.call(p.unlocked, id);
    const total = atlas.entries.length;
    const have = atlas.entries.filter((e) => got(e.id)).length;
    const q = p.quiz;
    mount(
      el,
      h(
        'div',
        { class: 'atlas-summary-card' },
        h('div', { class: 'atlas-progress' }, h('b', null, `${have}/${total}`), h('span', null, 'entries collected')),
        h('div', { class: 'atlas-meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(have) }, h('span', { style: { width: `${(have / total) * 100}%` } })),
        h(
          'dl',
          { class: 'quiz-stats' },
          h('div', null, h('dt', null, 'Quiz streak'), h('dd', null, String(q.streak))),
          h('div', null, h('dt', null, 'Best streak'), h('dd', null, String(q.best))),
          h('div', null, h('dt', null, 'Accuracy'), h('dd', null, q.answered ? `${accuracy(q)}%` : '–')),
        ),
        h('button', { class: 'btn btn-primary', onclick: () => void runQuizRound(content, 10, () => void loadProgress(content.map.id).then(render)) }, 'Quiz · 10 questions'),
        h('p', { class: 'hint' }, 'Collect entries by playing: visit cities, haul goods, cross rivers, pass landmarks and draw events.'),
      ),
      ATLAS_GROUPS.map((g) => {
        const list = atlas.entries.filter((e) => g.kinds.includes(e.kind));
        if (list.length === 0) return null;
        const n = list.filter((e) => got(e.id)).length;
        return h(
          'section',
          { class: 'atlas-group' },
          h('h2', { class: 'atlas-group-head' }, h('span', null, g.label), h('span', { class: 'atlas-count' }, `${n}/${list.length}`)),
          h(
            'ul',
            { class: 'atlas-grid' },
            list.map((e) =>
              h(
                'li',
                null,
                got(e.id)
                  ? h(
                      'button',
                      { class: 'atlas-tile', onclick: () => openAtlasCard(content, e.id, cardOpts) },
                      h('span', { class: 'atlas-tile-icon', 'aria-hidden': 'true' }, g.icon),
                      h('span', { class: 'atlas-tile-title' }, e.title),
                    )
                  : h(
                      'div',
                      { class: 'atlas-tile locked', 'aria-label': `Locked ${g.label.toLowerCase()} entry` },
                      h('span', { class: 'atlas-tile-icon', 'aria-hidden': 'true' }, g.icon),
                      h('span', { class: 'atlas-tile-title', 'aria-hidden': 'true' }, '? ? ?'),
                    ),
              ),
            ),
          ),
        );
      }),
    );
  };
  mount(el, h('p', { class: 'hint' }, 'Loading…'));
  void loadProgress(content.map.id).then(render);
  return el;
}

export function atlasScreen(root: HTMLElement, nav: Nav): () => void {
  const packs = atlasPacks();
  const last = getSettings().lastContentId ?? defaultContentId;
  let packId = (packs.find((p) => p.id === last) ?? packs[0])?.id;
  const body = h('section', { class: 'page-body' });
  const draw = () => {
    const content = packId ? getContent(packId) : undefined;
    mount(
      body,
      packs.length > 1 &&
        h(
          'div',
          { class: 'seg seg-wide atlas-packs', role: 'group', 'aria-label': 'Map' },
          packs.map((p) => h('button', { class: p.id === packId ? 'on' : '', onclick: () => ((packId = p.id), draw()) }, p.name)),
        ),
      content ? atlasView(content) : h('p', { class: 'hint' }, 'No map with an atlas is installed.'),
    );
  };
  draw();
  mount(root, h('main', { class: 'screen page' }, pageHead('Atlas', nav.home), body));
  return () => undefined;
}
