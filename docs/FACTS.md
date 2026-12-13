# Facts register — South America pack

The South America board is educational, so its atlas text (`src/content/south-america/atlas.ts`)
follows these rules: only well-established facts; volatile figures rounded and dated
(`asOf`); no invented statistics; facts we were unsure of were left out; neutral wording
on politics. Sections A and B at the end are a complete extract of the atlas, regenerated
after the fact-check below (walk `atlas` and print every `stats` row, then every sentence with
a digit or a ranking word).

## Fact-check review log (December 2026)

Verdicts: ✅ verified · ✏️ corrected · ⚠️ softened · ❌ removed.
Method: web search was available only briefly (rate-limited), so it was used for the most
volatile figures (Chile and Bolivia census totals, copper ranking, soybean-meal export
ranking). Everything else was checked against standard references (Britannica, USGS MCS,
FAO/USDA, UNESCO World Heritage list, national statistics offices) from the reviewer's own
knowledge; items marked "(K)" were not re-fetched online in this pass and are worth a spot
check when the network allows.

### Summary counts

| Verdict | Count |
|---|---|
| ✅ verified (no change) | about 300 sentences and 31 of 35 stats (spot list below) |
| ✏️ corrected | 22 |
| ⚠️ softened | 8 |
| ❌ removed | 0 |

### Corrections and softenings

| Entry | Old | New | Verdict | Source |
|---|---|---|---|---|
| `country:cl` stat | Population about 20 million (early 2020s) | about 18.5 million (2024 census) | ✏️ | INE Chile, Censo 2024 first results (18,480,432), Mar 2025 |
| `country:bo` stat | Population about 12 million (early 2020s) | about 11.4 million (2024 census) | ✏️ | INE Bolivia, Censo 2024 final results (11,365,333), Aug 2025 |
| `good:copper` | "Peru is second (early 2020s)"; subtitle "Chile and Peru are the world's top producers" | Chile ~a quarter (2024); Peru among top three with the DR Congo | ✏️ | USGS MCS 2025 (2024: Chile ~24%, DRC ~3.3 Mt, Peru ~2.6 Mt) |
| `good:copper` / `country:cl` stat | roughly a quarter (early 2020s) | roughly a quarter (2024) | ✏️ (date) | USGS NMIC Chile page / MCS 2025 |
| `good:soy` | Argentina is the largest exporter of soybean meal and oil | "usually the largest" | ⚠️ | Brazil led soymeal exports in 2022/23 (Argentine drought); Argentina back on top 2024 (Rosario Board of Trade; farmdoc daily 2023) |
| `good:coffee` + stat | about a third | over a third (early 2020s) | ✏️ | USDA FAS Coffee: World Markets and Trade (Brazil ~35–40% of world output) (K) |
| `good:sugar` | NE Brazil sugar "the first great export economy of the Americas" | "one of the first great plantation export economies" | ⚠️ | historiographical characterisation, not a measurable first |
| `good:oil` stat | Venezuela's proven reserves | Venezuela's *officially reported* proven reserves | ⚠️ | OPEC Annual Statistical Bulletin (~303 bn bbl, includes Orinoco extra-heavy) (K) |
| `good:lithium` | about half of identified resources | same, dated "(USGS, mid-2020s)" | ✏️ (date) | USGS MCS 2024/2025 lithium (Bolivia 23, Argentina ~22–23, Chile ~11 of ~105–115 Mt) (K) |
| `good:lithium` | Chile second producer (early 2020s) | (mid-2020s) | ✏️ (date) | USGS MCS 2025 (K) |
| `good:wheat` | sown in winter, harvested in December | sown in late autumn and winter, harvested around December | ✏️ | Argentine Ministry of Agriculture crop calendar (K) |
| `good:mate` | Jesuits first grew it on plantations in the 17th century | "from the late 17th century" | ⚠️ | Britannica, "maté" (K) |
| `country:uy` | Almost all electricity from renewables | "In most recent years over 90%" | ⚠️ | UTE / IEA: ~94–98% 2019–2022, lower in the 2023 drought (K) |
| `country:gy` | Essequibo "about two-thirds" | "roughly two-thirds"; adds that Guyana has asked the ICJ to confirm the boundary (neutral, factual) | ✏️ | ICJ, Guyana v. Venezuela (filed 2018) (K) |
| `country:ve` | emigration "between the mid-2010s and early 2020s" | "from the mid-2010s, one of the largest displacements in the region's history" | ✏️ | UNHCR/IOM R4V platform (~7.7 million abroad by 2024) (K) |
| `feature:amazonbasin` | basin "shared by ... Guyana, Suriname and French Guiana" | the *wider rainforest* spreads into the nine; Suriname and French Guiana are not in the river basin | ✏️ | Britannica, "Amazon River"/"Amazon Rainforest" (K) |
| `feature:pantanal` / `event:pantanal-flood` | 2020 record fires | 2020 record; severe again in 2024 (not a new annual record) | ✏️ | INPE fire data (K) |
| `city:puertomontt` | salmon farming began in the 1980s | trials in the late 1970s, commercial growth from the 1980s | ✏️ | Chilean salmon industry history (SalmonChile/FAO) (K) |
| `city:puertomontt` | founded "by German settlers" | founded "with German settlers" (founded by the Chilean state, Vicente Pérez Rosales, for German colonists) | ✏️ | Britannica, "Puerto Montt" (K) |
| `city:rosario` | Rosario's river ports ship most... | "The river ports around Rosario (Gran Rosario)" | ⚠️ | Rosario Board of Trade (~75–80% of agro exports) (K) |
| `city:portoalegre` | Serra Gaúcha produces most of Brazil's wine | Serra Gaúcha is the main wine region; Rio Grande do Sul makes most | ⚠️ | Embrapa Uva e Vinho / Ibravin (K) |
| `city:iquitos` | largest city that cannot be reached by road | "... by road from the rest of its country" | ⚠️ | there is a local road to Nauta; claim stays "often described as" (K) |
| `city:montevideo` | home to nearly half of people | nearly half live "in and around it" (department ~38%, metro ~half) | ✏️ | INE Uruguay Censo 2023 (K) |
| `event:andean-snowstorm` | main pass "at about 3,200 m" | crossing "through the Cristo Redentor tunnel at about 3,200 m" (the pass summit is ~3,800 m) | ✏️ | Britannica, "Uspallata Pass" (K) |
| `event:andean-snowstorm` | Transandine "operated until 1984" | "carried trains until 1984" | ✏️ | wording |
| `event:catarina` | first hurricane "ever recorded" | "first hurricane on record" (satellite era) | ✏️ | NOAA/NHC (K) |
| `event:amazon-flood` | rises and falls by several metres | by many metres (typ. ~10 m at Manaus) | ✏️ | consistency with detail; SGB/CPRM Manaus gauge (K) |
| `event:el-nino` (events.ts 1011) | rains "in the south of the continent" | "over the south-east of the continent" | ✏️ | NOAA ENSO impacts (K) |
| Country subtitles (all 13) | "X-speaking" | capital + official language(s): Argentina, Chile, Uruguay Spanish *de facto* (no de jure national official language); Bolivia Spanish + 36 Indigenous; Paraguay Spanish & Guaraní; Peru Spanish + Quechua, Aymara and others where predominant; Ecuador Spanish + Kichwa/Shuar for intercultural relations; Colombia & Venezuela Spanish + Indigenous in their territories/peoples; Brazil Portuguese; Guyana English; Suriname Dutch; French Guiana French | ✏️ | national constitutions (K) |
| Country economy lines | bo, sr had none; co, ec omitted their largest exports | added: Bolivia (gas, gold, zinc, soy products); Suriname (gold, offshore oil, bauxite ended 2010s); Colombia (oil and coal largest exports); Ecuador (crude oil, shrimp, bananas); Guyana (oil now largest export); Peru adds gold; French Guiana space sector | ✏️ | OEC / World Bank WITS export profiles (K) |

### Lower-confidence claims flagged by the author

| Entry | Claim | Verdict | Note / source |
|---|---|---|---|
| `city:iquitos` | largest city not reachable by road | ⚠️ | see above; kept as "often described as" |
| `city:santiago` | El Teniente largest underground copper mine | ✅ | Codelco (K) |
| `city:santiago` | over a third of Chile's people | ✅ | Greater Santiago ~7 M of 18.5 M (INE 2024) |
| `city:saopaulo` | Santos one of busiest LatAm container ports | ✅ | ECLAC port ranking (K) |
| `city:rosario` | Gran Rosario ships most grain/oilseed exports | ⚠️ | wording made explicit |
| `city:portoalegre` | Serra Gaúcha most of Brazil's wine | ⚠️ | see above |
| `city:puertomontt` | salmon farming began in 1980s | ✏️ | see above |
| `city:salta` | Cafayate among highest vineyards | ✅ | Salta has some of the world's highest commercial vineyards (K) |
| `country:co` | most bird species | ✅ | ~1,900+ species, ahead of Peru (K) |
| `country:gy` | Kaieteur one of most powerful single-drop falls | ✅ | "one of" (K) |
| `country:gy` | Essequibo about two-thirds | ✏️ | roughly two-thirds (~159,500 of ~215,000 km² ≈ 70–74%); neutral |
| `country:ar` | Falklands/Malvinas dispute | ✅ | neutral, both names, "the UK administers" |
| `good:sugar` | first great export economy | ⚠️ | see above |
| `good:lithium` | about half of identified resources | ✅ (dated) | USGS MCS |
| `good:copper` / `country:cl` | about a quarter | ✅ (dated 2024); "Peru second" ✏️ | USGS MCS 2025 |
| `good:coffee` | about a third | ✏️ over a third | USDA |
| `good:oil` | ~300 bn barrels | ⚠️ "officially reported" | OPEC ASB |
| `water:amazon` | ~20% of discharge | ✅ | Britannica: "about one-fifth" (K) |
| `water:amazon` | ~6,400 km | ✅ | Britannica (K) |
| `water:paraguay` | ~2,600 km | ✅ | sources 2,550–2,700 km |
| `event:amazon-flood` | ~10 m; records 2021 high, 2023 & 2024 low | ✅ | Manaus port gauge: 30.02 m (Jun 2021); 12.70 m (Oct 2023); ~12.1 m (Oct 2024) (K) |
| `event:titicaca-high-water` | 1986 flooding at Puno | ✅ | (K) |
| `event:caribbean-storms` | TS Bret 1993 Venezuela floods | ✅ | NHC report on Bret 1993 (K) |
| `city:belem` | Pará one of leading cocoa states | ✅ | IBGE PAM (Pará largest producer) (K) |
| populations | rounded / dated | ✏️ Chile, Bolivia; others ✅ (Argentina 2022 census 46.0 M; Brazil 2022 census 203.1 M; Ecuador 2022 census 16.9 M; Paraguay 2022 census 6.1 M; Uruguay 2023 census 3.44 M; Suriname ~0.6 M) | national statistics offices |

### Spot list of other verified items (✅, all (K) unless noted)

Aconcagua ~6,961 m highest outside Asia; Argentina ~3,700 km N–S; Bolivia constitution's 36
Indigenous languages; Brazil ~47% of continent, ~60% of Amazon forest, borders all but Chile
and Ecuador; Brasília 1960; Chile average width ~177 km; Colombia only two-coast SA country;
Galápagos ~1,000 km offshore; dollarisation 2000; Chimborazo farthest point from Earth's
centre; Guyana Liza discovery 2015, first oil Dec 2019; Itaipú; Machu Picchu 15th c.;
Suriname independence 1975; Uruguay World Cup 1930; Angel Falls 979 m; Caracas 1567 / Bolívar
1783; Bogotá ~2,640 m; Lima 1535; Santiago 1541; Rio capital 1763–1960; Cristo Redentor 1931;
Dutch Brazil 1630–1654; Maracaibo oil 1920s, Urdaneta Bridge ~8.7 km; Quito 1978 UNESCO;
La Paz ~3,640 m; Teatro Amazonas 1896; Manaus Free Trade Zone 1967; COP30 Belém Nov 2025;
Salvador capital 1549–1763; witches' broom 1989; Belo Horizonte 1897; Pampulha UNESCO 2016;
Porto Alegre floods May 2024; Asunción 1537; Córdoba university 1613; Santa Marta 1525, Bolívar
d. 1830; Ciudad Guayana 1961; Carajás railway ~890 km; Madeira–Mamoré 1907–1912; Santo
Antônio and Jirau 2010s; Curitiba BRT 1974; Rosario flag 1812; Comodoro oil 1907; Panama Canal
1914; Ushuaia prison closed 1947; Chiloé 16 churches UNESCO; Escondida largest copper mine by
output and 44-day 2017 strike; Humberstone UNESCO; Train to the Clouds >4,000 m; Potosí 1545,
~4,000 m; Chan Chan; Carménère 1994; IYQ 2013; ISA virus 2007; rubber boom ~1879–1912,
Wickham seeds 1876, Fordlândia 1928; pre-salt 2006; Mariana 2015 / Brumadinho 2019; Chile
largest iodine producer; Amazon basin ~7 M km²; Uyuni ~10,500 km²; Titicaca ~8,300 km² at
~3,810 m; Maracaibo ~13,000 km²; Orinoco source 1951; Marajó ≈ Switzerland; Marajoara
~400–1400 CE; Cerrado ~2 M km²; Chaco War 1932–1935; Magellan 1520; Brazil truckers' strike
May 2018; PDVSA strike Dec 2002–Feb 2003; Paraná 2019–2022 lowest in decades (lowest since
1944 in 2021); La Niña 2010–11 Colombia floods; El Niño 1982–83 and 1997–98; coastal El Niño
2017; Jan 2022 Minas Gerais floods; Puyehue–Cordón Caulle 2011, Chaitén 2008, Calbuco 2015;
Iota/Providencia Nov 2020; Valdivia 1960 Mw 9.5; Callao 1746; Caracas 1967; Região Serrana
Jan 2011 (>900 dead); São Sebastião Feb 2023; Chile mining royalty law 2023.

Diacritics checked across all entries (Bogotá, Medellín, Asunción, Potosí, Neuquén, Bahía
Blanca, Marabá, Macapá, Santarém, Belém, Cuiabá, Brasília, Chiloé, Aysén, Auyán-tepui,
Caroní, Ávila, Solimões, Ilhéus, Fordlândia, Carménère, Torrontés): no errors found.

### Notes for the lead

- The brief mentions friagem, zonda and pampero: none of these appear in the atlas or events,
  so nothing to check. They would make good future event cards (zonda: Mendoza/San Juan foehn;
  pampero: cold SW wind of the Pampas; friagem: cold surges into SW Amazonia).
- Supply-assignment review (report only, not changed here): see the final report from the
  fact-check; no assignment is outright wrong.

### Sources

- INE Chile, "Primeros resultados del Censo 2024: 18.480.432 personas" (March 2025).
- INE Bolivia, Censo de Población y Vivienda 2024, preliminary (Aug 2024) and final (Aug 2025) results.
- USGS, Mineral Commodity Summaries 2025 (copper; lithium) and NMIC country page for Chile.
- farmdoc daily (Univ. of Illinois), "Brazil ... displaces Argentina as the leading global exporter of soybean meal" (Sept 2023); Rosario Board of Trade reports (2024).
- Reference works consulted from knowledge (not re-fetched in this pass): Encyclopaedia Britannica; UNESCO World Heritage List; USDA FAS; FAO; OPEC Annual Statistical Bulletin; IBGE; INDEC; INE Uruguay; UNHCR/R4V; NOAA/NHC; Codelco.

## Deliberate map simplifications (not facts — game geometry)

- Equirectangular projection onto a 44 × 56 lattice; a milepost is ~1.3° wide.
- The Pacific coast of Peru and northern Chile is drawn about 0.9° west of reality so Lima,
  Trujillo, Arequipa and the Chilean ports sit west of the Andean crest.
- Chiloé is enlarged and moved about 2.5° west; the mainland coast behind it is pushed east,
  so the Chacao ferry has an island to reach.
- Tierra del Fuego is enlarged; the Chile/Argentina border near the Strait of Magellan is drawn
  slightly north so Punta Arenas falls in Chile on this grid.
- The Amazon mouth and the Río de la Plata are widened so their ferries make sense.
- Cities snap to the nearest valid milepost (most within 1.5 units; Mendoza moved 1.8).
- Only 4 ferries; real coastal shipping, Trinidad and the Falklands/Malvinas are not on the board.
- Andean passes are shown as hill gaps at 8 real crossing points; other roads are not.
- Country borders follow the lines administered in practice at lattice resolution.
- Region names (event targets) are game regions, not official ones.

Geometry verdict: these are disclosed simplifications, not factual claims; no change.

## A. Every numeric stat (atlas `stats`)

| Entry | Stat | Value | As of |
|---|---|---|---|
| Argentina (`country:ar`) | Population | about 46 million | 2022 census |
| Argentina (`country:ar`) | Area | about 2.8 million km² |  |
| Bolivia (`country:bo`) | Population | about 11.4 million | 2024 census |
| Brazil (`country:br`) | Population | about 203 million | 2022 census |
| Brazil (`country:br`) | Area | about 8.5 million km² |  |
| Chile (`country:cl`) | Population | about 18.5 million | 2024 census |
| Chile (`country:cl`) | Length | about 4,300 km |  |
| Colombia (`country:co`) | Population | about 52 million | early 2020s |
| Ecuador (`country:ec`) | Population | about 17 million | 2022 census |
| Guyana (`country:gy`) | Population | about 0.8 million | early 2020s |
| Paraguay (`country:py`) | Population | about 6 million | 2022 census |
| Peru (`country:pe`) | Population | about 34 million | early 2020s |
| Suriname (`country:sr`) | Population | about 0.6 million | early 2020s |
| Uruguay (`country:uy`) | Population | about 3.4 million | 2023 census |
| Venezuela (`country:ve`) | Population | about 28 million | early 2020s, estimate |
| French Guiana (France) (`country:gf`) | Population | about 0.3 million | early 2020s |
| Coffee (`good:coffee`) | Brazil’s share of world production | over one third | early 2020s |
| Crude Oil (`good:oil`) | Venezuela’s officially reported proven reserves | about 300 billion barrels | early 2020s |
| Copper (`good:copper`) | Chile’s share of world mine output | roughly a quarter | 2024 |
| Amazon (`water:amazon`) | Length | about 6,400 km |  |
| Amazon (`water:amazon`) | Share of world river discharge to the oceans | about 20% |  |
| Madeira (`water:madeira`) | Length | about 3,200 km |  |
| Orinoco (`water:orinoco`) | Length | about 2,100 km |  |
| Magdalena (`water:magdalena`) | Length | about 1,500 km |  |
| Paraná (`water:parana`) | Length | about 4,900 km |  |
| Paraguay (`water:paraguay`) | Length | about 2,600 km |  |
| São Francisco (`water:saofrancisco`) | Length | about 2,900 km |  |
| Lake Titicaca (`water:titicaca`) | Surface area | about 8,300 km² |  |
| Lake Titicaca (`water:titicaca`) | Altitude | about 3,810 m |  |
| Lake Maracaibo (`water:maracaibo`) | Surface area | about 13,000 km² |  |
| Andes (`feature:andes`) | Length | about 7,000 km |  |
| Andes (`feature:andes`) | Highest peak | Aconcagua, about 6,960 m |  |
| Salar de Uyuni (`feature:uyuni`) | Area | about 10,500 km² |  |
| Amazon Basin (`feature:amazonbasin`) | Basin area | about 7 million km² |  |
| Cerrado (`feature:cerrado`) | Area | roughly 2 million km² |  |

## B. Text claims with numbers, dates or superlatives

Every summary or detail sentence that contains a figure, a year or a ranking word.

- **Argentina** (`country:ar`)
  - The second-largest country in South America, stretching from the subtropical north to Tierra del Fuego.
  - Runs about 3,700 km from north to south between the Andes and the Atlantic.
  - Aconcagua (about 6,960 m), near Mendoza, is the highest mountain outside Asia.
- **Bolivia** (`country:bo`)
  - Lost its Pacific coast to Chile in the War of the Pacific (1879–1884).
  - The constitution recognises Spanish and 36 Indigenous languages, among them Quechua, Aymara and Guaraní.
  - The Salar de Uyuni holds one of the world’s largest lithium brine resources.
- **Brazil** (`country:br`)
  - By far the largest country in South America, covering nearly half of the continent.
  - Holds about 60% of the Amazon rainforest.
  - The world’s largest producer of coffee, sugar cane and soybeans (early 2020s).
  - Its capital moved from Rio de Janeiro to the purpose-built city of Brasília in 1960.
- **Chile** (`country:cl`)
  - A ribbon of land between the Andes and the Pacific, over 4,000 km long and on average under 200 km wide.
  - The world’s largest copper producer, with roughly a quarter of world mine output (2024).
  - The Atacama Desert in the north is one of the driest places on Earth.
- **Colombia** (`country:co`)
  - The only South American country with coasts on both the Caribbean and the Pacific.
  - One of the world’s most biodiverse countries, with more bird species than any other.
  - Oil and coal are its largest exports; it is also a leading producer of mild arabica coffee and cut flowers, and the main source of the world’s fine emeralds.
- **Ecuador** (`country:ec`)
  - Includes the Galápagos Islands, about 1,000 km offshore in the Pacific.
  - Has used the US dollar as its currency since 2000.
  - Crude oil, shrimp and bananas are its main exports; it is the world’s largest banana exporter (early 2020s) and a major grower of export roses and fine cocoa.
- **Guyana** (`country:gy`)
  - The only South American country with English as its official language.
  - Most people live on a narrow coastal plain, parts of which lie below high-tide level behind sea walls.
  - Large offshore oil discoveries from 2015 onward; production began in 2019.
  - Kaieteur Falls on the Potaro River is one of the world’s most powerful single-drop waterfalls.
  - Oil has become by far its largest export, alongside gold, rice, sugar and bauxite.
- **Paraguay** (`country:py`)
  - Spanish and Guaraní are both official, and most people speak Guaraní.
  - Shares the Itaipú Dam on the Paraná with Brazil, one of the largest hydroelectric plants in the world.
- **Peru** (`country:pe`)
  - Machu Picchu, built by the Inca in the 15th century, is near Cusco.
  - One of the world’s top producers of copper, silver, zinc and gold, and the largest producer of fishmeal.
- **Suriname** (`country:sr`)
  - The smallest independent country in South America, and the only one where Dutch is the official language.
  - Became independent from the Netherlands in 1975.
  - Rainforest covers the great majority of the country, one of the highest shares in the world.
  - Gold is its main export, and offshore oil is being developed; bauxite mining, long the mainstay, ended in the 2010s.
- **Uruguay** (`country:uy`)
  - Hosted and won the first football World Cup in 1930.
  - In most recent years over 90% of its electricity has come from renewable sources such as hydro, wind and biomass.
- **Venezuela** (`country:ve`)
  - The country with the world’s largest proven oil reserves, stretching from the Caribbean to the Guiana Highlands.
  - Angel Falls (979 m) is the world’s highest uninterrupted waterfall.
  - Lake Maracaibo and the Orinoco Delta are among the largest of their kind in South America.
  - Several million people emigrated from the country from the mid-2010s, one of the largest displacements in the region’s history.
- **French Guiana (France)** (`country:gf`)
  - Tropical rainforest covers almost all of its land; most people live along the coast.
- **Caracas** (`city:caracas`)
  - Venezuela’s capital lies in a mountain valley about 900 m up, cut off from the Caribbean by the Ávila range.
  - Founded in 1567; Simón Bolívar was born here in 1783.
- **Bogotá** (`city:bogota`)
  - Colombia’s capital sits on a high plateau in the Eastern Cordillera, about 2,600 m above sea level.
  - One of the highest capital cities in the world.
- **Lima** (`city:lima`)
  - Founded by Francisco Pizarro in 1535, Lima stands on the coastal desert and almost never sees real rain.
- **Santiago** (`city:santiago`)
  - Founded by Pedro de Valdivia in 1541.
  - El Teniente, south-east of the city near Rancagua, is the world’s largest underground copper mine.
  - Snow-capped Andean peaks over 5,000 m are visible from the city on clear days.
- **Buenos Aires** (`city:buenosaires`)
  - Argentina’s capital lies on the Río de la Plata and is one of the largest metropolitan areas in the Americas.
- **São Paulo** (`city:saopaulo`)
  - The largest city in South America grew rich on coffee in the 19th and early 20th centuries.
  - Its metropolitan area has over 20 million people.
- **Rio de Janeiro** (`city:rio`)
  - Rio de Janeiro was Brazil’s capital from 1763 to 1960 and is famous for Sugarloaf Mountain and Guanabara Bay.
  - The Christ the Redeemer statue on Corcovado was completed in 1931.
  - Rio de Janeiro state produces most of Brazil’s oil, from deep offshore fields.
- **Recife** (`city:recife`)
  - Recife grew in the 16th century as a port for the sugar plantations of north-east Brazil.
  - The Dutch ruled the region from 1630 to 1654.
- **Medellín** (`city:medellin`)
  - Colombia’s second city lies in the Aburrá Valley, about 1,500 m up, with a mild climate year-round.
- **Maracaibo** (`city:maracaibo`)
  - Oil production around the lake took off in the 1920s.
  - The General Rafael Urdaneta Bridge, over 8 km long, crosses the strait.
  - The Catatumbo lightning, south-west of the lake, is one of the most lightning-rich places on Earth.
- **Quito** (`city:quito`)
  - Ecuador’s capital lies in an Andean valley at about 2,850 m, just south of the equator.
  - Its colonial centre was one of the first sites listed by UNESCO, in 1978.
- **La Paz** (`city:lapaz`)
  - La Paz fills a deep canyon at the edge of the Altiplano, at about 3,600 m: the highest seat of government in the world.
  - Tin was mined across the Altiplano, notably around Oruro, and made Bolivia a leading producer in the 20th century.
- **Manaus** (`city:manaus`)
  - The rubber boom paid for the Teatro Amazonas opera house, opened in 1896.
  - A free-trade zone created in 1967 attracted factories to the city.
- **Belém** (`city:belem`)
  - The Ver-o-Peso market is one of the oldest in Brazil.
  - It was a major rubber port during the boom, and Pará is now one of Brazil’s leading cocoa-producing states.
  - Hosted the UN climate conference COP30 in 2025.
- **Salvador** (`city:salvador`)
  - Salvador was Brazil’s first capital (1549–1763) and is a centre of Afro-Brazilian culture.
  - A fungal disease, witches’ broom, devastated Bahian cocoa from 1989 onward.
- **Belo Horizonte** (`city:belohorizonte`)
  - A planned city founded in 1897 as the new capital of Minas Gerais.
  - Minas Gerais is Brazil’s largest coffee-producing state.
- **Porto Alegre** (`city:portoalegre`)
  - The nearby Serra Gaúcha is Brazil’s main wine region, and Rio Grande do Sul makes most of Brazil’s wine.
  - Severe floods hit the city and the state in May 2024.
- **Montevideo** (`city:montevideo`)
  - The Estadio Centenario was built for the first football World Cup in 1930.
- **Asunción** (`city:asuncion`)
  - Founded in 1537, Asunción is one of the oldest cities in South America.
  - Paraguay ranks among the world’s largest soybean exporters.
- **Córdoba** (`city:cordoba`)
  - Its university, founded in 1613, is one of the oldest in the Americas.
- **Mendoza** (`city:mendoza`)
  - Its province makes most of Argentina’s wine, especially Malbec.
- **Santa Marta** (`city:santamarta`)
  - Founded in 1525, Santa Marta is the oldest surviving city founded by the Spanish in Colombia.
  - It lies at the foot of the Sierra Nevada de Santa Marta, the world’s highest coastal mountain range.
  - The Magdalena banana zone south of the city has exported bananas since the early 20th century.
  - Simón Bolívar died near Santa Marta in 1830.
- **Ciudad Guayana** (`city:ciudadguayana`)
  - A planned city founded in 1961 where the Caroní River joins the Orinoco.
- **Georgetown** (`city:georgetown`)
  - St George’s Cathedral is one of the tallest wooden churches in the world.
- **Macapá** (`city:macapa`)
  - The 18th-century São José fortress guarded the mouth of the Amazon.
- **Marabá** (`city:maraba`)
  - Marabá lies near Carajás, one of the largest iron-ore mines in the world.
  - Carajás ore travels by a railway of about 900 km to the port of São Luís.
  - Mining and cattle ranching transformed this part of the Amazon from the 1970s.
- **Iquitos** (`city:iquitos`)
  - Often described as the largest city in the world that cannot be reached by road from the rest of its country.
  - It boomed during the rubber era around 1900.
- **Porto Velho** (`city:portovelho`)
  - Porto Velho grew around the Madeira–Mamoré Railway, built from 1907 to 1912 through rainforest.
  - Two large hydroelectric dams, Santo Antônio and Jirau, were built on the Madeira in the 2010s.
- **Brasília** (`city:brasilia`)
  - Brazil’s capital was built from scratch on the Central Plateau and inaugurated in 1960.
  - It lies at about 1,100 m in the Cerrado savanna.
- **Cuiabá** (`city:cuiaba`)
  - Cuiabá is the gateway to the Pantanal and the capital of Brazil’s biggest farming state.
  - Mato Grosso is Brazil’s leading producer of soybeans and has the largest cattle herd.
- **Curitiba** (`city:curitiba`)
  - A southern Brazilian city known for pioneering bus rapid transit in the 1970s.
- **Rosario** (`city:rosario`)
  - The river ports around Rosario (Gran Rosario) ship most of Argentina’s grain, oilseed meal and vegetable oil exports.
  - The Argentine flag was first raised here in 1812 by Manuel Belgrano.
- **Neuquén** (`city:neuquen`)
  - Neuquén is the hub of Vaca Muerta, one of the world’s largest shale oil and gas formations.
  - Fossils of some of the largest dinosaurs, such as Argentinosaurus, were found in the province.
- **Comodoro Rivadavia** (`city:comodoro`)
  - Oil was found here in 1907 by a crew drilling for water.
- **Punta Arenas** (`city:puntaarenas`)
  - One of the southernmost cities in the world, on the Strait of Magellan.
  - It boomed as a coaling and supply port before the Panama Canal opened in 1914.
  - Sheep farming spread across the Magallanes grasslands from the 1870s.
- **Ushuaia** (`city:ushuaia`)
  - Often called the southernmost city in the world, on the Beagle Channel.
  - It began as a mission and grew around a prison that closed in 1947.
  - Most Antarctic cruise ships sail from here.
- **Puerto Montt** (`city:puertomontt`)
  - Founded in 1853 with German settlers, Puerto Montt is the hub of Chile’s salmon farming.
  - Chile is the world’s second-largest producer of farmed salmon, after Norway.
  - Salmon are not native to South America; after trials in the late 1970s, commercial farming grew fast from the 1980s.
- **Antofagasta** (`city:antofagasta`)
  - It belonged to Bolivia until the War of the Pacific (1879–1884).
  - Escondida, inland from the city, is the world’s largest copper mine by output.
- **Iquique** (`city:iquique`)
  - It was Peruvian until the War of the Pacific (1879–1884).
- **Salta** (`city:salta`)
  - The Train to the Clouds climbs to over 4,000 m.
  - Vineyards at Cafayate are among the highest in the world and are known for Torrontés.
- **Potosí** (`city:potosi`)
  - Founded in 1545 after silver was found in the Cerro Rico, Potosí became one of the largest cities in the world.
  - At about 4,000 m it is one of the highest cities on Earth.
- **Cusco** (`city:cusco`)
  - It lies at about 3,400 m; the city centre is a UNESCO World Heritage Site.
- **Trujillo** (`city:trujillo`)
  - Chan Chan is the largest adobe city of the pre-Columbian Americas.
- **Guayaquil** (`city:guayaquil`)
  - Guayaquil, on the Guayas River, ships most of Ecuador’s bananas and cocoa.
  - Ecuador is the world’s largest banana exporter (early 2020s).
  - Ecuador’s “fine aroma” cocoa made Guayaquil a cocoa port from the 19th century.
  - It is Ecuador’s main seaport and one of its two largest cities, with Quito.
- **Coffee** (`good:coffee`)
  - Coffee was brought to South America in the 18th century and became the region’s most famous crop.
  - Brazil grows over a third of the world’s coffee (early 2020s).
- **Cocoa** (`good:cocoa`)
  - Cacao trees are native to the upper Amazon, where they were first domesticated thousands of years ago.
  - The oldest evidence of cacao use, over 5,000 years old, comes from south-east Ecuador.
  - Today most of the world’s cocoa is grown in West Africa.
- **Sugar** (`good:sugar`)
  - Sugar cane plantations in north-east Brazil were one of the first great plantation export economies of the Americas.
  - Brazil is the world’s largest producer and exporter of sugar.
- **Bananas** (`good:bananas`)
  - Ecuador is the world’s largest banana exporter (early 2020s).
  - Almost all exported bananas are a single variety, the Cavendish.
- **Cut Flowers** (`good:flowers`)
  - Colombia is the world’s second-largest cut-flower exporter, after the Netherlands.
- **Soybeans** (`good:soy`)
  - Brazil is the world’s largest soybean producer and exporter (early 2020s).
  - Argentina is usually the largest exporter of soybean meal and soybean oil.
  - Most soy is used as animal feed and cooking oil.
- **Wheat** (`good:wheat`)
  - Most Argentine wheat is sown in late autumn and winter and harvested around December.
- **Beef** (`good:beef`)
  - Brazil is the world’s largest beef exporter (early 2020s).
  - Refrigerated ships from the late 19th century opened Europe to South American beef.
- **Wool** (`good:wool`)
  - Sheep ranching spread across Patagonia from the late 19th century.
  - Peru is home to most of the world’s alpacas.
  - Vicuña fibre, from a wild Andean relative of the llama, is one of the most expensive in the world.
- **Wine** (`good:wine`)
  - Chile is known for Carménère, a variety rediscovered there in 1994 after being thought lost.
  - Spanish settlers planted the first vineyards in the 16th century for church wine.
- **Yerba Maté** (`good:mate`)
  - Jesuit missions were the first to grow it on plantations, from the late 17th century.
- **Quinoa** (`good:quinoa`)
  - Peru and Bolivia grow most of the world’s quinoa.
  - It tolerates frost, drought and salty soils at over 3,500 m.
  - The UN declared 2013 the International Year of Quinoa.
- **Cashews** (`good:cashews`)
  - The cashew tree comes from north-east Brazil; Portuguese traders spread it to India and Africa in the 16th century.
  - Today most cashews are grown in Africa and Asia.
- **Salmon** (`good:salmon`)
  - Chile is second only to Norway in farmed salmon production.
  - A virus outbreak (ISA) hit the industry hard from 2007.
- **Fishmeal** (`good:fishmeal`)
  - Peru’s anchoveta fishery, fed by the cold Humboldt Current, is one of the largest single-species fisheries on Earth.
  - Most of the catch is ground into fishmeal for fish farms and livestock feed.
- **Timber** (`good:timber`)
  - South America has the largest tropical forests in the world, and big tree plantations further south.
  - Logging and clearing for farms are leading causes of Amazon deforestation.
  - Brazil is the world’s largest exporter of wood pulp.
- **Rubber** (`good:rubber`)
  - The rubber boom (about 1879–1912) made Manaus and Iquitos rich.
  - Seeds taken to Britain in 1876 led to plantations in South-East Asia, which ended the boom.
  - Henry Ford’s Amazon rubber plantation, Fordlândia (founded 1928), failed, partly because of leaf blight.
- **Crude Oil** (`good:oil`)
  - Venezuela has the world’s largest proven oil reserves, and Brazil is South America’s largest producer.
  - Brazil’s deep offshore “pre-salt” fields were discovered in 2006.
  - Guyana became an oil producer in 2019 after large offshore finds.
- **Copper** (`good:copper`)
  - Chile produces roughly a quarter of the world’s mined copper (2024); Peru ranks among the top three, with the DR Congo.
  - Chuquicamata, near Calama, is one of the largest open-pit mines in the world.
- **Iron Ore** (`good:iron`)
  - Brazil is the world’s second-largest iron-ore exporter, after Australia.
  - Carajás in Pará is one of the largest iron-ore mines in the world.
  - Tailings-dam collapses at Mariana (2015) and Brumadinho (2019) in Minas Gerais caused deadly disasters.
- **Bauxite** (`good:bauxite`)
  - Guyana and Suriname were important exporters in the 20th century.
- **Tin** (`good:tin`)
  - Bolivia was one of the world’s leading tin producers for much of the 20th century.
  - Tin is used mostly in solder for electronics.
- **Silver** (`good:silver`)
  - Cerro Rico in Potosí was the largest silver source in the world in the late 16th century.
  - Peru is one of the world’s top silver producers (early 2020s).
- **Lithium** (`good:lithium`)
  - Argentina, Bolivia and Chile together hold about half of the world’s identified lithium resources (USGS, mid-2020s).
  - Chile is the second-largest lithium producer after Australia (mid-2020s).
- **Nitrates** (`good:nitrates`)
  - Control of the nitrate fields was a major cause of the War of the Pacific (1879–1884).
  - The boom ended after synthetic ammonia (the Haber–Bosch process) spread after the First World War.
  - Nitrate deposits are still mined, and Chile is the world’s largest producer of iodine, a by-product.
- **Amazon** (`water:amazon`)
  - It is about 6,400 km long, rising in the Peruvian Andes.
- **Madeira** (`water:madeira`)
  - The Madeira is the largest tributary of the Amazon, formed by the Mamoré and Beni rivers.
  - Its rapids led to the building of the Madeira–Mamoré Railway (1907–1912).
  - Two large hydroelectric dams were built on it in the 2010s.
- **Orinoco** (`water:orinoco`)
  - Its source in the Parima highlands was only reached by an expedition in 1951.
  - Its basin holds the Orinoco Belt, one of the world’s largest oil deposits.
- **Magdalena** (`water:magdalena`)
  - Most Colombians live in its basin.
- **Paraná** (`water:parana`)
  - South America’s second-longest river is a highway for grain barges and a giant source of hydropower.
- **Paraguay** (`water:paraguay`)
  - It falls only very gently, so floodwater drains slowly through the Pantanal.
- **São Francisco** (`water:saofrancisco`)
  - The longest river entirely within Brazil, flowing from Minas Gerais through the dry north-east.
- **Lake Titicaca** (`water:titicaca`)
  - At about 3,810 m, Titicaca is often called the highest navigable lake in the world.
  - In Inca tradition it is the birthplace of the first Inca.
- **Lake Maracaibo** (`water:maracaibo`)
  - Lake Maracaibo is one of the largest lakes in South America and is joined to the sea by a narrow strait.
  - Catatumbo lightning flashes over its south-western shore on most nights.
- **Andes** (`feature:andes`)
  - The longest continental mountain range in the world, running the whole length of western South America.
  - It stretches about 7,000 km from Venezuela to Tierra del Fuego.
  - Aconcagua (about 6,960 m) is the highest peak outside Asia.
- **Atacama Desert** (`feature:atacama`)
  - One of the driest places on Earth; some weather stations have gone years without measurable rain.
- **Altiplano** (`feature:altiplano`)
  - The Altiplano is the largest high plateau outside Tibet, averaging around 3,750 m.
- **Salar de Uyuni** (`feature:uyuni`)
  - The Salar de Uyuni is the largest salt flat in the world, over 10,000 km².
  - The brine beneath the crust contains one of the world’s largest lithium resources.
- **Amazon Basin** (`feature:amazonbasin`)
  - The largest river basin and rainforest on Earth; the wider Amazon rainforest spreads into Brazil, Peru, Colombia, Bolivia, Ecuador, Venezuela, Guyana, Suriname and French Guiana.
  - The basin covers about 7 million km², roughly 40% of South America.
  - Deforestation for cattle ranching and farming is its biggest threat.
- **Guiana Highlands** (`feature:guianahighlands`)
  - Ancient rocks topped by flat-topped table mountains called tepuis.
  - The Guiana Shield is among the oldest rock formations on Earth.
  - Angel Falls drops 979 m from Auyán-tepui.
- **Marajó** (`feature:marajo`)
  - Marajó, at the mouth of the Amazon, is one of the largest river islands in the world, about the size of Switzerland.
  - The Marajoara culture made elaborate painted pottery between about 400 and 1400 CE.
- **Cerrado** (`feature:cerrado`)
  - The Cerrado is South America’s second-largest biome after the Amazon and the most species-rich savanna on Earth.
  - It covers roughly 2 million km² of central Brazil.
  - Since the 1970s much of it has been converted to soybean farms and pasture.
- **Mato Grosso Plateau** (`feature:matogrosso`)
  - It is now Brazil’s leading soybean and cattle region.
  - Highways were cut north through the region from the 1970s.
- **Pantanal** (`feature:pantanal`)
  - The world’s largest tropical wetland, flooded for part of every year.
  - Drought brought record wildfires in 2020 and severe fires again in 2024.
- **Gran Chaco** (`feature:chaco`)
  - Bolivia and Paraguay fought the Chaco War over it from 1932 to 1935.
  - It has had some of the world’s highest rates of forest clearing in recent decades.
- **Patagonia** (`feature:patagonia`)
  - Sheep farming spread here from the 1880s.
  - Rocks in Argentine Patagonia have yielded some of the largest dinosaurs ever found.
- **Southern Patagonian Ice Field** (`feature:icefield`)
  - The Southern Patagonian Ice Field is the largest expanse of ice in the Southern Hemisphere outside Antarctica.
- **Tierra del Fuego** (`feature:tierradelfuego`)
  - Magellan’s expedition (1520) named it “Land of Fire” after the fires of its Indigenous peoples.
- **Port strikes** (`event:port-strike`)
  - A few days’ stoppage can leave ships waiting and cargo piling up.
- **Truckers’ strikes** (`event:truckers-strike`)
  - Most freight in Brazil travels by road, so a truckers’ strike can paralyse the economy.
  - In May 2018 a truckers’ strike over diesel prices lasted around ten days and caused fuel and food shortages.
- **General strikes** (`event:general-strike`)
  - Transport usually stops first, which halts most other activity.
- **Mine strikes** (`event:mining-strike`)
  - A 2017 strike at Escondida, the world’s largest copper mine, lasted 44 days.
  - Mining unions in Chile and Peru are among the strongest in the region.
- **Paraná low water** (`event:parana-low-water`)
  - From 2019 to 2022 drought brought the Paraná to its lowest levels in decades.
  - Barges had to carry lighter loads, and ships left Rosario only partly loaded.
- **Oil industry stoppages** (`event:oil-strike`)
  - Venezuela’s economy depends heavily on oil, so a stoppage in the industry hits everything else.
  - A national strike from December 2002 to February 2003 largely halted the state oil company, PDVSA.
  - Most production comes from Lake Maracaibo and the Orinoco Belt.
- **The Amazon flood pulse** (`event:amazon-flood`)
  - At Manaus the river is typically around 10 m higher at the peak of the flood than at its lowest.
  - Manaus recorded its highest flood in 2021, and record low water in 2023 and again in 2024.
- **La Niña** (`event:la-nina`)
  - The 2010–2011 La Niña caused some of the worst floods in Colombia’s history.
- **El Niño** (`event:el-nino`)
  - Strong events in 1982–83 and 1997–98 caused severe floods on the Peruvian and Ecuadorian coasts.
- **The Pantanal flood** (`event:pantanal-flood`)
  - Dry years are now a concern as well: 2020 brought record fires, and 2024 severe ones.
- **Brazil’s summer rains** (`event:summer-rains`)
  - In south-east Brazil most rain falls between October and March, sometimes in destructive bursts.
  - Heavy rains in January 2022 caused widespread flooding in Minas Gerais.
- **Titicaca high water** (`event:titicaca-high-water`)
  - Very high water in 1986 flooded lakeside areas, including parts of Puno.
  - Most of the lake’s water is lost by evaporation; only a small share drains out via the Desaguadero River.
- **Huaycos** (`event:huaycos`)
  - They are most common in the rainy season and in El Niño years, such as 2017.
- **Andean snowstorms** (`event:andean-snowstorm`)
  - The main Santiago–Mendoza crossing, through the Cristo Redentor tunnel at about 3,200 m, closes regularly in winter.
  - The Transandine Railway over this pass carried trains until 1984.
- **Volcanic ash clouds** (`event:volcanic-ash`)
  - The 2011 Puyehue–Cordón Caulle eruption grounded flights as far away as Buenos Aires and Australia.
  - Chaitén (2008) and Calbuco (2015) also erupted explosively.
- **Patagonian winds** (`event:patagonian-wind`)
  - Patagonia lies in the path of strong westerly winds that blow almost all year.
  - Gusts strong enough to stop a cyclist are common.
- **Caribbean tropical storms** (`event:caribbean-storms`)
  - Tropical Storm Bret caused deadly floods in Venezuela in 1993.
  - Hurricane Iota devastated Colombia’s island of Providencia in 2020.
- **Hurricane Catarina** (`event:catarina`)
  - Hurricane Catarina, in March 2004, was the first hurricane on record in the South Atlantic.
  - Cool water and strong upper winds normally stop hurricanes forming there.
- **Andean earthquakes** (`event:andean-earthquakes`)
  - The Nazca Plate pushing beneath South America makes the Andean countries some of the most earthquake-prone in the world.
  - The 1960 Valdivia earthquake in Chile (magnitude 9.5) is the strongest ever recorded.
  - An earthquake and tsunami in 1746 destroyed Lima’s port, Callao.
  - Caracas was badly damaged by an earthquake in 1967.
- **Serra do Mar landslides** (`event:serra-landslides`)
  - Landslides in the mountains near Rio de Janeiro in January 2011 killed over 900 people.
  - Landslides struck the São Paulo coast at São Sebastião in February 2023.
  - The first railway up the escarpment to São Paulo used cable-hauled inclines.
- **Export taxes** (`event:export-taxes`)
  - Chile introduced a new royalty on large copper mines in 2023.
