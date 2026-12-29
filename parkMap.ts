/**
 * Draws Jason MacCullough Park and the streets around it as an SVG map, from
 * the merged corridor + zone data (same features as export_corridor.ts):
 * the woods (terrain), the trails under the trees, streets and hubs. Real
 * street shapes (parkStreets.ts) are drawn underneath; legs that are only a
 * straight line between two hubs (shape never mapped) are drawn faint, so
 * they do not read as paths through the woods.
 * Output is deterministic, so golden/jason_maccullough_park.golden.svg can
 * check it byte for byte.
 */
import type { AnyFeature } from "./corridorExport.ts";
import { PARK_STREETS } from "./parkStreets.ts";

/** Map window: lon/lat box around the park. */
export const PARK_VIEW = { west: -63.5885, south: 44.6852, east: -63.5828, north: 44.6898 } as const;
const WIDTH = 900;
const KM_PER_DEG_LAT = 111.132;
const kmPerDegLon = 111.32 * Math.cos((((PARK_VIEW.south + PARK_VIEW.north) / 2) * Math.PI) / 180);
const SCALE = WIDTH / ((PARK_VIEW.east - PARK_VIEW.west) * kmPerDegLon); // px per km
const HEIGHT = Math.round((PARK_VIEW.north - PARK_VIEW.south) * KM_PER_DEG_LAT * SCALE);

type Pos = readonly number[];
const x = (p: Pos): string => (((p[0] ?? 0) - PARK_VIEW.west) * kmPerDegLon * SCALE).toFixed(1);
const y = (p: Pos): string => ((PARK_VIEW.north - (p[1] ?? 0)) * KM_PER_DEG_LAT * SCALE).toFixed(1);
const pts = (ps: readonly Pos[]): string => ps.map((p) => `${x(p)},${y(p)}`).join(" ");
const inView = (p: Pos): boolean =>
  (p[0] ?? 0) >= PARK_VIEW.west && (p[0] ?? 0) <= PARK_VIEW.east &&
  (p[1] ?? 0) >= PARK_VIEW.south && (p[1] ?? 0) <= PARK_VIEW.north;
const esc = (s: unknown): string =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Line style by layer: trails (path), walking streets, driving streets. */
function lineStyle(p: AnyFeature["properties"], points: number): { cls: string; order: number } {
  if (points <= 2) return { cls: "link", order: 0 };
  const mode = String(p.travel_mode ?? "driving").toLowerCase();
  const road = String(p.road_class ?? "street").toLowerCase();
  if (road === "path") return { cls: "trail", order: 3 };
  if (mode === "walking") return { cls: "walk", order: 2 };
  return { cls: "drive", order: 1 };
}

export function renderParkSvg(features: readonly AnyFeature[]): string {
  const areas: string[] = [];
  const lines: { order: number; id: string; svg: string }[] = [];
  const hubs: string[] = [];
  for (const f of features) {
    const g = f.geometry;
    const p = f.properties;
    if (g.type === "Polygon") {
      if (!g.coordinates.some((ring) => ring.some(inView))) continue;
      const d = g.coordinates.map((ring) => `M${pts(ring).replace(/ /g, " L")} Z`).join(" ");
      areas.push(`    <path class="woods" d="${d}"><title>${esc(p.name ?? p.id)}</title></path>`);
    } else if (g.type === "LineString") {
      if (!g.coordinates.some(inView)) continue;
      const s = lineStyle(p, g.coordinates.length);
      const title = `${esc(p.highway)}: ${esc(p.from)} to ${esc(p.to)}, ${Math.round(Number(p.distance_km) * 1000)} m`;
      lines.push({
        order: s.order,
        id: String(p.id),
        svg: `    <polyline class="${s.cls}" points="${pts(g.coordinates)}"><title>${title}</title></polyline>`,
      });
    } else if (inView(g.coordinates)) {
      const label = esc(p.name ?? p.id);
      hubs.push(
        `    <g class="hub"><circle cx="${x(g.coordinates)}" cy="${y(g.coordinates)}" r="5"/>` +
          `<text x="${(Number(x(g.coordinates)) + 8).toFixed(1)}" y="${(Number(y(g.coordinates)) - 6).toFixed(1)}">${label}</text></g>`,
      );
    }
  }
  const streets = PARK_STREETS.filter((st) => st.coordinates.some(inView)).map((st) => {
    const shown = st.coordinates.filter(inView);
    const mid = shown[Math.floor(shown.length / 2)] ?? [0, 0];
    return (
      `    <polyline class="street" points="${pts(st.coordinates)}"><title>${esc(st.name)}</title></polyline>` +
      `<text class="street-name" x="${x(mid)}" y="${y(mid)}">${esc(st.name)}</text>`
    );
  });
  lines.sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const bar = (100 * SCALE) / 1000; // 100 m in px
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" font-family="sans-serif">`,
    "  <style>",
    "    .bg { fill: #eef0e6 }",
    "    .woods { fill: #5f8f4e; fill-opacity: 0.55; stroke: #3d6b2f; stroke-width: 1.5 }",
    "    polyline { fill: none; stroke-linecap: round; stroke-linejoin: round }",
    "    .street { stroke: #ffffff; stroke-width: 9 }",
    "    .street-name { font-size: 11px; fill: #555; font-style: italic; text-anchor: middle; paint-order: stroke; stroke: #fff; stroke-width: 3 }",
    "    .link { stroke: #777; stroke-width: 1.2; stroke-dasharray: 2 4 }",
    "    .drive { stroke: #9a9a9a; stroke-width: 5 }",
    "    .walk { stroke: #ffffff; stroke-width: 4 }",
    "    .trail { stroke: #a0522d; stroke-width: 3.5; stroke-dasharray: 8 5 }",
    "    .hub circle { fill: #c0392b; stroke: #fff; stroke-width: 1.5 }",
    "    .hub text { font-size: 12px; fill: #222; paint-order: stroke; stroke: #fff; stroke-width: 3 }",
    "  </style>",
    `  <rect class="bg" width="${WIDTH}" height="${HEIGHT}"/>`,
    '  <g id="streets">',
    ...streets,
    "  </g>",
    '  <g id="terrain">',
    ...areas,
    "  </g>",
    '  <g id="legs">',
    ...lines.map((l) => l.svg),
    "  </g>",
    '  <g id="hubs">',
    ...hubs,
    "  </g>",
    `  <g id="legend" font-size="13">`,
    `    <rect x="12" y="12" width="290" height="132" fill="#fff" fill-opacity="0.9" stroke="#999"/>`,
    `    <text x="22" y="32" font-weight="bold">Jason MacCullough Park, Dartmouth NS</text>`,
    `    <line x1="22" y1="50" x2="52" y2="50" class="trail" stroke="#a0522d" stroke-width="3.5" stroke-dasharray="8 5"/><text x="60" y="54">Trail (under the trees)</text>`,
    `    <line x1="22" y1="70" x2="52" y2="70" stroke="#9a9a9a" stroke-width="5"/><text x="60" y="74">Street leg (driving)</text>`,
    `    <rect x="22" y="82" width="30" height="14" class="woods"/><text x="60" y="94">Woods (traced, ~10 m)</text>`,
    `    <line x1="22" y1="112" x2="52" y2="112" class="link" stroke="#777" stroke-width="1.2" stroke-dasharray="2 4"/><text x="60" y="116">Link, shape not mapped</text>`,
    `    <line x1="22" y1="132" x2="${(22 + bar).toFixed(1)}" y2="132" stroke="#222" stroke-width="3"/><text x="${(30 + bar).toFixed(1)}" y="136">100 m</text>`,
    "  </g>",
    `  <text x="${WIDTH - 12}" y="24" text-anchor="end" font-size="14" font-weight="bold">N ↑</text>`,
    "</svg>",
  ].join("\n");
}
