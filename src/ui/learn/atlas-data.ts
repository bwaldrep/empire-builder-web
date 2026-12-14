/**
 * Pure (DOM-free) helpers over a content pack's atlas: lookups, grouping,
 * "what did the player just learn about?" from an applied action, and map
 * hit-resolution for tap-to-learn. Everything here is derived from structured
 * content data and is unit-tested in node.
 */
import { connectedCapitals, latticeDistance, waterOnEdge } from '../../engine/index.ts';
import type { Action, AtlasEntry, AtlasKind, EventCard, GameContent, GameState, MilepostId } from '../../engine/types.ts';
import { mapModel, nearestMilepost, S } from '../map/geometry.ts';

export interface AtlasIndex {
  entries: AtlasEntry[];
  byId: Map<string, AtlasEntry>;
}

const cache = new WeakMap<GameContent, AtlasIndex>();

/** Atlas lookup for a pack, or null if the pack has no atlas (learning UI hidden). */
export function atlasOf(content: GameContent): AtlasIndex | null {
  if (!content.atlas || content.atlas.length === 0) return null;
  let a = cache.get(content);
  if (!a) {
    a = { entries: content.atlas, byId: new Map(content.atlas.map((e) => [e.id, e])) };
    cache.set(content, a);
  }
  return a;
}

export function entryOf(content: GameContent, id: string | null | undefined): AtlasEntry | undefined {
  return id ? atlasOf(content)?.byId.get(id) : undefined;
}

export type AtlasGroupKey = 'country' | 'city' | 'good' | 'water' | 'feature' | 'event';

export interface AtlasGroup {
  key: AtlasGroupKey;
  label: string;
  kinds: AtlasKind[];
  icon: string;
}

export const ATLAS_GROUPS: AtlasGroup[] = [
  { key: 'country', label: 'Countries', kinds: ['country'], icon: '⚑' },
  { key: 'city', label: 'Cities', kinds: ['city'], icon: '●' },
  { key: 'good', label: 'Goods', kinds: ['good'], icon: '▣' },
  { key: 'water', label: 'Rivers & lakes', kinds: ['river', 'lake'], icon: '≈' },
  { key: 'feature', label: 'Landscapes', kinds: ['feature'], icon: '▲' },
  { key: 'event', label: 'Real events', kinds: ['event'], icon: '✦' },
];

export function groupOf(kind: AtlasKind): AtlasGroup {
  return ATLAS_GROUPS.find((g) => g.kinds.includes(kind)) ?? ATLAS_GROUPS[0];
}

export const KIND_LABEL: Record<AtlasKind, string> = {
  country: 'Country',
  city: 'City',
  good: 'Good',
  river: 'River',
  lake: 'Lake',
  feature: 'Landscape',
  event: 'Real-world event',
};

/** First sentence of a summary (for one-line toasts). */
export function firstSentence(text: string, max = 170): string {
  const m = /^(.+?[.!?])(?=\s+[A-Z(“"]|$)/.exec(text.trim());
  const s = m ? m[1] : text.trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

/** "La Paz, Bolivia" (country omitted when unknown). */
export function cityLine(content: GameContent, cityId: string): string {
  const city = content.map.cities.find((c) => c.id === cityId);
  if (!city) return cityId;
  const country = content.map.countries?.find((k) => k.id === city.country);
  return country ? `${city.name}, ${country.name}` : city.name;
}

// ------------------------------------------------------------ unlocks from play

const has = (content: GameContent, id: string) => atlasOf(content)?.byId.has(id) ?? false;

function cityIds(content: GameContent, at: MilepostId): string[] {
  const city = mapModel(content).cityAt.get(at);
  if (!city) return [];
  return [`city:${city.id}`, city.country ? `country:${city.country}` : ''];
}

/** Atlas ids of features whose label point is within `radius` lattice steps of any milepost. */
export function featuresNear(content: GameContent, mileposts: MilepostId[], radius = 2): string[] {
  const out: string[] = [];
  for (const f of content.map.features ?? []) {
    if (mileposts.some((m) => latticeDistance(content.map, m, f.labelAt) <= radius)) out.push(`feature:${f.id}`);
  }
  return out;
}

/** Atlas ids of rivers/lakes (and ferries with an atlas entry) crossed along a path. */
export function waterOnPath(content: GameContent, path: MilepostId[]): string[] {
  const out: string[] = [];
  for (let i = 1; i < path.length; i++) {
    for (const w of waterOnEdge(content.map, path[i - 1], path[i])) out.push(`water:${w.id}`);
    for (const f of content.map.ferries) {
      const [a, b] = f.ends;
      if ((a === path[i - 1] && b === path[i]) || (b === path[i - 1] && a === path[i])) out.push(`water:${f.id}`);
    }
  }
  return out;
}

/** Event cards drawn (and resolved) by this action: normally new in the discard pile. */
export function drawnEvents(content: GameContent, prev: GameState, next: GameState): EventCard[] {
  const before = new Set(prev.discard);
  const out: EventCard[] = [];
  for (const id of next.discard) {
    if (before.has(id)) continue;
    const ev = content.events.find((e) => e.id === id);
    if (ev) out.push(ev);
  }
  // A reshuffle during the draw can hide an event from the discard comparison.
  for (const { cardId } of next.activeEvents) {
    if (prev.activeEvents.some((e) => e.cardId === cardId) || out.some((e) => e.id === cardId)) continue;
    const ev = content.events.find((e) => e.id === cardId);
    if (ev) out.push(ev);
  }
  return out;
}

/** One action can draw several floods. Report the total change once. */
export function floodImpact(content: GameContent, prev: GameState, next: GameState): string {
  const losses: string[] = [];
  for (const player of prev.players) {
    if (player.kind !== 'human') continue;
    const before = connectedCapitals(content, prev, player.id).length;
    const after = connectedCapitals(content, next, player.id).length;
    if (after < before) losses.push(`${player.name} ${before} → ${after}`);
  }
  return losses.length ? ` Linked capitals after flooding: ${losses.join(', ')}.` : '';
}

/**
 * Atlas ids the acting player "discovers" through an applied action:
 * cities (+ country) the train passes or stops in, rivers/lakes crossed,
 * features within 2 mileposts, goods picked up / delivered (+ the city).
 * Event discoveries are separate (see `drawnEvents`) because any player can
 * draw them. Only ids present in the atlas are returned, deduplicated.
 */
export function unlocksForAction(content: GameContent, action: Action, prev: GameState, next: GameState): string[] {
  if (!atlasOf(content)) return [];
  const ids: string[] = [];
  const p = next.players[action.player];
  switch (action.type) {
    case 'move': {
      // A ferry move ends on the boat; the path still names the mileposts passed.
      for (const m of action.path) ids.push(...cityIds(content, m));
      ids.push(...waterOnPath(content, action.path));
      ids.push(...featuresNear(content, action.path));
      break;
    }
    case 'placeTrain':
      ids.push(...cityIds(content, action.at), ...featuresNear(content, [action.at]));
      break;
    case 'pickup':
    case 'deliver': {
      const goodId =
        action.type === 'pickup'
          ? action.goodId
          : content.contracts.find((c) => c.id === action.cardId)?.demands[action.demandIndex]?.goodId;
      if (goodId) ids.push(`good:${goodId}`);
      const at = p?.position ?? prev.players[action.player]?.position;
      if (at != null) ids.push(...cityIds(content, at));
      break;
    }
    default:
      break;
  }
  return [...new Set(ids)].filter((id) => id && has(content, id));
}

// ------------------------------------------------------------ map hit-resolution

/** Squared distance from point to segment. */
function segD2(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
  const x = ax + t * dx - px;
  const y = ay + t * dy - py;
  return x * x + y * y;
}

/** Nearest water crossing (river/lake edge) to a world point: [atlasId, distance in world units]. */
function nearestWater(content: GameContent, wx: number, wy: number): [string, number] | null {
  const m = mapModel(content);
  let best: [string, number] | null = null;
  for (const w of content.map.water) {
    const id = `water:${w.id}`;
    if (!has(content, id)) continue;
    for (const [a, b] of w.edges) {
      const d = Math.sqrt(segD2(wx, wy, m.xs[a], m.ys[a], m.xs[b], m.ys[b]));
      if (!best || d < best[1]) best = [id, d];
    }
  }
  return best;
}

/**
 * Which atlas entry a tap at world point (wx, wy) is "about":
 * a city; else a river/lake crossing drawn right under the finger; else the
 * nearest feature label within a few mileposts; else a nearby river/lake;
 * else the country of the nearest land milepost. `hit` is the tap radius
 * in world units (the map uses ~24 CSS px).
 */
export function atlasAt(content: GameContent, wx: number, wy: number, hit = S * 1.2): string | null {
  if (!atlasOf(content)) return null;
  const m = mapModel(content);
  const near = nearestMilepost(m, wx, wy, hit);
  if (near != null) {
    const city = m.cityAt.get(near);
    if (city && has(content, `city:${city.id}`)) return `city:${city.id}`;
  }
  const water = nearestWater(content, wx, wy);
  if (water && water[1] <= S * 0.45) return water[0];
  let feature: [string, number] | null = null;
  for (const f of content.map.features ?? []) {
    const id = `feature:${f.id}`;
    if (!has(content, id)) continue;
    const d = Math.hypot(m.xs[f.labelAt] - wx, m.ys[f.labelAt] - wy);
    if (d <= S * 3 && (!feature || d < feature[1])) feature = [id, d];
  }
  if (feature) return feature[0];
  if (water && water[1] <= S * 1.1) return water[0];
  const land = near ?? nearestMilepost(m, wx, wy, S * 3);
  const k = land != null ? m.country[land] : null;
  return k && has(content, `country:${k}`) ? `country:${k}` : null;
}

/** Milepost to centre on for "Show on map". */
export function entryMilepost(content: GameContent, id: string): MilepostId | null {
  const [kind, key] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)];
  const map = content.map;
  const m = mapModel(content);
  switch (kind) {
    case 'city':
      return m.cityById.get(key)?.milepost ?? null;
    case 'feature':
      return map.features?.find((f) => f.id === key)?.labelAt ?? null;
    case 'water': {
      const w = map.water.find((x) => x.id === key);
      if (w && w.edges.length) return w.edges[Math.floor(w.edges.length / 2)][0];
      return map.ferries.find((f) => f.id === key)?.ends[0] ?? null;
    }
    case 'good':
      return m.suppliers.get(key)?.[0]?.milepost ?? null;
    case 'country': {
      const label = m.countryLabels.find((l) => l.text === (map.countries?.find((k) => k.id === key)?.name ?? '').replace(/ \(.*\)$/, ''));
      if (!label) return null;
      return nearestMilepost(m, label.x, label.y, S * 2);
    }
    default:
      return null;
  }
}
