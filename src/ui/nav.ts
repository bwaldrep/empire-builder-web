import type { SeatSetup } from '../storage/index.ts';

/** Navigation callbacks handed to every screen. */
export interface Nav {
  home(): void;
  newGame(): void;
  load(): void;
  rules(): void;
  settings(): void;
  /** Atlas collection + quiz. */
  atlas(): void;
  openGame(id: string): void;
  /** Start a new game; `contentId` picks the map (default: last used, else the default map). */
  startGame(players: SeatSetup[], seed?: number, contentId?: string, opts?: { winCash?: number }): void;
}

/** A screen renders into `root` and returns a cleanup function. */
export type Screen = (root: HTMLElement, nav: Nav) => () => void;
