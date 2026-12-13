import type { GameContent } from '../../engine/types.ts';
import { rules } from '../config.ts';
import { atlas } from './atlas.ts';
import { contracts } from './contracts.ts';
import { events } from './events.ts';
import { goods } from './goods.ts';
import { southAmericaMap } from './map.ts';

/** The South America board: real geography, original game design. */
export const southAmerica: GameContent = {
  map: southAmericaMap,
  goods,
  contracts,
  events,
  rules,
  atlas,
};

export { southAmericaMap };
