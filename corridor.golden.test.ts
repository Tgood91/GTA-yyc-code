/**
 * Golden JSON check: the Lua exporter (run_corridor.lua) and the TypeScript
 * exporter (export_corridor.ts) must both produce golden/corridor.golden.geojson.
 * Features are compared by id (the two merge the zone in a different order);
 * everything else must match exactly.
 *
 * Usage: tsx corridor.golden.test.ts
 * After an intended data change: npm run golden:update, then review the diff.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { corridorGeoJsonText, mergeCorridorWithZone } from "./corridorExport.ts";

interface Doc {
  type: string;
  bbox: number[];
  metadata: unknown;
  features: { properties: { id: string } }[];
}

function canonical(doc: Doc): Omit<Doc, "features"> & { features: Record<string, unknown> } {
  const byId: Record<string, unknown> = {};
  for (const f of doc.features) {
    assert.ok(!(f.properties.id in byId), `duplicate id ${f.properties.id}`);
    byId[f.properties.id] = f;
  }
  return { type: doc.type, bbox: doc.bbox, metadata: doc.metadata, features: byId };
}

const golden = canonical(JSON.parse(readFileSync("golden/corridor.golden.geojson", "utf8")) as Doc);
const count = Object.keys(golden.features).length;

// TypeScript exporter vs golden.
const ts = corridorGeoJsonText(mergeCorridorWithZone().features);
assert.deepEqual(canonical(JSON.parse(ts.text) as Doc), golden, "TypeScript export != golden");

// Lua exporter vs golden.
const lua = spawnSync("lua", ["run_corridor.lua", "-", "-"], { encoding: "utf8" });
assert.equal(lua.status, 0, lua.stderr);
assert.deepEqual(canonical(JSON.parse(lua.stdout) as Doc), golden, "Lua export != golden");

console.log(
  `Golden JSON checks passed: Lua and TypeScript exports match ` +
    `golden/corridor.golden.geojson (${count} features: ${ts.points} hubs, ` +
    `${ts.lines} legs, ${ts.areas} terrain area).`,
);
