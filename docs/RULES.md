# Chalkline Rails — Rules (v1)

An original "crayon rails" game: build track across a continent, fulfil delivery
contracts, upgrade your locomotive, and be first to link the great cities and
amass a fortune. Map layouts, city selections, goods lists, payouts and cards are
original to this project (South America uses real geography, city names and products). Every number below lives in `src/content/config.ts`, so it can be tuned
without code changes.

## 1. Components (digital)
- **Map**: a triangular lattice of *mileposts* (dots) on a continent chosen at
  New Game: **South America** (default, real geography), **North America** (real geography) or the fictional
  **Meridia**. Each milepost has a terrain type. Track is built along the edges
  between adjacent mileposts (6 neighbours).
- **Cities**: *Capitals* (major, 7-milepost cluster), *Towns* (medium), *Villages* (small).
  Each city may *supply* one or more goods.
- **Goods**: a limited supply of each good (default 4 of each), shared by everyone.
- **Contract deck**: contract cards (3 demands each: deliver *good* to *city* for
  *payout*) mixed with event cards.
- **Trains**: 4 classes (see §6).

## 2. Setup
- 2–6 players, any mix of human (hot-seat) and AI.
- Each player starts with **ƒ50M** (florins, millions), a Freight train, and 3 contracts.
- Seat order is randomised by the game seed.

## 3. Build costs (per track segment, paid for the milepost you build INTO)
| Terrain entered | Cost |
|---|---|
| Plain | 1 |
| Hills | 2 |
| Jungle | 3 (movement unaffected) |
| Peaks | 5 |
| Village / Town | 3 |
| Capital (entering the cluster from outside) | 5 |
| + crossing a river | +2 |
| + crossing a lake/sound | +3 |
| Ferry line (whole line, built from a port) | listed per ferry (6–16) |

- Track inside a Capital cluster is pre-built and free for everyone to use.
- Maximum **ƒ20M of spending per turn** on building and/or upgrading combined.
- Your network may be disconnected; new track must start at a Capital or extend
  your existing track.

## 4. Opening (Capital start rules)
- The first **2 turns** of each player are build-only (no train movement).
  Round 1 goes in seat order, round 2 in reverse order.
- A player's first track must start from a Capital milepost.
- At most **2 segments** per player per turn may be built leading out of any one Capital.
- City limits: a Village accepts track from at most **2 players**, a Town from at
  most **3**. Capitals have no limit.

## 5. Turn structure (from turn 3)
1. **Move** your train up to its speed in mileposts along track (yours or others').
   Picking up / delivering goods in a city does not cost movement.
   Moving through a Capital cluster costs movement as normal.
2. **Load / deliver** at any city you pass through or stop in (any time during movement).
3. **Build or upgrade** up to ƒ20M total.
Alternative action: **Discard hand** — discard all 3 contracts, draw 3 new, and your turn ends
(no movement, no building).

## 6. Trains
| Train | Speed | Capacity |
|---|---|---|
| Freight | 9 | 2 |
| Fast Freight | 12 | 2 |
| Heavy Freight | 9 | 3 |
| Express Hauler | 12 | 3 |
Upgrading costs **ƒ20M** (uses the whole build budget that turn). Freight → Fast or Heavy;
Fast/Heavy → Express Hauler. Upgrading ends any building that turn.

## 7. Contracts & delivery
- Pick up any good at any city that supplies it, if supply remains.
- Deliver a good to a city named on one of your contracts: collect the payout, return
  the good to the supply, discard that contract card (only that one demand is used),
  and draw replacements until you hold 3 contracts again. Events drawn are resolved
  immediately.
- You may carry goods you have no contract for, and dump them in any city (no pay).

## 8. Shared track fees
- Moving onto another player's track costs **ƒ4M per opponent** whose track you used
  that turn, paid to them. If you cannot pay, you may not use their track.

## 9. Ferries & water
- Building a ferry line costs the listed amount. Ferry lines may be owned by at most
  2 players.
- Moving onto a ferry ends your movement at the near port. Next turn you start on the
  far port and move at **half speed** (rounded up).

## 10. Events (resolved on draw, then draw again)
Examples (data-driven in `src/content/events.ts`):
- **Rail strike** (region/coastal/all): no pickups or deliveries in affected cities until
  the affected player's next turn.
- **Flood** on a named river: all track crossing that river is destroyed; no new building
  over it until the end of the drawing player's next turn.
- **Blizzard** in a region: trains in hills/peaks move at half speed; no building in peaks.
- **Gale** on a coast: half speed within N mileposts of the coast; ferries closed.
- **Derailment** near Capitals: affected trains lose 1 good and their next turn.
- **Windfall tax**: every player pays a tax based on cash bands.
Each event lasts until the drawing player's next turn begins.

## 11. Winning
At the end of your turn, if you have at least the game's **cash target** and your connected
network links **7 of the 8 Capitals**, you win immediately.

- **Game length** (chosen at New Game): Short **ƒ250M**, Standard **ƒ350M** (default),
  Long **ƒ450M**. The target is stored with the game; games saved before this option
  existed use `rules.winCash` (ƒ250M).

## 12. Learning mode: quiz bonus
At the very start of your turn (before any other action) you may answer one geography
question; a correct answer earns a small bonus (`rules.quizBonusOptions`, default ƒ1M or ƒ2M),
at most once per turn. It does not count as your turn's action, so you may still discard your
hand afterwards. The AI never uses it.
