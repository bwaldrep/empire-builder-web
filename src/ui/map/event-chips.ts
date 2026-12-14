/**
 * Compact chip row over the map listing the events in force ("⚠ Flood ·
 * Paraná · until Ada's turn"). Tap: show the area on the map. Long-press (or
 * the context-menu key / right click): open the event card.
 */
import type { EventCard, EventEffect } from '../../engine/types.ts';
import { h } from '../dom.ts';

export interface EventChip {
  card: EventCard;
  icon: string;
  text: string;
  /** e.g. "until Ada's turn". */
  until: string | null;
  kind: EventEffect['type'];
}

const LONG_PRESS_MS = 500;

export function eventChip(chip: EventChip, onShow: () => void, onDetails: () => void): HTMLButtonElement {
  let timer = 0;
  let long = false;
  let start: { x: number; y: number } | null = null;
  const btn = h(
    'button',
    {
      class: `event-chip event-${chip.kind}`,
      title: `${chip.card.name} — tap to show on map, long-press for details`,
      'aria-label': `${chip.card.name}: ${chip.text}${chip.until ? `, ${chip.until}` : ''}. Show on map. Long-press for details.`,
    },
    h('span', { class: 'event-chip-icon', 'aria-hidden': 'true' }, chip.icon),
    h('span', { class: 'event-chip-text' }, chip.text),
    chip.until && h('span', { class: 'event-chip-until' }, chip.until),
  );
  btn.addEventListener('pointerdown', (e) => {
    long = false;
    start = { x: e.clientX, y: e.clientY };
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      long = true;
      onDetails();
    }, LONG_PRESS_MS);
  });
  btn.addEventListener('pointermove', (e) => {
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) clearTimeout(timer);
  });
  const cancel = () => clearTimeout(timer);
  btn.addEventListener('pointerup', cancel);
  btn.addEventListener('pointercancel', cancel);
  btn.addEventListener('pointerleave', cancel);
  btn.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (!long) {
      clearTimeout(timer);
      long = true;
      onDetails();
    }
  });
  btn.addEventListener('click', () => {
    if (long) {
      long = false;
      return;
    }
    onShow();
  });
  return btn;
}
