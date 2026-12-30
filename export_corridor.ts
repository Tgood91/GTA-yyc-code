/**
 * TypeScript version of `lua run_corridor.lua`: exports the whole corridor
 * (bcAbCorridor.ts merged with the Tufts Cove zone) and runs the route checks.
 *
 * Usage: tsx export_corridor.ts [output]   (default bc_ab_corridor.geojson; "-" = stdout)
 */
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import {
  buildGraph,
  corridorGeoJsonText,
  formatDuration,
  mergeCorridorWithZone,
  shortestPath,
} from "./corridorExport.ts";

const outPath = process.argv[2] ?? "bc_ab_corridor.geojson";
const { features, stats } = mergeCorridorWithZone();
assert.deepEqual(stats, { pointsAdded: 15, linesAdded: 27 }, "Tufts Cove merge");

const all = buildGraph(features, "all");
const drive = buildGraph(features, "driving");
const walk = buildGraph(features, "walking");
const approx = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6;

const bcAb = shortestPath(drive, "hope", "calgary");
assert.ok(bcAb && approx(bcAb.totalDistanceKm, 835.01), "Hope->Calgary: 835.01 km");
assert.equal(bcAb.edges.length, 6, "Hope->Calgary: 6 legs");
assert.equal(bcAb.edges[0]?.highway, "BC-5 Coquihalla Hwy", "Leg 1 is BC-5");
const north = shortestPath(drive, "calgary", "edmonton");
assert.ok(north && approx(north.totalDistanceKm, 300.4), "Calgary->Edmonton: 300.4");
assert.equal(shortestPath(drive, "hope", "edmonton")?.edges.length, 8, "Hope->Edmonton via Calgary");
assert.equal(shortestPath(walk, "hope", "calgary"), null, "BC-AB must have no walking path");
assert.equal(shortestPath(drive, "calgary", "albro_lake"), null, "AB and NS are separate networks");

const out = corridorGeoJsonText(features);
if (outPath === "-") {
  process.stdout.write(`${out.text}\n`);
} else {
  writeFileSync(outPath, `${out.text}\n`);
  console.log(
    `Route checks passed: Hope->Calgary ${bcAb.totalDistanceKm.toFixed(2)} km ` +
      `(${formatDuration(bcAb.totalDurationMin)}), Calgary->Edmonton ` +
      `${north.totalDistanceKm.toFixed(2)} km (${formatDuration(north.totalDurationMin)})`,
  );
  console.log(
    `Exported ${out.points} points + ${out.lines} lines + ${out.areas} terrain areas ` +
      `(${all.nodes.size} graph hubs) -> ${outPath}`,
  );
}
