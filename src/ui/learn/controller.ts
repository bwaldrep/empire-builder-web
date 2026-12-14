/**
 * In-game learning glue: listens to applied actions and turns them into
 * atlas unlocks and (rate-limited) learning moments:
 *  - delivery by a human: "Copper → São Paulo +ƒ34M" + one fact + Learn more
 *  - first visit to a city (new to the device's atlas): "New city: La Paz, Bolivia"
 *  - event drawn by anyone: a card with the event and "What really happens"
 * At most one learning toast per action; event cards queue one at a time.
 */
import type { Action, EventCard, GameContent, GameState } from '../../engine/types.ts';
import { toast, richToast } from '../components/toasts.ts';
import { h } from '../dom.ts';
import { contractById, money } from '../engine-helpers.ts';
import { openAtlasCard, openEventCard } from './atlas-card.ts';
import type { CardOptions } from './atlas-card.ts';
import { atlasOf, cityLine, drawnEvents, entryOf, firstSentence, floodImpact, unlocksForAction } from './atlas-data.ts';
import { effectHasArea } from '../map/event-area.ts';
import { getLearn } from './learn-settings.ts';
import { unlock } from './progress.ts';

export class LearnController {
  private readonly content: GameContent;
  private readonly cardOpts: CardOptions;
  private events: { ev: EventCard; by: string }[] = [];
  private eventOpen = false;
  private disposed = false;
  readonly enabled: boolean;

  constructor(content: GameContent, cardOpts: CardOptions) {
    this.content = content;
    this.cardOpts = cardOpts;
    this.enabled = atlasOf(content) != null;
  }

  dispose(): void {
    this.disposed = true;
    this.events = [];
  }

  open(id: string): void {
    openAtlasCard(this.content, id, this.cardOpts);
  }

  onAction(action: Action, prev: GameState, next: GameState): void {
    if (this.disposed) return;
    const actor = next.players[action.player];
    const human = actor?.kind === 'human';
    const learning = getLearn().learningToasts;

    // events: shown whoever drew them (they change the board for everyone)
    const evs = drawnEvents(this.content, prev, next);
    const lastFlood = evs.findLast((ev) => ev.effect.type === 'flood');
    for (const ev of evs) {
      const impact = ev === lastFlood ? floodImpact(this.content, prev, next) : '';
      this.events.push({ ev: impact ? { ...ev, text: ev.text + impact } : ev, by: actor?.name ?? '' });
    }
    if (evs.length) this.pumpEvents();

    if (!this.enabled) return;
    const ids = human ? unlocksForAction(this.content, action, prev, next) : [];
    for (const ev of evs) if (ev.realWorld && entryOf(this.content, ev.realWorld)) ids.push(ev.realWorld);

    let toastShown = false;
    if (human && learning && action.type === 'deliver') {
      toastShown = this.deliveryToast(action.cardId, action.demandIndex);
    }
    if (ids.length === 0) return;
    void unlock(this.content.map.id, ids).then((fresh) => {
      if (this.disposed || toastShown || !human || !learning || fresh.length === 0) return;
      const cities = fresh.filter((id) => id.startsWith('city:'));
      if (cities.length === 0) return;
      const names = cities.map((id) => cityLine(this.content, id.slice(5)));
      const others = fresh.length - cities.length;
      const text = cities.length === 1 ? `New city: ${names[0]}` : `New cities: ${names[0]} +${cities.length - 1}`;
      this.learnToast(h('b', null, text), others > 0 ? `Atlas +${fresh.length} entries` : null, cities[0]);
    });
  }

  private deliveryToast(cardId: number, demandIndex: 0 | 1 | 2): boolean {
    const d = contractById(this.content, cardId)?.demands[demandIndex];
    if (!d) return false;
    const good = this.content.goods.find((g) => g.id === d.goodId);
    const city = this.content.map.cities.find((c) => c.id === d.cityId);
    const entry = entryOf(this.content, `good:${d.goodId}`);
    const head = `${good?.icon ?? ''} ${good?.name ?? d.goodId} → ${city?.name ?? d.cityId} +${money(d.payout)}`.trim();
    this.learnToast(h('b', null, head), entry ? firstSentence(entry.summary) : null, entry?.id ?? null, 'success');
    return true;
  }

  private learnToast(title: Node, fact: string | null, learnId: string | null, kind: 'info' | 'success' = 'info'): void {
    let dismiss = () => undefined as void;
    const body = h(
      'div',
      { class: 'learn-toast' },
      title,
      fact && h('span', { class: 'learn-fact' }, fact),
      learnId &&
        h(
          'button',
          {
            class: 'link learn-more',
            onclick: () => {
              dismiss();
              this.open(learnId);
            },
          },
          'Learn more',
        ),
    );
    dismiss = richToast(body, kind, fact ? 8000 : 5000);
  }

  private pumpEvents(): void {
    if (this.eventOpen || this.disposed) return;
    const next = this.events.shift();
    if (!next) return;
    const learning = getLearn().learningToasts;
    if (!learning || !this.enabled) {
      // learning off, or a pack without an atlas: a plain toast is enough (+ "Show on map")
      const show = this.cardOpts.onShowEvent;
      if (show && effectHasArea(next.ev.effect)) {
        const ev = next.ev;
        let dismiss = () => undefined as void;
        const body = h(
          'div',
          { class: 'learn-toast' },
          h('b', null, ev.name),
          h('span', { class: 'learn-fact' }, ev.text),
          h('button', { class: 'link learn-more', onclick: () => (dismiss(), show(ev)) }, 'Show on map'),
        );
        dismiss = richToast(body, 'info', 8000);
      } else toast(`${next.ev.name}: ${next.ev.text}`, 'info');
      this.pumpEvents();
      return;
    }
    this.eventOpen = true;
    openEventCard(this.content, next.ev, next.by || null, true, {
      ...this.cardOpts,
      onClose: () => {
        this.eventOpen = false;
        this.pumpEvents();
      },
    });
  }
}
