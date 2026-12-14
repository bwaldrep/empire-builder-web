# Facts register: Europe pack

The Europe board is educational. Its atlas text is in `src/content/europe/atlas.ts`,
and the event card text is in `events.ts`. The text follows the same rules as the South
America pack:

- only well-established facts;
- volatile figures rounded and dated (`asOf`);
- no invented statistics;
- anything the author was unsure of was left out;
- neutral wording on politics and borders.

Sections A and B at the end are a complete machine extract of the atlas: every `stats`
row, then every sentence containing a digit or a ranking word. The extract was produced
by walking `atlas` after the final edit.

## Method (December 2026)

All claims were written and checked by the author against standard references from
memory: Britannica, Eurostat and national statistics offices, UNESCO World Heritage
List, FAO, USGS and company or operator sites. **None were re-fetched online in this
pass.** Everything should be treated as "(K)" in the sense of `docs/FACTS.md`. The
population figures and the "largest/most" rankings below are the first things to
spot-check when a reviewer has network access. An online review on 2026-12-14 did
this spot-check; its corrections are listed under "Online review (2026-12-14)" below.

## Policy items requested in the brief

| Topic | How it is handled | Where |
|---|---|---|
| Crimea | Drawn as part of Ukraine. Text: "Crimea is internationally recognised as part of Ukraine; Russia has occupied and claimed it since 2014." | `country:ua`, `gen/design.ts` country polygons |
| Kosovo | Its own country (`xk`). Text: declared independence from Serbia in 2008; recognised by many, but not all, states; Serbia does not recognise it. | `country:xk`, `country:rs` |
| Transnistria | Part of Moldova. Text: outside the Moldovan government's control since the early 1990s; internationally recognised as part of Moldova. | `country:md` |
| Kaliningrad | Russian exclave, drawn as Russia. | `country:ru`, `city:kaliningrad` |
| Northern Ireland | Part of the United Kingdom on the board. | `gen/design.ts` |
| Türkiye | Official English short name, used since the 2022 UN change. | `country:tr` |
| War | No war or conflict event cards. Historical mentions are limited to neutral, well-known facts (Warsaw old town rebuilt after 1944, Minsk rebuilt after WWII, Sarajevo 1914, Kaliningrad part of Germany until 1945). | |
| Population of Russia, Ukraine and Moldova | Omitted. Current figures are disputed or highly uncertain (displacement; territory not under government control). Area only for Russia and Ukraine. | |
| Kakhovka dam | Not mentioned. The Dnieper entry says only "Large dams turn much of its course in Ukraine into reservoirs". | `water:dnieper` |

## Lower-confidence claims flagged by the author

These are believed to be correct but are worth a check, because they are rankings,
round shares or easily outdated.

| Entry | Claim | Why flagged |
|---|---|---|
| `city:moscow` | "the largest city wholly in Europe" | Depends on metro definitions and on treating Istanbul as transcontinental. |
| `country:it` | "more UNESCO World Heritage Sites than any other country (2024)" | Ranking changes each year (Italy vs China). |
| `country:sk` | "builds more cars per person than any other country" | Widely reported (OICA-based), but the year varies. |
| `country:es` | "the longest high-speed rail network in Europe" | Depends on the definition of "high-speed". |
| `country:fi` / `good:timber` | "about three-quarters forest, the highest share in Europe" | The share is about 75%, depending on the forest definition. |
| `country:se` / `good:ironore` | "by far the EU's largest iron-ore producer" | Sweden is roughly 90% of EU output. |
| `country:nl` | "about a quarter of the land lies below sea level" | Often quoted as about 26%. |
| `country:nl` / `good:flowers` | "world's biggest exporter of cut flowers and flower bulbs" | Value-based ranking. |
| `country:pl` / `good:apples` | "EU's largest apple producer" | Year-to-year variation with Italy. |
| `city:warsaw` | Grójec "one of the largest apple-growing areas in Europe" | Local claims vary. |
| `country:pl`, `good:coal`, `city:katowice` | Upper Silesia "the EU's largest hard-coal mining area" | |
| `good:sunflower` + stat | Ukraine and Russia "more than half of the world's sunflower oil (early 2020s)" | Shares fell after 2022. |
| `good:wine` + stat | Italy, France and Spain "about half of world wine (early 2020s)" | OIV figures put it at roughly 45–55%. |
| `good:cork` + stat | Portugal "about half of world cork" | APCOR and other sources give about 50%. |
| `good:salmon` + stat, `country:no` | Norway "about half of farmed Atlantic salmon" | |
| `good:citrus` | Spain "one of the world's biggest exporters of fresh oranges and mandarins" | Softened from "largest". |
| `good:oliveoil`, `country:es` | Spain "world's largest producer of olive oil" | Spain's output halved in the 2022/23 drought but it still led. |
| `good:beer` | Czechia "highest beer consumption per person in the world" | Long-standing ranking. |
| `good:chemicals` | BASF Ludwigshafen "one of the largest chemical complexes in the world" | BASF calls it the largest integrated site. |
| `city:antwerp` | "one of the largest clusters of chemical plants in Europe" | |
| `good:amber`, `city:kaliningrad` | "most of the world's mined amber comes from the Kaliningrad region" | Often quoted as about 90% of reserves. |
| `city:seville` | "Spain's only river port for sea-going ships" | |
| `city:hamburg` | Lower Saxony "Germany's biggest potato-growing state"; Hamburg "about 100 km from the North Sea" | The distance is about 100–110 km, depending on the reference point. |
| `city:glasgow` | "Many of Scotland's whisky blenders and bottlers are based in the area" | |
| `city:kryvyirih` | "stretches for tens of kilometres" | Often quoted as over 100 km. |
| `city:sofia` | Alexander Nevsky "one of the largest Orthodox cathedrals in the world" | |
| `city:bucharest` | Palace of the Parliament "one of the largest administrative buildings in the world" | |
| `water:ebro` | "carries more water than any other river entirely in Spain"; Iberus as the source of "Iberia" "is thought to be" | The etymology is hedged in the text. |
| `water:geneva` | "one of the largest lakes in Western Europe" | |
| `water:rhine` / `water:danube` / other lengths | Rounded lengths | Published river lengths vary by source. |
| `water:balaton` stat | Average depth about 3 m | About 3.2 m. |
| `feature:carpathians` | "some of Europe's last large old-growth beech forests" | |
| `feature:kola` | Kola Superdeep Borehole "over 12 km deep", "deepest hole ever drilled" | About 12.26 km. Some later oil wells are longer, but none is deeper vertically. |
| `event:rhine-flood` | About 250,000 people evacuated in the Netherlands in 1995 | Often quoted as 200,000–250,000. |
| `event:oder-flood` | More than 100 deaths in Poland and Czechia (1997) | |
| `event:po-flood` | "Well over 100,000 people" displaced (1951) | Often quoted as about 180,000. |
| `event:cold-wave-2012` | "Several hundred people died across Europe" | |
| `event:gudrun` | About 75 million m³ of forest felled in southern Sweden | Swedish Forest Agency figure. |
| `event:filomena` | "heaviest snowfall in about 50 years" in central Spain | AEMET described it as the heaviest since 1971. |
| `event:port-strike` | Felixstowe strike "for eight days in August 2022" | |
| `event:rail-strike` | French 1995 strikes "for about three weeks" | |
| `event:alpine-landslides` | Fréjus line closed "for a long period" after August 2023 | Deliberately vague; the reopening date moved several times. |
| `event:etna` stat | About 3,300 m (varies) | The height changes after eruptions. |

## Corrections made by the author before release

| Entry | Old | New |
|---|---|---|
| `country:fi` | railways use "the wide Russian track gauge" | "a broad track gauge almost the same as Russia's" (Finnish 1524 mm vs Russian 1520 mm) |
| `city:bordeaux` | "close to two hours from Paris" | "about two hours" |
| `city:trondheim` | "was Norway's capital in the Viking Age" | "an early seat of Norway's kings" |
| `city:gothenburg` | "The Göta Canal links it across Sweden" | "Together, the Trollhätte and Göta canals link it…" |
| `city:oulu` | "pulp and paper mill" | "pulp and board mill" |
| `good:wine` | Moldova "one of the most wine-dependent economies in Europe" | "Wine is one of Moldova's main exports." |

## Online review (2026-12-14)

A reviewer with network access re-checked the populations, the flagged claims above
and the main superlatives against web sources. Sections A and B below have been
updated to match. Ids, kinds, coordinates and event mechanics were not touched.

### Corrections

| Entry | Old | New | Source |
|---|---|---|---|
| `country:de` stat | about 84 million (2024) | about 83.6 million (end of 2024) | Destatis, 2022-census basis: 83,577,140 on 31 Dec 2024 |
| `country:es` stat | about 48 million (2024) | about 49 million (1 January 2025) | INE annual census: 49,128,297 on 1 Jan 2025 (48.6 million a year earlier, so "48" was low) |
| `country:pl` stat | about 37 million (2024) | about 37.5 million (end of 2024) | GUS: 37.49 million on 31 Dec 2024 |
| `country:pt` stat | about 10.6 million (2024) | about 10.7 million (end of 2024) | INE Portugal, June 2025: 10,749,635 on 31 Dec 2024. INE revised the 2021–2024 series in June 2026; the revised figure was not checked. |
| `country:it` | "…than any other country (2024)" | "(2025)" | Italy 61 sites after the 2025 session (Domus de Janas), China 60: Italian foreign ministry, Guinness World Records. The 2026 session (25 new sites) was not checked country by country. |
| `country:fr` | "Guiana" | "French Guiana" | Name precision |
| `country:ru` | Kaliningrad "separated from the rest of Russia by Lithuania and Belarus" | "between Poland and Lithuania, with no land border with the rest of Russia" | It borders only Poland and Lithuania. Land routes to Russia run through Lithuania and then either Belarus or Latvia, so the old list was incomplete. |
| `feature:bosporus` | "Three suspension bridges and two tunnels" | "Three bridges and two tunnels" | The third (Yavuz Sultan Selim) bridge is a hybrid cable-stayed/suspension bridge (KGM, Wikipedia). |
| `good:potatoes` | "Germany, Poland, Belarus and the Netherlands are among Europe’s largest growers." | "Germany, France and the Netherlands are the EU’s largest growers; Ukraine and Russia grow even more." | Eurostat 2023: Germany 24.0%, France 17.9%, Netherlands 13.4% of the EU harvest. The old line left out France and the two largest European producers. The Ukraine/Russia ranking is from FAOSTAT and was not re-fetched (K). |
| `event:etna` summary | "Europe’s highest and most active volcano" | "Europe’s highest active volcano and one of the most active in the world" | Standard wording. "Most active" was not supportable (Stromboli erupts almost continuously). |
| `event:etna` detail + stat | about 3,300 m | about 3,350 m (varies) | INGV surveys as reported: South-East Crater 3,357 m (2021); Voragine rim about 3,369 m (2024) |
| `event:alpine-landslides` | Fréjus line closed "for a long period" | "until March 2025" | SNCF: Paris–Milan line through the Maurienne reopened 31 March 2025, about 19 months after the 27 August 2023 rockfall |

### Softenings and wording

| Entry | Old | New | Why |
|---|---|---|---|
| `city:hamburg` | "about 100 km from the North Sea" | "more than 100 km from the North Sea" | Published figures range from about 100 to 145 km, depending on the reference point (Wikipedia 110 km; Port of Hamburg 145 km from the estuary). |
| `country:ua` | "Russia has occupied it and claims it since 2014" | "Russia has occupied and claimed it since 2014" | Grammar only. Matches `docs/CONTENT-europe.md`; the meaning and neutrality are unchanged. |

No entries were removed.

### Checked online and left unchanged

- `country:sk` most cars per person: still true. 182 vehicles per 1,000 people in 2024 (about 993,000 cars), per the Slovak Spectator; Statista gives 184 for 2022, with Czechia second at 115.
- `country:es` longest high-speed network in Europe: about 3,970 km in 2025 (Wikipedia). Eurostat's narrower definition gives 3,190 km, still ahead of France at 2,748 km.
- `city:moscow` largest city wholly in Europe: about 13.1 million people on 1 Jan 2024. Istanbul is larger but lies on two continents.
- `city:seville` Spain’s only river port for sea-going ships: the Port of Seville, MedCruise and Wikipedia describe it as Spain's only inland maritime or commercial river port.
- `good:sunflower` over half of world sunflower oil: in USDA 2023/24 figures, Ukraine (about 6.0 Mt) and Russia (about 6.7–6.8 Mt) make up about 58% of 22.0 Mt.
- `country:by` about 9.2 million: Belstat 9,155,978 on 1 Jan 2024.
- `country:at` / `city:vienna` Semmering: built 1848–1854 and a UNESCO site since 1998. It is widely called Europe's first mountain railway, though the exact "first" wording varies by source.
- `event:port-strike`: Felixstowe strike of 21–29 August 2022, eight days.
- `event:cold-wave-2012` "several hundred" deaths: more than 650 by mid-February (AP); about 820–900 in compiled totals.
- `country:de` the Ruhr and its last hard-coal mine closing in 2018.

### Still unverified (author's memory, "K")

- The other population figures in section A. They agree with the reviewer's recollection of Eurostat and national-office numbers but were not fetched one by one.
- River and lake figures, peak heights, and the Channel Tunnel, Great Belt and Øresund lengths.
- Share claims for wine, cork, salmon and amber; Czechia's beer consumption; the Netherlands' flower exports; Spain's olive oil; Sweden's iron ore; Finland's forest share.
- `city:kryvyirih`: a figure of about 126 km is often quoted, but no reliable source was found, so the text keeps "tens of kilometres" (true either way).
- `feature:kola` deepest hole; `city:bucharest`, `city:sofia` building rankings; `water:geneva`, `water:ebro`.
- The 2026 World Heritage counts for Italy and China.

## Deliberate map simplifications (game geometry, not facts)

- **Projection:** equidistant conic (n = 0.6, 50°N, 15°E) at 80 km per lattice unit. City
  positions are real coordinates projected onto the lattice, then nudged to the nearest
  valid milepost.
- **Milan as a major city:** Milan is one of the eight major cities instead of Rome,
  because a 7-milepost all-land cluster does not fit on the narrow peninsula near Rome.
  The atlas says that Rome is Italy's capital.
- **Istanbul as a major city:** Istanbul is a major city although it is not a national
  capital (Ankara is). The atlas says so. Its cluster reclaims three sea mileposts on
  the Bosporus/Marmara shore.
- **Messina ferry:** the Calabrian port is placed 1.9 units from Villa San Giovanni,
  because the toe of Italy is very thin on the lattice.
- **Kiel–Oslo ferry:** the Norwegian end is a point on the Oslofjord rather than Oslo
  itself, so it lands on a coastal milepost.
- **Fixed links:** the Channel Tunnel, Great Belt and Øresund are modelled as
  lake-kind water crossings (+3).
- **Enlarged countries:** Luxembourg, Montenegro and Kosovo are slightly enlarged so each
  has mileposts. Lolland is dropped from Zealand, and Funen is joined to the mainland
  group.
- **Not drawn:** micro-states, Malta, Cyprus, Crete, the Balearics, Iceland, the Faroes
  and North Africa. Anatolia is drawn without cities.
- **Volga:** only the upper Volga, north of Moscow, is inside the frame.

## A. Every numeric stat (atlas `stats`)

| Entry | Stat | Value | As of |
|---|---|---|---|
| Albania (`country:al`) | Population | about 2.4 million | 2023 census |
| Austria (`country:at`) | Population | about 9.2 million | 2024 |
| Belarus (`country:by`) | Population | about 9.2 million | 2024 |
| Belgium (`country:be`) | Population | about 11.8 million | 2024 |
| Bosnia and Herzegovina (`country:ba`) | Population | about 3.5 million | 2013 census |
| Bulgaria (`country:bg`) | Population | about 6.4 million | 2024 |
| Croatia (`country:hr`) | Population | about 3.9 million | 2021 census |
| Czechia (`country:cz`) | Population | about 10.9 million | 2024 |
| Denmark (`country:dk`) | Population | about 6.0 million | 2024 |
| Estonia (`country:ee`) | Population | about 1.4 million | 2024 |
| Finland (`country:fi`) | Population | about 5.6 million | 2024 |
| France (`country:fr`) | Population | about 68 million | 2024 |
| Germany (`country:de`) | Population | about 83.6 million | end of 2024 |
| Greece (`country:gr`) | Population | about 10.4 million | 2024 |
| Hungary (`country:hu`) | Population | about 9.6 million | 2024 |
| Ireland (`country:ie`) | Population | about 5.1 million | 2022 census |
| Italy (`country:it`) | Population | about 59 million | 2024 |
| Kosovo (`country:xk`) | Population | about 1.6 million | 2024 census |
| Latvia (`country:lv`) | Population | about 1.9 million | 2024 |
| Lithuania (`country:lt`) | Population | about 2.9 million | 2024 |
| Luxembourg (`country:lu`) | Population | about 670,000 | 2024 |
| Montenegro (`country:me`) | Population | about 620,000 | 2023 census |
| Netherlands (`country:nl`) | Population | about 17.9 million | 2024 |
| North Macedonia (`country:mk`) | Population | about 1.8 million | 2021 census |
| Norway (`country:no`) | Population | about 5.5 million | 2024 |
| Poland (`country:pl`) | Population | about 37.5 million | end of 2024 |
| Portugal (`country:pt`) | Population | about 10.7 million | end of 2024 |
| Romania (`country:ro`) | Population | about 19 million | 2021 census |
| Russia (`country:ru`) | Area | about 17.1 million km² |  |
| Serbia (`country:rs`) | Population | about 6.6 million | 2022 census, excluding Kosovo |
| Slovakia (`country:sk`) | Population | about 5.4 million | 2024 |
| Slovenia (`country:si`) | Population | about 2.1 million | 2024 |
| Spain (`country:es`) | Population | about 49 million | 1 January 2025 |
| Sweden (`country:se`) | Population | about 10.5 million | 2024 |
| Switzerland (`country:ch`) | Population | about 9.0 million | 2024 |
| Türkiye (`country:tr`) | Population | about 85 million | 2023 |
| Ukraine (`country:ua`) | Area | about 604,000 km² |  |
| United Kingdom (`country:uk`) | Population | about 68 million | 2023 |
| Sunflower Oil (`good:sunflower`) | Ukraine and Russia’s share of world production | over half | early 2020s |
| Wine (`good:wine`) | Share of world production (Italy, France and Spain) | about half | early 2020s |
| Cork (`good:cork`) | Portugal’s share of world production | about half | early 2020s |
| Salmon (`good:salmon`) | Norway’s share of farmed Atlantic salmon | about half | early 2020s |
| Rhine (`water:rhine`) | Length | about 1,230 km |  |
| Danube (`water:danube`) | Length | about 2,850 km |  |
| Elbe (`water:elbe`) | Length | about 1,100 km |  |
| Oder (`water:oder`) | Length | about 840 km |  |
| Vistula (`water:vistula`) | Length | about 1,050 km |  |
| Loire (`water:loire`) | Length | about 1,000 km |  |
| Seine (`water:seine`) | Length | about 780 km |  |
| Rhône (`water:rhone`) | Length | about 810 km |  |
| Po (`water:po`) | Length | about 650 km |  |
| Dnieper (`water:dnieper`) | Length | about 2,200 km |  |
| Volga (`water:volga`) | Length | about 3,530 km |  |
| Ebro (`water:ebro`) | Length | about 930 km |  |
| Tagus (`water:tagus`) | Length | about 1,000 km |  |
| Lake Balaton (`water:balaton`) | Average depth | about 3 m |  |
| Lake Vänern (`water:vanern`) | Area | about 5,650 km² |  |
| Lake Ladoga (`water:ladoga`) | Area | about 17,700 km² |  |
| Lake Onega (`water:onega`) | Area | about 9,700 km² |  |
| Channel Tunnel (`water:channeltunnel`) | Length | about 50 km |  |
| Channel Tunnel (`water:channeltunnel`) | Under the sea | about 38 km |  |
| Great Belt Fixed Link (`water:greatbelt`) | Length | about 18 km |  |
| Øresund Bridge (`water:oresund`) | Length | about 16 km |  |
| Alps (`feature:alps`) | Highest peak | Mont Blanc, about 4,800 m |  |
| Pyrenees (`feature:pyrenees`) | Highest peak | Aneto, about 3,400 m |  |
| Apennines (`feature:apennines`) | Highest peak | Corno Grande, about 2,900 m |  |
| Scandinavian Mountains (`feature:scandinavianmts`) | Highest peak | Galdhøpiggen, about 2,470 m |  |
| Scottish Highlands (`feature:highlands`) | Highest peak | Ben Nevis, about 1,345 m |  |
| The 1910 Paris flood (`event:seine-flood`) | Peak level, 1910 | about 8.6 m at Austerlitz |  |
| Mount Etna (`event:etna`) | Height | about 3,350 m (varies) |  |
| The 2019 heatwave (`event:heatwave-2019`) | Paris record | about 42.6 °C | July 2019 |
| The 1999 İzmit earthquake (`event:izmit-earthquake`) | Magnitude | 7.6 |  |

## B. Text claims with numbers, dates or superlatives

Every subtitle, summary or detail sentence that contains a figure, a year or a ranking word.

- **Albania** (`country:al`)
  - Most of the country is hills and mountains; the coastal plain holds the main farmland.
- **Austria** (`country:at`)
  - The Alps cover most of the country, and most people live in the lower north and east.
  - The Semmering Railway (1854), the first mountain railway across the Alps, is a UNESCO World Heritage Site.
  - Austria’s main rail routes over the Alps use the Arlberg, Tauern and Brenner passes.
- **Belarus** (`country:by`)
  - A landlocked, mostly flat country of forests, farmland and marshes between Poland and Russia.
  - The Polesia region in the south is one of Europe’s largest wetlands.
  - The main railway from Warsaw to Moscow runs through Brest and Minsk.
- **Belgium** (`country:be`)
  - Brussels hosts the main institutions of the European Union and the headquarters of NATO.
  - Antwerp, on the Scheldt, is one of Europe’s largest ports.
- **Bosnia and Herzegovina** (`country:ba`)
  - A mountainous country in the western Balkans with only a few kilometres of coast.
  - Its only coastline is a short stretch around the town of Neum on the Adriatic.
- **Bulgaria** (`country:bg`)
  - Bulgarian is written in the Cyrillic alphabet, which developed in the First Bulgarian Empire in the 9th–10th centuries.
  - It joined the European Union in 2007.
- **Croatia** (`country:hr`)
  - It adopted the euro and joined the Schengen Area in 2023.
- **Czechia** (`country:cz`)
  - Czechoslovakia split peacefully into Czechia and Slovakia on 1 January 1993.
  - Pilsner lager was first brewed in Plzeň in 1842.
- **Denmark** (`country:dk`)
  - Its highest natural point is less than 200 m above sea level.
- **Estonia** (`country:ee`)
  - The northernmost of the three Baltic states, on the Gulf of Finland.
  - It has over 2,000 islands; Saaremaa is the largest.
  - Estonia is known for putting almost all public services online.
- **Finland** (`country:fi`)
  - Forests cover about three-quarters of the country, the highest share in Europe.
  - It was part of Sweden until 1809, then a Grand Duchy under the Russian Empire, and became independent in 1917.
  - Its railways use a broad track gauge almost the same as Russia’s, wider than the standard gauge of most of Europe.
- **France** (`country:fr`)
  - The largest country of the European Union by area, with coasts on the Channel, the Atlantic and the Mediterranean.
  - Its TGV high-speed trains began running between Paris and Lyon in 1981.
  - It is the EU’s largest farm producer, and the leading wheat grower.
- **Germany** (`country:de`)
  - The most populous country of the European Union and its largest economy.
  - West and East Germany were reunified in 1990.
  - The Ruhr was Europe’s biggest coal and steel district; Germany’s last hard-coal mine closed in 2018.
  - It is Europe’s largest car producer.
- **Greece** (`country:gr`)
  - Mount Olympus, home of the gods in Greek myth, is its highest peak at about 2,900 m.
  - Greek shipowners control one of the world’s largest merchant fleets.
- **Hungary** (`country:hu`)
  - The Great Hungarian Plain (Alföld) covers about half the country.
  - Lake Balaton is the largest lake in Central Europe.
- **Ireland** (`country:ie`)
  - An island republic covering most of the island of Ireland; Northern Ireland is part of the United Kingdom.
  - Its mild, wet climate keeps grass growing most of the year, supporting large dairy and beef herds.
  - The Great Famine of 1845–1852, caused by potato blight, killed about a million people and drove a million more to emigrate.
- **Italy** (`country:it`)
  - It has more UNESCO World Heritage Sites than any other country (2025).
- **Kosovo** (`country:xk`)
  - A small landlocked country in the central Balkans.
  - Kosovo declared independence from Serbia in 2008. It is recognised by many, but not all, states; Serbia does not recognise it.
  - Most of its people are ethnic Albanians, with a Serb minority.
- **Latvia** (`country:lv`)
  - Latvian and Lithuanian are the only surviving Baltic languages.
  - About half of the country is forested, and timber is a major export.
- **Lithuania** (`country:lt`)
  - The southernmost and largest of the three Baltic states.
- **Luxembourg** (`country:lu`)
  - The world’s only grand duchy, a small country between Belgium, France and Germany.
  - It was a founding member of the European communities in the 1950s.
  - Public transport has been free for everyone since 2020.
- **Moldova** (`country:md`)
  - A small landlocked country between Romania and Ukraine, known for wine.
  - Transnistria, a strip east of the Dniester, has been outside the control of the Moldovan government since the early 1990s; it is internationally recognised as part of Moldova.
  - Wine, fruit and walnuts are leading farm exports.
- **Montenegro** (`country:me`)
  - It became independent in 2006, ending its union with Serbia.
- **Netherlands** (`country:nl`)
  - About a quarter of the land lies below sea level, protected by dykes, dunes and pumps.
  - Rotterdam is the largest port in Europe.
  - It is the world’s biggest exporter of cut flowers and flower bulbs.
- **North Macedonia** (`country:mk`)
  - It took the name North Macedonia in 2019 under the Prespa Agreement with Greece.
  - Lake Ohrid, on the border with Albania, is one of Europe’s oldest lakes and a UNESCO World Heritage Site.
- **Norway** (`country:no`)
  - Oil and gas revenues fund one of the world’s largest sovereign wealth funds.
  - It is the world’s largest producer of farmed Atlantic salmon.
- **Poland** (`country:pl`)
  - It joined the European Union in 2004.
  - Upper Silesia is the EU’s largest hard-coal mining area.
  - It is the EU’s largest apple producer.
- **Portugal** (`country:pt`)
  - The westernmost country of mainland Europe, facing the Atlantic.
  - Cabo da Roca, west of Lisbon, is the westernmost point of continental Europe.
  - Portuguese sailors led the European voyages of discovery; Vasco da Gama reached India by sea in 1498.
  - It is the world’s largest producer of cork.
- **Romania** (`country:ro`)
  - The Danube Delta is one of Europe’s largest wetlands and a UNESCO World Heritage Site.
  - It joined the European Union in 2007.
- **Russia** (`country:ru`)
  - The largest country in the world by area, stretching from the Baltic to the Pacific. This board shows only its far west.
  - The Trans-Siberian Railway runs about 9,300 km from Moscow to Vladivostok.
- **Serbia** (`country:rs`)
  - Serbia does not recognise Kosovo’s 2008 declaration of independence.
- **Slovakia** (`country:sk`)
  - A landlocked, mountainous country in Central Europe, independent since the peaceful split of Czechoslovakia in 1993.
  - The High Tatras, the highest part of the Carpathians, rise on its border with Poland.
  - Car making is its largest industry; it builds more cars per person than any other country.
- **Slovenia** (`country:si`)
  - A small country where the Alps, the Pannonian plain and the Adriatic meet.
  - Postojna Cave is one of the largest show caves in Europe.
  - Its Adriatic coast is less than 50 km long.
- **Spain** (`country:es`)
  - The largest country of the Iberian Peninsula, centred on the high Meseta plateau.
  - It has the longest high-speed rail network in Europe.
  - It is the world’s largest producer of olive oil.
- **Sweden** (`country:se`)
  - The largest of the Nordic countries by population, stretching from the Baltic beaches of Skåne to the Arctic.
  - Forests cover about two-thirds of the land.
  - The law gives everyone the right to roam (allemansrätten) on most land.
  - It is by far the EU’s largest iron-ore producer.
- **Switzerland** (`country:ch`)
  - The Gotthard Base Tunnel (2016) is the longest railway tunnel in the world, at about 57 km.
  - Emmental and Gruyère are among its best-known cheeses.
- **Türkiye** (`country:tr`)
  - Only a small part of its territory, around Edirne and western Istanbul, lies in Europe.
  - In 2022 the United Nations began using the name Türkiye at the country’s request.
- **Ukraine** (`country:ua`)
  - The largest country entirely within Europe, with vast plains of fertile black soil.
  - Its chernozem soils make it one of the world’s leading exporters of grain and sunflower oil.
  - Crimea is internationally recognised as part of Ukraine; Russia has occupied and claimed it since 2014.
- **United Kingdom** (`country:uk`)
  - The Stockton and Darlington Railway (1825) and the Liverpool and Manchester Railway (1830) were pioneers of the steam railway.
  - It left the European Union in 2020.
  - The Channel Tunnel has linked it to France by rail since 1994.
- **London** (`city:london`)
  - Britain’s capital grew up where the Romans first bridged the Thames.
  - The world’s first underground railway opened here in 1863.
  - The City of London is one of the world’s leading financial centres.
- **Paris** (`city:paris`)
  - The Eiffel Tower was built for the World’s Fair of 1889.
  - Six main-line stations serve different directions, and high-speed lines radiate from the city.
- **Madrid** (`city:madrid`)
  - Spain’s capital stands almost in the centre of the country, on the Meseta at about 650 m.
  - It became the seat of the royal court in 1561.
  - Spain’s first high-speed line, Madrid–Seville, opened in 1992.
  - The La Mancha plain to the south is one of the largest wine-growing areas in Europe.
- **Berlin** (`city:berlin`)
  - Germany’s capital on the Spree was divided by the Berlin Wall from 1961 to 1989.
  - It became the capital of reunified Germany in 1990.
  - Berlin Hauptbahnhof, opened in 2006, is a large crossing station on two levels.
- **Milan** (`city:milan`)
  - Milan is the financial and industrial centre of Italy and the capital of its most populous region.
- **Vienna** (`city:vienna`)
  - It is one of the main seats of the United Nations, and hosts OPEC and the International Atomic Energy Agency.
  - Its new central station (Hauptbahnhof) replaced older terminal stations in the 2010s.
  - The Semmering Railway, south of the city, was the first railway across the Alps.
- **Moscow** (`city:moscow`)
  - Russia’s capital on the Moskva River is the largest city wholly in Europe.
  - The Moscow Metro opened in 1935 and is known for its ornate stations.
- **Istanbul** (`city:istanbul`)
  - The Marmaray rail tunnel under the Bosporus opened in 2013.
- **Lisbon** (`city:lisbon`)
  - An earthquake, tsunami and fires destroyed much of the city in 1755.
  - The 25 de Abril suspension bridge has carried trains as well as cars since 1999.
- **Barcelona** (`city:barcelona`)
  - Spain’s second city is a major Mediterranean port and industrial centre.
  - Gaudí’s basilica of the Sagrada Família has been under construction since 1882.
- **Lyon** (`city:lyon`)
  - The first TGV high-speed line linked Lyon with Paris in 1981.
- **Amsterdam** (`city:amsterdam`)
  - The Dutch capital is famous for its 17th-century ring of canals, a UNESCO World Heritage Site.
  - The flower auction at Aalsmeer, south of the city, is one of the largest in the world.
- **Hamburg** (`city:hamburg`)
  - Germany’s second city is a great port on the Elbe, more than 100 km from the North Sea.
  - It was a leading member of the medieval Hanseatic League.
  - Lower Saxony, which surrounds it, is Germany’s biggest potato-growing state.
- **Munich** (`city:munich`)
  - The Oktoberfest has been held here since 1810.
  - A Bavarian law of 1516, the Reinheitsgebot, limited beer to water, barley and hops.
  - BMW has its headquarters here.
- **Rome** (`city:rome`)
  - Vatican City, the world’s smallest state, lies within the city.
  - Termini is the city’s main railway station.
- **Warsaw** (`city:warsaw`)
  - Its old town was rebuilt after being destroyed in 1944 and is a UNESCO World Heritage Site.
  - The orchards around Grójec, south of the city, are one of the largest apple-growing areas in Europe.
  - It is Poland’s largest city and business centre.
- **Budapest** (`city:budapest`)
  - Hungary’s capital was formed in 1873 by joining Buda and Óbuda on the west bank of the Danube with Pest on the east.
  - Its first metro line (1896) is the oldest on the European mainland.
- **Stockholm** (`city:stockholm`)
  - Its old town, Gamla stan, dates from the 13th century.
- **St Petersburg** (`city:stpetersburg`)
  - Founded by Peter the Great in 1703 on the Neva delta, St Petersburg was Russia’s capital for two centuries.
  - The Hermitage is one of the world’s largest art museums.
  - The railway to Moscow, opened in 1851, was one of Russia’s first main lines.
- **Kyiv** (`city:kyiv`)
  - Ukraine’s capital on the Dnieper is one of the oldest cities in Eastern Europe.
- **Bucharest** (`city:bucharest`)
  - The Palace of the Parliament is one of the largest administrative buildings in the world.
  - Ploiești, to the north, is one of the world’s oldest oil-refining centres.
- **Athens** (`city:athens`)
  - Greece’s capital is dominated by the Acropolis and its temples of the 5th century BC.
  - Its port, Piraeus, is one of the busiest in the Mediterranean.
- **Glasgow** (`city:glasgow`)
  - Scotland’s biggest city grew rich on trade and shipbuilding along the River Clyde.
  - Clydeside built many of the world’s ships in the early 20th century.
- **Aberdeen** (`city:aberdeen`)
  - Oil began to flow from the British North Sea in the 1970s.
- **Dublin** (`city:dublin`)
  - Guinness has been brewed at St James’s Gate since 1759.
- **Bordeaux** (`city:bordeaux`)
  - Bordeaux, on the Garonne, has given its name to one of the world’s most famous wine regions.
  - Its 18th-century riverfront, the Port of the Moon, is a UNESCO World Heritage Site.
  - A high-speed line opened in 2017 brought it to about two hours from Paris.
- **Marseille** (`city:marseille`)
  - France’s oldest city was founded by Greek settlers as Massalia around 600 BC.
  - It is France’s largest port.
- **Antwerp** (`city:antwerp`)
  - Antwerp, on the Scheldt, is one of Europe’s biggest ports.
  - It is home to one of the largest clusters of chemical plants in Europe.
  - Its central station is known for its grand 1905 hall.
- **Luxembourg** (`city:luxembourg`)
  - Its old quarters and fortifications are a UNESCO World Heritage Site.
- **Bastia** (`city:bastia`)
  - Bastia is the main port of Corsica, on the island’s north-east coast.
  - Ferries link it with Livorno, Genoa and the French mainland.
  - Corsica belonged to Genoa until 1768, when it passed to France.
- **Seville** (`city:seville`)
  - Seville, on the Guadalquivir, grew rich on the trade with the Americas in the 16th century.
  - It is Spain’s only river port for sea-going ships.
  - Andalusia produces most of Spain’s olive oil.
- **Valencia** (`city:valencia`)
  - Its port is one of the busiest container ports in the Mediterranean.
- **Bilbao** (`city:bilbao`)
  - Iron ore from the nearby hills was exported to Britain in the 19th century.
  - The Guggenheim Museum, opened in 1997, helped transform the old industrial riverfront.
- **Essen** (`city:essen`)
  - Essen grew from a small town into a city of coal mines and steelworks.
  - The Krupp steel company was founded here in 1811.
- **Stuttgart** (`city:stuttgart`)
  - Mercedes-Benz and Porsche have their headquarters here.
  - Carl Benz and Gottlieb Daimler built some of the first motor cars in this region in the 1880s.
- **Gdańsk** (`city:gdansk`)
  - The Solidarity trade union was founded at its shipyard in 1980.
- **Katowice** (`city:katowice`)
  - Upper Silesia is the EU’s largest hard-coal mining area.
  - The city hosted the United Nations climate conference COP24 in 2018.
- **Zürich** (`city:zurich`)
  - Zürich, at the end of Lake Zürich, is Switzerland’s largest city and banking centre.
  - Its main station is one of the busiest in Europe.
- **Turin** (`city:turin`)
  - Fiat was founded here in 1899.
  - It was the first capital of unified Italy, from 1861 to 1865.
  - The Fréjus rail tunnel (1871) links it with France under the Alps.
- **Venice** (`city:venice`)
  - A railway causeway has joined it to the mainland since 1846.
  - Glassmakers have worked on the island of Murano since the 13th century.
  - The MOSE flood barriers at the lagoon inlets have been in use since 2020.
- **Bari** (`city:bari`)
  - Bari is the main port and city of Apulia, on the Adriatic.
- **Catania** (`city:catania`)
  - It was rebuilt in Baroque style after the earthquake of 1693.
  - Lava from Etna reached the city in 1669.
- **Cagliari** (`city:cagliari`)
  - Cagliari is the main city and port of Sardinia, the second-largest island in the Mediterranean.
  - Sardinia produces most of Italy’s cork, mainly in the Gallura region.
  - Ferries link it with the Italian mainland.
- **Copenhagen** (`city:copenhagen`)
  - The Øresund Bridge has linked it with Malmö since 2000.
  - Carlsberg was founded here in 1847.
- **Stavanger** (`city:stavanger`)
  - The first big Norwegian oil field, Ekofisk, was found in 1969.
  - The state energy company Equinor has its headquarters here.
- **Bergen** (`city:bergen`)
  - The Bergen Line to Oslo opened in 1909.
- **Gothenburg** (`city:gothenburg`)
  - Gothenburg, at the mouth of the Göta älv, has the largest port in the Nordic countries.
  - Volvo was founded here in 1927.
- **Sundsvall** (`city:sundsvall`)
  - Sundsvall grew in the 19th century as one of the world’s great sawmill districts.
  - After a fire in 1888 the centre was rebuilt in stone.
- **Kiruna** (`city:kiruna`)
  - Kiruna is Sweden’s northernmost town, built around a huge iron-ore mine.
  - The LKAB mine is the largest underground iron-ore mine in the world.
- **Helsinki** (`city:helsinki`)
  - It became the capital in 1812.
- **Oulu** (`city:oulu`)
  - Oulu is the largest city in northern Finland, at the mouth of the Oulujoki on the Gulf of Bothnia.
  - It grew rich exporting tar in the 19th century.
- **Tallinn** (`city:tallinn`)
  - Estonia’s capital has one of the best-preserved medieval old towns in northern Europe.
  - Ferries link it with Helsinki, about 80 km away.
- **Riga** (`city:riga`)
  - Riga, at the mouth of the Daugava, is the largest city of the Baltic states.
- **Kaliningrad** (`city:kaliningrad`)
  - It was part of Germany until 1945.
  - A mine on the coast nearby produces most of the world’s mined amber.
- **Minsk** (`city:minsk`)
  - Belarus’s capital lies on the main route between Warsaw and Moscow.
  - It was largely rebuilt after the Second World War with wide avenues.
- **Murmansk** (`city:murmansk`)
  - Murmansk, on the Kola Peninsula, is the largest city north of the Arctic Circle.
  - A railway from St Petersburg reached it in 1916.
- **Arkhangelsk** (`city:arkhangelsk`)
  - It was Russia’s main seaport before St Petersburg was founded.
- **Odesa** (`city:odesa`)
  - Odesa, founded in 1794, is Ukraine’s largest port on the Black Sea.
  - Its historic centre was added to the UNESCO World Heritage List in 2023.
- **Kryvyi Rih** (`city:kryvyirih`)
  - The Kryvbas is Ukraine’s main iron-ore basin.
  - Ore has been mined here since the late 19th century.
- **Chișinău** (`city:chisinau`)
  - It is the country’s main university and business centre.
- **Belgrade** (`city:belgrade`)
  - It is one of the oldest continuously inhabited cities in Europe.
- **Sarajevo** (`city:sarajevo`)
  - The assassination of Archduke Franz Ferdinand took place here in 1914.
  - It hosted the 1984 Winter Olympics.
- **Skopje** (`city:skopje`)
  - Much of the city was destroyed by an earthquake in 1963.
  - Mother Teresa was born here in 1910.
- **Thessaloniki** (`city:thessaloniki`)
  - Thessaloniki, founded in 315 BC, is the main port of northern Greece.
- **Sofia** (`city:sofia`)
  - The Alexander Nevsky Cathedral is one of the largest Orthodox cathedrals in the world.
- **Constanța** (`city:constanta`)
  - Constanța is Romania’s main port on the Black Sea.
  - The Danube–Black Sea Canal, opened in 1984, connects it with the Danube.
- **Wheat** (`good:wheat`)
  - Wheat is Europe’s most important grain and the basis of its bread.
  - France is the largest wheat producer in the European Union.
- **Sunflower Oil** (`good:sunflower`)
  - Ukraine and Russia together produce more than half of the world’s sunflower oil (early 2020s).
  - Romania and Bulgaria are the largest growers in the European Union.
  - The sunflower came to Europe from North America in the 16th century.
- **Potatoes** (`good:potatoes`)
  - The potato, brought from the Andes in the 16th century, became a staple food of northern Europe.
  - Germany, France and the Netherlands are the EU’s largest growers; Ukraine and Russia grow even more.
  - Potato blight caused the Irish Great Famine of 1845–1852.
- **Apples** (`good:apples`)
  - Apples are the most widely grown fruit of temperate Europe.
  - Poland is the largest apple producer in the European Union.
- **Citrus Fruit** (`good:citrus`)
  - Spain is one of the world’s biggest exporters of fresh oranges and mandarins.
- **Olive Oil** (`good:oliveoil`)
  - Spain is the world’s largest producer of olive oil.
  - Andalusia, Apulia and Crete are among the biggest olive-growing regions.
- **Wine** (`good:wine`)
  - Italy, France and Spain produce about half of the world’s wine (early 2020s).
  - Wine is one of Moldova’s main exports.
- **Beer** (`good:beer`)
  - Pilsner lager was first brewed in Plzeň in 1842.
  - Czechia has the highest beer consumption per person in the world.
  - Bavaria’s Reinheitsgebot of 1516 is one of the oldest food laws still referred to.
- **Tobacco** (`good:tobacco`)
  - Oriental tobacco grows best on poor, dry hillsides.
- **Cut Flowers** (`good:flowers`)
  - The Netherlands is the world’s largest exporter of cut flowers and flower bulbs.
  - Tulips reached the Netherlands from the Ottoman Empire in the 16th century.
  - A speculative bubble in tulip bulbs, “tulip mania”, collapsed in 1637.
- **Cork** (`good:cork`)
  - The bark is stripped by hand about every nine years without felling the tree.
  - Portugal produces about half of the world’s cork.
  - Most of it becomes wine stoppers; the rest goes into flooring and insulation.
- **Glassware** (`good:glass`)
  - Venice moved its glassmakers to the island of Murano in 1291.
- **Amber** (`good:amber`)
  - Most of the world’s mined amber comes from the Kaliningrad region.
- **Salmon** (`good:salmon`)
  - Norway produces about half of the world’s farmed Atlantic salmon.
- **Cod** (`good:cod`)
  - Cod from the Barents Sea and the Norwegian coast is one of Europe’s most important fish.
- **Timber** (`good:timber`)
  - Finland is the most forested country in Europe by share of land.
- **Pulp & Paper** (`good:pulp`)
  - Finland and Sweden are among the world’s largest pulp producers.
- **Textiles** (`good:textiles`)
  - Spinning and weaving were among Europe’s first factory industries.
  - The Industrial Revolution began with cotton mills in northern England in the 18th century.
  - Türkiye is one of the world’s largest exporters of clothing.
- **Coal** (`good:coal`)
  - The European Coal and Steel Community of 1951 was the forerunner of the European Union.
  - Germany closed its last hard-coal mine in 2018.
  - Poland’s Upper Silesia is the EU’s largest hard-coal mining area.
- **Iron Ore** (`good:ironore`)
  - Sweden is by far the largest iron-ore producer in the European Union.
  - The Kryvbas around Kryvyi Rih is Ukraine’s main ore field.
- **Steel** (`good:steel`)
  - Steel is iron with a little carbon, the main material of rails, bridges, ships and cars.
  - Steel making is one of the largest industrial sources of carbon dioxide.
- **Crude Oil** (`good:oil`)
  - Europe’s own oil comes mostly from under the North Sea.
  - North Sea oil began to flow in the early 1970s.
  - Norway is one of Europe’s largest oil producers.
  - Romania was one of the first countries to produce oil commercially, in the 1850s.
- **Chemicals** (`good:chemicals`)
  - BASF’s site at Ludwigshafen on the Rhine is one of the largest chemical complexes in the world.
- **Cars** (`good:cars`)
  - Europe is one of the world’s main car-making regions.
  - Carl Benz patented his motor car in Germany in 1886.
- **Rhine** (`water:rhine`)
  - The Rhine is Europe’s busiest inland waterway, flowing from the Swiss Alps to the North Sea.
- **Danube** (`water:danube`)
  - The Rhine–Main–Danube Canal (1992) links it with the North Sea.
  - Its delta is one of Europe’s largest wetlands.
- **Elbe** (`water:elbe`)
  - It flooded severely in 2002 and 2013.
- **Oder** (`water:oder`)
  - The great flood of 1997 struck Czechia, Poland and Germany.
- **Vistula** (`water:vistula`)
  - The Vistula is Poland’s longest river, flowing from the Carpathian foothills to the Baltic.
  - Long stretches remain wild, with sandbanks and islands.
- **Loire** (`water:loire`)
  - The Loire is the longest river entirely in France, flowing from the Massif Central to the Atlantic.
- **Po** (`water:po`)
  - The Po is Italy’s longest river, flowing east from Monte Viso to the Adriatic.
  - It drains the Po Valley, Italy’s main farming and industrial region.
  - It floods most often in autumn.
- **Volga** (`water:volga`)
  - The Volga is Europe’s longest river, flowing from the Valdai Hills to the Caspian Sea.
  - Only its upper course, north of Moscow, appears on this board.
- **Tagus** (`water:tagus`)
  - The Tagus is the longest river of the Iberian Peninsula.
- **Lake Geneva** (`water:geneva`)
  - Lake Geneva (Lac Léman) is one of the largest lakes in Western Europe.
  - Paddle steamers have sailed on it since the 19th century.
- **Lake Constance** (`water:constance`)
  - The three countries have never agreed on borders across the lake itself.
- **Lake Balaton** (`water:balaton`)
  - Lake Balaton is the largest lake in Central Europe, long and very shallow.
  - Hungarians call it the “Hungarian Sea”.
  - Its average depth is only about 3 m.
- **Lake Vänern** (`water:vanern`)
  - Vänern is the largest lake in Sweden and in the European Union.
- **Lake Ladoga** (`water:ladoga`)
  - Lake Ladoga, north-east of St Petersburg, is the largest lake in Europe.
- **Lake Onega** (`water:onega`)
  - Lake Onega is the second-largest lake in Europe.
- **Channel Tunnel** (`water:channeltunnel`)
  - The Channel Tunnel has carried trains under the Strait of Dover between Folkestone and Calais since 1994.
  - It has the longest undersea section of any tunnel in the world.
- **Great Belt Fixed Link** (`water:greatbelt`)
  - Trains began using it in 1997 and road traffic in 1998.
- **Øresund Bridge** (`water:oresund`)
  - The Øresund Bridge and tunnel have linked Copenhagen and Malmö by road and rail since 2000.
  - Thousands of people commute across it every day.
- **Alps** (`feature:alps`)
  - The Alps are Europe’s highest mountains, a great arc from the Mediterranean to Vienna.
  - Mont Blanc, about 4,800 m, is the highest peak.
- **Pyrenees** (`feature:pyrenees`)
  - The Pyrenees form a high wall between Spain and France.
  - Aneto, about 3,400 m, is the highest peak.
  - The small country of Andorra lies high in the eastern Pyrenees.
  - The Canfranc railway through the Somport tunnel has been closed to through traffic since 1970.
- **Cantabrian Mountains** (`feature:cantabrian`)
  - The Picos de Europa are their highest part.
- **Meseta Central** (`feature:meseta`)
  - It lies mostly between 600 and 1,000 m above sea level.
- **Massif Central** (`feature:massifcentral`)
  - The Millau Viaduct (2004) carries a motorway across the Tarn valley.
- **Black Forest** (`feature:blackforest`)
  - The Black Forest Railway (1873) climbs through many tunnels.
- **Apennines** (`feature:apennines`)
  - Their highest peak, Corno Grande in the Gran Sasso, is about 2,900 m.
- **Po Valley** (`feature:povalley`)
  - The Po Valley is Italy’s largest plain, between the Alps and the Apennines.
  - It is Italy’s most productive farming region, with rice, maize and dairy herds.
- **Carpathians** (`feature:carpathians`)
  - The High Tatras are their highest part.
- **Balkan Mountains** (`feature:balkanmts`)
  - The Shipka Pass is one of their best-known crossings.
  - Their highest peak, Botev, is about 2,400 m.
- **Wallachian Plain** (`feature:wallachia`)
  - It is Romania’s main grain-growing region.
- **North European Plain** (`feature:northeuropeanplain`)
  - Most of it lies below 200 m.
- **Scandinavian Mountains** (`feature:scandinavianmts`)
  - Galdhøpiggen, about 2,470 m, is the highest peak in Northern Europe.
- **Finnish Lakeland** (`feature:finnishlakeland`)
  - Saimaa is the largest lake system.
  - The rare Saimaa ringed seal lives only here.
- **Jutland** (`feature:jutland`)
  - Jutland is the peninsula that holds mainland Denmark and northern Germany.
  - The Kiel Canal (1895) cuts across its base, linking the North Sea with the Baltic.
- **Kola Peninsula** (`feature:kola`)
  - Murmansk is its main city.
  - The Kola Superdeep Borehole, over 12 km deep, is the deepest hole ever drilled.
- **Scottish Highlands** (`feature:highlands`)
  - Ben Nevis, about 1,345 m, is the highest mountain in the British Isles.
- **Peloponnese** (`feature:peloponnese`)
  - The Corinth Canal (1893) cuts through the narrow isthmus that joins it to the mainland.
- **Bosporus** (`feature:bosporus`)
  - Passage of ships is governed by the Montreux Convention of 1936.
- **Dock strikes** (`event:port-strike`)
  - Dockworkers at Felixstowe, Britain’s busiest container port, struck for eight days in August 2022.
  - French ports were hit by strikes during the pension-reform protests of 2023.
- **Rail strikes** (`event:rail-strike`)
  - The French strikes of late 1995 stopped most of the country’s trains for about three weeks.
  - Germany’s train drivers’ union held a series of strikes in 2023–2024.
  - Britain saw many rail strikes in 2022–2023.
- **General strikes** (`event:general-strike`)
  - A general strike calls on workers in all industries to stop work at once.
  - The British General Strike of May 1926 lasted nine days.
  - In France in May 1968, millions of workers joined strikes alongside student protests.
- **Rhine low water** (`event:rhine-low-water`)
  - In dry summers and autumns the Rhine can fall so low that barges can carry only part of a load.
  - In autumn 2018 the gauge at Kaub, a key shallow stretch, fell to a record low.
  - Low water returned in summer 2022.
- **Rhine floods** (`event:rhine-flood`)
  - Floods in December 1993 and January 1995 swamped Cologne’s old town.
  - In 1995 about 250,000 people were evacuated in the Netherlands.
- **Central European floods** (`event:central-european-floods`)
  - In August 2002, floods on the Vltava, Elbe and Danube swamped Prague and Dresden.
  - In June 2013 the Danube and Elbe flooded again, from Bavaria to Hungary.
  - In May and June 2010 the Vistula flooded large areas of Poland.
- **The 1997 Oder flood** (`event:oder-flood`)
  - In July 1997 weeks of rain caused the “Flood of the Millennium” on the Oder.
  - More than 100 people died in Poland and Czechia.
- **The 1910 Paris flood** (`event:seine-flood`)
  - In January 1910 the Seine flooded Paris for weeks.
  - The river rose about 8.6 m at the Austerlitz gauge.
  - In June 2016 the Louvre closed to move art away from a new flood.
- **The 1951 Po flood** (`event:po-flood`)
  - In November 1951 the Po broke its banks and flooded the Polesine, near its delta.
  - Well over 100,000 people had to leave their homes.
  - Heavy autumn rain over the Alps and Apennines causes most Po floods.
  - Floods struck the Po basin again in 1994 and 2000.
- **Alpine snow and avalanches** (`event:alpine-snow`)
  - In February 1999 a series of avalanches struck the Alps, including the deadly one at Galtür in Austria.
- **Mount Etna** (`event:etna`)
  - Mount Etna, above Catania, is Europe’s highest active volcano and one of the most active in the world.
  - It is about 3,350 m high, though its height changes with eruptions.
- **Storm Filomena** (`event:filomena`)
  - Storm Filomena brought central Spain its heaviest snowfall in about 50 years in January 2021.
- **Winter on the mountain railways** (`event:nordic-winter`)
  - The Bergen Line crosses the Hardangervidda plateau at about 1,220 m at Finse.
- **The 2012 cold wave** (`event:cold-wave-2012`)
  - In late January and February 2012 a long cold wave from Russia gripped Eastern Europe.
- **The Beast from the East** (`event:beast-from-the-east`)
  - In late February and early March 2018 cold air from Russia, the “Beast from the East”, met Storm Emma.
- **The 1953 North Sea flood** (`event:north-sea-surge`)
  - On 31 January and 1 February 1953 a storm surge broke through the dykes of the Netherlands and the east coast of England.
  - Over 1,800 people died in the Netherlands and over 300 in England.
  - It also led to London’s Thames Barrier, finished in 1982.
- **Atlantic windstorms** (`event:atlantic-windstorms`)
  - The Great Storm of October 1987 felled millions of trees in southern England.
  - Storm Eunice in February 2022 brought record gusts to England.
  - Britain and Ireland have given names to major storms since 2015.
- **Storm Gudrun** (`event:gudrun`)
  - Storm Gudrun swept across Denmark and southern Sweden on 8–9 January 2005.
  - It blew down about 75 million m³ of forest in southern Sweden.
- **Medicanes** (`event:medicanes`)
  - Medicanes are storms that form over the warm Mediterranean and can look like small hurricanes.
  - Medicane Ianos struck western Greece in September 2020.
  - Storm Daniel caused huge floods in Thessaly in September 2023 before reaching Libya.
- **Windstorm Kyrill** (`event:kyrill`)
  - Windstorm Kyrill crossed Britain and Central Europe on 18 January 2007.
  - Deutsche Bahn stopped all long-distance trains across Germany.
- **The 2019 heatwave** (`event:heatwave-2019`)
  - In July 2019 a heatwave set temperature records across Western Europe.
  - Paris reached a record of about 42.6 °C on 25 July 2019.
- **The 1999 İzmit earthquake** (`event:izmit-earthquake`)
  - On 17 August 1999 a magnitude 7.6 earthquake struck İzmit, east of Istanbul.
  - More than 17,000 people died.
- **Ice storms** (`event:freezing-rain`)
  - Freezing rain coats everything in ice, bringing down power lines and trees.
  - In December 2010 freezing rain cut power to Moscow’s Domodedovo airport.
  - In February 2014 an ice storm wrecked forests and railways in Slovenia.
- **Alpine landslides** (`event:alpine-landslides`)
  - A landslide in the Maurienne valley in August 2023 closed the Fréjus rail line between France and Italy until March 2025.
  - A large rockslide from Piz Cengalo struck the Swiss village of Bondo in 2017.
- **Windfall taxes** (`event:windfall-tax`)
  - Governments sometimes tax unusually high profits with a temporary “windfall tax”.
  - In 2022 the EU set a temporary “solidarity contribution” on the surplus profits of fossil-fuel companies.
  - The UK introduced an Energy Profits Levy in 2022.
