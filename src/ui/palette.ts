/**
 * Player palette: based on the Okabe–Ito colour-blind-safe set, lightened to
 * read well on the dark slate map. Each colour also carries a secondary cue
 * (track dash pattern + train marker shape) so players are distinguishable
 * without relying on hue.
 */
export type MarkerShape = 'circle' | 'square' | 'diamond' | 'triangle' | 'hexagon' | 'star' | 'pentagon' | 'cross';

export interface PaletteEntry {
  color: string;
  name: string;
  /** Inner stripe dash pattern drawn over the track (world units); [] = solid stripe. */
  dash: number[];
  shape: MarkerShape;
}

export const PALETTE: PaletteEntry[] = [
  { color: '#F2A93B', name: 'Orange', dash: [], shape: 'circle' },
  { color: '#62B8EE', name: 'Sky', dash: [4, 3], shape: 'square' },
  { color: '#2FBF91', name: 'Green', dash: [1.2, 2.4], shape: 'diamond' },
  { color: '#F3E85A', name: 'Yellow', dash: [6, 2, 1.2, 2], shape: 'triangle' },
  { color: '#EE6F3A', name: 'Vermilion', dash: [2.5, 2.5], shape: 'hexagon' },
  { color: '#D88CB8', name: 'Pink', dash: [8, 3], shape: 'star' },
  { color: '#F4F1E8', name: 'Chalk', dash: [1.2, 1.2, 4, 1.2], shape: 'pentagon' },
  { color: '#8FA2FF', name: 'Periwinkle', dash: [3, 1.5, 3, 4], shape: 'cross' },
];

export function paletteFor(color: string, seat = 0): PaletteEntry {
  const hit = PALETTE.find((p) => p.color.toLowerCase() === color.toLowerCase());
  return hit ?? { ...PALETTE[seat % PALETTE.length], color };
}

export const SHAPE_GLYPH: Record<MarkerShape, string> = {
  circle: '●',
  square: '■',
  diamond: '◆',
  triangle: '▲',
  hexagon: '⬢',
  star: '★',
  pentagon: '⬟',
  cross: '✚',
};

/** Trace a marker shape path centred at (x,y) with radius r. */
export function traceShape(ctx: CanvasRenderingContext2D, shape: MarkerShape, x: number, y: number, r: number) {
  const poly = (n: number, rot: number, rr = r) => {
    for (let i = 0; i < n; i++) {
      const a = rot + (i * Math.PI * 2) / n;
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };
  switch (shape) {
    case 'circle':
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
      break;
    case 'square':
      ctx.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
      break;
    case 'diamond':
      poly(4, 0, r * 1.15);
      break;
    case 'triangle':
      poly(3, -Math.PI / 2, r * 1.2);
      break;
    case 'hexagon':
      poly(6, 0, r * 1.05);
      break;
    case 'pentagon':
      poly(5, -Math.PI / 2, r * 1.1);
      break;
    case 'star': {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.5 : r * 1.25;
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'cross': {
      const t = r * 0.42;
      const R = r * 1.05;
      ctx.moveTo(x - t, y - R);
      ctx.lineTo(x + t, y - R);
      ctx.lineTo(x + t, y - t);
      ctx.lineTo(x + R, y - t);
      ctx.lineTo(x + R, y + t);
      ctx.lineTo(x + t, y + t);
      ctx.lineTo(x + t, y + R);
      ctx.lineTo(x - t, y + R);
      ctx.lineTo(x - t, y + t);
      ctx.lineTo(x - R, y + t);
      ctx.lineTo(x - R, y - t);
      ctx.lineTo(x - t, y - t);
      ctx.closePath();
      break;
    }
  }
}
