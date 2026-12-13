import { h, svg } from '../dom.ts';
import { paletteFor, SHAPE_GLYPH } from '../palette.ts';

/** Colour swatch + shape glyph (secondary, non-colour cue) + name. */
export function playerChip(p: { name: string; color: string; kind?: string }, seat: number, small = false): HTMLElement {
  const pal = paletteFor(p.color, seat);
  return h(
    'span',
    { class: `chip${small ? ' chip-small' : ''}` },
    h('span', { class: 'chip-mark', style: { color: pal.color }, 'aria-hidden': 'true' }, SHAPE_GLYPH[pal.shape]),
    h('span', { class: 'chip-name' }, p.name),
    p.kind === 'ai' ? h('span', { class: 'chip-ai' }, 'AI') : null,
  );
}

/** Two-tap button: first tap arms it, second tap (within 3 s) fires. */
export function confirmButton(
  label: string,
  onConfirm: () => void,
  opts: { className?: string; confirmLabel?: string; disabled?: boolean } = {},
): HTMLButtonElement {
  const cls = opts.className ?? 'btn';
  let timer = 0;
  const btn = h('button', { class: cls, disabled: opts.disabled }, label);
  btn.addEventListener('click', () => {
    if (btn.classList.contains('armed')) {
      clearTimeout(timer);
      btn.classList.remove('armed');
      btn.textContent = label;
      onConfirm();
    } else {
      btn.classList.add('armed');
      btn.textContent = opts.confirmLabel ?? 'Tap again to confirm';
      timer = window.setTimeout(() => {
        btn.classList.remove('armed');
        btn.textContent = label;
      }, 3000);
    }
  });
  return btn;
}

/** Chalk-drawn rail line motif (original artwork). */
export function logo(size = 96): Element {
  return svg(`<svg class="logo" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
  <path d="M8 50 C 20 46, 22 30, 32 28 S 48 16, 56 12" fill="none" stroke="#f2a93b" stroke-width="5" stroke-linecap="round"/>
  <g stroke="#fbf7ea" stroke-width="2.4" stroke-linecap="round">
    <path d="M11 44 l5 8"/><path d="M19 37 l6 6"/><path d="M27 29 l4 7"/>
    <path d="M36 25 l3 7"/><path d="M44 19 l3 7"/><path d="M51 14 l3 6"/>
  </g>
  <circle cx="8" cy="50" r="4" fill="#fbf7ea"/><circle cx="56" cy="12" r="4" fill="#fbf7ea"/>
</svg>`);
}

export function pageHead(title: string, onBack: () => void, backLabel = '‹ Back'): HTMLElement {
  return h('header', { class: 'page-head' }, h('button', { class: 'btn btn-ghost', onclick: onBack }, backLabel), h('h1', null, title));
}
