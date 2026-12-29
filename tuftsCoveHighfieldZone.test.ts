import assert from "node:assert/strict";
import {
  TUFTS_COVE_EDGES,
  TUFTS_COVE_NODES,
  ZONE_ORIGIN,
  findShortestPath,
  latLonToWorldXZ,
} from "./tuftsCoveHighfieldZone.ts";

assert.equal(TUFTS_COVE_NODES.length, 14);
assert.equal(TUFTS_COVE_EDGES.length, 20);
assert.equal(
  TUFTS_COVE_EDGES.reduce((sum, e) => sum + e.lengthM, 0),
  30_090,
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

console.log("TypeScript zone checks passed: 14 hubs, 20 legs (30.09 km total).");
