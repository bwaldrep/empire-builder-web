# Europe content pack

Id `europe`, name "Europe", folder `src/content/europe/`. Registered in
`src/content/registry.ts` (South America stays the default). This file follows the
layout of the South America section of `docs/CONTENT.md`; every figure and
lower-confidence claim in the atlas is listed in `docs/FACTS-europe.md`.

## Originality

Real geography, real city names and real regional products are facts. Everything that
makes it a *game board* was designed for this project from real-world data and our own
rules: the lattice, which cities appear and at what tier, the goods list, the supplier
cities, payouts, regions and event cards. The published game *Eurorails* (Mayfair) also
uses a Europe map. Nothing from it was consulted, recalled or reproduced: no map,
city list or major-city set, goods list, load sources, payouts, event cards or layout.
The selection criteria below are what decided each choice.

## Files (`src/content/europe/`)

| File | What | How it is made |
|---|---|---|
| `gen/design.ts` | lat/lon design data: projection, land polygons, fixed links, straits, ranges, passes, rivers, lakes, 39 country polygons, cities, ferries, regions, feature labels | hand-written |
| `gen/build.ts` | rasteriser: design → terrain, water crossings, ferries, countries, regions (adapted from South America's) | code |
| `gen/generate.ts` | writes `map.ts` and `contracts.ts`; `--preview` prints the ASCII grids and stats | `node src/content/europe/gen/generate.ts` |
| `map.ts` | `MapDef` (incl. `countries`, `countryGrid`, `features`, `CityDef.country`) | **generated** |
| `contracts.ts` | 120 contract cards, ids 1–120 (seed `0x6575726f`, "euro") | **generated** (shared `gen/contracts.ts` formula) |
| `goods.ts` | 28 goods | hand-written |
| `events.ts` | 29 event cards, ids 1001–1029, each tied to a real phenomenon (`realWorld`) | hand-written |
| `atlas.ts` | 211 atlas entries (39 countries, 72 cities, 28 goods, 22 waters, 23 features, 27 event phenomena) | hand-written |
| `index.ts` | `export const europe: GameContent` | |
| `smoke.test.ts` | random legal actions on this map (3 seeds), copied from South America's | test |

The generator refuses to write if an invariant breaks: a city in the sea or in the wrong
country, a capital cluster touching water, cities too close together, a ferry port that
is not coastal, a river crossing nothing, or a good with no supplier. A ferry port
moved more than 1.6 units only produces a note. Currently that is just Messina
(1.9 units, because the Calabrian toe is very thin at this scale).

## Coverage, projection and lattice

The board runs from Cape St Vincent to the Urals foreland east of Moscow, and from the
North Cape to Sicily, the Peloponnese and the Bosporus.

- **Lattice:** 50 columns × 58 rows, odd rows offset half a step right. This differs
  from the brief's ~56×52 because Europe in this frame is taller than it is wide.
  There are 1563 land mileposts (1193 plain, 328 hills, 42 peaks), so it stays under
  the ~1600 target.
- **Projection:** a mild equidistant conic, with cone constant n = 0.6, standard
  parallel 50°N and central meridian 15°E. One lattice unit is 80 km.
  - This keeps Scandinavia from being stretched sideways the way an equirectangular
    grid would.
  - It also curves the parallels gently, so the board reads like a wall map.
- **Coastline:** warped with low-amplitude deterministic noise (amplitude 0.35) so it
  looks like chalk.
- **Separate land groups:** Great Britain, Ireland (with Northern Ireland, which is
  part of the UK), Zealand, Sicily, Sardinia and Corsica. Each is reachable only by
  ferry or fixed link. Funen belongs to the mainland group.
- **Deliberately cut straits:** Kattegat, Gulf of Finland, Gulf of Bothnia, Strait of
  Otranto and Kerch Strait. This stops the lattice from bridging them by accident.
- **Simplifications:**
  - Italy's peninsula is about two to three mileposts wide.
  - The Calabrian toe is thin.
  - The Istanbul capital cluster reclaims three sea mileposts on the Bosporus/Marmara
    shore (`fill: true`) so its 7-milepost cluster fits.
  - Anatolia is drawn as land at the south-east edge, without cities.
- **Not drawn:** micro-states (Andorra, Monaco, Liechtenstein, San Marino, Vatican,
  Malta), Iceland, the Faroes, Cyprus, Crete, the Balearics, North Africa and the
  Caucasus beyond its northern foothills. Andorra, San Marino and Vatican City are mentioned in atlas text only.

## Terrain

- **Hills and peaks:** they come from range polylines and massif blobs. There is no
  jungle.
  - **Iberia:** Pyrenees, Cantabrian Mountains, Sistema Central, Iberian System,
    Baetic Cordillera with Sierra Nevada, and Sierra Morena.
  - **Alps and Italy:** Alps with Mont Blanc, Jura, Apennines with Gran Sasso, and Etna.
  - **France and Central Europe:** Massif Central, Vosges, Black Forest, Ardennes,
    German Central Uplands, Sudetes and Ore Mountains, and Bohemian Forest.
  - **Carpathians:** the Carpathians with the Tatras and Făgăraș Mountains, and the
    Apuseni Mountains.
  - **Balkans:** Dinaric Alps with Prokletije, Pindus with Mount Olympus, Balkan
    Mountains, and the Rhodopes with Rila.
  - **Britain:** Pennines, Scottish Highlands, Southern Uplands and Cambrian Mountains.
  - **North:** Scandinavian Mountains, Norrland uplands and Khibiny.
  - **Islands and the south-east edge:** the Corsican, Sardinian and Sicilian hills;
    the Crimean, Pontic and Taurus Mountains; the Anatolian Plateau; and the
    Caucasus foothills in the far south-east corner.
- **Passes:** real rail/road passes are cut through the peak bands as *hills*:
  - Mont Cenis/Fréjus, Simplon, Gotthard, Arlberg, Brenner, Tauern and Semmering in
    the Alps.
  - Somport and Puymorens in the Pyrenees.
  - Finse (Bergen Line), Dovrefjell, Storlien, Saltfjellet and Riksgränsen in
    Scandinavia.

## Water

| Kind | Features (crossing edges on the lattice) |
|---|---|
| Rivers (+2) | Rhine 23, Danube 52, Elbe 16, Oder 16, Vistula 22, Loire 20, Seine 5, Rhône 14, Po 7, Dnieper 39, Volga 23, Ebro 13, Tagus 11 |
| Lakes (+3) | Geneva 1, Constance 1, Balaton 3, Vänern 4, Ladoga 5, Onega 5 |
| Fixed links (as lake-kind crossings, +3) | Channel Tunnel 1, Great Belt Fixed Link 1, Øresund Bridge 2 |

The three fixed links join land groups that would otherwise be ferry-only: Britain to
France, Funen to Zealand, and Zealand to Skåne. They are modelled as `kind: 'lake'`
water crossings, so tracks over them cost +3 and a flood card could in principle target
them. No event card does. The UI's atlas kind label will read "Lake" for them. That is a
UI-side item, and the atlas subtitle says "Fixed link".

### Ferries (real routes)

| Id | Route | Cost |
|---|---|---|
| holyhead | Holyhead–Dublin | 8 |
| northchannel | Cairnryan–Belfast | 6 |
| harwich | Harwich–Hook of Holland | 10 |
| messina | Strait of Messina (Villa San Giovanni–Messina) | 6 |
| olbia | Civitavecchia–Olbia | 10 |
| bastia | Livorno–Bastia | 8 |
| igoumenitsa | Bari–Igoumenitsa | 12 |
| tallinn | Helsinki–Tallinn | 6 |
| turku | Stockholm–Turku | 10 |
| trelleborg | Rostock–Trelleborg | 8 |
| kiel | Kiel–Oslo | 14 |

Ferry ends snap to the nearest free coastal milepost. Bonifacio (Corsica–Sardinia) and
Puttgarden–Rødby were tried and dropped, because the coarse lattice made their ports
collide.

## Countries and borders

The board has 39 countries, all with internationally recognised borders:

- Albania, Austria, Belarus, Belgium, Bosnia and Herzegovina, Bulgaria, Croatia,
  Czechia, Denmark, Estonia, Finland, France, Germany, Greece, Hungary, Ireland,
  Italy, Kosovo, Latvia, Lithuania, Luxembourg, Moldova, Montenegro, Netherlands,
  North Macedonia, Norway, Poland, Portugal, Romania, Russia (including the
  Kaliningrad exclave), Serbia, Slovakia, Slovenia, Spain, Sweden, Switzerland,
  Türkiye, Ukraine and United Kingdom.

Borders are drawn from simplified polygons with a priority order (first match wins).
Luxembourg, Montenegro and Kosovo are slightly enlarged so each has mileposts.

Contested territory follows the internationally recognised position:

- **Crimea** is Ukrainian territory on the board. The Ukraine atlas entry notes
  neutrally that Russia has occupied and claimed it since 2014.
- **Kosovo** is its own country. Its atlas entry notes that it declared independence
  in 2008 and is recognised by many but not all states, and that Serbia does not
  recognise it. The Serbia entry says the same.
- **Transnistria** is part of Moldova, with a neutral note in the Moldova entry.

## Regions (event targets)

| Id | Region | Countries |
|---|---|---|
| B | British Isles | UK, Ireland |
| W | Western Europe | France, Belgium, Netherlands, Luxembourg |
| I | Iberia | Spain, Portugal |
| A | Alps & Italy | Switzerland, Austria, Italy, Slovenia |
| C | Central Europe | Germany, Poland, Czechia, Slovakia, Hungary |
| N | Nordic & Baltic | Norway, Sweden, Finland, Denmark, Estonia, Latvia, Lithuania, Kaliningrad |
| E | Eastern Europe | Russia (except Kaliningrad), Belarus, Ukraine, Moldova |
| K | Balkans & Black Sea | Romania, Bulgaria, Greece, Türkiye and the western Balkans |

Contract demands per region (120 cards × 3): E 45, A 54, K 47, N 59, C 56, I 37, W 40, B 22.

## Cities

### Major cities (8 "capitals")

**Criteria.** We wanted one major city per macro-region, so that every region has a hub
and the eight together span the board. Within each region we picked the largest or most
economically central metropolitan area. The city also needed a 7-milepost all-land
cluster at its real position on this lattice.

| City | Region | Why |
|---|---|---|
| London | British Isles | largest metro area in the British Isles |
| Paris | Western Europe | largest metro area in the EU |
| Madrid | Iberia | largest Iberian metro area, central on the Meseta |
| Berlin | Central Europe | capital of the EU's most populous country, North European Plain hub |
| Milan | Alps & Italy | Italy's economic capital and the Po Valley/Alpine-crossing hub. Rome was the first choice, but the peninsula is too narrow at 80 km per milepost for a 7-milepost all-land cluster (it moved 1.9 units). Rome is a town. |
| Vienna | Alps & Italy | Danube gateway between Central Europe, the Alps and the Pannonian Basin |
| Moscow | Eastern Europe | largest metro area wholly in Europe |
| Istanbul | Balkans & Black Sea | largest city of the region and the Bosporus crossing. Not a national capital; the atlas says so. |

The atlas entries for Milan and Istanbul say plainly that their countries' capitals are
Rome and Ankara.

### Towns (15) and villages (49)

- **Towns:** mostly national capitals and very large cities not used as major cities.
  - Lisbon, Barcelona, Lyon, Amsterdam, Hamburg, Munich, Rome, Prague, Warsaw,
    Budapest, Stockholm, St Petersburg, Kyiv, Bucharest and Athens.
- **Villages:** smaller capitals, and cities chosen because they are the real-world
  source of a good on the board or give a region coverage. Examples are Kiruna, Carrara,
  Aberdeen and Kryvyi Rih.
- The village count (49) is above the brief's ~28. Europe's density and the 28-good
  supplier spread needed them, and `content.test.ts` sets only minimums.

## Goods (28)

**Criteria.**
- Each good is a product a real region is well known for producing or exporting.
- Each supplier city is in, or is the main port for, a real producing area.
- Goods with a very concentrated source or a high value per load have supply 3; the
  rest have 4.
- Capitals supply at most one good; London, Berlin, Vienna and Moscow supply none.

| Good | Supply | Suppliers |
|---|---|---|
| 🌾 Wheat | 4 | Paris, Kyiv, Odesa, Constanța |
| 🌻 Sunflower Oil | 4 | Bucharest, Odesa |
| 🥔 Potatoes | 4 | Hamburg, Minsk |
| 🍎 Apples | 4 | Warsaw, Chișinău |
| 🍊 Citrus Fruit | 4 | Bastia, Seville, Valencia, Catania |
| 🫒 Olive Oil | 4 | Athens, Seville, Bari |
| 🍷 Wine | 4 | Madrid, Bordeaux, Porto, Chișinău |
| 🍺 Beer | 4 | Munich, Prague, Dublin, Copenhagen |
| 🥃 Whisky | 3 | Glasgow, Dublin |
| 🧀 Cheese | 4 | Amsterdam, Zürich |
| 🌶️ Paprika | 3 | Budapest |
| 🍂 Tobacco | 3 | Skopje, Thessaloniki |
| 🌷 Cut Flowers | 3 | Amsterdam |
| 🐟 Salmon | 4 | Bergen, Trondheim |
| 🎣 Cod | 4 | Tromsø, Murmansk |
| 🪵 Timber | 4 | Sundsvall, Riga, Arkhangelsk, Sarajevo |
| 📜 Pulp & Paper | 4 | Sundsvall, Oulu |
| 🍾 Cork | 3 | Lisbon, Cagliari |
| 🧵 Textiles | 4 | Milan, Istanbul, Porto |
| 🔮 Glassware | 3 | Prague, Venice |
| 🏛️ Marble | 3 | Athens, Carrara |
| 🟡 Amber | 3 | Gdańsk, Kaliningrad |
| ⚫ Coal | 4 | Katowice, Belgrade |
| ⛏️ Iron Ore | 4 | Kiruna, Kryvyi Rih |
| 🏗️ Steel | 4 | Luxembourg, Bilbao, Essen |
| 🛢️ Crude Oil | 4 | Bucharest, Aberdeen, Stavanger |
| 🧪 Chemicals | 4 | Lyon, Marseille, Antwerp |
| 🚗 Cars | 4 | Barcelona, Stuttgart, Turin, Gothenburg |

## Contracts

120 cards from the shared generator, `gen/contracts.ts`, with seed `0x6575726f`. Each
card has three demands, and no demand asks a city for a good it supplies itself.

| Payout statistic | Value |
|---|---|
| Minimum | ƒ8 |
| Median | ƒ25 |
| Mean | ƒ26.4 |
| Maximum | ƒ57 |

## Events (29)

The pack has only natural phenomena, strikes and taxes. **There are no war or conflict
events.** All 29 cards have a `realWorld` atlas entry; there are 27 distinct
phenomena.

| Type | Cards |
|---|---|
| Strikes | dock strike (coastal), rail strike (inland), general strike (all), Rhine low water (C), rasputitsa (E) |
| Floods | Rhine, Danube, Elbe, Oder, Seine, Po, Vistula |
| Blizzard-type | Alpine snowstorm (A), Etna ash (A), Storm Filomena (I), mountain railways snowed in (N), Balkan cold wave 2012 (K), Beast from the East (B) |
| Gales | North Sea surge 1953 (W, 2), Atlantic windstorm (B, 3), Storm Gudrun (N, 2), medicane (K, 2), bora (A, 2) |
| Derailments (radius 3) | Kyrill (Berlin, London), 2019 heatwave (Paris, Madrid), Marmara earthquake (Istanbul), ice storm (Moscow, Vienna), Alpine landslide (Milan) |
| Tax | windfall tax (EU 2022 solidarity contribution, UK Energy Profits Levy) |

## Simulation

Command: `node scripts/sim.ts 10 3 300 1 europe` (10 games, 3 AI, round cap 300, seed 1).

| Result | Europe | South America (same settings) |
|---|---|---|
| Games finished | 10/10 | 10/10 |
| Illegal actions | 0 | 0 |
| Stall turns | 0 | 0 |
| Average rounds | 48.7 (41–58) | 40.5 |
| Deliveries per player | 15.3 | 13.1 |
| Average ms/turn | 21.0 (max 86) | 13.2 |

Every major city was linked by most players at game end. Ferries were built 39 times,
and players rode on others' ferries 22 times.

## Map preview

Generated by `node src/content/europe/gen/generate.ts --preview`. The terrain grid
is shown: `.` plain, `h` hills, `P` peaks, `@` major city, `T` town, `v` village, `F` ferry port, `~` sea. Run the command
to see the country and region grids as well.

```
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v P h . . . . . v . . . ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P P h . . . . . . . . . . . ~ ~ ~ ~ ~ ~ .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h P h . . . . . . . . . . . . ~ ~ ~ . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h v . . . . . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h h . . . . . . . . . . . . ~ . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h . . . . . . . . . . ~ ~ ~ ~ . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h . . . . . . . . . . . ~ ~ ~ ~ v . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h . . . . ~ . . . . . . . . ~ . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h h . . . ~ ~ v . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . h P h h h . . ~ . . . . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h v h h h h . . ~ . . . . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h h h . . . ~ ~ . . . . . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . h h h h h . . v ~ ~ ~ . . . . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . h P h h . . . . . ~ ~ . . . . . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h P h . . . . . ~ ~ ~ . . . . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v h h h . . . . . . ~ ~ ~ F . v ~ ~ . T . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h P h . v . . . . . ~ ~ ~ ~ ~ ~ . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . ~ ~ ~ ~ ~ ~ v P h . F . . . . . T ~ ~ ~ . v . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h . ~ ~ ~ ~ ~ ~ h h . ~ . . . . . ~ ~ ~ ~ ~ . . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h h v ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ v . . . ~ ~ ~ ~ ~ ~ . . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h h . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . ~ ~ ~ . . ~ . . . . . . . . . . @ . . . . .
~ ~ ~ ~ ~ ~ ~ ~ . ~ . v . ~ ~ ~ ~ ~ ~ ~ ~ . . ~ ~ . . . ~ ~ ~ ~ . . v . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ . . ~ F h . ~ ~ ~ ~ ~ ~ ~ ~ . . ~ . . . ~ ~ ~ ~ . . . . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ . . . F ~ . h . ~ ~ ~ ~ ~ ~ ~ . . . v F ~ ~ ~ ~ ~ ~ . . . . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ . . v ~ ~ . h . ~ ~ ~ ~ ~ ~ ~ . . ~ ~ ~ ~ ~ ~ ~ v . . . . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ . . . . ~ F . h . ~ ~ ~ ~ ~ ~ ~ ~ F ~ F . ~ . . v . . . . . . . v . . . . . . . . . . . .
 ~ ~ ~ ~ . . . . ~ ~ h . . . ~ ~ ~ ~ ~ . . . T . . . . . . . . . . . . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . F ~ ~ . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . @ . ~ ~ T . . . . . . @ . . . . . . T . . . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . ~ ~ F . v . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . v . . . h h . . . . . . . . . . . . . . . . . T . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . h . . h h . h h h h . . v . . . . . . . . . . . . . . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ . . ~ . . . . . . . v . . . . . . T . . . . h h . . . . . . . . . . . . . . . . . .
~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . @ . . . . . . . . h h . . . h h P h h h . . . . . . . . v . . . . . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . . . . . . . v . . h h . . . h h h h h h . . . . . . . . . . . . ~ . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . . . h h . . T h h h . @ . . . . . h h h . . . . . . . . . . ~ . .
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . . h h v h h h h P P . . . T . . . . h h . . v . v . . . ~ ~ ~ . .
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . . . . . h h h P h h P h h h . . . . . . h . h h . . . ~ ~ ~ . . . ~ h h
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . . . h h T h P h . . h h h h . . . . . . . . h P h h . . . ~ ~ ~ . h ~ ~ ~ ~
~ ~ ~ ~ . ~ ~ ~ ~ ~ ~ v . . h h h h h P . @ . . v h h . . . . . . h h P h h . . . ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ . . h h h ~ ~ ~ . . . . h . . h v h . . . . ~ h h h . . . v . h h h . T . v ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ ~ . h P P P P v h h h . . . . . h P h h h h ~ ~ ~ h h . . . . . . . . . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ . . . h h h h h h P P h h ~ v . h ~ ~ ~ v h . ~ ~ h h v . . . h h . . . h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
~ ~ v . . . . . h h h h P h P ~ ~ ~ ~ ~ ~ ~ F h h h ~ ~ ~ h h h h . h v h h h . ~ ~ ~ ~ ~ . . h h ~
 ~ ~ . . . . . . h h . . h T h ~ ~ ~ ~ ~ v ~ . F P P ~ ~ ~ h P P . . P P . . . . . . ~ h h h h h h h
~ ~ . h h h . @ . h . . . ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ T h h . ~ ~ ~ h h v h h h h . . . @ . h h . . . . .
 ~ . . . . . . . . h . . ~ ~ ~ ~ ~ ~ ~ . F ~ ~ ~ . h h . ~ ~ ~ h h . v . . . . ~ . . h h h . . . . .
~ T . . . . . . . . v ~ ~ ~ ~ ~ ~ ~ ~ ~ . . ~ ~ ~ ~ h h v . ~ . h h P h ~ ~ . . h h h h h h h . . .
 ~ . h h h h h . . . . ~ ~ ~ ~ ~ ~ ~ ~ . h ~ ~ ~ ~ ~ h h ~ ~ ~ . h P ~ ~ ~ ~ . h h h h h h h h . . .
~ . . . v h h h . h h ~ ~ ~ ~ ~ ~ ~ ~ ~ v ~ ~ ~ ~ ~ ~ ~ h ~ ~ ~ F h h . ~ ~ ~ . h h h h h h h . h h
 ~ ~ ~ . h h P h h h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ F ~ ~ ~ ~ . h h T ~ ~ . . . . . h h h h h h .
~ ~ ~ ~ h h h P h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . F P ~ ~ ~ ~ ~ ~ . h ~ ~ ~ ~ ~ . . h h h h h h ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ . h v P ~ ~ ~ ~ ~ ~ . . ~ ~ ~ ~ . . h h ~ ~ . ~ ~ ~ ~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ h ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
```
