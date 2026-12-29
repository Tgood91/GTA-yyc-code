/**
 * TypeScript port of run_corridor.lua: merges the corridor with the Tufts Cove
 * zone, writes the "Full Corridor" GeoJSON in the same text format as the Lua
 * exporter, and runs the same route checks.
 */
import { BC_AB_CORRIDOR } from "./bcAbCorridor.ts";
import { toGeoJsonFeatureCollection } from "./tuftsCoveHighfieldZone.ts";

type Pos = readonly number[];
type Props = Readonly<Record<string, string | number | boolean | undefined>>;

export interface AnyFeature {
  readonly type: "Feature";
  readonly properties: Props;
  readonly geometry:
    | { readonly type: "Point"; readonly coordinates: Pos }
    | { readonly type: "LineString"; readonly coordinates: readonly Pos[] }
    | { readonly type: "Polygon"; readonly coordinates: readonly (readonly Pos[])[] };
}

export interface MergeStats {
  pointsAdded: number;
  linesAdded: number;
}

/** Corridor features first, then zone features whose id is not already used. */
export function mergeCorridorWithZone(): { features: AnyFeature[]; stats: MergeStats } {
  const features: AnyFeature[] = [...BC_AB_CORRIDOR.features];
  const seen = new Set(features.map((f) => String(f.properties.id)));
  const stats: MergeStats = { pointsAdded: 0, linesAdded: 0 };
  for (const f of toGeoJsonFeatureCollection().features as readonly AnyFeature[]) {
    const id = String(f.properties.id);
    if (seen.has(id)) continue;
    seen.add(id);
    features.push(f);
    if (f.geometry.type === "Point") stats.pointsAdded++;
    else if (f.geometry.type === "LineString") stats.linesAdded++;
  }
  return { features, stats };
}

// ---- Text output, matching helpers.lua byte for byte ----

const str = (v: unknown): string => JSON.stringify(String(v));
const strOrNull = (v: unknown): string => (v === undefined ? "null" : str(v));
const coord = (p: Pos): string => `[${(p[0] ?? 0).toFixed(6)}, ${(p[1] ?? 0).toFixed(6)}]`;
const coords = (ps: readonly Pos[]): string => ps.map(coord).join(",");

export interface ExportResult {
  text: string;
  points: number;
  lines: number;
  areas: number;
}

export function corridorGeoJsonText(features: readonly AnyFeature[]): ExportResult {
  const box = [180, 90, -180, -90];
  const extend = (p: Pos): void => {
    const lon = p[0] ?? 0;
    const lat = p[1] ?? 0;
    if (lon < box[0]!) box[0] = lon;
    if (lon > box[2]!) box[2] = lon;
    if (lat < box[1]!) box[1] = lat;
    if (lat > box[3]!) box[3] = lat;
  };
  const chunks: string[] = [];
  let points = 0;
  let lines = 0;
  let areas = 0;
  features.forEach((f, idx) => {
    const p = f.properties;
    const g = f.geometry;
    const i = idx + 1;
    if (g.type === "Point") {
      extend(g.coordinates);
      points++;
      chunks.push(
        `    {"type":"Feature","properties":{"id":${str(p.id)},"name":${str(p.name ?? p.id)},` +
          `"area":${str(p.area ?? "unknown")}},"geometry":{"type":"Point","coordinates":${coord(g.coordinates)}}}`,
      );
    } else if (g.type === "LineString") {
      g.coordinates.forEach(extend);
      lines++;
      const dist = typeof p.distance_km === "number" ? p.distance_km : 0;
      const dur = typeof p.duration_min === "number" ? p.duration_min.toFixed(1) : "null";
      chunks.push(
        `    {"type":"Feature","properties":{"id":${str(p.id ?? `edge_${i}`)},` +
          `"area":${str(p.area ?? "unknown")},` +
          `"road_class":${str(String(p.road_class ?? "street").toLowerCase())},` +
          `"travel_mode":${str(String(p.travel_mode ?? "driving").toLowerCase())},` +
          `"highway":${str(p.highway ?? "Extracted Road")},"from":${str(p.from ?? "")},` +
          `"to":${str(p.to ?? "")},"from_id":${strOrNull(p.from_id)},"to_id":${strOrNull(p.to_id)},` +
          `"distance_km":${dist.toFixed(3)},"duration_min":${dur},` +
          `"duration":${str(p.duration ?? "estimated")},"delay_level":${str(p.delay_level ?? "UNKNOWN")}},` +
          `"geometry":{"type":"LineString","coordinates":[${coords(g.coordinates)}]}}`,
      );
    } else {
      g.coordinates.forEach((ring) => ring.forEach(extend));
      areas++;
      const rings = g.coordinates.map((ring) => `[${coords(ring)}]`).join(",");
      chunks.push(
        `    {"type":"Feature","properties":{"id":${str(p.id ?? `area_${i}`)},` +
          `"name":${str(p.name ?? p.id ?? `area_${i}`)},"area":${str(p.area ?? "unknown")},` +
          `"terrain":${str(p.terrain ?? "unknown")}},"geometry":{"type":"Polygon","coordinates":[${rings}]}}`,
      );
    }
  });
  const text = [
    "{",
    '  "type": "FeatureCollection",',
    `  "bbox": [${box.map((v) => v.toFixed(6)).join(", ")}],`,
    '  "metadata": {',
    '    "crs": "EPSG:4326",',
    '    "layers": ["driving", "walking", "paths"]',
    "  },",
    '  "features": [',
    chunks.join(",\n"),
    "  ]",
    "}",
  ].join("\n");
  return { text, points, lines, areas };
}

// ---- Routing (same rules as pathfinder.lua for labelled legs) ----

export type TravelMode = "all" | "driving" | "walking";

interface Edge {
  readonly id: string;
  readonly to: string;
  readonly highway: string;
  readonly distanceKm: number;
  readonly durationMin: number;
}

export interface Graph {
  readonly nodes: Set<string>;
  readonly adj: Map<string, Edge[]>;
}

export function buildGraph(features: readonly AnyFeature[], mode: TravelMode): Graph {
  const nodes = new Set<string>();
  const adj = new Map<string, Edge[]>();
  const add = (from: string, e: Edge): void => {
    const list = adj.get(from) ?? [];
    list.push(e);
    adj.set(from, list);
  };
  for (const f of features) if (f.geometry.type === "Point") nodes.add(String(f.properties.id));
  for (const f of features) {
    const p = f.properties;
    if (f.geometry.type !== "LineString" || f.geometry.coordinates.length < 2) continue;
    const edgeMode = String(p.travel_mode ?? "driving").toLowerCase();
    if (mode !== "all" && edgeMode !== mode) continue;
    if (typeof p.from_id !== "string" || typeof p.to_id !== "string") {
      throw new Error(`leg ${String(p.id)} has no from_id/to_id`);
    }
    const distanceKm = Number(p.distance_km);
    const durationMin = Number(p.duration_min);
    if (!(distanceKm >= 0) || !(durationMin >= 0)) throw new Error(`Bad edge weight on ${String(p.id)}`);
    const base = { id: String(p.id), highway: String(p.highway ?? "Extracted Road"), distanceKm, durationMin };
    nodes.add(p.from_id);
    nodes.add(p.to_id);
    add(p.from_id, { ...base, to: p.to_id });
    if (p.from_id !== p.to_id) add(p.to_id, { ...base, id: `${base.id}_rev`, to: p.from_id });
  }
  return { nodes, adj };
}

export interface Route {
  readonly totalDistanceKm: number;
  readonly totalDurationMin: number;
  readonly nodeIds: readonly string[];
  readonly edges: readonly Edge[];
}

/** Dijkstra by distance. Returns null when no path exists. */
export function shortestPath(graph: Graph, start: string, goal: string): Route | null {
  if (!graph.nodes.has(start) || !graph.nodes.has(goal)) {
    throw new Error(`Unknown node: ${graph.nodes.has(start) ? goal : start}`);
  }
  const dist = new Map<string, number>([[start, 0]]);
  const prev = new Map<string, { node: string; edge: Edge }>();
  const done = new Set<string>();
  for (;;) {
    let u: string | undefined;
    let best = Infinity;
    for (const [n, d] of dist) if (!done.has(n) && d < best) [u, best] = [n, d];
    if (u === undefined) return null;
    if (u === goal) break;
    done.add(u);
    for (const e of graph.adj.get(u) ?? []) {
      const nd = best + e.distanceKm;
      if (nd < (dist.get(e.to) ?? Infinity)) {
        dist.set(e.to, nd);
        prev.set(e.to, { node: u, edge: e });
      }
    }
  }
  const nodeIds = [goal];
  const edges: Edge[] = [];
  for (let n = goal; n !== start; ) {
    const step = prev.get(n)!;
    edges.unshift(step.edge);
    nodeIds.unshift(step.node);
    n = step.node;
  }
  return {
    totalDistanceKm: edges.reduce((s, e) => s + e.distanceKm, 0),
    totalDurationMin: edges.reduce((s, e) => s + e.durationMin, 0),
    nodeIds,
    edges,
  };
}

/** pathfinder.format_duration: "8 hrs 48 mins". */
export function formatDuration(minutes: number): string {
  if (minutes < 1) return "< 1 min";
  const total = Math.floor(minutes + 0.5);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  const unit = (n: number, w: string): string => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (hours === 0) return unit(mins, "min");
  if (mins === 0) return unit(hours, "hr");
  return `${unit(hours, "hr")} ${unit(mins, "min")}`;
}
