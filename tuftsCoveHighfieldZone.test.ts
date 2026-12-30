import assert from "node:assert/strict";
import {
  TUFTS_COVE_EDGES,
  TUFTS_COVE_NODES,
  TUFTS_COVE_TERRAIN,
  ZONE_ORIGIN,
  findShortestPath,
  latLonToWorldXZ,
} from "./tuftsCoveHighfieldZone.ts";

assert.equal(TUFTS_COVE_NODES.length, 21);
assert.equal(TUFTS_COVE_EDGES.length, 27);
assert.equal(TUFTS_COVE_TERRAIN.length, 1);
assert.equal(
  TUFTS_COVE_EDGES.reduce((sum, e) => sum + e.lengthM, 0),
  31_447,
);

const origin = latLonToWorldXZ(ZONE_ORIGIN.lat, ZONE_ORIGIN.lon);
assert.ok(Math.abs(origin.x) < 1e-6 && Math.abs(origin.z) < 1e-6);

// Shortest vs. fastest route from MacKay Bridge to Courtney Rd.
const shortest = findShortestPath("mackay_bridge", "courtney_rd", {
  travelMode: "driving",
  weightBy: "distanceKm",
});
const fastest = findShortestPath("mackay_bridge", "courtney_rd", {
  travelMode: "driving",
  weightBy: "durationMin",
});
assert.ok(shortest && fastest);
assert.equal(shortest.totalLengthM, 4200);
assert.equal(fastest.totalDurationMin, 7);
assert.equal(shortest.nodeIds[1], "norris_cove");
assert.equal(fastest.nodeIds[1], "highfield_park_dr");

// Nova Scotia Power -> Highfield Park Dr (shortest + fastest agree).
const nsToHighfield = findShortestPath("ns_power_tufts_cove", "highfield_park_dr", {
  travelMode: "driving",
  verifiedOnly: true,
});
assert.ok(nsToHighfield);
assert.equal(nsToHighfield.totalLengthM, 2700);
assert.equal(nsToHighfield.totalDurationMin, 6);

// Excluding bridges isolates MacKay Bridge cleanly.
assert.equal(
  findShortestPath("mackay_bridge", "courtney_rd", { includeBridges: false }),
  null,
);

// Park trails under the trees: Joseph Young St -> cannon (walking only).
const toCannon = findShortestPath("joseph_young_st", "hfx_explosion_cannon", {
  travelMode: "walking",
});
assert.ok(toCannon);
assert.equal(toCannon.totalLengthM, 892);
assert.equal(toCannon.nodeIds[1], "mac_trail_fork_west");

// The woods outline is a closed ring.
const ring = TUFTS_COVE_TERRAIN[0]?.coordinates[0];
assert.ok(ring && ring.length >= 4);
assert.deepEqual(ring[0], ring[ring.length - 1]);

console.log(
  "TypeScript zone checks passed: 21 hubs, 27 legs (31.45 km total), 1 terrain area.",
);
