import type { EventCard } from '../../engine/types.ts';

/**
 * Event cards (ids 1001+, never colliding with contract ids 1–999), each based
 * on a real European phenomenon (`realWorld` = atlas entry id). Every event
 * lasts until the drawing player's next turn begins (RULES.md §10).
 *
 * Only natural phenomena, strikes and taxes: no war or conflict events.
 *
 * Regions: B British Isles, W Western Europe, I Iberia, A Alps & Italy,
 * C Central Europe, N Nordic & Baltic, E Eastern Europe, K Balkans & Black Sea.
 */
export const events: EventCard[] = [
  // ---------------------------------------------------------------- strikes
  {
    kind: 'event', id: 1001, name: 'Dock Strike',
    text: 'Dockworkers walk out in ports around the continent. No pickups or deliveries in coastal cities.',
    effect: { type: 'strike', scope: 'coastal' }, realWorld: 'event:port-strike',
  },
  {
    kind: 'event', id: 1002, name: 'Rail Strike',
    text: 'Train drivers stop work and inland depots fall silent. No pickups or deliveries in inland cities.',
    effect: { type: 'strike', scope: 'inland' }, realWorld: 'event:rail-strike',
  },
  {
    kind: 'event', id: 1003, name: 'General Strike',
    text: 'Unions call a general strike. No pickups or deliveries anywhere.',
    effect: { type: 'strike', scope: 'all' }, realWorld: 'event:general-strike',
  },
  {
    kind: 'event', id: 1004, name: 'Rhine Low Water',
    text: 'A dry summer leaves the Rhine too shallow for laden barges. No pickups or deliveries in Central Europe.',
    effect: { type: 'strike', scope: { region: 'C' } }, realWorld: 'event:rhine-low-water',
  },
  {
    kind: 'event', id: 1005, name: 'Rasputitsa',
    text: 'The spring thaw turns unpaved roads to deep mud. No pickups or deliveries in Eastern Europe.',
    effect: { type: 'strike', scope: { region: 'E' } }, realWorld: 'event:rasputitsa',
  },

  // ---------------------------------------------------------------- floods
  {
    kind: 'event', id: 1006, name: 'Rhine Flood',
    text: 'Winter rain and snowmelt send the Rhine over its banks. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'rhine' }, realWorld: 'event:rhine-flood',
  },
  {
    kind: 'event', id: 1007, name: 'Danube Flood',
    text: 'Days of rain over the Alps swell the Danube. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'danube' }, realWorld: 'event:central-european-floods',
  },
  {
    kind: 'event', id: 1008, name: 'Elbe Flood',
    text: 'Torrential summer rain in the Ore Mountains sends a flood wave down the Elbe. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'elbe' }, realWorld: 'event:central-european-floods',
  },
  {
    kind: 'event', id: 1009, name: 'Oder Flood',
    text: 'Days of torrential rain in the Sudetes push the Oder through its dykes. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'oder' }, realWorld: 'event:oder-flood',
  },
  {
    kind: 'event', id: 1010, name: 'Seine Flood',
    text: 'The Seine rises through the streets of Paris. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'seine' }, realWorld: 'event:seine-flood',
  },
  {
    kind: 'event', id: 1011, name: 'Po Flood',
    text: 'Autumn storms over the Alps and Apennines burst the Po’s embankments. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'po' }, realWorld: 'event:po-flood',
  },
  {
    kind: 'event', id: 1012, name: 'Vistula Flood',
    text: 'Heavy rain in the Carpathian foothills raises the Vistula. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'vistula' }, realWorld: 'event:central-european-floods',
  },

  // ---------------------------------------------------------------- mountains (blizzard effect)
  {
    kind: 'event', id: 1013, name: 'Alpine Snowstorm',
    text: 'Heavy snow and avalanche danger close the Alpine passes. Half speed on hills and peaks in the Alps & Italy; no building in its peaks.',
    effect: { type: 'blizzard', region: 'A' }, realWorld: 'event:alpine-snow',
  },
  {
    kind: 'event', id: 1014, name: 'Etna Erupts',
    text: 'Mount Etna throws up an ash cloud over Sicily and southern Italy. Half speed on hills and peaks in the Alps & Italy; no building in its peaks.',
    effect: { type: 'blizzard', region: 'A' }, realWorld: 'event:etna',
  },
  {
    kind: 'event', id: 1015, name: 'Storm Filomena',
    text: 'A rare snowstorm buries central Spain. Half speed on hills and peaks in Iberia; no building in its peaks.',
    effect: { type: 'blizzard', region: 'I' }, realWorld: 'event:filomena',
  },
  {
    kind: 'event', id: 1016, name: 'Mountain Railway Snowed In',
    text: 'Snowdrifts close the railways over the Scandinavian mountains. Half speed on hills and peaks in the Nordic & Baltic region; no building in its peaks.',
    effect: { type: 'blizzard', region: 'N' }, realWorld: 'event:nordic-winter',
  },
  {
    kind: 'event', id: 1017, name: 'Balkan Cold Wave',
    text: 'Siberian air brings deep snow to the Carpathians and the Balkans. Half speed on hills and peaks in the Balkans & Black Sea; no building in its peaks.',
    effect: { type: 'blizzard', region: 'K' }, realWorld: 'event:cold-wave-2012',
  },
  {
    kind: 'event', id: 1018, name: 'Beast from the East',
    text: 'An easterly blast brings snow and ice to Britain and Ireland. Half speed on hills and peaks in the British Isles; no building in its peaks.',
    effect: { type: 'blizzard', region: 'B' }, realWorld: 'event:beast-from-the-east',
  },

  // ---------------------------------------------------------------- coastal storms (gale effect)
  {
    kind: 'event', id: 1019, name: 'North Sea Storm Surge',
    text: 'A spring tide and a north-westerly gale pile the sea against the Low Countries. Half speed within 2 of the Western Europe coast; its ferries close.',
    effect: { type: 'gale', region: 'W', distance: 2 }, realWorld: 'event:north-sea-surge',
  },
  {
    kind: 'event', id: 1020, name: 'Atlantic Windstorm',
    text: 'A deep Atlantic low sweeps across Britain and Ireland. Half speed within 3 of the British Isles coast; its ferries close.',
    effect: { type: 'gale', region: 'B', distance: 3 }, realWorld: 'event:atlantic-windstorms',
  },
  {
    kind: 'event', id: 1021, name: 'Storm Gudrun',
    text: 'A winter storm fells whole forests around the Baltic. Half speed within 2 of the Nordic & Baltic coast; its ferries close.',
    effect: { type: 'gale', region: 'N', distance: 2 }, realWorld: 'event:gudrun',
  },
  {
    kind: 'event', id: 1022, name: 'Medicane',
    text: 'A Mediterranean cyclone brings gales and torrential rain to Greece. Half speed within 2 of the Balkans & Black Sea coast; its ferries close.',
    effect: { type: 'gale', region: 'K', distance: 2 }, realWorld: 'event:medicanes',
  },
  {
    kind: 'event', id: 1023, name: 'Bora',
    text: 'A cold, gusty bora roars down onto the Adriatic. Half speed within 2 of the Alps & Italy coast; its ferries close.',
    effect: { type: 'gale', region: 'A', distance: 2 }, realWorld: 'event:bora',
  },

  // ---------------------------------------------------------------- derailments
  {
    kind: 'event', id: 1024, name: 'Windstorm Kyrill',
    text: 'Hurricane-force winds bring down trees across the tracks. Every train within 3 of Berlin or London loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['berlin', 'london'], radius: 3 }, realWorld: 'event:kyrill',
  },
  {
    kind: 'event', id: 1025, name: 'Heatwave Buckles Rails',
    text: 'Record heat makes steel rails expand and buckle. Every train within 3 of Paris or Madrid loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['paris', 'madrid'], radius: 3 }, realWorld: 'event:heatwave-2019',
  },
  {
    kind: 'event', id: 1026, name: 'Marmara Earthquake',
    text: 'A strong earthquake shakes the shores of the Sea of Marmara. Every train within 3 of Istanbul loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['istanbul'], radius: 3 }, realWorld: 'event:izmit-earthquake',
  },
  {
    kind: 'event', id: 1027, name: 'Ice Storm',
    text: 'Freezing rain coats rails and overhead wires in ice. Every train within 3 of Moscow or Vienna loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['moscow', 'vienna'], radius: 3 }, realWorld: 'event:freezing-rain',
  },
  {
    kind: 'event', id: 1028, name: 'Alpine Landslide',
    text: 'A rockfall blocks the line through an Alpine valley. Every train within 3 of Milan loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['milan'], radius: 3 }, realWorld: 'event:alpine-landslides',
  },

  // ---------------------------------------------------------------- tax
  {
    kind: 'event', id: 1029, name: 'Windfall Tax',
    text: 'Governments levy a one-off tax on exceptional profits. Every player pays the windfall tax for their cash band.',
    effect: { type: 'tax' }, realWorld: 'event:windfall-tax',
  },
];
