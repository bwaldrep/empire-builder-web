/**
 * Canvas draw layers for the map. Pure drawing: takes a scene + camera and
 * paints. Never computes rules — the scene is assembled by the Game screen
 * from engine results.
 */
import type { GameContent, GameState, MilepostId } from '../../engine/types.ts';
import { paletteFor, traceShape } from '../palette.ts';
import { drawEventsOver, drawEventsUnder, drawFlash } from './draw-events.ts';
import type { EventFlash } from './draw-events.ts';
import type { EventArea } from './event-area.ts';
import { type MapLabel, type MapModel, S } from './geometry.ts';

export interface Camera {
  /** CSS px per world unit. */
  scale: number;
  /** CSS px offset of world origin. */
  tx: number;
  ty: number;
}

export type PreviewKind = 'build' | 'move' | 'place' | 'ferry';

export interface MapPreview {
  kind: PreviewKind;
  path: MilepostId[];
  /** Bubble text near the end of the path. */
  label: string;
  ok: boolean;
}

/** Segment status of a route being drawn (see draw-route.ts). */
export type RouteSegStatus = 'ok' | 'free' | 'over' | 'bad';

/** A route being drawn with the finger ("Draw" build mode). */
export interface RouteDraft {
  path: MilepostId[];
  /** One per segment (path[i] -> path[i+1]). */
  segs: RouteSegStatus[];
  /** Player colour for buildable segments. */
  color: string;
  /** Running total, e.g. "ƒ7M · 5 seg · ƒ13M left". */
  label: string;
  /** Second bubble line (the first problem), if any. */
  note: string | null;
  tone: 'ok' | 'over' | 'bad';
  /** Finger position (CSS px); the bubble floats above it. Null: above the path's end. */
  finger: { x: number; y: number } | null;
}

export interface TrainAnim {
  player: number;
  path: MilepostId[];
  start: number;
  msPerStep: number;
}

export interface MapScene {
  state: GameState;
  selected: MilepostId | null;
  preview: MapPreview | null;
  /** Route being drawn with the finger (Draw build mode). */
  route?: RouteDraft | null;
  reach: ReadonlySet<MilepostId> | null;
  reachColor: string;
  targetCities: string[];
  supplyCities: string[];
  anim: TrainAnim | null;
  /** Areas of active events (plus just-drawn instant ones, e.g. a derailment). */
  events?: readonly EventArea[];
  /** Transient pulses (set by MapCanvas.flash). */
  flashes?: readonly EventFlash[];
}

const ferryCache = new WeakMap<GameContent, Map<string, [number, number]>>();
function ferryEnds(content: GameContent): Map<string, [number, number]> {
  let f = ferryCache.get(content);
  if (!f) ferryCache.set(content, (f = new Map(content.map.ferries.map((x) => [x.id, x.ends]))));
  return f;
}

export const COLORS = {
  sea: '#17232b',
  seaGrain: 'rgba(255,255,255,0.025)',
  land: '#2f3d38',
  landEdge: '#4a5a52',
  dot: 'rgba(240,236,222,0.55)',
  hills: '#cdb48a',
  peaks: '#f4f1e8',
  jungle: '#8fd17e',
  jungleTint: 'rgba(76,150,84,0.30)',
  peakTint: 'rgba(236,226,206,0.10)',
  border: 'rgba(244,241,232,0.5)',
  countryLabel: 'rgba(244,241,232,0.62)',
  featureLabel: '#b9d9c9',
  river: '#5fa6d6',
  lake: '#7cc0e6',
  ferry: '#a9d6f5',
  city: '#f4ecd6',
  cityInk: '#1d2622',
  capitalFill: 'rgba(244,214,140,0.22)',
  label: '#fbf7ea',
  preview: '#ffffff',
  bad: '#ff8a8a',
  target: '#ffe066',
  supply: '#7ee0b5',
};

// ------------------------------------------------------------ land layer cache

const LAND_RES = 2.5; // offscreen px per world unit
const landCache = new WeakMap<MapModel, HTMLCanvasElement>();

function landLayer(m: MapModel): HTMLCanvasElement {
  const hit = landCache.get(m);
  if (hit) return hit;
  const pad = S * 2;
  const c = document.createElement('canvas');
  c.width = Math.ceil((m.width + pad * 2) * LAND_RES);
  c.height = Math.ceil((m.height + pad * 2) * LAND_RES);
  const g = c.getContext('2d')!;
  g.scale(LAND_RES, LAND_RES);
  g.translate(pad, pad);
  // coast glow
  g.fillStyle = COLORS.landEdge;
  g.beginPath();
  for (let id = 0; id < m.count; id++) {
    if (m.terrain[id] === 'none') continue;
    g.moveTo(m.xs[id] + S * 0.85, m.ys[id]);
    g.arc(m.xs[id], m.ys[id], S * 0.85, 0, Math.PI * 2);
  }
  g.fill();
  g.fillStyle = COLORS.land;
  g.beginPath();
  for (let id = 0; id < m.count; id++) {
    if (m.terrain[id] === 'none') continue;
    g.moveTo(m.xs[id] + S * 0.72, m.ys[id]);
    g.arc(m.xs[id], m.ys[id], S * 0.72, 0, Math.PI * 2);
  }
  g.fill();
  // relief tints so the big landforms read at whole-map zoom (jungle green, mountain pale)
  const tint = (t: string, fill: string) => {
    g.fillStyle = fill;
    g.beginPath();
    for (let id = 0; id < m.count; id++) {
      if (m.terrain[id] !== t) continue;
      g.moveTo(m.xs[id] + S * 0.62, m.ys[id]);
      g.arc(m.xs[id], m.ys[id], S * 0.62, 0, Math.PI * 2);
    }
    g.fill();
  };
  tint('jungle', COLORS.jungleTint);
  tint('peaks', COLORS.peakTint);
  // chalk grain (deterministic)
  let seed = 1234567;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  g.globalCompositeOperation = 'source-atop';
  const n = Math.floor((c.width * c.height) / 90);
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
    g.fillRect(rnd() * (m.width + pad * 2) - pad, rnd() * (m.height + pad * 2) - pad, 0.6, 0.6);
  }
  landCache.set(m, c);
  return c;
}

// ------------------------------------------------------------------- helpers

function hexPath(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function bubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, ok: boolean) {
  ctx.font = '600 13px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 14;
  const h = 22;
  const bx = Math.round(x - w / 2);
  const by = Math.round(y - h - 14);
  ctx.fillStyle = ok ? '#fbf7ea' : '#ffd6d6';
  ctx.strokeStyle = '#1d2622';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 8);
  ctx.moveTo(x - 5, by + h);
  ctx.lineTo(x, by + h + 6);
  ctx.lineTo(x + 5, by + h);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1d2622';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, by + h / 2 + 0.5);
}

const ROUTE_TONE = {
  over: '#ffb347',
  bad: '#ff6b6b',
} as const;

/** Drawn route in world space: dark casing, then each segment coloured by status, dots on mileposts. */
function drawRouteWorld(ctx: CanvasRenderingContext2D, m: MapModel, r: RouteDraft, tw: number, px: number) {
  const { path, segs } = r;
  const w = Math.max(4 * px, tw * 0.9);
  const dash = [S * 0.26, S * 0.24];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const seg = (i: number) => {
    ctx.beginPath();
    ctx.moveTo(m.xs[path[i]], m.ys[path[i]]);
    ctx.lineTo(m.xs[path[i + 1]], m.ys[path[i + 1]]);
    ctx.stroke();
  };
  // dark casing: solid under buildable / own track, dashed under problems (the map shows through
  // the gaps, so an over-budget amber never reads as a player's orange track)
  ctx.strokeStyle = 'rgba(12,18,20,0.88)';
  ctx.lineWidth = w + 3.5 * px;
  for (let i = 0; i + 1 < path.length; i++) {
    const st = segs[i] ?? 'bad';
    ctx.setLineDash(st === 'over' || st === 'bad' ? dash : []);
    ctx.lineCap = st === 'over' || st === 'bad' ? 'butt' : 'round';
    seg(i);
  }
  for (let i = 0; i + 1 < path.length; i++) {
    const st = segs[i] ?? 'bad';
    const problem = st === 'over' || st === 'bad';
    ctx.strokeStyle = problem ? ROUTE_TONE[st] : r.color;
    ctx.globalAlpha = st === 'free' ? 0.55 : 1;
    ctx.lineWidth = st === 'free' ? w * 0.6 : problem ? w * 0.8 : w;
    ctx.setLineDash(problem ? dash : []);
    ctx.lineCap = problem ? 'butt' : 'round';
    seg(i);
  }
  ctx.lineCap = 'round';
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  // milepost dots (status of the segment entering them), start ring and head ring
  const dot = Math.max(2.2 * px, S * 0.17);
  path.forEach((id, i) => {
    const st = i === 0 ? 'ok' : (segs[i - 1] ?? 'bad');
    ctx.fillStyle = st === 'over' || st === 'bad' ? ROUTE_TONE[st] : '#fbf7ea';
    ctx.strokeStyle = 'rgba(12,18,20,0.9)';
    ctx.lineWidth = 1.2 * px;
    ctx.beginPath();
    ctx.arc(m.xs[id], m.ys[id], i === 0 || i === path.length - 1 ? dot * 1.6 : dot, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
}

/** Running-total bubble, floating above the thumb (or above the path end). */
function routeBubble(ctx: CanvasRenderingContext2D, r: RouteDraft, at: { x: number; y: number }, finger: boolean, cssW: number) {
  const lines = r.note ? [r.label, r.note] : [r.label];
  ctx.font = '700 15px system-ui, sans-serif';
  const w0 = ctx.measureText(r.label).width;
  ctx.font = '600 12.5px system-ui, sans-serif';
  const w1 = r.note ? ctx.measureText(r.note).width : 0;
  const w = Math.min(cssW - 12, Math.max(w0, w1) + 22);
  const h = lines.length === 2 ? 46 : 30;
  // well clear of the thumb: a finger covers ~40px around the touch point
  const lift = finger ? 74 : 18;
  const bx = Math.round(Math.max(6, Math.min(cssW - 6 - w, at.x - w / 2)));
  const by = Math.round(Math.max(6, at.y - lift - h));
  ctx.fillStyle = r.tone === 'ok' ? '#fbf7ea' : r.tone === 'over' ? '#ffe2b8' : '#ffd6d6';
  ctx.strokeStyle = '#1d2622';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 10);
  ctx.fill();
  ctx.stroke();
  if (r.tone !== 'ok') {
    ctx.fillStyle = r.tone === 'over' ? '#c46a00' : '#c62828';
    ctx.fillRect(bx + 1, by + 6, 4, h - 12);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1d2622';
  ctx.font = '700 15px system-ui, sans-serif';
  const cx = bx + w / 2;
  ctx.fillText(r.label, cx, by + (lines.length === 2 ? 15 : h / 2 + 0.5), w - 14);
  if (r.note) {
    ctx.font = '600 12.5px system-ui, sans-serif';
    ctx.fillStyle = r.tone === 'over' ? '#7a4100' : '#8e1b1b';
    ctx.fillText(r.note, cx, by + 33, w - 14);
  }
}

function trainPoint(m: MapModel, scene: MapScene, player: number, now: number): [number, number] | null {
  const a = scene.anim;
  if (a && a.player === player && a.path.length > 1) {
    const t = (now - a.start) / a.msPerStep;
    if (t < a.path.length - 1) {
      const i = Math.max(0, Math.floor(t));
      const f = Math.max(0, t - i);
      const p = a.path[i];
      const q = a.path[i + 1];
      return [m.xs[p] + (m.xs[q] - m.xs[p]) * f, m.ys[p] + (m.ys[q] - m.ys[p]) * f];
    }
  }
  const pos = scene.state.players[player]?.position;
  if (pos == null) return null;
  return [m.xs[pos], m.ys[pos]];
}

// ---------------------------------------------------------------------- draw

/** Paints the whole map. Returns true if another frame is needed (animation). */
export function drawMap(
  ctx: CanvasRenderingContext2D,
  content: GameContent,
  m: MapModel,
  scene: MapScene,
  cam: Camera,
  cssW: number,
  cssH: number,
  dpr: number,
  now: number,
): boolean {
  const { scale, tx, ty } = cam;
  const spacing = S * scale; // CSS px between mileposts
  const px = 1 / scale; // one CSS px in world units

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = COLORS.sea;
  ctx.fillRect(0, 0, cssW, cssH);

  // world-space transform
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * tx, dpr * ty);
  const vx0 = -tx / scale - S;
  const vy0 = -ty / scale - S;
  const vx1 = (cssW - tx) / scale + S;
  const vy1 = (cssH - ty) / scale + S;
  const vis = (id: number) => {
    const x = m.xs[id];
    const y = m.ys[id];
    return x >= vx0 && x <= vx1 && y >= vy0 && y <= vy1;
  };

  // land
  const land = landLayer(m);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(land, -S * 2, -S * 2, land.width / LAND_RES, land.height / LAND_RES);

  // capitals (cluster tint, under everything)
  ctx.fillStyle = COLORS.capitalFill;
  ctx.strokeStyle = 'rgba(244,214,140,0.65)';
  ctx.lineWidth = Math.max(1.2 * px, S * 0.08);
  ctx.beginPath();
  for (const city of content.map.cities) {
    if (city.kind !== 'capital') continue;
    hexPath(ctx, m.xs[city.milepost], m.ys[city.milepost], S * 1.35);
  }
  ctx.fill();
  ctx.stroke();

  // water crossings: short strokes perpendicular to each crossing edge
  for (const w of content.map.water) {
    ctx.strokeStyle = w.kind === 'lake' ? COLORS.lake : COLORS.river;
    ctx.lineWidth = Math.max((w.kind === 'lake' ? 3 : 2) * px, S * (w.kind === 'lake' ? 0.28 : 0.16));
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [a, b] of w.edges) {
      const mx = (m.xs[a] + m.xs[b]) / 2;
      const my = (m.ys[a] + m.ys[b]) / 2;
      if (mx < vx0 || mx > vx1 || my < vy0 || my > vy1) continue;
      const dx = m.xs[b] - m.xs[a];
      const dy = m.ys[b] - m.ys[a];
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * S * 0.36;
      const ny = (dx / len) * S * 0.36;
      ctx.moveTo(mx - nx, my - ny);
      ctx.lineTo(mx + nx, my + ny);
    }
    ctx.stroke();
  }

  // country borders: the shared side of the two mileposts' hexagonal cells
  if (m.countryLabels.length) {
    const half = S / (2 * Math.sqrt(3));
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = Math.max(1 * px, S * 0.06);
    ctx.lineCap = 'butt';
    ctx.setLineDash([S * 0.2, S * 0.14]);
    ctx.beginPath();
    for (let a = 0; a < m.count; a++) {
      const ca = m.country[a];
      if (ca === null || !vis(a)) continue;
      const r = Math.floor(a / m.cols);
      const c = a % m.cols;
      // forward neighbours only (east, south-west, south-east): each edge once
      const left = r & 1 ? c : c - 1;
      for (const [nr, nc] of [[r, c + 1], [r + 1, left], [r + 1, left + 1]] as const) {
        if (nr >= m.rows || nc < 0 || nc >= m.cols) continue;
        const b = nr * m.cols + nc;
        const cb = m.country[b];
        if (cb === null || cb === ca) continue;
        const mx = (m.xs[a] + m.xs[b]) / 2;
        const my = (m.ys[a] + m.ys[b]) / 2;
        const dx = m.xs[b] - m.xs[a];
        const dy = m.ys[b] - m.ys[a];
        const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * half;
        const ny = (dx / len) * half;
        ctx.moveTo(mx - nx, my - ny);
        ctx.lineTo(mx + nx, my + ny);
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // ferries
  ctx.strokeStyle = COLORS.ferry;
  ctx.lineWidth = Math.max(1.5 * px, S * 0.14);
  ctx.setLineDash([S * 0.5, S * 0.4]);
  ctx.beginPath();
  for (const f of content.map.ferries) {
    const [a, b] = f.ends;
    ctx.moveTo(m.xs[a], m.ys[a]);
    ctx.lineTo(m.xs[b], m.ys[b]);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // terrain dots
  const dotR = Math.min(2.6, Math.max(0.8, spacing * 0.09)) * px;
  ctx.fillStyle = COLORS.dot;
  ctx.beginPath();
  for (let id = 0; id < m.count; id++) {
    if (m.terrain[id] !== 'plain' || !vis(id)) continue;
    ctx.rect(m.xs[id] - dotR, m.ys[id] - dotR, dotR * 2, dotR * 2);
  }
  ctx.fill();
  const hs = Math.min(5, Math.max(1.6, spacing * 0.18)) * px;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = COLORS.hills;
  ctx.lineWidth = Math.max(1 * px, hs * 0.35);
  ctx.beginPath();
  for (let id = 0; id < m.count; id++) {
    if (m.terrain[id] !== 'hills' || !vis(id)) continue;
    const x = m.xs[id];
    const y = m.ys[id];
    ctx.moveTo(x - hs, y + hs * 0.6);
    ctx.lineTo(x, y - hs * 0.6);
    ctx.lineTo(x + hs, y + hs * 0.6);
  }
  ctx.stroke();
  const ps = hs * 1.35;
  ctx.strokeStyle = COLORS.peaks;
  ctx.lineWidth = Math.max(1.6 * px, ps * 0.45);
  ctx.beginPath();
  for (let id = 0; id < m.count; id++) {
    if (m.terrain[id] !== 'peaks' || !vis(id)) continue;
    const x = m.xs[id];
    const y = m.ys[id];
    ctx.moveTo(x - ps, y + ps * 0.7);
    ctx.lineTo(x, y - ps * 0.7);
    ctx.lineTo(x + ps, y + ps * 0.7);
  }
  ctx.stroke();

  // jungle: a small tree (trunk + round canopy), distinct in shape from dots and chevrons
  const js = hs * 0.95;
  ctx.strokeStyle = COLORS.jungle;
  ctx.fillStyle = COLORS.jungle;
  ctx.lineWidth = Math.max(1 * px, js * 0.3);
  ctx.beginPath();
  for (let id = 0; id < m.count; id++) {
    if (m.terrain[id] !== 'jungle' || !vis(id)) continue;
    ctx.moveTo(m.xs[id], m.ys[id] + js * 0.75);
    ctx.lineTo(m.xs[id], m.ys[id] - js * 0.1);
  }
  ctx.stroke();
  ctx.beginPath();
  for (let id = 0; id < m.count; id++) {
    if (m.terrain[id] !== 'jungle' || !vis(id)) continue;
    const r = js * 0.5;
    ctx.moveTo(m.xs[id] + r, m.ys[id] - js * 0.35);
    ctx.arc(m.xs[id], m.ys[id] - js * 0.35, r, 0, Math.PI * 2);
  }
  ctx.fill();

  // active events: tints, flooded crossings, closed ferries (above terrain, below track)
  const events = scene.events ?? [];
  const view = { scale, spacing, vis };
  drawEventsUnder(ctx, m, events, view, ferryEnds(content));

  // player track
  const tw = Math.max(2.6 * px, S * 0.3);
  const byPlayer = new Map<number, [number, number][]>();
  for (const [key, owner] of Object.entries(scene.state.track)) {
    const dash = key.indexOf('-');
    const a = Number(key.slice(0, dash));
    const b = Number(key.slice(dash + 1));
    if (!vis(a) && !vis(b)) continue;
    let list = byPlayer.get(owner);
    if (!list) byPlayer.set(owner, (list = []));
    list.push([a, b]);
  }
  ctx.lineCap = 'round';
  // dark under-stroke for contrast
  ctx.strokeStyle = 'rgba(10,14,12,0.6)';
  ctx.lineWidth = tw + 2 * px;
  ctx.beginPath();
  for (const list of byPlayer.values()) {
    for (const [a, b] of list) {
      ctx.moveTo(m.xs[a], m.ys[a]);
      ctx.lineTo(m.xs[b], m.ys[b]);
    }
  }
  ctx.stroke();
  for (const [owner, list] of byPlayer) {
    const pl = scene.state.players[owner];
    const pal = paletteFor(pl?.color ?? '#ffffff', owner);
    ctx.strokeStyle = pal.color;
    ctx.lineWidth = tw;
    ctx.beginPath();
    for (const [a, b] of list) {
      ctx.moveTo(m.xs[a], m.ys[a]);
      ctx.lineTo(m.xs[b], m.ys[b]);
    }
    ctx.stroke();
    if (pal.dash.length && spacing > 6) {
      ctx.strokeStyle = 'rgba(20,26,24,0.55)';
      ctx.lineWidth = tw * 0.35;
      ctx.lineCap = 'butt';
      ctx.setLineDash(pal.dash.map((d) => (d * S) / 10));
      ctx.beginPath();
      for (const [a, b] of list) {
        ctx.moveTo(m.xs[a], m.ys[a]);
        ctx.lineTo(m.xs[b], m.ys[b]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineCap = 'round';
    }
  }

  // cities (villages: circle, towns: square, capitals: hexagon centre)
  const cr = Math.max(3.2 * px, S * 0.32);
  ctx.fillStyle = COLORS.city;
  ctx.strokeStyle = COLORS.cityInk;
  ctx.lineWidth = Math.max(1.2 * px, S * 0.08);
  ctx.beginPath();
  for (const city of content.map.cities) {
    const id = city.milepost;
    if (!vis(id)) continue;
    const x = m.xs[id];
    const y = m.ys[id];
    if (city.kind === 'village') {
      ctx.moveTo(x + cr, y);
      ctx.arc(x, y, cr, 0, Math.PI * 2);
    } else if (city.kind === 'town') {
      ctx.rect(x - cr * 1.05, y - cr * 1.05, cr * 2.1, cr * 2.1);
    } else {
      hexPath(ctx, x, y, cr * 1.4);
    }
  }
  ctx.fill();
  ctx.stroke();

  // reachable mileposts (move mode)
  if (scene.reach && scene.reach.size) {
    ctx.strokeStyle = scene.reachColor;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 1.5 * px;
    const rr = Math.max(2.5, Math.min(5, spacing * 0.22)) * px;
    ctx.beginPath();
    for (const id of scene.reach) {
      if (!vis(id)) continue;
      ctx.moveTo(m.xs[id] + rr, m.ys[id]);
      ctx.arc(m.xs[id], m.ys[id], rr, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // city highlights (selected demand)
  const ringR = S * 1.7;
  const ringW = Math.max(2.5 * px, S * 0.18);
  if (scene.supplyCities.length) {
    ctx.strokeStyle = COLORS.supply;
    ctx.lineWidth = ringW;
    ctx.setLineDash([S * 0.45, S * 0.3]);
    ctx.beginPath();
    for (const cid of scene.supplyCities) {
      const c = m.cityById.get(cid);
      if (!c) continue;
      ctx.moveTo(m.xs[c.milepost] + ringR, m.ys[c.milepost]);
      ctx.arc(m.xs[c.milepost], m.ys[c.milepost], ringR, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (scene.targetCities.length) {
    ctx.strokeStyle = COLORS.target;
    ctx.lineWidth = ringW * 1.3;
    ctx.beginPath();
    for (const cid of scene.targetCities) {
      const c = m.cityById.get(cid);
      if (!c) continue;
      const x = m.xs[c.milepost];
      const y = m.ys[c.milepost];
      ctx.moveTo(x + ringR, y);
      ctx.arc(x, y, ringR, 0, Math.PI * 2);
      ctx.moveTo(x + ringR * 1.35, y);
      ctx.arc(x, y, ringR * 1.35, 0, Math.PI * 2);
    }
    ctx.stroke();
  }

  // event pulses ("Show on map", or a just-drawn event)
  let flashing = false;
  for (const f of scene.flashes ?? []) if (drawFlash(ctx, m, f, view, now, ferryEnds(content))) flashing = true;

  // preview path
  const pv = scene.preview;
  if (pv && pv.path.length > 1) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (pv.kind === 'move') {
      ctx.strokeStyle = 'rgba(255,224,102,0.35)';
      ctx.lineWidth = tw * 2.2;
      ctx.beginPath();
      pv.path.forEach((id, i) => (i ? ctx.lineTo(m.xs[id], m.ys[id]) : ctx.moveTo(m.xs[id], m.ys[id])));
      ctx.stroke();
      ctx.strokeStyle = pv.ok ? COLORS.target : COLORS.bad;
      ctx.lineWidth = Math.max(2.5 * px, tw * 0.6);
    } else {
      ctx.strokeStyle = pv.ok ? COLORS.preview : COLORS.bad;
      ctx.lineWidth = Math.max(2.5 * px, tw * 0.7);
      ctx.setLineDash([S * 0.45, S * 0.3]);
    }
    ctx.beginPath();
    pv.path.forEach((id, i) => (i ? ctx.lineTo(m.xs[id], m.ys[id]) : ctx.moveTo(m.xs[id], m.ys[id])));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (scene.route && scene.route.path.length) drawRouteWorld(ctx, m, scene.route, tw, px);

  // ---------------------------------------------------- screen-space overlay
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sx = (id: number) => m.xs[id] * scale + tx;
  const sy = (id: number) => m.ys[id] * scale + ty;

  // event marks at constant screen size: strike badges, closed-ferry crosses, derailment rings
  drawEventsOver(ctx, m, events, view, sx, sy, ferryEnds(content));

  // city labels: placed first (capitals, then towns, then villages) so geography
  // labels can avoid them; a label that collides tries above its marker, then is dropped
  // (capitals are never dropped).
  type Box = { x0: number; y0: number; x1: number; y1: number };
  const boxes: Box[] = [];
  const hits = (b: Box) => boxes.some((o) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
  const cityLabels: { text: string; x: number; y: number; font: string; fill: string }[] = [];
  const rank = { capital: 0, town: 1, village: 2 } as const;
  const ordered = [...content.map.cities].sort((a, b) => rank[a.kind] - rank[b.kind]);
  for (const city of ordered) {
    const minSpacing = city.kind === 'capital' ? 3.5 : city.kind === 'town' ? 11 : 19;
    if (spacing < minSpacing || !vis(city.milepost)) continue;
    const size = city.kind === 'capital' ? 13 : city.kind === 'town' ? 11.5 : 10.5;
    const font = `${city.kind === 'capital' ? 700 : 600} ${size}px system-ui, sans-serif`;
    ctx.font = font;
    const text = city.kind === 'capital' ? city.name.toUpperCase() : city.name;
    const w = ctx.measureText(text).width + 4;
    const x = sx(city.milepost);
    const off = city.kind === 'capital' ? S * 1.35 * scale + 2 : cr * scale + 3;
    const below = sy(city.milepost) + off;
    const above = sy(city.milepost) - off - size - 2;
    const box = (lx: number, y: number): Box => ({ x0: lx - w / 2, y0: y, x1: lx + w / 2, y1: y + size + 2 });
    // below, then beside (right, left), then above the marker
    const mid = sy(city.milepost) - size / 2 - 1;
    const tries: [number, number][] = [[x, below], [x + off + w / 2, mid], [x - off - w / 2, mid], [x, above]];
    const pick = tries.find(([lx, ly]) => !hits(box(lx, ly)));
    if (!pick && city.kind !== 'capital') continue;
    const [lx, ly] = pick ?? tries[0];
    boxes.push(box(lx, ly));
    cityLabels.push({ text, x: lx, y: ly, font, fill: city.kind === 'capital' ? '#ffe7a8' : COLORS.label });
  }

  // geography labels (drawn under city labels): countries when zoomed out, features when zoomed in
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const onScreen = (x: number, y: number) => x > -80 && x < cssW + 80 && y > -20 && y < cssH + 20;
  // try the anchor, then nudged below/above it; drop the label if all collide
  // try the anchor, then a small nudge, then the label's alternative anchors (inside the same area)
  const geo = (text: string, l: MapLabel, h: number, fill: string, halo: string) => {
    const w = ctx.measureText(text).width;
    let b: Box | null = null;
    let x = 0;
    let y = 0;
    const tries: [number, number][] = [[l.x, 0], [l.x, h * 1.1], [l.x, -h * 1.1]].map(([wx, dy]) => [wx * scale + tx, l.y * scale + ty + dy]);
    for (const a of l.alts ?? []) tries.push([a.x * scale + tx, a.y * scale + ty]);
    for (const [cx, cy] of tries) {
      const c = { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 };
      if (onScreen(cx, cy) && !hits(c)) { b = c; x = cx; y = cy; break; }
    }
    if (!b) return;
    boxes.push(b);
    ctx.strokeStyle = halo;
    ctx.lineWidth = 3;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  };
  if (spacing < 30) {
    const fs = Math.max(9, Math.min(15, spacing * 1.05));
    ctx.font = `600 ${fs}px system-ui, sans-serif`;
    for (const l of m.countryLabels) {
      // small countries only once there is room for them
      if (l.size * spacing * spacing < 1400) continue;
      geo(l.text.toUpperCase().split('').join('\u200a'), l, fs, COLORS.countryLabel, 'rgba(16,22,20,0.55)');
    }
  }
  if (spacing >= 13 && spacing < 70) {
    const fs = Math.min(14, 9 + spacing * 0.12);
    ctx.font = `italic 500 ${fs}px system-ui, sans-serif`;
    for (const l of m.featureLabels) {
      geo(l.text, l, fs, COLORS.featureLabel, 'rgba(16,22,20,0.7)');
    }
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(16,22,20,0.85)';
  ctx.lineWidth = 3.5;
  for (const l of cityLabels) {
    ctx.font = l.font;
    ctx.strokeText(l.text, l.x, l.y);
    ctx.fillStyle = l.fill;
    ctx.fillText(l.text, l.x, l.y);
  }

  // selected milepost
  if (scene.selected != null) {
    const x = sx(scene.selected);
    const y = sy(scene.selected);
    ctx.strokeStyle = '#1d2622';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // trains
  let animating = false;
  const seen = new Map<string, number>();
  scene.state.players.forEach((pl, i) => {
    const pt = trainPoint(m, scene, i, now);
    if (!pt) return;
    if (scene.anim && scene.anim.player === i) {
      animating = now - scene.anim.start < (scene.anim.path.length - 1) * scene.anim.msPerStep;
    }
    const k = `${Math.round(pt[0])},${Math.round(pt[1])}`;
    const n = seen.get(k) ?? 0;
    seen.set(k, n + 1);
    const x = pt[0] * scale + tx + n * 7;
    const y = pt[1] * scale + ty - n * 7;
    const pal = paletteFor(pl.color, i);
    const r = 8.5;
    ctx.beginPath();
    traceShape(ctx, pal.shape, x, y, r + 2.5);
    ctx.fillStyle = '#10161a';
    ctx.fill();
    ctx.beginPath();
    traceShape(ctx, pal.shape, x, y, r);
    ctx.fillStyle = pal.color;
    ctx.fill();
    ctx.strokeStyle = '#fbf7ea';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // preview bubble
  if (pv && pv.label) {
    const end = pv.path[pv.path.length - 1];
    bubble(ctx, sx(end), sy(end), pv.label, pv.ok);
  }
  if (scene.route && scene.route.path.length) {
    const r = scene.route;
    const end = r.path[r.path.length - 1];
    routeBubble(ctx, r, r.finger ?? { x: sx(end), y: sy(end) }, !!r.finger, cssW);
  }

  return animating || flashing;
}
