import type { AiSpeed, AnimationSpeed, Settings } from '../../storage/index.ts';
import { pageHead } from '../components/common.ts';
import { h, mount } from '../dom.ts';
import type { Nav } from '../nav.ts';
import { getLearn, QUIZ_BONUS_AVAILABLE, updateLearn } from '../learn/learn-settings.ts';
import type { QuizBonus, QuizFrequency } from '../learn/learn-settings.ts';
import { getSettings, updateSettings } from '../settings.ts';
import { atlasPacks } from './atlas.ts';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function settingsScreen(root: HTMLElement, nav: Nav): () => void {
  const body = h('section', { class: 'page-body' });
  const toggle = (key: 'confirmBeforeCommit' | 'handOffScreen', title: string, help: string) => {
    const input = h('input', { type: 'checkbox', checked: getSettings()[key] });
    input.addEventListener('change', () => updateSettings({ [key]: input.checked } as Partial<Settings>));
    return h('label', { class: 'toggle-row' }, h('span', null, title, h('small', null, help)), input);
  };
  const seg = <T extends string>(values: T[], current: () => T, set: (v: T) => void, label: string, names?: Record<T, string>) => {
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
            names ? names[v] : cap(v),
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
    atlasPacks().length > 0 && learningSection(seg),
  );
  mount(root, h('main', { class: 'screen page' }, pageHead('Settings', nav.home), body));
  return () => undefined;
}

type Seg = <T extends string>(values: T[], current: () => T, set: (v: T) => void, label: string, names?: Record<T, string>) => HTMLElement;

/** Learning settings (only shown when an installed map has an atlas). */
function learningSection(seg: Seg): HTMLElement {
  const toasts = h('input', { type: 'checkbox', checked: getLearn().learningToasts });
  toasts.addEventListener('change', () => updateLearn({ learningToasts: toasts.checked }));
  return h(
    'div',
    { class: 'settings-group' },
    h('h2', { class: 'section-label' }, 'Learning'),
    h('label', { class: 'toggle-row' }, h('span', null, 'Learning moments', h('small', null, 'A short fact when you deliver, “New city” notes and the real story behind events.')), toasts),
    h('div', { class: 'toggle-row' }, h('span', null, 'Quick quiz question', h('small', null, 'One geography question before your turn. Answers build your quiz streak in the Atlas.'))),
    seg<QuizFrequency>(['off', 'every', 'every3'], () => getLearn().quizFrequency, (v) => updateLearn({ quizFrequency: v }), 'Quiz frequency', {
      off: 'Off',
      every: 'Every turn',
      every3: 'Every 3 turns',
    }),
    // TODO(quiz bonus): hidden until the engine has a quiz-bonus action (see learn/quiz.ts).
    QUIZ_BONUS_AVAILABLE && [
      h('div', { class: 'toggle-row' }, h('span', null, 'Quiz bonus', h('small', null, 'In-game money for each correct answer.'))),
      seg<QuizBonus>(['off', '1', '2'], () => getLearn().quizBonus, (v) => updateLearn({ quizBonus: v }), 'Quiz bonus', { off: 'Off', '1': 'ƒ1M', '2': 'ƒ2M' }),
    ],
  );
}
