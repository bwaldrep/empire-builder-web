/**
 * Small hand-written fixture used by engine tests (independent of Meridia content).
 *
 *   col   0123456789AB
 *   r0   "  ........  "
 *   r1   " .....hh... "
 *   r2   "......hPh..."      Alba (capital) centre (2,2)
 *   r3   "......hPh..."
 *   r4   "............"
 *   r5   "............"      Tor (town) (5,5); Brack (capital) centre (5,9)
 *   r6   "............"      Ferry port (6,1)
 *   r7   "    ........"      Wick (village) (7,6)
 *   r8   "... ........"      Island; ferry port (8,1)
 *   r9   "... ........"      Skerry (village) (9,1)
 *
 * River Ash runs between columns 4 and 5 in rows 0–4. Lake Mere crosses a
 * few edges near (8,8). Regions: 'N' rows 0–4, 'S' rows 5–9.
 */
import type { ContractCard, EventCard, GameContent, MapDef, MilepostId, RulesConfig } from '../types.ts';

export const COLS = 12;
export const ROWS = 10;
export const id = (r: number, c: number): MilepostId => r * COLS + c;
const x = (r: number, c: number) => c + (r & 1 ? 0.5 : 0);

const terrainGrid = [
  '  ........  ',
  ' .....hh... ',
  '......hPh...',
  '......hPh...',
  '............',
  '............',
  '............',
  '    ........',
  '... ........',
  '... ........',
];

const regionGrid = terrainGrid.map((row, r) =>
  row
    .split('')
    .map((ch) => (ch === ' ' ? ' ' : r <= 4 ? 'N' : 'S'))
    .join(''),
);

// River edges: every lattice edge crossing the line x = 4.75 within rows 0..4.
function riverEdges(): [MilepostId, MilepostId][] {
  const out: [MilepostId, MilepostId][] = [];
  for (let r = 0; r <= 4; r++) {
    for (let c = 0; c < COLS; c++) {
      const odd = r & 1;
      const cand: [number, number][] = [[r, c + 1]];
      if (r < 4) cand.push([r + 1, odd ? c : c - 1], [r + 1, odd ? c + 1 : c]);
      for (const [r2, c2] of cand) {
        if (c2 < 0 || c2 >= COLS) continue;
        const a = x(r, c);
        const b = x(r2, c2);
        if ((a < 4.75 && b > 4.75) || (a > 4.75 && b < 4.75)) out.push([id(r, c), id(r2, c2)]);
      }
    }
  }
  return out;
}

export const tinyMap: MapDef = {
  id: 'tiny',
  name: 'Tinyland',
  cols: COLS,
  rows: ROWS,
  terrainGrid,
  regionGrid,
  regions: [
    { id: 'N', name: 'North' },
    { id: 'S', name: 'South' },
  ],
  cities: [
    { id: 'alba', name: 'Alba', kind: 'capital', milepost: id(2, 2), supplies: ['coal'] },
    { id: 'brack', name: 'Brack', kind: 'capital', milepost: id(5, 9), supplies: ['iron'] },
    { id: 'tor', name: 'Tor', kind: 'town', milepost: id(5, 5), supplies: ['wine'] },
    { id: 'wick', name: 'Wick', kind: 'village', milepost: id(7, 6), supplies: ['wool'] },
    { id: 'skerry', name: 'Skerry', kind: 'village', milepost: id(9, 1), supplies: ['fish'] },
  ],
  water: [
    { id: 'ash', name: 'River Ash', kind: 'river', edges: riverEdges() },
    {
      id: 'mere',
      name: 'Lake Mere',
      kind: 'lake',
      edges: [
        [id(8, 7), id(8, 8)],
        [id(8, 8), id(8, 9)],
        [id(8, 8), id(9, 8)],
      ],
    },
  ],
  ferries: [{ id: 'sound', name: 'Skerry Sound Ferry', ends: [id(6, 1), id(8, 1)], cost: 8 }],
};

export const tinyRules: RulesConfig = {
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
  winCapitals: 2,
  terrainCost: { plain: 1, hills: 2, peaks: 5, jungle: 3, village: 3, town: 3, capital: 5 },
  riverCost: 2,
  lakeCost: 3,
  ferryMaxOwners: 2,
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

const D = (cityId: string, goodId: string, payout: number) => ({ cityId, goodId, payout });

export const tinyContracts: ContractCard[] = [
  [D('brack', 'coal', 12), D('tor', 'fish', 15), D('wick', 'iron', 10)],
  [D('alba', 'iron', 12), D('skerry', 'wine', 18), D('tor', 'coal', 9)],
  [D('tor', 'iron', 8), D('brack', 'wool', 9), D('alba', 'fish', 16)],
  [D('wick', 'coal', 11), D('alba', 'wine', 10), D('skerry', 'iron', 20)],
  [D('brack', 'fish', 17), D('wick', 'wine', 6), D('alba', 'wool', 12)],
  [D('skerry', 'coal', 19), D('tor', 'wool', 7), D('brack', 'wine', 9)],
  [D('alba', 'iron', 14), D('wick', 'fish', 13), D('tor', 'coal', 8)],
  [D('brack', 'coal', 13), D('skerry', 'wool', 14), D('wick', 'iron', 9)],
  [D('tor', 'fish', 14), D('alba', 'wool', 11), D('brack', 'wine', 8)],
  [D('wick', 'coal', 10), D('brack', 'fish', 18), D('alba', 'wine', 11)],
  [D('skerry', 'iron', 21), D('tor', 'wool', 6), D('alba', 'fish', 15)],
  [D('brack', 'coal', 11), D('wick', 'wine', 7), D('tor', 'iron', 9)],
].map((demands, i) => ({ kind: 'contract' as const, id: i + 1, demands: demands as ContractCard['demands'] }));

export const tinyEvents: EventCard[] = [
  { kind: 'event', id: 101, name: 'General Strike', text: 'No loading anywhere.', effect: { type: 'strike', scope: 'all' } },
  { kind: 'event', id: 102, name: 'Dock Strike', text: 'No loading in coastal cities.', effect: { type: 'strike', scope: 'coastal' } },
  { kind: 'event', id: 103, name: 'Ash Flood', text: 'The Ash floods.', effect: { type: 'flood', waterId: 'ash' } },
  { kind: 'event', id: 104, name: 'Northern Blizzard', text: 'Snow in the North.', effect: { type: 'blizzard', region: 'N' } },
  { kind: 'event', id: 105, name: 'Southern Gale', text: 'Storm on the south coast.', effect: { type: 'gale', region: 'S', distance: 1 } },
  { kind: 'event', id: 106, name: 'Alba Derailment', text: 'Trains near Alba derail.', effect: { type: 'derailment', capitalIds: ['alba'], radius: 2 } },
  { kind: 'event', id: 107, name: 'Windfall Tax', text: 'Everyone pays tax.', effect: { type: 'tax' } },
  { kind: 'event', id: 108, name: 'Northern Strike', text: 'No loading in the North.', effect: { type: 'strike', scope: { region: 'N' } } },
];

export const tinyContent: GameContent = {
  map: tinyMap,
  goods: [
    { id: 'coal', name: 'Coal', icon: 'C', supply: 3 },
    { id: 'iron', name: 'Iron', icon: 'I', supply: 3 },
    { id: 'wine', name: 'Wine', icon: 'W', supply: 3 },
    { id: 'wool', name: 'Wool', icon: 'L', supply: 3 },
    { id: 'fish', name: 'Fish', icon: 'F', supply: 3 },
  ],
  contracts: tinyContracts,
  events: tinyEvents,
  rules: tinyRules,
};

export const twoPlayers = [
  { name: 'Ada', color: '#c33', kind: 'human' as const },
  { name: 'Bo', color: '#33c', kind: 'human' as const },
];

export const threePlayers = [...twoPlayers, { name: 'Cy', color: '#3c3', kind: 'ai' as const }];
