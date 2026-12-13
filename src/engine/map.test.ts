import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { id, tinyMap } from './__fixtures__/tiny.ts';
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
} from './map.ts';

describe('lattice geometry', () => {
  it('maps ids to rows/cols', () => {
    assert.equal(id(2, 3), 27);
    assert.deepEqual(rowCol(tinyMap, 27), { row: 2, col: 3 });
  });

  it('even-row neighbours', () => {
    assert.deepEqual(neighbourIds(tinyMap, id(4, 4)).sort((a, b) => a - b), 
      [id(3, 3), id(3, 4), id(4, 3), id(4, 5), id(5, 3), id(5, 4)].sort((a, b) => a - b),
    );
  });

  it('odd-row neighbours', () => {
    assert.deepEqual(neighbourIds(tinyMap, id(3, 4)).sort((a, b) => a - b), 
      [id(2, 4), id(2, 5), id(3, 3), id(3, 5), id(4, 4), id(4, 5)].sort((a, b) => a - b),
    );
  });

  it('neighbours are symmetric and exactly 1 unit apart', () => {
    for (let m = 0; m < tinyMap.rows * tinyMap.cols; m++) {
      for (const n of neighbourIds(tinyMap, m)) {
        assert.ok((neighbourIds(tinyMap, n)).includes(m));
        const a = milepostXY(tinyMap, m);
        const b = milepostXY(tinyMap, n);
        assert.ok(Math.abs((Math.hypot(a.x - b.x, a.y - b.y)) - 1) < 1e-9);
        assert.equal(latticeDistance(tinyMap, m, n), 1);
      }
    }
  });

  it('clips neighbours at the map border', () => {
    assert.equal(neighbourIds(tinyMap, id(0, 0)).length, 2); // (0,1) and (1,0)
    assert.equal(neighbourIds(tinyMap, id(1, 11)).length, 3);
  });

  it('edge keys are canonical', () => {
    assert.equal(edgeKey(30, 5), '5-30');
    assert.equal(edgeKey(5, 30), '5-30');
    assert.deepEqual(parseEdgeKey('5-30'), [5, 30]);
  });

  it('lattice distance', () => {
    assert.equal(latticeDistance(tinyMap, id(2, 2), id(2, 5)), 3);
    assert.equal(latticeDistance(tinyMap, id(2, 2), id(4, 2)), 2);
    assert.equal(latticeDistance(tinyMap, id(0, 0), id(0, 0)), 0);
  });
});

describe('terrain and cities', () => {
  it('reads the terrain grid', () => {
    assert.equal(terrainAt(tinyMap, id(0, 0)), 'none');
    assert.equal(terrainAt(tinyMap, id(0, 2)), 'plain');
    assert.equal(terrainAt(tinyMap, id(1, 6)), 'hills');
    assert.equal(terrainAt(tinyMap, id(2, 7)), 'peaks');
  });

  it('overrides city mileposts', () => {
    assert.equal(terrainAt(tinyMap, id(5, 5)), 'town');
    assert.equal(terrainAt(tinyMap, id(7, 6)), 'village');
    assert.equal(cityAt(tinyMap, id(5, 5))?.id, 'tor');
    assert.equal(cityAt(tinyMap, id(4, 4)), null);
  });

  it('builds 7-milepost capital clusters', () => {
    const cluster = getMapIndex(tinyMap).cityMileposts.get('alba')!;
    assert.equal(cluster.length, 7);
    for (const m of cluster) {
      assert.equal(terrainAt(tinyMap, m), 'capital');
      assert.equal(capitalAt(tinyMap, m), 'alba');
      assert.equal(cityAt(tinyMap, m)?.id, 'alba');
    }
    assert.equal(isClusterEdge(tinyMap, id(2, 2), id(2, 3)), true);
    assert.equal(isClusterEdge(tinyMap, id(2, 1), id(1, 1)), true);
    assert.equal(isClusterEdge(tinyMap, id(2, 3), id(2, 4)), false);
  });

  it('regions', () => {
    assert.equal(regionAt(tinyMap, id(2, 2)), 'N');
    assert.equal(regionAt(tinyMap, id(7, 6)), 'S');
    assert.equal(regionAt(tinyMap, id(0, 0)), null);
  });

  it('coastal set', () => {
    assert.equal(isCoastal(tinyMap, id(1, 1)), true); // next to sea at (1,0)
    assert.equal(isCoastal(tinyMap, id(4, 0)), true); // map edge
    assert.equal(isCoastal(tinyMap, id(5, 5)), false);
    assert.equal(isCoastal(tinyMap, id(0, 0)), false); // sea itself
    const idx = getMapIndex(tinyMap);
    assert.ok((idx.coastDist[id(5, 5)]) > 1);
    assert.equal(idx.coastDist[id(5, 1)], 1);
  });

  it('water crossings', () => {
    assert.deepEqual(waterOnEdge(tinyMap, id(0, 4), id(0, 5)).map((w) => w.id), ['ash']);
    assert.deepEqual(waterOnEdge(tinyMap, id(2, 5), id(2, 4)).map((w) => w.id), ['ash']);
    assert.deepEqual(waterOnEdge(tinyMap, id(2, 3), id(2, 4)), []);
    assert.deepEqual(waterOnEdge(tinyMap, id(8, 8), id(8, 7)).map((w) => w.id), ['mere']);
  });

  it('ferries', () => {
    assert.equal(ferryBetween(tinyMap, id(8, 1), id(6, 1))?.id, 'sound');
    assert.equal(ferryBetween(tinyMap, id(6, 1), id(6, 2)), null);
    assert.equal(areAdjacent(tinyMap, id(6, 1), id(8, 1)), false);
  });

  it('caches the index per MapDef', () => {
    assert.equal(getMapIndex(tinyMap), getMapIndex(tinyMap));
  });
});
