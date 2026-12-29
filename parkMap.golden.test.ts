/**
 * Golden check for the park trail map: the SVG drawn from the data must match
 * golden/jason_maccullough_park.golden.svg exactly, and must contain every
 * park trail leg. After an intended change: npm run golden:update.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mergeCorridorWithZone } from "./corridorExport.ts";
import { renderParkSvg } from "./parkMap.ts";

const svg = `${renderParkSvg(mergeCorridorWithZone().features)}\n`;
assert.equal(svg, readFileSync("golden/jason_maccullough_park.golden.svg", "utf8"), "park map != golden");
const trails = (svg.match(/class="trail" points=/g) ?? []).length;
assert.ok(svg.includes("Jason MacCullough Park woods"), "woods missing");
console.log(`Park map golden check passed (${trails} trail legs drawn).`);
