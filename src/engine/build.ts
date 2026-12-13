/**
 * Track building, ferries and train upgrades (RULES §3, §4, §6, §9).
 */
import { blizzardRegions, floodedWater, log } from './cards.ts';
import { cloneState } from './clone.ts';
import { areAdjacent, edgeKey, getMapIndex, isClusterEdge, isValidMilepost } from './map.ts';
import type { GameContent, GameState, MilepostId, TrainType } from './types.ts';

export type CostCheck = { ok: true; cost: number } | { ok: false; error: string };

/** Players who own a ferry line (in build order). */
export function ferryOwners(state: GameState, ferryId: string): number[] {
  return state.players.filter((p) => p.ferries.includes(ferryId)).map((p) => p.id);
}

/**
 * For each milepost, the players connected to it: by owned track touching it,
 * or by owning a ferry with a port there (used for village/town player limits).
 * Pass `content` to include ferry ports.
 */
export function playersTouching(state: GameState, content?: GameContent): Map<MilepostId, Set<number>> {
  const out = new Map<MilepostId, Set<number>>();
  const add = (m: MilepostId, owner: number) => {
    let s = out.get(m);
    if (!s) out.set(m, (s = new Set()));
    s.add(owner);
  };
  const track = state.track;
  for (const k in track) {
    const owner = track[k];
    const i = k.indexOf('-');
    add(Number(k.slice(0, i)), owner);
    add(Number(k.slice(i + 1)), owner);
  }
  if (content) {
    const idx = getMapIndex(content.map);
    for (const p of state.players) {
      for (const fid of p.ferries) {
        const f = idx.ferries.get(fid);
        if (f) for (const m of f.ends) add(m, p.id);
      }
    }
  }
  return out;
}

/** Error if `player` may not connect to the village/town at `m` (player limit), else null. */
export function cityLimitError(
  content: GameContent,
  player: number,
  m: MilepostId,
  touching: Map<MilepostId, Set<number>>,
): string | null {
  const idx = getMapIndex(content.map);
  const t = idx.terrain[m];
  if (t !== 'village' && t !== 'town') return null;
  const limit = t === 'village' ? content.rules.villagePlayerLimit : content.rules.townPlayerLimit;
  const set = touching.get(m);
  if (set && !set.has(player) && set.size >= limit) {
    const city = idx.cities.get(idx.cityAt[m] ?? '');
    return `${city?.name ?? 'That city'} already has track from ${limit} players (the ${t} limit).`;
  }
  return null;
}

/** Mileposts on a player's own network: ends of own track + own ferry ports. */
export function networkNodes(content: GameContent, state: GameState, player: number): Set<MilepostId> {
  const nodes = new Set<MilepostId>();
  const track = state.track;
  for (const k in track) {
    if (track[k] !== player) continue;
    const i = k.indexOf('-');
    nodes.add(Number(k.slice(0, i)));
    nodes.add(Number(k.slice(i + 1)));
  }
  const idx = getMapIndex(content.map);
  for (const fid of state.players[player]?.ferries ?? []) {
    const f = idx.ferries.get(fid);
    if (f) {
      nodes.add(f.ends[0]);
      nodes.add(f.ends[1]);
    }
  }
  return nodes;
}

/** Why the player may not build/upgrade right now, or null if they may. */
export function turnBuildError(state: GameState, player: number): string | null {
  if (state.phase === 'gameOver') return 'The game is over.';
  if (!state.players[player]) return 'Unknown player.';
  if (state.turn.player !== player) return "It is not this player's turn.";
  if (state.turn.upgraded) return 'You upgraded your train this turn, so you cannot build any more.';
  return null;
}

/**
 * Static legality + cost of building the segment from -> to for `player`
 * (ignores connectivity, capital-exit limits, budget and cash).
 * Cost is 0 for own track or capital-cluster edges (nothing to build).
 */
export function edgeBuildCost(
  content: GameContent,
  state: GameState,
  player: number,
  from: MilepostId,
  to: MilepostId,
  touching?: Map<MilepostId, Set<number>>,
): CostCheck {
  const map = content.map;
  const rules = content.rules;
  if (!isValidMilepost(map, from) || !isValidMilepost(map, to)) return { ok: false, error: 'Milepost is off the map.' };
  if (!areAdjacent(map, from, to)) return { ok: false, error: 'Track can only join neighbouring mileposts.' };
  const idx = getMapIndex(map);
  if (idx.terrain[from] === 'none' || idx.terrain[to] === 'none') return { ok: false, error: 'You cannot build over the sea.' };
  if (isClusterEdge(map, from, to)) return { ok: true, cost: 0 };
  const key = edgeKey(from, to);
  const owner = state.track[key];
  if (owner === player) return { ok: true, cost: 0 };
  if (owner !== undefined) return { ok: false, error: `That segment already belongs to ${state.players[owner]?.name ?? 'another player'}.` };

  const water = idx.waterByEdge.get(key) ?? [];
  if (water.length) {
    const flooded = floodedWater(content, state);
    const f = water.find((w) => flooded.has(w.id));
    if (f) return { ok: false, error: `${f.name} is flooded: no building across it until the flood ends.` };
  }
  const bliz = blizzardRegions(content, state);
  if (bliz.size) {
    for (const m of [from, to]) {
      const r = idx.region[m];
      if (idx.terrain[m] === 'peaks' && r !== null && bliz.has(r)) {
        return { ok: false, error: 'A blizzard prevents building in the peaks.' };
      }
    }
  }
  const touch = touching ?? playersTouching(state, content);
  for (const m of [from, to]) {
    const err = cityLimitError(content, player, m, touch);
    if (err) return { ok: false, error: err };
  }
  let cost = rules.terrainCost[idx.terrain[to] as Exclude<typeof idx.terrain[number], 'none'>];
  for (const w of water) cost += w.kind === 'river' ? rules.riverCost : rules.lakeCost;
  return { ok: true, cost };
}

/** Capitals whose cluster this edge leaves/enters (one end inside, one outside). */
export function capitalExitsOf(content: GameContent, from: MilepostId, to: MilepostId): string[] {
  const cap = getMapIndex(content.map).capitalAt;
  const out: string[] = [];
  const a = cap[from];
  const b = cap[to];
  if (a !== null && a !== b) out.push(a);
  if (b !== null && b !== a) out.push(b);
  return out;
}

interface BuildCtx {
  nodes: Set<MilepostId>;
  touching: Map<MilepostId, Set<number>>;
}

function segmentCheck(
  content: GameContent,
  state: GameState,
  player: number,
  from: MilepostId,
  to: MilepostId,
  ctx: BuildCtx,
): CostCheck {
  const c = edgeBuildCost(content, state, player, from, to, ctx.touching);
  if (!c.ok || c.cost === 0) return c;
  const idx = getMapIndex(content.map);
  if (!ctx.nodes.has(from) && idx.capitalAt[from] === null) {
    return { ok: false, error: 'New track must start at a capital or extend your own network.' };
  }
  const rules = content.rules;
  for (const cap of capitalExitsOf(content, from, to)) {
    if ((state.turn.capitalExits[cap] ?? 0) >= rules.maxCapitalExitsPerTurn) {
      return {
        ok: false,
        error: `At most ${rules.maxCapitalExitsPerTurn} segments per turn may lead out of ${idx.cities.get(cap)?.name ?? cap}.`,
      };
    }
  }
  if (state.turn.spent + c.cost > rules.buildBudgetPerTurn) {
    return { ok: false, error: `That exceeds your ƒ${rules.buildBudgetPerTurn}M build budget this turn (ƒ${rules.buildBudgetPerTurn - state.turn.spent}M left).` };
  }
  if (state.players[player].cash < c.cost) return { ok: false, error: `Not enough cash (need ƒ${c.cost}M).` };
  return c;
}

/**
 * Cost of building the single segment from -> to right now, or null if illegal.
 * Returns 0 if the segment is already yours or inside a capital cluster.
 */
export function buildCost(
  content: GameContent,
  state: GameState,
  player: number,
  from: MilepostId,
  to: MilepostId,
): number | null {
  const r = checkBuildSegment(content, state, player, from, to);
  return r.ok ? r.cost : null;
}

/** Like buildCost but with a human-readable reason when illegal. */
export function checkBuildSegment(
  content: GameContent,
  state: GameState,
  player: number,
  from: MilepostId,
  to: MilepostId,
): CostCheck {
  const e = turnBuildError(state, player);
  if (e) return { ok: false, error: e };
  return segmentCheck(content, state, player, from, to, {
    nodes: networkNodes(content, state, player),
    touching: playersTouching(state, content),
  });
}

/**
 * Validate and price a whole build path without applying it.
 * Returns the total cost and the segments that would be newly built.
 */
export function checkBuildPath(
  content: GameContent,
  state: GameState,
  player: number,
  path: MilepostId[],
): { ok: true; cost: number; segments: [MilepostId, MilepostId][] } | { ok: false; error: string } {
  const draft = cloneState(state);
  const r = applyBuild(content, draft, player, path, false);
  if (r.error !== null) return { ok: false, error: r.error };
  return { ok: true, cost: r.cost, segments: r.segments };
}

/** Apply a build action to a draft state (mutates). */
export function applyBuild(
  content: GameContent,
  state: GameState,
  player: number,
  path: MilepostId[],
  writeLog = true,
): { error: string | null; cost: number; segments: [MilepostId, MilepostId][] } {
  const fail = (error: string) => ({ error, cost: 0, segments: [] as [MilepostId, MilepostId][] });
  const e = turnBuildError(state, player);
  if (e) return fail(e);
  if (!Array.isArray(path) || path.length < 2) return fail('A build path needs at least two mileposts.');
  if (!path.every((m) => isValidMilepost(content.map, m))) return fail('Milepost is off the map.');
  const ctx: BuildCtx = { nodes: networkNodes(content, state, player), touching: playersTouching(state, content) };
  const segments: [MilepostId, MilepostId][] = [];
  let total = 0;
  for (let i = 0; i + 1 < path.length; i++) {
    const from = path[i];
    const to = path[i + 1];
    const c = segmentCheck(content, state, player, from, to, ctx);
    if (!c.ok) return fail(segments.length ? `Segment ${i + 1}: ${c.error}` : c.error);
    if (c.cost === 0) continue;
    state.track[edgeKey(from, to)] = player;
    state.players[player].cash -= c.cost;
    state.turn.spent += c.cost;
    for (const cap of capitalExitsOf(content, from, to)) {
      state.turn.capitalExits[cap] = (state.turn.capitalExits[cap] ?? 0) + 1;
    }
    ctx.nodes.add(from);
    ctx.nodes.add(to);
    for (const m of [from, to]) {
      let s = ctx.touching.get(m);
      if (!s) ctx.touching.set(m, (s = new Set()));
      s.add(player);
    }
    total += c.cost;
    segments.push([from, to]);
  }
  if (segments.length === 0) return fail('That track is already built.');
  state.turn.buildStarted = true;
  state.turn.acted = true;
  if (writeLog) {
    log(state, player, `${state.players[player].name} built ${segments.length} segment(s) for ƒ${total}M.`);
  }
  return { error: null, cost: total, segments };
}

/** Why `player` cannot build this ferry now, or the cost if they can. */
export function checkFerry(content: GameContent, state: GameState, player: number, ferryId: string): CostCheck {
  const e = turnBuildError(state, player);
  if (e) return { ok: false, error: e };
  const idx = getMapIndex(content.map);
  const f = idx.ferries.get(ferryId);
  if (!f) return { ok: false, error: 'Unknown ferry line.' };
  const p = state.players[player];
  if (p.ferries.includes(ferryId)) return { ok: false, error: `You already own the ${f.name}.` };
  if (ferryOwners(state, ferryId).length >= content.rules.ferryMaxOwners) {
    return { ok: false, error: `The ${f.name} already has ${content.rules.ferryMaxOwners} owners.` };
  }
  const nodes = networkNodes(content, state, player);
  if (!f.ends.some((m) => nodes.has(m) || idx.capitalAt[m] !== null)) {
    return { ok: false, error: `Your track must reach a port of the ${f.name} first.` };
  }
  const touching = playersTouching(state, content);
  for (const m of f.ends) {
    const err = cityLimitError(content, player, m, touching);
    if (err) return { ok: false, error: err };
  }
  const rules = content.rules;
  if (state.turn.spent + f.cost > rules.buildBudgetPerTurn) {
    return { ok: false, error: `The ${f.name} costs ƒ${f.cost}M, more than your remaining budget (ƒ${rules.buildBudgetPerTurn - state.turn.spent}M).` };
  }
  if (p.cash < f.cost) return { ok: false, error: `Not enough cash (need ƒ${f.cost}M).` };
  return { ok: true, cost: f.cost };
}

export function applyBuildFerry(content: GameContent, state: GameState, player: number, ferryId: string): string | null {
  const c = checkFerry(content, state, player, ferryId);
  if (!c.ok) return c.error;
  const p = state.players[player];
  p.ferries.push(ferryId);
  p.cash -= c.cost;
  state.turn.spent += c.cost;
  state.turn.buildStarted = true;
  state.turn.acted = true;
  log(state, player, `${p.name} opened the ${getMapIndex(content.map).ferries.get(ferryId)!.name} for ƒ${c.cost}M.`);
  return null;
}

/** Train types the player could upgrade to right now (empty if none). */
export function legalUpgrades(content: GameContent, state: GameState, player: number): TrainType[] {
  const p = state.players[player];
  if (!p) return [];
  return content.rules.trains[p.train].upgradesTo.filter((t) => checkUpgrade(content, state, player, t) === null);
}

export function checkUpgrade(content: GameContent, state: GameState, player: number, to: TrainType): string | null {
  const e = turnBuildError(state, player);
  if (e) return e;
  const p = state.players[player];
  const rules = content.rules;
  const spec = rules.trains[p.train];
  if (!rules.trains[to]) return 'Unknown train type.';
  if (!spec.upgradesTo.includes(to)) return `A ${spec.name} cannot be upgraded to a ${rules.trains[to].name}.`;
  if (state.turn.spent > 0) return 'Upgrading uses your whole build budget: you have already built this turn.';
  if (rules.upgradeCost > rules.buildBudgetPerTurn) return 'Upgrade costs more than the build budget.';
  if (p.cash < rules.upgradeCost) return `Not enough cash (need ƒ${rules.upgradeCost}M).`;
  return null;
}

export function applyUpgrade(content: GameContent, state: GameState, player: number, to: TrainType): string | null {
  const err = checkUpgrade(content, state, player, to);
  if (err) return err;
  const p = state.players[player];
  const cost = content.rules.upgradeCost;
  p.cash -= cost;
  p.train = to;
  state.turn.spent += cost;
  state.turn.upgraded = true;
  state.turn.buildStarted = true;
  state.turn.acted = true;
  log(state, player, `${p.name} upgraded to a ${content.rules.trains[to].name} for ƒ${cost}M.`);
  return null;
}
