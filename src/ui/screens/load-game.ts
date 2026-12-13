import { getContent } from '../../content/registry.ts';
import { deleteGame, exportGame, importGame, listSaves } from '../../storage/index.ts';
import type { SaveMeta } from '../../storage/index.ts';
import { confirmButton, pageHead, playerChip } from '../components/common.ts';
import { toast } from '../components/toasts.ts';
import { h, mount } from '../dom.ts';
import type { Nav } from '../nav.ts';

export function loadGameScreen(root: HTMLElement, nav: Nav): () => void {
  let alive = true;
  const body = h('section', { class: 'page-body' }, h('p', { class: 'hint' }, 'Loading…'));
  const render = (saves: SaveMeta[]) => {
    mount(
      body,
      saves.length === 0 && h('p', { class: 'hint' }, 'No saved games yet. Games save automatically after every action.'),
      h(
        'ul',
        { class: 'save-list' },
        saves.map((s) =>
          h(
            'li',
            { class: 'save-card' },
            h(
              'button',
              { class: 'save-main', onclick: () => nav.openGame(s.id) },
              h('span', { class: 'save-name' }, s.name),
              h(
                'span',
                { class: 'save-meta' },
                `${getContent(s.contentId ?? 'meridia')?.map.name ?? 'Unknown map'} · ${s.phase === 'gameOver' ? 'Finished' : s.phase === 'initialBuild' ? 'Opening build' : `Turn ${s.turn}`} · ${new Date(s.updatedAt).toLocaleString()}`,
              ),
              h('span', { class: 'save-players' }, s.players.map((p, i) => playerChip(p, i, true))),
            ),
            h(
              'div',
              { class: 'save-actions' },
              h('button', { class: 'btn btn-small', onclick: () => exportGame(s.id).catch((e: Error) => toast(e.message, 'error')) }, 'Export'),
              confirmButton('Delete', () => void deleteGame(s.id).then(refresh), { className: 'btn btn-small btn-danger', confirmLabel: 'Delete?' }),
            ),
          ),
        ),
      ),
    );
  };
  const refresh = () =>
    listSaves().then(
      (s) => alive && render(s),
      () => alive && render([]),
    );
  void refresh();

  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    file.value = '';
    if (!f) return;
    try {
      await importGame(f);
      toast('Game imported', 'success');
      void refresh();
    } catch (err) {
      toast((err as Error).message, 'error');
    }
  });

  mount(
    root,
    h(
      'main',
      { class: 'screen page' },
      pageHead('Saved games', nav.home),
      body,
      h('footer', { class: 'page-foot' }, file, h('button', { class: 'btn btn-big', onclick: () => file.click() }, 'Import from file…')),
    ),
  );
  return () => {
    alive = false;
  };
}
