/**
 * Writes the Jason MacCullough Park trail map (SVG) from the corridor + zone data.
 *
 * Usage: tsx export_park_map.ts [output]   (default jason_maccullough_park.svg)
 */
import { writeFileSync } from "node:fs";
import { mergeCorridorWithZone } from "./corridorExport.ts";
import { renderParkSvg } from "./parkMap.ts";

const outPath = process.argv[2] ?? "jason_maccullough_park.svg";
writeFileSync(outPath, `${renderParkSvg(mergeCorridorWithZone().features)}\n`);
console.log(`Wrote park trail map -> ${outPath}`);
