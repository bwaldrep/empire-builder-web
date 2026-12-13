# Meridia — content guide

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
