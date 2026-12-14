/**
 * Local persistence. All data stays on the device.
 *   store "games":    key = save id, value = SaveRecord { meta, state }
 *   store "settings": key = "settings", value = Settings
 */
import type { GameState, Phase, PlayerKind } from '../engine/types.ts';
import { GAMES, idbDelete, idbGet, idbGetAll, idbPut, SETTINGS } from './db.ts';

export interface SaveMeta {
  id: string;
  name: string;
  players: { name: string; color: string; kind: PlayerKind }[];
  createdAt: number;
  updatedAt: number;
  turn: number;
  phase: Phase;
  /** Content pack id (state.contentId); absent on saves made before map choice existed. */
  contentId?: string;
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
  /** The human player's own train animation. */
  animationSpeed: AnimationSpeed;
  /** Show the pass-the-phone screen between two different human players. */
  handOffScreen: boolean;
  /** How AI turns are replayed. */
  aiSpeed: AiSpeed;
  /** Last player setup used on the New Game screen (one-tap rematch). */
  lastSetup: SeatSetup[] | null;
  /** Last map (content pack id) chosen on the New Game screen; null = default map. */
  lastContentId: string | null;
  /** Build mode route entry: 'auto' = tap start + destination (cheapest route), 'draw' = drag the route. */
  buildRoute: BuildRoute;
}

export type BuildRoute = 'auto' | 'draw';

export const DEFAULT_SETTINGS: Settings = {
  confirmBeforeCommit: true,
  animationSpeed: 'normal',
  handOffScreen: true,
  aiSpeed: 'watch',
  lastSetup: null,
  lastContentId: null,
  buildRoute: 'auto',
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

function metaFor(id: string, state: GameState, name?: string, prev?: SaveMeta): SaveMeta {
  const players = state.players.map((p) => ({ name: p.name, color: p.color, kind: p.kind }));
  return {
    id,
    name: name ?? prev?.name ?? players.map((p) => p.name).join(' · '),
    players,
    createdAt: prev?.createdAt ?? Date.now(),
    updatedAt: Date.now(),
    turn: state.turn.number,
    phase: state.phase,
    contentId: state.contentId,
  };
}

export async function listSaves(): Promise<SaveMeta[]> {
  const all = await idbGetAll<SaveRecord>(GAMES);
  return all.map((r) => r.meta).sort((a, b) => b.updatedAt - a.updatedAt);
}

// Serialise writes per save so rapid autosaves land in order.
let chain: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const next = chain.then(fn, fn);
  chain = next.catch(() => undefined);
  return next;
}

const metaCache = new Map<string, SaveMeta>();

export function saveGame(id: string, state: GameState, name?: string): Promise<SaveMeta> {
  return serial(async () => {
    let prev = metaCache.get(id);
    if (!prev) prev = (await idbGet<SaveRecord>(GAMES, id))?.meta;
    const meta = metaFor(id, state, name, prev);
    await idbPut(GAMES, id, { meta, state } satisfies SaveRecord);
    metaCache.set(id, meta);
    return meta;
  });
}

export function loadGame(id: string): Promise<SaveRecord | undefined> {
  return idbGet<SaveRecord>(GAMES, id);
}

export function deleteGame(id: string): Promise<void> {
  metaCache.delete(id);
  return serial(() => idbDelete(GAMES, id));
}

export async function loadSettings(): Promise<Settings> {
  const s = await idbGet<Partial<Settings>>(SETTINGS, 'settings');
  return { ...DEFAULT_SETTINGS, ...(s ?? {}) };
}

export function saveSettings(s: Settings): Promise<void> {
  return idbPut(SETTINGS, 'settings', s);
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

/** Downloads a save as a JSON file (backup — data is otherwise device-local). */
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
  const f = data as Partial<ExportFile> | null;
  const st = f?.state;
  if (
    !f ||
    f.format !== FORMAT ||
    !st ||
    st.version !== 1 ||
    !Array.isArray(st.players) ||
    typeof st.turn !== 'object' ||
    typeof st.track !== 'object'
  ) {
    throw new Error('That file is not a Chalkline Rails save.');
  }
  return saveGame(newSaveId(), st, `${f.meta?.name ?? 'Imported game'} (imported)`);
}
