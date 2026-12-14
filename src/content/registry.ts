/**
 * Every playable content pack, keyed by the id that createGame stores in
 * `state.contentId` (= `content.map.id`). UI, storage and the AI worker resolve
 * content through here instead of importing a pack directly.
 */
import type { GameContent } from '../engine/types.ts';
import { europe } from './europe/index.ts';
import { meridia } from './index.ts';
import { northAmerica } from './north-america/index.ts';
import { southAmerica } from './south-america/index.ts';

export interface ContentPackInfo {
  id: string;
  name: string;
  description: string;
}

export const contentPacks: Record<string, GameContent> = {
  [southAmerica.map.id]: southAmerica,
  [northAmerica.map.id]: northAmerica,
  [europe.map.id]: europe,
  [meridia.map.id]: meridia,
};

/** Default board for new games. */
export const defaultContentId: string = southAmerica.map.id;

/** Content pack for a stored `state.contentId`, or undefined if unknown. */
export function getContent(id: string): GameContent | undefined {
  return Object.prototype.hasOwnProperty.call(contentPacks, id) ? contentPacks[id] : undefined;
}

/** Packs for map pickers, default first. */
export const contentPackList: ContentPackInfo[] = [
  {
    id: southAmerica.map.id,
    name: southAmerica.map.name,
    description: 'The real continent: Andes, Amazon and Pampas, 13 countries, 8 major cities, 26 real regional goods.',
  },
  {
    id: northAmerica.map.id,
    name: northAmerica.map.name,
    description: 'The real continent from Alaska to Panama: Rockies, Great Lakes and Mississippi, 10 countries, 8 major cities, 27 real regional goods.',
  },
  {
    id: europe.map.id,
    name: europe.map.name,
    description: 'The real continent from Lisbon to Moscow and the North Cape to Istanbul: Alps, Rhine and Danube, 39 countries, 8 major cities, 28 real regional goods.',
  },
  {
    id: meridia.map.id,
    name: meridia.map.name,
    description: 'An invented continent split by the Thornspine range, with two ferry-only islands.',
  },
];
