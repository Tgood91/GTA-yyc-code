// verify_geojson.ts
// Checks exported corridor GeoJSON files before they go into res/raw/:
//   1. JSON Schema (schema/corridor.schema.json): every key the Android
//      CorridorGeoJsonParser.kt reads is present with the right type.
//   2. Cross-checks the schema can't express: unique ids, from_id/to_id point
//      at hubs in the file, leg ends sit on their hubs, bbox covers every
//      coordinate, no leg is shorter than the straight line it draws, and
//      terrain polygon rings are closed.
//
// Usage: npx tsx verify_geojson.ts <file.geojson> [more.geojson ...]
// Exit code 1 when any file has errors; warnings alone exit 0.

import { readFileSync } from "node:fs";
import { Ajv2020 } from "ajv/dist/2020.js";
import schema from "./schema/corridor.schema.json" with { type: "json" };

type Position = [number, number] | [number, number, number];

interface HubFeature {
  type: "Feature";
  properties: { id: string; name: string; area?: string | null };
  geometry: { type: "Point"; coordinates: Position };
}

interface LegFeature {
  type: "Feature";
  properties: {
    id: string;
    area?: string | null;
    road_class?: "street" | "alley" | "path" | null;
    travel_mode?: "driving" | "walking" | null;
    highway: string;
    from: string;
    to: string;
    from_id?: string | null;
    to_id?: string | null;
    distance_km: number;
    duration_min?: number | null;
    duration: string;
    delay_level: string;
  };
  geometry: { type: "LineString"; coordinates: Position[] };
}

interface TerrainFeature {
  type: "Feature";
  properties: { id: string; name?: string; area?: string | null; terrain: string };
  geometry: { type: "Polygon"; coordinates: Position[][] };
}

type CorridorFeature = HubFeature | LegFeature | TerrainFeature;

interface CorridorCollection {
  type: "FeatureCollection";
  bbox?: [number, number, number, number];
  metadata?: Record<string, unknown>;
  features: CorridorFeature[];
}

interface Report {
  errors: string[];
  warnings: string[];
  hubs: number;
  legs: number;
  areas: number;
}

// Hub and leg-end coordinates are written with 6 decimals.
const COORD_EPS = 1e-6;
// Maps distances are rounded to 0.01 km (e.g. 0.204 km shows as 0.20).
const DISTANCE_ROUNDING_KM = 0.005;
const EARTH_RADIUS_KM = 6371.0088;

// strictTuples off: a GeoJSON position is [lon, lat] with an optional altitude.
const ajv = new Ajv2020({ allErrors: true, strict: true, strictTuples: false });
const validateSchema = ajv.compile<CorridorCollection>(schema);

function haversineKm(a: Position, b: Position): number {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

function lineLengthKm(coords: Position[]): number {
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += haversineKm(coords[i - 1] as Position, coords[i] as Position);
  }
  return total;
}

function samePoint(a: Position, b: Position): boolean {
  return Math.abs(a[0] - b[0]) <= COORD_EPS && Math.abs(a[1] - b[1]) <= COORD_EPS;
}

function isHub(f: CorridorFeature): f is HubFeature {
  return f.geometry.type === "Point";
}

function isTerrain(f: CorridorFeature): f is TerrainFeature {
  return f.geometry.type === "Polygon";
}

function crossCheck(doc: CorridorCollection, report: Report): void {
  const { errors, warnings } = report;
  const seenIds = new Set<string>();
  const hubs = new Map<string, HubFeature>();
  const allCoords: Position[] = [];

  for (const f of doc.features) {
    const id = f.properties.id;
    if (seenIds.has(id)) errors.push(`duplicate feature id "${id}"`);
    seenIds.add(id);
    if (isHub(f)) {
      hubs.set(id, f);
      allCoords.push(f.geometry.coordinates);
    } else if (isTerrain(f)) {
      report.areas++;
      for (const ring of f.geometry.coordinates) {
        allCoords.push(...ring);
        const first = ring[0];
        const last = ring[ring.length - 1];
        if (!first || !last || !samePoint(first, last)) {
          errors.push(`terrain "${id}": polygon ring is not closed`);
        }
      }
    } else {
      allCoords.push(...f.geometry.coordinates);
    }
  }
  report.hubs = hubs.size;

  for (const f of doc.features) {
    if (isHub(f) || isTerrain(f)) continue;
    report.legs++;
    const p = f.properties;
    const coords = f.geometry.coordinates;
    const ends: Array<["from_id" | "to_id", Position]> = [
      ["from_id", coords[0] as Position],
      ["to_id", coords[coords.length - 1] as Position],
    ];
    for (const [key, end] of ends) {
      const hubId = p[key];
      if (hubId == null) continue;
      const hub = hubs.get(hubId);
      if (!hub) {
        warnings.push(`leg "${p.id}": ${key} "${hubId}" has no hub Point in this file`);
      } else if (!samePoint(hub.geometry.coordinates, end)) {
        errors.push(`leg "${p.id}": ${key} end is not on hub "${hubId}"`);
      }
    }
    const straightKm = lineLengthKm(coords);
    // Road distance can't be shorter than the drawn line. Maps gives
    // distances to 2 decimals, so allow half of 0.01 km for rounding.
    if (p.distance_km + DISTANCE_ROUNDING_KM < straightKm) {
      warnings.push(
        `leg "${p.id}": distance_km ${p.distance_km} is shorter than its ` +
          `drawn line (${straightKm.toFixed(3)} km)`,
      );
    }
    if (p.duration_min == null) {
      warnings.push(`leg "${p.id}": no duration_min (the app shows it as estimated)`);
    }
  }

  if (doc.bbox) {
    const [minLon, minLat, maxLon, maxLat] = doc.bbox;
    for (const c of allCoords) {
      if (
        c[0] < minLon - COORD_EPS ||
        c[0] > maxLon + COORD_EPS ||
        c[1] < minLat - COORD_EPS ||
        c[1] > maxLat + COORD_EPS
      ) {
        errors.push(`bbox does not cover coordinate [${c[0]}, ${c[1]}]`);
        break;
      }
    }
  } else {
    warnings.push("no bbox");
  }
}

export function verifyText(text: string): Report {
  const report: Report = { errors: [], warnings: [], hubs: 0, legs: 0, areas: 0 };
  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch (err) {
    report.errors.push(`not valid JSON: ${(err as Error).message}`);
    return report;
  }
  if (!validateSchema(doc)) {
    for (const e of validateSchema.errors ?? []) {
      report.errors.push(`schema: ${e.instancePath || "/"} ${e.message ?? ""}`);
    }
    // oneOf failures repeat once per branch; keep the list readable.
    report.errors = [...new Set(report.errors)].slice(0, 25);
    return report;
  }
  crossCheck(doc, report);
  return report;
}

function main(paths: string[]): number {
  if (paths.length === 0) {
    console.error("Usage: npx tsx verify_geojson.ts <file.geojson> [...]");
    return 2;
  }
  let failed = false;
  for (const path of paths) {
    const report = verifyText(readFileSync(path, "utf8"));
    const ok = report.errors.length === 0;
    failed ||= !ok;
    console.log(
      `${ok ? "PASS" : "FAIL"} ${path}: ${report.hubs} hubs, ${report.legs} legs, ${report.areas} areas, ` +
        `${report.errors.length} errors, ${report.warnings.length} warnings`,
    );
    for (const e of report.errors) console.log(`  error: ${e}`);
    for (const w of report.warnings) console.log(`  warning: ${w}`);
  }
  return failed ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
