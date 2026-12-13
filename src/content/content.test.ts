import { describe, expect, it } from 'vitest';
import type { MapDef, MilepostId } from '../engine/types';
import { meridia } from './index';

// Local lattice math (deliberately independent of src/engine).
const { map, goods, contracts, events, rules } = meridia;
const col = (m: MilepostId) => m % map.cols;
const row = (m: MilepostId) => Math.floor(m / map.cols);
const inBounds = (m: MilepostId) => Number.isInteger(m) && m >= 0 && m < map.cols * map.rows;
const terrainAt = (m: MilepostId) => map.terrainGrid[row(m)][col(m)];
const isLand = (m: MilepostId) => inBounds(m) && terrainAt(m) !== ' ';

function neighbours(m: MilepostId, def: MapDef = map): MilepostId[] {
  const c = m % def.cols, r = Math.floor(m / def.cols);
  const cand: [number, number][] = [[c - 1, r], [c + 1, r]];
  const dcs = r % 2 === 0 ? [-1, 0] : [0, 1];
  for (const dr of [-1, 1]) for (const dc of dcs) cand.push([c + dc, r + dr]);
  return cand
    .filter(([x, y]) => x >= 0 && y >= 0 && x < def.cols && y < def.rows)
    .map(([x, y]) => y * def.cols + x);
}

const capitals = map.cities.filter((c) => c.kind === 'capital');
const cityIds = new Set(map.cities.map((c) => c.id));
const goodIds = new Set(goods.map((g) => g.id));

describe('lattice helper', () => {
  it('matches the odd-row-offset convention', () => {
    const tiny: MapDef = { ...map, cols: 5, rows: 5 };
    const id = (c: number, r: number) => r * 5 + c;
    expect(neighbours(id(2, 2), tiny).sort((a, b) => a - b)).toEqual(
      [id(1, 1), id(2, 1), id(1, 2), id(3, 2), id(1, 3), id(2, 3)].sort((a, b) => a - b));
    expect(neighbours(id(2, 1), tiny).sort((a, b) => a - b)).toEqual(
      [id(2, 0), id(3, 0), id(1, 1), id(3, 1), id(2, 2), id(3, 2)].sort((a, b) => a - b));
  });
});

describe('Meridia map', () => {
  it('has consistent grid dimensions and legal characters', () => {
    expect(map.terrainGrid).toHaveLength(map.rows);
    expect(map.regionGrid).toHaveLength(map.rows);
    const regionIds = new Set(map.regions.map((r) => r.id));
    for (let r = 0; r < map.rows; r++) {
      expect(map.terrainGrid[r]).toHaveLength(map.cols);
      expect(map.regionGrid[r]).toHaveLength(map.cols);
      for (let c = 0; c < map.cols; c++) {
        const t = map.terrainGrid[r][c], g = map.regionGrid[r][c];
        expect(' .hP').toContain(t);
        // land has a region, sea has none
        if (t === ' ') expect(g).toBe(' ');
        else expect(regionIds.has(g), `region at (${c},${r})`).toBe(true);
      }
    }
  });

  it('has 8 capitals, about a dozen towns and ~20 villages', () => {
    expect(capitals).toHaveLength(8);
    expect(map.cities.filter((c) => c.kind === 'town').length).toBeGreaterThanOrEqual(10);
    expect(map.cities.filter((c) => c.kind === 'village').length).toBeGreaterThanOrEqual(18);
  });

  it('has unique ids', () => {
    const all = (xs: { id: string }[]) => new Set(xs.map((x) => x.id)).size === xs.length;
    expect(all(map.cities)).toBe(true);
    expect(all(map.regions)).toBe(true);
    expect(all(map.water)).toBe(true);
    expect(all(map.ferries)).toBe(true);
    expect(all(goods)).toBe(true);
    const cardIds = [...contracts, ...events].map((c) => c.id);
    expect(new Set(cardIds).size).toBe(cardIds.length);
  });

  it('places every city on a distinct land milepost', () => {
    const seen = new Set<number>();
    for (const c of map.cities) {
      expect(isLand(c.milepost), c.id).toBe(true);
      expect(terrainAt(c.milepost), `${c.id} not on peaks`).not.toBe('P');
      expect(seen.has(c.milepost)).toBe(false);
      seen.add(c.milepost);
    }
  });

  it('has all-land, disjoint capital clusters with no other city inside', () => {
    const owner = new Map<number, string>();
    for (const cap of capitals) {
      const cluster = [cap.milepost, ...neighbours(cap.milepost)];
      expect(cluster).toHaveLength(7);
      for (const m of cluster) {
        expect(isLand(m), `${cap.id} cluster ${m}`).toBe(true);
        expect(owner.has(m), `${cap.id} overlaps ${owner.get(m)}`).toBe(false);
        owner.set(m, cap.id);
      }
    }
    for (const c of map.cities) {
      if (c.kind !== 'capital') expect(owner.has(c.milepost), `${c.id} inside a capital`).toBe(false);
    }
  });

  it('has river/lake edges between adjacent land mileposts', () => {
    expect(map.water.filter((w) => w.kind === 'river').length).toBeGreaterThanOrEqual(3);
    for (const w of map.water) {
      expect(w.edges.length, w.id).toBeGreaterThan(0);
      const keys = new Set<string>();
      for (const [a, b] of w.edges) {
        expect(isLand(a) && isLand(b), `${w.id} ${a}-${b} on land`).toBe(true);
        expect(neighbours(a), `${w.id} ${a}-${b} adjacent`).toContain(b);
        const k = a < b ? `${a}-${b}` : `${b}-${a}`;
        expect(keys.has(k), `${w.id} duplicate ${k}`).toBe(false);
        keys.add(k);
      }
    }
  });

  it('has ferries with land ports and sane costs', () => {
    expect(map.ferries.length).toBeGreaterThanOrEqual(3);
    for (const f of map.ferries) {
      for (const e of f.ends) expect(isLand(e), `${f.id} port ${e}`).toBe(true);
      expect(f.ends[0]).not.toBe(f.ends[1]);
      expect(f.cost).toBeGreaterThanOrEqual(6);
      expect(f.cost).toBeLessThanOrEqual(16);
    }
  });

  it('links every capital to every other by land or ferry', () => {
    const seen = new Set<number>([capitals[0].milepost]);
    const queue = [capitals[0].milepost];
    while (queue.length) {
      const m = queue.shift()!;
      const next = neighbours(m).filter(isLand);
      for (const f of map.ferries) {
        if (f.ends[0] === m) next.push(f.ends[1]);
        if (f.ends[1] === m) next.push(f.ends[0]);
      }
      for (const n of next) if (!seen.has(n)) { seen.add(n); queue.push(n); }
    }
    for (const c of map.cities) expect(seen.has(c.milepost), `${c.id} reachable`).toBe(true);
  });

  it('has islands reachable only by ferry', () => {
    // BFS over land only from the first capital: some cities must be unreachable.
    const seen = new Set<number>([capitals[0].milepost]);
    const queue = [capitals[0].milepost];
    while (queue.length) {
      const m = queue.shift()!;
      for (const n of neighbours(m)) if (isLand(n) && !seen.has(n)) { seen.add(n); queue.push(n); }
    }
    const islandCities = map.cities.filter((c) => !seen.has(c.milepost));
    expect(islandCities.length).toBeGreaterThan(0);
    for (const c of capitals) expect(seen.has(c.milepost), `${c.id} on mainland`).toBe(true);
  });
});

describe('goods', () => {
  it('every good has 1–4 suppliers and a supply of 3–4', () => {
    for (const g of goods) {
      const n = map.cities.filter((c) => c.supplies.includes(g.id)).length;
      expect(n, g.id).toBeGreaterThanOrEqual(1);
      expect(n, g.id).toBeLessThanOrEqual(4);
      expect(g.supply).toBeGreaterThanOrEqual(3);
      expect(g.supply).toBeLessThanOrEqual(4);
      expect(g.icon.length).toBeGreaterThan(0);
    }
  });

  it('cities only supply known goods; capitals supply at most one', () => {
    for (const c of map.cities) {
      for (const s of c.supplies) expect(goodIds.has(s), `${c.id}:${s}`).toBe(true);
      if (c.kind === 'capital') expect(c.supplies.length).toBeLessThanOrEqual(1);
    }
  });
});

describe('contracts', () => {
  it('are numbered 1–999 with three valid demands each', () => {
    expect(contracts.length).toBeGreaterThanOrEqual(100);
    const supplies = new Map(map.cities.map((c) => [c.id, c.supplies]));
    for (const card of contracts) {
      expect(card.kind).toBe('contract');
      expect(card.id).toBeGreaterThanOrEqual(1);
      expect(card.id).toBeLessThanOrEqual(999);
      expect(card.demands).toHaveLength(3);
      for (const d of card.demands) {
        expect(cityIds.has(d.cityId), d.cityId).toBe(true);
        expect(goodIds.has(d.goodId), d.goodId).toBe(true);
        expect(supplies.get(d.cityId), `card ${card.id} self-supply`).not.toContain(d.goodId);
        expect(Number.isInteger(d.payout)).toBe(true);
        expect(d.payout).toBeGreaterThanOrEqual(5);
        expect(d.payout).toBeLessThanOrEqual(80);
      }
    }
  });

  it('spread demands across every region and every good', () => {
    const regionOf = (cityId: string) => {
      const m = map.cities.find((c) => c.id === cityId)!.milepost;
      return map.regionGrid[row(m)][col(m)];
    };
    const regions = new Set(contracts.flatMap((c) => c.demands.map((d) => regionOf(d.cityId))));
    for (const r of map.regions) expect(regions.has(r.id), r.id).toBe(true);
    const demanded = new Set(contracts.flatMap((c) => c.demands.map((d) => d.goodId)));
    for (const g of goods) expect(demanded.has(g.id), g.id).toBe(true);
  });
});

describe('events', () => {
  it('have ids ≥ 1001 and reference real map features', () => {
    const regionIds = new Set(map.regions.map((r) => r.id));
    const waterIds = new Set(map.water.map((w) => w.id));
    const capitalIds = new Set(capitals.map((c) => c.id));
    for (const e of events) {
      expect(e.kind).toBe('event');
      expect(e.id).toBeGreaterThanOrEqual(1001);
      expect(e.name.length).toBeGreaterThan(0);
      expect(e.text.length).toBeGreaterThan(0);
      const fx = e.effect;
      switch (fx.type) {
        case 'strike':
          if (typeof fx.scope === 'object') expect(regionIds.has(fx.scope.region)).toBe(true);
          break;
        case 'flood':
          expect(waterIds.has(fx.waterId), fx.waterId).toBe(true);
          break;
        case 'blizzard':
          expect(regionIds.has(fx.region)).toBe(true);
          break;
        case 'gale':
          expect(regionIds.has(fx.region)).toBe(true);
          expect(fx.distance).toBeGreaterThan(0);
          break;
        case 'derailment':
          for (const id of fx.capitalIds) expect(capitalIds.has(id), id).toBe(true);
          expect(fx.radius).toBeGreaterThan(0);
          break;
        case 'tax':
          break;
      }
    }
  });
});

describe('rules config', () => {
  it('matches RULES.md trains and upgrade paths', () => {
    expect(rules.trains.freight).toMatchObject({ speed: 9, capacity: 2 });
    expect(rules.trains.fast).toMatchObject({ speed: 12, capacity: 2 });
    expect(rules.trains.heavy).toMatchObject({ speed: 9, capacity: 3 });
    expect(rules.trains.express).toMatchObject({ speed: 12, capacity: 3 });
    expect(rules.trains.freight.upgradesTo.sort()).toEqual(['fast', 'heavy']);
    expect(rules.trains.fast.upgradesTo).toEqual(['express']);
    expect(rules.trains.heavy.upgradesTo).toEqual(['express']);
    for (const [k, t] of Object.entries(rules.trains)) expect(t.type).toBe(k);
  });
});
