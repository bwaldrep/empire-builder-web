import type { RulesConfig } from '../engine/types.ts';

/** Every tunable rule number (see docs/RULES.md). Money is in ƒ millions. */
export const rules: RulesConfig = {
  startingCash: 50,
  buildBudgetPerTurn: 20,
  upgradeCost: 20,
  initialBuildTurns: 2,
  maxCapitalExitsPerTurn: 2,
  villagePlayerLimit: 2,
  townPlayerLimit: 3,
  sharedTrackFee: 4,
  handSize: 3,
  winCash: 250,
  winCapitals: 7,
  terrainCost: {
    plain: 1,
    hills: 2,
    peaks: 5,
    jungle: 3,
    village: 3,
    town: 3,
    capital: 5,
  },
  riverCost: 2,
  lakeCost: 3,
  ferryMaxOwners: 2,
  /** Windfall tax: the highest band whose minCash <= cash applies. */
  taxBands: [
    { minCash: 0, tax: 0 },
    { minCash: 50, tax: 10 },
    { minCash: 100, tax: 15 },
    { minCash: 150, tax: 20 },
    { minCash: 200, tax: 25 },
  ],
  trains: {
    freight: { type: 'freight', name: 'Freight', speed: 9, capacity: 2, upgradesTo: ['fast', 'heavy'] },
    fast: { type: 'fast', name: 'Fast Freight', speed: 12, capacity: 2, upgradesTo: ['express'] },
    heavy: { type: 'heavy', name: 'Heavy Freight', speed: 9, capacity: 3, upgradesTo: ['express'] },
    express: { type: 'express', name: 'Express Hauler', speed: 12, capacity: 3, upgradesTo: [] },
  },
};
