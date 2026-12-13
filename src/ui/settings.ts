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
