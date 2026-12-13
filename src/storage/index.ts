/**
 * Local persistence (IndexedDB via idb-keyval). All data stays on the device.
 *
 * Keys in the "chalkline" store:
 *   saves:index   SaveMeta[]       (newest first)
 *   save:<id>     SaveRecord
 *   settings      Settings
 */
import { createStore, del, get, set } from 'idb-keyval';
import type { GameState, Phase, PlayerKind } from '../engine/types';

const store = createStore('chalkline-rails', 'kv');
const INDEX_KEY = 'saves:index';
const SETTINGS_KEY = 'settings';
const saveKey = (id: string) => `save:${id}`;

export interface SaveMeta {
  id: string;
  name: string;
  players: { name: string; color: string; kind: PlayerKind }[];
  createdAt: number;
  updatedAt: number;
  turn: number;
  phase: Phase;
}

export interface SaveRecord {
  meta: SaveMeta;
  state: GameState;
}

export type AnimationSpeed = 'off' | 'fast' | 'normal' | 'slow';
export type AiSpeed = 'watch' | 'fast' | 'instant';

export interface SeatSetup {
  name: string;
  color: string;
  kind: PlayerKind;
}

export interface Settings {
  /** Show a Confirm step before committing a build/move. */
  confirmBeforeCommit: boolean;
  animationSpeed: AnimationSpeed;
  /** Show the pass-the-phone screen between two different human players. */
  handOffScreen: boolean;
  /** How AI turns are replayed. */
  aiSpeed: AiSpeed;
  /** Last player setup used on the New Game screen (one-tap rematch). */
  lastSetup: SeatSetup[] | null;
}

export const DEFAULT_SETTINGS: Settings = {
  confirmBeforeCommit: true,
  animationSpeed: 'normal',
  handOffScreen: true,
  aiSpeed: 'watch',
  lastSetup: null,
};

/** Per-action replay delay and per-milepost animation for AI turns. */
export function aiTiming(s: AiSpeed): { actionMs: number; stepMs: number } {
  switch (s) {
    case 'instant':
      return { actionMs: 0, stepMs: 0 };
    case 'fast':
      return { actionMs: 100, stepMs: 0 };
    default:
      return { actionMs: 400, stepMs: 45 };
  }
}

/** ms per milepost for the human player's train animation. */
export function stepMsFor(s: AnimationSpeed): number {
  return s === 'off' ? 0 : s === 'fast' ? 40 : s === 'slow' ? 140 : 80;
}

export function newSaveId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `g${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function metaFor(id: string, state: GameState, name?: string, prev?: SaveMeta): SaveMeta {
  const players = state.players.map((p) => ({ name: p.name, color: p.color, kind: p.kind }));
  return {
    id,
    name: name ?? prev?.name ?? players.map((p) => p.name).join(' · '),
    players,
    createdAt: prev?.createdAt ?? Date.now(),
    updatedAt: Date.now(),
    turn: state.turn.number,
    phase: state.phase,
  };
}

export async function listSaves(): Promise<SaveMeta[]> {
  const idx = (await get<SaveMeta[]>(INDEX_KEY, store)) ?? [];
  return [...idx].sort((a, b) => b.updatedAt - a.updatedAt);
}

// Serialise index writes so rapid autosaves never clobber each other.
let chain: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const next = chain.then(fn, fn);
  chain = next.catch(() => undefined);
  return next;
}

export function saveGame(id: string, state: GameState, name?: string): Promise<SaveMeta> {
  return serial(async () => {
    const idx = (await get<SaveMeta[]>(INDEX_KEY, store)) ?? [];
    const prev = idx.find((m) => m.id === id);
    const meta = metaFor(id, state, name, prev);
    await set(saveKey(id), { meta, state } satisfies SaveRecord, store);
    await set(INDEX_KEY, [meta, ...idx.filter((m) => m.id !== id)], store);
    return meta;
  });
}

export async function loadGame(id: string): Promise<SaveRecord | undefined> {
  return get<SaveRecord>(saveKey(id), store);
}

export function deleteGame(id: string): Promise<void> {
  return serial(async () => {
    const idx = (await get<SaveMeta[]>(INDEX_KEY, store)) ?? [];
    await del(saveKey(id), store);
    await set(
      INDEX_KEY,
      idx.filter((m) => m.id !== id),
      store,
    );
  });
}

export async function loadSettings(): Promise<Settings> {
  const s = await get<Partial<Settings>>(SETTINGS_KEY, store);
  return { ...DEFAULT_SETTINGS, ...(s ?? {}) };
}

export async function saveSettings(s: Settings): Promise<void> {
  await set(SETTINGS_KEY, s, store);
}

// ------------------------------------------------------------ export / import

const FORMAT = 'chalkline-rails-save';

export interface ExportFile {
  format: typeof FORMAT;
  version: 1;
  exportedAt: number;
  meta: SaveMeta;
  state: GameState;
}

export async function exportGame(id: string): Promise<void> {
  const rec = await loadGame(id);
  if (!rec) throw new Error('Save not found');
  const file: ExportFile = { format: FORMAT, version: 1, exportedAt: Date.now(), meta: rec.meta, state: rec.state };
  const blob = new Blob([JSON.stringify(file)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safe = rec.meta.name.replace(/[^\w-]+/g, '_').slice(0, 40) || 'game';
  a.href = url;
  a.download = `chalkline-${safe}-t${rec.meta.turn}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** Imports a previously exported file as a NEW save (never overwrites). */
export async function importGame(file: File): Promise<SaveMeta> {
  let data: unknown;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  const f = data as Partial<ExportFile>;
  const st = f?.state as GameState | undefined;
  if (
    f?.format !== FORMAT ||
    !st ||
    st.version !== 1 ||
    !Array.isArray(st.players) ||
    typeof st.turn !== 'object' ||
    typeof st.track !== 'object'
  ) {
    throw new Error('That file is not a Chalkline Rails save.');
  }
  const name = `${f.meta?.name ?? 'Imported game'} (imported)`;
  return saveGame(newSaveId(), st, name);
}
