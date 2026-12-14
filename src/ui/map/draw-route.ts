/**
 * "Draw your route" build mode: pure path editing + evaluation (no DOM).
 *
 * The finger's path is a list of mileposts. `extendRoute` appends / backtracks /
 * gap-fills as the finger moves; `evaluateRoute` asks the engine (checkBuildPath,
 * edgeBuildCost) for the authoritative cost and legality of every prefix, so this
 * module never re-implements a build rule. `trimRoute` cuts the path back to what
 * can actually be built this turn.
 */
import { areAdjacent, checkBuildPath, edgeBuildCost, getMapIndex, milepostXY, neighbourIds, turnBuildError } from '../../engine/index.ts';
import type { GameContent, GameState, MilepostId } from '../../engine/types.ts';

/**
 * Per-segment status:
 * - `ok`   new track, legal and affordable now;
 * - `free` nothing to build (your own track, or inside a capital);
 * - `over` legal, but over this turn's budget or your cash;
 * - `bad`  illegal (the reason is in `error`).
 */
export type SegStatus = 'ok' | 'free' | 'over' | 'bad';

export interface SegInfo {
  status: SegStatus;
  /** Build cost of this segment (0 for free; the would-be cost for `over`). */
  cost: number;
  error?: string;
}

export interface RouteEval {
  /** The path these statuses belong to (segment i joins path[i] and path[i+1]). */
  path: MilepostId[];
  segs: SegInfo[];
  /** Total cost of the buildable (`ok`) segments. */
  cost: number;
  /** Number of `ok` segments. */
  newSegs: number;
  /** First problem along the path (over budget or illegal), if any. */
  error: string | null;
}

export interface RouteCtx {
  content: GameContent;
  state: GameState;
  player: number;
}

const MAX_FILL = 60;

const isLand = (content: GameContent, m: MilepostId) => getMapIndex(content.map).terrain[m] !== 'none';

/** Same rules, but with unlimited budget and cash: tells "over budget" apart from "illegal". */
const richCache = new WeakMap<GameContent, GameContent>();
function richContent(content: GameContent): GameContent {
  let c = richCache.get(content);
  if (!c) richCache.set(content, (c = { ...content, rules: { ...content.rules, buildBudgetPerTurn: Number.MAX_SAFE_INTEGER } }));
  return c;
}
function richState(state: GameState, player: number): GameState {
  const players = state.players.slice();
  players[player] = { ...players[player], cash: Number.MAX_SAFE_INTEGER };
  return { ...state, players };
}

/**
 * Could a drawn route start at `m`? True if some first segment out of `m` is
 * free (own track / capital cluster) or legal for the engine ignoring budget
 * (own network, a capital milepost or an own ferry port).
 */
export function canStartAt(ctx: RouteCtx, m: MilepostId): boolean {
  const { content, state, player } = ctx;
  if (turnBuildError(state, player) !== null) return false;
  if (!isLand(content, m)) return false;
  const rc = richContent(content);
  const rs = richState(state, player);
  for (const n of neighbourIds(content.map, m)) {
    if (!isLand(content, n)) continue;
    const e = edgeBuildCost(content, state, player, m, n);
    if (e.ok && e.cost === 0) return true;
    if (checkBuildPath(rc, rs, player, [m, n]).ok) return true;
  }
  return false;
}

/**
 * Move the route's head toward the milepost under the finger:
 * - target already in the path: backtrack (truncate to it);
 * - target adjacent to the head: append it;
 * - otherwise: fill the gap with a straight lattice walk (each step the land
 *   neighbour closest to the target, which must get strictly closer and must not
 *   already be in the path), stopping where the walk gets stuck.
 * Returns the same array object when nothing changed.
 */
export function extendRoute(content: GameContent, path: readonly MilepostId[], target: MilepostId): readonly MilepostId[] {
  if (!path.length) return [target];
  const head = path[path.length - 1];
  if (target === head) return path;
  const at = path.indexOf(target);
  if (at >= 0) return path.slice(0, at + 1);
  if (!isLand(content, target)) return path;
  const map = content.map;
  if (areAdjacent(map, head, target)) return [...path, target];
  const t = milepostXY(map, target);
  const dist = (m: MilepostId) => {
    const p = milepostXY(map, m);
    return Math.hypot(p.x - t.x, p.y - t.y);
  };
  const out = [...path];
  const used = new Set(out);
  let cur = head;
  for (let i = 0; i < MAX_FILL && cur !== target; i++) {
    const here = dist(cur);
    let best: MilepostId | null = null;
    let bestD = here - 1e-9;
    for (const n of neighbourIds(map, cur)) {
      if (used.has(n) || !isLand(content, n)) continue;
      const dn = dist(n);
      if (dn < bestD) {
        bestD = dn;
        best = n;
      }
    }
    if (best === null) break;
    out.push(best);
    used.add(best);
    cur = best;
  }
  return out.length === path.length ? path : out;
}

/**
 * Engine verdict for every segment of `path`. Pass the previous evaluation to
 * reuse the statuses of the unchanged prefix (one engine check per new segment).
 */
export function evaluateRoute(ctx: RouteCtx, path: readonly MilepostId[], prev?: RouteEval | null): RouteEval {
  const { content, state, player } = ctx;
  let keep = 0;
  if (prev) {
    const max = Math.min(prev.path.length, path.length);
    while (keep < max && prev.path[keep] === path[keep]) keep++;
  }
  // statuses of segments whose both ends are in the common prefix stay valid
  const segs: SegInfo[] = prev ? prev.segs.slice(0, Math.max(0, keep - 1)) : [];
  let base = 0;
  for (const s of segs) if (s.status === 'ok') base += s.cost;
  for (let i = segs.length; i + 1 < path.length; i++) {
    const prior = segs[i - 1];
    if (prior && prior.status === 'bad') {
      segs.push({ status: 'bad', cost: 0, error: prior.error });
      continue;
    }
    const prefix = path.slice(0, i + 2) as MilepostId[];
    const edge = edgeBuildCost(content, state, player, path[i], path[i + 1]);
    if (edge.ok && edge.cost === 0) {
      segs.push({ status: 'free', cost: 0 });
      continue;
    }
    // once a segment is over budget, everything after it is too (or illegal)
    const blocked = segs.some((s) => s.status === 'over');
    const real = blocked ? null : checkBuildPath(content, state, player, prefix);
    if (real?.ok) {
      segs.push({ status: 'ok', cost: real.cost - base });
      base = real.cost;
      continue;
    }
    // Not buildable now: legal with unlimited money means it is only over budget.
    const rich = checkBuildPath(richContent(content), richState(state, player), player, prefix);
    if (rich.ok) {
      segs.push({ status: 'over', cost: edge.ok ? edge.cost : 0, error: real && !real.ok ? stripSegment(real.error) : undefined });
    } else {
      segs.push({ status: 'bad', cost: 0, error: stripSegment(rich.error) });
    }
  }
  let cost = 0;
  let newSegs = 0;
  let error: string | null = null;
  for (const s of segs) {
    if (s.status === 'ok') {
      cost += s.cost;
      newSegs++;
    } else if ((s.status === 'over' || s.status === 'bad') && error === null) {
      error = s.error ?? (s.status === 'over' ? 'Over your build budget this turn.' : 'That track cannot be built.');
    }
  }
  return { path: [...path], segs, cost, newSegs, error };
}

/** "Segment 3: Not enough cash" -> "Not enough cash" (the drawn path is shown segment by segment). */
function stripSegment(msg: string): string {
  return msg.replace(/^Segment \d+: /, '');
}

export interface Trimmed {
  path: MilepostId[];
  /** True if the end of the drawn path was cut off (over budget or illegal). */
  trimmed: boolean;
  /** Why it was cut: 'over' (budget/cash) or 'bad' (a rule), null if not trimmed. */
  reason: 'over' | 'bad' | null;
  /** Error message of the first segment cut for a rule/budget reason. */
  error: string | null;
}

/**
 * The longest buildable prefix of an evaluated path, without trailing free
 * segments (nothing to build there). Path length < 2 means nothing to build.
 */
export function trimRoute(ev: RouteEval): Trimmed {
  let last = -1; // index of the last `ok` segment before any problem
  let firstBad = -1;
  for (let i = 0; i < ev.segs.length; i++) {
    const s = ev.segs[i];
    if (s.status === 'over' || s.status === 'bad') {
      firstBad = i;
      break;
    }
    if (s.status === 'ok') last = i;
  }
  const path = last >= 0 ? ev.path.slice(0, last + 2) : ev.path.slice(0, 1);
  if (firstBad < 0) return { path, trimmed: false, reason: null, error: null };
  const s = ev.segs[firstBad];
  return { path, trimmed: true, reason: s.status === 'over' ? 'over' : 'bad', error: s.error ?? null };
}

/** Drop the final milepost (the "Undo last" button); keeps at least the start. */
export function dropLast(path: readonly MilepostId[]): MilepostId[] {
  return path.slice(0, Math.max(1, path.length - 1));
}
