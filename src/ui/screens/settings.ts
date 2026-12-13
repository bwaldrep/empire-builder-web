import type { AiSpeed, AnimationSpeed, Settings } from '../../storage/index.ts';
import { pageHead } from '../components/common.ts';
import { h, mount } from '../dom.ts';
import type { Nav } from '../nav.ts';
import { getSettings, updateSettings } from '../settings.ts';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function settingsScreen(root: HTMLElement, nav: Nav): () => void {
  const body = h('section', { class: 'page-body' });
  const toggle = (key: 'confirmBeforeCommit' | 'handOffScreen', title: string, help: string) => {
    const input = h('input', { type: 'checkbox', checked: getSettings()[key] });
    input.addEventListener('change', () => updateSettings({ [key]: input.checked } as Partial<Settings>));
    return h('label', { class: 'toggle-row' }, h('span', null, title, h('small', null, help)), input);
  };
  const seg = <T extends string>(values: T[], current: () => T, set: (v: T) => void, label: string) => {
    const el = h('div', { class: 'seg seg-wide', role: 'group', 'aria-label': label });
    const draw = () =>
      mount(
        el,
        values.map((v) =>
          h(
            'button',
            {
              class: current() === v ? 'on' : '',
              onclick: () => {
                set(v);
                draw();
              },
            },
            cap(v),
          ),
        ),
      );
    draw();
    return el;
  };
  mount(
    body,
    h('div', { class: 'toggle-row' }, h('span', null, 'AI turns', h('small', null, 'Watch: ~0.4 s per action with moves animated. Fast: ~0.1 s. Instant: no replay.'))),
    seg<AiSpeed>(['watch', 'fast', 'instant'], () => getSettings().aiSpeed, (v) => updateSettings({ aiSpeed: v }), 'AI turn speed'),
    toggle('confirmBeforeCommit', 'Confirm before committing', 'Preview builds and moves, then tap Confirm.'),
    toggle('handOffScreen', 'Pass-the-phone screen', 'In hot-seat games, hide contracts when play passes to a different human.'),
    h('div', { class: 'toggle-row' }, h('span', null, 'Train animation', h('small', null, "Your own train's movement along its path."))),
    seg<AnimationSpeed>(['off', 'fast', 'normal', 'slow'], () => getSettings().animationSpeed, (v) => updateSettings({ animationSpeed: v }), 'Train animation speed'),
  );
  mount(root, h('main', { class: 'screen page' }, pageHead('Settings', nav.home), body));
  return () => undefined;
}
