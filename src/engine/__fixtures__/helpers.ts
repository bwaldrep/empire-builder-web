import { applyAction, createGame, edgeKey } from '../index.ts';
import type { Action, GameState, MilepostId, NewGameOptions } from '../types.ts';
import { tinyContent, twoPlayers } from './tiny.ts';

export const C = tinyContent;

export function newGame(players: NewGameOptions['players'] = twoPlayers, seed = 1): GameState {
  return createGame(C, { seed, players });
}

/** Jump straight to the play phase with seats 0..n-1 and `player` to move. */
export function toPlay(state: GameState, player = 0): GameState {
  const s = structuredClone(state);
  const n = s.players.length;
  const seats = [...Array(n).keys()];
  s.initialOrder = [...seats, ...[...seats].reverse()];
  s.initialIndex = s.initialOrder.length;
  s.phase = 'play';
  s.turn = {
    player,
    number: s.turn.number + 1,
    moved: 0,
    speed: C.rules.trains[s.players[player].train].speed,
    spent: 0,
    upgraded: false,
    feesPaidTo: [],
    capitalExits: {},
    buildStarted: false,
    acted: false,
  };
  return s;
}

export function playGame(players: NewGameOptions['players'] = twoPlayers, seed = 1, player = 0): GameState {
  return toPlay(newGame(players, seed), player);
}

export function act(state: GameState, action: Action): GameState {
  const r = applyAction(C, state, action);
  if (!r.ok) throw new Error(`expected ${action.type} to succeed: ${r.error}`);
  return r.state;
}

export function fail(state: GameState, action: Action): string {
  const r = applyAction(C, state, action);
  if (r.ok) throw new Error(`expected ${action.type} to fail`);
  return r.error;
}

/** Give `player` track along a path (test setup; bypasses rules). */
export function giveTrack(state: GameState, player: number, path: MilepostId[]): void {
  for (let i = 0; i + 1 < path.length; i++) state.track[edgeKey(path[i], path[i + 1])] = player;
}

/** Fresh turn bookkeeping for `player` without the beginTurn side effects. */
export function resetTurn(state: GameState, player: number): void {
  state.turn = {
    ...state.turn,
    player,
    moved: 0,
    speed: C.rules.trains[state.players[player].train].speed,
    spent: 0,
    upgraded: false,
    feesPaidTo: [],
    capitalExits: {},
    buildStarted: false,
    acted: false,
  };
}

/** Put `ids` on top of the deck so they are drawn in the given order (removes them elsewhere). */
export function stackDeck(state: GameState, ids: number[]): void {
  const set = new Set(ids);
  state.deck = state.deck.filter((x) => !set.has(x));
  state.discard = state.discard.filter((x) => !set.has(x));
  for (const p of state.players) p.hand = p.hand.filter((x) => !set.has(x));
  state.deck.push(...[...ids].reverse());
}

/** Contract ids not currently in any hand. */
export function freeContracts(state: GameState): number[] {
  const held = new Set(state.players.flatMap((p) => p.hand));
  return C.contracts.map((c) => c.id).filter((x) => !held.has(x));
}
