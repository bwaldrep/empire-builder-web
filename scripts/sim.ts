// AI-vs-AI simulation.
// Usage: node scripts/sim.ts [games=10] [players=2] [roundCap=300] [seed0=1] [contentId]
// Env overrides for balance experiments (content files are not touched):
//   WIN_CASH=300  PAYOUT_MULT=1.2  SIM_VERBOSE=1  AI_TUNE='{"buildCharge":0.6}'
// Prints one line per game and aggregate stats. Not type-checked (Node globals).
import { existsSync } from 'node:fs';
import { applyAction, connectedCapitals, createGame } from '../src/engine/index.ts';
import { meridia } from '../src/content/index.ts';
import { chooseTurn } from '../src/ai/bot.ts';
import { TUNE } from '../src/ai/planner.ts';

// AI_TUNE='{"buildCharge":0.6}' overrides strategy constants for experiments.
if (process.env.AI_TUNE) Object.assign(TUNE, JSON.parse(process.env.AI_TUNE));

let base = meridia;
const registryPath = new URL('../src/content/registry.ts', import.meta.url);
let registry = null;
if (existsSync(registryPath)) registry = await import(registryPath.href);
const contentId = process.argv[6] ?? registry?.defaultContentId ?? meridia.map.id;
if (registry?.getContent) base = registry.getContent(contentId) ?? (contentId === meridia.map.id ? meridia : null);
else if (contentId !== meridia.map.id) base = null;
if (!base) {
  console.error(`Unknown content id "${contentId}"`);
  process.exit(1);
}
const winCash = process.env.WIN_CASH ? Number(process.env.WIN_CASH) : base.rules.winCash;
const mult = process.env.PAYOUT_MULT ? Number(process.env.PAYOUT_MULT) : 1;
const content =
  winCash === base.rules.winCash && mult === 1
    ? base
    : {
        ...base,
        rules: { ...base.rules, winCash },
        contracts: base.contracts.map((c) => ({ ...c, demands: c.demands.map((d) => ({ ...d, payout: Math.round(d.payout * mult) })) })),
      };
console.log(`content ${contentId}, winCash ${winCash}, payout x${mult}`);

const games = Number(process.argv[2] ?? 10);
const nPlayers = Number(process.argv[3] ?? 2);
const roundCap = Number(process.argv[4] ?? 300);
const seed0 = Number(process.argv[5] ?? 1);
const verbose = process.env.SIM_VERBOSE === '1';

const colors = ['#c33', '#33c', '#3a3', '#c90', '#909', '#099'];

function playGame(seed) {
  const players = Array.from({ length: nPlayers }, (_, i) => ({ name: `AI${i + 1}`, color: colors[i], kind: 'ai' }));
  let s = createGame(content, { seed, players });
  const stats = players.map(() => ({ deliveries: 0, discards: 0, stalls: 0, turns: 0, ms: 0, maxMs: 0, upgrades: 0, payout: 0 }));
  let illegal = 0;
  let playerTurns = 0;
  const maxTurns = roundCap * nPlayers + 2 * nPlayers;
  while (s.phase !== 'gameOver' && playerTurns < maxTurns) {
    const p = s.turn.player;
    const t0 = performance.now();
    const actions = chooseTurn(content, s, p);
    const dt = performance.now() - t0;
    const st = stats[p];
    st.turns++;
    st.ms += dt;
    st.maxMs = Math.max(st.maxMs, dt);
    const cash0 = s.players[p].cash;
    let progress = false;
    if (!actions.length || actions[actions.length - 1].type !== 'endTurn' && actions[actions.length - 1].type !== 'discardHand') {
      illegal++;
      console.log(`  !! seed ${seed} turn ${s.turn.number}: bad action list`, JSON.stringify(actions));
    }
    for (const a of actions) {
      const r = applyAction(content, s, a);
      if (!r.ok) {
        illegal++;
        console.log(`  !! seed ${seed} turn ${s.turn.number} P${p}: illegal ${a.type}: ${r.error}`);
        const e = applyAction(content, s, { type: 'endTurn', player: p });
        if (e.ok) s = e.state;
        break;
      }
      s = r.state;
      if (a.type === 'deliver') {
        st.deliveries++;
        progress = true;
      }
      if (a.type === 'discardHand') {
        st.discards++;
        progress = true;
      }
      if (a.type === 'upgrade') st.upgrades++;
      if (a.type === 'move' || a.type === 'build' || a.type === 'buildFerry' || a.type === 'upgrade' || a.type === 'pickup') progress = true;
    }
    if (s.phase === 'play' || s.phase === 'gameOver') {
      if (!progress) st.stalls++;
    }
    if (verbose) console.log(`  t${s.turn.number} P${p} cash ${cash0}->${s.players[p].cash} ${actions.map((a) => a.type).join(',')}`);
    // Keep the log from growing without bound (sim only).
    if (s.log.length > 200) s = { ...s, log: s.log.slice(-50) };
    playerTurns++;
  }
  const rounds = Math.ceil(playerTurns / nPlayers);
  return { seed, s, stats, rounds, illegal, finished: s.phase === 'gameOver' };
}

const results = [];
for (let g = 0; g < games; g++) {
  const seed = seed0 + g;
  const r = playGame(seed);
  results.push(r);
  const parts = r.s.players.map((pl, i) => {
    const st = r.stats[i];
    const caps = connectedCapitals(content, r.s, i).length;
    return `${pl.name}: ƒ${pl.cash} caps ${caps} del ${st.deliveries} disc ${st.discards} stall ${st.stalls} ${pl.train} ${(st.ms / st.turns).toFixed(1)}ms(max ${st.maxMs.toFixed(0)})`;
  });
  console.log(`seed ${seed}: ${r.finished ? `winner ${r.s.players[r.s.winner].name}` : 'NO WINNER'} rounds ${r.rounds}${r.illegal ? ` ILLEGAL ${r.illegal}` : ''}\n   ${parts.join('\n   ')}`);
}

const fin = results.filter((r) => r.finished);
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const allStats = results.flatMap((r) => r.stats);
const totalTurns = allStats.reduce((a, s) => a + s.turns, 0);
console.log('\n=== aggregate ===');
console.log(`games ${results.length}, players ${nPlayers}, finished ${fin.length} (${((100 * fin.length) / results.length).toFixed(0)}%) within ${roundCap} rounds`);
console.log(`avg rounds (finished) ${avg(fin.map((r) => r.rounds)).toFixed(1)}; min ${Math.min(...fin.map((r) => r.rounds))} max ${Math.max(...fin.map((r) => r.rounds))}`);
console.log(`avg deliveries/player ${avg(allStats.map((s) => s.deliveries)).toFixed(1)}, discards/player ${avg(allStats.map((s) => s.discards)).toFixed(1)}`);
console.log(`stall turns ${allStats.reduce((a, s) => a + s.stalls, 0)} of ${totalTurns} (${((100 * allStats.reduce((a, s) => a + s.stalls, 0)) / totalTurns).toFixed(1)}%)`);
console.log(`illegal ${results.reduce((a, r) => a + r.illegal, 0)}`);
console.log(`ms/turn avg ${(allStats.reduce((a, s) => a + s.ms, 0) / totalTurns).toFixed(1)}, max ${Math.max(...allStats.map((s) => s.maxMs)).toFixed(0)}`);
const wins = new Map();
for (const r of fin) wins.set(r.s.winner, (wins.get(r.s.winner) ?? 0) + 1);
console.log(`wins by seat id: ${[...wins.entries()].map(([k, v]) => `P${k}:${v}`).join(' ')}`);
