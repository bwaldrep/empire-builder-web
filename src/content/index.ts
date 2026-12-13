import type { GameContent } from '../engine/types.ts';
import { rules } from './config.ts';
import { contracts } from './contracts.ts';
import { events } from './events.ts';
import { goods } from './goods.ts';
import { meridiaMap } from './map.ts';

/** The complete original content set: the continent of Meridia. */
export const meridia: GameContent = {
  map: meridiaMap,
  goods,
  contracts,
  events,
  rules,
};

export { rules, contracts, events, goods, meridiaMap };
