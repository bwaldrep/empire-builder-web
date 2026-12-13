/** App-wide settings store: loaded once at boot, persisted on every change. */
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../storage/index.ts';
import type { Settings } from '../storage/index.ts';

let current: Settings = { ...DEFAULT_SETTINGS };
const listeners = new Set<(s: Settings) => void>();

export async function initSettings(): Promise<void> {
  try {
    current = await loadSettings();
  } catch {
    current = { ...DEFAULT_SETTINGS };
  }
}

export function getSettings(): Settings {
  return current;
}

export function updateSettings(patch: Partial<Settings>): void {
  current = { ...current, ...patch };
  void saveSettings(current).catch(() => undefined);
  for (const l of listeners) l(current);
}

export function onSettings(fn: (s: Settings) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ------------------------------------------------------------ Game length
// Stored as an extra field on the settings record (loadSettings keeps unknown
// fields). TODO: move into `Settings` in src/storage when that file is free.

/** Game-length choices: cash needed to win (ƒM). Standard is the default. */
export const GAME_LENGTHS = [
  { id: 'short', label: 'Short', winCash: 250 },
  { id: 'standard', label: 'Standard', winCash: 350 },
  { id: 'long', label: 'Long', winCash: 450 },
] as const;

export const DEFAULT_WIN_CASH = 350;

/** Cash target chosen with the last game setup (default Standard). */
export function getLastWinCash(): number {
  const v = (current as Settings & { lastWinCash?: unknown }).lastWinCash;
  return typeof v === 'number' && GAME_LENGTHS.some((g) => g.winCash === v) ? v : DEFAULT_WIN_CASH;
}

export function setLastWinCash(winCash: number): void {
  updateSettings({ lastWinCash: winCash } as unknown as Partial<Settings>);
}
