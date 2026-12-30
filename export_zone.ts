/**
 * Writes the Tufts Cove / Highfield zone as GeoJSON, built from the
 * TypeScript module, so verify_geojson.ts can check it against the schema.
 *
 * Usage: tsx export_zone.ts [output]   (default tufts_cove_zone.geojson)
 */
import { writeFileSync } from "node:fs";
import { toGeoJsonFeatureCollection } from "./tuftsCoveHighfieldZone.ts";

const outPath = process.argv[2] ?? "tufts_cove_zone.geojson";
const collection = toGeoJsonFeatureCollection();
writeFileSync(outPath, `${JSON.stringify(collection, null, 2)}\n`);

const points = collection.features.filter((f) => f.geometry.type === "Point").length;
const lines = collection.features.filter((f) => f.geometry.type === "LineString").length;
const areas = collection.features.length - points - lines;
console.log(`Exported ${points} hubs + ${lines} legs + ${areas} terrain areas -> ${outPath}`);
