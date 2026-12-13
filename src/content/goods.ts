import type { GoodDef } from '../engine/types.ts';

/**
 * Trade goods of Meridia. Suppliers are listed on each city in map.ts
 * (see gen/meridia.ts). Luxury goods have a smaller shared supply (3).
 */
export const goods: GoodDef[] = [
  { id: 'grain', name: 'Grain', icon: '🌾', supply: 4 },
  { id: 'wine', name: 'Wine', icon: '🍷', supply: 4 },
  { id: 'cheese', name: 'Cheese', icon: '🧀', supply: 4 },
  { id: 'fish', name: 'Smoked Fish', icon: '🐟', supply: 4 },
  { id: 'salt', name: 'Sea Salt', icon: '🧂', supply: 4 },
  { id: 'timber', name: 'Timber', icon: '🪵', supply: 4 },
  { id: 'coal', name: 'Coal', icon: '🪨', supply: 4 },
  { id: 'iron', name: 'Iron Ore', icon: '⛏️', supply: 4 },
  { id: 'copper', name: 'Copper', icon: '🪙', supply: 4 },
  { id: 'wool', name: 'Wool', icon: '🧶', supply: 4 },
  { id: 'tea', name: 'Highland Tea', icon: '🍵', supply: 4 },
  { id: 'honey', name: 'Honey', icon: '🍯', supply: 4 },
  { id: 'olives', name: 'Olives', icon: '🫒', supply: 4 },
  { id: 'citrus', name: 'Citrus', icon: '🍋', supply: 4 },
  { id: 'cattle', name: 'Cattle', icon: '🐄', supply: 4 },
  { id: 'pottery', name: 'Pottery', icon: '🏺', supply: 4 },
  { id: 'glass', name: 'Glassware', icon: '🥃', supply: 4 },
  { id: 'machinery', name: 'Machinery', icon: '⚙️', supply: 4 },
  { id: 'lampoil', name: 'Lamp Oil', icon: '🛢️', supply: 4 },
  { id: 'indigo', name: 'Indigo Dye', icon: '🎨', supply: 3 },
  { id: 'saffron', name: 'Saffron', icon: '🌼', supply: 3 },
  { id: 'gems', name: 'Gemstones', icon: '💎', supply: 3 },
  { id: 'truffles', name: 'Truffles', icon: '🍄', supply: 3 },
  { id: 'pearls', name: 'Pearls', icon: '🦪', supply: 3 },
];
