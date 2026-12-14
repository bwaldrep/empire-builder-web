import type { EventCard } from '../../engine/types.ts';

/**
 * Event cards (ids 1001+, never colliding with contract ids 1–999), each based
 * on a real North American phenomenon (`realWorld` = atlas entry id). Every
 * event lasts until the drawing player's next turn begins (RULES.md §10).
 * Strike-type cards also stand for evacuations and blockades that stop goods
 * moving in a region (no pickups or deliveries).
 *
 * Regions: A Alaska & the North, W Pacific Coast, R Rockies & Desert Southwest,
 * P Great Plains & Prairies, L Great Lakes & Midwest, E Northeast & Atlantic Canada,
 * S South & Gulf Coast, M Mexico & Central America.
 */
export const events: EventCard[] = [
  // ---------------------------------------------------------------- strikes, evacuations, blockades
  {
    kind: 'event', id: 1001, name: 'Port Strike',
    text: 'Dockworkers walk out at ports along the coast. No pickups or deliveries in coastal cities.',
    effect: { type: 'strike', scope: 'coastal' }, realWorld: 'event:port-strikes',
  },
  {
    kind: 'event', id: 1002, name: 'Railway Strike',
    text: 'Rail unions walk out and the freight network stops. No pickups or deliveries anywhere.',
    effect: { type: 'strike', scope: 'all' }, realWorld: 'event:rail-strikes',
  },
  {
    kind: 'event', id: 1003, name: 'General Strike in the West',
    text: 'Workers across a prairie city walk out together, as in Winnipeg in 1919. No pickups or deliveries in the Great Plains & Prairies.',
    effect: { type: 'strike', scope: { region: 'P' } }, realWorld: 'event:winnipeg-general-strike',
  },
  {
    kind: 'event', id: 1004, name: 'Rail Blockade',
    text: 'Protesters camp on the tracks and freight trains back up for days. No pickups or deliveries in Mexico & Central America.',
    effect: { type: 'strike', scope: { region: 'M' } }, realWorld: 'event:rail-blockades',
  },
  {
    kind: 'event', id: 1005, name: 'Wildfire Evacuation',
    text: 'A fast-moving wildfire forces towns to evacuate and closes the main lines. No pickups or deliveries on the Pacific Coast.',
    effect: { type: 'strike', scope: { region: 'W' } }, realWorld: 'event:wildfires',
  },
  {
    kind: 'event', id: 1006, name: 'Boreal Forest Fire',
    text: 'A wildfire races through the northern forest and a whole city is evacuated. No pickups or deliveries in the Great Plains & Prairies.',
    effect: { type: 'strike', scope: { region: 'P' } }, realWorld: 'event:wildfires',
  },

  // ---------------------------------------------------------------- floods
  {
    kind: 'event', id: 1007, name: 'Mississippi in Flood',
    text: 'Spring rain and snowmelt send the Mississippi over its levees. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'mississippi' }, realWorld: 'event:mississippi-floods',
  },
  {
    kind: 'event', id: 1008, name: 'Missouri Overflows',
    text: 'Heavy mountain snowpack and spring rain overwhelm the Missouri’s dams. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'missouri' }, realWorld: 'event:missouri-floods',
  },
  {
    kind: 'event', id: 1009, name: 'Ohio River Flood',
    text: 'Weeks of winter rain raise the Ohio to record heights. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'ohio' }, realWorld: 'event:ohio-flood-1937',
  },
  {
    kind: 'event', id: 1010, name: 'Red River Rising',
    text: 'The north-flowing Red River backs up behind its own ice and spreads across the flat valley. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'redriver' }, realWorld: 'event:red-river-floods',
  },
  {
    kind: 'event', id: 1011, name: 'Spring Freshet',
    text: 'Melting snow and high water from the Great Lakes flood the St. Lawrence valley. All track crossing the river is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'stlawrence' }, realWorld: 'event:spring-freshet',
  },
  {
    kind: 'event', id: 1012, name: 'Lake Ontario High Water',
    text: 'A very wet spring lifts Lake Ontario to record levels and waves eat into the shore. All track crossing the lake is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'ontario' }, realWorld: 'event:spring-freshet',
  },
  {
    kind: 'event', id: 1013, name: 'Ice Jam on the Yukon',
    text: 'At spring break-up, river ice jams and the water behind it floods the banks. All track crossing the Yukon is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'yukon' }, realWorld: 'event:ice-jams',
  },
  {
    kind: 'event', id: 1014, name: 'Columbia Flood',
    text: 'A late, warm spring melts the mountain snow all at once and the Columbia breaks through a dike. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'columbia' }, realWorld: 'event:vanport-flood',
  },

  // ---------------------------------------------------------------- snow, ash (blizzard effect)
  {
    kind: 'event', id: 1015, name: 'Lake-Effect Snow',
    text: 'Arctic air crossing the open Great Lakes dumps metres of snow downwind. Half speed on hills and peaks in the Great Lakes & Midwest; no building in its peaks.',
    effect: { type: 'blizzard', region: 'L' }, realWorld: 'event:lake-effect-snow',
  },
  {
    kind: 'event', id: 1016, name: 'Prairie Blizzard',
    text: 'A sudden blizzard sweeps across the open plains. Half speed on hills and peaks in the Great Plains & Prairies; no building in its peaks.',
    effect: { type: 'blizzard', region: 'P' }, realWorld: 'event:plains-blizzards',
  },
  {
    kind: 'event', id: 1017, name: 'Avalanche Season',
    text: 'Deep snow and avalanches close the mountain passes. Half speed on hills and peaks in the Rockies & Desert Southwest; no building in its peaks.',
    effect: { type: 'blizzard', region: 'R' }, realWorld: 'event:avalanches',
  },
  {
    kind: 'event', id: 1018, name: 'Northern Cold Snap',
    text: 'Temperatures fall below −40 °C and machinery seizes in the cold. Half speed on hills and peaks in Alaska & the North; no building in its peaks.',
    effect: { type: 'blizzard', region: 'A' }, realWorld: 'event:arctic-cold',
  },
  {
    kind: 'event', id: 1019, name: 'Popocatépetl Ash',
    text: 'The volcano near Mexico City blows ash across the highlands. Half speed on hills and peaks in Mexico & Central America; no building in its peaks.',
    effect: { type: 'blizzard', region: 'M' }, realWorld: 'event:popocatepetl',
  },

  // ---------------------------------------------------------------- storms (gale effect)
  {
    kind: 'event', id: 1020, name: 'Gulf Hurricane',
    text: 'A hurricane comes ashore on the Gulf Coast. Half speed within 3 of the South & Gulf Coast shore; its ferries close.',
    effect: { type: 'gale', region: 'S', distance: 3 }, realWorld: 'event:gulf-hurricanes',
  },
  {
    kind: 'event', id: 1021, name: 'Atlantic Hurricane',
    text: 'A hurricane races up the Atlantic seaboard into the Maritimes. Half speed within 2 of the Northeast & Atlantic Canada coast; its ferries close.',
    effect: { type: 'gale', region: 'E', distance: 2 }, realWorld: 'event:atlantic-hurricanes',
  },
  {
    kind: 'event', id: 1022, name: 'Caribbean Hurricane',
    text: 'A hurricane stalls over Central America and torrential rain floods the valleys. Half speed within 2 of the Mexico & Central America coast; its ferries close.',
    effect: { type: 'gale', region: 'M', distance: 2 }, realWorld: 'event:caribbean-hurricanes',
  },
  {
    kind: 'event', id: 1023, name: 'Atmospheric River',
    text: 'A long plume of tropical moisture brings days of rain and wind to the Pacific coast. Half speed within 2 of the Pacific Coast shore; its ferries close.',
    effect: { type: 'gale', region: 'W', distance: 2 }, realWorld: 'event:atmospheric-rivers',
  },
  {
    kind: 'event', id: 1024, name: 'Bering Sea Storm',
    text: 'A powerful autumn storm drives the sea onto Alaska’s western coast. Half speed within 2 of the Alaska & the North coast; its ferries close.',
    effect: { type: 'gale', region: 'A', distance: 2 }, realWorld: 'event:bering-storms',
  },

  // ---------------------------------------------------------------- earthquakes, cold, tornadoes (derailment)
  {
    kind: 'event', id: 1025, name: 'Pacific Coast Earthquake',
    text: 'A strong earthquake shakes the West Coast. Every train within 3 of Los Angeles or Seattle loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['losangeles', 'seattle'], radius: 3 }, realWorld: 'event:pacific-earthquakes',
  },
  {
    kind: 'event', id: 1026, name: 'Mexico City Earthquake',
    text: 'A powerful quake strikes central Mexico and the old lakebed under the capital shakes hard. Every train within 3 of Mexico City loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['mexicocity'], radius: 3 }, realWorld: 'event:mexico-earthquakes',
  },
  {
    kind: 'event', id: 1027, name: 'Polar Vortex',
    text: 'Arctic air plunges south; rails crack and switches freeze. Every train within 3 of Chicago or Montreal loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['chicago', 'montreal'], radius: 3 }, realWorld: 'event:polar-vortex',
  },
  {
    kind: 'event', id: 1028, name: 'Tornado Outbreak',
    text: 'A swarm of tornadoes tears across the South. Every train within 3 of Dallas–Fort Worth or Atlanta loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['dallas', 'atlanta'], radius: 3 }, realWorld: 'event:tornadoes',
  },
  {
    kind: 'event', id: 1029, name: 'Northeast Corridor Derailments',
    text: 'Worn track gives way on two of the busiest lines on the continent. Every train within 3 of New York loses its next turn and one load.',
    effect: { type: 'derailment', capitalIds: ['newyork'], radius: 3 },
  },

  // ---------------------------------------------------------------- tax
  {
    kind: 'event', id: 1030, name: 'Tariff Dispute',
    text: 'Governments slap duties on each other’s goods. Every player pays the windfall tax for their cash band.',
    effect: { type: 'tax' }, realWorld: 'event:tariffs',
  },
];
