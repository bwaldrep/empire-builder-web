# Content guide

The game ships several *content packs* (map + goods + contracts + events + rules).
They are listed in `src/content/registry.ts`:

| Id | Name | Folder | Notes |
|---|---|---|---|
| `south-america` | South America | `src/content/south-america/` | **default**; real geography, educational atlas data |
| `meridia` | Meridia | `src/content/` (top level) | invented continent |

`GameState.contentId` stores the pack id (`content.map.id`); the UI resolves it with
`getContent(id)` and the New Game screen offers a map picker (the last choice is
remembered in settings). `content.test.ts` validates **every** registered pack; a new pack
only needs to be added to `contentPacks`.

Both packs share `config.ts` (rules) and the payout formula in `gen/contracts.ts`.
Terrain characters: `.` plain, `h` hills, `P` peaks, `j` jungle (build cost 3,
movement unaffected), space = sea.

# South America

Real geography, real city names and real regional products are facts. The lattice
layout, which cities are on the board, the goods list, payouts and event cards are
designed for this project. They are not copied from any published game.

## Files (`src/content/south-america/`)

| File | What | How it is made |
|---|---|---|
| `gen/design.ts` | lat/lon design data: coastline, islands, ranges, passes, jungle, rivers, lakes, country borders, cities, ferries, region seeds, feature labels | hand-written |
| `gen/build.ts` | rasteriser: design → terrain grid, water crossings, ferries, countries, regions | code |
| `gen/generate.ts` | writes `map.ts` and `contracts.ts`; `--preview` prints the ASCII grids and stats | `node src/content/south-america/gen/generate.ts` |
| `map.ts` | `MapDef` (incl. `countries`, `countryGrid`, `features`, `CityDef.country`) | **generated** |
| `contracts.ts` | 120 contract cards, ids 1–120 (seed `0x73616d65`) | **generated** (shared `gen/contracts.ts` formula) |
| `goods.ts` | 26 goods | hand-written |
| `events.ts` | 27 event cards, ids 1001–1027, each tied to a real phenomenon (`realWorld`) | hand-written |
| `atlas.ts` | 139 atlas entries (countries, cities, goods, waters, features, event phenomena) | hand-written |
| `index.ts` | `export const southAmerica: GameContent` | |
| `smoke.test.ts` | random legal actions on this map (3 seeds) | test |

The generator refuses to write if an invariant breaks (city in the sea or wrong
country, capital cluster touching water, cities too close, ferry port not coastal,
river crossing nothing, a good with no supplier). Cities are placed at their real
position projected onto the lattice, then nudged to the nearest valid milepost;
moves over 1.5 units are printed as notes (currently only Mendoza, 1.8).

Accuracy notes and every number used in the atlas are listed in `docs/FACTS.md`.

## Projection and lattice

44 columns × 56 rows, odd rows offset half a step right. Equirectangular:
`x = 4 + (lon + 81.4) × 0.75`, `y = 0.9 + (12.6 − lat) × 0.792` (≈ 1.33° of
longitude per column and 1.26° of latitude per row). The coastline polygon is
warped with low-amplitude deterministic noise so it reads as chalk. Some deliberate
simplifications are needed for the coarse grid: the Pacific coast of Peru and northern
Chile sits about 0.9° west of reality (keeps Lima and the coastal cities west of the
Andes), Chiloé is enlarged and moved about 2.5° west, Tierra del Fuego is enlarged, and
the Amazon and Plata estuaries are widened so their ferries make sense. 934 land mileposts.

## Geography

- **Andes** — a peak spine down the whole west side. Eight passes lower the crest
  to hills: Quito basin, La Línea (Colombia), Ticlio (Lima–central Peru),
  Cusco valley, Chungará (Arica–La Paz), Socompa (Antofagasta–Salta), Cristo
  Redentor/Uspallata (Santiago–Mendoza) and Cardenal Samoré (Osorno–Bariloche).
  The Bolivian **Altiplano** between the eastern and western cordilleras is hills.
  In Colombia the Andes split into the Occidental (hills), Central and Oriental
  (peaks) cordilleras, with the Mérida Andes running into Venezuela.
- **Highlands (hills)** — Guiana Highlands with the Roraima tepuis (peaks), Venezuelan
  Coastal Range, Serra do Mar, Espinhaço, Borborema, Minas and Goiás plateaux,
  Serra Geral, Sierras de Córdoba, Patagonian meseta, Fuegian Andes.
- **Jungle** (`j`, cost 3) — the Amazon basin and the Guianas, and the Chocó on
  Colombia's Pacific coast.
- **Rivers** (+2 to cross) — Amazon, Madeira, Orinoco, Magdalena, Paraná,
  Paraguay, São Francisco. **Lakes** (+3) — Titicaca, Maracaibo.
- **Islands** — Tierra del Fuego (Ushuaia) and Chiloé (Ancud), ferry only.

### Ferries
| Id | Name | Cost | Links |
|---|---|---|---|
| `plata` | Río de la Plata Ferry | 8 | Buenos Aires cluster ↔ Montevideo |
| `amazonas` | Amazon Mouth Ferry | 8 | Macapá ↔ Belém |
| `chacao` | Chacao Channel Ferry | 6 | Puerto Montt ↔ Ancud (Chiloé) |
| `magallanes` | Strait of Magellan Ferry | 6 | Punta Arenas ↔ Tierra del Fuego |

### Countries
`countryGrid` assigns every land milepost to one of the 12 sovereign states or to
French Guiana (an overseas region of France): Argentina `A`, Bolivia `B`, Brazil `R`,
Chile `C`, Colombia `O`, Ecuador `E`, Guyana `G`, Paraguay `Y`, Peru `P`, Suriname `S`,
Uruguay `U`, Venezuela `V`, French Guiana `F`. Borders follow the lines administered
in practice; the Essequibo dispute is mentioned neutrally in Guyana's atlas entry only.
The engine ignores countries; the renderer draws dashed borders and labels.

### Regions (event targets)
`C` Caribbean & Llanos · `N` Northern Andes · `S` Southern Andes & Atacama ·
`M` Amazonia · `B` Brazilian Highlands & Coast · `P` Pampas & Río de la Plata ·
`G` Patagonia. Built as nearest-seed regions, with an Andes corridor along the crest
split at about 14.5°S into N and S.

### Capitals (major cities)
Caracas, Bogotá, Lima, Santiago, Buenos Aires, São Paulo, Rio de Janeiro, Recife.
Seven are national capitals or among the largest metropolitan areas, spread around the rim. The eighth is
**Recife**: it anchors the north-east bulge of Brazil, far from everything else, so a
player linking 7 of 8 has a real choice between skipping Recife (north-east), Lima
(behind the Andes) or Caracas (far north). Manaus was the alternative, but deep in the
jungle it would be skipped by everyone, so it is a town.

Towns (13): Medellín, Maracaibo, Quito, La Paz, Manaus, Belém, Salvador, Belo Horizonte,
Porto Alegre, Montevideo, Asunción, Córdoba, Mendoza. Villages: 29.

## Goods (26)
Supply 3: flowers, cashews, silver, lithium, nitrates, emeralds. Supply 4: coffee,
cocoa, sugar, bananas, soy, wheat, beef, wool, wine, yerba mate, quinoa, salmon,
fishmeal, timber, rubber, oil, copper, iron ore, bauxite, tin. Each is supplied by
cities that really produce or ship it (e.g. copper from Santiago, Antofagasta and
Arequipa; lithium from Antofagasta and Salta).

## Contracts
120 cards generated by the shared formula (payout bands 8–20 / 18–35 / 30–60,
min 8, median 24, max 60).

## Events (27)
Strikes (coastal, inland, all, Chilean mining, Paraná low water, Caribbean oil),
9 floods (one per river/lake), 3 blizzards (Andean snow in N/S, volcanic ash in
Patagonia), 5 gales (El Niño, Patagonian wind, Sudestada, Caribbean storms,
Catarina-type cyclone), 4 derailments (capital pairs) and 1 export tax. All but
one (a generic derailment) carry a `realWorld` atlas id.

## Map preview
`@` capital centre, `T` town, `v` village, `F` ferry port, `.` plain, `h` hills,
`P` peaks, `j` jungle, `~` sea. Regenerate with `--preview`.

```
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ T h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ v P P h P h . . h h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ h h h P P h . @ . h v . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ T P h P P h h . . . . h h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ P . . P h . . . h h h P P v . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ h . @ . h . . . h h h P P h j j v j . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ h . . h . . . h h h h P h j j j j j j ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ P P h h j j j j . . . . h j j j j j j j ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ h P P h j j j j j j j j j j j j j j j j j v ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ h T P h j j j j j j j j j j j j j j j j j ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ v h P h j j j j j j j j j j j j j j j j j j j j T . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ P P h j j j j j j j j j j j j T j j j v j j j j j j . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ h P P h j j v j j j j j j j j j j j j j j j j j j j j . . . . . v ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ h P P h j j j j j j j j j j j j j j j j j j j j v j . . . . . . . h ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ v P P h j j j j j j j j j j j j j j j j j j j j j . . . . . . . . . ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ P P P h j j j j j j j j j j j j j j j j j j j . . . . . . . . . @ . ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ P P P h h j j j j j j v j j j j j j j j j j . . . . . . . . . . . ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ h . . h h j j j j j j j j j j j j j j j . . . . . . . h h . . . ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ . @ . P h h h j j j j j j j j j . . . . . . . . . . . h h . ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ . . P h h h h h j j j . . . . . . . . . . . . . . . h h T ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ h P P v P P h h j . . . . . . . . . . . . h h . . h h . ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ h P P P P P P h . . . . . . v . . . . . h v . . h h . . ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h P P h . . . . . . . . . . . . h . . h h . . ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v h T P P h . . . . . . . . . . . . . . . T h . ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P P v . . . . . . . . . . . . . h h h h h ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v P P P P h . . . . . . . . . . . . . h . . h ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h P h P h h . . . . . . . . . . . @ . . @ . ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P P P h . . . . . . . . . . . . . h . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v h h P P h . . . . . . . . . . . h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h P P v . . . . . T . . . . . v ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P P h h . . . . . . . . . . h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P P h . . . . . . . . . h h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P P P h . . . . . . . . . . . h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h . h . . . . . . . . . T ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h . . h T h T . . v . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . @ . h . h . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h . . h . . . . . . . ~ T . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h h . . . . . @ F ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h h . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h . . . . v . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h P h v . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ h v h h h . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ . ~ ~ h P h . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ . v ~ ~ P h . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ . ~ h P h h . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h h v ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ h P P h h h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ P P h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ h P P v . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ F P P v . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
```

# Meridia

All content in `src/content/` is original to Chalkline Rails: the continent,
its cities, goods, payouts and events are invented for this project.

## Files

| File | What | How it is made |
|---|---|---|
| `config.ts` | `RulesConfig` (every number in RULES.md, incl. windfall-tax bands) | hand-written |
| `goods.ts` | 24 goods (`GoodDef`) | hand-written |
| `map.ts` | `MapDef` for Meridia | **generated** from `gen/meridia.ts` |
| `contracts.ts` | 120 contract cards, ids 1–120 | **generated** by `gen/contracts.ts` (seeded) |
| `events.ts` | 22 event cards, ids 1001–1022 | hand-written |
| `index.ts` | `export const meridia: GameContent` | |
| `content.test.ts` | validation (geometry, ids, reachability, references) | `node --test src/content/content.test.ts` |
| `gen/*.ts` | generators (`lattice`, `meridia`, `contracts`, `generate`) | plain TS, run directly by Node 22 (type stripping) |

Regenerate the generated files with `node src/content/gen/generate.ts`
(add `--preview` for the ASCII map and contract statistics). The generator
refuses to write if a design invariant breaks (city in the sea, capital cluster
touching water, cities too close, ferry port in the sea, river crossing nothing).

## Geography

The lattice is 44 columns × 52 rows; odd rows are offset half a step right.
The design lives in `gen/meridia.ts` as shape primitives: a coastline polygon
(warped with smooth noise), island polygons, a range polyline with pass circles,
peak massifs and hill ellipses. Rivers and lakes are polylines; a lattice edge
is listed as a crossing when the segment between its two land mileposts properly
intersects the polyline.

- **The Thornspine** — a peak range running diagonally NW→SE across the whole
  continent and splitting the capitals four and four. Three passes lower the
  crest to hills: *Kestrel Gap* (village Gapstone), the *Saddle of Orrow*
  (town Orrow) and *Lowmere Pass* (village Lowmere). Otherwise go round the
  ends: the west coast near Dunmarrow, or the south past Brannoch.
- **Hill country** — Bramble Downs (south), Corran Heights with the Hob Crag
  peaks (peninsula), the Wold of Aster (north-west), Quill Ridge (north-east)
  and the Ember Fells massif (east).
- **Coast** — the Bay of Lanterns cuts deep into the north coast; Gullwater
  Sound bites into the east coast; Hollow Bay separates the Corran Peninsula
  from the southern shore.
- **Islands (ferry only)** — the Isle of Vey (north-east: Port Vey, Veyholt) and
  Sallow Isle (south: Sallowport, Ilsa).
- **Rivers** — Sable (west, to the Sablemarch coast), Ambrel (north, into the
  Bay of Lanterns), Tessaly (east, to the open sea), Wend (south, past Hollin Down to the coast west of Calvessa).
  Each has a flood event.
- **Lakes** — Mirrow Water (north-east plains) and Lake Ondine (west).

### Ferries
| Id | Name | Cost | Links |
|---|---|---|---|
| `lanternbay` | Lantern Bay Ferry | 8 | Pellory ↔ east shore of the bay (saves ~14 mileposts) |
| `veypacket` | Vey Packet | 8 | near Quillonne ↔ Port Vey |
| `gullwater` | Gullwater Crossing | 6 | mouth of Gullwater Sound (short-cut) |
| `sallowsound` | Sallow Sound Ferry | 6 | south coast near Brannoch ↔ Sallowport |
| `longsallow` | Long Sallow Run | 14 | Tregallan (peninsula tip) ↔ west Sallow Isle |

### Regions (event targets)
`N` Lanterncoast · `E` Ambermarch (incl. Isle of Vey) · `H` Thornspine
Highlands · `W` Sablemarch · `C` Corran Peninsula · `S` Sunmere (incl. Sallow Isle).

### Capitals
Aurellis (N), Quillonne (N/E), Velmora (E), Dunmarrow (W), Tolvane (W, centre),
Corrastel (C), Brannoch (S), Saffrenne (S/E). Aurellis, Quillonne, Velmora and
Saffrenne lie north/east of the Thornspine; the other four south/west of it.
Cheapest build cost between neighbouring capitals ranges from 11
(Quillonne–Velmora) to ~20–25 across the range, so linking 7 of 8 forces a
choice of which passes to buy and which capital to leave out.

Plus 12 towns and 22 villages; every non-capital supplies 1–2 goods, capitals
supply 0–1 (Aurellis glass, Velmora/Tolvane machinery, Brannoch lamp oil,
Saffrenne saffron).

## Goods
24 goods, supply 4 (luxuries — indigo, saffron, gems, truffles, pearls — 3),
each supplied by 1–4 cities.

## Contracts
`gen/contracts.ts` computes, for every (city, good) pair where the city does not
supply the good, the nearest supplier by
`raw = 1 + 0.85·hops + 0.2·buildCost + scarcity`, where *hops* is the lattice
distance (a ferry counts as 6), *buildCost* the cheapest build route using the
RULES.md costs, and *scarcity* = +3 for supply-3 goods, +4 for a single
supplier, +1.5 for two. Demands closer than 6 mileposts are dropped; payouts
are clamped to ƒ8–60M. Each card has one short (8–20), one medium (18–35) and
one long (30–60) demand, with three different goods, cities and regions;
selection is weighted towards capitals and against over-used goods/cities.
Current deck: payouts 8–57, median ~25.

## Events
5 strikes (coastal, inland, all, Lanterncoast, Sunmere), 5 floods (one per
river plus Mirrow Water), 4 blizzards (Thornspine ×2, Corran, Ambermarch), 4 gales (N, E, W, S),
3 derailments (capital groups, radius 3), 1 windfall tax (bands in `rules.taxBands`: ƒ0/10/15/20/25M at cash ≥ 0/50/100/150/200).
"Coastal" means a land milepost adjacent to sea or the map edge; a gale closes only
ferries with a port inside its zone; derailment radius counts from any milepost of
the named capitals' clusters.

## Map preview
`@` capital centre, `T` town, `v` village, `F` ferry port, `.` plain,
`h` hills, `P` peaks, `~` sea.

```
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . h h v . ~
~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . v . . . . . ~ ~ ~ ~ ~ ~ ~ . . . . . . . ~ ~ ~ ~ ~ ~ h h h . ~
 ~ ~ ~ ~ . . . . . . . . . . . . . . T ~ ~ ~ ~ ~ ~ ~ F . . . . . . F ~ ~ ~ ~ . T . . . ~
~ ~ ~ ~ . . . . . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ . . . . @ . . . ~ ~ ~ ~ ~ . . . ~
 ~ ~ ~ . . h h h . . . . @ . . . . . ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ . . h h h h h . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ . h h h v h h . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ . T . . h . . . . . . ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ . h h h h h h . . . . . . . . . . ~ ~ ~ ~ ~ ~ . . h h h h . . . . . ~ ~ ~ ~ ~ ~
 ~ ~ ~ . . h h P h h h . . . . . . . . v . ~ ~ ~ ~ ~ . . . h h v h . . . . . ~ ~ ~ ~ ~ ~
~ ~ ~ . . h h P P P h h h . . . . . . . . . . . . ~ . . . . . h h . . . . . . ~ ~ ~ ~ ~
 ~ . . . . h P P P P P h h h . . . . . . . . . . . . . . . . . . . . . . . . . ~ ~ ~ ~ ~
~ ~ . . . h h P P P P P P h h h . . . . . . . . . . . . . . . . . . . . @ . . ~ ~ ~ ~ ~
 ~ . . . . . h h P P P P P P h h . . . . . . . . . . . . . . . . . . . . . . . ~ ~ ~ ~ ~
~ ~ . . . . . . h h P P P h h P h h . . . . . . . . . . . . . . . . . . . . . ~ ~ ~ ~ ~
 ~ ~ . . . . . . h h h P h v h P h h . . . . . . . . . . . T . . . v . . . . . ~ ~ ~ ~ ~
~ ~ ~ . . . . @ . . h h h h h h P P h h . . . . . . . . . . . . . . . . . . . F ~ ~ ~ ~
 ~ ~ ~ . . . . . . . . h h h P P P P h h h . . . . . . . . . . . . . . . . . ~ ~ ~ ~ ~ ~
~ ~ ~ ~ . . . . . . . . . h h P P P P P h h h . v . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ . . . . . . . v . h h h P P P P h h h . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ . . . . . . . . . . . h h P P P P P h h . . . . . . . T . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ . T . . . . . . . . . . . . h h P P h h h h h . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ . . . . . . . . . . . . . . . h h P P T h h h h . . . . . . . . . . . . F ~ ~ ~ ~ ~
 ~ ~ . . . . . . . . . . . . . . . . h h h h h P P h h . . . . . . . . . . . . ~ ~ ~ ~ ~
~ ~ . . . . . . . . . . T . . . . . . h h h P P P P h h . . . . . . . . . . . . ~ ~ ~ ~
 ~ . . . . . . . . . . . . . . . . . . . h h P P P P h h h . . . . v . . . . . . ~ ~ ~ ~
~ ~ . . . v . . . . . . . . . . . . . . . . h P P P P P h h . . . . . . . . . . . ~ ~ ~
 ~ . . . . . . . . . . . . . . . . @ . . . . h h P P P P h h . . . . . . . . . . . ~ ~ ~
~ ~ ~ . . . . . . . . . . . . . . . . . . . . h h P P P P h h . . . . . . . . v . . ~ ~
 ~ ~ ~ . . . . . . . . . . . . . . . . . . . . h h P P P P h h . . . h h h h . . . ~ ~ ~
~ ~ ~ ~ . . . . . . . . . . . . . . . . . . . . . h h P h h h h . . h h P P h . . . ~ ~
 ~ ~ ~ ~ . . . . . . . . . v . . . . . v . . . . . h h h v h h h . h h P P P h . . ~ ~ ~
~ ~ ~ ~ ~ . @ . . . . . . . . . . . . . . . . . . . h h h h P h h h h P P P h h . ~ ~ ~
 ~ ~ ~ ~ ~ . . . . . . . . . . . . . h h h h . . . . h h P P P h h . h P P h h ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ h . . . . . . . . . . . h h h h h h v . . h h P P P h h h h h v h ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ h h . . . . . . . . . h h h h h h h h . . . h P P P P h . . . h h . ~ ~ ~ ~ ~
~ ~ ~ ~ ~ h h h . v . . . . . . . h h h h v h h h . . . h P P P h h . . . . . ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ h h h . . . . . . . . h h h h h h h h h . . . h P P P h . @ . . . ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ h h h . . . . . . . . . h h h h h h h h . . . h h P P h h . . . . ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ h h h h . . . ~ ~ ~ ~ . . . h h h h h h . . . . . h h h h . . . . ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ h P h h . . ~ ~ ~ ~ ~ ~ . . h . h h . . . . . . . . T h h . . . . . ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ P P h T . ~ ~ ~ ~ ~ ~ ~ . . . . . . . . . @ . . . . . . . . . . . . ~ ~ ~ ~ ~ ~
~ ~ ~ ~ h P h h . . ~ ~ ~ ~ ~ ~ ~ . . . . . . . . . . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~
 ~ ~ . . h h h . . ~ ~ ~ ~ ~ ~ ~ ~ . . T . . . . . . . . . . . v . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . . . ~ ~ ~ ~ ~ . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . F . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ . v . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . T F . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ F . . . . . . v . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
```
