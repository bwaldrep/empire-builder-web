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

---

# North America pack

Same rules as South America: the atlas (`src/content/north-america/atlas.ts`) uses only
well-established facts, rounds and dates volatile figures, invents no statistics, leaves out
anything the author was unsure of, and keeps political wording neutral (e.g. the Belize–Guatemala
dispute is stated as a dispute; Denali is given with its other name, Mount McKinley).
Sections NA-A and NA-B are a complete extract of the atlas (walk `atlas`, print every `stats`
row, then every sentence with a digit or a ranking word). It had an independent fact-check
pass in December 2026 (log below); NA-A and NA-B show the text after that pass.

## NA. Fact-check review log (December 2026)

Verdicts: ✅ verified · ✏️ corrected · ⚠️ softened · ❌ removed (same scheme as the South America log).
Method: web search was used for the items most likely to have changed recently (US official-language
order, Denali/Mount McKinley naming, the Union Pacific–Norfolk Southern merger review, potash export
routes, Prudhoe Bay vs Cantarell). Everything else was checked against standard references (Britannica,
USGS, USDA/NASS, Statistics Canada, INEGI, US Census, NOAA/NHC/NWS, Environment Canada, UNESCO,
national statistics offices) from the reviewer's own knowledge; those are marked "(K)" and are worth a
spot check when the network allows. All 174 entries and all 30 event cards were read.

### NA. Summary counts

| Verdict | Count |
|---|---|
| ✅ verified (no change) | about 470 sentences and 29 of 30 stats (spot list below) |
| ✏️ corrected | 20 (19 atlas sentences/stats + 1 event-card text) |
| ⚠️ softened | 8 |
| ❌ removed | 0 |

### NA. Corrections and softenings

| Entry | Old | New | Verdict | Source |
|---|---|---|---|---|
| `country:us` subtitle | Main language: English | Official language: English, designated by executive order in 2025 (no federal law names one) | ✏️ | Executive Order 14224, signed 1 Mar 2025 (90 FR 11363, 6 Mar 2025); no federal statute names an official language |
| `country:us` summary | 50 states … "plus Alaska in the north-west" | "with Alaska in the north-west and Hawaii in the Pacific" (Alaska is one of the 50; Hawaii was missing) | ✏️ | wording |
| `country:us` | economy largest in the world for over a century | "measured at market exchange rates" (China is larger at purchasing-power parity since the mid-2010s) | ⚠️ | IMF WEO (K) |
| `country:mx` subtitle | Spanish and dozens of Indigenous languages are recognised national languages | "No official language in law: Spanish and 68 Indigenous languages are recognised national languages" | ✏️ | Ley General de Derechos Lingüísticos de los Pueblos Indígenas (2003); INALI catalogue, 68 language groups (K) |
| `country:mx` | lost about half its territory "after the war of 1846–1848" | "through the annexation of Texas and the war of 1846–1848" (Texas, ~a third of the loss, went in 1836/1845) | ✏️ | Britannica, "Mexican-American War" (K) |
| `city:chicago` | all six of the largest freight railways | dated "(the Class I railways, mid-2020s)": BNSF, UP, CSX, NS, CN, CPKC all reach Chicago ✅. A UP–NS merger is under STB review (revised application accepted 2026; no decision on the merits yet) — if approved the count becomes five | ✏️ (date) | STB decisions in FD 36873 (Jan 2026 and later, 2026) |
| `city:dallas` | Fort Worth "kept its stockyards for a century" | "later grew a large stockyards and meat-packing district" (stockyards opened c. 1887–1890; big packing houses closed by 1971) | ⚠️ | Fort Worth Stockyards National Historic District (K) |
| `city:calgary` | Canadian Pacific has its headquarters here | "CPKC (Canadian Pacific Kansas City)" — name since the April 2023 merger | ✏️ | CPKC (K) |
| `city:washington` | founded in 1790 | site "chosen in 1790" (Residence Act, July 1790; city laid out 1791) | ✏️ | Britannica, "Washington, D.C." (K) |
| `city:anchorage` | airport "halfway between Asia and the US" | "on the air routes between Asia and the rest of North America" | ⚠️ | wording (Alaska is in the US) |
| `city:prudhoebay` | largest oil field in North America | "largest oil field in the United States" — Mexico's Cantarell is estimated at ~35 bn bbl original oil in place vs ~25 bn for Prudhoe | ✏️ | Alaska DEC Prudhoe Bay fact sheet; Pemex-affiliated AAPG abstract (2002) on Cantarell |
| `city:yellowknife` | its whole population was evacuated (2023) | "almost all of its people" (a few hundred stayed) | ⚠️ | GNWT evacuation, Aug 2023 (K) |
| `city:halifax` | about a million immigrants through Pier 21 | "nearly a million" | ✏️ | Canadian Museum of Immigration at Pier 21 (K) |
| `city:stjohns` | Marconi "received" the first transatlantic signal | "reported receiving" (the 1901 reception was never independently confirmed) | ⚠️ | Britannica, "Guglielmo Marconi" (K) |
| `city:thompson` | one of the largest cities in northern Manitoba | "the largest city in northern Manitoba" | ✏️ | Statistics Canada 2021 census (~13,000) (K) |
| `city:merida` | Tren Maya "opened in 2023" | "whose first sections opened in 2023" (opened in stages Dec 2023–2025) | ✏️ | Gobierno de México / Tren Maya (K) |
| `good:coffee` | coffee taxes "paid for" railways and public buildings | "helped pay for" | ⚠️ | Costa Rica National Theatre tax ✅; railways also financed by loans (K) |
| `good:wine` | Spanish missionaries planted the first vineyards in Mexico and California | "Spanish settlers and missionaries" (first Mexican vines were ordered by Cortés's government in the 1520s; California's by Franciscan missions) | ✏️ | Britannica, "wine" / Casa Madero history (K) |
| `good:potash` | most exports go by rail to Pacific ports | "About half of Canada's potash goes by rail to the United States; most overseas shipments go by rail to Pacific ports such as Vancouver" | ✏️ | Natural Resources Canada, Potash facts (US 53% of exports); Canpotex (Neptune terminal, Vancouver; Portland, Oregon) |
| `water:columbia` | "A 1964 treaty" | "The Columbia River Treaty …, in force since 1964" (signed 1961, ratified 1964) | ✏️ | Government of Canada / US State Dept (K) |
| `feature:alaskarange` detail + stat | "Denali, also known as Mount McKinley" | Denali, about 6,190 m; officially Mount McKinley for the US federal government since 2025; Alaska and the national park still use Denali. Stat: "Denali (Mount McKinley)" | ✏️ | Executive Order 14172 (20 Jan 2025); Interior Secretarial Order 3424 (14 Feb 2025); GNIS |
| `feature:canadianshield` | rocks "near" Great Slave Lake ~4 bn years | "north of Great Slave Lake" (Acasta Gneiss, ~300 km north of Yellowknife, ~4.0 Ga) | ✏️ | GSC / Bowring & Williams 1999 (K) |
| `feature:coloradoplateau` | "Much of the plateau" is in the Navajo Nation | "A large part" (~a fifth) | ⚠️ | (K) |
| `feature:chihuahuan` | the largest desert in North America | "usually described as" (Great Basin is larger by some boundaries) | ⚠️ | WWF ecoregions; Britannica (K) |
| `feature:florida` | "Its highest point" ~105 m (entry is the peninsula) | "Florida's highest point, Britton Hill in the Panhandle" — the peninsula itself tops out lower | ✏️ | USGS elevations of US states (K) |
| `event:arctic-cold` | lowest temperature recorded in North America, −63 °C Snag 1947 | "in mainland North America …; only the Greenland ice sheet has been colder" (−69.6 °C, Klinck, Dec 1991) | ✏️ | WMO Weather and Climate Extremes Archive (2020 ruling) (K) |
| `event:atlantic-hurricanes` | Fiona most intense storm to make landfall in Canada | "by air pressure" (931.6 hPa; post-tropical at landfall) | ✏️ | Environment and Climate Change Canada (K) |
| event card 1018 text | "below −40°" | "below −40 °C" | ✏️ | units consistency |

### NA. Lower-confidence claims flagged by the author

| Entry | Claim | Verdict | Note / source |
|---|---|---|---|
| `event:rail-blockades` | 2019 CNTE blockade in Michoacán "several weeks" | ✅ | blockades ran about mid-January to early February 2019, roughly three to four weeks (K) |
| `city:panamacity` | Panamá Viejo first European settlement on the Pacific coast of the Americas | ✅ | UNESCO World Heritage listing of Panamá Viejo (founded 15 Aug 1519) (K) |
| `city:septiles` | bay open to ships through the winter | ✅ | Port of Sept-Îles operates year-round (K) |
| `city:halifax` | about a million immigrants | ✏️ | "nearly a million" |
| `feature:chihuahuan` | largest desert in North America | ⚠️ | "usually described as" |
| `feature:sierramadre` | only one railway crosses it | ✅ | the Chihuahua–Pacific is the only rail crossing of the Sierra Madre Occidental (K) |
| `city:ciudaddelcarmen` | Cantarell began production 1979 | ✅ | Pemex, first production June 1979 (K) |
| `event:arctic-cold` | ice fog below about −35 °C | ✅ | NWS Fairbanks: ice fog is common below about −30 to −40 °C; "about" covers it (K) |
| `event:lake-effect-snow` | about 2 m in Nov 2014 | ✅ | NWS Buffalo: up to ~88 in (2.2 m) (K) |
| `city:toronto` | CN Tower tallest free-standing structure for over 30 years | ✅ | 1975/76 to 2007 (overtaken by Burj Khalifa under construction) (K) |
| `good:potash` | most exports by rail to Pacific ports | ✏️ | see above |
| `feature:isthmus` | ~3 million years ago | ✅ | O'Dea et al. 2016 (~2.8 Ma); "usually dated" already signals the debate (K) |

### NA. Items specifically requested in the brief

- **US official language** — ✏️ see table; wording is factual and neutral (order exists; no statute). Litigation over the order was not checked.
- **Chicago "all six" Class I** — ✅ for 2023–2026 (BNSF, UP, CSX, NS, CN, CPKC); dated. Watch the UP–NS merger.
- **Montreal vs Toronto** — ✅ Montreal "second-largest city of Canada", Ville-Marie 1642, largest mainly French-speaking city in the Americas, CN HQ (CP left for Calgary in 1996), aerospace (Bombardier, Bell, Pratt & Whitney Canada, CAE); Toronto largest city, financial centre, 46.6% immigrants (2021 census) = "almost half". Montreal is the board's major city for geometry reasons only (disclosed below).
- **Spelling** — English forms used consistently: Montreal, Quebec, Quebec City; French official names kept for Sept-Îles, Lac-Mégantic, Sainte-Marthe-sur-le-Lac. Spanish names have their accents (Mérida, Mazatlán, Yucatán, Michoacán, Popocatépetl, Citlaltépetl, Parícutin, Río Bravo, Chichén Itzá, Gatún, Laguna de Términos, Rarámuri, Copán, Limón, Tacaná, León, Nuevo León, Ciudad Juárez, Puerto Cortés, San José). No errors found. "Gulf of Mexico" is kept as the international name (US federal usage changed to "Gulf of America" in 2025 under EO 14172); "Tenochtitlan" without accent is standard English.
- **Capitals and languages** — all 10 country subtitles ✅ (Ottawa; Washington, D.C.; Mexico City; Guatemala City; Belmopan; San Salvador; Tegucigalpa; Managua; San José; Panama City). Canada English and French; Guatemala Spanish plus 21–22 Mayan languages ("over 20"); Belize English; others Spanish.
- **Event cards (events.ts)** — all 30 names/texts ✅ against their atlas entries; dates in the atlas events: Winnipeg General Strike 15 May–25/26 Jun 1919, ~30,000, Bloody Saturday 21 Jun ✅; Aug 2024 CN/CPKC simultaneous lockout ended by federal referral to the CIRB ✅; 1927 flood and 1928 Flood Control Act ✅; 1993 ✅ (2011 not mentioned); Popocatépetl reawakening Dec 1994, ~70 km SE, ~5,400 m ✅; Mitch 1998 >10,000 dead ✅; Eta (3 Nov) and Iota (16 Nov) 2020 ✅; Gilbert 1988, Wilma 2005 ✅; Galveston 1900, Katrina 2005, Harvey 2017 (max ~1.5 m) ✅; Hazel 1954 (81) ✅; Sandy 2012 ✅; 1985/2017 Mexico 19 September ✅; SASMEX public alerts from 1993 ✅; Cascadia 26 Jan 1700 ✅; Northridge 1994 ✅.
- **Panama Canal** — opened 15 Aug 1914 ✅; ~80 km (ACP; ~82 km deep-water to deep-water) ✅; locks lift ~26 m to Gatún Lake ✅; French attempt 1881–1889 ✅; Neopanamax locks June 2016 ✅; 2023–24 drought transit limits ✅; handed over 31 Dec 1999 ✅.
- **Alaska/Yukon** — purchase 1867 ✅; Anchorage 1914–15 ✅; 1964 Mw 9.2 strongest in North America ✅ (USGS); Fairbanks gold 1902 ✅; Prudhoe 1968 ✏️; TAPS 1977, ~1,290 km ✅; Dalton Highway ✅; Bonanza Creek Aug 1896 ✅; WP&YR 1898–1900 ✅; Dawson capital until 1953 ✅; Yukon River ~3,190 km ✅; sternwheelers to the mid-1950s ✅; Galena 2013 ✅; Nenana Ice Classic since 1917 ✅; Merbok Sept 2022 ✅; Snag −63.0 °C 3 Feb 1947 ✏️ (scope).

### NA. Spot list of other verified items (✅, all (K) unless noted)

Populations: Canada 36.99 M (2021), US 331.4 M (2020), Mexico 126.0 M (2020), Guatemala 14.9 M (2018 census; current estimates ~18 M — the census figure is labelled as such), Belize 397,000 (2022), El Salvador 6.03 M (2024). Areas: Canada 9.98 M km², US 9.83 M, Mexico 1.96 M, Nicaragua 130,400 km². Lengths/heights: Mississippi ~3,730 km, Missouri ~3,770 km (longest in North America, USGS), Ohio ~1,580, Columbia ~2,000, Colorado ~2,330, Rio Grande ~3,030, Mackenzie ~1,740 main stem, Yukon ~3,190; Lake Nicaragua ~8,260 km²; Rockies ~4,800 km; Elbert 4,401 m; Rainier 4,392; Whitney 4,421; Mitchell 2,037; Orizaba ~5,636; Waddington 4,019; Hudson Bay ~1.23 M km²; Baja ~1,250 km; Death Valley −86 m; Grand Canyon ~1.8 km; Britton Hill 105 m; AT ~3,500 km; Cascade Tunnel 12.5 km. History: CPR 1885, BC 1871; Promontory 1869; independence 1810/1821; railway concessions 1997–99; Belize 1973/1981, Hattie 1961; dollarisation El Salvador 2001; O. Henry 1904; Managua 1931/1972, capital 1852; Costa Rica army 1948/1949, Limón railway 1890, National Theatre 1897; Panama 1903, railroad 1855; Mexico City 1521, 2,240 m, >20 M; LA 1781, SP 1876/Santa Fe 1885; Seattle Klondike, Boeing 1916; Union Stock Yards 1865–1971; Ville-Marie 1642; New Amsterdam 1664; Erie Canal 1825; Dallas railways 1872–73; BNSF HQ Fort Worth; Atlanta Terminus 1837, 1864, MLK 1929; Vancouver CPR 1887; Calgary 1875/1883; CN Tower 1976; SF 1849/1906/1937; Denver 1858, Cheyenne 1870, Moffat 1928; Highland Park 1913; Union Station 1907; Spindletop 1901; Ship Channel 1914; New Orleans 1718/1803; Katrina ~80% flooded; Miami 1896, Key West 1912, 1935; Fundidora 1900; Guatemala City 1776; Panamá Viejo 1519, Morgan 1671; Victoria 1843; Prince Rupert 1914; Fort McMurray 2016 ~88,000; potash found 1943, Nutrien; Regina 1882, RCMP Depot; Winnipeg CPR 1881, Floodway 1962–68; Thompson 1956–57; Churchill 1929, washout 2017, reopened 2018; Sudbury ~1.85 Ga, 1883, regreening from 1978; Quebec 1608, UNESCO 1985; QNS&L 1954; Halifax 1917; Corner Brook mill 1925, Newfoundland Railway to 1988; Cape Spear; Newfoundland 1949; SLC 1847; Elko 1868, Carlin Trend; Nevada ~70%+ of US gold; PRB; Duluth–Superior; Omaha UP 1865; Wichita; Lubbock, Holly 1936; Memphis 1968, FedEx; U.S. Steel 1901 first billion-dollar company; Atlantic & St. Lawrence RR 1853; Disney 1971, greening 2005; Ford Hermosillo 1986; ChePe 1961, 86 tunnels; Zacatecas 1546, UNESCO 1993, battle 1914; Veracruz 1519, railway 1873; Cantarell 1979; Mérida 1542; Chicxulub 66 Ma; Chiapas top coffee state; corn ~9,000 years; United Fruit 1899; maple 40:1, heist 2011–12; tequila DOC Jalisco + parts of Guanajuato, Michoacán, Nayarit, Tamaulipas; Bristol Bay sockeye; canneries from 1864; lumber dispute from 1982; US top oil producer since 2018 (EIA); oil sands ~97% of Canada's reserves; Lac-Mégantic 47; US coal peak 2008; Mesabi; Cananea 1906; Spanish dollar legal tender to 1857; Auto Pact 1965, NAFTA 1994, USMCA 2020; Mississippi ~41% of the lower 48; Rock Island 1856; Lewis and Clark 1804–06; Cartier 1535; Seaway 1959; Victoria Bridge 1859; Grand Coulee 1942; Hoover 1936; Compact 1922; 1944 treaty; Mackenzie 1789; Lake Ontario records 2017/2019; Lake Winnipeg >400 km; spiral tunnels 1909; St. Helens 18 May 1980; Hudson 1610, HBC 1670; Great Lakes ~a fifth of world fresh surface water; Horseshoe Curve 1854; Old River 1963; Parícutin 1943; isthmus ~3 Ma; 2002/2023/2024 port disputes; 1877, 1894; Feb 2020 blockades; Lytton 30 Jun 2021 (49.6 °C on 29 Jun); 2023 Canada fire season; Missouri 2011, Nebraska Mar 2019; Ohio 1937; Red River 1950, 1997, 1968; Sainte-Marthe-sur-le-Lac 27 Apr 2019; Vanport 30 May 1948, 15 dead; Children's Blizzard 12 Jan 1888; 1886–87 winter; Wellington 1 Mar 1910 (96), Rogers Pass 4 Mar 1910 (58), Connaught 1916; Chicago 30 Jan 2019 (−30 °C); Texas Feb 2021; 2011 Super Outbreak (~360 tornadoes); EF scale; Smoot–Hawley 1930; Section 232 tariffs 2018, lifted for Canada/Mexico May 2019; 2025 tariff rounds.

### NA. Notes for the lead

- **Supply assignments** (report only, not changed): no assignment is outright wrong. Weakest: `churchill` supplies wheat (an export port, not a growing area; grain shipments there have been intermittent since the 2010s); `managua` supplies coffee (coffee is in the northern highlands, as its own atlas text says); `belizecity` bananas (Belize's banana belt is in the south, and sugar is its larger farm export); `guadalajara` avocados (Michoacán dominates; acceptable as the nearest city on the board, and the atlas says so); `cornerbrook` lumber (its industry is newsprint/paper). Subtitles of `good:gold` (Ontario) and `good:nickel` (Labrador) name regions with no supplying city on the board — fine as geography, but a player may look for them.
- **Recommended removals:** none needed after the corrections above.
- **Watch list (volatile):** UP–NS merger (Chicago "all six"); US official-language order litigation; Denali/Mount McKinley naming; Guatemala's next census; CN/CPKC labour situation.

### NA. Sources

- Executive Order 14224, "Designating English as the Official Language of the United States", 90 FR 11363 (6 Mar 2025).
- Executive Order 14172, "Restoring Names That Honor American Greatness", 90 FR 8629 (31 Jan 2025); Interior Secretarial Order 3424 (14 Feb 2025).
- Surface Transportation Board, Union Pacific–Norfolk Southern control proceeding FD 36873, decisions of Jan 2026 and later 2026.
- Natural Resources Canada, "Potash facts"; Canpotex terminal information (Neptune, Vancouver; Portland, Oregon).
- Alaska DEC Prudhoe Bay fact sheet (~25 bn bbl original oil in place); AAPG 2002 abstract on Cantarell (~35 bn bbl).
- Reference works consulted from knowledge (not re-fetched in this pass): Britannica; USGS (earthquake catalogue, MCS); USDA NASS; EIA; Statistics Canada; INEGI; US Census; NOAA/NHC/NWS; ECCC; WMO extremes archive; UNESCO World Heritage List.

## NA. Corrections made by the author before release

- Chicago: “six of the seven largest freight railways” → “all six” (the 2023 Canadian Pacific–Kansas City
  merger left six Class I railways, all of which reach Chicago).
- Pittsburgh: U.S. Steel was incorporated in New Jersey by J. P. Morgan's syndicate, so “formed here” was
  changed to “formed around Carnegie's company and based in Pittsburgh”.
- Veracruz: a height figure for the Cumbres de Maltrata climb was removed (not sure of the number).
- Toronto: “about half born outside Canada” → “almost half” (2021 census: just under half).

## NA. Lower-confidence claims flagged by the author

- `event:rail-blockades` — the length of the 2019 teachers' union rail blockade in Michoacán is
  given only as “several weeks”.
- `city:panamacity` — “first European settlement on the Pacific coast of the Americas” (widely
  stated for Panamá Viejo, 1519).
- `city:septiles` — “its deep bay stays open to ships through the winter”.
- `city:halifax` — “about a million immigrants” through Pier 21 (sources say “nearly one million”).
- `feature:chihuahuan` — “the largest desert in North America” (the usual claim; some sources rank
  the Great Basin Desert by different boundaries).
- `feature:sierramadre` — “only one railway crosses it” (the Chihuahua–Pacific).
- `city:ciudaddelcarmen` — Cantarell “began production in 1979” (some sources give 1979–1981 for full production).
- `event:arctic-cold` — ice fog “below about −35 °C” (sources give −30 to −40 °C).
- `event:lake-effect-snow` — “about 2 m” in November 2014 (local maxima reported up to about 2.2 m).
- `city:toronto` — CN Tower tallest free-standing structure “for over 30 years” (1976–2007).
- `good:potash` — “most exports go by rail to ports on the Pacific coast”.
- `feature:isthmus` — closure “usually dated to about 3 million years ago” (some researchers argue earlier).

## NA. Deliberate map simplifications (not facts — game geometry)

- Albers equal-area conic projection (standard parallels 20°N and 60°N, origin 40°N 100°W) onto a
  58 × 73 lattice; one milepost step is about 128 km. About 1,400 land mileposts.
- Vancouver Island is moved about 1° west and the British Columbia coast behind it pushed inland so
  the island survives the sea moat and the Strait of Georgia ferry has water to cross.
- Lakes Superior, Michigan, Huron, Great Slave and Great Bear are holes in the land (no crossing);
  Lakes Erie, Ontario, Winnipeg, Great Salt Lake and Nicaragua are drawn as lake crossings (+3).
- James Bay, the Florida peninsula and the Central American isthmus are slightly widened so they
  read at lattice resolution.
- Chicago and Victoria snap 1.7 and 1.9 units from their projected positions.
- Montreal, not Toronto, is the Canadian major city: Toronto's 7-milepost cluster does not fit between
  Lakes Huron, Erie and Ontario at this resolution (see docs/CONTENT.md).
- Only 7 ferries; coastal shipping, Hawaii, the Arctic islands and the Caribbean islands are not on the board.
- Country borders follow the lines administered in practice at lattice resolution. Region names are game regions.

Geometry verdict (Dec 2026 review): these are disclosed simplifications, not factual claims; no change.

### NA-A. Every numeric stat (atlas `stats`)

| Entry | Stat | Value | As of |
|---|---|---|---|
| Canada (`country:ca`) | Population | about 37 million | 2021 census |
| Canada (`country:ca`) | Area | about 10 million km² |  |
| United States (`country:us`) | Population | about 331 million | 2020 census |
| United States (`country:us`) | Area | about 9.8 million km² |  |
| Mexico (`country:mx`) | Population | about 126 million | 2020 census |
| Mexico (`country:mx`) | Area | about 2 million km² |  |
| Guatemala (`country:gt`) | Population | about 15 million | 2018 census |
| Belize (`country:bz`) | Population | about 400,000 | 2022 census |
| El Salvador (`country:sv`) | Population | about 6 million | 2024 census |
| Nicaragua (`country:ni`) | Area | about 130,000 km² |  |
| Mississippi (`water:mississippi`) | Length | about 3,700 km |  |
| Missouri (`water:missouri`) | Length | about 3,800 km |  |
| Ohio (`water:ohio`) | Length | about 1,600 km |  |
| Columbia (`water:columbia`) | Length | about 2,000 km |  |
| Colorado (`water:colorado`) | Length | about 2,300 km |  |
| Rio Grande / Río Bravo (`water:riogrande`) | Length | about 3,000 km |  |
| Mackenzie (`water:mackenzie`) | Length | about 1,700 km (main stem from Great Slave Lake) |  |
| Yukon (`water:yukon`) | Length | about 3,200 km |  |
| Lake Nicaragua (`water:nicaragua`) | Area | about 8,000 km² |  |
| Rocky Mountains (`feature:rockies`) | Length | about 4,800 km |  |
| Rocky Mountains (`feature:rockies`) | Highest peak | Mount Elbert, about 4,400 m |  |
| Alaska Range (`feature:alaskarange`) | Highest peak | Denali (Mount McKinley), about 6,190 m |  |
| Cascade Range (`feature:cascades`) | Highest peak | Mount Rainier, about 4,390 m |  |
| Sierra Nevada (`feature:sierranevada`) | Highest peak | Mount Whitney, about 4,420 m |  |
| Hudson Bay (`feature:hudsonbay`) | Area | about 1.2 million km² |  |
| Appalachian Mountains (`feature:appalachians`) | Highest peak | Mount Mitchell, about 2,040 m |  |
| Baja California (`feature:baja`) | Length | about 1,200 km |  |
| Trans-Mexican Volcanic Belt (`feature:volcanicbelt`) | Highest peak | Pico de Orizaba, about 5,600 m |  |
| Panama Canal (`feature:panamacanal`) | Length | about 80 km |  |
| Popocatépetl (`event:popocatepetl`) | Height | about 5,400 m |  |

### NA-B. Text claims with numbers, dates or superlatives

Every summary or detail sentence that contains a figure, a year or a ranking word (the auto-generated “On this board it supplies …” lines are omitted).

- **Canada** (`country:ca`)
  - The second-largest country in the world by total area, stretching from the Atlantic to the Pacific and north into the Arctic.
  - Most Canadians live within a few hundred kilometres of the border with the United States.
  - British Columbia joined Canada in 1871 on the promise of a railway to the Pacific; the Canadian Pacific Railway was completed in 1885.
  - A leading exporter of crude oil, potash, softwood lumber and wheat.
- **United States** (`country:us`)
  - A federal republic of 50 states, spanning the middle of the continent from the Atlantic to the Pacific, with Alaska in the north-west and Hawaii in the Pacific.
  - The first transcontinental railroad was completed at Promontory Summit, Utah, in 1869.
  - Alaska was bought from the Russian Empire in 1867.
  - It has the longest railway network of any country, almost all of it used for freight.
  - Its economy has been the largest in the world, measured at market exchange rates, for over a century.
- **Mexico** (`country:mx`)
  - The most populous Spanish-speaking country in the world, between the United States and Central America.
  - Won independence from Spain in 1821, after a war that began in 1810.
  - Lost about half of its territory to the United States through the annexation of Texas and the war of 1846–1848.
  - The world’s largest silver producer, and a major exporter of cars, electronics, avocados and oil.
  - Most of its freight railways were handed to private operators under long-term concessions in the late 1990s.
- **Guatemala** (`country:gt`)
  - The most populous country in Central America and a heartland of ancient Maya civilisation.
- **Belize** (`country:bz`)
  - It was renamed Belize in 1973 and became independent in 1981.
  - The capital moved inland from Belize City to the new town of Belmopan after Hurricane Hattie in 1961.
- **El Salvador** (`country:sv`)
  - The smallest country in mainland Central America and the only one without a Caribbean coastline.
  - It is also the most densely populated country in Central America.
  - Coffee dominated its economy from the late 19th century.
  - It adopted the US dollar as its currency in 2001.
- **Honduras** (`country:hn`)
  - The writer O. Henry coined the phrase “banana republic” in 1904 in stories inspired by his time in Honduras.
  - US fruit companies built railways and ports along the north coast in the early 20th century to ship bananas.
  - Hurricane Mitch devastated the country in 1998.
- **Nicaragua** (`country:ni`)
  - The largest country in Central America by area, with a long, thinly populated Caribbean coast.
  - Managua was largely destroyed by an earthquake in 1972.
- **Costa Rica** (`country:cr`)
  - It abolished its army in 1948, and the 1949 constitution kept it abolished.
  - Coffee grown around San José was its first great export, from the 19th century.
  - The railway from San José to the Caribbean port of Limón, finished in 1890, led to banana plantations along the line.
- **Panama** (`country:pa`)
  - It separated from Colombia in 1903.
  - The Panama Railroad across the isthmus was completed in 1855, during the California gold rush.
  - The United States built the canal, which opened in 1914, and handed it to Panama at the end of 1999.
- **Mexico City** (`city:mexicocity`)
  - The Spanish built their colonial capital on its ruins after 1521.
  - It lies about 2,240 m above sea level, and its metropolitan area has over 20 million people.
- **Los Angeles** (`city:losangeles`)
  - Los Angeles grew from a small Spanish settlement founded in 1781 into the second-largest city in the United States.
  - The arrival of the Southern Pacific and Santa Fe railways in the 1870s and 1880s set off a land boom.
  - The neighbouring ports of Los Angeles and Long Beach form the busiest container port complex in the United States.
- **Seattle** (`city:seattle`)
  - It boomed as the supply port for the Klondike gold rush in 1897–1898.
  - Boeing was founded here in 1916, and its big assembly plants are just north and south of the city.
- **Chicago** (`city:chicago`)
  - All six of the largest North American freight railways (the Class I railways, mid-2020s) reach the city.
  - Its Union Stock Yards, open from 1865 to 1971, were once the largest in the world.
- **Montreal** (`city:montreal`)
  - Founded as Ville-Marie in 1642, it is the largest mainly French-speaking city in the Americas.
- **New York** (`city:newyork`)
  - Founded by the Dutch as New Amsterdam, it was taken by the English and renamed in 1664.
  - The Erie Canal, opened in 1825, linked the Hudson to the Great Lakes and made New York the nation’s leading port.
  - Its metropolitan area has around 20 million people.
- **Dallas–Fort Worth** (`city:dallas`)
  - Dallas boomed after two railways crossed there in the early 1870s.
  - Fort Worth was a stop on the cattle drives of the 1860s–1880s and later grew a large stockyards and meat-packing district.
  - BNSF Railway, one of the largest freight railways in North America, has its headquarters in Fort Worth.
- **Atlanta** (`city:atlanta`)
  - Atlanta began in 1837 as Terminus, the end point of a railway into the interior of Georgia.
  - It became a key rail junction and supply centre of the Confederacy and was burned by Union troops in 1864.
  - Martin Luther King Jr. was born here in 1929.
  - Its airport is one of the busiest passenger airports in the world.
- **Vancouver** (`city:vancouver`)
  - Vancouver grew up as the Pacific terminus of the Canadian Pacific Railway, which reached it in 1887.
  - The Port of Vancouver is the largest port in Canada.
- **Calgary** (`city:calgary`)
  - Calgary began as a police fort in 1875 and grew after the Canadian Pacific Railway arrived in 1883.
- **Toronto** (`city:toronto`)
  - It is one of the most diverse cities in the world: almost half of its people were born outside Canada.
  - The CN Tower, finished in 1976, was the world’s tallest free-standing structure for over 30 years.
- **San Francisco** (`city:sanfrancisco`)
  - San Francisco grew from a small settlement into a city almost overnight in the California gold rush of 1849.
  - An earthquake and fire destroyed much of the city in 1906.
  - The Golden Gate Bridge opened in 1937.
- **Denver** (`city:denver`)
  - The “Mile High City” sits about 1,600 m above sea level where the Great Plains meet the Rocky Mountains.
  - It was founded in 1858 during the Pike’s Peak gold rush.
  - When the first transcontinental railroad passed it by, local businessmen built their own line to meet it at Cheyenne in 1870.
  - The Moffat Tunnel, opened in 1928, takes trains under the Continental Divide west of the city.
- **Phoenix** (`city:phoenix`)
  - Arizona is the leading copper-mining state of the United States.
  - Summer temperatures regularly pass 40 °C.
- **Minneapolis** (`city:minneapolis`)
  - Minneapolis grew around St. Anthony Falls, the only great waterfall on the Mississippi.
  - The falls powered the flour mills that made it the flour-milling capital of the world in the late 19th century.
  - Minnesota is one of the leading soybean and corn states.
- **Detroit** (`city:detroit`)
  - Henry Ford introduced the moving assembly line at his Highland Park plant in 1913.
  - The Ambassador Bridge to Windsor, Ontario, is one of the busiest crossings on the US–Canada border.
- **Washington, D.C.** (`city:washington`)
  - Washington’s site on the Potomac River was chosen in 1790 for a purpose-built federal capital.
  - Union Station opened in 1907.
  - It lies on the Northeast Corridor, the busiest passenger railway in the United States.
- **Houston** (`city:houston`)
  - The Spindletop gusher near Beaumont in 1901 started the Texas oil boom.
  - The Houston Ship Channel, opened in 1914, brought ocean ships to the city.
- **New Orleans** (`city:neworleans`)
  - New Orleans was founded by the French in 1718 near the mouth of the Mississippi.
  - The United States bought it with the Louisiana Purchase in 1803.
  - Hurricane Katrina flooded most of the city in 2005.
- **Miami** (`city:miami`)
  - Miami was incorporated in 1896, the year Henry Flagler’s Florida East Coast Railway arrived.
  - Flagler later carried the railway across the sea to Key West in 1912; a hurricane wrecked it in 1935.
  - It is the busiest cruise port in the world.
- **Monterrey** (`city:monterrey`)
  - Its steelworks, founded in 1900, was the first integrated steel mill in Latin America.
- **Guadalajara** (`city:guadalajara`)
  - Guadalajara, Mexico’s second-largest metropolitan area, is the home of mariachi music.
  - Jalisco is one of Mexico’s leading avocado-growing states, after Michoacán.
- **Guatemala City** (`city:guatemalacity`)
  - The largest city in Central America lies in a highland valley ringed by volcanoes.
  - The capital moved here in 1776 after earthquakes wrecked the old capital, now called Antigua Guatemala.
  - It lies about 1,500 m above sea level.
- **Panama City** (`city:panamacity`)
  - The first city, founded in 1519, was the first European settlement on the Pacific coast of the Americas.
  - After the pirate Henry Morgan sacked it in 1671, it was rebuilt a few kilometres away.
- **Anchorage** (`city:anchorage`)
  - Anchorage began in 1914–1915 as a tent camp for workers building the Alaska Railroad.
  - The 1964 Good Friday earthquake, magnitude 9.2, was the strongest ever recorded in North America.
  - Its airport is one of the busiest air-cargo hubs in the world, on the air routes between Asia and the rest of North America.
  - Alaska lands most of the wild salmon caught in the United States.
- **Fairbanks** (`city:fairbanks`)
  - Fairbanks grew after gold was found nearby in 1902.
  - Winter temperatures can fall below −40 °C.
- **Prudhoe Bay** (`city:prudhoebay`)
  - Prudhoe Bay, discovered in 1968, is the largest oil field in the United States.
  - The Trans-Alaska Pipeline, finished in 1977, carries its oil about 1,300 km south to the port of Valdez.
  - The only road in is the gravel Dalton Highway; no railway reaches it.
- **Dawson City** (`city:dawson`)
  - Dawson City was the heart of the Klondike gold rush after gold was found on Bonanza Creek in 1896.
  - Tens of thousands of people struggled north over the mountain passes in 1897–1898 to reach it.
  - The White Pass and Yukon Route railway was built from Skagway to Whitehorse in 1898–1900 to supply the gold fields.
  - It was the capital of Yukon until 1953.
- **Yellowknife** (`city:yellowknife`)
  - Yellowknife grew on the north shore of Great Slave Lake after gold was found there in the 1930s.
  - Diamond mines opened in the barrens to the north-east from 1998.
  - Almost all of its people were evacuated during a wildfire in 2023.
- **Victoria** (`city:victoria`)
  - Victoria, at the southern tip of Vancouver Island, began as a Hudson’s Bay Company fort in 1843.
- **Prince Rupert** (`city:princerupert`)
  - Prince Rupert was built as the Pacific terminus of the Grand Trunk Pacific Railway, completed in 1914.
  - It is one of the closest North American ports to Asia by sea.
- **Kelowna** (`city:kelowna`)
  - It is British Columbia’s largest wine region.
- **Fort McMurray** (`city:fortmcmurray`)
  - Fort McMurray is the base for the Athabasca oil sands, one of the largest oil deposits in the world.
  - In 2016 a wildfire forced all of its roughly 88,000 people to evacuate.
- **Saskatoon** (`city:saskatoon`)
  - Saskatoon is the centre of the world’s richest potash deposits.
  - The potash beds lie about a kilometre below the prairie and were found in the 1940s by people drilling for oil.
  - Nutrien, the world’s largest potash producer, has its headquarters here.
- **Regina** (`city:regina`)
  - Regina was founded in 1882 where the Canadian Pacific Railway crossed Wascana Creek.
- **Winnipeg** (`city:winnipeg`)
  - The Canadian Pacific Railway arrived in 1881, and the city became the centre of the Prairie grain trade.
  - The Winnipeg General Strike of 1919 was one of the largest strikes in Canadian history.
  - The Red River Floodway, dug in the 1960s, carries floodwater around the city.
- **Thompson** (`city:thompson`)
  - Thompson was built in the late 1950s after nickel was discovered in the area.
  - It is the largest city in northern Manitoba.
- **Churchill** (`city:churchill`)
  - Churchill is the end of the Hudson Bay Railway, completed in 1929 to ship Prairie grain by sea.
  - It is Canada’s only deep-water Arctic port linked to the railway network.
  - No road reaches the town; floods cut the railway in 2017, and it reopened in 2018.
- **Sudbury** (`city:sudbury`)
  - Sudbury sits on the rim of the Sudbury Basin, formed by a huge meteorite impact about 1.8 billion years ago.
  - Nickel and copper ore were found in 1883 while the Canadian Pacific Railway was being built.
  - Decades of smelting smoke killed the vegetation around the city; a large regreening programme has replanted it since the 1970s.
- **Quebec City** (`city:quebeccity`)
  - Founded by Samuel de Champlain in 1608, Quebec City is one of the oldest European cities in North America.
  - Its old town is the only walled city north of Mexico and a UNESCO World Heritage Site.
  - Quebec produces most of the world’s maple syrup.
- **Sept-Îles** (`city:septiles`)
  - Sept-Îles is one of North America’s largest iron-ore ports.
  - A railway opened in 1954 brings ore down from mines in the Labrador Trough, hundreds of kilometres to the north.
- **Halifax** (`city:halifax`)
  - Halifax has one of the largest ice-free natural harbours in the world.
  - In 1917 a munitions ship exploded in the harbour, destroying much of the city.
  - From 1928 to 1971 nearly a million immigrants entered Canada through Pier 21.
  - Nova Scotia has Canada’s largest lobster fishery, and the Annapolis Valley grows apples.
- **Corner Brook** (`city:cornerbrook`)
  - Corner Brook grew around a large paper mill built in the 1920s on the Bay of Islands.
  - Newfoundland had its own narrow-gauge railway across the island until 1988.
- **St. John’s** (`city:stjohns`)
  - St. John’s is one of the oldest European-founded settlements in North America.
  - Cape Spear, just outside the city, is the easternmost point of North America outside Greenland.
  - In 1901 Guglielmo Marconi reported receiving the first transatlantic radio signal on Signal Hill.
  - Newfoundland joined Canada in 1949.
- **Fresno** (`city:fresno`)
  - Fresno is in the middle of one of the most productive farming regions in the world.
  - Most of California’s oranges grow along the east side of the San Joaquin Valley.
- **Salt Lake City** (`city:saltlakecity`)
  - Salt Lake City was founded in 1847 by Mormon pioneers led by Brigham Young.
  - The first transcontinental railroad was completed at Promontory Summit, north of the Great Salt Lake, in 1869.
  - Bingham Canyon, south-west of the city, is one of the largest open-pit copper mines in the world.
- **Elko** (`city:elko`)
  - Elko was founded in 1868 by the Central Pacific Railroad as it built east across Nevada.
  - The Carlin Trend nearby is one of the richest gold-mining districts in the world.
  - Nevada produces most of the gold mined in the United States.
- **Gillette** (`city:gillette`)
  - Gillette is the centre of the Powder River Basin, the largest coal-mining region in the United States.
- **Duluth** (`city:duluth`)
  - Duluth and its neighbour Superior, Wisconsin, form the largest port on the Great Lakes by tonnage.
- **Des Moines** (`city:desmoines`)
  - Iowa is the leading corn-producing state of the United States in most years.
  - Insurance is one of the city’s biggest industries.
- **Omaha** (`city:omaha`)
  - Omaha, on the Missouri River, was where the Union Pacific began building west in 1865.
  - Its stockyards were once among the largest in the world.
- **Wichita** (`city:wichita`)
  - In the 1870s it was a cattle town on the drives from Texas.
  - Kansas is one of the largest wheat-growing states.
- **Lubbock** (`city:lubbock`)
  - Lubbock is the centre of one of the largest cotton-growing areas in the world.
  - The musician Buddy Holly was born here in 1936.
- **Memphis** (`city:memphis`)
  - Beale Street was a cradle of the blues, and Elvis Presley made his first records here.
  - Martin Luther King Jr. was assassinated in Memphis in 1968.
  - Its airport, home of FedEx, is one of the busiest cargo airports in the world.
- **Pittsburgh** (`city:pittsburgh`)
  - U.S. Steel, formed in 1901 around Carnegie’s company and based in Pittsburgh, was the first company worth over a billion dollars.
- **Charleston (West Virginia)** (`city:charleston`)
  - West Virginia is one of the leading coal-mining states.
- **Portland (Maine)** (`city:portlandme`)
  - A railway completed in 1853 linked it to Montreal, whose own harbour froze in winter.
  - Maine lands most of the lobster caught in the United States.
  - Its old port is full of 19th-century brick warehouses.
- **Orlando** (`city:orlando`)
  - Walt Disney World opened nearby in 1971.
  - Florida grows most of the oranges used for juice in the United States.
  - Citrus greening, a bacterial disease found in Florida in 2005, has sharply cut the state’s orange harvest.
- **Hermosillo** (`city:hermosillo`)
  - Hermosillo is the capital of Sonora, Mexico’s leading copper-producing state.
  - The Cananea and La Caridad mines in the north of the state are among the largest copper mines in the world.
  - A large Ford car plant opened here in the 1980s.
- **Chihuahua** (`city:chihuahua`)
  - Chihuahua is the capital of Mexico’s largest state, a land of high plains, deserts and canyons.
  - The Chihuahua–Pacific railway, completed in 1961, crosses the Sierra Madre through the Copper Canyon to the coast.
- **La Paz** (`city:lapaz`)
  - The Gulf of California is one of the richest seas in the world for marine life.
- **Mazatlán** (`city:mazatlan`)
  - Mazatlán is a Pacific port and resort with one of Mexico’s largest shrimp fleets.
  - Sinaloa is Mexico’s leading corn-producing state, growing white corn on irrigated land.
- **Zacatecas** (`city:zacatecas`)
  - Zacatecas was founded on a silver strike in 1546 and became one of the richest mining towns of New Spain.
  - The state of Zacatecas is Mexico’s leading silver producer.
  - Pancho Villa’s forces won a decisive battle of the Mexican Revolution here in 1914.
- **Veracruz** (`city:veracruz`)
  - Founded by Hernán Cortés in 1519, Veracruz was the main Atlantic port of New Spain.
  - Mexico’s first main railway, from Veracruz to Mexico City, was completed in 1873.
  - The state of Veracruz is Mexico’s leading orange producer.
- **Ciudad del Carmen** (`city:ciudaddelcarmen`)
  - The giant Cantarell field in the Bay of Campeche began production in 1979.
- **Mérida** (`city:merida`)
  - Mérida was built in 1542 on the site of the Maya city of T’hó.
  - Henequen fibre, used for rope, made the city rich in the late 19th century.
  - The Chicxulub crater, left by the asteroid that wiped out the dinosaurs 66 million years ago, is centred nearby.
  - It is on the route of the Tren Maya, a railway around the peninsula whose first sections opened in 2023.
- **Tapachula** (`city:tapachula`)
  - Chiapas is Mexico’s largest coffee-producing state.
  - German immigrants founded many of the region’s coffee estates in the late 19th century.
- **Belize City** (`city:belizecity`)
  - Belize City was the capital of British Honduras until the government moved inland after Hurricane Hattie in 1961.
  - Much of the city is only just above sea level.
- **San Pedro Sula** (`city:sanpedrosula`)
  - Puerto Cortés, nearby on the Caribbean, is one of the busiest ports in Central America.
- **Managua** (`city:managua`)
  - Earthquakes destroyed much of the city in 1931 and again in 1972.
  - Most Nicaraguan coffee grows in the northern highlands around Matagalpa and Jinotega.
  - It became the capital in 1852, as a compromise between the rival cities of León and Granada.
- **San José** (`city:sanjose`)
  - Costa Rica began exporting coffee in the first half of the 19th century.
  - The National Theatre, opened in 1897, was paid for with a tax on coffee exports.
  - The railway to the Caribbean port of Limón, finished in 1890, opened the lowlands to banana plantations.
- **Wheat** (`good:wheat`)
  - Canada and the United States are both among the world’s largest wheat exporters.
- **Corn** (`good:corn`)
  - Corn (maize) was domesticated in southern Mexico around 9,000 years ago.
  - Most of it feeds livestock or is made into ethanol fuel.
- **Soybeans** (`good:soybeans`)
  - Soybeans spread across the Midwest in the 20th century and now rival corn in acreage.
  - The United States and Brazil are the world’s two largest producers.
  - Soybeans were first domesticated in China.
- **Cattle** (`good:cattle`)
  - Cattle ranching came to North America with the Spanish in Mexico in the 16th century.
  - Today most beef cattle are finished in large feedlots on the Plains.
- **Cotton** (`good:cotton`)
  - Cotton was the main export of the American South in the 19th century.
  - Before 1865 it was grown mostly by enslaved people.
  - Texas grows more cotton than any other state, mostly on the High Plains.
  - The United States is one of the world’s largest cotton exporters.
- **Oranges** (`good:oranges`)
  - Florida grows mostly oranges for juice; California grows mostly fresh fruit.
  - Citrus greening disease has cut Florida’s harvest sharply since the 2000s.
- **Apples** (`good:apples`)
  - Apples are the most widely grown fruit of the cooler parts of North America.
  - The McIntosh apple came from a single tree found in Ontario in 1811.
- **Avocados** (`good:avocados`)
  - The state of Michoacán grows most of Mexico’s avocados, followed by Jalisco.
- **Coffee** (`good:coffee`)
  - Coffee shaped the economies of Central America from the 19th century.
  - Chiapas is Mexico’s largest coffee-producing state.
- **Bananas** (`good:bananas`)
  - Banana exports from Central America to the United States grew on a huge scale from the 1870s.
  - The United Fruit Company, formed in 1899, owned plantations, railways, ports and ships.
  - A fungal disease wiped out the Gros Michel variety in the mid-20th century, and growers switched to the Cavendish.
- **Maple Syrup** (`good:maple`)
  - It takes about 40 litres of sap to make one litre of syrup.
  - Quebec’s producers keep a strategic reserve of syrup, from which thieves stole millions of dollars’ worth in 2011–2012.
- **Wine** (`good:wine`)
  - Spanish settlers and missionaries planted the first vineyards in Mexico and California.
- **Tequila** (`good:tequila`)
  - By Mexican law it can only be made in Jalisco and parts of four other states.
- **Salmon** (`good:salmon`)
  - Bristol Bay in Alaska has the largest sockeye salmon run in the world.
  - Salmon canneries sprang up along the coast from the 1860s onward.
- **Lumber** (`good:lumber`)
  - Canada is the world’s largest exporter of softwood lumber.
  - The United States and Canada have argued over lumber trade and duties since the early 1980s.
- **Crude Oil** (`good:oil`)
  - The United States has been the world’s largest oil producer since 2018.
  - Alberta’s oil sands hold most of Canada’s oil reserves.
  - In 2013 a runaway oil train exploded in Lac-Mégantic, Quebec, killing 47 people.
- **Coal** (`good:coal`)
  - Coal has been the largest single commodity carried by US railways by weight.
  - Wyoming’s Powder River Basin mines the most coal; Appalachia has mined it the longest.
  - US coal production has fallen sharply since its peak in 2008.
- **Potash** (`good:potash`)
  - Canada is the world’s largest potash producer.
  - About half of Canada’s potash goes by rail to the United States; most overseas shipments go by rail to Pacific ports such as Vancouver.
- **Iron Ore** (`good:iron`)
  - Minnesota’s Mesabi Range has supplied most of the iron ore mined in the United States since the 1890s.
- **Steel** (`good:steel`)
  - Pittsburgh, the southern shore of Lake Michigan and Hamilton, Ontario, were the great steel centres of the 20th century.
  - Monterrey became the steel city of Mexico from 1900.
  - Railways were among the biggest customers for steel rails, bridges and wagons.
- **Copper** (`good:copper`)
  - The deserts of the south-west hold some of the world’s largest copper deposits.
  - Most copper is dug from giant open-pit mines.
  - A strike at the Cananea copper mine in Sonora in 1906 is remembered as a forerunner of the Mexican Revolution.
- **Nickel** (`good:nickel`)
  - Sudbury has been one of the world’s leading nickel-mining districts for over a century.
  - Most nickel goes into stainless steel.
- **Silver** (`good:silver`)
  - Silver from Mexico’s mountains made New Spain one of the richest parts of the Spanish Empire.
  - The Spanish silver dollar was legal tender in the United States until 1857.
  - Zacatecas is Mexico’s leading silver-producing state.
- **Gold** (`good:gold`)
  - Gold rushes drew people to the far West and North in the 19th century.
  - The California gold rush began in 1848, and the Klondike rush in 1896.
  - Today Nevada produces most of the gold mined in the United States.
- **Automobiles** (`good:automobiles`)
  - The 1965 Auto Pact between Canada and the US created a single car market.
  - NAFTA (1994) and its successor USMCA (2020) extended the integration to Mexico.
  - Mexico is one of the world’s largest car exporters.
- **Mississippi** (`water:mississippi`)
  - The Mississippi drains about 40% of the contiguous United States into the Gulf of Mexico.
  - The first railway bridge across it opened at Rock Island, Illinois, in 1856.
- **Missouri** (`water:missouri`)
  - The Missouri is the longest river in North America, joining the Mississippi just north of St. Louis.
  - Lewis and Clark travelled up it on their expedition of 1804–1806.
- **St. Lawrence** (`water:stlawrence`)
  - Jacques Cartier sailed up it in 1535 as far as the site of Montreal.
  - The St. Lawrence Seaway, opened in 1959, lets ocean ships reach Lake Superior.
  - The Victoria Bridge at Montreal, opened in 1859, was the first bridge across it.
- **Columbia** (`water:columbia`)
  - Grand Coulee Dam, finished in 1942, is the largest power station in the United States.
  - The Columbia River Treaty between Canada and the US, in force since 1964, coordinates its dams.
- **Colorado** (`water:colorado`)
  - Hoover Dam, finished in 1936, created Lake Mead.
  - Its water is shared under the Colorado River Compact of 1922 and a 1944 treaty with Mexico.
- **Mackenzie** (`water:mackenzie`)
  - The Mackenzie, Canada’s longest river, flows from Great Slave Lake to the Arctic Ocean.
  - It is named after Alexander Mackenzie, who travelled down it in 1789.
- **Yukon** (`water:yukon`)
  - Klondike gold seekers built boats and floated down it to Dawson City in 1898.
  - Sternwheel steamers carried freight on it until the 1950s.
  - Its salmon swim one of the longest freshwater migrations in the world.
- **Lake Erie** (`water:erie`)
  - Lake Erie is the shallowest and warmest of the Great Lakes.
  - The Erie Canal, opened in 1825, linked it to the Hudson River and New York.
- **Lake Ontario** (`water:ontario`)
  - Lake Ontario is the smallest of the Great Lakes by area and the last in the chain.
  - Its level is partly regulated by a dam on the St. Lawrence, and it reached record highs in 2017 and 2019.
- **Lake Winnipeg** (`water:winnipeg`)
  - Lake Winnipeg is one of the largest freshwater lakes in the world, a remnant of glacial Lake Agassiz.
  - It is long and narrow, stretching over 400 km from south to north.
- **Lake Nicaragua** (`water:nicaragua`)
  - Lake Nicaragua, also called Cocibolca, is the largest lake in Central America.
- **Rocky Mountains** (`feature:rockies`)
  - The Rocky Mountains run about 4,800 km from northern British Columbia to New Mexico.
  - The highest peak is Mount Elbert in Colorado, about 4,400 m.
  - The Canadian Pacific crossed them at Kicking Horse Pass, later easing the grade with spiral tunnels opened in 1909.
- **Coast Mountains** (`feature:coastmountains`)
  - They are cut by deep fjords and carry some of the largest icefields outside the polar regions.
  - Mount Waddington, about 4,000 m, is the highest peak wholly in British Columbia.
  - Only a few railways cross them, following river valleys such as the Skeena and the Fraser.
- **Alaska Range** (`feature:alaskarange`)
  - The Alaska Range arcs across south-central Alaska and holds the highest mountain in North America.
  - Denali, about 6,190 m high, has been officially named Mount McKinley by the US federal government since 2025; Alaska and the national park still use Denali.
- **Cascade Range** (`feature:cascades`)
  - Mount Rainier, about 4,390 m, is the highest.
  - Mount St. Helens erupted on 18 May 1980.
  - The Great Northern’s Cascade Tunnel, opened in 1929, is about 12.5 km long.
- **Sierra Nevada** (`feature:sierranevada`)
  - Mount Whitney, about 4,420 m, is the highest peak in the contiguous United States.
  - The Central Pacific crossed it at Donner Pass in the 1860s, built largely by thousands of Chinese workers.
- **Great Basin** (`feature:greatbasin`)
  - Death Valley, at its south-western edge, is the lowest point in North America, about 86 m below sea level.
- **Colorado Plateau** (`feature:coloradoplateau`)
  - The Grand Canyon, carved by the Colorado River, is about 1.8 km deep.
- **Sonoran Desert** (`feature:sonoran`)
  - It is the only place where the giant saguaro cactus grows wild.
- **Chihuahuan Desert** (`feature:chihuahuan`)
  - The Chihuahuan Desert is usually described as the largest desert in North America.
  - Most of it is in Mexico, reaching into Texas and New Mexico.
- **Great Plains** (`feature:greatplains`)
  - Tens of millions of bison once grazed here; they were hunted almost to extinction by the 1880s.
  - Drought and dust storms in the 1930s turned the southern plains into the Dust Bowl.
- **Canadian Shield** (`feature:canadianshield`)
  - Some of its rocks, north of Great Slave Lake, are about 4 billion years old.
- **Hudson Bay** (`feature:hudsonbay`)
  - It is named after Henry Hudson, who sailed into it in 1610.
  - The Hudson’s Bay Company, chartered in 1670, ran the fur trade across its vast drainage basin.
- **Great Lakes** (`feature:greatlakes`)
  - The five Great Lakes, Superior, Michigan, Huron, Erie and Ontario, form the largest system of fresh surface water on Earth.
  - Lake Superior is the largest freshwater lake in the world by area.
  - Lake Michigan is the only one wholly inside the United States.
- **Appalachian Mountains** (`feature:appalachians`)
  - Mount Mitchell in North Carolina, about 2,040 m, is the highest peak.
  - The Appalachian Trail follows them for about 3,500 km.
  - Early railways had to find their way across them; the Pennsylvania Railroad’s Horseshoe Curve opened in 1854.
- **Mississippi Delta** (`feature:mississippidelta`)
  - The Old River Control Structure, finished in 1963, stops the river from switching to the shorter Atchafalaya channel.
  - Coastal Louisiana has lost large areas of wetland since the 1930s.
- **Florida Peninsula** (`feature:florida`)
  - Florida’s highest point, Britton Hill in the Panhandle, is only about 105 m above sea level.
- **Baja California** (`feature:baja`)
  - Baja California is a long, mountainous, mostly desert peninsula.
  - It is about 1,200 km long.
- **Sierra Madre Occidental** (`feature:sierramadre`)
  - Only one railway crosses it, the Chihuahua–Pacific, through dozens of tunnels.
- **Trans-Mexican Volcanic Belt** (`feature:volcanicbelt`)
  - Pico de Orizaba (Citlaltépetl), about 5,600 m, is the highest mountain in Mexico.
  - Popocatépetl, south-east of Mexico City, is one of the most active volcanoes in the country.
  - The volcano Parícutin was born in a farmer’s cornfield in 1943.
- **Panama Canal** (`feature:panamacanal`)
  - The Panama Canal, opened in 1914, lets ships pass between the Atlantic and the Pacific.
  - Locks lift ships about 26 m up to Gatún Lake and back down.
  - A French attempt to dig a canal failed in the 1880s.
  - Larger locks opened in 2016; a drought in 2023–2024 forced limits on the number of ships.
- **Isthmus of Panama** (`feature:isthmus`)
  - Its rise from the sea, usually dated to about 3 million years ago, let animals cross between the continents.
  - The Panama Railroad, completed across it in 1855, carried travellers to the California gold fields.
- **Port strikes and lockouts** (`event:port-strikes`)
  - A lockout closed US West Coast ports for about ten days in 2002.
  - Workers at British Columbia’s ports struck for about two weeks in July 2023.
  - Dockworkers on the US East and Gulf coasts struck for three days in October 2024.
- **Railway strikes** (`event:rail-strikes`)
  - The Great Railroad Strike of 1877 spread across the United States.
  - The Pullman Strike of 1894 halted much of the national rail system.
  - In August 2024 both of Canada’s big railways locked out their workers at the same time, until the government intervened.
- **The Winnipeg General Strike** (`event:winnipeg-general-strike`)
  - In May 1919 some 30,000 workers in Winnipeg walked off the job in support of collective bargaining and better wages.
  - The strike lasted about six weeks, from 15 May to 25 June.
  - On 21 June, “Bloody Saturday”, police charged a crowd of protesters.
- **Rail blockades** (`event:rail-blockades`)
  - In early 2019 a teachers’ union blockaded railway lines in Michoacán, Mexico, for several weeks.
  - In February 2020 blockades in solidarity with Wet’suwet’en hereditary chiefs halted much of Canada’s rail traffic.
- **Wildfires** (`event:wildfires`)
  - In 2016 the Fort McMurray fire forced its whole population to flee.
  - In 2023 Canada had its worst wildfire season on record.
  - In 2021 a fire destroyed most of the village of Lytton, British Columbia, a day after it set Canada’s highest temperature record.
- **Mississippi floods** (`event:mississippi-floods`)
  - The Great Mississippi Flood of 1927 was one of the most destructive river floods in US history.
  - It led to the Flood Control Act of 1928 and today’s system of levees and spillways.
  - The Great Flood of 1993 swamped the upper Mississippi and Missouri valleys.
- **Missouri floods** (`event:missouri-floods`)
  - In 2011 record runoff forced record releases from the dams and flooded the valley for months.
  - In March 2019 rapid snowmelt and rain caused severe flooding in Nebraska.
- **The Ohio River flood of 1937** (`event:ohio-flood-1937`)
  - In January and February 1937 the Ohio River rose to record levels after weeks of rain.
- **Red River floods** (`event:red-river-floods`)
  - In 1950 a flood forced the evacuation of much of Winnipeg.
  - In 1997 the “Flood of the Century” overwhelmed Grand Forks, North Dakota.
  - The Red River Floodway, finished in 1968, diverts high water around Winnipeg.
- **The spring freshet** (`event:spring-freshet`)
  - In 2017 and again in 2019 record spring floods hit the Ottawa River, Lake Ontario and the St. Lawrence.
  - In 2019 a dike broke at Sainte-Marthe-sur-le-Lac, near Montreal.
- **River ice jams** (`event:ice-jams`)
  - In 2013 an ice jam on the Yukon flooded the village of Galena, Alaska.
  - In Nenana, Alaska, people have bet on the exact moment of the river’s break-up every year since 1917.
- **The Vanport flood** (`event:vanport-flood`)
  - On 30 May 1948 a railway embankment holding back the flooded Columbia gave way and destroyed the city of Vanport, Oregon.
  - The town was destroyed within hours; 15 people died.
- **Lake-effect snow** (`event:lake-effect-snow`)
  - In November 2014 parts of the Buffalo area got about 2 m of snow in a few days.
- **Plains blizzards** (`event:plains-blizzards`)
  - The “Children’s Blizzard” of 12 January 1888 caught many people outdoors and killed hundreds.
  - The terrible winter of 1886–1887 killed huge numbers of cattle and ended the open-range era.
- **Railway avalanches** (`event:avalanches`)
  - On 1 March 1910 an avalanche swept two trains into a gorge at Wellington, Washington, killing 96 people.
  - Three days later an avalanche at Rogers Pass killed 58 men clearing the Canadian Pacific line.
  - Railways built snowsheds and tunnels, such as the Connaught Tunnel (1916), to avoid avalanche paths.
- **Arctic cold** (`event:arctic-cold`)
  - Winter in interior Alaska and the Yukon brings some of the coldest temperatures in the Northern Hemisphere outside Siberia.
  - The lowest temperature recorded in mainland North America, about −63 °C, was at Snag, Yukon, in February 1947; only the Greenland ice sheet has been colder.
  - Ice fog can form over towns when the air is colder than about −35 °C.
- **Popocatépetl** (`event:popocatepetl`)
  - Popocatépetl, “smoking mountain” in Nahuatl, rises about 70 km south-east of Mexico City.
  - It reawakened in 1994 after decades of quiet and has erupted on and off since.
- **Gulf Coast hurricanes** (`event:gulf-hurricanes`)
  - The Galveston hurricane of 1900 was the deadliest natural disaster in US history.
  - Hurricane Katrina in 2005 flooded New Orleans and wrecked much of the Mississippi coast.
  - Hurricane Harvey in 2017 dropped over a metre of rain on parts of the Houston area.
- **Atlantic hurricanes** (`event:atlantic-hurricanes`)
  - Hurricane Hazel killed 81 people in and around Toronto in 1954.
  - Superstorm Sandy flooded New York’s subway and rail tunnels in 2012.
  - Fiona in 2022 was the most intense storm on record, by air pressure, to make landfall in Canada.
- **Central American hurricanes** (`event:caribbean-hurricanes`)
  - Hurricane Mitch in 1998 killed over 10,000 people, mostly in Honduras and Nicaragua.
  - In November 2020 Hurricanes Eta and Iota struck Nicaragua two weeks apart.
  - Hurricane Gilbert (1988) and Wilma (2005) battered the Yucatán Peninsula.
- **Atmospheric rivers** (`event:atmospheric-rivers`)
  - In November 2021 one caused floods and landslides that cut every road and rail link between Vancouver and the rest of Canada.
  - A series of them flooded California’s Central Valley in the winter of 1861–1862.
- **Bering Sea storms** (`event:bering-storms`)
  - In September 2022 the remnants of Typhoon Merbok caused the worst coastal flooding in western Alaska in about 50 years.
- **Pacific coast earthquakes** (`event:pacific-earthquakes`)
  - The 1906 San Francisco earthquake and fire destroyed much of the city.
  - The 1994 Northridge earthquake damaged freeways across Los Angeles.
  - The Cascadia fault off the Pacific Northwest last ruptured in January 1700, a date known from tsunami records in Japan.
- **Mexico City earthquakes** (`event:mexico-earthquakes`)
  - The earthquake of 19 September 1985 killed thousands of people in the capital.
  - Exactly 32 years later, on 19 September 2017, another strong earthquake struck central Mexico.
  - Mexico City has had a public earthquake early-warning system since the 1990s.
- **Polar vortex cold waves** (`event:polar-vortex`)
  - In January 2019 temperatures in Chicago fell below −29 °C.
  - In February 2021 a deep freeze reached as far south as Texas and caused widespread power cuts.
- **Tornadoes** (`event:tornadoes`)
  - Most form in spring when warm, moist air from the Gulf meets cold, dry air from the north and west.
  - The 2011 Super Outbreak produced over 300 tornadoes in a few days, mostly in the South.
  - Tornado strength is rated on the Enhanced Fujita scale, from EF0 to EF5.
- **Tariff disputes** (`event:tariffs`)
  - Canada, the United States and Mexico trade more with each other than with almost anyone else, so tariff disputes between them hit hard.
  - The Smoot–Hawley Tariff Act of 1930 provoked retaliation from Canada and others.
  - In 2018 the US put tariffs on steel and aluminium, including from Canada and Mexico, which responded with duties of their own; they were lifted in 2019.
  - New rounds of tariffs and counter-tariffs followed in 2025.
