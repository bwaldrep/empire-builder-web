# Content guide

The game ships several *content packs* (map + goods + contracts + events + rules).
They are listed in `src/content/registry.ts`:

| Id | Name | Folder | Notes |
|---|---|---|---|
| `south-america` | South America | `src/content/south-america/` | **default**; real geography, educational atlas data |
| `north-america` | North America | `src/content/north-america/` | real geography (Alaska to Panama), educational atlas data |
| `meridia` | Meridia | `src/content/` (top level) | invented continent |

`GameState.contentId` stores the pack id (`content.map.id`); the UI resolves it with
`getContent(id)` and the New Game screen offers a map picker (the last choice is
remembered in settings). `content.test.ts` validates **every** registered pack; a new pack
only needs to be added to `contentPacks`.

All packs share `config.ts` (rules) and the payout formula in `gen/contracts.ts`.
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

# North America

Same principle as South America: real geography, real city names and real regional
products are facts; the lattice, which cities are on the board, the goods list, payouts
and event cards are designed for this project. Nothing is taken from any published
North America rail game: the city selection follows the criteria below (population and
economic weight plus spatial spread), goods come from real regional economies, payouts
come from the shared formula, and events from real phenomena.

## Files (`src/content/north-america/`)

| File | What | How it is made |
|---|---|---|
| `gen/design.ts` | lon/lat design data: projection, coastline, islands, lake holes, ranges, hills, passes, jungle, rivers and lakes, country borders, cities, ferries, region seeds, feature labels | hand-written |
| `gen/build.ts` | rasteriser (adapted from South America): design → terrain grid, water crossings, ferries, countries, regions | code |
| `gen/generate.ts` | writes `map.ts` and `contracts.ts`; `--preview` prints the ASCII grids and stats | `node src/content/north-america/gen/generate.ts` |
| `map.ts` | `MapDef` with countries, `countryGrid`, features | **generated** |
| `contracts.ts` | 120 contract cards, ids 1–120 (seed `0x6e616d65`) | **generated** (shared `gen/contracts.ts` formula) |
| `goods.ts` | 27 goods | hand-written |
| `events.ts` | 30 event cards, ids 1001–1030; 29 carry a `realWorld` atlas id | hand-written |
| `atlas.ts` | 174 atlas entries (10 countries, 72 cities, 27 goods, 15 rivers and lakes, 23 features, 27 event phenomena) | hand-written |
| `index.ts` | `export const northAmerica: GameContent` | |
| `smoke.test.ts` | random legal actions on this map (3 seeds) | test |

Generator invariants are the same as South America. Current snap notes: Chicago 1.7 and
Victoria 1.9 units from their projected positions. Facts and lower-confidence claims are in
`docs/FACTS.md` (North America pack).

## Projection and lattice

58 columns × 73 rows, odd rows offset half a step. **Albers equal-area conic** with standard
parallels 20°N and 60°N, origin 40°N 100°W (keeps Alaska, Canada and Central America at
true relative size, and the 49th parallel curves as it does on a classroom map). One
column is ≈128 km, one row ≈111 km. The coastline is warped with low-amplitude noise like
the South America board. Simplifications: Vancouver Island moved ~1° west (with the BC
coast behind it) so the island and its ferry survive at this resolution; James Bay, the
Florida peninsula and the Central American isthmus slightly widened. 1,395 land mileposts.
Covers Canada (mainland, Vancouver Island, Newfoundland; not the Arctic archipelago), the
United States including Alaska (no Hawaii), Mexico and Central America to Panama.

## Geography

- **Rockies** — a peak spine from northern BC to New Mexico, interrupted by the Wyoming
  Basin (hills only, the Union Pacific route). **Passes** that lower the crest to hills:
  Yellowhead, Kicking Horse, Rogers (Selkirks), Crowsnest, Marias, Stevens (Cascades),
  Columbia Gorge, Donner (Sierra Nevada), Tehachapi, Cajon, Raton, plus Atigun (Brooks
  Range), White Pass (Coast Mtns), Broad Pass (Alaska Range), Cumbres de Maltrata (Mexico)
  and the Tennessee valley gap in the Appalachians.
- Other peaks: Coast Mountains, St Elias/Wrangell, Alaska Range, Brooks, Mackenzie Mtns,
  Columbia Mtns, Wasatch/Uinta, Cascades, Sierra Nevada, Transverse Ranges, Sierra Madre
  Occidental. **Hills**: Pacific Coast Ranges, Sierra Madre Oriental and del Sur, the
  Volcanic Belt (with peak massifs), the Central American highlands, Appalachians, rugged
  parts of the Canadian Shield (Laurentians, Labrador, north shore of Superior), Ozarks,
  Black Hills, Adirondacks, Basin and Range, Colorado Plateau, Mexican Plateau, Baja sierras.
- **Jungle** — Yucatán/Petén, the Caribbean lowlands of Central America, the Darién.
- **Rivers** (+2): Mississippi, Missouri, Ohio, Red River of the North, St. Lawrence,
  Columbia, Colorado, Rio Grande/Río Bravo, Mackenzie, Yukon. **Lakes** (+3): Erie,
  Ontario, Winnipeg, Great Salt Lake, Nicaragua. Lakes **Superior, Michigan, Huron, Great
  Slave and Great Bear** are holes in the land: track goes around them, as real railways do.
- **Islands** — Vancouver Island (Victoria) and Newfoundland (Corner Brook, St. John’s), ferry only.

### Ferries
| Id | Name | Cost | Links |
|---|---|---|---|
| `tsawwassen` | Strait of Georgia | 6 | Vancouver ↔ Victoria |
| `insidepassage` | Inside Passage | 12 | northern Vancouver Island (Port Hardy) ↔ Prince Rupert |
| `alaskamarine` | Alaska Marine Highway | 12 | Prince Rupert ↔ Haines |
| `cabotstrait` | Cabot Strait | 8 | North Sydney (Cape Breton) ↔ Port aux Basques (Newfoundland) |
| `gulfofmaine` | Gulf of Maine | 8 | Bar Harbor ↔ Yarmouth |
| `bajasur` | Gulf of California (south) | 10 | La Paz ↔ Mazatlán |
| `topolobampo` | Gulf of California (north) | 8 | La Paz ↔ Topolobampo |

All are real ferry routes (current or recent).

### Countries
Canada `C`, United States `U` (incl. Alaska), Mexico `M`, Guatemala `G`, Belize `B`,
El Salvador `S`, Honduras `H`, Nicaragua `N`, Costa Rica `R`, Panama `P`. Borders follow
the lines administered in practice; the Guatemala–Belize claim is mentioned neutrally in
Guatemala's atlas entry only.

### Regions (event targets)
`A` Alaska & the North · `W` Pacific Coast · `R` Rockies & Desert Southwest ·
`P` Great Plains & Prairies · `L` Great Lakes & Midwest · `E` Northeast & Atlantic Canada ·
`S` South & Gulf Coast · `M` Mexico & Central America. Nearest-seed regions.

### Capitals (major cities) — selection criteria
1. Each is one of the continent's largest metropolitan areas **and** a historic rail or
   port hub. 2. Together they must be spread so no corner of the playable core is empty and
   no two are within easy reach of each other. 3. Each country-sized block gets at least one.

| Capital | Why |
|---|---|
| Mexico City | largest metro in North America; anchors the south |
| Los Angeles | second-largest US metro; south-west corner, ports |
| Seattle | north-west corner (Pacific Northwest + gateway to BC/Alaska); San Francisco and Vancouver are towns nearby |
| Chicago | the continent's rail crossroads |
| Montreal | Canada's #2 metro, CN headquarters, historic CPR hub. **Toronto** (#1) was tried first but its 7-milepost cluster cannot fit between Lakes Huron, Erie and Ontario at this resolution, and Montreal gives better spread from Chicago and New York |
| New York | largest US metro; Atlantic corner |
| Dallas–Fort Worth | largest metro of Texas, BNSF HQ; covers the southern plains |
| Atlanta | south-east hub (founded as a railway terminus); Houston/Miami are towns |

Linking 7 of 8 gives a real choice: skip Mexico City (far south over the mountains),
Seattle or Los Angeles (across the Rockies).

**Towns (16)** — the next tier of large metros, chosen for spread: Vancouver, Calgary,
Toronto, San Francisco, Denver, Phoenix, Minneapolis, Detroit, Washington, Houston,
New Orleans, Miami, Monterrey, Guadalajara, Guatemala City, Panama City.

**Villages (48)** — chosen because they supply a real good (mines, ports, farm centres)
or fill an otherwise empty area: Alaska (Anchorage, Fairbanks, Prudhoe Bay) because the
north needs destinations for salmon, oil and gold; Yukon/NWT (Dawson City, Yellowknife);
Central America (Belize City, San Pedro Sula, Managua, San José, Tapachula) for coffee and
bananas; plus provincial/state centres such as Regina, Winnipeg, Halifax, St. John’s,
Salt Lake City, Omaha, Memphis, Pittsburgh, Mérida.

## Goods (27)
Supply 3: avocados, maple syrup, tequila, lobster, potash, nickel, silver, gold, aircraft parts.
Supply 4: wheat, corn, soybeans, cattle, cotton, oranges, apples, coffee, bananas, wine,
salmon, lumber, crude oil, coal, iron ore, steel, copper, automobiles. Each is supplied by
1–4 cities that really produce or ship it (e.g. potash from Saskatoon and Regina; nickel
from Thompson and Sudbury; tequila and avocados from Guadalajara; silver from Zacatecas).
Capitals supply at most one good (Seattle and Montreal aircraft parts, Chicago steel,
Dallas–Fort Worth cattle).

## Contracts
120 cards from the shared formula (bands 8–20 / 18–35 / 30–60; min 8, median 26, max 60).
Every region and good is demanded.

## Events (30)
Strikes (coastal port strike, continent-wide rail strike, Winnipeg 1919 general strike on the
Prairies, Mexican rail blockade, two wildfire evacuations mapped to the strike effect:
"no pickups or deliveries" fits an evacuated area), 8 floods (Mississippi, Missouri, Ohio,
Red River, St. Lawrence, Lake Ontario, Yukon ice jam, Columbia), 5 blizzard-type
(lake-effect snow, Plains blizzard, mountain avalanches, Arctic cold, Popocatépetl ash),
5 gales (Gulf, Atlantic and Caribbean hurricanes, Pacific atmospheric river, Bering Sea storm),
5 derailments (Pacific and Mexico City earthquakes, polar vortex, tornadoes, plus one
generic Northeast Corridor card without a `realWorld` link) and 1 tax (tariff dispute).
Strikes cite only real historical examples with dates in the atlas.

## Map preview
Same legend as South America (lake holes show as `~`). Regenerate with `--preview`.

```
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ h h h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ h P h . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ . . . h P h h v ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ . ~ . . . h h h P P ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ . . . . . . . h h h h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ . . . . h h h h . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ . . h h P P h v . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ . h P P P h P P h . h h . . . . . . . ~ ~ ~ ~ ~ ~ ~ . ~ ~ . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ . h h v h h P P v h P h h . . ~ ~ . . . . . ~ ~ . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ . . ~ . . h P h h h h P P h . ~ ~ ~ . . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h h h P P h . ~ . . . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P P h h h P P h . . . . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P P h . h h h . . . . v . . . . . . . . . ~ ~ ~ ~ ~ . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P F h . h P h . . . ~ ~ . . . . . . . . ~ ~ ~ ~ ~ . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P P h . h h . . . ~ ~ . . . . . . . . ~ ~ ~ ~ ~ ~ ~ . . . . ~ h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P P . h P h . . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P h h h h h . . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P h h P h h . . . . . . . . . . . v ~ ~ ~ ~ ~ ~ ~ . . . . . h h h h . . ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P P h h P h . . . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ . . . . h h h h h . . ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P v h P P h . . . v . . . . . . . . . . ~ ~ ~ ~ ~ . . . . . h h h h . . ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P h h P P h . . . . . . . . . v . . . . . . . ~ ~ . . . . . h h h . . ~ . . ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P h h P h h . . . . . . . . . . . . . . . . ~ ~ . . . . . . . . . ~ ~ v . . v ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P h h h h h h . . . . . . . . . . . . . . . . ~ ~ . . . . . . v ~ ~ ~ ~ F . ~ . ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ F ~ ~ h h h h h h . . . . . . . . . . . . . . . . ~ . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . v ~ T . v h P T . . v . . . . . . . . . . . . . . . . . . . . h h ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h P h h h . . . v . . . . . . . . . . . . . . . . . v h h h ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . h h h h h . . . . . . v . . . h h h . . . . h h h h h h h . F ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h . @ . h P h h . . . . . . . . . . h ~ ~ ~ h . . . h h . . h h F v ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P . . . h P P h . . . . . . . . . . ~ ~ ~ ~ . v . . . . @ . F ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v h h . . h P h h . . . . . . . . v ~ ~ ~ ~ ~ ~ ~ . . . . . h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h . . h h P h . . . . . . . . . . . . ~ ~ ~ ~ ~ . . h h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P h . . . h P P h . . . . . . . . T . . ~ ~ ~ ~ ~ T . h h h v ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P P h . . . h P h h v h . . . . . . . . . ~ ~ . ~ . . . . . h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h . . . . h P h . . . . . . . . . . . ~ ~ . T . . . . @ . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h h h h . h h h h . . . . . . . . . . . ~ ~ . . . v h . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h h v P h P h h h h h . . . v . v . . . . . . . . h h h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h h h h h v h h h P T . . . . . . . . . @ . . . . h h T . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ T P P h h h . . . h h P h . . . . . . . . . . . . . v h h . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h h . h h h P P h . . . . . . . . . . . . . h h h . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v P h . h h h h h P h h . . . v . . h . . . . . h h h . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h . . . h h h h h P h . . . . . h h h h . . h h h h . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . @ . . h h . h h h h . . . . . . . . v . h . . h . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . . h h h . . . . . h h . . . h . @ . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . T h h . . . . v . . . . . . . . h h . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h . . . . . . . . . . . . @ . . . . . h h . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h ~ . . h h . . . . . . . . . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h ~ . h P h . . . . . . . . . . . . . ~ ~ . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . ~ . h P h . . . . . . . T . . . T ~ ~ ~ ~ ~ . v ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . ~ v P P v . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . ~ . h P h h . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . ~ . h P h . h h . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ T ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . ~ F h P h . h h h . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v ~ ~ h P h h h T h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h . h h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v P h . h h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h v h h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P h h h h h ~ ~ ~ ~ ~ ~ v . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h T h h . . h ~ ~ ~ ~ ~ . . j ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h . @ . P ~ ~ ~ ~ . j j ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h . . P v . ~ j v j j ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h h h h j h j j v ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h h h v h h h v j j j ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ P P T h h h h j j ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h h h h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . v h j ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h ~ ~ ~ . . ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h v P h h T j j ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h h ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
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
