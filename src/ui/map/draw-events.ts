/**
 * Event highlight layers (see event-area.ts for how each area is derived from
 * the engine). Styles are told apart by texture/shape as well as colour:
 *  - flood:      crossings of the river/lake glow orange, with water drops;
 *                washed-out track is drawn as faint dashes
 *  - blizzard:   pale snowy tint with small snowflakes, solid outline
 *  - gale:       diagonal wind hatching, dashed outline; closed ferries crossed out
 *  - strike:     ✕ badge on each struck city marker
 *  - derailment: amber zone + ring around each capital cluster
 * Pure drawing; area geometry (Path2D) is cached per area.
 */
import type { MilepostId } from '../../engine/types.ts';
import type { EventArea } from './event-area.ts';
import { type MapModel, ROW_H, S } from './geometry.ts';

export interface EventFlash {
  area: EventArea;
  start: number;
  /** prefers-reduced-motion: a static emphasis instead of a pulse. */
  reduced: boolean;
}

export const FLASH_MS = 1800;

export const EVENT_COLORS = {
  flood: '#ff8a3d',
  floodGlow: 'rgba(255,110,40,0.42)',
  drop: '#fff1e2',
  snowTint: 'rgba(214,232,255,0.22)',
  snowPeak: 'rgba(255,255,255,0.14)',
  snowLine: 'rgba(232,242,255,0.9)',
  flake: '#ffffff',
  galeTint: 'rgba(120,200,255,0.10)',
  galeHatch: 'rgba(150,215,255,0.55)',
  galeLine: 'rgba(150,215,255,0.95)',
  derail: '#ffd166',
  derailTint: 'rgba(255,209,102,0.14)',
  badge: '#ee6f3a',
  ink: '#1d2622',
};

// ------------------------------------------------------------ cached geometry

interface AreaGeom {
  cells: Path2D;
  peaks: Path2D;
  outline: Path2D;
}

const geomCache = new WeakMap<readonly MilepostId[], AreaGeom>();
const HEX_R = S / Math.sqrt(3);
const HALF_SIDE = S / (2 * Math.sqrt(3));

function hex(p: Path2D, x: number, y: number, r: number) {
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    if (i === 0) p.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    else p.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  p.closePath();
}

/** Hex cells of the area plus the boundary between inside and outside cells. */
function areaGeom(m: MapModel, ids: readonly MilepostId[]): AreaGeom {
  const hit = geomCache.get(ids);
  if (hit) return hit;
  const set = new Set(ids);
  const cells = new Path2D();
  const peaks = new Path2D();
  const outline = new Path2D();
  for (const id of ids) {
    const x = m.xs[id];
    const y = m.ys[id];
    hex(cells, x, y, HEX_R + 0.05);
    if (m.terrain[id] === 'peaks') hex(peaks, x, y, HEX_R + 0.05);
    const r = Math.floor(id / m.cols);
    const c = id % m.cols;
    const left = r & 1 ? c : c - 1;
    const nbs: [number, number, number, number][] = [
      [r, c + 1, S, 0],
      [r, c - 1, -S, 0],
      [r - 1, left, -S / 2, -ROW_H],
      [r - 1, left + 1, S / 2, -ROW_H],
      [r + 1, left, -S / 2, ROW_H],
      [r + 1, left + 1, S / 2, ROW_H],
    ];
    for (const [nr, nc, dx, dy] of nbs) {
      const inside = nr >= 0 && nr < m.rows && nc >= 0 && nc < m.cols && set.has(nr * m.cols + nc);
      if (inside) continue;
      const mx = x + dx / 2;
      const my = y + dy / 2;
      const nx = (-dy / S) * HALF_SIDE;
      const ny = (dx / S) * HALF_SIDE;
      outline.moveTo(mx - nx, my - ny);
      outline.lineTo(mx + nx, my + ny);
    }
  }
  const g = { cells, peaks, outline };
  geomCache.set(ids, g);
  return g;
}

const hatchCache = new WeakMap<CanvasRenderingContext2D, CanvasPattern | null>();

function hatch(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (hatchCache.has(ctx)) return hatchCache.get(ctx)!;
  const c = document.createElement('canvas');
  c.width = 24;
  c.height = 24;
  const g = c.getContext('2d')!;
  g.strokeStyle = EVENT_COLORS.galeHatch;
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  // wind streaks: short diagonal dashes, offset per row
  g.beginPath();
  g.moveTo(2, 10);
  g.lineTo(12, 4);
  g.moveTo(14, 22);
  g.lineTo(24, 16);
  g.moveTo(-10, 22);
  g.lineTo(0, 16);
  g.stroke();
  const p = ctx.createPattern(c, 'repeat');
  hatchCache.set(ctx, p);
  return p;
}

// ------------------------------------------------------------------ drawing

interface View {
  scale: number;
  /** CSS px between mileposts. */
  spacing: number;
  vis: (id: number) => boolean;
}

function crossingStroke(ctx: CanvasRenderingContext2D, m: MapModel, a: number, b: number, half: number) {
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

function drop(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.moveTo(x, y - r * 1.9);
  ctx.quadraticCurveTo(x + r * 1.05, y - r * 0.5, x + r, y);
  ctx.arc(x, y, r, 0, Math.PI);
  ctx.quadraticCurveTo(x - r * 1.05, y - r * 0.5, x, y - r * 1.9);
  ctx.closePath();
}

function flake(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 2;
    ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
}

/** World-space layer above terrain, below track (ctx already in world transform). */
export function drawEventsUnder(ctx: CanvasRenderingContext2D, m: MapModel, areas: readonly EventArea[], v: View, ferries: Map<string, [number, number]>): void {
  if (!areas.length) return;
  const px = 1 / v.scale;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const a of areas) {
    if (a.mileposts.length) {
      const g = areaGeom(m, a.mileposts);
      if (a.kind === 'blizzard') {
        ctx.fillStyle = EVENT_COLORS.snowTint;
        ctx.fill(g.cells);
        ctx.fillStyle = EVENT_COLORS.snowPeak;
        ctx.fill(g.peaks);
        if (v.spacing >= 9) {
          const fr = Math.min(3.2, Math.max(1.6, v.spacing * 0.1)) * px;
          ctx.strokeStyle = EVENT_COLORS.flake;
          ctx.lineWidth = Math.max(0.9 * px, fr * 0.32);
          ctx.beginPath();
          for (const id of a.mileposts) {
            if (!v.vis(id)) continue;
            flake(ctx, m.xs[id] + S * 0.3, m.ys[id] - S * 0.26, fr);
            flake(ctx, m.xs[id] - S * 0.3, m.ys[id] + S * 0.28, fr * 0.75);
          }
          ctx.stroke();
        } else {
          ctx.fillStyle = EVENT_COLORS.flake;
          ctx.beginPath();
          const d = 0.9 * px;
          for (const id of a.mileposts) ctx.rect(m.xs[id] + S * 0.25 - d, m.ys[id] - S * 0.25 - d, d * 2, d * 2);
          ctx.fill();
        }
        ctx.strokeStyle = EVENT_COLORS.snowLine;
        ctx.lineWidth = Math.max(1.6 * px, S * 0.09);
        ctx.stroke(g.outline);
      } else if (a.kind === 'gale') {
        ctx.fillStyle = EVENT_COLORS.galeTint;
        ctx.fill(g.cells);
        const pat = hatch(ctx);
        if (pat) {
          pat.setTransform(new DOMMatrix().scale(px));
          ctx.fillStyle = pat;
          ctx.fill(g.cells);
        }
        ctx.strokeStyle = EVENT_COLORS.galeLine;
        ctx.lineWidth = Math.max(1.6 * px, S * 0.09);
        ctx.setLineDash([Math.max(4 * px, S * 0.3), Math.max(3 * px, S * 0.2)]);
        ctx.lineCap = 'butt';
        ctx.stroke(g.outline);
        ctx.setLineDash([]);
        ctx.lineCap = 'round';
      } else if (a.kind === 'derailment') {
        ctx.fillStyle = EVENT_COLORS.derailTint;
        ctx.fill(g.cells);
        ctx.strokeStyle = EVENT_COLORS.derail;
        ctx.lineWidth = Math.max(1.6 * px, S * 0.09);
        ctx.setLineDash([Math.max(2 * px, S * 0.14), Math.max(3 * px, S * 0.2)]);
        ctx.stroke(g.outline);
        ctx.setLineDash([]);
      }
    }
    if (a.kind === 'flood' && a.edges.length) {
      ctx.strokeStyle = EVENT_COLORS.floodGlow;
      ctx.lineWidth = Math.max(7 * px, S * 0.55);
      ctx.beginPath();
      for (const [p, q] of a.edges) if (v.vis(p) || v.vis(q)) crossingStroke(ctx, m, p, q, S * 0.4);
      ctx.stroke();
      ctx.strokeStyle = EVENT_COLORS.flood;
      ctx.lineWidth = Math.max(2.4 * px, S * 0.2);
      ctx.stroke();
      if (v.spacing >= 10) {
        const r = Math.min(4, Math.max(2, v.spacing * 0.09)) * px;
        ctx.beginPath();
        a.edges.forEach(([p, q], i) => {
          if (i % 2 || !(v.vis(p) || v.vis(q))) return;
          const mx = (m.xs[p] + m.xs[q]) / 2;
          const my = (m.ys[p] + m.ys[q]) / 2;
          drop(ctx, mx + S * 0.12, my - S * 0.12, r);
        });
        ctx.fillStyle = EVENT_COLORS.drop;
        ctx.strokeStyle = EVENT_COLORS.ink;
        ctx.lineWidth = Math.max(0.8 * px, r * 0.35);
        ctx.stroke();
        ctx.fill();
      }
    }
    if (a.washedOut.length) {
      ctx.strokeStyle = 'rgba(244,241,232,0.6)';
      ctx.lineWidth = Math.max(1.8 * px, S * 0.16);
      ctx.lineCap = 'butt';
      ctx.setLineDash([Math.max(2 * px, S * 0.14), Math.max(2 * px, S * 0.14)]);
      ctx.beginPath();
      for (const [p, q] of a.washedOut) {
        ctx.moveTo(m.xs[p], m.ys[p]);
        ctx.lineTo(m.xs[q], m.ys[q]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineCap = 'round';
    }
    if (a.ferries.length) {
      ctx.strokeStyle = EVENT_COLORS.badge;
      ctx.lineWidth = Math.max(2 * px, S * 0.16);
      ctx.setLineDash([Math.max(3 * px, S * 0.3), Math.max(3 * px, S * 0.3)]);
      ctx.lineCap = 'butt';
      ctx.beginPath();
      for (const f of a.ferries) {
        const ends = ferries.get(f);
        if (!ends) continue;
        ctx.moveTo(m.xs[ends[0]], m.ys[ends[0]]);
        ctx.lineTo(m.xs[ends[1]], m.ys[ends[1]]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineCap = 'round';
    }
  }
  ctx.restore();
}

function badge(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r + 1.5, 0, Math.PI * 2);
  ctx.fillStyle = EVENT_COLORS.ink;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = EVENT_COLORS.badge;
  ctx.fill();
  const k = r * 0.45;
  ctx.beginPath();
  ctx.moveTo(x - k, y - k);
  ctx.lineTo(x + k, y + k);
  ctx.moveTo(x + k, y - k);
  ctx.lineTo(x - k, y + k);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.6, r * 0.32);
  ctx.lineCap = 'round';
  ctx.stroke();
}

/**
 * Screen-space marks (constant size at every zoom), drawn above city markers
 * and below labels: strike badges, closed-ferry crosses, derailment rings.
 * `sx/sy` map a milepost to CSS px; `cityMarker` gives a city's centre milepost
 * and marker radius in CSS px.
 */
export function drawEventsOver(
  ctx: CanvasRenderingContext2D,
  m: MapModel,
  areas: readonly EventArea[],
  v: View,
  sx: (id: number) => number,
  sy: (id: number) => number,
  ferries: Map<string, [number, number]>,
): void {
  if (!areas.length) return;
  ctx.save();
  const r = Math.max(5, Math.min(9, v.spacing * 0.32));
  for (const a of areas) {
    for (const cid of a.cities) {
      const c = m.cityById.get(cid);
      if (!c || !v.vis(c.milepost)) continue;
      const mr = (c.kind === 'capital' ? S * 0.45 : S * 0.32) * v.scale;
      badge(ctx, sx(c.milepost) + Math.max(mr, 3) + r * 0.35, sy(c.milepost) - Math.max(mr, 3) - r * 0.35, r);
    }
    for (const f of a.ferries) {
      const ends = ferries.get(f);
      if (!ends) continue;
      badge(ctx, (sx(ends[0]) + sx(ends[1])) / 2, (sy(ends[0]) + sy(ends[1])) / 2, r);
    }
    if (a.kind === 'derailment') {
      const rr = Math.max(9, S * 1.75 * v.scale);
      for (const cap of a.capitals) {
        const c = m.cityById.get(cap);
        if (!c) continue;
        const x = sx(c.milepost);
        const y = sy(c.milepost);
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(16,22,20,0.8)';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = EVENT_COLORS.derail;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** Points that summarise an area for the pulse (cities, crossings, ferries, centres). */
function flashPoints(m: MapModel, a: EventArea, ferries: Map<string, [number, number]>): [number, number][] {
  const pts: [number, number][] = [];
  for (const cid of a.cities) {
    const c = m.cityById.get(cid);
    if (c) pts.push([m.xs[c.milepost], m.ys[c.milepost]]);
  }
  for (const f of a.ferries) {
    const e = ferries.get(f);
    if (e) pts.push([(m.xs[e[0]] + m.xs[e[1]]) / 2, (m.ys[e[0]] + m.ys[e[1]]) / 2]);
  }
  for (const cap of a.capitals) {
    const c = m.cityById.get(cap);
    if (c) pts.push([m.xs[c.milepost], m.ys[c.milepost]]);
  }
  return pts;
}

/**
 * Transient pulse over a just-shown area (world-space ctx). Returns true while
 * it still needs frames. Reduced motion: a static outline for the same time.
 */
export function drawFlash(ctx: CanvasRenderingContext2D, m: MapModel, f: EventFlash, v: View, now: number, ferries: Map<string, [number, number]>): boolean {
  const t = (now - f.start) / FLASH_MS;
  if (t >= 1 || t < 0) return false;
  const px = 1 / v.scale;
  const a = f.area;
  // two soft pulses that fade out; static when reduced motion is preferred
  const wave = f.reduced ? 1 : 0.5 + 0.5 * Math.cos(t * Math.PI * 4);
  const fade = f.reduced ? 1 : 1 - t * t;
  ctx.save();
  ctx.globalAlpha = Math.max(0, fade) * (0.45 + 0.55 * wave);
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const w = (3 + 3 * wave) * px;
  if (a.mileposts.length) {
    ctx.lineWidth = w;
    ctx.stroke(areaGeom(m, a.mileposts).outline);
  }
  if (a.edges.length) {
    // a white halo around the crossings, then the orange core again so the flood colour stays readable
    ctx.beginPath();
    for (const [p, q] of a.edges) crossingStroke(ctx, m, p, q, S * 0.45);
    ctx.lineWidth = Math.max(w + 6 * px, S * 0.8);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = EVENT_COLORS.flood;
    ctx.lineWidth = Math.max(2.4 * px, S * 0.2);
    ctx.stroke();
    ctx.globalAlpha = Math.max(0, fade) * (0.45 + 0.55 * wave);
    ctx.strokeStyle = '#ffffff';
  }
  const pts = flashPoints(m, a, ferries);
  if (pts.length) {
    const grow = f.reduced ? 0.6 : (t * 2) % 1;
    const rad = Math.max(S * 1.2, 10 * px) + Math.max(S * 1.5, 18 * px) * grow;
    ctx.lineWidth = 3 * px;
    ctx.beginPath();
    for (const [x, y] of pts) {
      ctx.moveTo(x + rad, y);
      ctx.arc(x, y, rad, 0, Math.PI * 2);
    }
    ctx.stroke();
  }
  ctx.restore();
  return true;
}
