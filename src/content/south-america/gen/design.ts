// Design data for the South America board, in real longitude/latitude.
// `build.ts` projects everything onto the milepost lattice. Geography is
// simplified to the lattice resolution (one milepost ≈ 1.3–1.5° of arc); a few
// features are deliberately exaggerated so they survive rasterisation (Chiloé,
// Tierra del Fuego, the Río de la Plata and the Amazon mouth, the width of the
// Chilean coastal strip). City selection, goods, payouts and events are
// original to Chalkline Rails.
import type { CityKind } from '../../../engine/types.ts';

/** [longitude, latitude] in degrees (west / south negative). */
export type LL = [number, number];

export const COLS = 44;
export const ROWS = 56;

/** Equirectangular projection onto design space (x = column incl. odd-row half step, y = row). */
export const LON0 = -81.4;
export const X_PER_DEG = 0.75;
export const LAT0 = 12.6;
export const Y_PER_DEG = 0.792; // rows per degree; one row = 0.866 lattice units
export const project = ([lon, lat]: LL): [number, number] => [4 + (lon - LON0) * X_PER_DEG, 0.9 + (LAT0 - lat) * Y_PER_DEG];

// ------------------------------------------------------------------ coastline
// Mainland outline, clockwise from the Colombia–Panama border on the Caribbean.

export const MAINLAND: LL[] = [
  // Caribbean coast
  [-77.4, 8.7], [-76.9, 8.1], [-76.4, 8.9], [-75.8, 9.6], [-75.6, 10.4], [-74.8, 11.1], [-74.1, 11.35],
  [-73.2, 11.3], [-72.3, 11.9], [-71.7, 12.45], [-71.1, 12.0], [-71.3, 11.5], [-71.6, 11.0],
  [-70.9, 11.1], [-70.5, 11.4], [-70.2, 12.15], [-69.8, 11.5], [-68.4, 10.6], [-67.5, 10.6],
  [-66.2, 10.65], [-65.0, 10.1], [-64.0, 10.6], [-62.4, 10.7], [-62.3, 10.0], [-61.4, 9.4],
  // Orinoco delta and the Guiana coast
  [-60.8, 8.6], [-60.0, 8.5], [-59.2, 7.9], [-58.4, 6.9], [-57.2, 6.0], [-55.9, 5.9], [-54.2, 5.8],
  [-53.0, 5.4], [-52.0, 4.6], [-51.4, 4.0], [-50.6, 2.2], [-50.0, 1.4],
  // Amazon mouth (exaggerated estuary north of Marajó)
  [-50.4, 0.6], [-51.3, -0.2], [-52.1, -1.1], [-50.7, -1.0], [-49.5, -0.6], [-48.4, -0.3],
  // north-east coast and the bulge
  [-48.0, -0.8], [-46.8, -0.9], [-45.3, -1.5], [-44.4, -2.3], [-43.2, -2.4], [-41.8, -2.9],
  [-40.0, -2.85], [-38.5, -3.6], [-37.3, -4.6], [-36.0, -5.0], [-35.2, -5.5], [-34.8, -7.1],
  [-34.9, -8.1], [-35.4, -9.2], [-36.3, -10.4], [-37.1, -11.2], [-38.4, -12.8], [-38.9, -13.6],
  [-39.0, -15.0], [-39.1, -17.0], [-39.6, -18.4], [-39.8, -19.7], [-40.3, -20.4], [-40.9, -21.5],
  [-41.9, -22.9], [-43.2, -23.0], [-44.6, -23.3], [-46.3, -24.0], [-47.8, -25.0], [-48.6, -26.3],
  [-48.5, -27.6], [-48.7, -28.4], [-49.6, -29.4], [-50.4, -30.5], [-51.3, -31.4], [-52.2, -32.3],
  [-53.3, -33.7], [-54.2, -34.5], [-55.0, -34.8],
  // Río de la Plata (widened estuary)
  [-56.2, -34.75], [-57.4, -34.2], [-58.3, -33.7], [-58.9, -34.0], [-58.6, -34.7], [-57.6, -35.3],
  [-57.2, -35.8], [-56.7, -36.4],
  // Argentine Atlantic coast and Patagonia
  [-57.5, -37.9], [-58.8, -38.6], [-60.5, -38.9], [-62.0, -38.9], [-62.3, -39.8], [-62.2, -40.6],
  [-63.0, -41.1], [-64.5, -40.8], [-65.1, -41.2], [-64.9, -42.2], [-63.7, -42.5], [-64.3, -42.9],
  [-65.0, -43.4], [-65.2, -44.5], [-65.9, -45.0], [-67.4, -45.6], [-67.6, -46.3], [-66.8, -47.0],
  [-65.9, -47.8], [-67.2, -48.8], [-67.8, -49.6], [-68.4, -50.2], [-69.0, -51.0], [-68.9, -51.6],
  [-68.4, -52.3],
  // Strait of Magellan (north shore) and the far south
  [-69.6, -52.5], [-70.6, -52.8], [-70.95, -53.2], [-71.6, -53.5], [-72.5, -53.1], [-73.5, -52.9],
  [-74.6, -52.4],
  // Pacific coast of Chile, south to north (shifted ~0.5° west north of Chiloé
  // so the strip between ocean and Andes is wide enough to build on)
  [-75.3, -51.0], [-75.5, -49.0], [-75.3, -47.8], [-75.6, -46.7], [-74.6, -45.8], [-73.8, -44.8],
  [-72.9, -44.0], [-72.5, -43.0], [-72.6, -42.0], [-73.3, -41.6], [-74.60, -40.8], [-74.70, -39.6],
  [-74.40, -38.4], [-74.50, -37.2], [-74.00, -36.6], [-73.50, -35.4], [-72.90, -34.2], [-72.55, -33.0],
  [-72.40, -32.0], [-72.30, -30.5], [-72.10, -29.5], [-71.80, -28.0], [-71.60, -27.0], [-71.40, -25.5],
  [-71.30, -24.0], [-71.20, -23.4], [-71.00, -22.0], [-71.00, -20.2], [-70.80, -18.5],
  // Peru and Ecuador
  [-72.30, -17.6], [-73.40, -16.8], [-74.90, -15.9], [-76.40, -14.8], [-77.20, -13.5], [-77.85, -12.3],
  [-78.60, -11.0], [-79.40, -9.5], [-80.40, -7.6], [-80.90, -6.6], [-82.00, -6.0], [-82.20, -4.6],
  [-80.4, -3.4], [-80.1, -3.0], [-80.3, -2.6], [-80.95, -2.2], [-80.8, -1.0], [-80.1, 0.0],
  [-80.0, 0.8],
  // Pacific coast of Colombia
  [-79.0, 1.4], [-78.6, 1.8], [-78.0, 2.6], [-77.4, 3.8], [-77.3, 5.0], [-77.5, 6.5], [-77.9, 7.2],
];

/** Islands reached only by ferry (slightly enlarged to survive rasterisation). */
export const ISLANDS: Record<string, LL[]> = {
  chiloe: [[-74.6, -41.75], [-73.6, -41.8], [-73.4, -42.6], [-73.6, -43.5], [-74.4, -43.5], [-74.75, -42.6]],
  fuego: [
    [-68.4, -52.6], [-67.4, -53.3], [-66.3, -54.1], [-64.9, -54.7], [-66.4, -55.3], [-68.6, -55.6],
    [-70.8, -55.5], [-72.0, -54.7], [-71.4, -54.0], [-70.4, -53.5], [-69.4, -52.8],
  ],
};

// ------------------------------------------------------------------ relief
// Ranges: polyline of [lon, lat, w]; peaks within w (lattice units) of the crest,
// hills up to w + HILL_BAND.

export interface RangeDesign { name: string; line: [number, number, number][]; hillBand: number; peaks: boolean }

export const RANGES: RangeDesign[] = [
  {
    name: 'Andes (main cordillera)', hillBand: 1.25, peaks: true,
    line: [
      [-76.8, 1.4, 0.7], [-77.6, 0.4, 0.8], [-78.4, -0.8, 0.8], [-78.9, -2.5, 0.75], [-79.2, -4.3, 0.65],
      [-78.5, -6.5, 0.75], [-77.3, -8.8, 0.85], [-75.9, -11.0, 0.85], [-74.9, -12.6, 0.85],
      [-73.6, -14.4, 0.8], [-71.6, -15.8, 0.8], [-69.9, -17.6, 0.75], [-68.9, -19.2, 0.75],
      [-68.3, -21.0, 0.75], [-67.8, -23.0, 0.85], [-68.3, -25.0, 0.95], [-68.8, -27.5, 1.0],
      [-69.7, -30.0, 1.0], [-70.0, -32.5, 1.0], [-70.2, -34.5, 0.95], [-70.8, -37.0, 0.85],
      [-71.3, -39.5, 0.75], [-71.8, -42.0, 0.7], [-72.2, -45.0, 0.7], [-72.9, -48.0, 0.75],
      [-73.2, -50.5, 0.75], [-72.6, -52.0, 0.55],
    ],
  },
  {
    name: 'Andes (eastern cordillera)', hillBand: 1.2, peaks: true,
    line: [
      [-75.5, -11.5, 0.6], [-74.7, -12.0, 0.7], [-73.3, -13.0, 0.75], [-71.5, -13.9, 0.75],
      [-69.6, -14.9, 0.75], [-68.1, -16.1, 0.8], [-67.0, -17.6, 0.75], [-66.0, -19.3, 0.75],
      [-65.5, -21.3, 0.7], [-65.7, -23.5, 0.65], [-66.4, -25.5, 0.6], [-67.2, -27.0, 0.5],
    ],
  },
  {
    name: 'Cordillera Oriental and Mérida Andes', hillBand: 1.1, peaks: true,
    line: [
      [-76.6, 1.6, 0.55], [-75.5, 2.6, 0.55], [-74.4, 4.2, 0.6], [-73.5, 5.6, 0.6], [-72.6, 7.2, 0.55],
      [-71.4, 8.3, 0.5], [-70.3, 9.2, 0.45], [-69.6, 9.7, 0.35],
    ],
  },
  {
    name: 'Cordillera Central', hillBand: 0.9, peaks: true,
    line: [[-76.8, 1.6, 0.45], [-76.1, 3.5, 0.45], [-75.6, 5.0, 0.45], [-75.6, 6.6, 0.4], [-75.3, 7.6, 0.3]],
  },
  {
    name: 'Cordillera Occidental', hillBand: 0.8, peaks: false,
    line: [[-77.2, 1.6, 0.2], [-76.7, 3.6, 0.2], [-76.3, 5.6, 0.2], [-76.3, 7.0, 0.2]],
  },
  { name: 'Venezuelan Coastal Range', hillBand: 0.9, peaks: false, line: [[-68.8, 10.2, 0], [-66.5, 10.3, 0], [-64.0, 10.2, 0]] },
  {
    name: 'Serra do Mar', hillBand: 0.85, peaks: false,
    line: [[-40.6, -20.0, 0], [-42.5, -22.2, 0], [-44.5, -22.6, 0], [-46.5, -23.5, 0], [-48.3, -25.2, 0], [-49.2, -27.0, 0], [-49.8, -28.6, 0]],
  },
  {
    name: 'Espinhaço and Chapada Diamantina', hillBand: 0.85, peaks: false,
    line: [[-44.0, -21.5, 0], [-43.6, -19.5, 0], [-43.2, -17.0, 0], [-42.4, -14.5, 0], [-41.4, -12.0, 0], [-41.0, -10.5, 0]],
  },
  { name: 'Borborema Plateau', hillBand: 0.7, peaks: false, line: [[-35.9, -5.8, 0], [-36.4, -7.5, 0], [-37.0, -9.0, 0]] },
];

/** Hill country: ellipses (centre, radii in degrees). */
export const HILLS: { name: string; at: LL; rx: number; ry: number }[] = [
  { name: 'Guiana Highlands', at: [-62.6, 4.7], rx: 4.8, ry: 2.3 },
  { name: 'Minas plateau', at: [-45.3, -20.3], rx: 2.4, ry: 1.6 },
  { name: 'Central Plateau (Goiás)', at: [-47.8, -15.0], rx: 1.8, ry: 1.6 },
  { name: 'Serra Geral', at: [-51.4, -28.0], rx: 2.4, ry: 1.3 },
  { name: 'Sierras de Córdoba', at: [-64.7, -31.4], rx: 0.9, ry: 1.7 },
  { name: 'Patagonian meseta', at: [-69.8, -46.0], rx: 2.2, ry: 3.2 },
  { name: 'Fuegian Andes', at: [-68.6, -54.75], rx: 2.2, ry: 0.5 },
];

/** Altiplano: high plateau between the two Andean cordilleras (hills). */
export const ALTIPLANO: LL[] = [[-70.6, -14.9], [-68.6, -15.1], [-66.6, -18.3], [-66.6, -21.8], [-67.7, -22.6], [-68.6, -20.0], [-69.7, -17.3]];

/** Isolated peak massifs (radius in lattice units). */
export const MASSIFS: { name: string; at: LL; r: number }[] = [
  { name: 'Sierra Nevada de Santa Marta', at: [-73.7, 10.8], r: 0.6 },
  { name: 'Roraima tepuis', at: [-61.0, 5.1], r: 0.7 },
  { name: 'Cordillera Darwin', at: [-69.8, -54.6], r: 0.5 },
];

/** Passes: peaks within r (lattice units) are lowered to hills. */
export const PASSES: { name: string; at: LL; r: number }[] = [
  { name: 'Quito basin', at: [-78.5, -0.2], r: 1.0 },
  { name: 'La Línea', at: [-75.5, 4.45], r: 0.9 },
  { name: 'Ticlio', at: [-75.9, -11.5], r: 0.9 },
  { name: 'Cusco valley', at: [-72.0, -13.5], r: 0.9 },
  { name: 'Chungará', at: [-69.2, -18.2], r: 0.9 },
  { name: 'Socompa', at: [-68.3, -24.4], r: 0.9 },
  { name: 'Cristo Redentor (Uspallata)', at: [-70.05, -32.8], r: 1.0 },
  { name: 'Cardenal Samoré (Puyehue)', at: [-71.9, -40.7], r: 1.0 },
];

/** Tropical forest ('j'): the Amazon basin and the Guianas, plus the Chocó. */
export const JUNGLE: LL[][] = [
  [
    [-77.6, -0.5], [-76.8, 0.6], [-74.5, 1.6], [-71.5, 2.4], [-68.5, 2.8], [-66.5, 2.4], [-64.5, 1.5],
    [-62.0, 1.6], [-60.5, 3.8], [-60.0, 6.0], [-58.6, 6.4], [-57.0, 5.5], [-54.5, 5.3], [-52.5, 4.3],
    [-51.0, 2.0], [-50.2, 0.5], [-49.0, -0.6], [-47.5, -1.0], [-46.0, -2.0], [-45.6, -3.5], [-47.0, -5.5],
    [-49.2, -8.0], [-51.5, -10.0], [-55.5, -11.2], [-59.5, -12.0], [-62.5, -12.8], [-64.5, -14.0],
    [-66.0, -15.0], [-67.5, -15.2], [-69.0, -13.8], [-71.2, -12.4], [-73.5, -10.2], [-75.2, -7.5],
    [-76.5, -5.0], [-77.4, -2.8],
  ],
  [[-77.6, 8.8], [-76.7, 7.6], [-76.6, 5.5], [-77.0, 3.5], [-78.2, 1.6], [-79.6, 1.4], [-79.0, 4.5], [-78.2, 8.8]],
];

// ------------------------------------------------------------------ water

export interface WaterDesign { id: string; name: string; kind: 'river' | 'lake'; line: LL[] }

export const WATER: WaterDesign[] = [
  {
    id: 'amazon', name: 'Amazon', kind: 'river',
    line: [
      [-74.5, -8.4], [-74.0, -6.0], [-73.6, -4.5], [-73.25, -3.75], [-71.5, -4.3], [-70.0, -4.2], [-67.5, -3.3],
      [-64.7, -3.4], [-62.0, -3.6], [-60.0, -3.25], [-58.0, -3.2], [-55.5, -1.95], [-54.7, -2.35],
      [-53.0, -1.8], [-51.9, -0.95], [-51.2, -0.4],
    ],
  },
  {
    id: 'madeira', name: 'Madeira', kind: 'river',
    line: [[-65.4, -11.0], [-64.5, -10.0], [-63.9, -8.8], [-62.0, -6.5], [-60.5, -4.6], [-58.9, -3.35]],
  },
  {
    id: 'orinoco', name: 'Orinoco', kind: 'river',
    line: [
      [-64.2, 2.3], [-66.0, 3.0], [-67.7, 4.0], [-67.6, 5.2], [-67.5, 6.2], [-66.1, 7.2], [-64.5, 7.6],
      [-63.5, 8.15], [-62.6, 8.35], [-61.4, 8.5], [-60.3, 9.0],
    ],
  },
  {
    id: 'magdalena', name: 'Magdalena', kind: 'river',
    line: [[-76.2, 1.9], [-75.5, 2.9], [-75.2, 5.2], [-74.3, 7.06], [-74.3, 8.9], [-74.8, 10.0], [-74.85, 11.4]],
  },
  {
    id: 'parana', name: 'Paraná', kind: 'river',
    line: [
      [-51.0, -19.5], [-51.6, -20.2], [-53.5, -22.6], [-54.4, -24.5], [-54.6, -25.6], [-55.9, -27.35],
      [-58.0, -27.45], [-58.8, -27.6], [-59.6, -29.5], [-60.7, -31.6], [-60.6, -32.95], [-59.4, -33.8],
      [-58.7, -34.15],
    ],
  },
  {
    id: 'paraguay', name: 'Paraguay', kind: 'river',
    line: [[-57.6, -16.0], [-57.6, -17.5], [-57.9, -19.5], [-57.8, -21.5], [-57.4, -23.4], [-57.6, -25.3], [-58.4, -26.8], [-58.6, -27.4]],
  },
  {
    id: 'saofrancisco', name: 'São Francisco', kind: 'river',
    line: [[-46.0, -20.3], [-45.2, -18.6], [-44.9, -17.3], [-44.0, -15.2], [-43.2, -13.3], [-42.2, -11.0], [-40.5, -9.4], [-38.5, -9.3], [-36.4, -10.6]],
  },
  { id: 'titicaca', name: 'Lake Titicaca', kind: 'lake', line: [[-70.1, -15.2], [-69.5, -15.8], [-68.8, -16.5]] },
  { id: 'maracaibo', name: 'Lake Maracaibo', kind: 'lake', line: [[-71.6, 10.6], [-71.55, 9.9], [-71.2, 9.1]] },
];

// ------------------------------------------------------------------ countries
// Borders as administered in practice, simplified. Shared border chains are
// listed once so neighbouring polygons match exactly. Brazil is the remainder.

export interface CountryDesign { id: string; name: string; char: string }
export const COUNTRIES: CountryDesign[] = [
  { id: 'ar', name: 'Argentina', char: 'A' },
  { id: 'bo', name: 'Bolivia', char: 'B' },
  { id: 'br', name: 'Brazil', char: 'R' },
  { id: 'cl', name: 'Chile', char: 'C' },
  { id: 'co', name: 'Colombia', char: 'O' },
  { id: 'ec', name: 'Ecuador', char: 'E' },
  { id: 'gy', name: 'Guyana', char: 'G' },
  { id: 'py', name: 'Paraguay', char: 'Y' },
  { id: 'pe', name: 'Peru', char: 'P' },
  { id: 'sr', name: 'Suriname', char: 'S' },
  { id: 'uy', name: 'Uruguay', char: 'U' },
  { id: 've', name: 'Venezuela', char: 'V' },
  { id: 'gf', name: 'French Guiana (France)', char: 'F' },
];

const rev = (xs: LL[]): LL[] => [...xs].reverse();
const CO_VE: LL[] = [[-71.3, 11.85], [-72.3, 11.1], [-72.9, 9.6], [-72.8, 9.0], [-72.4, 7.4], [-70.1, 7.0], [-67.5, 6.2], [-67.8, 4.0], [-67.3, 1.9], [-66.9, 1.2]];
const CO_BR: LL[] = [[-66.9, 1.2], [-69.4, 1.2], [-69.9, -1.0], [-69.95, -4.2]];
const CO_PE: LL[] = [[-69.95, -4.2], [-72.0, -2.4], [-73.5, -1.3], [-75.3, -0.1]];
const CO_EC: LL[] = [[-75.3, -0.1], [-77.5, 0.8], [-78.9, 1.4], [-79.5, 1.7]];
const EC_PE: LL[] = [[-75.3, -0.1], [-75.6, -1.6], [-77.8, -2.9], [-78.6, -4.5], [-79.3, -4.9], [-79.9, -4.3], [-80.3, -3.4], [-81.0, -3.3]];
const PE_BR: LL[] = [[-69.95, -4.2], [-73.0, -5.1], [-73.9, -7.3], [-72.9, -9.0], [-72.3, -10.0], [-70.6, -11.0], [-69.6, -11.0]];
const PE_BO: LL[] = [[-69.6, -11.0], [-68.7, -12.5], [-69.3, -14.0], [-69.4, -15.3], [-69.0, -16.3], [-69.5, -17.5]];
const PE_CL: LL[] = [[-69.5, -17.5], [-70.4, -18.35], [-71.0, -18.4]];
const BO_CL: LL[] = [[-69.5, -17.5], [-68.8, -19.2], [-68.5, -20.5], [-68.1, -21.5], [-67.2, -22.8]];
const BO_AR: LL[] = [[-67.2, -22.8], [-65.8, -22.1], [-64.3, -22.8], [-62.8, -22.0]];
const BO_PY: LL[] = [[-62.8, -22.0], [-61.7, -19.6], [-59.1, -19.3], [-58.2, -19.8]];
const BO_BR: LL[] = [
  [-58.2, -19.8], [-57.6, -18.0], [-58.4, -16.3], [-60.2, -15.1], [-60.4, -13.5], [-62.5, -13.0], [-64.4, -12.4],
  [-65.3, -10.9], [-65.4, -9.7], [-66.6, -9.9], [-68.0, -10.7], [-69.6, -11.0],
];
const CL_AR: LL[] = [
  [-67.2, -22.8], [-67.6, -24.5], [-68.4, -26.0], [-68.9, -28.0], [-69.8, -30.0], [-70.0, -32.8], [-70.3, -35.0],
  [-71.0, -37.5], [-71.4, -40.0], [-71.7, -42.5], [-71.7, -44.5], [-72.0, -46.5], [-72.6, -48.5], [-73.3, -50.0],
  [-72.3, -51.6], [-71.5, -52.0], [-69.5, -52.15], [-68.4, -52.3], [-68.6, -52.65], [-68.6, -55.0], [-68.6, -57.0],
];
const AR_PY: LL[] = [[-62.8, -22.0], [-60.0, -24.0], [-57.7, -25.3], [-58.6, -27.3], [-56.0, -27.4], [-54.6, -25.6]];
const PY_BR: LL[] = [[-58.2, -19.8], [-57.9, -22.0], [-55.8, -22.3], [-55.4, -23.9], [-54.3, -24.0], [-54.6, -25.6]];
const AR_BR: LL[] = [[-54.6, -25.6], [-53.7, -27.2], [-55.8, -28.3], [-57.6, -30.2]];
const AR_UY: LL[] = [[-57.6, -30.2], [-58.1, -32.0], [-58.4, -33.9], [-57.3, -34.8], [-55.5, -35.6], [-53.5, -36.0]];
const UY_BR: LL[] = [[-57.6, -30.2], [-56.0, -30.8], [-55.6, -30.9], [-54.0, -31.9], [-53.4, -33.7], [-52.5, -34.2]];
const VE_BR: LL[] = [[-66.9, 1.2], [-65.5, 0.8], [-64.2, 1.6], [-64.0, 2.5], [-63.4, 3.9], [-62.8, 4.0], [-60.7, 5.2]];
const VE_GY: LL[] = [[-60.7, 5.2], [-61.3, 6.2], [-60.7, 7.6], [-60.0, 8.55], [-59.6, 9.3]];
const GY_BR: LL[] = [[-60.7, 5.2], [-59.6, 3.4], [-59.8, 2.0], [-59.0, 1.3], [-57.5, 1.6], [-56.5, 1.9]];
const GY_SR: LL[] = [[-56.5, 1.9], [-57.0, 4.0], [-57.1, 5.95], [-57.1, 7.5]];
const SR_BR: LL[] = [[-56.5, 1.9], [-55.5, 2.2], [-54.5, 2.3]];
const SR_GF: LL[] = [[-54.5, 2.3], [-54.2, 4.0], [-54.0, 5.7], [-54.0, 7.5]];
const GF_BR: LL[] = [[-54.5, 2.3], [-52.9, 2.2], [-51.6, 4.3], [-50.8, 5.2]];

/** Country polygons (Brazil = every land milepost not covered here). */
export const COUNTRY_POLYS: Record<string, LL[]> = {
  ve: [...CO_VE, ...VE_BR, ...VE_GY, [-58.5, 10.5], [-62, 13.5], [-71.3, 13.5]],
  co: [...CO_VE, ...CO_BR, ...CO_PE, ...CO_EC, [-82, 1.7], [-82, 13.5], [-71.3, 13.5]],
  ec: [...CO_EC, [-82, 1.7], [-82, -3.3], ...rev(EC_PE)],
  pe: [...EC_PE, [-82, -3.3], [-82, -18.4], ...rev(PE_CL), ...rev(PE_BO), ...rev(PE_BR), ...CO_PE],
  bo: [...PE_BO, ...BO_CL, ...BO_AR, ...BO_PY, ...BO_BR],
  cl: [...PE_CL.slice(0, 2).reverse(), [-71.0, -18.4], [-82, -18.4], [-82, -57.0], ...rev(CL_AR), ...rev(BO_CL)],
  ar: [...BO_AR, ...AR_PY, ...AR_BR, ...AR_UY, [-55, -45], [-60, -57.0], ...rev(CL_AR)],
  py: [...BO_PY, ...PY_BR, ...rev(AR_PY)],
  uy: [...UY_BR, [-52.5, -36.0], ...rev(AR_UY)],
  gy: [...GY_BR, ...GY_SR, [-58.0, 9.5], ...rev(VE_GY)],
  sr: [...SR_BR, ...SR_GF, [-57.1, 7.5], ...rev(GY_SR)],
  gf: [...GF_BR, [-52.5, 7.5], ...rev(SR_GF)],
};

// ------------------------------------------------------------------ cities

export interface CityDesign { id: string; name: string; kind: CityKind; ll: LL; country: string; supplies: string[]; island?: string }

export const CITIES: CityDesign[] = [
  // Capitals ("major cities"): 7-milepost clusters, supply at most one good.
  { id: 'caracas', name: 'Caracas', kind: 'capital', ll: [-66.9, 10.5], country: 've', supplies: ['cocoa'] },
  { id: 'bogota', name: 'Bogotá', kind: 'capital', ll: [-74.07, 4.71], country: 'co', supplies: ['emeralds'] },
  { id: 'lima', name: 'Lima', kind: 'capital', ll: [-77.04, -12.05], country: 'pe', supplies: ['silver'] },
  { id: 'santiago', name: 'Santiago', kind: 'capital', ll: [-70.65, -33.45], country: 'cl', supplies: ['copper'] },
  { id: 'buenosaires', name: 'Buenos Aires', kind: 'capital', ll: [-58.4, -34.6], country: 'ar', supplies: ['beef'] },
  { id: 'saopaulo', name: 'São Paulo', kind: 'capital', ll: [-46.63, -23.55], country: 'br', supplies: ['coffee'] },
  { id: 'rio', name: 'Rio de Janeiro', kind: 'capital', ll: [-43.2, -22.9], country: 'br', supplies: ['oil'] },
  { id: 'recife', name: 'Recife', kind: 'capital', ll: [-34.9, -8.05], country: 'br', supplies: ['sugar'] },

  // Towns
  { id: 'medellin', name: 'Medellín', kind: 'town', ll: [-75.57, 6.25], country: 'co', supplies: ['coffee', 'flowers'] },
  { id: 'maracaibo', name: 'Maracaibo', kind: 'town', ll: [-71.64, 10.65], country: 've', supplies: ['oil'] },
  { id: 'quito', name: 'Quito', kind: 'town', ll: [-78.47, -0.18], country: 'ec', supplies: ['flowers'] },
  { id: 'lapaz', name: 'La Paz', kind: 'town', ll: [-68.15, -16.5], country: 'bo', supplies: ['tin', 'quinoa'] },
  { id: 'manaus', name: 'Manaus', kind: 'town', ll: [-60.02, -3.1], country: 'br', supplies: ['rubber'] },
  { id: 'belem', name: 'Belém', kind: 'town', ll: [-48.5, -1.45], country: 'br', supplies: ['rubber', 'cocoa'] },
  { id: 'salvador', name: 'Salvador', kind: 'town', ll: [-38.5, -12.97], country: 'br', supplies: ['cocoa'] },
  { id: 'belohorizonte', name: 'Belo Horizonte', kind: 'town', ll: [-43.94, -19.92], country: 'br', supplies: ['iron', 'coffee'] },
  { id: 'portoalegre', name: 'Porto Alegre', kind: 'town', ll: [-51.23, -30.03], country: 'br', supplies: ['wine', 'mate'] },
  { id: 'montevideo', name: 'Montevideo', kind: 'town', ll: [-56.17, -34.9], country: 'uy', supplies: ['beef', 'wool'] },
  { id: 'asuncion', name: 'Asunción', kind: 'town', ll: [-57.58, -25.26], country: 'py', supplies: ['mate', 'soy'] },
  { id: 'cordoba', name: 'Córdoba', kind: 'town', ll: [-64.18, -31.42], country: 'ar', supplies: ['wheat', 'beef'] },
  { id: 'mendoza', name: 'Mendoza', kind: 'town', ll: [-68.83, -32.89], country: 'ar', supplies: ['wine'] },

  // Villages
  { id: 'santamarta', name: 'Santa Marta', kind: 'village', ll: [-74.2, 11.24], country: 'co', supplies: ['bananas'] },
  { id: 'cali', name: 'Cali', kind: 'village', ll: [-76.53, 3.45], country: 'co', supplies: ['sugar', 'coffee'] },
  { id: 'ciudadguayana', name: 'Ciudad Guayana', kind: 'village', ll: [-62.65, 8.3], country: 've', supplies: ['iron', 'bauxite'] },
  { id: 'georgetown', name: 'Georgetown', kind: 'village', ll: [-58.16, 6.8], country: 'gy', supplies: ['bauxite', 'sugar'] },
  { id: 'paramaribo', name: 'Paramaribo', kind: 'village', ll: [-55.2, 5.85], country: 'sr', supplies: ['timber'] },
  { id: 'macapa', name: 'Macapá', kind: 'village', ll: [-51.07, 0.03], country: 'br', supplies: ['timber'] },
  { id: 'santarem', name: 'Santarém', kind: 'village', ll: [-54.7, -2.44], country: 'br', supplies: ['bauxite'] },
  { id: 'maraba', name: 'Marabá', kind: 'village', ll: [-49.12, -5.37], country: 'br', supplies: ['iron'] },
  { id: 'iquitos', name: 'Iquitos', kind: 'village', ll: [-73.25, -3.75], country: 'pe', supplies: ['rubber', 'timber'] },
  { id: 'portovelho', name: 'Porto Velho', kind: 'village', ll: [-63.9, -8.76], country: 'br', supplies: ['tin', 'rubber'] },
  { id: 'fortaleza', name: 'Fortaleza', kind: 'village', ll: [-38.54, -3.72], country: 'br', supplies: ['cashews'] },
  { id: 'brasilia', name: 'Brasília', kind: 'village', ll: [-47.88, -15.79], country: 'br', supplies: ['soy'] },
  { id: 'cuiaba', name: 'Cuiabá', kind: 'village', ll: [-56.1, -15.6], country: 'br', supplies: ['soy', 'beef'] },
  { id: 'curitiba', name: 'Curitiba', kind: 'village', ll: [-49.27, -25.43], country: 'br', supplies: ['mate', 'timber'] },
  { id: 'rosario', name: 'Rosario', kind: 'village', ll: [-60.64, -32.95], country: 'ar', supplies: ['soy', 'wheat'] },
  { id: 'bahiablanca', name: 'Bahía Blanca', kind: 'village', ll: [-62.27, -38.72], country: 'ar', supplies: ['wheat'] },
  { id: 'neuquen', name: 'Neuquén', kind: 'village', ll: [-68.06, -38.95], country: 'ar', supplies: ['oil'] },
  { id: 'comodoro', name: 'Comodoro Rivadavia', kind: 'village', ll: [-67.48, -45.86], country: 'ar', supplies: ['oil', 'wool'] },
  { id: 'puntaarenas', name: 'Punta Arenas', kind: 'village', ll: [-70.91, -53.16], country: 'cl', supplies: ['wool'] },
  { id: 'ushuaia', name: 'Ushuaia', kind: 'village', ll: [-68.3, -54.8], country: 'ar', supplies: [], island: 'fuego' },
  { id: 'puertomontt', name: 'Puerto Montt', kind: 'village', ll: [-72.94, -41.47], country: 'cl', supplies: ['salmon'] },
  { id: 'ancud', name: 'Ancud', kind: 'village', ll: [-73.83, -41.87], country: 'cl', supplies: ['salmon'], island: 'chiloe' },
  { id: 'antofagasta', name: 'Antofagasta', kind: 'village', ll: [-70.4, -23.65], country: 'cl', supplies: ['copper', 'lithium'] },
  { id: 'iquique', name: 'Iquique', kind: 'village', ll: [-70.14, -20.21], country: 'cl', supplies: ['nitrates', 'fishmeal'] },
  { id: 'salta', name: 'Salta', kind: 'village', ll: [-65.41, -24.79], country: 'ar', supplies: ['lithium', 'wine'] },
  { id: 'potosi', name: 'Potosí', kind: 'village', ll: [-65.75, -19.58], country: 'bo', supplies: ['silver', 'quinoa'] },
  { id: 'cusco', name: 'Cusco', kind: 'village', ll: [-71.97, -13.53], country: 'pe', supplies: ['wool', 'quinoa'] },
  { id: 'arequipa', name: 'Arequipa', kind: 'village', ll: [-71.54, -16.4], country: 'pe', supplies: ['copper'] },
  { id: 'trujillo', name: 'Trujillo', kind: 'village', ll: [-79.03, -8.11], country: 'pe', supplies: ['fishmeal', 'sugar'] },
  { id: 'guayaquil', name: 'Guayaquil', kind: 'village', ll: [-79.9, -2.19], country: 'ec', supplies: ['bananas', 'cocoa'] },
];

// ------------------------------------------------------------------ ferries
// Ends are city ids ('capital@othercity' = the cluster milepost nearest that
// city) or a point snapped to the nearest free land milepost (optionally on an island).

export type FerryEnd = string | { at: LL; island?: string };
export interface FerryDesign { id: string; name: string; ends: [FerryEnd, FerryEnd]; cost: number }
export const FERRIES: FerryDesign[] = [
  { id: 'plata', name: 'Río de la Plata Ferry', ends: ['buenosaires@montevideo', 'montevideo'], cost: 8 },
  { id: 'amazonas', name: 'Amazon Mouth Ferry', ends: ['macapa', 'belem'], cost: 8 },
  { id: 'chacao', name: 'Chacao Channel Ferry', ends: ['puertomontt', 'ancud'], cost: 6 },
  { id: 'magallanes', name: 'Strait of Magellan Ferry', ends: ['puntaarenas', { at: [-70.2, -53.4], island: 'fuego' }], cost: 6 },
];

// ------------------------------------------------------------------ regions (event targets)

export const REGIONS: { id: string; name: string; seeds: LL[] }[] = [
  { id: 'C', name: 'Caribbean & Llanos', seeds: [[-72, 10.5], [-66, 9], [-66, 6.5], [-61, 7], [-56, 4.5]] },
  { id: 'N', name: 'Northern Andes', seeds: [[-79.8, -1.5], [-79, -7.5], [-76.5, 6], [-76.8, 3]] },
  { id: 'S', name: 'Southern Andes & Atacama', seeds: [[-70.8, -24], [-71.8, -33], [-72.8, -38], [-65.5, -24.5]] },
  { id: 'M', name: 'Amazonia', seeds: [[-70, -5], [-63, -4], [-56, -4], [-64, -10], [-62, 1], [-51, -2], [-49, -5]] },
  { id: 'B', name: 'Brazilian Highlands & Coast', seeds: [[-38.5, -5.5], [-41, -12], [-44, -18], [-46, -22.5], [-49.5, -26], [-48, -14], [-55, -15]] },
  { id: 'P', name: 'Pampas & Río de la Plata', seeds: [[-60, -33], [-57.5, -26], [-61.5, -24], [-55, -31], [-62, -37]] },
  { id: 'G', name: 'Patagonia', seeds: [[-68, -41], [-69, -47], [-68, -54], [-71.5, -45]] },
];
/** Cells within this many lattice units of an Andean crest belong to an Andes region. */
export const ANDES_BAND = 1.9;

// ------------------------------------------------------------------ features (map labels)

export const FEATURES: { id: string; name: string; kind: 'range' | 'desert' | 'basin' | 'plateau' | 'plain' | 'island' | 'delta' | 'glacier' | 'other'; at: LL }[] = [
  { id: 'andes', name: 'Andes', kind: 'range', at: [-69.6, -29.0] },
  { id: 'atacama', name: 'Atacama Desert', kind: 'desert', at: [-70.0, -22.5] },
  { id: 'altiplano', name: 'Altiplano', kind: 'plateau', at: [-67.8, -18.0] },
  { id: 'uyuni', name: 'Salar de Uyuni', kind: 'other', at: [-67.6, -20.2] },
  { id: 'amazonbasin', name: 'Amazon Basin', kind: 'basin', at: [-63.0, -6.0] },
  { id: 'llanos', name: 'Llanos', kind: 'plain', at: [-68.5, 6.8] },
  { id: 'guianahighlands', name: 'Guiana Highlands', kind: 'plateau', at: [-63.0, 4.8] },
  { id: 'orinocodelta', name: 'Orinoco Delta', kind: 'delta', at: [-61.3, 8.9] },
  { id: 'marajo', name: 'Marajó', kind: 'island', at: [-49.6, -1.0] },
  { id: 'brazilianhighlands', name: 'Brazilian Highlands', kind: 'plateau', at: [-44.5, -16.5] },
  { id: 'cerrado', name: 'Cerrado', kind: 'other', at: [-49.5, -11.5] },
  { id: 'matogrosso', name: 'Mato Grosso Plateau', kind: 'plateau', at: [-54.5, -13.0] },
  { id: 'pantanal', name: 'Pantanal', kind: 'basin', at: [-56.8, -18.5] },
  { id: 'chaco', name: 'Gran Chaco', kind: 'plain', at: [-61.0, -23.0] },
  { id: 'pampas', name: 'Pampas', kind: 'plain', at: [-61.5, -35.5] },
  { id: 'patagonia', name: 'Patagonia', kind: 'plateau', at: [-68.0, -45.0] },
  { id: 'icefield', name: 'Southern Patagonian Ice Field', kind: 'glacier', at: [-73.3, -49.5] },
  { id: 'tierradelfuego', name: 'Tierra del Fuego', kind: 'island', at: [-68.0, -54.2] },
];
