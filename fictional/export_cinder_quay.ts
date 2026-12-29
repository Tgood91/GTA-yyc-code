import { writeFileSync } from "node:fs";
import { renderQuaySvg } from "./cinderQuay.ts";

const out = process.argv[2] ?? "cinder_quay.svg";
writeFileSync(out, renderQuaySvg());
console.log(`Wrote Cinder Quay map -> ${out}`);
