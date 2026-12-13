/**
 * Chalkline Rails — engine contract.
 *
 * This file is the shared contract between the rules engine, content, UI and AI.
 * Rules:
 *  - Everything in GameState must be plain JSON (no Maps/Sets/classes/functions),
 *    so a game can be saved to IndexedDB and replayed.
 *  - The engine is pure and deterministic: all randomness comes from `state.rng`.
 *  - The UI and AI never mutate state; they submit `Action`s to `applyAction`.
 */

// ---------------------------------------------------------------- Map content

/** Milepost id = row * map.cols + col. Odd rows are offset half a step right. */
export type MilepostId = number;

/** Canonical edge key "a-b" with a < b (see `edgeKey` in engine/map.ts). */
export type EdgeKey = string;

export type Terrain =
  | 'none' // sea / off-map, not buildable
  | 'plain'
  | 'hills'
  | 'peaks'
  | 'jungle' // dense forest: costly to build into, movement unaffected
  | 'village'
  | 'town'
  | 'capital';

export type CityKind = 'village' | 'town' | 'capital';

export interface CityDef {
  id: string;
  name: string;
  kind: CityKind;
  /** Capitals: centre milepost; the 6 neighbours are the rest of the cluster. */
  milepost: MilepostId;
  /** Good ids this city supplies. */
  supplies: string[];
  /** Country id (CountryDef.id); informational only, ignored by the engine. */
  country?: string;
}

export interface GoodDef {
  id: string;
  name: string;
  /** Emoji or short glyph for compact UI. */
  icon: string;
  /** Number of chips in the shared supply. */
  supply: number;
}

export interface WaterCrossing {
  id: string;
  name: string;
  kind: 'river' | 'lake';
  /** Edges that cross this water feature. */
  edges: [MilepostId, MilepostId][];
}

export interface FerryDef {
  id: string;
  name: string;
  /** Port mileposts at each end (must be land mileposts). */
  ends: [MilepostId, MilepostId];
  cost: number;
}

export interface RegionDef {
  id: string; // single char used in MapDef.regionGrid
  name: string;
}

// ---------------------------------------------------------------- Atlas (educational content)
// Everything in this section is informational: the rules engine ignores it.

export type AtlasKind = 'country' | 'city' | 'good' | 'river' | 'lake' | 'feature' | 'event';

export interface AtlasStat {
  label: string;
  value: string;
  /** When the (rounded) figure applies, e.g. 'early 2020s'. */
  asOf?: string;
}

export interface AtlasEntry {
  /** 'country:pe', 'city:lima', 'good:copper', 'water:amazon', 'feature:atacama', 'event:el-nino' */
  id: string;
  kind: AtlasKind;
  title: string;
  /** e.g. 'Capital of Peru' or 'Exported mainly by Chile and Peru'. */
  subtitle?: string;
  /** 1–2 sentences; used in delivery/event toasts. */
  summary: string;
  /** 3–5 factual bullet points. */
  details: string[];
  /** Rounded, dated figures. */
  stats?: AtlasStat[];
  /** Other atlas ids. */
  related?: string[];
}

export interface CountryDef {
  id: string;
  name: string;
  /** Character used for this country in MapDef.countryGrid. */
  char: string;
}

export interface FeatureDef {
  id: string;
  name: string;
  kind: 'range' | 'desert' | 'basin' | 'plateau' | 'plain' | 'island' | 'delta' | 'glacier' | 'other';
  /** Milepost where the map label is centred. */
  labelAt: MilepostId;
}

export interface MapDef {
  id: string;
  name: string;
  cols: number;
  rows: number;
  /**
   * One string per row, one char per column:
   * ' ' none/sea, '.' plain, 'h' hills, 'P' peaks, 'j' jungle.
   * City mileposts are overridden from `cities` (village/town/capital).
   */
  terrainGrid: string[];
  /** Same shape as terrainGrid; char = RegionDef.id, ' ' = none. */
  regionGrid: string[];
  regions: RegionDef[];
  cities: CityDef[];
  water: WaterCrossing[];
  ferries: FerryDef[];
  /** Optional political layer (informational). */
  countries?: CountryDef[];
  /** Same shape as terrainGrid; char = CountryDef.char, ' ' = none. */
  countryGrid?: string[];
  /** Optional named physical features with label positions (informational). */
  features?: FeatureDef[];
}

// ------------------------------------------------------------------ Cards

export interface Demand {
  cityId: string;
  goodId: string;
  payout: number;
}

export interface ContractCard {
  kind: 'contract';
  id: number;
  demands: [Demand, Demand, Demand];
}

export type EventEffect =
  | { type: 'strike'; scope: 'coastal' | 'inland' | 'all' | { region: string } }
  | { type: 'flood'; waterId: string }
  | { type: 'blizzard'; region: string }
  | { type: 'gale'; region: string; distance: number }
  | { type: 'derailment'; capitalIds: string[]; radius: number }
  | { type: 'tax' };

export interface EventCard {
  kind: 'event';
  id: number;
  name: string;
  text: string;
  effect: EventEffect;
  /** Atlas id of the real-world phenomenon behind this card (informational). */
  realWorld?: string;
}

export type Card = ContractCard | EventCard;

// ------------------------------------------------------------------ Config

export type TrainType = 'freight' | 'fast' | 'heavy' | 'express';

export interface TrainSpec {
  type: TrainType;
  name: string;
  speed: number;
  capacity: number;
  upgradesTo: TrainType[];
}

export interface RulesConfig {
  startingCash: number;
  buildBudgetPerTurn: number;
  upgradeCost: number;
  initialBuildTurns: number; // per player
  maxCapitalExitsPerTurn: number;
  villagePlayerLimit: number;
  townPlayerLimit: number;
  sharedTrackFee: number;
  handSize: number;
  winCash: number;
  winCapitals: number;
  terrainCost: Record<Exclude<Terrain, 'none'>, number>;
  riverCost: number;
  lakeCost: number;
  ferryMaxOwners: number;
  trains: Record<TrainType, TrainSpec>;
  /**
   * Windfall-tax bands: the band with the highest `minCash` <= cash applies
   * (e.g. 0:0, 50:10, 100:15, 150:20, 200:25).
   */
  taxBands: { minCash: number; tax: number }[];
  /**
   * Allowed amounts (ƒM) for the `quizBonus` action (learning mode: a correct
   * geography answer at the start of a turn). Default [1, 2].
   */
  quizBonusOptions?: number[];
}

export interface GameContent {
  map: MapDef;
  goods: GoodDef[];
  contracts: ContractCard[];
  events: EventCard[];
  rules: RulesConfig;
  /** Optional educational entries (informational; the engine ignores them). */
  atlas?: AtlasEntry[];
}

// ------------------------------------------------------------------ State

export type PlayerKind = 'human' | 'ai';

export interface PlayerState {
  id: number; // index into GameState.players
  name: string;
  color: string; // CSS colour
  kind: PlayerKind;
  cash: number;
  train: TrainType;
  /** null until the train is placed (first movement turn). */
  position: MilepostId | null;
  loads: string[]; // good ids
  hand: number[]; // card ids (contracts only)
  /** Ferry ids this player has built. */
  ferries: string[];
  /** Set when the player crossed a ferry: start next turn here at half speed. */
  ferryPending: { ferryId: string; to: MilepostId } | null;
  /** Lose next turn (derailment). */
  skipNextTurn: boolean;
}

export interface ActiveEvent {
  cardId: number;
  /** Event expires when this player's next turn begins. */
  expiresAtTurnOf: number;
}

export interface TurnState {
  /** Player whose turn it is. */
  player: number;
  /** Global turn counter (increments every player-turn). */
  number: number;
  /** Movement points used this turn. */
  moved: number;
  /** Speed available this turn (after ferry/event modifiers). */
  speed: number;
  /** Money spent on build/upgrade this turn. */
  spent: number;
  upgraded: boolean;
  /** Opponent ids whose track has been used (and paid) this turn. */
  feesPaidTo: number[];
  /** Segments built out of each capital this turn: capitalId -> count. */
  capitalExits: Record<string, number>;
  /** True once the player has built/upgraded (movement is no longer allowed). */
  buildStarted: boolean;
  /**
   * True once the player has done anything this turn (move, load, build, ...).
   * `discardHand` is only legal while this is false. Optional for backward compat.
   */
  acted?: boolean;
  /** True once the player has claimed a quiz bonus this turn. Optional for backward compat. */
  quizBonus?: boolean;
}

export type Phase = 'initialBuild' | 'play' | 'gameOver';

export interface LogEntry {
  turn: number;
  player: number | null;
  text: string;
}

export interface GameState {
  version: 1;
  id: string;
  createdAt: number;
  contentId: string;
  /** mulberry32 state; advance only via engine/rng.ts. */
  rng: number;
  phase: Phase;
  players: PlayerState[];
  /** Seat order for the initial build: [round1..., round2 reversed...] as player ids. */
  initialOrder: number[];
  /** Index into initialOrder during 'initialBuild'. */
  initialIndex: number;
  turn: TurnState;
  /** Edge ownership: EdgeKey -> player id. */
  track: Record<EdgeKey, number>;
  /** Draw pile (card ids, top = last element) and discard pile. */
  deck: number[];
  discard: number[];
  /** Goods remaining in supply: goodId -> count. */
  supply: Record<string, number>;
  activeEvents: ActiveEvent[];
  winner: number | null;
  /**
   * Most recent log entries (the engine keeps at most LOG_LIMIT; the rules never read it).
   */
  log: LogEntry[];
  /**
   * Cash needed to win in this game (the "game length" option). Optional for
   * old saves: when absent, `content.rules.winCash` applies (see `winCashOf`).
   */
  winCash?: number;
}

// ------------------------------------------------------------------ Actions

export type Action =
  | { type: 'build'; player: number; path: MilepostId[] } // consecutive mileposts; builds each un-owned edge
  | { type: 'buildFerry'; player: number; ferryId: string }
  | { type: 'upgrade'; player: number; to: TrainType }
  | { type: 'placeTrain'; player: number; at: MilepostId } // any city on own track, first move turn
  | { type: 'move'; player: number; path: MilepostId[] } // path[0] must equal current position
  | { type: 'pickup'; player: number; goodId: string }
  | { type: 'deliver'; player: number; cardId: number; demandIndex: 0 | 1 | 2 }
  | { type: 'dump'; player: number; goodId: string }
  | { type: 'discardHand'; player: number }
  /** Learning mode: bonus for a correct quiz answer; first thing in a turn, once per turn. Never used by the AI. */
  | { type: 'quizBonus'; player: number; amount: number }
  | { type: 'endTurn'; player: number };

export type ActionResult =
  | { ok: true; state: GameState }
  | { ok: false; error: string };

export interface NewGameOptions {
  seed: number;
  /** Optional game id (default derived from seed). */
  id?: string;
  /** Optional creation timestamp supplied by the caller (engine never reads the clock; default 0). */
  createdAt?: number;
  players: { name: string; color: string; kind: PlayerKind }[];
  /** Cash target to win (game length); default `rules.winCash`. Stored as `GameState.winCash`. */
  winCash?: number;
}

/**
 * Public engine API (implemented in src/engine/index.ts):
 *
 *   createGame(content: GameContent, opts: NewGameOptions): GameState
 *   applyAction(content: GameContent, state: GameState, action: Action): ActionResult
 *   legal helpers (used by UI + AI):
 *     buildCost(content, state, player, from, to): number | null   // null = illegal
 *     reachable(content, state, player): Map<MilepostId, {cost:number, fee:number}> // moves left this turn
 *     findPath(content, state, player, from, to, mode: 'move'|'build'): MilepostId[] | null
 *     deliverableDemands(content, state, player): { cardId, demandIndex, demand }[]
 *     connectedCapitals(content, state, player): string[]
 *     winCashOf(content, state): number   // effective cash target for this game
 */
