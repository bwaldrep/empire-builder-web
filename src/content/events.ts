import type { EventCard } from '../engine/types.ts';

/**
 * Event cards (ids 1001+, never colliding with contract ids 1–999).
 * Every event lasts until the drawing player's next turn begins (RULES.md §10).
 */
export const events: EventCard[] = [
  // ---------------------------------------------------------------- strikes
  {
    kind: 'event', id: 1001, name: "Stevedores' Walkout",
    text: 'Dockhands down tools along every shore. No pickups or deliveries in coastal cities.',
    effect: { type: 'strike', scope: 'coastal' },
  },
  {
    kind: 'event', id: 1002, name: 'Carters’ Holiday',
    text: 'The inland wagon guilds declare a feast week. No pickups or deliveries in inland cities.',
    effect: { type: 'strike', scope: 'inland' },
  },
  {
    kind: 'event', id: 1003, name: 'The Great Stoppage',
    text: 'Every rail union in Meridia stops work at once. No pickups or deliveries anywhere.',
    effect: { type: 'strike', scope: 'all' },
  },
  {
    kind: 'event', id: 1004, name: 'Lamplighters’ Lockout',
    text: 'Warehouses along the Lanterncoast are shuttered. No pickups or deliveries in the Lanterncoast.',
    effect: { type: 'strike', scope: { region: 'N' } },
  },
  {
    kind: 'event', id: 1005, name: 'Harvest Sit-Down',
    text: 'Sunmere’s field hands refuse to load a single crate. No pickups or deliveries in Sunmere.',
    effect: { type: 'strike', scope: { region: 'S' } },
  },

  // ---------------------------------------------------------------- floods
  {
    kind: 'event', id: 1006, name: 'The Sable Breaks Its Banks',
    text: 'Spring melt swells the River Sable. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'sable' },
  },
  {
    kind: 'event', id: 1007, name: 'Ambrel in Spate',
    text: 'The River Ambrel roars down to Lantern Bay. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'ambrel' },
  },
  {
    kind: 'event', id: 1008, name: 'Tessaly Torrent',
    text: 'Storms over the Thornspine send the Tessaly surging east. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'tessaly' },
  },
  {
    kind: 'event', id: 1009, name: 'Wend Water Rising',
    text: 'The slow River Wend floods the southern meadows. All track crossing it is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'wend' },
  },
  {
    kind: 'event', id: 1022, name: 'Mirrow Water Overflows',
    text: 'Days of rain lift Mirrow Water over its shores. All track crossing the lake is washed away; no building over it.',
    effect: { type: 'flood', waterId: 'mirrow' },
  },

  // ---------------------------------------------------------------- blizzards
  {
    kind: 'event', id: 1010, name: 'Whiteout on the Thornspine',
    text: 'Snow buries the high passes. In the Thornspine Highlands trains in hills or peaks move at half speed; no building in peaks.',
    effect: { type: 'blizzard', region: 'H' },
  },
  {
    kind: 'event', id: 1011, name: 'The Long Frost',
    text: 'A bitter frost grips the Thornspine. In the Highlands trains in hills or peaks move at half speed; no building in peaks.',
    effect: { type: 'blizzard', region: 'H' },
  },
  {
    kind: 'event', id: 1012, name: 'Squall over Corran Heights',
    text: 'Sleet lashes the Corran Peninsula. Trains there in hills or peaks move at half speed; no building in peaks.',
    effect: { type: 'blizzard', region: 'C' },
  },
  {
    kind: 'event', id: 1013, name: 'Ember Fells Snowcap',
    text: 'Early snow on the Ember Fells. In Ambermarch trains in hills or peaks move at half speed; no building in peaks.',
    effect: { type: 'blizzard', region: 'E' },
  },

  // ---------------------------------------------------------------- gales
  {
    kind: 'event', id: 1014, name: 'Lantern Bay Gale',
    text: 'A northerly howls across the bay. Half speed within 2 mileposts of the Lanterncoast shore; ferries closed.',
    effect: { type: 'gale', region: 'N', distance: 2 },
  },
  {
    kind: 'event', id: 1015, name: 'Gullwater Tempest',
    text: 'Storm surge in Gullwater Sound. Half speed within 3 mileposts of the Ambermarch coast; ferries closed.',
    effect: { type: 'gale', region: 'E', distance: 3 },
  },
  {
    kind: 'event', id: 1016, name: 'Westerly Blow',
    text: 'Ocean winds batter the Sablemarch shore. Half speed within 2 mileposts of the Sablemarch coast; ferries closed.',
    effect: { type: 'gale', region: 'W', distance: 2 },
  },
  {
    kind: 'event', id: 1017, name: 'Sunmere Sirocco',
    text: 'A hot, sand-laden wind sweeps the south coast. Half speed within 3 mileposts of the Sunmere shore; ferries closed.',
    effect: { type: 'gale', region: 'S', distance: 3 },
  },

  // ---------------------------------------------------------------- derailments
  {
    kind: 'event', id: 1018, name: 'Points Failure at Aurellis',
    text: 'Faulty switches near Aurellis and Quillonne. Trains within 3 mileposts lose one load and their next turn.',
    effect: { type: 'derailment', capitalIds: ['aurellis', 'quillonne'], radius: 3 },
  },
  {
    kind: 'event', id: 1019, name: 'Southern Junction Pile-Up',
    text: 'Signals go dark at Brannoch, Saffrenne and Tolvane. Trains within 3 mileposts lose one load and their next turn.',
    effect: { type: 'derailment', capitalIds: ['brannoch', 'saffrenne', 'tolvane'], radius: 3 },
  },
  {
    kind: 'event', id: 1020, name: 'Runaway Wagons',
    text: 'Loose wagons roll through the yards of Dunmarrow, Corrastel and Velmora. Trains within 3 mileposts lose one load and their next turn.',
    effect: { type: 'derailment', capitalIds: ['dunmarrow', 'corrastel', 'velmora'], radius: 3 },
  },

  // ---------------------------------------------------------------- tax
  {
    kind: 'event', id: 1021, name: 'Crown Rail Levy',
    text: 'The Council of Meridia levies a windfall tax. Every player pays according to their cash band.',
    effect: { type: 'tax' },
  },
];
