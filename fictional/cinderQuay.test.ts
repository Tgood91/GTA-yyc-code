import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ACTIVITIES, AREAS, HUBS, LEGS, activityMetres, hub, renderQuaySvg, shortestPath } from "./cinderQuay.ts";

const ids = new Set<string>();
for (const h of HUBS) { assert.ok(!ids.has(h.id), `duplicate hub ${h.id}`); ids.add(h.id); }
for (const l of LEGS) { hub(l.from); hub(l.to); }
for (const a of AREAS) assert.deepEqual(a.ring[0], a.ring[a.ring.length - 1], `${a.id} ring not closed`);
assert.equal(HUBS.length, 19);
assert.equal(LEGS.length, 22);
assert.equal(AREAS.length, 6);

// Every hub is reachable on foot from Quay St; every junction by car.
for (const h of HUBS) assert.ok(shortestPath("quay_w", h.id, "walking"), `${h.id} unreachable on foot`);
for (const h of HUBS.filter((x) => x.kind === "junction")) assert.ok(shortestPath("quay_w", h.id, "driving"), `${h.id} unreachable by car`);

// The pier and the breakwater are walk-only.
assert.equal(shortestPath("quay_w", "fish_market", "driving"), undefined);
const toLight = shortestPath("blue_kettle", "lighthouse", "walking");
assert.ok(toLight && toLight.legs.at(-1) === "breakwater");

// Races are closed loops; known lengths guard the layout.
for (const a of ACTIVITIES.filter((x) => x.kind === "race")) assert.equal(a.stops[0], a.stops.at(-1), `${a.id} not a loop`);
const lengths = Object.fromEntries(ACTIVITIES.map((a) => [a.id, activityMetres(a)]));
assert.equal(lengths.quay_sprint, 1260);
assert.deepEqual(Object.keys(lengths), ["quay_sprint", "kiln_loop", "parts_run", "late_order", "neon_signs"]);

// Golden map.
assert.equal(renderQuaySvg(), readFileSync(new URL("../golden/cinder_quay.golden.svg", import.meta.url), "utf8"), "map differs from golden");

console.log(`Cinder Quay checks passed: ${HUBS.length} hubs, ${LEGS.length} legs, ${AREAS.length} areas.`);
for (const [k, v] of Object.entries(lengths)) console.log(`  ${k}: ${v} m`);
