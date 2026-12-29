/**
 * Dartmouth Tufts Cove / Highfield Park / Albro Lake / Norris Cove zone.
 * Mirrors tufts_cove_highfield_zone.lua using RFC 7946 [lon, lat] tuples
 * and a shared spherical tangent-plane world projection (+x East, -z North).
 */

export type LonLat = readonly [lon: number, lat: number];
export type RoadClass = "street" | "alley" | "path" | "bridge";
export type TravelMode = "driving" | "walking";
export type DelayLevel = "LIGHT" | "MEDIUM" | "HEAVY" | "UNKNOWN" | "N/A";
export type PlaceType = "street" | "lake" | "park" | "cove" | "poi" | "bridge";

export interface WorldXZ {
  readonly x: number;
  readonly z: number;
}

export interface ZoneNode {
  readonly id: string;
  readonly name: string;
  readonly area: "maritimes_ns";
  readonly placeType: PlaceType;
  readonly inBlueZone: boolean;
  readonly sharedWithCorridor: boolean;
  /** RFC 7946 [longitude, latitude] */
  readonly coordinates: LonLat;
}

export interface ZoneEdge {
  readonly id: string;
  readonly area: "maritimes_ns";
  readonly roadClass: RoadClass;
  readonly travelMode: TravelMode;
  readonly highway: string;
  readonly highwayShield?: "NS-7" | "NS-111" | "NS-322";
  readonly fromId: string;
  readonly toId: string;
  readonly from: string;
  readonly to: string;
  readonly lengthM: number;
  readonly distanceKm: number;
  readonly durationMin: number;
  readonly duration: string;
  readonly delayLevel: DelayLevel;
  readonly isBridge: boolean;
  readonly roadVerified: boolean;
  /** RFC 7946 [longitude, latitude] polyline vertices */
  readonly coordinates: readonly LonLat[];
}

export interface WorldSegment {
  readonly id: string;
  readonly roadClass: RoadClass;
  readonly travelMode: TravelMode;
  readonly isBridge: boolean;
  readonly lengthM: number;
  readonly points: readonly WorldXZ[];
}

export interface RouteOptions {
  readonly travelMode?: TravelMode | "all";
  readonly weightBy?: "distanceKm" | "durationMin";
  readonly includeBridges?: boolean;
  readonly verifiedOnly?: boolean;
  readonly bidirectional?: boolean;
}

export interface GameRouteResult {
  readonly nodeIds: readonly string[];
  readonly edges: readonly ZoneEdge[];
  readonly totalDistanceKm: number;
  readonly totalLengthM: number;
  readonly totalDurationMin: number;
}

export interface GeoJsonFeature {
  readonly type: "Feature";
  readonly properties: Readonly<Record<string, string | number | boolean>>;
  readonly geometry:
    | { readonly type: "Point"; readonly coordinates: LonLat }
    | { readonly type: "LineString"; readonly coordinates: readonly LonLat[] };
}

export interface GeoJsonFeatureCollection {
  readonly type: "FeatureCollection";
  readonly bbox: readonly [number, number, number, number];
  readonly metadata: Readonly<Record<string, string>>;
  readonly features: readonly GeoJsonFeature[];
}

const EARTH_RADIUS_M = 6_371_008.8;
const DEG_TO_RAD = Math.PI / 180;
export const MIN_VERIFIED_DRIVE_M = 50;

export const ZONE_ORIGIN: Readonly<{ id: string; lat: number; lon: number }> = {
  id: "albro_lake",
  lat: 44.686269,
  lon: -63.580988,
};

export const ZONE_BBOX: readonly [number, number, number, number] = [
  -63.609365,
  44.675621,
  -63.580544,
  44.690192,
];

export const TUFTS_COVE_NODES: readonly ZoneNode[] = [
  // Shared hubs already present in bc_ab_corridor.lua (5)
  {
    id: "highfield_park_dr",
    name: "Highfield Park Drive",
    area: "maritimes_ns",
    placeType: "street",
    inBlueZone: true,
    sharedWithCorridor: true,
    coordinates: [-63.587318, 44.688967],
  },
  {
    id: "pinecrest_dr",
    name: "Pinecrest Drive",
    area: "maritimes_ns",
    placeType: "street",
    inBlueZone: true,
    sharedWithCorridor: true,
    coordinates: [-63.583306, 44.685279],
  },
  {
    id: "primrose_st",
    name: "Primrose Street",
    area: "maritimes_ns",
    placeType: "street",
    inBlueZone: true,
    sharedWithCorridor: true,
    coordinates: [-63.58389, 44.683994],
  },
  {
    id: "brule_st",
    name: "Brule Street",
    area: "maritimes_ns",
    placeType: "street",
    inBlueZone: true,
    sharedWithCorridor: true,
    coordinates: [-63.586258, 44.684029],
  },
  {
    id: "albro_lake",
    name: "Albro Lake",
    area: "maritimes_ns",
    placeType: "lake",
    inBlueZone: true,
    sharedWithCorridor: true,
    coordinates: [-63.580988, 44.686269],
  },

  // New hubs & POIs from the blue zone screenshot (9)
  {
    id: "courtney_rd",
    name: "Courtney Road",
    area: "maritimes_ns",
    placeType: "street",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.589673, 44.679316],
  },
  {
    id: "india_st",
    name: "India Street",
    area: "maritimes_ns",
    placeType: "street",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.593329, 44.675621],
  },
  {
    id: "albro_lake_rd",
    name: "Albro Lake Road",
    area: "maritimes_ns",
    placeType: "street",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.583122, 44.680295],
  },
  {
    id: "albro_lake_park",
    name: "Albro Lake Park",
    area: "maritimes_ns",
    placeType: "park",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.580544, 44.690192],
  },
  {
    id: "fans_chinese",
    name: "Fan's Chinese Restaurant",
    area: "maritimes_ns",
    placeType: "poi",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.599328, 44.684957],
  },
  {
    id: "night_barber_dartmouth",
    name: "The Night Barber Dartmouth",
    area: "maritimes_ns",
    placeType: "poi",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.59437, 44.67994],
  },
  {
    id: "ns_power_tufts_cove",
    name: "Nova Scotia Power (Tufts Cove)",
    area: "maritimes_ns",
    placeType: "poi",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.596063, 44.67656],
  },
  {
    id: "norris_cove",
    name: "Norris Cove",
    area: "maritimes_ns",
    placeType: "cove",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.605329, 44.67852],
  },
  {
    id: "mackay_bridge",
    name: "A. Murray MacKay Bridge",
    area: "maritimes_ns",
    placeType: "bridge",
    inBlueZone: false,
    sharedWithCorridor: false,
    coordinates: [-63.609365, 44.680651],
  },
];

export const TUFTS_COVE_EDGES: readonly ZoneEdge[] = [
  // Driving legs (18)
  {
    id: "courtney_middle_india_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Courtney Rd / Middle St",
    fromId: "courtney_rd",
    toId: "india_st",
    from: "Courtney Road",
    to: "India Street",
    lengthM: 550,
    distanceKm: 0.55,
    durationMin: 2,
    duration: "2 mins",
    delayLevel: "UNKNOWN",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.589673, 44.679316],
      [-63.593329, 44.675621],
    ],
  },
  {
    id: "india_albro_lake_rd_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Albro Lake Rd",
    fromId: "india_st",
    toId: "albro_lake_rd",
    from: "India Street",
    to: "Albro Lake Road",
    lengthM: 1300,
    distanceKm: 1.3,
    durationMin: 3,
    duration: "3 mins",
    delayLevel: "LIGHT",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.593329, 44.675621],
      [-63.583122, 44.680295],
    ],
  },
  {
    id: "albro_lake_rd_pinecrest_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Albro Lake Rd / Pinecrest Dr",
    fromId: "albro_lake_rd",
    toId: "pinecrest_dr",
    from: "Albro Lake Road",
    to: "Pinecrest Drive",
    lengthM: 800,
    distanceKm: 0.8,
    durationMin: 2,
    duration: "2 mins",
    delayLevel: "LIGHT",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.583122, 44.680295],
      [-63.583306, 44.685279],
    ],
  },
  {
    id: "albro_lake_rd_park_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Victoria Rd / NS-322 N / Highfield Park Dr",
    highwayShield: "NS-322",
    fromId: "albro_lake_rd",
    toId: "albro_lake_park",
    from: "Albro Lake Road",
    to: "Albro Lake Park",
    lengthM: 2200,
    distanceKm: 2.2,
    durationMin: 4,
    duration: "4 mins",
    delayLevel: "LIGHT",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.583122, 44.680295],
      [-63.580544, 44.690192],
    ],
  },
  {
    id: "albro_lake_park_highfield_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Highfield Park Dr",
    fromId: "albro_lake_park",
    toId: "highfield_park_dr",
    from: "Albro Lake Park",
    to: "Highfield Park Drive",
    lengthM: 3300,
    distanceKm: 3.3,
    durationMin: 5,
    duration: "5 mins",
    delayLevel: "LIGHT",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.580544, 44.690192],
      [-63.587318, 44.688967],
    ],
  },
  {
    id: "courtney_highfield_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Highfield Park Dr",
    fromId: "courtney_rd",
    toId: "highfield_park_dr",
    from: "Courtney Road",
    to: "Highfield Park Drive",
    lengthM: 1700,
    distanceKm: 1.7,
    durationMin: 3,
    duration: "3 mins",
    delayLevel: "UNKNOWN",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.589673, 44.679316],
      [-63.587318, 44.688967],
    ],
  },
  {
    id: "fans_night_barber_trunk7_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Windmill Rd / Nova Scotia Trunk 7 E",
    highwayShield: "NS-7",
    fromId: "fans_chinese",
    toId: "night_barber_dartmouth",
    from: "Fan's Chinese Restaurant",
    to: "The Night Barber Dartmouth",
    lengthM: 1600,
    distanceKm: 1.6,
    durationMin: 4,
    duration: "4 mins",
    delayLevel: "UNKNOWN",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.599328, 44.684957],
      [-63.59437, 44.67994],
    ],
  },
  {
    id: "norris_cove_courtney_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Nootka Ave / Windmill Rd / NS Trunk 7 E",
    highwayShield: "NS-7",
    fromId: "norris_cove",
    toId: "courtney_rd",
    from: "Norris Cove",
    to: "Courtney Road",
    lengthM: 1900,
    distanceKm: 1.9,
    durationMin: 5,
    duration: "5 mins",
    delayLevel: "UNKNOWN",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.605329, 44.67852],
      [-63.589673, 44.679316],
    ],
  },
  {
    id: "mackay_bridge_highfield_drive",
    area: "maritimes_ns",
    roadClass: "bridge",
    travelMode: "driving",
    highway: "A. Murray MacKay Bridge / Hwy 111 S",
    highwayShield: "NS-111",
    fromId: "mackay_bridge",
    toId: "highfield_park_dr",
    from: "A. Murray MacKay Bridge",
    to: "Highfield Park Drive",
    lengthM: 3000,
    distanceKm: 3.0,
    durationMin: 4,
    duration: "4 mins",
    delayLevel: "LIGHT",
    isBridge: true,
    roadVerified: true,
    coordinates: [
      [-63.609365, 44.680651],
      [-63.587318, 44.688967],
    ],
  },
  {
    id: "primrose_albro_lake_rd_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Primrose St / Victoria Rd / NS-322 S",
    highwayShield: "NS-322",
    fromId: "primrose_st",
    toId: "albro_lake_rd",
    from: "Primrose Street",
    to: "Albro Lake Road",
    lengthM: 850,
    distanceKm: 0.85,
    durationMin: 2,
    duration: "2 mins",
    delayLevel: "LIGHT",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.58389, 44.683994],
      [-63.583122, 44.680295],
    ],
  },
  {
    id: "night_barber_courtney_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Windmill Rd / Nova Scotia Trunk 7 W & E",
    highwayShield: "NS-7",
    fromId: "night_barber_dartmouth",
    toId: "courtney_rd",
    from: "The Night Barber Dartmouth",
    to: "Courtney Road",
    lengthM: 2900,
    distanceKm: 2.9,
    durationMin: 5,
    duration: "5 mins",
    delayLevel: "LIGHT",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.59437, 44.67994],
      [-63.589673, 44.679316],
    ],
  },
  {
    id: "fans_highfield_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Highfield Park Dr",
    fromId: "fans_chinese",
    toId: "highfield_park_dr",
    from: "Fan's Chinese Restaurant",
    to: "Highfield Park Drive",
    lengthM: 2700,
    distanceKm: 2.7,
    durationMin: 5,
    duration: "5 mins",
    delayLevel: "LIGHT",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.599328, 44.684957],
      [-63.587318, 44.688967],
    ],
  },
  {
    id: "brule_courtney_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Primrose St",
    fromId: "brule_st",
    toId: "courtney_rd",
    from: "Brule Street",
    to: "Courtney Road",
    lengthM: 950,
    distanceKm: 0.95,
    durationMin: 3,
    duration: "3 mins",
    delayLevel: "UNKNOWN",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.586258, 44.684029],
      [-63.589673, 44.679316],
    ],
  },
  {
    id: "fans_norris_cove_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Nootka Ave",
    fromId: "fans_chinese",
    toId: "norris_cove",
    from: "Fan's Chinese Restaurant",
    to: "Norris Cove",
    lengthM: 1000,
    distanceKm: 1.0,
    durationMin: 3,
    duration: "3 mins",
    delayLevel: "UNKNOWN",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.599328, 44.684957],
      [-63.605329, 44.67852],
    ],
  },
  {
    id: "courtney_catherine_albro_rd_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Catherine St / Albro Lake Rd",
    fromId: "courtney_rd",
    toId: "albro_lake_rd",
    from: "Courtney Road",
    to: "Albro Lake Road",
    lengthM: 750,
    distanceKm: 0.75,
    durationMin: 2,
    duration: "2 mins",
    delayLevel: "UNKNOWN",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.589673, 44.679316],
      [-63.583122, 44.680295],
    ],
  },
  {
    id: "nspower_sunnydale_india_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Sunnydale Ave",
    fromId: "ns_power_tufts_cove",
    toId: "india_st",
    from: "Nova Scotia Power (Tufts Cove)",
    to: "India Street",
    lengthM: 450,
    distanceKm: 0.45,
    durationMin: 1,
    duration: "1 min",
    delayLevel: "UNKNOWN",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.596063, 44.67656],
      [-63.593329, 44.675621],
    ],
  },
  {
    id: "nspower_night_barber_trunk7_drive",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "driving",
    highway: "Windmill Rd / Nova Scotia Trunk 7 W",
    highwayShield: "NS-7",
    fromId: "ns_power_tufts_cove",
    toId: "night_barber_dartmouth",
    from: "Nova Scotia Power (Tufts Cove)",
    to: "The Night Barber Dartmouth",
    lengthM: 240,
    distanceKm: 0.24,
    durationMin: 1,
    duration: "1 min",
    delayLevel: "LIGHT",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.596063, 44.67656],
      [-63.59437, 44.67994],
    ],
  },
  {
    id: "mackay_bridge_norris_cove_drive",
    area: "maritimes_ns",
    roadClass: "bridge",
    travelMode: "driving",
    highway: "A. Murray MacKay Bridge / Hwy 111 S",
    highwayShield: "NS-111",
    fromId: "mackay_bridge",
    toId: "norris_cove",
    from: "A. Murray MacKay Bridge",
    to: "Norris Cove",
    lengthM: 2300,
    distanceKm: 2.3,
    durationMin: 5,
    duration: "5 mins",
    delayLevel: "UNKNOWN",
    isBridge: true,
    roadVerified: true,
    coordinates: [
      [-63.609365, 44.680651],
      [-63.605329, 44.67852],
    ],
  },

  // Walking legs (2)
  {
    id: "albro_lake_park_walk",
    area: "maritimes_ns",
    roadClass: "path",
    travelMode: "walking",
    highway: "Primrose St",
    fromId: "albro_lake",
    toId: "albro_lake_park",
    from: "Albro Lake",
    to: "Albro Lake Park",
    lengthM: 650,
    distanceKm: 0.65,
    durationMin: 9,
    duration: "9 mins",
    delayLevel: "N/A",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.580988, 44.686269],
      [-63.580544, 44.690192],
    ],
  },
  {
    id: "albro_lake_rd_lake_walk",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "walking",
    highway: "Albro Lake Rd / Pinecrest Dr",
    fromId: "albro_lake_rd",
    toId: "albro_lake",
    from: "Albro Lake Road",
    to: "Albro Lake",
    lengthM: 950,
    distanceKm: 0.95,
    durationMin: 14,
    duration: "14 mins",
    delayLevel: "N/A",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.583122, 44.680295],
      [-63.580988, 44.686269],
    ],
  },
];

/** Projects WGS84 (lat, lon) into game meters (+x East, -z North). */
export function latLonToWorldXZ(
  lat: number,
  lon: number,
  originLat: number = ZONE_ORIGIN.lat,
  originLon: number = ZONE_ORIGIN.lon,
): WorldXZ {
  const x =
    (lon - originLon) * DEG_TO_RAD * Math.cos(originLat * DEG_TO_RAD) * EARTH_RADIUS_M;
  const z = -(lat - originLat) * DEG_TO_RAD * EARTH_RADIUS_M;
  return { x, z };
}

/** Converts an edge's RFC 7946 coordinates to local game-world (x, z) meters. */
export function edgeToWorldSegment(edge: ZoneEdge): WorldSegment {
  return {
    id: edge.id,
    roadClass: edge.roadClass,
    travelMode: edge.travelMode,
    isBridge: edge.isBridge,
    lengthM: edge.lengthM,
    points: edge.coordinates.map(([lon, lat]) => latLonToWorldXZ(lat, lon)),
  };
}

/** Exports the zone as an RFC 7946 GeoJSON FeatureCollection. */
export function toGeoJsonFeatureCollection(): GeoJsonFeatureCollection {
  const pointFeatures: GeoJsonFeature[] = TUFTS_COVE_NODES.map((node) => ({
    type: "Feature",
    properties: {
      id: node.id,
      name: node.name,
      area: node.area,
      place_type: node.placeType,
      in_blue_zone: node.inBlueZone,
    },
    geometry: { type: "Point", coordinates: node.coordinates },
  }));

  const lineFeatures: GeoJsonFeature[] = TUFTS_COVE_EDGES.map((edge) => {
    const props: Record<string, string | number | boolean> = {
      id: edge.id,
      area: edge.area,
      road_class: edge.roadClass,
      travel_mode: edge.travelMode,
      highway: edge.highway,
      from_id: edge.fromId,
      to_id: edge.toId,
      from: edge.from,
      to: edge.to,
      length_m: edge.lengthM,
      distance_km: edge.distanceKm,
      duration_min: edge.durationMin,
      duration: edge.duration,
      delay_level: edge.delayLevel,
      is_bridge: edge.isBridge,
      road_verified: edge.roadVerified,
    };
    if (edge.highwayShield !== undefined) {
      props.highway_shield = edge.highwayShield;
    }
    return {
      type: "Feature",
      properties: props,
      geometry: { type: "LineString", coordinates: edge.coordinates },
    };
  });

  return {
    type: "FeatureCollection",
    bbox: ZONE_BBOX,
    metadata: {
      crs: "EPSG:4326",
      zone_id: "dartmouth_tufts_cove_blue_zone",
      source_note:
        "Maps route anchors (Dec 28, 2026); LineStrings are hub-to-hub schematic legs.",
    },
    features: [...pointFeatures, ...lineFeatures],
  };
}

interface HeapItem {
  readonly id: string;
  readonly cost: number;
}

class MinHeap {
  private readonly items: HeapItem[] = [];

  push(item: HeapItem): void {
    this.items.push(item);
    let idx = this.items.length - 1;
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      const pItem = this.items[parent];
      const cItem = this.items[idx];
      if (!pItem || !cItem || pItem.cost <= cItem.cost) {
        break;
      }
      this.items[parent] = cItem;
      this.items[idx] = pItem;
      idx = parent;
    }
  }

  pop(): HeapItem | undefined {
    const first = this.items[0];
    const last = this.items.pop();
    if (this.items.length === 0 || last === undefined) {
      return first;
    }
    this.items[0] = last;
    let idx = 0;
    while (true) {
      const left = idx * 2 + 1;
      const right = left + 1;
      let smallest = idx;
      const lItem = this.items[left];
      const rItem = this.items[right];
      const sItem = this.items[smallest];
      if (lItem !== undefined && sItem !== undefined && lItem.cost < sItem.cost) {
        smallest = left;
      }
      const nextS = this.items[smallest];
      if (rItem !== undefined && nextS !== undefined && rItem.cost < nextS.cost) {
        smallest = right;
      }
      if (smallest === idx) {
        break;
      }
      const cur = this.items[idx];
      const target = this.items[smallest];
      if (cur === undefined || target === undefined) {
        break;
      }
      this.items[idx] = target;
      this.items[smallest] = cur;
      idx = smallest;
    }
    return first;
  }
}

interface AdjEntry {
  readonly nextId: string;
  readonly edge: ZoneEdge;
}

/** Runs Dijkstra shortest/fastest routing over TUFTS_COVE_EDGES. */
export function findShortestPath(
  startId: string,
  goalId: string,
  options: RouteOptions = {},
): GameRouteResult | null {
  const knownIds = new Set(TUFTS_COVE_NODES.map((n) => n.id));
  if (!knownIds.has(startId) || !knownIds.has(goalId)) {
    return null;
  }
  if (startId === goalId) {
    return {
      nodeIds: [startId],
      edges: [],
      totalDistanceKm: 0,
      totalLengthM: 0,
      totalDurationMin: 0,
    };
  }

  const {
    travelMode = "all",
    weightBy = "distanceKm",
    includeBridges = true,
    verifiedOnly = false,
    bidirectional = true,
  } = options;

  const adj = new Map<string, AdjEntry[]>();
  const addAdj = (u: string, v: string, edge: ZoneEdge): void => {
    const list = adj.get(u);
    if (list !== undefined) {
      list.push({ nextId: v, edge });
    } else {
      adj.set(u, [{ nextId: v, edge }]);
    }
  };

  for (const edge of TUFTS_COVE_EDGES) {
    if (travelMode !== "all" && edge.travelMode !== travelMode) {
      continue;
    }
    if (!includeBridges && edge.isBridge) {
      continue;
    }
    if (verifiedOnly && (!edge.roadVerified || edge.lengthM < MIN_VERIFIED_DRIVE_M)) {
      continue;
    }
    addAdj(edge.fromId, edge.toId, edge);
    if (bidirectional && edge.fromId !== edge.toId) {
      addAdj(edge.toId, edge.fromId, edge);
    }
  }

  const dist = new Map<string, number>([[startId, 0]]);
  const prevNode = new Map<string, string>();
  const prevEdge = new Map<string, ZoneEdge>();
  const heap = new MinHeap();
  heap.push({ id: startId, cost: 0 });

  while (true) {
    const current = heap.pop();
    if (current === undefined) {
      break;
    }
    const recorded = dist.get(current.id);
    if (recorded === undefined || current.cost > recorded) {
      continue;
    }
    if (current.id === goalId) {
      break;
    }
    const neighbors = adj.get(current.id);
    if (neighbors === undefined) {
      continue;
    }
    for (const { nextId, edge } of neighbors) {
      const weight = weightBy === "durationMin" ? edge.durationMin : edge.distanceKm;
      const alt = current.cost + weight;
      const best = dist.get(nextId);
      if (best === undefined || alt < best) {
        dist.set(nextId, alt);
        prevNode.set(nextId, current.id);
        prevEdge.set(nextId, edge);
        heap.push({ id: nextId, cost: alt });
      }
    }
  }

  if (!dist.has(goalId)) {
    return null;
  }

  const nodeIds: string[] = [];
  const edges: ZoneEdge[] = [];
  let cursor: string | undefined = goalId;
  while (cursor !== undefined) {
    nodeIds.push(cursor);
    const edge = prevEdge.get(cursor);
    if (edge !== undefined) {
      edges.push(edge);
    }
    cursor = prevNode.get(cursor);
  }
  nodeIds.reverse();
  edges.reverse();

  return {
    nodeIds,
    edges,
    totalDistanceKm: edges.reduce((sum, e) => sum + e.distanceKm, 0),
    totalLengthM: edges.reduce((sum, e) => sum + e.lengthM, 0),
    totalDurationMin: edges.reduce((sum, e) => sum + e.durationMin, 0),
  };
}
