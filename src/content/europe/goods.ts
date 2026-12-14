import type { GoodDef } from '../../engine/types.ts';

/**
 * Trade goods of the Europe board, drawn from real regional economies.
 * Suppliers are listed on each city in map.ts (see gen/design.ts). Goods with a
 * single or very concentrated source, or high value per load, have a smaller
 * shared supply (3). Background for each good lives in atlas.ts.
 */
export const goods: GoodDef[] = [
  { id: 'wheat', name: 'Wheat', icon: '🌾', supply: 4 },
  { id: 'sunflower', name: 'Sunflower Oil', icon: '🌻', supply: 4 },
  { id: 'potatoes', name: 'Potatoes', icon: '🥔', supply: 4 },
  { id: 'apples', name: 'Apples', icon: '🍎', supply: 4 },
  { id: 'citrus', name: 'Citrus Fruit', icon: '🍊', supply: 4 },
  { id: 'oliveoil', name: 'Olive Oil', icon: '🫒', supply: 4 },
  { id: 'wine', name: 'Wine', icon: '🍷', supply: 4 },
  { id: 'beer', name: 'Beer', icon: '🍺', supply: 4 },
  { id: 'whisky', name: 'Whisky', icon: '🥃', supply: 3 },
  { id: 'cheese', name: 'Cheese', icon: '🧀', supply: 4 },
  { id: 'paprika', name: 'Paprika', icon: '🌶️', supply: 3 },
  { id: 'tobacco', name: 'Tobacco', icon: '🍂', supply: 3 },
  { id: 'flowers', name: 'Cut Flowers', icon: '🌷', supply: 3 },
  { id: 'salmon', name: 'Salmon', icon: '🐟', supply: 4 },
  { id: 'cod', name: 'Cod', icon: '🎣', supply: 4 },
  { id: 'timber', name: 'Timber', icon: '🪵', supply: 4 },
  { id: 'pulp', name: 'Pulp & Paper', icon: '📜', supply: 4 },
  { id: 'cork', name: 'Cork', icon: '🍾', supply: 3 },
  { id: 'textiles', name: 'Textiles', icon: '🧵', supply: 4 },
  { id: 'glass', name: 'Glassware', icon: '🔮', supply: 3 },
  { id: 'marble', name: 'Marble', icon: '🏛️', supply: 3 },
  { id: 'amber', name: 'Amber', icon: '🟡', supply: 3 },
  { id: 'coal', name: 'Coal', icon: '⚫', supply: 4 },
  { id: 'ironore', name: 'Iron Ore', icon: '⛏️', supply: 4 },
  { id: 'steel', name: 'Steel', icon: '🏗️', supply: 4 },
  { id: 'oil', name: 'Crude Oil', icon: '🛢️', supply: 4 },
  { id: 'chemicals', name: 'Chemicals', icon: '🧪', supply: 4 },
  { id: 'cars', name: 'Cars', icon: '🚗', supply: 4 },
];
