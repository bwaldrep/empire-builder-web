import type { GameContent } from '../engine/types';
import { rules } from './config';
import { contracts } from './contracts';
import { events } from './events';
import { goods } from './goods';
import { meridiaMap } from './map';

/** The complete original content set: the continent of Meridia. */
export const meridia: GameContent = {
  map: meridiaMap,
  goods,
  contracts,
  events,
  rules,
};

export { rules, contracts, events, goods, meridiaMap };
