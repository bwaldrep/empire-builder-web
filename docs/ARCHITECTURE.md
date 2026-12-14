# Chalkline Rails — Architecture

## Product goals
- Play a full crayon-rails game on a phone, in the browser, installable (PWA), fully offline.
- Hot-seat for 2–6 humans, any mix with AI opponents.
- All data stays on the device (IndexedDB). No server, no accounts, no analytics.

## Stack — zero third-party dependencies (hard rule)
- **Runtime: no dependencies at all.** Plain TypeScript + DOM APIs; no React/UI framework.
- **Dev: only `typescript`.** No bundler: `tsc` emits ES modules to `dist/`, browsers load them natively.
- Tests: Node's built-in runner (`node --test`, runs `.ts` directly via type stripping) +
  `node:assert/strict`. Types for those come from `src/types/node-shims.d.ts` (no @types/node).
- Persistence: raw IndexedDB API (small promise wrapper in `src/storage`).
- PWA: hand-written `public/manifest.webmanifest` + `src/sw.ts` (compiled with `tsconfig.sw.json`;
  `scripts/build.ts` injects the precache list and version hash).
- Map rendered on a single `<canvas>`; UI chrome is plain DOM built by small TS view functions.

### Code conventions (required by the toolchain)
- Relative imports use the `.ts` extension: `import { x } from './map.ts'` (tsc rewrites to `.js`).
- `erasableSyntaxOnly`: no `enum`, no `namespace`, no constructor parameter properties.
- Type-only imports use `import type`.
- Generator/dev scripts are `.ts` run by `node file.ts`.
- Commands: `npm test`, `npm run typecheck`, `npm run build`, `npm run dev` (http://localhost:5173).

## Layers (dependency direction: ui → ai → engine ← content)
```
src/
  engine/    pure, deterministic rules. No DOM, no React, no Date.now/Math.random.
    types.ts       the contract (read this first)
    rng.ts         mulberry32 seeded RNG operating on state.rng
    clone.ts       fast GameState copy used by the reducer (log capped at LOG_LIMIT=200 entries)
    map.ts         lattice geometry, neighbours, edge keys, terrain lookup, coastal set
    build.ts       build cost + legality, ferries, capital-exit + city-limit rules
    move.ts        movement, fees, ferries, reachable(), findPath()
    cards.ts       deck, drawing, events resolution
    index.ts       createGame, applyAction, public helpers
    *.test.ts
  content/   original game data (content packs, goods, contracts, events, config)
    registry.ts    contentPacks, defaultContentId ('south-america'), getContent(id), contentPackList
    south-america/ default pack (generated map + contracts, goods, events, atlas); see CONTENT.md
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
  ui/        DOM screens (plain TS) and the canvas map renderer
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
   build path is previewed with its cost; confirm to commit. Route "Draw" (setting `buildRoute`):
   drag a finger from your track / a capital along the dots to build exactly that line, with a live
   per-segment verdict from the engine (`ui/map/draw-route.ts`, pure + tested). Move mode: tap destination,
   preview path + fees, confirm. Large hit targets (snap to nearest milepost within ~24px).

## Milestones
- **M1 Engine + content** — rules complete with unit tests; Meridia map playable in tests.
- **M2 Playable hot-seat UI** — new game, map, build, move, deliver, save/resume, PWA install.
- **M3 AI opponent** — heuristic bot completes full games vs itself in tests (no stalls).
- **M4 Polish** — events visuals, rules screen, animations, accessibility, balancing pass
  (AI-vs-AI simulations to tune payouts and game length).
