import { describe, expect, it } from 'vitest';
import { id, tinyMap } from './__fixtures__/tiny';
import {
  areAdjacent,
  capitalAt,
  cityAt,
  edgeKey,
  ferryBetween,
  getMapIndex,
  isClusterEdge,
  isCoastal,
  latticeDistance,
  milepostXY,
  neighbourIds,
  parseEdgeKey,
  regionAt,
  rowCol,
  terrainAt,
  waterOnEdge,
} from './map';

describe('lattice geometry', () => {
  it('maps ids to rows/cols', () => {
    expect(id(2, 3)).toBe(27);
    expect(rowCol(tinyMap, 27)).toEqual({ row: 2, col: 3 });
  });

  it('even-row neighbours', () => {
    expect(neighbourIds(tinyMap, id(4, 4)).sort((a, b) => a - b)).toEqual(
      [id(3, 3), id(3, 4), id(4, 3), id(4, 5), id(5, 3), id(5, 4)].sort((a, b) => a - b),
    );
  });

  it('odd-row neighbours', () => {
    expect(neighbourIds(tinyMap, id(3, 4)).sort((a, b) => a - b)).toEqual(
      [id(2, 4), id(2, 5), id(3, 3), id(3, 5), id(4, 4), id(4, 5)].sort((a, b) => a - b),
    );
  });

  it('neighbours are symmetric and exactly 1 unit apart', () => {
    for (let m = 0; m < tinyMap.rows * tinyMap.cols; m++) {
      for (const n of neighbourIds(tinyMap, m)) {
        expect(neighbourIds(tinyMap, n)).toContain(m);
        const a = milepostXY(tinyMap, m);
        const b = milepostXY(tinyMap, n);
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(1, 9);
        expect(latticeDistance(tinyMap, m, n)).toBe(1);
      }
    }
  });

  it('clips neighbours at the map border', () => {
    expect(neighbourIds(tinyMap, id(0, 0)).length).toBe(2); // (0,1) and (1,0)
    expect(neighbourIds(tinyMap, id(1, 11)).length).toBe(3);
  });

  it('edge keys are canonical', () => {
    expect(edgeKey(30, 5)).toBe('5-30');
    expect(edgeKey(5, 30)).toBe('5-30');
    expect(parseEdgeKey('5-30')).toEqual([5, 30]);
  });

  it('lattice distance', () => {
    expect(latticeDistance(tinyMap, id(2, 2), id(2, 5))).toBe(3);
    expect(latticeDistance(tinyMap, id(2, 2), id(4, 2))).toBe(2);
    expect(latticeDistance(tinyMap, id(0, 0), id(0, 0))).toBe(0);
  });
});

describe('terrain and cities', () => {
  it('reads the terrain grid', () => {
    expect(terrainAt(tinyMap, id(0, 0))).toBe('none');
    expect(terrainAt(tinyMap, id(0, 2))).toBe('plain');
    expect(terrainAt(tinyMap, id(1, 6))).toBe('hills');
    expect(terrainAt(tinyMap, id(2, 7))).toBe('peaks');
  });

  it('overrides city mileposts', () => {
    expect(terrainAt(tinyMap, id(5, 5))).toBe('town');
    expect(terrainAt(tinyMap, id(7, 6))).toBe('village');
    expect(cityAt(tinyMap, id(5, 5))?.id).toBe('tor');
    expect(cityAt(tinyMap, id(4, 4))).toBeNull();
  });

  it('builds 7-milepost capital clusters', () => {
    const cluster = getMapIndex(tinyMap).cityMileposts.get('alba')!;
    expect(cluster.length).toBe(7);
    for (const m of cluster) {
      expect(terrainAt(tinyMap, m)).toBe('capital');
      expect(capitalAt(tinyMap, m)).toBe('alba');
      expect(cityAt(tinyMap, m)?.id).toBe('alba');
    }
    expect(isClusterEdge(tinyMap, id(2, 2), id(2, 3))).toBe(true);
    expect(isClusterEdge(tinyMap, id(2, 1), id(1, 1))).toBe(true);
    expect(isClusterEdge(tinyMap, id(2, 3), id(2, 4))).toBe(false);
  });

  it('regions', () => {
    expect(regionAt(tinyMap, id(2, 2))).toBe('N');
    expect(regionAt(tinyMap, id(7, 6))).toBe('S');
    expect(regionAt(tinyMap, id(0, 0))).toBeNull();
  });

  it('coastal set', () => {
    expect(isCoastal(tinyMap, id(1, 1))).toBe(true); // next to sea at (1,0)
    expect(isCoastal(tinyMap, id(4, 0))).toBe(true); // map edge
    expect(isCoastal(tinyMap, id(5, 5))).toBe(false);
    expect(isCoastal(tinyMap, id(0, 0))).toBe(false); // sea itself
    const idx = getMapIndex(tinyMap);
    expect(idx.coastDist[id(5, 5)]).toBeGreaterThan(1);
    expect(idx.coastDist[id(5, 1)]).toBe(1);
  });

  it('water crossings', () => {
    expect(waterOnEdge(tinyMap, id(0, 4), id(0, 5)).map((w) => w.id)).toEqual(['ash']);
    expect(waterOnEdge(tinyMap, id(2, 5), id(2, 4)).map((w) => w.id)).toEqual(['ash']);
    expect(waterOnEdge(tinyMap, id(2, 3), id(2, 4))).toEqual([]);
    expect(waterOnEdge(tinyMap, id(8, 8), id(8, 7)).map((w) => w.id)).toEqual(['mere']);
  });

  it('ferries', () => {
    expect(ferryBetween(tinyMap, id(8, 1), id(6, 1))?.id).toBe('sound');
    expect(ferryBetween(tinyMap, id(6, 1), id(6, 2))).toBeNull();
    expect(areAdjacent(tinyMap, id(6, 1), id(8, 1))).toBe(false);
  });

  it('caches the index per MapDef', () => {
    expect(getMapIndex(tinyMap)).toBe(getMapIndex(tinyMap));
  });
});
