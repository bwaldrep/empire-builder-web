/**
 * Chalkline Rails engine — public API.
 *
 * `applyAction` is a pure reducer: it never mutates the input state and never
 * throws; illegal actions return { ok: false, error } with a readable message.
 */
import { applyBuild, applyBuildFerry, applyUpgrade, networkNodes } from './build.ts';
import { buildDeck, drawToHand, expireEvents, getContract, isCityStruck, log } from './cards.ts';
import { cityAt, getMapIndex, isValidMilepost } from './map.ts';
import { cloneState } from './clone.ts';
import { applyMove } from './move.ts';
import { seedToRng, shuffleInPlace } from './rng.ts';
import type {
  Action,
  ActionResult,
  CityDef,
  Demand,
  GameContent,
  GameState,
  MilepostId,
  NewGameOptions,
  PlayerState,
  TrainSpec,
  TrainType,
  TurnState,
} from './types.ts';

export * from './map.ts';
export { cloneState } from './clone.ts';
export {
  buildCost,
  checkBuildSegment,
  checkBuildPath,
  checkFerry,
  checkUpgrade,
  edgeBuildCost,
  capitalExitsOf,
  cityLimitError,
  ferryOwners,
  legalUpgrades,
  networkNodes,
  playersTouching,
  turnBuildError,
} from './build.ts';
export type { CostCheck } from './build.ts';
export { checkMove, findPath, moveBlocker, moveEdgeUse, pathBuildCost, reachable, stepCost } from './move.ts';
export type { MovePlan, EdgeUse } from './move.ts';
export {
  activeEffects,
  cardIndex,
  getCard,
  getContract,
  getEvent,
  inBlizzard,
  inGale,
  isCityStruck,
  isFerryClosed,
  LOG_LIMIT,
  taxFor,
} from './cards.ts';
export type * from './types.ts';

// ------------------------------------------------------------ Small helpers

export function currentPlayer(state: GameState): PlayerState {
  return state.players[state.turn.player];
}

export function trainSpec(content: GameContent, train: TrainType | PlayerState): TrainSpec {
  return content.rules.trains[typeof train === 'string' ? train : train.train];
}

/** Seat order used for play turns (player ids). */
export function seatOrder(state: GameState): number[] {
  return state.initialOrder.slice(0, state.players.length);
}

export function movementLeft(state: GameState): number {
  return Math.max(0, state.turn.speed - state.turn.moved);
}

export function buildBudgetLeft(content: GameContent, state: GameState): number {
  return Math.max(0, content.rules.buildBudgetPerTurn - state.turn.spent);
}

/** City at the player's train position (null if none / not placed). */
export function cityAtPlayer(content: GameContent, state: GameState, player: number): CityDef | null {
  const p = state.players[player];
  if (!p || p.position === null) return null;
  return cityAt(content.map, p.position);
}

/** Cash needed to win this game: the game-length option, else the rules default (old saves). */
export function winCashOf(content: GameContent, state: GameState): number {
  const w = state.winCash;
  return typeof w === 'number' && Number.isFinite(w) && w > 0 ? w : content.rules.winCash;
}

/** Allowed quizBonus amounts (rules.quizBonusOptions, default [1, 2]). */
export function quizBonusOptions(content: GameContent): number[] {
  return content.rules.quizBonusOptions ?? [1, 2];
}

/** Why `player` may not claim a quiz bonus now, or null if they may. */
export function quizBonusError(content: GameContent, state: GameState, player: number, amount?: number): string | null {
  if (state.phase === 'gameOver') return 'The game is over.';
  if (!state.players[player]) return 'Unknown player.';
  if (state.turn.player !== player) return "It is not this player's turn.";
  if (state.turn.quizBonus) return 'You already earned a quiz bonus this turn.';
  if (state.turn.acted) return 'A quiz bonus can only be earned at the start of your turn.';
  if (amount !== undefined && !quizBonusOptions(content).includes(amount)) return 'That is not an allowed quiz bonus.';
  return null;
}

/** Is discarding the hand allowed for this player now? */
export function canDiscardHand(state: GameState, player: number): boolean {
  return state.phase === 'play' && state.turn.player === player && !state.turn.acted;
}

/**
 * Capitals linked by the player's largest connected network (own track,
 * own ferries; capital clusters connect everything touching them).
 */
export function connectedCapitals(content: GameContent, state: GameState, player: number): string[] {
  const idx = getMapIndex(content.map);
  const parent = new Map<number, number>();
  const find = (x: number): number => {
    let r = x;
    while (parent.has(r) && parent.get(r) !== r) r = parent.get(r)!;
    let c = x;
    while (c !== r) {
      const n = parent.get(c)!;
      parent.set(c, r);
      c = n;
    }
    if (!parent.has(r)) parent.set(r, r);
    return r;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };
  for (const [k, owner] of Object.entries(state.track)) {
    if (owner !== player) continue;
    const i = k.indexOf('-');
    union(Number(k.slice(0, i)), Number(k.slice(i + 1)));
  }
  for (const fid of state.players[player]?.ferries ?? []) {
    const f = idx.ferries.get(fid);
    if (f) union(f.ends[0], f.ends[1]);
  }
  const nodes = networkNodes(content, state, player);
  const capitals = content.map.cities.filter((c) => c.kind === 'capital');
  const touched: { id: string; node: number }[] = [];
  for (const cap of capitals) {
    const mps = (idx.cityMileposts.get(cap.id) ?? []).filter((m) => nodes.has(m));
    if (!mps.length) continue;
    for (let i = 1; i < mps.length; i++) union(mps[0], mps[i]);
    touched.push({ id: cap.id, node: mps[0] });
  }
  const groups = new Map<number, string[]>();
  for (const t of touched) {
    const r = find(t.node);
    const g = groups.get(r);
    if (g) g.push(t.id);
    else groups.set(r, [t.id]);
  }
  let bestGroup: string[] = [];
  for (const g of groups.values()) if (g.length > bestGroup.length) bestGroup = g;
  return bestGroup;
}

/** Demands the player could deliver right now at the train's city. */
export function deliverableDemands(
  content: GameContent,
  state: GameState,
  player: number,
): { cardId: number; demandIndex: 0 | 1 | 2; demand: Demand }[] {
  const out: { cardId: number; demandIndex: 0 | 1 | 2; demand: Demand }[] = [];
  if (state.phase !== 'play') return out;
  const city = cityAtPlayer(content, state, player);
  if (!city || isCityStruck(content, state, city.id)) return out;
  const p = state.players[player];
  for (const cardId of p.hand) {
    const card = getContract(content, cardId);
    if (!card) continue;
    card.demands.forEach((d, i) => {
      if (d.cityId === city.id && p.loads.includes(d.goodId)) out.push({ cardId, demandIndex: i as 0 | 1 | 2, demand: d });
    });
  }
  return out;
}

/** Goods the player could pick up right now. */
export function pickupableGoods(content: GameContent, state: GameState, player: number): string[] {
  if (state.phase !== 'play' || state.turn.player !== player) return [];
  const city = cityAtPlayer(content, state, player);
  if (!city || isCityStruck(content, state, city.id)) return [];
  const p = state.players[player];
  if (p.loads.length >= trainSpec(content, p).capacity) return [];
  return city.supplies.filter((g) => (state.supply[g] ?? 0) > 0);
}

/** Mileposts where the player may place their train (empty if not allowed now). */
export function trainPlacements(content: GameContent, state: GameState, player: number): MilepostId[] {
  const p = state.players[player];
  if (!p || state.phase !== 'play' || state.turn.player !== player || p.position !== null) return [];
  const idx = getMapIndex(content.map);
  const nodes = networkNodes(content, state, player);
  const out: MilepostId[] = [];
  for (const city of content.map.cities) {
    const mps = idx.cityMileposts.get(city.id) ?? [];
    const linked = nodes.size === 0 ? city.kind === 'capital' : mps.some((m) => nodes.has(m));
    if (linked) out.push(...mps);
  }
  return out.sort((a, b) => a - b);
}

// ------------------------------------------------------------ Game setup

function freshTurn(player: number, number: number): TurnState {
  return {
    player,
    number,
    moved: 0,
    speed: 0,
    spent: 0,
    upgraded: false,
    feesPaidTo: [],
    capitalExits: {},
    buildStarted: false,
    acted: false,
  };
}

export function createGame(content: GameContent, opts: NewGameOptions): GameState {
  const n = opts.players.length;
  if (n < 1 || n > 6) throw new Error('Chalkline Rails needs 1–6 players.');
  const rules = content.rules;
  const winCash = opts.winCash ?? rules.winCash;
  if (!Number.isFinite(winCash) || winCash <= 0) throw new Error('The cash target must be a positive number.');
  const seed = seedToRng(opts.seed);
  const state: GameState = {
    version: 1,
    id: opts.id ?? `game-${seed >>> 0}`,
    createdAt: opts.createdAt ?? 0,
    contentId: content.map.id,
    rng: seed,
    phase: 'initialBuild',
    players: opts.players.map((p, i) => ({
      id: i,
      name: p.name,
      color: p.color,
      kind: p.kind,
      cash: rules.startingCash,
      train: 'freight',
      position: null,
      loads: [],
      hand: [],
      ferries: [],
      ferryPending: null,
      skipNextTurn: false,
    })),
    initialOrder: [],
    initialIndex: 0,
    turn: freshTurn(0, 0),
    track: {},
    deck: [],
    discard: [],
    supply: Object.fromEntries(content.goods.map((g) => [g.id, g.supply])),
    activeEvents: [],
    winner: null,
    log: [],
    winCash,
  };
  const seats = shuffleInPlace(state, opts.players.map((_, i) => i));
  for (let r = 0; r < rules.initialBuildTurns; r++) {
    state.initialOrder.push(...(r % 2 === 0 ? seats : [...seats].reverse()));
  }
  if (rules.initialBuildTurns <= 0) state.initialOrder = [...seats];
  state.deck = buildDeck(content, state);
  // Opening deal: events drawn now are set aside to the discard without effect.
  for (const s of seats) drawToHand(content, state, s, false);
  log(state, null, `New game on ${content.map.name}. Seat order: ${seats.map((s) => state.players[s].name).join(', ')}.`);
  if (rules.initialBuildTurns > 0) {
    beginTurn(content, state, state.initialOrder[0]);
  } else {
    state.phase = 'play';
    beginTurn(content, state, seats[0]);
  }
  return state;
}

function nextSeat(state: GameState, player: number): number {
  const seats = seatOrder(state);
  return seats[(seats.indexOf(player) + 1) % seats.length];
}

/** Start `player`'s turn: expire events, cross pending ferries, handle lost turns. */
function beginTurn(content: GameContent, state: GameState, player: number): void {
  for (let guard = 0; guard <= state.players.length; guard++) {
    state.turn = freshTurn(player, state.turn.number + 1);
    expireEvents(content, state, player);
    if (state.phase !== 'play') return;
    const p = state.players[player];
    const base = trainSpec(content, p).speed;
    let speed = base;
    if (p.ferryPending) {
      p.position = p.ferryPending.to;
      p.ferryPending = null;
      speed = Math.ceil(base / 2);
      log(state, player, `${p.name}'s train crossed by ferry (half speed this turn).`);
    }
    state.turn.speed = speed;
    if (!p.skipNextTurn) return;
    p.skipNextTurn = false;
    log(state, player, `${p.name} loses this turn.`);
    player = nextSeat(state, player);
  }
}

function endTurn(content: GameContent, state: GameState): void {
  const cur = state.turn.player;
  if (state.phase === 'initialBuild') {
    state.initialIndex++;
    if (state.initialIndex < state.initialOrder.length) {
      beginTurn(content, state, state.initialOrder[state.initialIndex]);
      return;
    }
    state.phase = 'play';
    log(state, null, 'Opening build complete. Trains may now run.');
    beginTurn(content, state, seatOrder(state)[0]);
    return;
  }
  const p = state.players[cur];
  const rules = content.rules;
  if (p.cash >= winCashOf(content, state) && connectedCapitals(content, state, cur).length >= rules.winCapitals) {
    state.phase = 'gameOver';
    state.winner = cur;
    log(state, cur, `${p.name} wins with ƒ${p.cash}M!`);
    return;
  }
  beginTurn(content, state, nextSeat(state, cur));
}

// ------------------------------------------------------------ Reducer

function playError(content: GameContent, state: GameState, player: number): string | null {
  if (state.phase === 'gameOver') return 'The game is over.';
  if (state.phase !== 'play') return 'That is not allowed during the opening build turns.';
  if (state.turn.player !== player) return "It is not this player's turn.";
  if (!state.players[player]) return 'Unknown player.';
  void content;
  return null;
}

function trainCityError(content: GameContent, state: GameState, player: number): { city: CityDef } | { error: string } {
  const p = state.players[player];
  if (p.position === null) return { error: 'Place your train first.' };
  const city = cityAt(content.map, p.position);
  if (!city) return { error: 'Your train is not in a city.' };
  return { city };
}

function reduce(content: GameContent, s: GameState, action: Action): string | null {
  const pl = action.player;
  if (typeof pl !== 'number' || !s.players[pl]) return 'Unknown player.';
  if (s.phase === 'gameOver') return 'The game is over.';
  if (s.turn.player !== pl) return "It is not this player's turn.";
  const p = s.players[pl];

  switch (action.type) {
    case 'build':
      return applyBuild(content, s, pl, action.path).error;

    case 'buildFerry':
      return applyBuildFerry(content, s, pl, action.ferryId);

    case 'upgrade':
      return applyUpgrade(content, s, pl, action.to);

    case 'placeTrain': {
      const e = playError(content, s, pl);
      if (e) return e;
      if (p.position !== null) return 'Your train is already on the map.';
      if (!isValidMilepost(content.map, action.at)) return 'Milepost is off the map.';
      const city = cityAt(content.map, action.at);
      if (!city) return 'Trains must be placed in a city.';
      if (!trainPlacements(content, s, pl).includes(action.at)) return `${city.name} is not on your network.`;
      p.position = action.at;
      s.turn.acted = true;
      log(s, pl, `${p.name} placed their train at ${city.name}.`);
      return null;
    }

    case 'move':
      return applyMove(content, s, pl, action.path);

    case 'pickup': {
      const e = playError(content, s, pl);
      if (e) return e;
      const at = trainCityError(content, s, pl);
      if ('error' in at) return at.error;
      const { city } = at;
      if (!city.supplies.includes(action.goodId)) return `${city.name} does not supply ${action.goodId}.`;
      if (isCityStruck(content, s, city.id)) return `A strike stops loading at ${city.name}.`;
      if ((s.supply[action.goodId] ?? 0) <= 0) return `No ${action.goodId} left in the supply.`;
      if (p.loads.length >= trainSpec(content, p).capacity) return 'Your train is full.';
      p.loads.push(action.goodId);
      s.supply[action.goodId]--;
      s.turn.acted = true;
      log(s, pl, `${p.name} loaded ${action.goodId} at ${city.name}.`);
      return null;
    }

    case 'deliver': {
      const e = playError(content, s, pl);
      if (e) return e;
      const at = trainCityError(content, s, pl);
      if ('error' in at) return at.error;
      const { city } = at;
      if (!p.hand.includes(action.cardId)) return 'That contract is not in your hand.';
      const card = getContract(content, action.cardId);
      const demand = card?.demands[action.demandIndex];
      if (!card || !demand) return 'Unknown demand.';
      if (demand.cityId !== city.id) return `That demand is for a different city, not ${city.name}.`;
      const li = p.loads.indexOf(demand.goodId);
      if (li < 0) return `You are not carrying ${demand.goodId}.`;
      if (isCityStruck(content, s, city.id)) return `A strike stops deliveries at ${city.name}.`;
      p.loads.splice(li, 1);
      s.supply[demand.goodId] = (s.supply[demand.goodId] ?? 0) + 1;
      p.cash += demand.payout;
      p.hand = p.hand.filter((id) => id !== action.cardId);
      s.discard.push(action.cardId);
      s.turn.acted = true;
      log(s, pl, `${p.name} delivered ${demand.goodId} to ${city.name} for ƒ${demand.payout}M.`);
      drawToHand(content, s, pl);
      return null;
    }

    case 'dump': {
      const e = playError(content, s, pl);
      if (e) return e;
      const at = trainCityError(content, s, pl);
      if ('error' in at) return at.error;
      const li = p.loads.indexOf(action.goodId);
      if (li < 0) return `You are not carrying ${action.goodId}.`;
      p.loads.splice(li, 1);
      s.supply[action.goodId] = (s.supply[action.goodId] ?? 0) + 1;
      s.turn.acted = true;
      log(s, pl, `${p.name} dumped ${action.goodId} at ${at.city.name}.`);
      return null;
    }

    case 'discardHand': {
      const e = playError(content, s, pl);
      if (e) return e;
      if (s.turn.acted) return 'You can only discard your hand instead of taking any other action this turn.';
      s.discard.push(...p.hand);
      p.hand = [];
      log(s, pl, `${p.name} discarded their hand.`);
      drawToHand(content, s, pl);
      endTurn(content, s);
      return null;
    }

    case 'endTurn':
      endTurn(content, s);
      return null;

    case 'quizBonus': {
      const amount = action.amount;
      const e = quizBonusError(content, s, pl, typeof amount === 'number' ? amount : NaN);
      if (e) return e;
      p.cash += amount;
      s.turn.quizBonus = true;
      log(s, pl, `${p.name} answered a geography question: +ƒ${amount}M.`);
      return null;
    }

    default:
      return 'Unknown action.';
  }
}

export function applyAction(content: GameContent, state: GameState, action: Action): ActionResult {
  try {
    if (!action || typeof action !== 'object') return { ok: false, error: 'Unknown action.' };
    const draft = cloneState(state);
    const err = reduce(content, draft, action);
    if (err !== null) return { ok: false, error: err };
    return { ok: true, state: draft };
  } catch (e) {
    return { ok: false, error: `Internal error: ${e instanceof Error ? e.message : String(e)}` };
  }
}
