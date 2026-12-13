/** Tiny router: one screen at a time, each returning a cleanup function. */
import { defaultContentId, getContent } from '../content/registry.ts';
import { createGame } from '../engine/index.ts';
import { loadGame, newSaveId, saveGame } from '../storage/index.ts';
import type { SeatSetup } from '../storage/index.ts';
import { toast } from './components/toasts.ts';
import type { Nav } from './nav.ts';
import { gameScreen } from './screens/game.ts';
import { atlasScreen } from './screens/atlas.ts';
import { homeScreen } from './screens/home.ts';
import { loadGameScreen } from './screens/load-game.ts';
import { newGameScreen } from './screens/new-game.ts';
import { rulesScreen } from './screens/rules.ts';
import { settingsScreen } from './screens/settings.ts';
import { getLastWinCash, getSettings, updateSettings } from './settings.ts';

export function startApp(root: HTMLElement): void {
  let cleanup: () => void = () => undefined;
  const show = (fn: (root: HTMLElement, nav: Nav) => () => void) => {
    cleanup();
    root.replaceChildren();
    window.scrollTo(0, 0);
    cleanup = fn(root, nav);
  };

  const nav: Nav = {
    home: () => show(homeScreen),
    newGame: () => show(newGameScreen),
    load: () => show(loadGameScreen),
    rules: () => show(rulesScreen),
    settings: () => show(settingsScreen),
    atlas: () => show(atlasScreen),
    openGame: (id: string) => {
      loadGame(id).then(
        (rec) => {
          if (!rec) {
            toast('That save could not be found', 'error');
            return;
          }
          // Saves from before the map picker have contentId 'meridia', which is still registered.
          const content = getContent(rec.state.contentId);
          if (!content) {
            toast(`This save uses a map that is not installed (${rec.state.contentId})`, 'error');
            return;
          }
          show((r, n) => gameScreen(r, n, content, id, rec.state));
        },
        () => toast('Could not open the save', 'error'),
      );
    },
    startGame: (players: SeatSetup[], seed?: number, contentId?: string, opts?: { winCash?: number }) => {
      const chosen = contentId ?? getSettings().lastContentId ?? defaultContentId;
      const content = getContent(chosen) ?? getContent(defaultContentId)!;
      updateSettings({ lastSetup: players.map((p) => ({ ...p })), lastContentId: content.map.id });
      const id = newSaveId();
      let state;
      try {
        state = createGame(content, {
          id,
          createdAt: Date.now(),
          seed: seed ?? Math.floor(Math.random() * 2 ** 32),
          winCash: opts?.winCash ?? getLastWinCash(),
          players: players.map((p) => ({ name: p.name, color: p.color, kind: p.kind })),
        });
      } catch (err) {
        toast((err as Error).message, 'error');
        return;
      }
      void saveGame(id, state).catch(() => toast('Could not save the new game', 'error'));
      show((r, n) => gameScreen(r, n, content, id, state));
    },
  };

  nav.home();
}
