/**
 * Single-canvas map view with pan / pinch-zoom / double-tap / wheel zoom and
 * inertia. Redraws only when something changed (dirty -> one rAF), plus while
 * a camera or train animation is running.
 */
import type { GameContent, MilepostId } from '../../engine/types.ts';
import { drawMap } from './draw.ts';
import type { Camera, MapScene } from './draw.ts';
import { mapModel, nearestMilepost, S } from './geometry.ts';
import type { MapModel } from './geometry.ts';

const HIT_PX = 24;
const TAP_SLOP = 9;
const DOUBLE_TAP_MS = 300;
const MAX_SPACING_PX = 64;

interface Pt {
  x: number;
  y: number;
}

export class MapCanvas {
  readonly el: HTMLDivElement;
  onTap: (milepost: MilepostId | null) => void = () => undefined;

  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private content: GameContent;
  private model: MapModel;
  private scene: MapScene | null = null;
  private cam: Camera = { scale: 1, tx: 0, ty: 0 };
  private cssW = 0;
  private cssH = 0;
  private dpr = 1;
  private minScale = 0.1;
  private maxScale = MAX_SPACING_PX / S;
  private fitted = false;
  private raf = 0;
  private anim: { from: Camera; to: Camera; t0: number; ms: number } | null = null;
  private inertia: { vx: number; vy: number; t: number } | null = null;
  private ro: ResizeObserver;
  private pointers = new Map<number, Pt>();
  private down: { x: number; y: number; t: number } | null = null;
  private dragged = false;
  private multi = false;
  private pinch: { dist: number; mid: Pt; cam: Camera } | null = null;
  private lastMove: { x: number; y: number; t: number; vx: number; vy: number } | null = null;
  private lastTap: { x: number; y: number; t: number } | null = null;

  constructor(content: GameContent) {
    this.content = content;
    this.model = mapModel(content);
    this.el = document.createElement('div');
    this.el.className = 'map-wrap';
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'map-canvas';
    this.canvas.setAttribute('aria-label', 'Game map. Tap a milepost to select it.');
    this.el.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d', { alpha: false })!;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.el);
    const c = this.canvas;
    c.addEventListener('pointerdown', this.onDown);
    c.addEventListener('pointermove', this.onMove);
    c.addEventListener('pointerup', this.onUp);
    c.addEventListener('pointercancel', this.onUp);
    c.addEventListener('wheel', this.onWheel, { passive: false });
  }

  destroy(): void {
    this.ro.disconnect();
    cancelAnimationFrame(this.raf);
    const c = this.canvas;
    c.removeEventListener('pointerdown', this.onDown);
    c.removeEventListener('pointermove', this.onMove);
    c.removeEventListener('pointerup', this.onUp);
    c.removeEventListener('pointercancel', this.onUp);
    c.removeEventListener('wheel', this.onWheel);
  }

  setScene(scene: MapScene): void {
    this.scene = scene;
    this.redraw();
  }

  /** Pan (and zoom in if far out) to centre a milepost. */
  focus(id: MilepostId): void {
    const m = this.model;
    const scale = Math.max(this.cam.scale, Math.min(this.maxScale, 22 / S));
    this.animateTo({ scale, tx: this.cssW / 2 - m.xs[id] * scale, ty: this.cssH / 2.4 - m.ys[id] * scale }, 320);
  }

  /** CSS-pixel position of a milepost relative to the canvas (for overlays and tests). */
  screenOf(id: MilepostId): { x: number; y: number } {
    return { x: this.model.xs[id] * this.cam.scale + this.cam.tx, y: this.model.ys[id] * this.cam.scale + this.cam.ty };
  }

  fit(): void {
    const pad = 12;
    const m = this.model;
    const s = Math.min((this.cssW - pad * 2) / m.width, (this.cssH - pad * 2) / m.height);
    this.minScale = Math.min(s * 0.9, this.maxScale);
    this.cam.scale = Math.max(this.minScale, s);
    this.cam.tx = (this.cssW - m.width * this.cam.scale) / 2;
    this.cam.ty = (this.cssH - m.height * this.cam.scale) / 2;
    this.redraw();
  }

  redraw(): void {
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  // ------------------------------------------------------------------ internals

  private animateTo(to: Camera, ms: number) {
    this.anim = { from: { ...this.cam }, to, t0: performance.now(), ms };
    this.inertia = null;
    this.redraw();
  }

  private clamp() {
    const cam = this.cam;
    cam.scale = Math.min(this.maxScale, Math.max(this.minScale, cam.scale));
    const cx = (this.cssW / 2 - cam.tx) / cam.scale;
    const cy = (this.cssH / 2 - cam.ty) / cam.scale;
    const ccx = Math.min(this.model.width, Math.max(0, cx));
    const ccy = Math.min(this.model.height, Math.max(0, cy));
    cam.tx += (cx - ccx) * cam.scale;
    cam.ty += (cy - ccy) * cam.scale;
  }

  private frame = (now: number) => {
    this.raf = 0;
    let again = false;
    const cam = this.cam;
    if (this.anim) {
      const a = this.anim;
      const t = Math.min(1, (now - a.t0) / a.ms);
      const e = 1 - Math.pow(1 - t, 3);
      const s = a.from.scale * Math.pow(a.to.scale / a.from.scale, e);
      const k = a.to.scale === a.from.scale ? e : (s - a.from.scale) / (a.to.scale - a.from.scale);
      cam.scale = s;
      cam.tx = a.from.tx + (a.to.tx - a.from.tx) * k;
      cam.ty = a.from.ty + (a.to.ty - a.from.ty) * k;
      if (t >= 1) {
        this.anim = null;
        this.clamp();
      } else again = true;
    } else if (this.inertia) {
      const i = this.inertia;
      const dt = Math.min(48, now - i.t);
      i.t = now;
      cam.tx += i.vx * dt;
      cam.ty += i.vy * dt;
      const decay = Math.pow(0.992, dt);
      i.vx *= decay;
      i.vy *= decay;
      this.clamp();
      if (Math.hypot(i.vx, i.vy) < 0.02) this.inertia = null;
      else again = true;
    }
    if (this.scene && this.cssW > 0 && this.cssH > 0) {
      if (drawMap(this.ctx, this.content, this.model, this.scene, cam, this.cssW, this.cssH, this.dpr, now)) again = true;
    }
    if (again) this.raf = requestAnimationFrame(this.frame);
  };

  private resize() {
    const r = this.el.getBoundingClientRect();
    const prevW = this.cssW;
    const prevH = this.cssH;
    this.cssW = r.width;
    this.cssH = r.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.canvas.width = Math.round(this.cssW * this.dpr);
    this.canvas.height = Math.round(this.cssH * this.dpr);
    this.canvas.style.width = `${this.cssW}px`;
    this.canvas.style.height = `${this.cssH}px`;
    if (this.cssW <= 0 || this.cssH <= 0) return;
    if (!this.fitted) {
      this.fitted = true;
      this.fit();
      return;
    }
    this.cam.tx += (this.cssW - prevW) / 2;
    this.cam.ty += (this.cssH - prevH) / 2;
    const s = Math.min((this.cssW - 24) / this.model.width, (this.cssH - 24) / this.model.height);
    this.minScale = Math.min(s * 0.9, this.maxScale);
    this.clamp();
    this.redraw();
  }

  private local(e: PointerEvent | WheelEvent): Pt {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private startPinch() {
    const [a, b] = [...this.pointers.values()];
    this.pinch = {
      dist: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)),
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      cam: { ...this.cam },
    };
  }

  private onDown = (e: PointerEvent) => {
    this.canvas.setPointerCapture(e.pointerId);
    const p = this.local(e);
    this.pointers.set(e.pointerId, p);
    this.anim = null;
    this.inertia = null;
    if (this.pointers.size === 1) {
      this.down = { ...p, t: performance.now() };
      this.dragged = false;
      this.multi = false;
      this.lastMove = { ...p, t: performance.now(), vx: 0, vy: 0 };
    } else if (this.pointers.size === 2) {
      this.multi = true;
      this.startPinch();
    }
  };

  private onMove = (e: PointerEvent) => {
    const prev = this.pointers.get(e.pointerId);
    if (!prev) return;
    const p = this.local(e);
    this.pointers.set(e.pointerId, p);
    const cam = this.cam;
    if (this.pointers.size === 1) {
      if (this.down && Math.hypot(p.x - this.down.x, p.y - this.down.y) > TAP_SLOP) this.dragged = true;
      if (!this.dragged) return;
      cam.tx += p.x - prev.x;
      cam.ty += p.y - prev.y;
      this.clamp();
      const now = performance.now();
      const lm = this.lastMove;
      if (lm) {
        const dt = Math.max(1, now - lm.t);
        const vx = (p.x - lm.x) / dt;
        const vy = (p.y - lm.y) / dt;
        this.lastMove = { ...p, t: now, vx: vx * 0.6 + lm.vx * 0.4, vy: vy * 0.6 + lm.vy * 0.4 };
      }
      this.redraw();
    } else if (this.pointers.size >= 2 && this.pinch) {
      const pinch = this.pinch;
      const [a, b] = [...this.pointers.values()];
      const dist = Math.max(10, Math.hypot(a.x - b.x, a.y - b.y));
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const scale = Math.min(this.maxScale, Math.max(this.minScale, pinch.cam.scale * (dist / pinch.dist)));
      const wx = (pinch.mid.x - pinch.cam.tx) / pinch.cam.scale;
      const wy = (pinch.mid.y - pinch.cam.ty) / pinch.cam.scale;
      cam.scale = scale;
      cam.tx = mid.x - wx * scale;
      cam.ty = mid.y - wy * scale;
      this.clamp();
      this.redraw();
    }
  };

  private onUp = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId) ?? this.local(e);
    this.pointers.delete(e.pointerId);
    if (this.pointers.size === 1) {
      // pinch -> pan with the remaining finger; never a tap
      this.pinch = null;
      const [rest] = [...this.pointers.values()];
      this.lastMove = { ...rest, t: performance.now(), vx: 0, vy: 0 };
      this.dragged = true;
      return;
    }
    if (this.pointers.size > 1) {
      this.startPinch();
      return;
    }
    this.pinch = null;
    if (e.type === 'pointercancel') return;
    const now = performance.now();
    const cam = this.cam;
    if (!this.dragged && !this.multi && this.down && now - this.down.t < 600) {
      const lt = this.lastTap;
      if (lt && now - lt.t < DOUBLE_TAP_MS && Math.hypot(p.x - lt.x, p.y - lt.y) < 30) {
        this.lastTap = null;
        const target = Math.min(this.maxScale, cam.scale * 2);
        const wx = (p.x - cam.tx) / cam.scale;
        const wy = (p.y - cam.ty) / cam.scale;
        this.animateTo({ scale: target, tx: p.x - wx * target, ty: p.y - wy * target }, 220);
        return;
      }
      this.lastTap = { ...p, t: now };
      const wx = (p.x - cam.tx) / cam.scale;
      const wy = (p.y - cam.ty) / cam.scale;
      this.onTap(nearestMilepost(this.model, wx, wy, HIT_PX / cam.scale));
    } else if (this.dragged && this.lastMove && now - this.lastMove.t < 80) {
      const v = Math.hypot(this.lastMove.vx, this.lastMove.vy);
      if (v > 0.15) {
        this.inertia = { vx: this.lastMove.vx, vy: this.lastMove.vy, t: now };
        this.redraw();
      }
    }
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const p = this.local(e);
    const cam = this.cam;
    const factor = Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 30 : 1));
    const scale = Math.min(this.maxScale, Math.max(this.minScale, cam.scale * factor));
    const wx = (p.x - cam.tx) / cam.scale;
    const wy = (p.y - cam.ty) / cam.scale;
    cam.scale = scale;
    cam.tx = p.x - wx * scale;
    cam.ty = p.y - wy * scale;
    this.clamp();
    this.redraw();
  };
}
