/**
 * Cinder Quay: a made-up waterfront district in the made-up harbour city of
 * Port Varrow, for GTA YYC. Nothing here is traced from a real place: the
 * streets, landmarks and names are invented, and positions are local game
 * metres (x east, y north from the district's south-west corner), not
 * longitude/latitude.
 */
export type Pt = readonly [number, number];

export interface QuayHub {
  readonly id: string;
  readonly name: string;
  readonly at: Pt;
  readonly kind: "junction" | "landmark";
  readonly note?: string;
}

export interface QuayLeg {
  readonly id: string;
  readonly name: string;
  readonly from: string;
  readonly to: string;
  readonly mode: "driving" | "walking";
  /** Bends between the two hubs, if the street is not straight. */
  readonly via?: readonly Pt[];
}

export interface QuayArea {
  readonly id: string;
  readonly name: string;
  readonly kind: "water" | "yard" | "pier" | "lot";
  readonly ring: readonly Pt[];
}

export interface QuayActivity {
  readonly id: string;
  readonly name: string;
  readonly kind: "race" | "delivery" | "collectible";
  /** Hubs in order; a race ends where it starts. */
  readonly stops: readonly string[];
  readonly reward: string;
}

export const DISTRICT = { name: "Cinder Quay", city: "Port Varrow", width: 800, height: 600 } as const;

export const HUBS: readonly QuayHub[] = [
  { id: "quay_w", name: "Quay St & Spur Rd", at: [150, 170], kind: "junction" },
  { id: "quay_mid", name: "Quay St & Ballast Ave", at: [330, 170], kind: "junction" },
  { id: "quay_e", name: "Quay St & Dock Rd", at: [620, 170], kind: "junction" },
  { id: "tinker_w", name: "Tinker Ln & Spur Rd", at: [150, 330], kind: "junction" },
  { id: "tinker_mid", name: "Tinker Ln & Ballast Ave", at: [330, 330], kind: "junction" },
  { id: "tinker_e", name: "Tinker Ln & Dock Rd", at: [620, 330], kind: "junction" },
  { id: "spur_n", name: "Spur Rd north end", at: [150, 560], kind: "junction" },
  { id: "ballast_n", name: "Ballast Ave & Kiln St", at: [330, 520], kind: "junction" },
  { id: "kiln_e", name: "Kiln St & Dock Rd", at: [620, 520], kind: "junction" },
  { id: "dock_mid", name: "Dock Rd & Rivet Way", at: [620, 430], kind: "junction" },
  { id: "bridge_w", name: "Varrow Lift Bridge (west)", at: [680, 330], kind: "junction" },
  { id: "east_bank", name: "East Bank", at: [780, 330], kind: "junction" },
  { id: "grain_elevator", name: "Old Varrow Grain Elevator", at: [150, 450], kind: "landmark" },
  { id: "fish_market", name: "Saltline Fish Market", at: [240, 95], kind: "landmark", note: "end of Pier 3" },
  { id: "blue_kettle", name: "Blue Kettle Diner", at: [400, 345], kind: "landmark", note: "neon sign, open late" },
  { id: "rust_rivet", name: "Rust & Rivet Garage", at: [540, 430], kind: "landmark", note: "tunes the Kaiju GT-90" },
  { id: "container_yard", name: "Cinder Container Yard gate", at: [470, 250], kind: "landmark" },
  { id: "dry_dock", name: "Dry Dock 2", at: [620, 95], kind: "landmark" },
  { id: "lighthouse", name: "Breakwater Light", at: [760, 40], kind: "landmark", note: "end of the breakwater" },
];

export const LEGS: readonly QuayLeg[] = [
  { id: "quay_st_w", name: "Quay St", from: "quay_w", to: "quay_mid", mode: "driving" },
  { id: "quay_st_e", name: "Quay St", from: "quay_mid", to: "quay_e", mode: "driving" },
  { id: "tinker_ln_w", name: "Tinker Ln", from: "tinker_w", to: "tinker_mid", mode: "driving" },
  { id: "tinker_ln_e", name: "Tinker Ln", from: "tinker_mid", to: "tinker_e", mode: "driving" },
  { id: "tinker_bridge", name: "Tinker Ln", from: "tinker_e", to: "bridge_w", mode: "driving" },
  { id: "lift_bridge", name: "Varrow Lift Bridge", from: "bridge_w", to: "east_bank", mode: "driving" },
  { id: "spur_rd_s", name: "Spur Rd", from: "quay_w", to: "tinker_w", mode: "driving" },
  { id: "spur_rd_mid", name: "Spur Rd", from: "tinker_w", to: "grain_elevator", mode: "driving" },
  { id: "spur_rd_n", name: "Spur Rd", from: "grain_elevator", to: "spur_n", mode: "driving" },
  { id: "ballast_s", name: "Ballast Ave", from: "quay_mid", to: "tinker_mid", mode: "driving" },
  { id: "ballast_n_leg", name: "Ballast Ave", from: "tinker_mid", to: "ballast_n", mode: "driving" },
  { id: "kiln_st_w", name: "Kiln St", from: "spur_n", to: "ballast_n", mode: "driving", via: [[240, 545]] },
  { id: "kiln_st_e", name: "Kiln St", from: "ballast_n", to: "kiln_e", mode: "driving" },
  { id: "dock_rd_s", name: "Dock Rd", from: "quay_e", to: "tinker_e", mode: "driving" },
  { id: "dock_rd_mid", name: "Dock Rd", from: "tinker_e", to: "dock_mid", mode: "driving" },
  { id: "dock_rd_n", name: "Dock Rd", from: "dock_mid", to: "kiln_e", mode: "driving" },
  { id: "kettle_lot", name: "Blue Kettle lot", from: "tinker_mid", to: "blue_kettle", mode: "driving" },
  { id: "rivet_drive", name: "Rivet Way", from: "dock_mid", to: "rust_rivet", mode: "driving" },
  { id: "yard_gate", name: "Yard Rd", from: "quay_e", to: "container_yard", mode: "driving", via: [[540, 210]] },
  { id: "dry_dock_rd", name: "Dry Dock Rd", from: "quay_e", to: "dry_dock", mode: "driving" },
  { id: "pier_3", name: "Pier 3 boardwalk", from: "quay_w", to: "fish_market", mode: "walking", via: [[200, 130]] },
  { id: "breakwater", name: "Breakwater walk", from: "dry_dock", to: "lighthouse", mode: "walking", via: [[690, 70]] },
];

export const AREAS: readonly QuayArea[] = [
  { id: "harbour", name: "Varrow Harbour", kind: "water",
    ring: [[0, 0], [800, 0], [800, 140], [700, 140], [700, 60], [560, 60], [560, 130], [0, 130], [0, 0]] },
  { id: "channel", name: "Cinder Channel", kind: "water",
    ring: [[700, 140], [800, 140], [800, 600], [740, 600], [720, 400], [710, 260], [700, 140]] },
  { id: "pier_3_deck", name: "Pier 3", kind: "pier",
    ring: [[185, 130], [215, 130], [270, 70], [270, 60], [215, 60], [185, 120], [185, 130]] },
  { id: "breakwater_wall", name: "Breakwater", kind: "pier",
    ring: [[640, 80], [700, 75], [770, 30], [775, 45], [705, 90], [640, 92], [640, 80]] },
  { id: "container_yard_area", name: "Cinder Container Yard", kind: "yard",
    ring: [[400, 195], [600, 195], [600, 305], [400, 305], [400, 195]] },
  { id: "kettle_parking", name: "Blue Kettle lot", kind: "lot",
    ring: [[360, 340], [450, 340], [450, 395], [360, 395], [360, 340]] },
];

export const ACTIVITIES: readonly QuayActivity[] = [
  { id: "quay_sprint", name: "Quay Sprint (street race)", kind: "race",
    stops: ["quay_w", "quay_mid", "quay_e", "tinker_e", "tinker_mid", "tinker_w", "quay_w"],
    reward: "Kaiju GT-90 body kit" },
  { id: "kiln_loop", name: "Kiln Loop (street race)", kind: "race",
    stops: ["tinker_mid", "ballast_n", "kiln_e", "dock_mid", "tinker_e", "tinker_mid"],
    reward: "nitro tank" },
  { id: "parts_run", name: "Parts Run", kind: "delivery",
    stops: ["container_yard", "rust_rivet"], reward: "garage unlock: Rust & Rivet" },
  { id: "late_order", name: "Late Order", kind: "delivery",
    stops: ["fish_market", "blue_kettle"], reward: "cash + diner discount" },
  { id: "neon_signs", name: "Neon Signs", kind: "collectible",
    stops: ["blue_kettle", "grain_elevator", "lighthouse", "dry_dock", "east_bank"],
    reward: "neon underglow for the Kaiju GT-90" },
];

/** The district's own car (made up). */
export const KAIJU_GT90 = {
  name: "Kaiju GT-90",
  style: "fictional 90s twin-turbo sports coupe, pop-up headlights",
  topSpeedKmh: 268,
  unlock: "win the Quay Sprint, then finish the Parts Run",
} as const;

const hubById = new Map(HUBS.map((h) => [h.id, h]));

export function hub(id: string): QuayHub {
  const h = hubById.get(id);
  if (!h) throw new Error(`unknown hub ${id}`);
  return h;
}

export function legPoints(l: QuayLeg): Pt[] {
  return [hub(l.from).at, ...(l.via ?? []), hub(l.to).at];
}

export function legLength(l: QuayLeg): number {
  const ps = legPoints(l);
  let m = 0;
  for (let i = 1; i < ps.length; i++) {
    const a = ps[i - 1]!, b = ps[i]!;
    m += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return m;
}

/** Walking may use every leg; driving only driving legs. Legs go both ways. */
export function shortestPath(from: string, to: string, mode: "driving" | "walking") {
  const adj = new Map<string, { to: string; leg: QuayLeg; m: number }[]>();
  for (const l of LEGS) {
    if (mode === "driving" && l.mode !== "driving") continue;
    const m = legLength(l);
    for (const [a, b] of [[l.from, l.to], [l.to, l.from]] as const) {
      const list = adj.get(a) ?? [];
      list.push({ to: b, leg: l, m });
      adj.set(a, list);
    }
  }
  const dist = new Map<string, number>([[from, 0]]);
  const prev = new Map<string, { hub: string; leg: QuayLeg }>();
  const done = new Set<string>();
  while (true) {
    let cur: string | undefined;
    for (const [k, d] of dist) if (!done.has(k) && (cur === undefined || d < dist.get(cur)!)) cur = k;
    if (cur === undefined) return undefined;
    if (cur === to) break;
    done.add(cur);
    for (const e of adj.get(cur) ?? []) {
      const nd = dist.get(cur)! + e.m;
      if (nd < (dist.get(e.to) ?? Infinity)) { dist.set(e.to, nd); prev.set(e.to, { hub: cur, leg: e.leg }); }
    }
  }
  const legs: QuayLeg[] = [];
  for (let at = to; at !== from; ) { const p = prev.get(at)!; legs.unshift(p.leg); at = p.hub; }
  return { metres: Math.round(dist.get(to)!), legs: legs.map((l) => l.id) };
}

/** Length of an activity in metres, driving between stops (walking for delivery/collectible if needed). */
export function activityMetres(a: QuayActivity): number {
  let m = 0;
  for (let i = 1; i < a.stops.length; i++) {
    const r = shortestPath(a.stops[i - 1]!, a.stops[i]!, a.kind === "race" ? "driving" : "walking");
    if (!r) throw new Error(`${a.id}: no route ${a.stops[i - 1]} -> ${a.stops[i]}`);
    m += r.metres;
  }
  return m;
}

// ---- SVG map (deterministic: same data, same bytes) ----
const S = 1.1; // px per metre
const PAD = 20;
const px = (p: Pt): string => `${(PAD + p[0] * S).toFixed(1)},${(PAD + (DISTRICT.height - p[1]) * S).toFixed(1)}`;
const esc = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function renderQuaySvg(): string {
  const w = (PAD * 2 + DISTRICT.width * S).toFixed(0);
  const h = (PAD * 2 + DISTRICT.height * S).toFixed(0);
  const fill: Record<QuayArea["kind"], string> = { water: "#7fb3d5", yard: "#d5c4a1", pier: "#a0866b", lot: "#c9c9c9" };
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="sans-serif">`,
    `  <rect width="${w}" height="${h}" fill="#ecebe4"/>`,
    ...AREAS.map((a) => `  <polygon points="${a.ring.map(px).join(" ")}" fill="${fill[a.kind]}" stroke="#555" stroke-width="0.8"><title>${esc(a.name)}</title></polygon>`),
    ...LEGS.map((l) => l.mode === "driving"
      ? `  <polyline points="${legPoints(l).map(px).join(" ")}" fill="none" stroke="#5a5a5a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><title>${esc(l.name)}</title></polyline>`
      : `  <polyline points="${legPoints(l).map(px).join(" ")}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"><title>${esc(l.name)}</title></polyline>`),
    ...HUBS.filter((x) => x.kind === "landmark").map((x) =>
      `  <circle cx="${px(x.at).split(",")[0]}" cy="${px(x.at).split(",")[1]}" r="6" fill="#e0457b" stroke="#fff" stroke-width="2"/><text x="${(PAD + x.at[0] * S + (x.at[0] > 700 ? -9 : 9)).toFixed(1)}" y="${(PAD + (DISTRICT.height - x.at[1]) * S - 8).toFixed(1)}" text-anchor="${x.at[0] > 700 ? "end" : "start"}" font-size="12" fill="#222" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(x.name)}</text>`),
    `  <text x="${PAD + 8}" y="${PAD + 18}" font-size="18" font-weight="bold" fill="#222">${DISTRICT.name}, ${DISTRICT.city} (fictional)</text>`,
    `  <line x1="${PAD + 8}" y1="${PAD + 34}" x2="${(PAD + 8 + 100 * S).toFixed(1)}" y2="${PAD + 34}" stroke="#222" stroke-width="3"/><text x="${(PAD + 14 + 100 * S).toFixed(1)}" y="${PAD + 38}" font-size="12">100 m</text>`,
    "</svg>",
    "",
  ];
  return out.join("\n");
}
