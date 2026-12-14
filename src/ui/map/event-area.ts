/**
 * The map area an event card affects, derived from the engine's own rule
 * predicates (isCityStruck, inBlizzard, inGale, isFerryClosed, the derailment
 * radius via milepostsWithin, flooded water via waterOnEdge) so the highlight
 * always matches what the rules actually do. Pure: no DOM.
 *
 * Each predicate is evaluated against a copy of the state in which only the
 * given card is active, so overlapping events never bleed into each other.
 */
import {
  cityMileposts,
  edgeKey,
  getEvent,
  getMapIndex,
  inBlizzard,
  inGale,
  isCityStruck,
  isFerryClosed,
  milepostsWithin,
  parseEdgeKey,
  waterOnEdge,
} from '../../engine/index.ts';
import type { EdgeKey, EventCard, EventEffect, GameContent, GameState, MilepostId } from '../../engine/types.ts';

export type EventKind = EventEffect['type'];

export interface EventArea {
  kind: EventKind;
  cardId: number;
  /** Tinted area: blizzard (hills/peaks in the region), gale zone, derailment radius. */
  mileposts: MilepostId[];
  /** Water-crossing edges that may not be built across (flood). */
  edges: [MilepostId, MilepostId][];
  /** Track the flood washed away when the card was drawn (drawn faint/dashed). */
  washedOut: [MilepostId, MilepostId][];
  /** Cities where pickups and deliveries are blocked (strike). */
  cities: string[];
  /** Ferries closed by a gale. */
  ferries: string[];
  /** Derailment centres (capital ids). */
  capitals: string[];
  /** Players whose train stands inside a derailment zone (they lose a load and their next turn). */
  players: number[];
  /** Mileposts the camera should fit to show the whole area (empty for tax). */
  bounds: MilepostId[];
}

/** True when the effect has a place on the map (everything except the windfall tax). */
export function effectHasArea(effect: EventEffect): boolean {
  return effect.type !== 'tax';
}

/** The state as if `cardId` were the only active event (the predicates read only activeEvents). */
function solo(state: GameState, cardId: number): GameState {
  return { ...state, activeEvents: [{ cardId, expiresAtTurnOf: 0 }] };
}

type Base = Omit<EventArea, 'washedOut' | 'players'>;
const baseCache = new WeakMap<GameContent, Map<number, Base | null>>();

/** State-independent part of the area (memoised: it depends only on content + card). */
function baseArea(content: GameContent, state: GameState, card: EventCard): Base {
  const map = content.map;
  const idx = getMapIndex(map);
  const s = solo(state, card.id);
  const e = card.effect;
  const out: Base = { kind: e.type, cardId: card.id, mileposts: [], edges: [], cities: [], ferries: [], capitals: [], bounds: [] };
  switch (e.type) {
    case 'strike':
      out.cities = map.cities.filter((c) => isCityStruck(content, s, c.id)).map((c) => c.id);
      out.bounds = out.cities.flatMap((c) => cityMileposts(map, c));
      break;
    case 'flood': {
      const water = idx.waterById.get(e.waterId);
      // exactly the edges the build rule refuses: those whose crossings include this water
      out.edges = (water?.edges ?? []).filter(([a, b]) => waterOnEdge(map, a, b).some((w) => w.id === e.waterId));
      out.bounds = [...new Set(out.edges.flat())];
      break;
    }
    case 'blizzard':
    case 'gale': {
      const hit = e.type === 'blizzard' ? inBlizzard : inGale;
      for (let m = 0; m < idx.size; m++) if (idx.terrain[m] !== 'none' && hit(content, s, m)) out.mileposts.push(m);
      if (e.type === 'gale') out.ferries = map.ferries.filter((f) => isFerryClosed(content, s, f.id)).map((f) => f.id);
      out.bounds = out.mileposts;
      break;
    }
    case 'derailment': {
      // same measure as the engine: within `radius` of any milepost of each capital's cluster
      const set = new Set<MilepostId>();
      for (const cap of e.capitalIds) {
        if (!idx.cities.has(cap)) continue;
        out.capitals.push(cap);
        for (const c of cityMileposts(map, cap)) for (const m of milepostsWithin(map, c, e.radius)) set.add(m);
      }
      out.mileposts = [...set].sort((a, b) => a - b);
      out.bounds = out.mileposts;
      break;
    }
    case 'tax':
      break;
  }
  return out;
}

/**
 * Area of event `cardId` on the map. `removed` are track edges deleted when the
 * card was drawn (e.g. the prev/next track diff); only those on the flooded
 * water are kept as "washed out". Returns null if the id is not an event card.
 */
export function eventArea(
  content: GameContent,
  state: GameState,
  cardId: number,
  removed: readonly (EdgeKey | [MilepostId, MilepostId])[] = [],
): EventArea | null {
  const card = getEvent(content, cardId);
  if (!card) return null;
  let cache = baseCache.get(content);
  if (!cache) baseCache.set(content, (cache = new Map()));
  let base = cache.get(cardId);
  if (base === undefined) cache.set(cardId, (base = baseArea(content, state, card)));
  if (!base) return null;
  let washedOut: [MilepostId, MilepostId][] = [];
  if (base.kind === 'flood' && removed.length) {
    const flooded = new Set(base.edges.map(([a, b]) => edgeKey(a, b)));
    washedOut = removed
      .map((r) => (typeof r === 'string' ? parseEdgeKey(r) : r))
      .filter(([a, b]) => flooded.has(edgeKey(a, b)));
  }
  let players: number[] = [];
  if (base.kind === 'derailment') {
    const zone = new Set(base.mileposts);
    players = state.players.filter((p) => p.position != null && zone.has(p.position)).map((p) => p.id);
  }
  return { ...base, washedOut, players };
}

/** Track edges present in `prev` but gone in `next` (e.g. washed away by a flood). */
export function removedTrack(prev: GameState, next: GameState): EdgeKey[] {
  return Object.keys(prev.track).filter((k) => !(k in next.track));
}

// ------------------------------------------------------------------ labels

export const EVENT_ICON: Record<EventKind, string> = {
  strike: '✋',
  flood: '⚠',
  blizzard: '❄',
  gale: '💨',
  derailment: '💥',
  tax: '💰',
};

const KIND_NAME: Record<EventKind, string> = {
  strike: 'Strike',
  flood: 'Flood',
  blizzard: 'Blizzard',
  gale: 'Gale',
  derailment: 'Derailment',
  tax: 'Tax',
};

/** "Southern Andes & Atacama" -> "Southern Andes" (chips stay short). */
function shortRegion(content: GameContent, id: string): string {
  const name = content.map.regions.find((r) => r.id === id)?.name ?? id;
  return name.split(' & ')[0];
}

/** Short place of an event for chips: "Paraná", "Southern Andes", "coastal cities". */
export function eventPlace(content: GameContent, card: EventCard): string {
  const e = card.effect;
  const map = content.map;
  switch (e.type) {
    case 'strike':
      if (e.scope === 'all') return 'everywhere';
      if (e.scope === 'coastal') return 'coastal cities';
      if (e.scope === 'inland') return 'inland cities';
      return shortRegion(content, e.scope.region);
    case 'flood':
      return map.water.find((w) => w.id === e.waterId)?.name ?? e.waterId;
    case 'blizzard':
    case 'gale':
      return shortRegion(content, e.region);
    case 'derailment':
      return e.capitalIds.map((c) => map.cities.find((x) => x.id === c)?.name ?? c).join(' & ');
    case 'tax':
      return 'all players';
  }
}

/** Chip label, e.g. { icon: '⚠', text: 'Flood · Paraná' }. */
export function eventLabel(content: GameContent, card: EventCard): { icon: string; text: string } {
  return { icon: EVENT_ICON[card.effect.type], text: `${KIND_NAME[card.effect.type]} · ${eventPlace(content, card)}` };
}
