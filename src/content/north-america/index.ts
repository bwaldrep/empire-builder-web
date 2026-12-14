import type { GameContent } from '../../engine/types.ts';
import { rules } from '../config.ts';
import { atlas } from './atlas.ts';
import { contracts } from './contracts.ts';
import { events } from './events.ts';
import { goods } from './goods.ts';
import { northAmericaMap } from './map.ts';

/** The North America board: real geography, original game design. */
export const northAmerica: GameContent = {
  map: northAmericaMap,
  goods,
  contracts,
  events,
  rules,
  atlas,
};

export { northAmericaMap };
