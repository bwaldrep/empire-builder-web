// Design data for the North America board, in real longitude/latitude.
// `build.ts` projects everything onto the milepost lattice. Geography is
// simplified to the lattice resolution (one milepost ≈ 125 km); a few features
// are deliberately exaggerated so they survive rasterisation (Vancouver Island,
// the Central American isthmus, Lakes Erie and Ontario). The Arctic
// archipelago, Greenland, Baffin Island, the Caribbean islands, Hawaii, Long
// Island, Prince Edward Island and Haida Gwaii are left out. City selection,
// goods, payouts and events are original to Chalkline Rails.
import type { CityKind } from '../../../engine/types.ts';

/** [longitude, latitude] in degrees (west / south negative). */
export type LL = [number, number];

export const COLS = 58;
export const ROWS = 73;

// ------------------------------------------------------------------ projection
// Albers equal-area conic (standard parallels 20°N and 60°N, central meridian
// 100°W, origin 40°N) — the usual projection for maps of the whole continent:
// every milepost covers about the same area and Alaska/Canada are not
// stretched the way they are on an equirectangular map.

const R_EARTH = 6371; // km
/** Kilometres between neighbouring mileposts. */
export const SPACING_KM = 128;
const RAD = Math.PI / 180;
const PHI1 = 20 * RAD, PHI2 = 60 * RAD, PHI0 = 40 * RAD, LAM0 = -100 * RAD;
const N = (Math.sin(PHI1) + Math.sin(PHI2)) / 2;
const C = Math.cos(PHI1) ** 2 + 2 * N * Math.sin(PHI1);
const rho = (phi: number): number => (R_EARTH * Math.sqrt(C - 2 * N * Math.sin(phi))) / N;
const RHO0 = rho(PHI0);
/** Albers x/y in km (y north). */
export function albers([lon, lat]: LL): [number, number] {
  const r = rho(lat * RAD), t = N * (lon * RAD - LAM0);
  return [r * Math.sin(t), RHO0 - r * Math.cos(t)];
}
const ROW_KM = SPACING_KM * (Math.sqrt(3) / 2);
/** Design-space offsets: x = column (incl. odd-row half step), y = row. */
const X_OFF = 30.1, Y_OFF = 39.6;
export const project = (ll: LL): [number, number] => {
  const [x, y] = albers(ll);
  return [X_OFF + x / SPACING_KM, Y_OFF - y / ROW_KM];
};

// ------------------------------------------------------------------ coastline
// Mainland outline, starting at the Panama–Colombia border on the Pacific and
// running north up the Pacific coast, round Alaska and the Arctic coast, through
// Hudson Bay, down the Atlantic, round the Gulf of Mexico and back along the
// Caribbean coast of Central America. The isthmus is cut at the Colombian border.

export const MAINLAND: LL[] = [
  // Panama, Pacific side
  [-77.9, 7.0], [-78.4, 7.8], [-79.0, 8.3], [-79.6, 8.6], [-80.3, 8.0], [-80.1, 7.1], [-80.9, 6.9],
  [-81.6, 7.6], [-82.4, 7.8], [-82.95, 7.7],
  // Costa Rica, Nicaragua, Gulf of Fonseca, El Salvador, Guatemala (isthmus slightly widened)
  [-83.6, 8.2], [-83.9, 8.8], [-84.9, 9.4], [-85.5, 9.3], [-86.1, 10.2], [-86.2, 10.9],
  [-86.8, 11.8], [-87.5, 12.5], [-87.7, 13.2], [-88.4, 13.15], [-89.3, 13.45], [-90.2, 13.75],
  [-91.3, 13.95], [-92.3, 14.5],
  // Pacific coast of Mexico
  [-93.3, 15.5], [-94.2, 16.1], [-95.2, 16.1], [-96.3, 15.65], [-97.8, 16.0], [-99.0, 16.55],
  [-99.9, 16.8], [-101.5, 17.5], [-102.5, 17.95], [-103.6, 18.5], [-104.4, 19.1], [-105.3, 19.85],
  [-105.7, 20.4], [-105.3, 20.7], [-105.4, 21.6], [-105.8, 22.6], [-106.45, 23.2], [-107.5, 24.3],
  [-108.4, 25.1], [-109.2, 25.7], [-109.6, 26.5], [-110.6, 27.5], [-111.0, 27.95], [-111.9, 28.8],
  [-112.6, 29.9], [-113.3, 31.0], [-114.0, 31.45], [-114.7, 31.75],
  // Baja California: east coast south, round Cabo San Lucas, west coast north
  [-114.85, 31.0], [-114.5, 30.0], [-113.6, 29.0], [-112.8, 28.1], [-112.3, 27.3], [-111.6, 26.4],
  [-111.2, 25.6], [-110.6, 24.6], [-110.3, 24.1], [-109.6, 23.4], [-109.9, 22.85], [-110.4, 23.3],
  [-111.4, 24.1], [-112.2, 24.8], [-112.4, 25.9], [-113.4, 26.6], [-114.4, 27.3], [-115.1, 27.9],
  [-114.4, 28.2], [-114.6, 28.8], [-115.6, 29.8], [-116.1, 30.6], [-116.6, 31.4], [-116.8, 31.9],
  [-117.2, 32.6],
  // California, Oregon, Washington
  [-117.4, 33.2], [-118.1, 33.7], [-118.6, 34.0], [-119.4, 34.3], [-120.6, 34.5], [-120.9, 35.4],
  [-121.9, 36.3], [-121.9, 36.9], [-122.5, 37.6], [-123.0, 38.1], [-123.8, 39.1], [-124.4, 40.4],
  [-124.2, 41.8], [-124.5, 42.8], [-124.1, 44.0], [-124.0, 45.5], [-124.1, 46.4], [-124.2, 47.3],
  [-124.75, 48.35],
  // Strait of Juan de Fuca and Puget Sound (simplified), mainland British Columbia
  [-123.6, 48.1], [-122.9, 47.9], [-122.6, 48.4], [-122.8, 49.0], [-123.3, 49.4], [-123.9, 50.0],
  [-124.8, 50.7], [-126.4, 51.2], [-127.6, 51.6], [-128.0, 51.9], [-128.6, 52.8], [-129.4, 53.6],
  [-130.3, 54.2],
  // Alaska panhandle and the Gulf of Alaska
  [-130.9, 55.0], [-131.7, 55.4], [-133.0, 56.0], [-134.0, 57.0], [-135.3, 57.6], [-136.3, 58.2],
  [-137.6, 58.7], [-139.0, 59.4], [-140.5, 59.75], [-142.5, 60.0], [-144.0, 60.0], [-145.8, 60.4],
  [-147.0, 60.6], [-148.3, 60.1], [-149.4, 59.8], [-150.6, 59.4], [-151.8, 59.2], [-151.6, 60.2],
  [-150.4, 60.9], [-150.0, 61.3], [-151.2, 61.0], [-152.4, 60.2], [-153.6, 59.3], [-154.3, 58.6],
  // Alaska Peninsula with a stub of the Aleutians (Unimak)
  [-155.6, 57.8], [-157.0, 57.0], [-158.6, 56.2], [-160.0, 55.6], [-161.7, 55.1], [-163.2, 54.7],
  [-164.6, 54.4], [-165.0, 54.6], [-164.0, 55.1], [-162.4, 55.7], [-160.6, 56.3], [-159.0, 57.2],
  [-157.6, 58.0], [-157.2, 58.8], [-158.6, 58.7], [-160.2, 58.9], [-162.0, 59.4], [-162.4, 60.0],
  // Bering Sea coast: Yukon–Kuskokwim delta, Norton Sound, Seward Peninsula
  [-164.4, 60.4], [-165.3, 61.2], [-165.6, 62.4], [-164.6, 63.0], [-162.6, 63.2], [-161.2, 63.8],
  [-161.0, 64.5], [-162.9, 64.4], [-164.9, 64.4], [-166.4, 64.8], [-168.1, 65.6], [-166.5, 66.2],
  [-164.4, 66.3], [-162.6, 66.0], [-161.6, 66.5], [-162.6, 67.0], [-164.0, 67.6], [-166.6, 68.3],
  [-166.2, 68.9],
  // Arctic coast of Alaska and Canada
  [-163.0, 69.9], [-160.0, 70.6], [-156.8, 71.3], [-154.0, 70.9], [-151.0, 70.5], [-148.0, 70.3],
  [-144.0, 70.1], [-141.0, 69.65], [-138.0, 69.3], [-136.0, 68.9], [-134.0, 69.6], [-131.5, 69.6],
  [-129.0, 70.0], [-127.5, 70.3], [-125.0, 69.4], [-122.5, 69.8], [-119.0, 69.0], [-115.5, 67.9],
  [-112.0, 68.0], [-108.0, 68.2], [-104.0, 68.0], [-101.0, 67.8], [-98.5, 68.3], [-96.0, 68.2],
  [-94.5, 69.4], [-93.2, 69.2], [-91.0, 68.7], [-88.0, 68.4], [-86.0, 69.1], [-82.5, 69.4],
  // Melville Peninsula, then down the west coast of Hudson Bay
  [-82.2, 67.6], [-84.4, 66.6], [-86.4, 66.5], [-87.5, 65.2], [-89.0, 64.0], [-90.7, 63.3],
  [-92.1, 62.8], [-94.0, 61.1], [-94.7, 59.8], [-94.2, 58.8], [-93.0, 57.8], [-92.4, 57.1],
  [-90.0, 57.0], [-87.5, 56.0], [-85.0, 55.3], [-82.4, 55.1], [-82.4, 53.6], [-81.8, 52.4],
  [-81.0, 51.2], [-79.2, 51.3], [-78.4, 52.5], [-78.6, 54.0], [-77.6, 55.3], [-76.7, 56.3],
  [-77.6, 57.6], [-78.0, 58.5], [-77.6, 60.0], [-78.2, 60.9], [-77.9, 62.4],
  // Hudson Strait (south shore), Ungava Bay, Labrador
  [-75.6, 62.2], [-72.0, 61.7], [-69.6, 61.1], [-69.6, 59.9], [-68.4, 58.4], [-67.0, 58.4],
  [-65.4, 59.4], [-64.4, 60.3], [-63.6, 58.8], [-62.0, 57.4], [-61.4, 56.2], [-60.0, 55.3],
  [-58.0, 54.2], [-56.6, 53.4], [-55.8, 52.3], [-57.1, 51.45],
  // Quebec North Shore and the St. Lawrence estuary
  [-59.5, 50.5], [-61.8, 50.2], [-64.0, 50.3], [-66.4, 50.2], [-67.6, 49.4], [-68.3, 49.1],
  [-69.0, 48.6], [-68.4, 48.4], [-67.4, 48.85], [-66.0, 49.15], [-64.4, 48.85], [-64.9, 48.1],
  [-65.8, 47.9], [-64.8, 47.6], [-64.9, 46.8], [-64.3, 46.2], [-63.4, 45.8], [-62.3, 45.7],
  // Nova Scotia incl. Cape Breton Island (joined by the Canso Causeway)
  [-61.5, 45.9], [-61.0, 46.7], [-60.6, 47.05], [-60.1, 46.4], [-59.8, 45.95], [-60.9, 45.4],
  [-62.4, 44.9], [-63.6, 44.4], [-64.6, 43.9], [-65.6, 43.5], [-66.2, 43.9], [-66.1, 44.4],
  [-64.9, 45.3], [-64.4, 45.4], [-64.9, 45.9], [-65.5, 45.4], [-66.1, 45.2], [-67.0, 44.8],
  // New England and the Atlantic seaboard
  [-68.3, 44.3], [-69.6, 43.8], [-70.3, 43.55], [-70.7, 43.0], [-70.6, 42.6], [-71.0, 42.3],
  [-70.4, 41.85], [-69.95, 41.8], [-70.05, 41.5], [-70.7, 41.5], [-71.4, 41.4], [-72.3, 41.25],
  [-73.4, 41.05], [-74.0, 40.55], [-74.0, 40.15], [-74.4, 39.35], [-74.95, 38.9], [-75.1, 38.4],
  [-75.4, 37.8], [-75.9, 37.1], [-76.0, 36.6], [-75.6, 35.8], [-75.5, 35.2], [-76.5, 34.65],
  [-77.95, 33.85], [-78.9, 33.6], [-79.9, 32.7], [-81.0, 31.9], [-81.2, 30.4], [-80.9, 29.5],
  [-80.2, 28.4], [-79.7, 26.8], [-79.75, 25.6], [-80.3, 24.9], [-81.3, 24.9], [-82.1, 26.0],
  [-82.8, 27.0], [-83.1, 27.9], [-83.0, 28.7], [-83.3, 29.2], [-84.0, 30.0], [-85.0, 29.65],
  // Gulf coast of the United States
  [-85.7, 30.1], [-87.2, 30.3], [-88.0, 30.3], [-89.1, 30.3], [-89.6, 30.1], [-89.5, 29.5],
  [-89.0, 29.0], [-89.6, 29.0], [-90.3, 29.1], [-91.3, 29.3], [-92.3, 29.55], [-93.9, 29.7],
  [-94.8, 29.3], [-95.4, 28.9], [-96.4, 28.35], [-97.2, 27.7], [-97.35, 26.6], [-97.15, 25.95],
  // Gulf coast of Mexico and the Yucatán Peninsula
  [-97.5, 25.0], [-97.75, 23.8], [-97.85, 22.3], [-97.4, 21.2], [-96.6, 20.1], [-96.1, 19.2],
  [-95.6, 18.7], [-94.4, 18.15], [-93.2, 18.45], [-91.8, 18.65], [-90.8, 19.3], [-90.5, 19.9],
  [-90.4, 20.85], [-89.65, 21.3], [-88.2, 21.55], [-87.05, 21.55], [-86.8, 21.1], [-87.45, 20.2],
  [-87.7, 19.3], [-87.9, 18.3],
  // Belize, Guatemala, Honduras, Nicaragua, Costa Rica and Panama on the Caribbean
  [-88.2, 17.5], [-88.3, 16.5], [-88.6, 15.75], [-88.0, 15.85], [-86.8, 15.8], [-86.0, 16.0],
  [-84.8, 15.85], [-83.6, 15.3], [-83.0, 15.0], [-83.1, 14.0], [-83.2, 13.0], [-83.45, 12.0],
  [-83.4, 10.9], [-82.7, 10.1], [-81.9, 9.5], [-81.1, 9.15], [-80.3, 9.4], [-79.6, 9.75],
  [-78.9, 9.8], [-78.0, 9.5], [-77.37, 8.67],
];

/** Islands reached only by ferry (enlarged so they survive rasterisation). */
export const ISLANDS: Record<string, LL[]> = {
  // Vancouver Island: enlarged and pushed about 1° west into the Pacific so a strait
  // of open water separates it from the mainland at lattice scale.
  vancouverisland: [[-124.3, 48.5], [-125.8, 48.6], [-127.6, 49.2], [-129.6, 50.1], [-130.4, 50.9], [-129.4, 51.3], [-127.4, 50.7], [-125.8, 49.9], [-124.5, 49.2]],
  newfoundland: [
    [-59.4, 47.6], [-58.4, 48.5], [-59.2, 48.6], [-58.0, 49.3], [-57.4, 50.6], [-56.0, 51.7], [-55.4, 51.4],
    [-55.6, 50.0], [-54.0, 49.7], [-53.4, 48.9], [-52.6, 47.6], [-52.8, 46.6], [-53.7, 46.7], [-54.2, 47.3],
    [-55.2, 46.8], [-56.0, 47.5], [-57.6, 47.6],
  ],
};

/**
 * Large lakes drawn as water inside the land (no mileposts). Lakes Erie and
 * Ontario are narrower than one milepost spacing, so they are lake crossings
 * (WATER) instead, like Lake Winnipeg.
 */
export const LAKE_HOLES: Record<string, { pad: number; outline: LL[] }> = {
  superior: { pad: 0.3, outline: [
    [-92.2, 46.65], [-90.6, 46.65], [-89.2, 46.8], [-88.0, 47.3], [-87.4, 46.5], [-85.8, 46.6], [-84.6, 46.45],
    [-84.7, 47.1], [-85.2, 47.9], [-86.6, 48.75], [-88.4, 48.8], [-89.3, 48.4], [-90.5, 47.7], [-91.6, 47.1],
  ] },
  michigan: { pad: 0.5, outline: [
    [-87.6, 41.6], [-87.9, 42.4], [-87.85, 43.2], [-87.6, 44.2], [-87.0, 45.2], [-86.3, 45.9], [-85.2, 46.0],
    [-84.8, 45.8], [-85.4, 45.1], [-86.2, 44.4], [-86.45, 43.6], [-86.3, 42.8], [-86.5, 42.1], [-86.9, 41.65],
  ] },
  huron: { pad: 0.3, outline: [
    [-84.5, 45.95], [-83.4, 46.1], [-81.8, 46.15], [-80.6, 45.9], [-79.9, 45.0], [-80.2, 44.55], [-80.9, 44.9],
    [-81.4, 45.1], [-81.7, 44.3], [-82.3, 43.15], [-82.6, 43.6], [-83.6, 43.9], [-83.3, 44.6], [-83.4, 45.1],
    [-84.1, 45.6],
  ] },
  greatslave: { pad: 0.3, outline: [[-117.0, 61.1], [-115.0, 60.8], [-113.0, 61.0], [-110.8, 62.3], [-112.6, 62.7], [-114.4, 62.4], [-116.4, 61.6]] },
  greatbear: { pad: 0.3, outline: [[-125.0, 65.1], [-122.4, 64.8], [-119.8, 65.4], [-118.6, 66.2], [-120.6, 67.0], [-123.6, 66.6], [-125.0, 65.9]] },
};

// ------------------------------------------------------------------ relief
// Ranges: polyline of [lon, lat, w]; peaks within w (lattice units) of the crest,
// hills up to w + hillBand. `peaks: false` ranges are hills only.

export interface RangeDesign { name: string; line: [number, number, number][]; hillBand: number; peaks: boolean }

export const RANGES: RangeDesign[] = [
  {
    name: 'Rocky Mountains', hillBand: 1.2, peaks: true,
    line: [
      [-125.2, 58.6, 0.35], [-123.4, 56.4, 0.45], [-121.0, 54.4, 0.55], [-118.6, 52.9, 0.6], [-116.6, 51.4, 0.65],
      [-114.9, 49.7, 0.6], [-113.6, 48.4, 0.55], [-112.6, 46.8, 0.5], [-111.3, 45.2, 0.5], [-110.6, 43.8, 0.55],
      [-109.4, 42.9, 0.4], [-108.4, 42.3, -0.3], [-107.0, 41.4, -0.3], [-106.0, 40.6, 0.45], [-105.8, 39.5, 0.65],
      [-106.5, 38.2, 0.6], [-106.0, 37.2, 0.5], [-105.5, 36.2, 0.45], [-105.6, 35.6, 0.2],
    ],
  },
  { name: 'Columbia Mountains (Selkirks, Monashees)', hillBand: 0.8, peaks: true, line: [[-119.4, 53.0, 0.3], [-118.0, 51.5, 0.35], [-117.4, 50.2, 0.3], [-117.2, 49.2, 0.2]] },
  { name: 'Wasatch and Uinta ranges', hillBand: 0.7, peaks: true, line: [[-111.7, 42.0, 0.25], [-111.6, 40.6, 0.3], [-110.2, 40.7, 0.25]] },
  {
    name: 'Coast Mountains', hillBand: 1.0, peaks: true,
    line: [[-138.0, 59.8, 0.4], [-135.0, 59.0, 0.45], [-132.2, 57.0, 0.45], [-130.0, 55.2, 0.45], [-127.8, 53.0, 0.5], [-125.6, 51.2, 0.5], [-123.2, 49.9, 0.35]],
  },
  {
    name: 'Saint Elias and Wrangell mountains', hillBand: 0.9, peaks: true,
    line: [[-138.2, 60.2, 0.45], [-140.6, 60.6, 0.55], [-143.0, 61.4, 0.5], [-145.5, 61.6, 0.35]],
  },
  {
    name: 'Alaska Range', hillBand: 1.0, peaks: true,
    line: [[-154.4, 60.6, 0.3], [-152.6, 61.8, 0.4], [-151.0, 63.0, 0.5], [-148.0, 63.5, 0.4], [-145.0, 63.3, 0.35], [-142.2, 62.6, 0.25]],
  },
  {
    name: 'Brooks Range', hillBand: 0.9, peaks: true,
    line: [[-162.5, 68.2, 0.2], [-158.0, 67.9, 0.3], [-153.0, 67.9, 0.35], [-149.4, 68.1, 0.4], [-145.5, 68.4, 0.35], [-142.0, 68.8, 0.25]],
  },
  {
    name: 'Mackenzie Mountains', hillBand: 1.0, peaks: true,
    line: [[-136.0, 64.8, 0.2], [-132.5, 64.2, 0.35], [-129.5, 63.2, 0.4], [-127.4, 62.0, 0.35], [-125.8, 60.6, 0.2]],
  },
  {
    name: 'Cascade Range', hillBand: 0.9, peaks: true,
    line: [[-121.4, 49.2, 0.35], [-121.2, 47.8, 0.4], [-121.6, 46.4, 0.35], [-121.8, 45.0, 0.35], [-122.0, 43.4, 0.3], [-122.0, 41.6, 0.3], [-121.5, 40.5, 0.2]],
  },
  {
    name: 'Sierra Nevada', hillBand: 0.9, peaks: true,
    line: [[-121.0, 40.1, 0.2], [-120.3, 39.2, 0.35], [-119.2, 37.7, 0.45], [-118.4, 36.5, 0.45], [-118.2, 35.6, 0.25]],
  },
  { name: 'Transverse Ranges', hillBand: 0.7, peaks: true, line: [[-119.6, 34.6, 0.15], [-118.2, 34.3, 0.25], [-116.9, 34.15, 0.25]] },
  { name: 'Pacific Coast Ranges', hillBand: 0.8, peaks: false, line: [[-123.6, 47.6, 0], [-123.7, 45.0, 0], [-123.8, 42.0, 0], [-123.3, 39.6, 0], [-121.9, 37.0, 0], [-120.6, 35.4, 0]] },
  {
    name: 'Sierra Madre Occidental', hillBand: 1.1, peaks: true,
    line: [[-109.4, 30.8, 0.2], [-108.4, 28.9, 0.45], [-107.0, 26.6, 0.5], [-105.6, 24.4, 0.5], [-104.5, 22.4, 0.4], [-104.2, 21.3, 0.2]],
  },
  { name: 'Sierra Madre Oriental', hillBand: 0.9, peaks: false, line: [[-102.2, 26.6, 0], [-100.6, 25.4, 0], [-99.8, 23.6, 0], [-99.2, 21.6, 0], [-98.2, 20.2, 0]] },
  { name: 'Trans-Mexican Volcanic Belt', hillBand: 0.9, peaks: false, line: [[-104.8, 20.1, 0], [-103.0, 19.6, 0], [-101.0, 19.5, 0], [-99.6, 19.2, 0], [-97.3, 19.1, 0]] },
  { name: 'Sierra Madre del Sur', hillBand: 0.8, peaks: false, line: [[-103.0, 18.9, 0], [-100.6, 17.8, 0], [-98.4, 17.3, 0], [-96.6, 16.8, 0], [-95.6, 16.7, 0]] },
  {
    name: 'Central American highlands', hillBand: 0.9, peaks: false,
    line: [[-93.6, 16.0, 0], [-92.0, 15.2, 0], [-90.6, 14.8, 0], [-89.0, 14.5, 0], [-87.2, 14.2, 0], [-85.8, 13.2, 0], [-85.0, 12.0, 0], [-84.2, 10.0, 0], [-82.8, 8.8, 0], [-81.0, 8.4, 0]],
  },
  {
    name: 'Appalachian Mountains', hillBand: 1.35, peaks: false,
    line: [
      [-86.4, 33.6, 0], [-84.6, 34.8, 0], [-83.2, 35.6, 0], [-81.4, 36.8, 0], [-79.8, 38.4, 0], [-78.4, 39.8, 0],
      [-76.6, 40.8, 0], [-75.0, 41.8, 0], [-73.4, 43.2, 0], [-71.6, 44.3, 0], [-69.6, 45.4, 0], [-67.6, 46.8, 0], [-66.2, 48.6, 0],
    ],
  },
];

/** Hill country: ellipses (centre, radii in km). */
export const HILLS: { name: string; at: LL; rx: number; ry: number }[] = [
  { name: 'Laurentians', at: [-73.8, 47.4], rx: 300, ry: 130 },
  { name: 'Superior Uplands / north shore of Lake Superior', at: [-87.6, 48.9], rx: 330, ry: 110 },
  { name: 'Labrador Plateau', at: [-64.0, 53.8], rx: 320, ry: 260 },
  { name: 'Torngat Mountains', at: [-64.0, 58.6], rx: 160, ry: 160 },
  { name: 'Adirondacks', at: [-74.2, 44.1], rx: 110, ry: 100 },
  { name: 'Ozark Plateau', at: [-92.6, 36.6], rx: 220, ry: 120 },
  { name: 'Ouachita Mountains', at: [-94.0, 34.6], rx: 160, ry: 70 },
  { name: 'Black Hills', at: [-103.7, 44.0], rx: 80, ry: 80 },
  { name: 'Basin and Range (Great Basin)', at: [-116.6, 39.6], rx: 330, ry: 300 },
  { name: 'Colorado Plateau', at: [-110.6, 37.0], rx: 300, ry: 220 },
  { name: 'Mogollon Rim and Arizona mountains', at: [-110.5, 33.6], rx: 220, ry: 120 },
  { name: 'BC Interior Plateau', at: [-122.6, 52.4], rx: 200, ry: 220 },
  { name: 'Yukon Plateau', at: [-136.4, 62.6], rx: 300, ry: 220 },
  { name: 'Ogilvie and Selwyn mountains', at: [-134.0, 64.8], rx: 220, ry: 120 },
  { name: 'Mexican Plateau (Mesa Central)', at: [-101.4, 21.4], rx: 230, ry: 150 },
  { name: 'Sierra Madre de Oaxaca', at: [-96.6, 17.4], rx: 160, ry: 100 },
  { name: 'Chiapas highlands', at: [-92.6, 16.6], rx: 130, ry: 70 },
  { name: 'Baja California sierras', at: [-115.6, 31.0], rx: 90, ry: 180 },
];

/** Isolated peak massifs (radius in lattice units). */
export const MASSIFS: { name: string; at: LL; r: number }[] = [
  { name: 'Denali', at: [-151.0, 63.07], r: 0.45 },
  { name: 'Mount Rainier', at: [-121.76, 46.85], r: 0.3 },
  { name: 'Pico de Orizaba', at: [-97.27, 19.03], r: 0.35 },
  { name: 'Popocatépetl and Iztaccíhuatl', at: [-98.65, 19.1], r: 0.35 },
  { name: 'Nevado de Toluca', at: [-99.76, 19.1], r: 0.25 },
  { name: 'Guatemalan volcanoes (Tajumulco)', at: [-91.9, 15.0], r: 0.35 },
  { name: 'Cordillera de Talamanca', at: [-83.4, 9.4], r: 0.3 },
  { name: 'Torngat Mountains', at: [-63.8, 59.0], r: 0.3 },
  { name: 'Ruby Mountains', at: [-115.4, 40.4], r: 0.2 },
];

/** Passes: peaks within r (lattice units) are lowered to hills. All are real railway or road passes. */
export const PASSES: { name: string; at: LL; r: number }[] = [
  { name: 'Yellowhead Pass', at: [-118.45, 52.88], r: 0.8 },
  { name: 'Kicking Horse Pass', at: [-116.29, 51.45], r: 0.8 },
  { name: 'Rogers Pass', at: [-117.52, 51.3], r: 0.7 },
  { name: 'Crowsnest Pass', at: [-114.7, 49.63], r: 0.7 },
  { name: 'Marias Pass', at: [-113.3, 48.3], r: 0.7 },
  { name: 'Stevens Pass', at: [-121.09, 47.75], r: 0.6 },
  { name: 'Columbia River Gorge', at: [-121.6, 45.7], r: 0.7 },
  { name: 'Donner Pass', at: [-120.33, 39.32], r: 0.7 },
  { name: 'Tehachapi Pass', at: [-118.45, 35.1], r: 0.6 },
  { name: 'Cajon Pass', at: [-117.45, 34.3], r: 0.6 },
  { name: 'Raton Pass', at: [-104.5, 36.99], r: 0.6 },
  { name: 'Tennessee Pass', at: [-106.31, 39.36], r: 0.6 },
  { name: 'White Pass', at: [-135.08, 59.62], r: 0.7 },
  { name: 'Broad Pass', at: [-149.0, 63.35], r: 0.7 },
  { name: 'Atigun Pass', at: [-149.4, 68.13], r: 0.7 },
  { name: 'Cumbres de Maltrata', at: [-97.3, 18.8], r: 0.4 },
];

/** Tropical forest ('j'): southern Mexico, the Petén and Belize, the Caribbean lowlands, the Darién. */
export const JUNGLE: LL[][] = [
  [
    [-95.9, 18.4], [-94.4, 17.9], [-93.0, 18.2], [-91.6, 18.4], [-90.6, 19.0], [-89.8, 19.6], [-88.6, 19.9], [-87.6, 19.9],
    [-87.7, 18.4], [-88.4, 16.2], [-89.0, 15.6], [-90.2, 15.8], [-91.6, 16.4], [-92.6, 17.0], [-94.0, 17.2], [-95.4, 17.6],
  ],
  [
    [-87.4, 15.9], [-85.4, 15.9], [-83.4, 15.3], [-83.2, 14.0], [-83.4, 12.4], [-83.6, 10.8], [-82.8, 9.8], [-81.8, 9.0],
    [-82.6, 9.4], [-83.6, 10.0], [-84.4, 10.9], [-84.6, 12.2], [-85.0, 13.4], [-86.0, 14.3], [-86.8, 15.0],
  ],
  [[-77.3, 8.75], [-78.4, 9.3], [-79.0, 9.0], [-78.6, 8.2], [-78.2, 7.2], [-77.7, 7.0]],
];

// ------------------------------------------------------------------ water

export interface WaterDesign { id: string; name: string; kind: 'river' | 'lake'; line: LL[] }

export const WATER: WaterDesign[] = [
  {
    id: 'mississippi', name: 'Mississippi', kind: 'river',
    line: [
      [-95.2, 47.24], [-94.2, 46.4], [-93.25, 44.95], [-92.0, 44.4], [-91.2, 43.8], [-90.7, 42.5], [-90.5, 41.5],
      [-91.1, 40.8], [-91.35, 39.7], [-90.2, 38.6], [-89.5, 37.3], [-89.18, 37.0], [-89.6, 36.2], [-90.05, 35.15],
      [-90.6, 34.5], [-91.05, 33.4], [-90.9, 32.35], [-91.4, 31.55], [-91.2, 30.45], [-90.05, 29.95], [-89.4, 29.2],
    ],
  },
  {
    id: 'missouri', name: 'Missouri', kind: 'river',
    line: [
      [-111.5, 45.9], [-111.3, 47.5], [-109.0, 47.7], [-106.5, 48.0], [-103.6, 48.1], [-101.4, 47.5], [-100.8, 46.8],
      [-100.35, 44.37], [-98.5, 43.0], [-97.4, 42.87], [-96.4, 42.5], [-95.93, 41.26], [-95.0, 39.8], [-94.6, 39.1],
      [-93.2, 39.0], [-92.17, 38.58], [-91.0, 38.7], [-90.12, 38.82],
    ],
  },
  {
    id: 'ohio', name: 'Ohio', kind: 'river',
    line: [[-80.0, 40.44], [-80.7, 40.07], [-81.55, 39.27], [-82.45, 38.42], [-83.3, 38.65], [-84.5, 39.1], [-85.76, 38.25], [-86.6, 37.9], [-87.57, 37.97], [-88.6, 37.08], [-89.18, 37.0]],
  },
  {
    id: 'redriver', name: 'Red River of the North', kind: 'river',
    line: [[-96.6, 46.26], [-96.79, 46.88], [-97.03, 47.92], [-97.2, 49.0], [-97.13, 49.9], [-96.85, 50.45]],
  },
  {
    id: 'stlawrence', name: 'St. Lawrence', kind: 'river',
    line: [[-76.3, 44.15], [-75.3, 44.8], [-74.4, 45.25], [-73.55, 45.5], [-72.55, 46.35], [-71.2, 46.8], [-70.4, 47.3], [-69.4, 48.1], [-68.9, 48.5]],
  },
  {
    id: 'columbia', name: 'Columbia', kind: 'river',
    line: [
      [-115.85, 50.2], [-117.0, 51.6], [-118.2, 52.1], [-118.2, 51.0], [-117.65, 49.3], [-118.0, 48.5], [-118.98, 47.95],
      [-120.3, 47.4], [-119.9, 46.6], [-119.1, 46.25], [-120.4, 45.7], [-121.2, 45.6], [-122.75, 45.65], [-123.4, 46.2], [-124.1, 46.25],
    ],
  },
  {
    id: 'colorado', name: 'Colorado', kind: 'river',
    line: [
      [-105.85, 40.3], [-107.3, 39.6], [-108.55, 39.07], [-109.55, 38.6], [-110.6, 37.6], [-111.5, 36.95], [-112.1, 36.1],
      [-113.6, 36.1], [-114.74, 36.02], [-114.6, 34.85], [-114.62, 32.72], [-114.8, 31.8],
    ],
  },
  {
    id: 'riogrande', name: 'Rio Grande / Río Bravo', kind: 'river',
    line: [
      [-107.0, 37.8], [-105.87, 37.47], [-106.0, 36.2], [-106.65, 35.08], [-106.9, 33.5], [-106.45, 31.76], [-105.0, 30.6],
      [-104.0, 29.4], [-103.2, 29.0], [-102.4, 29.8], [-100.9, 29.36], [-100.5, 28.7], [-99.5, 27.5], [-99.1, 26.4],
      [-97.5, 25.9], [-97.15, 25.96],
    ],
  },
  {
    id: 'mackenzie', name: 'Mackenzie', kind: 'river',
    line: [[-117.6, 61.35], [-121.35, 61.86], [-123.6, 63.6], [-126.8, 65.28], [-128.6, 66.25], [-130.4, 67.5], [-134.0, 68.6], [-135.0, 69.3]],
  },
  {
    id: 'yukon', name: 'Yukon', kind: 'river',
    line: [
      [-135.05, 60.72], [-136.6, 62.0], [-137.3, 62.9], [-139.43, 64.06], [-141.2, 64.8], [-145.25, 66.57], [-149.0, 65.6],
      [-152.0, 65.17], [-156.9, 64.74], [-158.6, 63.2], [-159.8, 62.2], [-161.9, 61.9], [-163.7, 62.1], [-164.8, 62.6],
    ],
  },
  { id: 'erie', name: 'Lake Erie', kind: 'lake', line: [[-83.4, 41.75], [-82.4, 41.65], [-81.2, 41.85], [-80.0, 42.3], [-78.95, 42.8]] },
  { id: 'ontario', name: 'Lake Ontario', kind: 'lake', line: [[-79.8, 43.3], [-78.6, 43.5], [-77.4, 43.5], [-76.3, 43.8]] },
  { id: 'winnipeg', name: 'Lake Winnipeg', kind: 'lake', line: [[-96.85, 50.5], [-97.3, 51.6], [-98.4, 52.8], [-98.0, 53.8]] },
  { id: 'greatsaltlake', name: 'Great Salt Lake', kind: 'lake', line: [[-112.1, 40.75], [-112.5, 41.2], [-112.8, 41.6]] },
  { id: 'nicaragua', name: 'Lake Nicaragua', kind: 'lake', line: [[-85.8, 11.0], [-85.5, 11.6], [-85.0, 12.1]] },
];

// ------------------------------------------------------------------ countries
// Borders as administered, simplified to the lattice. Shared chains are listed
// once so neighbouring polygons match exactly. The United States is the
// remainder (contiguous states and Alaska).

export interface CountryDesign { id: string; name: string; char: string }
export const COUNTRIES: CountryDesign[] = [
  { id: 'ca', name: 'Canada', char: 'C' },
  { id: 'us', name: 'United States', char: 'U' },
  { id: 'mx', name: 'Mexico', char: 'M' },
  { id: 'gt', name: 'Guatemala', char: 'G' },
  { id: 'bz', name: 'Belize', char: 'B' },
  { id: 'sv', name: 'El Salvador', char: 'S' },
  { id: 'hn', name: 'Honduras', char: 'H' },
  { id: 'ni', name: 'Nicaragua', char: 'N' },
  { id: 'cr', name: 'Costa Rica', char: 'R' },
  { id: 'pa', name: 'Panama', char: 'P' },
];

const rev = (xs: LL[]): LL[] => [...xs].reverse();
/** Canada–Alaska: 141st meridian, then the panhandle boundary to Portland Canal. */
const CA_AK: LL[] = [
  [-141.0, 75.0], [-141.0, 60.3], [-139.1, 60.35], [-137.5, 59.2], [-136.5, 59.6], [-135.1, 59.62], [-133.4, 58.4],
  [-132.0, 57.0], [-130.4, 56.1], [-130.0, 55.0], [-130.6, 54.7],
];
/** Canada–contiguous US: 49th parallel, the Great Lakes and the Maine boundary. */
const CA_US: LL[] = [
  [-123.25, 48.3], [-123.1, 48.75], [-123.0, 49.0], [-95.15, 49.0], [-95.15, 49.38], [-94.6, 48.7], [-93.0, 48.6],
  [-89.6, 48.0], [-87.0, 47.6], [-84.8, 46.9], [-84.4, 46.5], [-83.6, 46.1], [-82.4, 45.3], [-82.4, 43.0], [-83.1, 42.3],
  [-82.8, 41.9], [-81.0, 42.2], [-79.05, 42.9], [-79.05, 43.3], [-78.0, 43.6], [-76.4, 44.1], [-75.3, 44.9], [-74.7, 45.0],
  [-71.5, 45.0], [-71.0, 45.3], [-70.3, 46.0], [-70.0, 46.7], [-69.25, 47.45], [-68.3, 47.35], [-67.8, 47.07], [-67.8, 45.7],
  [-67.4, 45.15], [-66.9, 44.8],
];
const US_MX: LL[] = [
  [-117.12, 32.53], [-114.72, 32.72], [-111.07, 31.33], [-108.21, 31.33], [-108.21, 31.78], [-106.53, 31.78], [-105.0, 30.65],
  [-104.0, 29.4], [-103.2, 28.97], [-102.4, 29.8], [-100.9, 29.37], [-100.5, 28.7], [-99.5, 27.5], [-99.1, 26.4], [-97.5, 25.88],
  [-97.15, 25.96],
];
const MX_BZ: LL[] = [[-88.3, 18.48], [-88.9, 17.9], [-89.15, 17.82]];
const MX_GT: LL[] = [[-89.15, 17.82], [-90.98, 17.82], [-90.98, 17.25], [-91.43, 17.25], [-90.44, 16.08], [-91.73, 16.07], [-92.21, 15.26], [-92.24, 14.53]];
const GT_BZ: LL[] = [[-89.15, 17.82], [-89.15, 15.9], [-88.9, 15.88]];
const GT_HN: LL[] = [[-88.2, 15.72], [-89.0, 15.1], [-89.35, 14.42]];
const GT_SV: LL[] = [[-89.35, 14.42], [-90.1, 13.73]];
const HN_SV: LL[] = [[-89.35, 14.42], [-89.0, 14.3], [-88.5, 13.95], [-87.75, 13.85], [-87.8, 13.4]];
const HN_NI: LL[] = [[-87.3, 12.98], [-86.7, 13.3], [-85.8, 13.85], [-85.0, 14.6], [-84.5, 14.75], [-83.15, 15.0]];
const NI_CR: LL[] = [[-85.7, 11.07], [-84.7, 11.08], [-83.9, 10.75], [-83.65, 10.93]];
const CR_PA: LL[] = [[-82.93, 8.03], [-82.9, 9.0], [-82.6, 9.57]];

/** Country polygons (United States = every land milepost not covered here). */
export const COUNTRY_POLYS: Record<string, LL[]> = {
  ca: [...CA_AK, [-136.0, 54.6], [-128.0, 47.6], ...CA_US, [-66.4, 43.0], [-45.0, 43.0], [-45.0, 75.0]],
  mx: [...US_MX, [-94.0, 25.6], [-86.0, 22.2], [-86.9, 18.4], ...MX_BZ, ...MX_GT, [-93.0, 13.4], [-100.0, 14.5], [-108.0, 18.0], [-121.0, 26.0], [-118.4, 32.4]],
  gt: [...rev(MX_GT), ...GT_BZ, [-88.6, 15.95], ...GT_HN, ...GT_SV, [-91.0, 13.0]],
  bz: [...rev(MX_BZ), ...GT_BZ, [-87.4, 16.0], [-87.2, 18.5]],
  sv: [...GT_SV.slice().reverse(), ...HN_SV, [-88.0, 12.5], [-90.3, 13.0]],
  hn: [...rev(GT_HN), ...HN_SV, [-87.3, 12.98], ...HN_NI, [-83.0, 16.5], [-88.0, 16.2]],
  ni: [...HN_NI, [-82.0, 14.0], [-83.65, 10.93], ...rev(NI_CR), [-86.5, 10.5], [-87.6, 12.6]],
  cr: [...NI_CR, [-82.5, 10.3], ...rev(CR_PA), [-83.5, 7.5], [-86.5, 10.0]],
  pa: [...CR_PA, [-81.0, 10.0], [-76.5, 9.5], [-76.0, 6.5], [-83.0, 7.0]],
};

// ------------------------------------------------------------------ cities
// Selection criteria are documented in docs/CONTENT.md (North America → Cities).

export interface CityDesign { id: string; name: string; kind: CityKind; ll: LL; country: string; supplies: string[]; island?: string }

export const CITIES: CityDesign[] = [
  // Capitals ("major cities"): 7-milepost clusters, supply at most one good.
  { id: 'mexicocity', name: 'Mexico City', kind: 'capital', ll: [-99.13, 19.43], country: 'mx', supplies: [] },
  { id: 'losangeles', name: 'Los Angeles', kind: 'capital', ll: [-118.24, 34.05], country: 'us', supplies: [] },
  { id: 'seattle', name: 'Seattle', kind: 'capital', ll: [-122.33, 47.61], country: 'us', supplies: ['aircraft'] },
  { id: 'chicago', name: 'Chicago', kind: 'capital', ll: [-87.63, 41.88], country: 'us', supplies: ['steel'] },
  { id: 'montreal', name: 'Montreal', kind: 'capital', ll: [-73.57, 45.5], country: 'ca', supplies: ['aircraft'] },
  { id: 'newyork', name: 'New York', kind: 'capital', ll: [-74.0, 40.71], country: 'us', supplies: [] },
  { id: 'dallas', name: 'Dallas–Fort Worth', kind: 'capital', ll: [-97.04, 32.8], country: 'us', supplies: ['cattle'] },
  { id: 'atlanta', name: 'Atlanta', kind: 'capital', ll: [-84.39, 33.75], country: 'us', supplies: [] },

  // Towns
  { id: 'vancouver', name: 'Vancouver', kind: 'town', ll: [-123.12, 49.28], country: 'ca', supplies: ['lumber', 'salmon'] },
  { id: 'calgary', name: 'Calgary', kind: 'town', ll: [-114.07, 51.05], country: 'ca', supplies: ['cattle'] },
  { id: 'toronto', name: 'Toronto', kind: 'town', ll: [-79.38, 43.65], country: 'ca', supplies: ['automobiles'] },
  { id: 'sanfrancisco', name: 'San Francisco', kind: 'town', ll: [-122.42, 37.77], country: 'us', supplies: ['wine'] },
  { id: 'denver', name: 'Denver', kind: 'town', ll: [-104.99, 39.74], country: 'us', supplies: [] },
  { id: 'phoenix', name: 'Phoenix', kind: 'town', ll: [-112.07, 33.45], country: 'us', supplies: ['copper'] },
  { id: 'minneapolis', name: 'Minneapolis', kind: 'town', ll: [-93.27, 44.98], country: 'us', supplies: ['soybeans'] },
  { id: 'detroit', name: 'Detroit', kind: 'town', ll: [-83.05, 42.33], country: 'us', supplies: ['automobiles'] },
  { id: 'washington', name: 'Washington, D.C.', kind: 'town', ll: [-77.04, 38.9], country: 'us', supplies: [] },
  { id: 'houston', name: 'Houston', kind: 'town', ll: [-95.37, 29.76], country: 'us', supplies: ['oil'] },
  { id: 'neworleans', name: 'New Orleans', kind: 'town', ll: [-90.07, 29.95], country: 'us', supplies: ['soybeans'] },
  { id: 'miami', name: 'Miami', kind: 'town', ll: [-80.19, 25.76], country: 'us', supplies: [] },
  { id: 'monterrey', name: 'Monterrey', kind: 'town', ll: [-100.31, 25.69], country: 'mx', supplies: ['steel', 'automobiles'] },
  { id: 'guadalajara', name: 'Guadalajara', kind: 'town', ll: [-103.35, 20.67], country: 'mx', supplies: ['tequila', 'avocados'] },
  { id: 'guatemalacity', name: 'Guatemala City', kind: 'town', ll: [-90.51, 14.63], country: 'gt', supplies: ['coffee'] },
  { id: 'panamacity', name: 'Panama City', kind: 'town', ll: [-79.52, 8.98], country: 'pa', supplies: [] },

  // Villages — Alaska and the North
  { id: 'anchorage', name: 'Anchorage', kind: 'village', ll: [-149.9, 61.22], country: 'us', supplies: ['salmon'] },
  { id: 'fairbanks', name: 'Fairbanks', kind: 'village', ll: [-147.72, 64.84], country: 'us', supplies: ['gold'] },
  { id: 'prudhoebay', name: 'Prudhoe Bay', kind: 'village', ll: [-148.4, 70.25], country: 'us', supplies: ['oil'] },
  { id: 'dawson', name: 'Dawson City', kind: 'village', ll: [-139.43, 64.06], country: 'ca', supplies: ['gold'] },
  { id: 'yellowknife', name: 'Yellowknife', kind: 'village', ll: [-114.37, 62.45], country: 'ca', supplies: [] },
  // Western Canada
  { id: 'victoria', name: 'Victoria', kind: 'village', ll: [-123.37, 48.43], country: 'ca', supplies: [], island: 'vancouverisland' },
  { id: 'princerupert', name: 'Prince Rupert', kind: 'village', ll: [-130.32, 54.32], country: 'ca', supplies: ['salmon'] },
  { id: 'kelowna', name: 'Kelowna', kind: 'village', ll: [-119.5, 49.89], country: 'ca', supplies: ['apples', 'wine'] },
  { id: 'fortmcmurray', name: 'Fort McMurray', kind: 'village', ll: [-111.38, 56.73], country: 'ca', supplies: ['oil'] },
  { id: 'saskatoon', name: 'Saskatoon', kind: 'village', ll: [-106.67, 52.13], country: 'ca', supplies: ['potash'] },
  { id: 'regina', name: 'Regina', kind: 'village', ll: [-104.62, 50.45], country: 'ca', supplies: ['wheat', 'potash'] },
  { id: 'winnipeg', name: 'Winnipeg', kind: 'village', ll: [-97.14, 49.9], country: 'ca', supplies: ['wheat'] },
  { id: 'thompson', name: 'Thompson', kind: 'village', ll: [-97.86, 55.74], country: 'ca', supplies: ['nickel'] },
  { id: 'churchill', name: 'Churchill', kind: 'village', ll: [-94.17, 58.77], country: 'ca', supplies: ['wheat'] },
  // Eastern Canada
  { id: 'sudbury', name: 'Sudbury', kind: 'village', ll: [-80.99, 46.49], country: 'ca', supplies: ['nickel'] },
  { id: 'quebeccity', name: 'Quebec City', kind: 'village', ll: [-71.21, 46.81], country: 'ca', supplies: ['maple'] },
  { id: 'septiles', name: 'Sept-Îles', kind: 'village', ll: [-66.38, 50.21], country: 'ca', supplies: ['iron'] },
  { id: 'halifax', name: 'Halifax', kind: 'village', ll: [-63.57, 44.65], country: 'ca', supplies: ['lobster', 'apples'] },
  { id: 'cornerbrook', name: 'Corner Brook', kind: 'village', ll: [-57.95, 48.95], country: 'ca', supplies: ['lumber'], island: 'newfoundland' },
  { id: 'stjohns', name: 'St. John’s', kind: 'village', ll: [-52.71, 47.56], country: 'ca', supplies: [], island: 'newfoundland' },
  // United States
  { id: 'portlandor', name: 'Portland', kind: 'village', ll: [-122.68, 45.52], country: 'us', supplies: ['lumber'] },
  { id: 'fresno', name: 'Fresno', kind: 'village', ll: [-119.79, 36.74], country: 'us', supplies: ['oranges'] },
  { id: 'saltlakecity', name: 'Salt Lake City', kind: 'village', ll: [-111.89, 40.76], country: 'us', supplies: ['copper'] },
  { id: 'elko', name: 'Elko', kind: 'village', ll: [-115.76, 40.83], country: 'us', supplies: ['gold'] },
  { id: 'gillette', name: 'Gillette', kind: 'village', ll: [-105.5, 44.29], country: 'us', supplies: ['coal'] },
  { id: 'duluth', name: 'Duluth', kind: 'village', ll: [-92.1, 46.79], country: 'us', supplies: ['iron'] },
  { id: 'desmoines', name: 'Des Moines', kind: 'village', ll: [-93.61, 41.59], country: 'us', supplies: ['corn', 'soybeans'] },
  { id: 'omaha', name: 'Omaha', kind: 'village', ll: [-95.93, 41.26], country: 'us', supplies: ['corn', 'cattle'] },
  { id: 'wichita', name: 'Wichita', kind: 'village', ll: [-97.34, 37.69], country: 'us', supplies: ['wheat', 'aircraft'] },
  { id: 'lubbock', name: 'Lubbock', kind: 'village', ll: [-101.85, 33.58], country: 'us', supplies: ['cotton'] },
  { id: 'memphis', name: 'Memphis', kind: 'village', ll: [-90.05, 35.15], country: 'us', supplies: ['cotton'] },
  { id: 'pittsburgh', name: 'Pittsburgh', kind: 'village', ll: [-79.99, 40.44], country: 'us', supplies: ['steel', 'coal'] },
  { id: 'charleston', name: 'Charleston (West Virginia)', kind: 'village', ll: [-81.63, 38.35], country: 'us', supplies: ['coal'] },
  { id: 'portlandme', name: 'Portland (Maine)', kind: 'village', ll: [-70.26, 43.66], country: 'us', supplies: ['lobster'] },
  { id: 'orlando', name: 'Orlando', kind: 'village', ll: [-81.38, 28.54], country: 'us', supplies: ['oranges'] },
  // Mexico
  { id: 'hermosillo', name: 'Hermosillo', kind: 'village', ll: [-110.96, 29.07], country: 'mx', supplies: ['copper'] },
  { id: 'chihuahua', name: 'Chihuahua', kind: 'village', ll: [-106.09, 28.63], country: 'mx', supplies: ['cattle'] },
  { id: 'lapaz', name: 'La Paz', kind: 'village', ll: [-110.31, 24.14], country: 'mx', supplies: [] },
  { id: 'mazatlan', name: 'Mazatlán', kind: 'village', ll: [-106.41, 23.23], country: 'mx', supplies: ['corn'] },
  { id: 'zacatecas', name: 'Zacatecas', kind: 'village', ll: [-102.57, 22.77], country: 'mx', supplies: ['silver'] },
  { id: 'veracruz', name: 'Veracruz', kind: 'village', ll: [-96.13, 19.17], country: 'mx', supplies: ['oranges'] },
  { id: 'ciudaddelcarmen', name: 'Ciudad del Carmen', kind: 'village', ll: [-91.83, 18.65], country: 'mx', supplies: ['oil'] },
  { id: 'merida', name: 'Mérida', kind: 'village', ll: [-89.62, 20.97], country: 'mx', supplies: [] },
  { id: 'tapachula', name: 'Tapachula', kind: 'village', ll: [-92.26, 14.9], country: 'mx', supplies: ['coffee'] },
  // Central America
  { id: 'belizecity', name: 'Belize City', kind: 'village', ll: [-88.2, 17.5], country: 'bz', supplies: ['bananas'] },
  { id: 'sanpedrosula', name: 'San Pedro Sula', kind: 'village', ll: [-88.03, 15.5], country: 'hn', supplies: ['bananas'] },
  { id: 'managua', name: 'Managua', kind: 'village', ll: [-86.25, 12.13], country: 'ni', supplies: ['coffee'] },
  { id: 'sanjose', name: 'San José', kind: 'village', ll: [-84.09, 9.93], country: 'cr', supplies: ['coffee', 'bananas'] },
];

// ------------------------------------------------------------------ ferries
// Ends are city ids ('capital@othercity' = the cluster milepost nearest that
// city) or a point snapped to the nearest free land milepost (optionally on an island).

export type FerryEnd = string | { at: LL; island?: string };
export interface FerryDesign { id: string; name: string; ends: [FerryEnd, FerryEnd]; cost: number }
export const FERRIES: FerryDesign[] = [
  { id: 'tsawwassen', name: 'Strait of Georgia Ferry (Tsawwassen–Swartz Bay)', ends: ['vancouver', 'victoria'], cost: 6 },
  { id: 'insidepassage', name: 'Inside Passage Ferry (Port Hardy–Prince Rupert)', ends: [{ at: [-127.5, 50.7], island: 'vancouverisland' }, 'princerupert'], cost: 12 },
  { id: 'alaskamarine', name: 'Alaska Marine Highway (Prince Rupert–Haines)', ends: ['princerupert', { at: [-135.45, 59.23] }], cost: 12 },
  { id: 'cabotstrait', name: 'Cabot Strait Ferry (North Sydney–Port aux Basques)', ends: [{ at: [-60.25, 46.2] }, { at: [-59.13, 47.57], island: 'newfoundland' }], cost: 8 },
  { id: 'gulfofmaine', name: 'Gulf of Maine Ferry (Bar Harbor–Yarmouth)', ends: [{ at: [-68.2, 44.39] }, { at: [-66.12, 43.84] }], cost: 8 },
  { id: 'bajasur', name: 'Sea of Cortez Ferry (La Paz–Mazatlán)', ends: ['lapaz', 'mazatlan'], cost: 10 },
  { id: 'topolobampo', name: 'Sea of Cortez Ferry (La Paz–Topolobampo)', ends: ['lapaz', { at: [-109.05, 25.6] }], cost: 8 },
];

// ------------------------------------------------------------------ regions (event targets)

export const REGIONS: { id: string; name: string; seeds: LL[] }[] = [
  { id: 'A', name: 'Alaska & the North', seeds: [[-150, 64], [-160, 60], [-138, 64], [-125, 65], [-110, 64], [-95, 63], [-140, 69]] },
  { id: 'W', name: 'Pacific Coast', seeds: [[-123.0, 47.0], [-121.0, 38.5], [-117.5, 34.0], [-126.0, 52.0], [-130.5, 55.5], [-122.0, 43.0]] },
  { id: 'R', name: 'Rockies & Desert Southwest', seeds: [[-116.5, 51.0], [-111.5, 45.5], [-107.0, 39.5], [-116.0, 40.0], [-111.5, 34.0], [-106.5, 34.0], [-120.5, 54.5]] },
  { id: 'P', name: 'Great Plains & Prairies', seeds: [[-112.5, 53.5], [-106.0, 51.5], [-99.0, 50.5], [-100.0, 45.0], [-99.0, 39.5], [-100.0, 34.5], [-97.5, 31.0], [-96.0, 57.0], [-110.0, 57.5]] },
  { id: 'L', name: 'Great Lakes & Midwest', seeds: [[-93.0, 45.5], [-89.0, 42.0], [-84.5, 40.5], [-82.5, 44.0], [-86.0, 48.5], [-80.0, 48.5], [-93.0, 39.5], [-79.0, 43.5]] },
  { id: 'E', name: 'Northeast & Atlantic Canada', seeds: [[-75.5, 40.5], [-72.0, 43.0], [-74.0, 46.5], [-67.0, 46.5], [-63.0, 45.0], [-66.0, 52.5], [-56.0, 48.5], [-77.0, 38.5], [-74.0, 55.0], [-70.0, 59.0]] },
  { id: 'S', name: 'South & Gulf Coast', seeds: [[-84.5, 33.5], [-81.5, 28.5], [-90.0, 32.0], [-94.5, 30.0], [-86.5, 36.0], [-80.0, 35.0], [-92.0, 35.5]] },
  { id: 'M', name: 'Mexico & Central America', seeds: [[-99.0, 20.0], [-104.0, 25.5], [-111.5, 28.0], [-90.0, 17.5], [-86.0, 13.0], [-81.0, 8.8], [-112.0, 25.5], [-100.0, 27.5]] },
];

// ------------------------------------------------------------------ features (map labels)

export const FEATURES: { id: string; name: string; kind: 'range' | 'desert' | 'basin' | 'plateau' | 'plain' | 'island' | 'delta' | 'glacier' | 'other'; at: LL }[] = [
  { id: 'rockies', name: 'Rocky Mountains', kind: 'range', at: [-111.0, 45.0] },
  { id: 'coastmountains', name: 'Coast Mountains', kind: 'range', at: [-127.0, 53.0] },
  { id: 'alaskarange', name: 'Alaska Range', kind: 'range', at: [-150.0, 63.2] },
  { id: 'cascades', name: 'Cascade Range', kind: 'range', at: [-121.7, 44.5] },
  { id: 'sierranevada', name: 'Sierra Nevada', kind: 'range', at: [-119.0, 37.6] },
  { id: 'greatbasin', name: 'Great Basin', kind: 'basin', at: [-116.5, 39.0] },
  { id: 'coloradoplateau', name: 'Colorado Plateau', kind: 'plateau', at: [-110.5, 37.0] },
  { id: 'sonoran', name: 'Sonoran Desert', kind: 'desert', at: [-112.5, 31.5] },
  { id: 'chihuahuan', name: 'Chihuahuan Desert', kind: 'desert', at: [-104.5, 29.5] },
  { id: 'greatplains', name: 'Great Plains', kind: 'plain', at: [-101.0, 42.0] },
  { id: 'canadianshield', name: 'Canadian Shield', kind: 'plateau', at: [-87.0, 53.0] },
  { id: 'hudsonbay', name: 'Hudson Bay', kind: 'other', at: [-88.0, 56.0] },
  { id: 'greatlakes', name: 'Great Lakes', kind: 'other', at: [-84.8, 44.5] },
  { id: 'appalachians', name: 'Appalachian Mountains', kind: 'range', at: [-80.5, 38.0] },
  { id: 'mississippidelta', name: 'Mississippi Delta', kind: 'delta', at: [-89.8, 29.4] },
  { id: 'florida', name: 'Florida Peninsula', kind: 'other', at: [-81.4, 28.0] },
  { id: 'baja', name: 'Baja California', kind: 'other', at: [-113.5, 28.5] },
  { id: 'sierramadre', name: 'Sierra Madre Occidental', kind: 'range', at: [-106.6, 26.0] },
  { id: 'volcanicbelt', name: 'Trans-Mexican Volcanic Belt', kind: 'range', at: [-100.5, 19.6] },
  { id: 'yucatan', name: 'Yucatán Peninsula', kind: 'other', at: [-89.0, 20.2] },
  { id: 'panamacanal', name: 'Panama Canal', kind: 'other', at: [-79.7, 9.2] },
  { id: 'isthmus', name: 'Isthmus of Panama', kind: 'other', at: [-80.5, 8.4] },
  { id: 'tundra', name: 'Arctic tundra', kind: 'other', at: [-105.0, 66.5] },
];
