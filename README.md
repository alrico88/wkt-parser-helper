# wkt-parser-helper

Convert and parse between Well-Known Text (WKT) and GeoJSON.

## Installation

```bash
npm i wkt-parser-helper
```

Supports both ESM and CommonJS. Requires Node.js `>=22`.

## Usage

### CommonJS

```js
const { wktToGeojson } = require('wkt-parser-helper');

const geojson = wktToGeojson(
  'POLYGON ((-3.706512451171875 40.420074462890625, -3.70513916015625 40.420074462890625, -3.70513916015625 40.42144775390625, -3.706512451171875 40.42144775390625, -3.706512451171875 40.420074462890625))'
);
```

### ESM

```ts
import type { Feature } from 'geojson';
import { geojsonToWkt } from 'wkt-parser-helper';

const myFeature: Feature = {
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

const wkt = geojsonToWkt(myFeature);
```

## Breaking Changes

- From v4.0.0 onwards, support for converting GeoJSON to WKB is dropped.
- In v7.0.0, functions were renamed:

| Previous name                             | New name                     |
| ----------------------------------------- | ---------------------------- |
| `convertGeometryToWK`                     | `geometryToWkt`              |
| `convertFeatureToWK`                      | `featureToWkt`               |
| `convertFeatureCollection`                | `featureCollectionToWkt`     |
| `convertToWK`                             | `geojsonToWkt`               |
| `convertFeatureCollectionToWktCollection` | `featureCollectionToWktList` |
| `parseFromWK`                             | `wktToGeojson`               |

## API

### Constants

#### `EMPTY_GEOMETRY_COLLECTION_WKT`

```ts
const EMPTY_GEOMETRY_COLLECTION_WKT = 'GEOMETRYCOLLECTION EMPTY';
```

### Functions

#### `geometryToWkt(geojson)`

Converts a GeoJSON `Geometry` object to a WKT string.

| Parameter | Type       | Description                |
| --------- | ---------- | -------------------------- |
| `geojson` | `Geometry` | Geometry object to convert |

Returns `string`.

#### `featureToWkt(geojson)`

Converts a GeoJSON `Feature` to a WKT string. Returns `''` if `geojson` or `geojson.geometry` is nullish.

| Parameter | Type      | Description               |
| --------- | --------- | ------------------------- |
| `geojson` | `Feature` | Feature object to convert |

Returns `string`.

#### `featureCollectionToWkt(featureCollection)`

Converts a GeoJSON `FeatureCollection` to a WKT `GEOMETRYCOLLECTION(...)` string. Skips features with nullish geometry and returns `EMPTY_GEOMETRY_COLLECTION_WKT` when none remain. Throws an `Error` if the input is not a valid `FeatureCollection`.

| Parameter           | Type                | Description                  |
| ------------------- | ------------------- | ---------------------------- |
| `featureCollection` | `FeatureCollection` | FeatureCollection to convert |

Returns `string`.

#### `geojsonToWkt(geojson)`

Shorthand to convert a GeoJSON `Feature`, `Geometry`, or `FeatureCollection` to WKT. Throws an `Error` if `geojson` is nullish.

| Parameter | Type      | Description               |
| --------- | --------- | ------------------------- |
| `geojson` | `GeoJSON` | GeoJSON object to convert |

Returns `string`.

#### `featureCollectionToWktList<P>(geojson)`

Converts a GeoJSON `FeatureCollection` into an array of objects containing each feature's properties plus the generated `wkt` string. Skips features with nullish geometry, throws if the input is not a valid `FeatureCollection`, and sets `wkt` after spreading `properties` so a `properties.wkt` field cannot overwrite the generated WKT.

| Parameter | Type                             | Description                  |
| --------- | -------------------------------- | ---------------------------- |
| `geojson` | `FeatureCollection<Geometry, P>` | FeatureCollection to convert |

Returns `(P & { wkt: string })[]`.

#### `wktToGeojson(item, asFeature?, properties?)`

Parses a WKT string into a GeoJSON `Geometry` or `Feature`. Matches `GEOMETRYCOLLECTION EMPTY` case-insensitively with normalized whitespace and returns `{ type: 'GeometryCollection', geometries: [] }`.

| Parameter    | Type                | Default | Description                                        |
| ------------ | ------------------- | ------- | -------------------------------------------------- |
| `item`       | `string`            | —       | WKT string to parse                                |
| `asFeature`  | `boolean`           | `false` | Wrap the resulting geometry in a GeoJSON `Feature` |
| `properties` | `GeoJsonProperties` | `{}`    | Properties to embed when `asFeature` is `true`     |

Returns `Feature | Geometry`.

#### `geojson3dTo2d(geojson)`

Clones a GeoJSON object and strips Z coordinates from `Point`, `MultiPoint`, `LineString`, `MultiLineString`, `Polygon`, `MultiPolygon`, `GeometryCollection`, `Feature`, and `FeatureCollection`. Throws an `Error` for unsupported geometry types.

| Parameter | Type      | Description                 |
| --------- | --------- | --------------------------- |
| `geojson` | `GeoJSON` | 3D GeoJSON to convert to 2D |

Returns `GeoJSON`.

#### `wkt3dTo2d(wkt)`

Parses a 3D WKT string, strips Z coordinates via `geojson3dTo2d`, and serializes it back to 2D WKT. Throws an `Error` if the WKT cannot be parsed (e.g. `POINT EMPTY`).

| Parameter | Type     | Description                    |
| --------- | -------- | ------------------------------ |
| `wkt`     | `string` | 3D WKT string to convert to 2D |

Returns `string`.

## Development

```bash
bun install
bun run check
bun run coverage
bun run build
```

## License

MIT
