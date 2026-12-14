import type { GameContent } from '../../engine/types.ts';
import { rules } from '../config.ts';
import { atlas } from './atlas.ts';
import { contracts } from './contracts.ts';
import { events } from './events.ts';
import { goods } from './goods.ts';
import { europeMap } from './map.ts';

/** The Europe board: real geography, original game design. */
export const europe: GameContent = {
  map: europeMap,
  goods,
  contracts,
  events,
  rules,
  atlas,
};

export { europeMap };
