import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { GameContent, MapDef, MilepostId } from '../engine/types.ts';
import { contentPackList, contentPacks, defaultContentId, getContent } from './registry.ts';
import { meridia } from './index.ts';

describe('content registry', () => {
  it('keys every pack by its map id and lists each once', () => {
    for (const [id, c] of Object.entries(contentPacks)) assert.equal(c.map.id, id);
    assert.deepEqual(contentPackList.map((p) => p.id).sort(), Object.keys(contentPacks).sort());
    for (const p of contentPackList) assert.ok(p.name && p.description, p.id);
  });
  it('defaults to South America and still ships Meridia', () => {
    assert.equal(defaultContentId, 'south-america');
    assert.equal(getContent('meridia'), meridia);
    assert.equal(getContent('nope'), undefined);
    assert.equal(getContent('toString'), undefined);
  });
});

for (const [packId, pack] of Object.entries(contentPacks)) validatePack(packId, pack);

function validatePack(packId: string, pack: GameContent): void {
// Local lattice math (deliberately independent of src/engine).
const { map, goods, contracts, events, rules } = pack;
const col = (m: MilepostId) => m % map.cols;
const row = (m: MilepostId) => Math.floor(m / map.cols);
const inBounds = (m: MilepostId) => Number.isInteger(m) && m >= 0 && m < map.cols * map.rows;
const terrainAt = (m: MilepostId) => map.terrainGrid[row(m)][col(m)];
const isLand = (m: MilepostId) => inBounds(m) && terrainAt(m) !== ' ';
const between = (x: number, lo: number, hi: number, msg: string) =>
  assert.ok(x >= lo && x <= hi, `${msg}: ${x} not in [${lo}, ${hi}]`);

function neighbours(m: MilepostId, def: Pick<MapDef, 'cols' | 'rows'> = map): MilepostId[] {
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
const byNum = (a: number, b: number) => a - b;

describe(`${packId}: lattice helper`, () => {
  it('matches the odd-row-offset convention', () => {
    const tiny = { cols: 5, rows: 5 };
    const id = (c: number, r: number) => r * 5 + c;
    assert.deepEqual(neighbours(id(2, 2), tiny).sort(byNum),
      [id(1, 1), id(2, 1), id(1, 2), id(3, 2), id(1, 3), id(2, 3)].sort(byNum));
    assert.deepEqual(neighbours(id(2, 1), tiny).sort(byNum),
      [id(2, 0), id(3, 0), id(1, 1), id(3, 1), id(2, 2), id(3, 2)].sort(byNum));
  });
});

describe(`${packId}: map`, () => {
  it('has consistent grid dimensions and legal characters', () => {
    assert.equal(map.terrainGrid.length, map.rows);
    assert.equal(map.regionGrid.length, map.rows);
    const regionIds = new Set(map.regions.map((r) => r.id));
    for (let r = 0; r < map.rows; r++) {
      assert.equal(map.terrainGrid[r].length, map.cols, `terrain row ${r}`);
      assert.equal(map.regionGrid[r].length, map.cols, `region row ${r}`);
      for (let c = 0; c < map.cols; c++) {
        const t = map.terrainGrid[r][c], g = map.regionGrid[r][c];
        assert.ok(' .hPj'.includes(t), `terrain char '${t}' at (${c},${r})`);
        // land has a region, sea has none
        if (t === ' ') assert.equal(g, ' ', `sea region at (${c},${r})`);
        else assert.ok(regionIds.has(g), `region at (${c},${r})`);
      }
    }
  });

  it('has 8 capitals, about a dozen towns and ~20 villages', () => {
    assert.equal(capitals.length, 8);
    assert.ok(map.cities.filter((c) => c.kind === 'town').length >= 10);
    assert.ok(map.cities.filter((c) => c.kind === 'village').length >= 18);
  });

  it('has unique ids', () => {
    const unique = (xs: { id: string | number }[]) => new Set(xs.map((x) => x.id)).size === xs.length;
    assert.ok(unique(map.cities), 'cities');
    assert.ok(unique(map.regions), 'regions');
    assert.ok(unique(map.water), 'water');
    assert.ok(unique(map.ferries), 'ferries');
    assert.ok(unique(goods), 'goods');
    assert.ok(unique([...contracts, ...events]), 'cards');
  });

  it('places every city on a distinct land milepost', () => {
    const seen = new Set<number>();
    for (const c of map.cities) {
      assert.ok(isLand(c.milepost), `${c.id} on land`);
      assert.notEqual(terrainAt(c.milepost), 'P', `${c.id} not on peaks`);
      assert.ok(!seen.has(c.milepost), `${c.id} shares a milepost`);
      seen.add(c.milepost);
    }
  });

  it('has all-land, disjoint capital clusters with no other city inside', () => {
    const owner = new Map<number, string>();
    for (const cap of capitals) {
      const cluster = [cap.milepost, ...neighbours(cap.milepost)];
      assert.equal(cluster.length, 7, `${cap.id} cluster size`);
      for (const m of cluster) {
        assert.ok(isLand(m), `${cap.id} cluster ${m} on land`);
        assert.ok(!owner.has(m), `${cap.id} overlaps ${owner.get(m)}`);
        owner.set(m, cap.id);
      }
    }
    for (const c of map.cities) {
      if (c.kind !== 'capital') assert.ok(!owner.has(c.milepost), `${c.id} inside a capital`);
    }
  });

  it('has river/lake edges between adjacent land mileposts', () => {
    assert.ok(map.water.filter((w) => w.kind === 'river').length >= 3);
    for (const w of map.water) {
      assert.ok(w.edges.length > 0, w.id);
      const keys = new Set<string>();
      for (const [a, b] of w.edges) {
        assert.ok(isLand(a) && isLand(b), `${w.id} ${a}-${b} on land`);
        assert.ok(neighbours(a).includes(b), `${w.id} ${a}-${b} adjacent`);
        const k = a < b ? `${a}-${b}` : `${b}-${a}`;
        assert.ok(!keys.has(k), `${w.id} duplicate ${k}`);
        keys.add(k);
      }
    }
  });

  it('has ferries with land ports and sane costs', () => {
    assert.ok(map.ferries.length >= 3);
    for (const f of map.ferries) {
      for (const e of f.ends) assert.ok(isLand(e), `${f.id} port ${e}`);
      assert.notEqual(f.ends[0], f.ends[1]);
      between(f.cost, 6, 16, `${f.id} cost`);
    }
  });

  it('links every city (so every capital) by land or ferry', () => {
    const seen = new Set<number>([capitals[0].milepost]);
    const queue = [capitals[0].milepost];
    while (queue.length) {
      const m = queue.shift()!;
      const next = neighbours(m).filter((n) => isLand(n));
      for (const f of map.ferries) {
        if (f.ends[0] === m) next.push(f.ends[1]);
        if (f.ends[1] === m) next.push(f.ends[0]);
      }
      for (const n of next) if (!seen.has(n)) { seen.add(n); queue.push(n); }
    }
    for (const c of map.cities) assert.ok(seen.has(c.milepost), `${c.id} reachable`);
  });

  it('has islands reachable only by ferry', () => {
    // BFS over land only from the first capital: some cities must be unreachable.
    const seen = new Set<number>([capitals[0].milepost]);
    const queue = [capitals[0].milepost];
    while (queue.length) {
      const m = queue.shift()!;
      for (const n of neighbours(m)) if (isLand(n) && !seen.has(n)) { seen.add(n); queue.push(n); }
    }
    assert.ok(map.cities.some((c) => !seen.has(c.milepost)), 'some island city');
    for (const c of capitals) assert.ok(seen.has(c.milepost), `${c.id} on mainland`);
  });
});

describe(`${packId}: goods`, () => {
  it('every good has 1–4 suppliers and a supply of 3–4', () => {
    for (const g of goods) {
      const n = map.cities.filter((c) => c.supplies.includes(g.id)).length;
      between(n, 1, 4, `${g.id} suppliers`);
      between(g.supply, 3, 4, `${g.id} supply`);
      assert.ok(g.icon.length > 0, `${g.id} icon`);
    }
  });

  it('cities only supply known goods; capitals supply at most one', () => {
    for (const c of map.cities) {
      for (const s of c.supplies) assert.ok(goodIds.has(s), `${c.id}:${s}`);
      if (c.kind === 'capital') assert.ok(c.supplies.length <= 1, c.id);
    }
  });
});

describe(`${packId}: contracts`, () => {
  it('are numbered 1–999 with three valid demands each', () => {
    assert.ok(contracts.length >= 100);
    const supplies = new Map(map.cities.map((c) => [c.id, c.supplies]));
    for (const card of contracts) {
      assert.equal(card.kind, 'contract');
      between(card.id, 1, 999, 'contract id');
      assert.equal(card.demands.length, 3);
      for (const d of card.demands) {
        assert.ok(cityIds.has(d.cityId), d.cityId);
        assert.ok(goodIds.has(d.goodId), d.goodId);
        assert.ok(!supplies.get(d.cityId)!.includes(d.goodId), `card ${card.id} self-supply`);
        assert.ok(Number.isInteger(d.payout), `card ${card.id} integer payout`);
        between(d.payout, 5, 80, `card ${card.id} payout`);
      }
    }
  });

  it('spread demands across every region and every good', () => {
    const regionOf = (cityId: string) => {
      const m = map.cities.find((c) => c.id === cityId)!.milepost;
      return map.regionGrid[row(m)][col(m)];
    };
    const regions = new Set(contracts.flatMap((c) => c.demands.map((d) => regionOf(d.cityId))));
    for (const r of map.regions) assert.ok(regions.has(r.id), `region ${r.id} demanded`);
    const demanded = new Set(contracts.flatMap((c) => c.demands.map((d) => d.goodId)));
    for (const g of goods) assert.ok(demanded.has(g.id), `good ${g.id} demanded`);
  });
});

describe(`${packId}: events`, () => {
  it('have ids ≥ 1001 and reference real map features', () => {
    const regionIds = new Set(map.regions.map((r) => r.id));
    const waterIds = new Set(map.water.map((w) => w.id));
    const capitalIds = new Set(capitals.map((c) => c.id));
    for (const e of events) {
      assert.equal(e.kind, 'event');
      assert.ok(e.id >= 1001, `event id ${e.id}`);
      assert.ok(e.name.length > 0 && e.text.length > 0, `event ${e.id} text`);
      const fx = e.effect;
      switch (fx.type) {
        case 'strike':
          if (typeof fx.scope === 'object') assert.ok(regionIds.has(fx.scope.region), `${e.id} region`);
          break;
        case 'flood':
          assert.ok(waterIds.has(fx.waterId), fx.waterId);
          break;
        case 'blizzard':
          assert.ok(regionIds.has(fx.region), `${e.id} region`);
          break;
        case 'gale':
          assert.ok(regionIds.has(fx.region), `${e.id} region`);
          assert.ok(fx.distance > 0);
          break;
        case 'derailment':
          for (const id of fx.capitalIds) assert.ok(capitalIds.has(id), id);
          assert.ok(fx.radius > 0);
          break;
        case 'tax':
          break;
      }
    }
  });
});

describe(`${packId}: rules config`, () => {
  it('matches RULES.md trains and upgrade paths', () => {
    const t = rules.trains;
    assert.deepEqual([t.freight.speed, t.freight.capacity], [9, 2]);
    assert.deepEqual([t.fast.speed, t.fast.capacity], [12, 2]);
    assert.deepEqual([t.heavy.speed, t.heavy.capacity], [9, 3]);
    assert.deepEqual([t.express.speed, t.express.capacity], [12, 3]);
    assert.deepEqual([...t.freight.upgradesTo].sort(), ['fast', 'heavy']);
    assert.deepEqual(t.fast.upgradesTo, ['express']);
    assert.deepEqual(t.heavy.upgradesTo, ['express']);
    for (const [k, spec] of Object.entries(t)) assert.equal(spec.type, k);
  });

  it('has ascending tax bands starting at zero cash', () => {
    const bands = rules.taxBands ?? [];
    assert.ok(bands.length > 0);
    assert.equal(bands[0].minCash, 0);
    for (let i = 1; i < bands.length; i++) assert.ok(bands[i].minCash > bands[i - 1].minCash);
  });
});

describe(`${packId}: countries, features and atlas`, () => {
  const educational = packId === 'south-america';
  it('has a country for every land milepost and every city', { skip: !map.countryGrid && !educational }, () => {
    assert.ok(map.countries && map.countryGrid, 'countries + countryGrid');
    const byChar = new Map(map.countries.map((k) => [k.char, k.id]));
    assert.equal(byChar.size, map.countries.length, 'unique country chars');
    assert.equal(map.countryGrid.length, map.rows);
    for (let r = 0; r < map.rows; r++) {
      assert.equal(map.countryGrid[r].length, map.cols, `country row ${r}`);
      for (let c = 0; c < map.cols; c++) {
        const t: string = map.terrainGrid[r][c];
        const k: string = map.countryGrid[r][c];
        if (t === ' ') assert.equal(k, ' ', `sea country at (${c},${r})`);
        else assert.ok(byChar.has(k), `country at (${c},${r})`);
      }
    }
    for (const city of map.cities) {
      assert.ok(city.country, `${city.id} country`);
      assert.equal(byChar.get(map.countryGrid[row(city.milepost)][col(city.milepost)]), city.country, `${city.id} inside ${city.country}`);
    }
  });

  it('labels features on land', { skip: !map.features && !educational }, () => {
    assert.ok(map.features && map.features.length > 0);
    for (const f of map.features) assert.ok(isLand(f.labelAt), `${f.id} label on land`);
  });

  it('has an atlas entry for every country, city, good, water feature and real-world event', { skip: !pack.atlas && !educational }, () => {
    const atlas = pack.atlas ?? [];
    const ids = new Set(atlas.map((e) => e.id));
    assert.equal(ids.size, atlas.length, 'unique atlas ids');
    const need = [
      ...(map.countries ?? []).map((k) => `country:${k.id}`),
      ...map.cities.map((c) => `city:${c.id}`),
      ...goods.map((g) => `good:${g.id}`),
      ...map.water.map((w) => `water:${w.id}`),
      ...(map.features ?? []).map((f) => `feature:${f.id}`),
      ...events.flatMap((e) => (e.realWorld ? [e.realWorld] : [])),
    ];
    for (const id of need) assert.ok(ids.has(id), `atlas entry ${id}`);
    assert.ok(events.filter((e) => e.realWorld).length >= events.length - 2, 'most events are based on a real phenomenon');
    for (const e of atlas) {
      assert.ok(e.title.trim() && e.summary.trim(), `${e.id} title/summary`);
      assert.ok(e.id.startsWith(`${e.kind === 'river' || e.kind === 'lake' ? 'water' : e.kind}:`), `${e.id} prefix matches kind ${e.kind}`);
      between(e.details.length, 3, 5, `${e.id} details`);
      for (const d of e.details) assert.ok(d.trim().length > 0, `${e.id} empty detail`);
      for (const st of e.stats ?? []) assert.ok(st.label && st.value, `${e.id} stat`);
      for (const r of e.related ?? []) assert.ok(ids.has(r), `${e.id} related ${r}`);
    }
  });
});
}
