import type { GoodDef } from '../../engine/types.ts';

/**
 * Trade goods of the North America board, drawn from real regional economies.
 * Suppliers are listed on each city in map.ts (see gen/design.ts). Goods with a
 * single or very concentrated source, or high value per load, have a smaller
 * shared supply (3). Background for each good lives in atlas.ts.
 */
export const goods: GoodDef[] = [
  { id: 'wheat', name: 'Wheat', icon: '🌾', supply: 4 },
  { id: 'corn', name: 'Corn', icon: '🌽', supply: 4 },
  { id: 'soybeans', name: 'Soybeans', icon: '🫘', supply: 4 },
  { id: 'cattle', name: 'Cattle', icon: '🐄', supply: 4 },
  { id: 'cotton', name: 'Cotton', icon: '☁️', supply: 4 },
  { id: 'oranges', name: 'Oranges', icon: '🍊', supply: 4 },
  { id: 'apples', name: 'Apples', icon: '🍎', supply: 4 },
  { id: 'avocados', name: 'Avocados', icon: '🥑', supply: 3 },
  { id: 'coffee', name: 'Coffee', icon: '☕', supply: 4 },
  { id: 'bananas', name: 'Bananas', icon: '🍌', supply: 4 },
  { id: 'maple', name: 'Maple Syrup', icon: '🍁', supply: 3 },
  { id: 'wine', name: 'Wine', icon: '🍷', supply: 4 },
  { id: 'tequila', name: 'Tequila', icon: '🥃', supply: 3 },
  { id: 'salmon', name: 'Salmon', icon: '🍣', supply: 4 },
  { id: 'lobster', name: 'Lobster', icon: '🦞', supply: 3 },
  { id: 'lumber', name: 'Lumber', icon: '🪵', supply: 4 },
  { id: 'oil', name: 'Crude Oil', icon: '🛢️', supply: 4 },
  { id: 'coal', name: 'Coal', icon: '⚫', supply: 4 },
  { id: 'potash', name: 'Potash', icon: '🧂', supply: 3 },
  { id: 'iron', name: 'Iron Ore', icon: '⛏️', supply: 4 },
  { id: 'steel', name: 'Steel', icon: '🏗️', supply: 4 },
  { id: 'copper', name: 'Copper', icon: '🟠', supply: 4 },
  { id: 'nickel', name: 'Nickel', icon: '🔩', supply: 3 },
  { id: 'silver', name: 'Silver', icon: '🥈', supply: 3 },
  { id: 'gold', name: 'Gold', icon: '🥇', supply: 3 },
  { id: 'automobiles', name: 'Automobiles', icon: '🚗', supply: 4 },
  { id: 'aircraft', name: 'Aircraft Parts', icon: '✈️', supply: 3 },
];
