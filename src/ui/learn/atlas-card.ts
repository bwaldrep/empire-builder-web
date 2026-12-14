/**
 * Atlas card sheet: title, subtitle, summary, details, dated stats and related
 * entries as chips that navigate within the sheet (with Back). Also hosts the
 * "event drawn" card, whose "Learn more" opens the real-world entry.
 */
import type { AtlasEntry, EventCard, GameContent } from '../../engine/types.ts';
import { h } from '../dom.ts';
import type { Child } from '../dom.ts';
import { effectHasArea } from '../map/event-area.ts';
import { entryMilepost, entryOf, groupOf, KIND_LABEL } from './atlas-data.ts';
import { openModal } from './modal.ts';

export interface CardOptions {
  /** Shown as a "Show on map" button when the entry has a map position. */
  onShowOnMap?: (id: string) => void;
  /** Event cards: "Show on map" (close the card, fit the map to the affected area and pulse it). */
  onShowEvent?: (ev: EventCard) => void;
  onClose?: () => void;
}

type View = { type: 'entry'; id: string } | { type: 'event'; ev: EventCard; by: string | null; learning: boolean };

function statList(e: AtlasEntry): Child {
  if (!e.stats?.length) return null;
  return h(
    'dl',
    { class: 'atlas-stats' },
    e.stats.map((s) => h('div', { class: 'atlas-stat' }, h('dt', null, s.label), h('dd', null, s.value, s.asOf && h('small', null, s.asOf)))),
  );
}

function openSheet(content: GameContent, first: View, opts: CardOptions): void {
  const stack: View[] = [first];
  const modal = openModal({ label: 'Atlas', className: 'atlas-card', onClose: opts.onClose });
  const go = (v: View) => {
    stack.push(v);
    render();
  };
  const back = () => {
    stack.pop();
    render();
  };

  const head = (kicker: string, icon: string): Child =>
    h(
      'div',
      { class: 'atlas-head' },
      stack.length > 1 ? h('button', { class: 'btn btn-ghost btn-small atlas-back', onclick: back }, '‹ Back') : h('span', { class: 'atlas-kicker' }, h('span', { 'aria-hidden': 'true' }, icon), ' ', kicker),
      stack.length > 1 && h('span', { class: 'atlas-kicker' }, h('span', { 'aria-hidden': 'true' }, icon), ' ', kicker),
      h('button', { class: 'btn btn-ghost btn-icon atlas-close', 'aria-label': 'Close', onclick: () => modal.close() }, '×'),
    );

  const entryView = (id: string): Child[] => {
    const e = entryOf(content, id);
    if (!e) return [head('Atlas', '•'), h('p', { class: 'hint' }, 'No atlas entry for this yet.')];
    const related = (e.related ?? []).map((r) => entryOf(content, r)).filter((x): x is AtlasEntry => !!x);
    const canShow = opts.onShowOnMap && entryMilepost(content, id) != null;
    return [
      head(KIND_LABEL[e.kind], groupOf(e.kind).icon),
      h('h2', { class: 'atlas-title', id: 'atlas-title', tabindex: '-1', 'data-autofocus': true }, e.title),
      e.subtitle && h('p', { class: 'atlas-sub' }, e.subtitle),
      h('p', { class: 'atlas-summary' }, e.summary),
      e.details.length > 0 && h('ul', { class: 'atlas-details' }, e.details.map((d) => h('li', null, d))),
      statList(e),
      related.length > 0 && [
        h('h3', { class: 'section-label' }, 'Related'),
        h(
          'div',
          { class: 'atlas-chips' },
          related.map((r) =>
            h('button', { class: 'atlas-chip', onclick: () => go({ type: 'entry', id: r.id }) }, h('span', { 'aria-hidden': 'true' }, groupOf(r.kind).icon), ' ', r.title),
          ),
        ),
      ],
      canShow &&
        h(
          'div',
          { class: 'atlas-foot' },
          h(
            'button',
            {
              class: 'btn btn-primary',
              onclick: () => {
                modal.close();
                opts.onShowOnMap!(id);
              },
            },
            'Show on map',
          ),
        ),
    ];
  };

  const eventView = (v: Extract<View, { type: 'event' }>): Child[] => {
    const real = v.learning ? entryOf(content, v.ev.realWorld) : undefined;
    const show = opts.onShowEvent && effectHasArea(v.ev.effect) ? opts.onShowEvent : null;
    return [
      head(v.by ? `Event · drawn by ${v.by}` : 'Event', '✦'),
      h('h2', { class: 'atlas-title', tabindex: '-1', 'data-autofocus': true }, v.ev.name),
      h('p', { class: 'event-text' }, v.ev.text),
      real && [
        h('h3', { class: 'section-label' }, 'What really happens'),
        h('p', { class: 'atlas-summary' }, real.summary),
      ],
      h(
        'div',
        { class: 'atlas-foot row-2' },
        real && h('button', { class: `btn${show ? ' span-2' : ''}`, onclick: () => go({ type: 'entry', id: real.id }) }, `Learn more: ${real.title}`),
        show &&
          h(
            'button',
            {
              class: 'btn',
              onclick: () => {
                modal.close();
                show(v.ev);
              },
            },
            'Show on map',
          ),
        h('button', { class: 'btn btn-primary', onclick: () => modal.close() }, 'Got it'),
      ),
    ];
  };

  function render() {
    const v = stack[stack.length - 1];
    modal.set(v.type === 'entry' ? entryView(v.id) : eventView(v));
  }
  render();
}

/** Open the atlas card for an entry id (no-op if the pack has no such entry). */
export function openAtlasCard(content: GameContent, id: string, opts: CardOptions = {}): void {
  if (!entryOf(content, id)) return;
  openSheet(content, { type: 'entry', id }, opts);
}

/** Card-style modal for a drawn event, with the real-world note when learning is on. */
export function openEventCard(content: GameContent, ev: EventCard, by: string | null, learning: boolean, opts: CardOptions = {}): void {
  openSheet(content, { type: 'event', ev, by, learning }, opts);
}
