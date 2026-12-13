import type { GoodDef } from '../../engine/types.ts';

/**
 * Trade goods of the South America board, drawn from real regional economies.
 * Suppliers are listed on each city in map.ts (see gen/design.ts). Goods with a
 * single or very concentrated source, or high value per load, have a smaller
 * shared supply (3). Background for each good lives in atlas.ts.
 */
export const goods: GoodDef[] = [
  { id: 'coffee', name: 'Coffee', icon: '☕', supply: 4 },
  { id: 'cocoa', name: 'Cocoa', icon: '🍫', supply: 4 },
  { id: 'sugar', name: 'Sugar', icon: '🍬', supply: 4 },
  { id: 'bananas', name: 'Bananas', icon: '🍌', supply: 4 },
  { id: 'flowers', name: 'Cut Flowers', icon: '💐', supply: 3 },
  { id: 'soy', name: 'Soybeans', icon: '🫘', supply: 4 },
  { id: 'wheat', name: 'Wheat', icon: '🌾', supply: 4 },
  { id: 'beef', name: 'Beef', icon: '🥩', supply: 4 },
  { id: 'wool', name: 'Wool', icon: '🧶', supply: 4 },
  { id: 'wine', name: 'Wine', icon: '🍷', supply: 4 },
  { id: 'mate', name: 'Yerba Maté', icon: '🧉', supply: 4 },
  { id: 'quinoa', name: 'Quinoa', icon: '🥣', supply: 4 },
  { id: 'cashews', name: 'Cashews', icon: '🥜', supply: 3 },
  { id: 'salmon', name: 'Salmon', icon: '🍣', supply: 4 },
  { id: 'fishmeal', name: 'Fishmeal', icon: '🐟', supply: 4 },
  { id: 'timber', name: 'Timber', icon: '🪵', supply: 4 },
  { id: 'rubber', name: 'Rubber', icon: '🛞', supply: 4 },
  { id: 'oil', name: 'Crude Oil', icon: '🛢️', supply: 4 },
  { id: 'copper', name: 'Copper', icon: '🟠', supply: 4 },
  { id: 'iron', name: 'Iron Ore', icon: '⛏️', supply: 4 },
  { id: 'bauxite', name: 'Bauxite', icon: '🪨', supply: 4 },
  { id: 'tin', name: 'Tin', icon: '🥫', supply: 4 },
  { id: 'silver', name: 'Silver', icon: '🥈', supply: 3 },
  { id: 'lithium', name: 'Lithium', icon: '🔋', supply: 3 },
  { id: 'nitrates', name: 'Nitrates', icon: '⚗️', supply: 3 },
  { id: 'emeralds', name: 'Emeralds', icon: '💎', supply: 3 },
];
