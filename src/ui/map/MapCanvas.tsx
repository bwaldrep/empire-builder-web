import { useEffect, useLayoutEffect, useRef } from 'react';
import type { GameContent, MilepostId } from '../../engine/types';
import { type Camera, drawMap, type MapScene } from './draw';
import { mapModel, nearestMilepost, S } from './geometry';

export interface MapFocus {
  milepost: MilepostId;
  /** Change to re-trigger a focus on the same milepost. */
  nonce: number;
}

interface Props {
  content: GameContent;
  scene: MapScene;
  onTap: (milepost: MilepostId | null) => void;
  focus?: MapFocus | null;
}

const HIT_PX = 24;
const TAP_SLOP = 9;
const DOUBLE_TAP_MS = 300;
const MAX_SPACING_PX = 64;

interface Pt {
  x: number;
  y: number;
}

/**
 * Single-canvas map with pan / pinch-zoom / double-tap / wheel zoom.
 * Redraws only when something changed (dirty → one rAF).
 */
export function MapCanvas({ content, scene, onTap, focus }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef(scene);
  const onTapRef = useRef(onTap);
  const api = useRef<{ redraw: () => void; focus: (id: MilepostId) => void } | null>(null);

  useLayoutEffect(() => {
    onTapRef.current = onTap;
  }, [onTap]);

  useLayoutEffect(() => {
    sceneRef.current = scene;
    api.current?.redraw();
  }, [scene]);

  useEffect(() => {
    if (focus) api.current?.focus(focus.milepost);
  }, [focus]);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const model = mapModel(content);
    const cam: Camera = { scale: 1, tx: 0, ty: 0 };
    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let minScale = 0.1;
    const maxScale = MAX_SPACING_PX / S;
    let fitted = false;
    let raf = 0;
    let anim: { from: Camera; to: Camera; t0: number; ms: number } | null = null;
    let inertia: { vx: number; vy: number; t: number } | null = null;

    const clamp = () => {
      cam.scale = Math.min(maxScale, Math.max(minScale, cam.scale));
      // keep the viewport centre over the map
      const cx = (cssW / 2 - cam.tx) / cam.scale;
      const cy = (cssH / 2 - cam.ty) / cam.scale;
      const ccx = Math.min(model.width, Math.max(0, cx));
      const ccy = Math.min(model.height, Math.max(0, cy));
      cam.tx += (cx - ccx) * cam.scale;
      cam.ty += (cy - ccy) * cam.scale;
    };

    const frame = (now: number) => {
      raf = 0;
      let again = false;
      if (anim) {
        const t = Math.min(1, (now - anim.t0) / anim.ms);
        const e = 1 - Math.pow(1 - t, 3);
        // interpolate in log-scale for smooth zoom about the target
        const s = anim.from.scale * Math.pow(anim.to.scale / anim.from.scale, e);
        const k = anim.to.scale === anim.from.scale ? e : (s - anim.from.scale) / (anim.to.scale - anim.from.scale);
        cam.scale = s;
        cam.tx = anim.from.tx + (anim.to.tx - anim.from.tx) * k;
        cam.ty = anim.from.ty + (anim.to.ty - anim.from.ty) * k;
        if (t >= 1) anim = null;
        else again = true;
      } else if (inertia) {
        const dt = Math.min(48, now - inertia.t);
        inertia.t = now;
        cam.tx += inertia.vx * dt;
        cam.ty += inertia.vy * dt;
        const decay = Math.pow(0.992, dt);
        inertia.vx *= decay;
        inertia.vy *= decay;
        clamp();
        if (Math.hypot(inertia.vx, inertia.vy) < 0.02) inertia = null;
        else again = true;
      }
      if (cssW > 0 && cssH > 0) {
        if (drawMap(ctx, content, model, sceneRef.current, cam, cssW, cssH, dpr, now)) again = true;
      }
      if (again) raf = requestAnimationFrame(frame);
    };
    const redraw = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const fit = () => {
      const pad = 12;
      const s = Math.min((cssW - pad * 2) / model.width, (cssH - pad * 2) / model.height);
      minScale = Math.min(s * 0.9, maxScale);
      cam.scale = Math.max(minScale, s);
      cam.tx = (cssW - model.width * cam.scale) / 2;
      cam.ty = (cssH - model.height * cam.scale) / 2;
    };

    const zoomAt = (target: number, sx: number, sy: number, ms = 220) => {
      const to: Camera = { scale: Math.min(maxScale, Math.max(minScale, target)), tx: 0, ty: 0 };
      const wx = (sx - cam.tx) / cam.scale;
      const wy = (sy - cam.ty) / cam.scale;
      to.tx = sx - wx * to.scale;
      to.ty = sy - wy * to.scale;
      anim = { from: { ...cam }, to, t0: performance.now(), ms };
      inertia = null;
      redraw();
    };

    const focusOn = (id: MilepostId) => {
      const scale = Math.max(cam.scale, Math.min(maxScale, 22 / S));
      const to: Camera = {
        scale,
        tx: cssW / 2 - model.xs[id] * scale,
        ty: cssH / 2.4 - model.ys[id] * scale,
      };
      anim = { from: { ...cam }, to, t0: performance.now(), ms: 320 };
      inertia = null;
      redraw();
    };

    api.current = { redraw, focus: focusOn };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const prevW = cssW;
      const prevH = cssH;
      cssW = r.width;
      cssH = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      if (!fitted && cssW > 0 && cssH > 0) {
        fit();
        fitted = true;
      } else if (fitted) {
        // keep the same world centre
        cam.tx += (cssW - prevW) / 2;
        cam.ty += (cssH - prevH) / 2;
        const s = Math.min((cssW - 24) / model.width, (cssH - 24) / model.height);
        minScale = Math.min(s * 0.9, maxScale);
        clamp();
      }
      redraw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // --------------------------------------------------------------- gestures
    const pointers = new Map<number, Pt>();
    let down: { x: number; y: number; t: number } | null = null;
    let dragged = false;
    let multi = false;
    let pinch: { dist: number; mid: Pt; cam: Camera } | null = null;
    let lastMove: { x: number; y: number; t: number; vx: number; vy: number } | null = null;
    let lastTap: { x: number; y: number; t: number } | null = null;

    const local = (e: PointerEvent | WheelEvent): Pt => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const startPinch = () => {
      const [a, b] = [...pointers.values()];
      pinch = {
        dist: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)),
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        cam: { ...cam },
      };
    };

    const onDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      const p = local(e);
      pointers.set(e.pointerId, p);
      anim = null;
      inertia = null;
      if (pointers.size === 1) {
        down = { ...p, t: performance.now() };
        dragged = false;
        multi = false;
        lastMove = { ...p, t: performance.now(), vx: 0, vy: 0 };
      } else if (pointers.size === 2) {
        multi = true;
        startPinch();
      }
    };

    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const p = local(e);
      pointers.set(e.pointerId, p);
      if (pointers.size === 1) {
        if (down && Math.hypot(p.x - down.x, p.y - down.y) > TAP_SLOP) dragged = true;
        if (!dragged) return;
        cam.tx += p.x - prev.x;
        cam.ty += p.y - prev.y;
        clamp();
        const now = performance.now();
        if (lastMove) {
          const dt = Math.max(1, now - lastMove.t);
          const vx = (p.x - lastMove.x) / dt;
          const vy = (p.y - lastMove.y) / dt;
          lastMove = { ...p, t: now, vx: vx * 0.6 + lastMove.vx * 0.4, vy: vy * 0.6 + lastMove.vy * 0.4 };
        }
        redraw();
      } else if (pointers.size >= 2 && pinch) {
        const [a, b] = [...pointers.values()];
        const dist = Math.max(10, Math.hypot(a.x - b.x, a.y - b.y));
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const scale = Math.min(maxScale, Math.max(minScale, pinch.cam.scale * (dist / pinch.dist)));
        const wx = (pinch.mid.x - pinch.cam.tx) / pinch.cam.scale;
        const wy = (pinch.mid.y - pinch.cam.ty) / pinch.cam.scale;
        cam.scale = scale;
        cam.tx = mid.x - wx * scale;
        cam.ty = mid.y - wy * scale;
        clamp();
        redraw();
      }
    };

    const onUp = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId) ?? local(e);
      pointers.delete(e.pointerId);
      if (pointers.size === 1) {
        // pinch -> pan: restart from the remaining finger, no tap
        pinch = null;
        const [rest] = [...pointers.values()];
        lastMove = { ...rest, t: performance.now(), vx: 0, vy: 0 };
        dragged = true;
        return;
      }
      if (pointers.size > 0) {
        startPinch();
        return;
      }
      pinch = null;
      if (e.type === 'pointercancel') return;
      const now = performance.now();
      if (!dragged && !multi && down && now - down.t < 600) {
        if (lastTap && now - lastTap.t < DOUBLE_TAP_MS && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) {
          lastTap = null;
          zoomAt(cam.scale * 2, p.x, p.y);
          return;
        }
        lastTap = { ...p, t: now };
        const wx = (p.x - cam.tx) / cam.scale;
        const wy = (p.y - cam.ty) / cam.scale;
        onTapRef.current(nearestMilepost(model, wx, wy, HIT_PX / cam.scale));
      } else if (dragged && lastMove && now - lastMove.t < 80) {
        const v = Math.hypot(lastMove.vx, lastMove.vy);
        if (v > 0.15) {
          inertia = { vx: lastMove.vx, vy: lastMove.vy, t: now };
          redraw();
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = local(e);
      const factor = Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 30 : 1));
      const scale = Math.min(maxScale, Math.max(minScale, cam.scale * factor));
      const wx = (p.x - cam.tx) / cam.scale;
      const wy = (p.y - cam.ty) / cam.scale;
      cam.scale = scale;
      cam.tx = p.x - wx * scale;
      cam.ty = p.y - wy * scale;
      clamp();
      redraw();
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
      api.current = null;
    };
  }, [content]);

  return (
    <div ref={wrapRef} className="map-wrap">
      <canvas ref={canvasRef} className="map-canvas" aria-label="Game map. Tap a milepost to select it." />
    </div>
  );
}
