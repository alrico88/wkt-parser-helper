import { test, expect, expectTypeOf } from 'vitest';
import type { Feature, FeatureCollection, Geometry, GeometryCollection, Polygon } from 'geojson';
import {
  featureCollectionToWkt,
  featureCollectionToWktList,
  featureToWkt,
  geojsonToWkt,
  wkt3dTo2d,
  geojson3dTo2d,
  EMPTY_GEOMETRY_COLLECTION_WKT,
  wktToGeojson,
} from '../src/index.ts';

const testFeature: Feature = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [-3.706512451171875, 40.420074462890625],
        [-3.70513916015625, 40.420074462890625],
        [-3.70513916015625, 40.42144775390625],
        [-3.706512451171875, 40.42144775390625],
        [-3.706512451171875, 40.420074462890625],
      ],
    ],
  },
};

const testPolygonWithZ: Polygon = {
  type: 'Polygon',
  coordinates: [
    [
      [-3.706512451171875, 40.420074462890625, 0],
      [-3.70513916015625, 40.420074462890625, 0],
      [-3.70513916015625, 40.42144775390625, 0],
      [-3.706512451171875, 40.42144775390625, 0],
      [-3.706512451171875, 40.420074462890625, 0],
    ],
  ],
};

const testFeatureWithZ: Feature = {
  type: 'Feature',
  geometry: testPolygonWithZ,
  properties: {},
};
const testFeatureCollectionWithZ: FeatureCollection = {
  type: 'FeatureCollection',
  features: [testFeatureWithZ],
};
const testGeometryCollectionWithZ: GeometryCollection = {
  type: 'GeometryCollection',
  geometries: [testPolygonWithZ],
};

const testFeatureWithProperties = Object.assign(testFeature, {
  properties: {
    test: 'Test',
  },
});

const testFeatureAsWkt =
  'POLYGON ((-3.706512451171875 40.420074462890625,-3.70513916015625 40.420074462890625,-3.70513916015625 40.42144775390625,-3.706512451171875 40.42144775390625,-3.706512451171875 40.420074462890625))';

const testFeatureCollection: FeatureCollection = {
  type: 'FeatureCollection',
  features: [testFeature, testFeature],
};

const testFeatureCollectionAsWkt =
  'GEOMETRYCOLLECTION(POLYGON ((-3.706512451171875 40.420074462890625,-3.70513916015625 40.420074462890625,-3.70513916015625 40.42144775390625,-3.706512451171875 40.42144775390625,-3.706512451171875 40.420074462890625)),POLYGON ((-3.706512451171875 40.420074462890625,-3.70513916015625 40.420074462890625,-3.70513916015625 40.42144775390625,-3.706512451171875 40.42144775390625,-3.706512451171875 40.420074462890625)))';

// TESTS

test('Same GeoJSON should always return same WKT', () => {
  expect(geojsonToWkt(testFeature)).toBe(testFeatureAsWkt);
});

test('Same WKT should always return same Geometry', () => {
  expect(wktToGeojson(testFeatureAsWkt)).toStrictEqual(testFeature.geometry);
});

test('Same WKT should always return same Feature, with desired properties embedded', () => {
  expect(
    wktToGeojson(testFeatureAsWkt, true, {
      test: 'Test',
    })
  ).toStrictEqual(testFeatureWithProperties);
});

test('Same GeoJSON FeatureCollection should always return same wkt GEOMETRYCOLLECTION', () => {
  expect(featureCollectionToWkt(testFeatureCollection)).toBe(testFeatureCollectionAsWkt);
});

test('Should convert GeoJSON FeatureCollection to an array of objects with WKT and properties', () => {
  const geojson: FeatureCollection = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [102.0, 0.5],
        },
        properties: {
          name: 'Sample Point',
          description: 'A point in the middle of nowhere',
        },
      },
      {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: [
            [102.0, 0.0],
            [103.0, 1.0],
            [104.0, 0.0],
            [105.0, 1.0],
          ],
        },
        properties: {
          name: 'Sample LineString',
        },
      },
    ],
  };

  // Expected output
  const expected = [
    {
      wkt: 'POINT (102 0.5)',
      name: 'Sample Point',
      description: 'A point in the middle of nowhere',
    },
    {
      wkt: 'LINESTRING (102 0,103 1,104 0,105 1)',
      name: 'Sample LineString',
    },
  ];

  expect(featureCollectionToWktList(geojson)).toEqual(expected);
});

test('Support for converting and decoding shapes with Z coordinates', () => {
  expect(() => {
    return wktToGeojson(geojsonToWkt(testPolygonWithZ));
  }).not.toThrow();
});

test('Support for converting and decoding GEOJSON with Z coordinates to GEOJSON 2D -- POLYGON', () => {
  const item = geojson3dTo2d(testPolygonWithZ) as Polygon;

  expect(item.coordinates[0][0].length).toEqual(2);
  expect(item).not.toEqual(wktToGeojson(geojsonToWkt(testPolygonWithZ)));
});

test('Support for converting and decoding shapes with Z coordinates to 2D WKT -- POLYGON', () => {
  const json = wktToGeojson(wkt3dTo2d(geojsonToWkt(testPolygonWithZ))) as Polygon;

  expect(json.coordinates[0][0].length).toEqual(2);
});

test('Support for converting and decoding GEOJSON with Z coordinates to GEOJSON 2D -- FEATURE', () => {
  const item = geojson3dTo2d(testFeatureWithZ) as Feature<Polygon>;

  expect(item.geometry.coordinates[0][0].length).toEqual(2);
  expect(item).not.toEqual(wktToGeojson(geojsonToWkt(testFeatureWithZ)));
});

test('Support for converting and decoding GEOJSON with Z coordinates to GEOJSON 2D -- FEATURE COLLECTION', () => {
  const item = geojson3dTo2d(testFeatureCollectionWithZ) as FeatureCollection<Polygon>;

  expect(item.features[0].geometry.coordinates[0][0].length).toEqual(2);
  expect(item).not.toEqual(wktToGeojson(geojsonToWkt(testFeatureCollectionWithZ)));
});

test('Support for converting and decoding GEOJSON with Z coordinates to GEOJSON 2D -- GEOMETRY COLLECTION', () => {
  const item = geojson3dTo2d(testGeometryCollectionWithZ) as GeometryCollection<Polygon>;

  expect(item.geometries[0].coordinates[0][0].length).toEqual(2);
  expect(item).not.toEqual(wktToGeojson(geojsonToWkt(testGeometryCollectionWithZ)));
});

test('Support for empty shapes', () => {
  expect(featureCollectionToWkt({ type: 'FeatureCollection', features: [] })).toEqual(
    EMPTY_GEOMETRY_COLLECTION_WKT
  );
});

test('An empty GeometryCollection WKT should NOT return null', () => {
  expect(wktToGeojson(EMPTY_GEOMETRY_COLLECTION_WKT)).toEqual({
    type: 'GeometryCollection',
    geometries: [],
  });
});

test('An empty GeometryCollection WKT is matched case-insensitively with normalized whitespace', () => {
  expect(wktToGeojson('  geometrycollection   empty\t\n')).toEqual({
    type: 'GeometryCollection',
    geometries: [],
  });
});

test('Handles null geometry in featureToWkt, featureCollectionToWkt, and featureCollectionToWktList', () => {
  const nullFeature = {
    type: 'Feature',
    geometry: null,
    properties: { name: 'Empty' },
  } as unknown as Feature;

  expect(featureToWkt(nullFeature)).toBe('');
  expect(
    featureCollectionToWkt({
      type: 'FeatureCollection',
      features: [nullFeature],
    })
  ).toBe(EMPTY_GEOMETRY_COLLECTION_WKT);
  expect(
    featureCollectionToWkt({
      type: 'FeatureCollection',
      features: [nullFeature, testFeature],
    })
  ).toBe(`GEOMETRYCOLLECTION(${testFeatureAsWkt})`);
  expect(
    featureCollectionToWktList({
      type: 'FeatureCollection',
      features: [
        nullFeature,
        {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [1, 2] },
          properties: { wkt: 'stale', name: 'Valid' },
        },
      ],
    })
  ).toEqual([{ name: 'Valid', wkt: 'POINT (1 2)' }]);
});

test('Guards null/undefined input in geojsonToWkt, featureCollectionToWkt, featureCollectionToWktList, and wkt3dTo2d', () => {
  expect(() => geojsonToWkt(null as unknown as Feature)).toThrow('GeoJSON is required');
  expect(() => featureCollectionToWkt(undefined as unknown as FeatureCollection)).toThrow(
    'GeoJSON is not a FeatureCollection'
  );
  expect(() => featureCollectionToWktList(undefined as unknown as FeatureCollection)).toThrow(
    'GeoJSON is not a FeatureCollection'
  );
  expect(() => wkt3dTo2d('POINT EMPTY')).toThrow('Unable to parse WKT');
  expect(() => wkt3dTo2d('INVALID WKT')).toThrow('Expected geometry type');
});

test('geojson3dTo2d strips Z coordinates across all supported geometry types and handles null/unsupported cases', () => {
  expect(geojson3dTo2d({ type: 'Point', coordinates: [1, 2, 3] })).toEqual({
    type: 'Point',
    coordinates: [1, 2],
  });
  expect(
    geojson3dTo2d({
      type: 'MultiPoint',
      coordinates: [
        [1, 2, 3],
        [4, 5, 6],
      ],
    })
  ).toEqual({
    type: 'MultiPoint',
    coordinates: [
      [1, 2],
      [4, 5],
    ],
  });
  expect(
    geojson3dTo2d({
      type: 'LineString',
      coordinates: [
        [1, 2, 3],
        [4, 5, 6],
      ],
    })
  ).toEqual({
    type: 'LineString',
    coordinates: [
      [1, 2],
      [4, 5],
    ],
  });
  expect(
    geojson3dTo2d({
      type: 'MultiLineString',
      coordinates: [
        [
          [1, 2, 3],
          [4, 5, 6],
        ],
      ],
    })
  ).toEqual({
    type: 'MultiLineString',
    coordinates: [
      [
        [1, 2],
        [4, 5],
      ],
    ],
  });
  expect(
    geojson3dTo2d({
      type: 'MultiPolygon',
      coordinates: [testPolygonWithZ.coordinates],
    })
  ).toEqual({
    type: 'MultiPolygon',
    coordinates: [[testPolygonWithZ.coordinates[0].map(([lon, lat]) => [lon, lat])]],
  });

  const nullGeometryFeature = {
    type: 'Feature',
    geometry: null,
    properties: {},
  } as unknown as Feature;
  expect(geojson3dTo2d(nullGeometryFeature)).toEqual(nullGeometryFeature);

  expect(
    geojson3dTo2d({
      type: 'GeometryCollection',
      geometries: [null as unknown as Geometry],
    })
  ).toEqual({
    type: 'GeometryCollection',
    geometries: [null],
  });

  expect(() => geojson3dTo2d({ type: 'Circle' } as unknown as Geometry)).toThrow(
    'geometry type not supported: Circle'
  );
});

test('wktToGeojson returns null for empty WKT geometries unless asFeature is true', () => {
  const emptyGeometry = wktToGeojson('POINT EMPTY');
  const emptyFeature = wktToGeojson('POINT EMPTY', true, { id: 5 });

  expect(emptyGeometry).toBeNull();
  expect(emptyFeature).toEqual({
    type: 'Feature',
    geometry: null,
    properties: { id: 5 },
  });
  expectTypeOf(emptyGeometry).toEqualTypeOf<Feature<Geometry | null> | Geometry | null>();
  expectTypeOf(emptyFeature).toEqualTypeOf<Feature<Geometry | null> | Geometry | null>();
});

test('featureCollectionToWktList overrides existing wkt property with string in both runtime and types', () => {
  const geojson: FeatureCollection<Geometry, { wkt: number; id: number }> = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [1, 2] },
        properties: { wkt: 1, id: 12 },
      },
    ],
  };

  const result = featureCollectionToWktList(geojson);

  expect(result).toEqual([{ id: 12, wkt: 'POINT (1 2)' }]);
  expectTypeOf(result).toEqualTypeOf<
    (Omit<{ wkt: number; id: number }, 'wkt'> & { wkt: string })[]
  >();
  expectTypeOf(result[0].wkt).toEqualTypeOf<string>();
  expectTypeOf(result[0].id).toEqualTypeOf<number>();
});

test('featureCollectionToWktList preserves discriminated union property narrowing', () => {
  type UnionProps = { kind: 'a'; a: number; wkt?: number } | { kind: 'b'; b: string };
  const geojson: FeatureCollection<Geometry, UnionProps> = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [1, 2] },
        properties: { kind: 'a', a: 42 },
      },
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [3, 4] },
        properties: { kind: 'b', b: 'hello' },
      },
    ],
  };

  const result = featureCollectionToWktList(geojson);

  expect(result).toEqual([
    { kind: 'a', a: 42, wkt: 'POINT (1 2)' },
    { kind: 'b', b: 'hello', wkt: 'POINT (3 4)' },
  ]);

  const values = result.map((item) => {
    expectTypeOf(item.wkt).toEqualTypeOf<string>();
    if (item.kind === 'a') {
      expectTypeOf(item.a).toEqualTypeOf<number>();
      return item.a;
    }
    expectTypeOf(item.b).toEqualTypeOf<string>();
    return item.b;
  });

  expect(values).toEqual([42, 'hello']);
});
