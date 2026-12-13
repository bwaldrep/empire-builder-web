# Chalkline Rails — Architecture

## Product goals
- Play a full crayon-rails game on a phone, in the browser, installable (PWA), fully offline.
- Hot-seat for 2–6 humans, any mix with AI opponents.
- All data stays on the device (IndexedDB). No server, no accounts, no analytics.

## Stack
- Vite + React 19 + TypeScript (strict). Vitest for tests.
- `vite-plugin-pwa` for manifest + service worker (offline-first, auto-update).
- `idb-keyval` for persistence.
- Map rendered on a single `<canvas>` (thousands of dots and segments; SVG is too slow on phones),
  with a lightweight DOM overlay for UI chrome.

## Layers (dependency direction: ui → ai → engine ← content)
```
src/
  engine/    pure, deterministic rules. No DOM, no React, no Date.now/Math.random.
    types.ts       the contract (read this first)
    rng.ts         mulberry32 seeded RNG operating on state.rng
    map.ts         lattice geometry, neighbours, edge keys, terrain lookup, coastal set
    build.ts       build cost + legality, ferries, capital-exit + city-limit rules
    move.ts        movement, fees, ferries, reachable(), findPath()
    cards.ts       deck, drawing, events resolution
    index.ts       createGame, applyAction, public helpers
    *.test.ts
  content/   original game data (Meridia continent, goods, contracts, events, config)
    config.ts      RulesConfig
    map.ts         MapDef for Meridia
    goods.ts       GoodDef[]
    contracts.ts   generated deterministically from map distances + good scarcity
    events.ts      EventCard[]
    index.ts       exports `meridia: GameContent`
  ai/        heuristic bot; runs in a Web Worker
    planner.ts     choose target demands (profit / estimated turns), plan build + move
    bot.ts         `chooseActions(content, state, player): Action[]` for a whole turn
    worker.ts      Web Worker wrapper
  storage/   IndexedDB: saved games list, autosave after every action, settings
  ui/        React screens and the canvas map renderer
    screens/       Home, NewGame, Game, HandOff (hot-seat privacy), GameOver, Rules
    map/           MapCanvas (pan/pinch-zoom, hit-testing), draw layers
    panels/        Hand (contracts), Train/Loads, Build controls, Log
```

## Key decisions
1. **Reducer + action log.** `applyAction(content, state, action)` returns a new state or an error.
   The UI validates by calling the engine; it never duplicates rule logic. Saves store the
   full state (small: tens of KB) after every action, so killing the browser tab never loses a game.
2. **Determinism.** Seeded RNG in state → bug reports are reproducible from (seed, actions).
3. **Content as data.** Map is ASCII grids + lists; every rule number lives in `RulesConfig`.
   Tests use a tiny fixture map, not Meridia, so content can change without breaking tests.
4. **Hot-seat privacy.** Between human turns a "Pass to <name>" screen hides contracts.
   Contracts are hidden information; everything else is public.
5. **AI off the main thread.** The bot runs in a Worker and returns a list of actions, which
   the UI replays with short animations. The AI uses only the public engine helpers + its own hand.
6. **Mobile UX.** Portrait-first. One-thumb bottom sheet for contracts/train/actions; map takes
   the rest. Build mode: tap a start milepost, then tap a destination; the engine's cheapest
   build path is previewed with its cost; confirm to commit. Move mode: tap destination,
   preview path + fees, confirm. Large hit targets (snap to nearest milepost within ~24px).

## Milestones
- **M1 Engine + content** — rules complete with unit tests; Meridia map playable in tests.
- **M2 Playable hot-seat UI** — new game, map, build, move, deliver, save/resume, PWA install.
- **M3 AI opponent** — heuristic bot completes full games vs itself in tests (no stalls).
- **M4 Polish** — events visuals, rules screen, animations, accessibility, balancing pass
  (AI-vs-AI simulations to tune payouts and game length).
