/**
 * Deck handling and event resolution.
 */
import { cityMileposts, edgeKey, getMapIndex, isCityCoastal, latticeDistance } from './map';
import { shuffleInPlace } from './rng';
import type {
  Card,
  ContractCard,
  EventCard,
  EventEffect,
  GameContent,
  GameState,
  MilepostId,
  RulesConfig,
} from './types';

// ------------------------------------------------------------ Card lookup

const cardCache = new WeakMap<GameContent, Map<number, Card>>();

export function cardIndex(content: GameContent): Map<number, Card> {
  let idx = cardCache.get(content);
  if (!idx) {
    idx = new Map();
    for (const c of content.contracts) idx.set(c.id, c);
    for (const e of content.events) idx.set(e.id, e);
    cardCache.set(content, idx);
  }
  return idx;
}

export function getCard(content: GameContent, id: number): Card | null {
  return cardIndex(content).get(id) ?? null;
}

export function getContract(content: GameContent, id: number): ContractCard | null {
  const c = getCard(content, id);
  return c && c.kind === 'contract' ? c : null;
}

export function getEvent(content: GameContent, id: number): EventCard | null {
  const c = getCard(content, id);
  return c && c.kind === 'event' ? c : null;
}

/** All card ids, shuffled with the game RNG. */
export function buildDeck(content: GameContent, state: GameState): number[] {
  const ids = [...content.contracts.map((c) => c.id), ...content.events.map((e) => e.id)];
  return shuffleInPlace(state, ids);
}

export function log(state: GameState, player: number | null, text: string): void {
  state.log.push({ turn: state.turn.number, player, text });
}

// ------------------------------------------------------------ Drawing

/**
 * Take the top card; reshuffles the discard pile into the deck when empty.
 * Returns null if no card can be drawn (or the discard holds no contracts,
 * which would otherwise loop forever on event cards).
 */
export function drawCard(content: GameContent, state: GameState): number | null {
  if (state.deck.length === 0) {
    const hasContract = state.discard.some((id) => getCard(content, id)?.kind === 'contract');
    if (!hasContract) return null;
    state.deck = shuffleInPlace(state, state.discard);
    state.discard = [];
    log(state, null, 'The discard pile was reshuffled into the deck.');
  }
  return state.deck.pop() ?? null;
}

/**
 * Draw until the player holds `handSize` contracts. Event cards are resolved
 * immediately (unless `resolveEvents` is false, e.g. during the opening deal)
 * and go to the discard pile.
 */
export function drawToHand(
  content: GameContent,
  state: GameState,
  player: number,
  resolveEvents = true,
): void {
  const p = state.players[player];
  let guard = 0;
  while (p.hand.length < content.rules.handSize && guard++ < 10000) {
    const id = drawCard(content, state);
    if (id === null) break;
    const card = getCard(content, id);
    if (!card) continue;
    if (card.kind === 'contract') {
      p.hand.push(id);
    } else {
      state.discard.push(id);
      if (resolveEvents) resolveEvent(content, state, card, player);
    }
  }
}

// ------------------------------------------------------------ Events

export function defaultTaxBands(): { minCash: number; tax: number }[] {
  return [
    { minCash: 200, tax: 25 },
    { minCash: 150, tax: 20 },
    { minCash: 100, tax: 15 },
    { minCash: 50, tax: 10 },
  ];
}

export function taxFor(rules: RulesConfig, cash: number): number {
  const bands = [...(rules.taxBands ?? defaultTaxBands())].sort((a, b) => b.minCash - a.minCash);
  for (const b of bands) if (cash >= b.minCash) return Math.min(b.tax, cash);
  return 0;
}

/** Effects of the currently active events. */
export function activeEffects(content: GameContent, state: GameState): { card: EventCard; drawer: number }[] {
  const out: { card: EventCard; drawer: number }[] = [];
  for (const a of state.activeEvents) {
    const card = getEvent(content, a.cardId);
    if (card) out.push({ card, drawer: a.expiresAtTurnOf });
  }
  return out;
}

function effectsOf<T extends EventEffect['type']>(
  content: GameContent,
  state: GameState,
  type: T,
): Extract<EventEffect, { type: T }>[] {
  const out: Extract<EventEffect, { type: T }>[] = [];
  for (const { card } of activeEffects(content, state)) {
    if (card.effect.type === type) out.push(card.effect as Extract<EventEffect, { type: T }>);
  }
  return out;
}

/** Is pickup/delivery blocked at this city by an active strike? */
export function isCityStruck(content: GameContent, state: GameState, cityId: string): boolean {
  const map = content.map;
  const city = getMapIndex(map).cities.get(cityId);
  if (!city) return false;
  for (const e of effectsOf(content, state, 'strike')) {
    const scope = e.scope;
    if (scope === 'all') return true;
    if (scope === 'coastal' && isCityCoastal(map, cityId)) return true;
    if (scope === 'inland' && !isCityCoastal(map, cityId)) return true;
    if (typeof scope === 'object') {
      const regions = getMapIndex(map).region;
      if (cityMileposts(map, cityId).some((m) => regions[m] === scope.region)) return true;
    }
  }
  return false;
}

/** Water ids that currently may not be built across. */
export function floodedWater(content: GameContent, state: GameState): Set<string> {
  return new Set(effectsOf(content, state, 'flood').map((e) => e.waterId));
}

/** Region ids under a blizzard. */
export function blizzardRegions(content: GameContent, state: GameState): Set<string> {
  return new Set(effectsOf(content, state, 'blizzard').map((e) => e.region));
}

/** Active gales. */
export function activeGales(content: GameContent, state: GameState): { region: string; distance: number }[] {
  return effectsOf(content, state, 'gale').map((e) => ({ region: e.region, distance: e.distance }));
}

/** Is the milepost inside an active gale zone (region + within distance of the coast)? */
export function inGale(content: GameContent, state: GameState, m: MilepostId): boolean {
  const gales = activeGales(content, state);
  if (gales.length === 0) return false;
  const idx = getMapIndex(content.map);
  return gales.some((g) => idx.region[m] === g.region && idx.coastDist[m] <= g.distance);
}

/** Is the milepost in hills/peaks inside a blizzard region? */
export function inBlizzard(content: GameContent, state: GameState, m: MilepostId): boolean {
  const regions = blizzardRegions(content, state);
  if (regions.size === 0) return false;
  const idx = getMapIndex(content.map);
  const t = idx.terrain[m];
  return (t === 'hills' || t === 'peaks') && idx.region[m] !== null && regions.has(idx.region[m]!);
}

/** A ferry is closed while a gale covers the region of either port. */
export function isFerryClosed(content: GameContent, state: GameState, ferryId: string): boolean {
  const idx = getMapIndex(content.map);
  const f = idx.ferries.get(ferryId);
  if (!f) return true;
  const gales = activeGales(content, state);
  return gales.some((g) => f.ends.some((e) => idx.region[e] === g.region));
}

export function resolveEvent(content: GameContent, state: GameState, card: EventCard, drawer: number): void {
  const map = content.map;
  const e = card.effect;
  log(state, drawer, `Event: ${card.name} — ${card.text}`);
  switch (e.type) {
    case 'strike':
    case 'blizzard':
    case 'gale':
      break;
    case 'flood': {
      const water = getMapIndex(map).waterById.get(e.waterId);
      if (water) {
        let destroyed = 0;
        const keys = new Set(water.edges.map(([a, b]) => edgeKey(a, b)));
        for (const k of Object.keys(state.track)) {
          if (keys.has(k)) {
            delete state.track[k];
            destroyed++;
          }
        }
        if (destroyed) log(state, null, `The flood washed away ${destroyed} track segment(s) over ${water.name}.`);
      }
      break;
    }
    case 'derailment': {
      const centres = e.capitalIds
        .map((id) => getMapIndex(map).cities.get(id)?.milepost)
        .filter((m): m is number => m !== undefined);
      for (const p of state.players) {
        if (p.position === null) continue;
        const pos = p.position;
        const hit = centres.some((c) => latticeDistance(map, c, pos) <= e.radius);
        if (!hit) continue;
        p.skipNextTurn = true;
        const lost = p.loads.pop();
        if (lost !== undefined) state.supply[lost] = (state.supply[lost] ?? 0) + 1;
        log(state, p.id, `${p.name} derailed${lost ? ` and lost 1 ${lost}` : ''}; loses next turn.`);
      }
      break;
    }
    case 'tax': {
      for (const p of state.players) {
        const t = taxFor(content.rules, p.cash);
        if (t > 0) {
          p.cash -= t;
          log(state, p.id, `${p.name} paid ƒ${t}M tax.`);
        }
      }
      break;
    }
  }
  // Ongoing effects last until the drawing player's next turn begins.
  // Tax and derailment act instantly (the derailment's lost turn is tracked per player).
  if (e.type !== 'tax' && e.type !== 'derailment') {
    state.activeEvents.push({ cardId: card.id, expiresAtTurnOf: drawer });
  }
}

/** Remove events that expire when `player`'s turn begins. */
export function expireEvents(content: GameContent, state: GameState, player: number): void {
  const keep = [];
  for (const a of state.activeEvents) {
    if (a.expiresAtTurnOf === player) {
      const card = getEvent(content, a.cardId);
      log(state, null, `${card?.name ?? 'Event'} has ended.`);
    } else keep.push(a);
  }
  state.activeEvents = keep;
}
