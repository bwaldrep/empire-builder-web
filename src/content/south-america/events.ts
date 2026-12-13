import type { EventCard } from '../../engine/types.ts';

/**
 * Event cards (ids 1001+, never colliding with contract ids 1–999), each based
 * on a real South American phenomenon (`realWorld` = atlas entry id). Every
 * event lasts until the drawing player's next turn begins (RULES.md §10).
 *
 * Regions: C Caribbean & Llanos, N Northern Andes, S Southern Andes & Atacama,
 * M Amazonia, B Brazilian Highlands & Coast, P Pampas & Río de la Plata, G Patagonia.
 */
export const events: EventCard[] = [
  // ---------------------------------------------------------------- strikes
  {
    kind: 'event', id: 1001, name: 'Port Strike',
    text: 'Dockworkers walk out in ports along the coast. No pickups or deliveries in coastal cities.',
    effect: { type: 'strike', scope: 'coastal' }, realWorld: 'event:port-strike',
  },
  {
    kind: 'event', id: 1002, name: 'Truckers’ Stoppage',
    text: 'Lorry drivers block the highways and inland depots run dry. No pickups or deliveries in inland cities.',
    effect: { type: 'strike', scope: 'inland' }, realWorld: 'event:truckers-strike',
  },
  {
    kind: 'event', id: 1003, name: 'General Strike',
    text: 'Unions across the continent call a general strike. No pickups or deliveries anywhere.',
    effect: { type: 'strike', scope: 'all' }, realWorld: 'event:general-strike',
  },
  {
    kind: 'event', id: 1004, name: 'Mine Workers’ Strike',
    text: 'Miners in the Atacama and the southern Andes stop work. No pickups or deliveries in the Southern Andes & Atacama.',
    effect: { type: 'strike', scope: { region: 'S' } }, realWorld: 'event:mining-strike',
  },
  {
    kind: 'event', id: 1005, name: 'Paraná Low Water',
    text: 'Drought drops the Paraná so low that grain barges run aground. No pickups or deliveries in the Pampas & Río de la Plata.',
    effect: { type: 'strike', scope: { region: 'P' } }, realWorld: 'event:parana-low-water',
  },
  {
    kind: 'event', id: 1006, name: 'Oil Field Shutdown',
    text: 'A stoppage in the oil fields and refineries idles the Caribbean ports. No pickups or deliveries in the Caribbean & Llanos.',
    effect: { type: 'strike', scope: { region: 'C' } }, realWorld: 'event:oil-strike',
  },

  // ---------------------------------------------------------------- floods
  {
    kind: 'event', id: 1007, name: 'Amazon Flood Pulse',
    text: 'The Amazon rises metres above its dry-season level. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'amazon' }, realWorld: 'event:amazon-flood',
  },
  {
    kind: 'event', id: 1008, name: 'Madeira Overflows',
    text: 'Andean rains swell the Madeira past its banks. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'madeira' }, realWorld: 'event:amazon-flood',
  },
  {
    kind: 'event', id: 1009, name: 'Llanos Wet Season',
    text: 'The rains turn the Llanos into a shallow sea and the Orinoco spills over. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'orinoco' }, realWorld: 'event:llanos-wet-season',
  },
  {
    kind: 'event', id: 1010, name: 'La Niña Rains',
    text: 'A La Niña year brings torrential rain to Colombia and the Magdalena floods. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'magdalena' }, realWorld: 'event:la-nina',
  },
  {
    kind: 'event', id: 1011, name: 'El Niño Floods the Paraná',
    text: 'El Niño rains over the south-east of the continent push the Paraná out of its banks. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'parana' }, realWorld: 'event:el-nino',
  },
  {
    kind: 'event', id: 1012, name: 'Pantanal High Water',
    text: 'The Pantanal floods for the season and the Paraguay River rises. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'paraguay' }, realWorld: 'event:pantanal-flood',
  },
  {
    kind: 'event', id: 1013, name: 'Summer Storms on the São Francisco',
    text: 'Wet-season downpours over Minas Gerais send a flood wave down the São Francisco. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'saofrancisco' }, realWorld: 'event:summer-rains',
  },
  {
    kind: 'event', id: 1014, name: 'Titicaca Rises',
    text: 'A run of wet years lifts Lake Titicaca over its shores. All track crossing the lake is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'titicaca' }, realWorld: 'event:titicaca-high-water',
  },

  // ---------------------------------------------------------------- mountains (blizzard effect)
  {
    kind: 'event', id: 1015, name: 'Huaycos',
    text: 'Mudslides pour down the Andean gorges. Half speed on hills and peaks in the Northern Andes; no building in its peaks.',
    effect: { type: 'blizzard', region: 'N' }, realWorld: 'event:huaycos',
  },
  {
    kind: 'event', id: 1016, name: 'White Wind',
    text: 'A winter snowstorm closes the high passes between Chile and Argentina. Half speed on hills and peaks in the Southern Andes; no building in its peaks.',
    effect: { type: 'blizzard', region: 'S' }, realWorld: 'event:andean-snowstorm',
  },
  {
    kind: 'event', id: 1017, name: 'Volcanic Ash Cloud',
    text: 'A southern Andean volcano erupts and ash drifts over Patagonia. Half speed on hills and peaks in Patagonia; no building in its peaks.',
    effect: { type: 'blizzard', region: 'G' }, realWorld: 'event:volcanic-ash',
  },

  // ---------------------------------------------------------------- coastal storms (gale effect)
  {
    kind: 'event', id: 1018, name: 'El Niño Coastal Rains',
    text: 'Warm Pacific water brings downpours to the deserts of Peru and Ecuador. Half speed within 3 of the Northern Andes coast; its ferries close.',
    effect: { type: 'gale', region: 'N', distance: 3 }, realWorld: 'event:el-nino',
  },
  {
    kind: 'event', id: 1019, name: 'Patagonian Gale',
    text: 'The westerlies howl across the steppe. Half speed within 3 of the Patagonian coast; its ferries close.',
    effect: { type: 'gale', region: 'G', distance: 3 }, realWorld: 'event:patagonian-wind',
  },
  {
    kind: 'event', id: 1020, name: 'Sudestada',
    text: 'A south-easterly storm piles water into the Río de la Plata. Half speed within 2 of the Plata and Pampas coast; its ferries close.',
    effect: { type: 'gale', region: 'P', distance: 2 }, realWorld: 'event:sudestada',
  },
  {
    kind: 'event', id: 1021, name: 'Caribbean Tropical Storm',
    text: 'A tropical storm brushes the Caribbean coast. Half speed within 2 of the Caribbean coast; its ferries close.',
    effect: { type: 'gale', region: 'C', distance: 2 }, realWorld: 'event:caribbean-storms',
  },
  {
    kind: 'event', id: 1022, name: 'South Atlantic Cyclone',
    text: 'A rare cyclone comes ashore in southern Brazil. Half speed within 2 of the Brazilian coast; its ferries close.',
    effect: { type: 'gale', region: 'B', distance: 2 }, realWorld: 'event:catarina',
  },

  // ---------------------------------------------------------------- earthquakes & landslides (derailment)
  {
    kind: 'event', id: 1023, name: 'Pacific Coast Earthquake',
    text: 'A strong earthquake shakes the Pacific coast. Every train within 3 of Lima or Santiago loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['lima', 'santiago'], radius: 3 }, realWorld: 'event:andean-earthquakes',
  },
  {
    kind: 'event', id: 1024, name: 'Northern Andes Earthquake',
    text: 'A quake rattles the northern cordilleras. Every train within 3 of Bogotá or Caracas loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['bogota', 'caracas'], radius: 3 }, realWorld: 'event:andean-earthquakes',
  },
  {
    kind: 'event', id: 1025, name: 'Serra do Mar Landslides',
    text: 'Torrential summer rain brings down hillsides along the Serra do Mar. Every train within 3 of Rio de Janeiro or São Paulo loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['rio', 'saopaulo'], radius: 3 }, realWorld: 'event:serra-landslides',
  },
  {
    kind: 'event', id: 1026, name: 'Plata and Pernambuco Derailments',
    text: 'Worn track gives way on two busy lines. Every train within 3 of Buenos Aires or Recife loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['buenosaires', 'recife'], radius: 3 },
  },

  // ---------------------------------------------------------------- tax
  {
    kind: 'event', id: 1027, name: 'Export Duties',
    text: 'Governments levy a duty on commodity exports. Every player pays the windfall tax for their cash band.',
    effect: { type: 'tax' }, realWorld: 'event:export-taxes',
  },
];
