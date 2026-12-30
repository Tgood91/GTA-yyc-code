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
    | { readonly type: "LineString"; readonly coordinates: readonly LonLat[] }
    | { readonly type: "Polygon"; readonly coordinates: readonly (readonly LonLat[])[] };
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
  -63.579785,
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
  // Added from the Dec 29, 2026 photos (Mapbox geocoding): 7 hubs
  {
    id: "hfx_explosion_cannon",
    name: "Halifax Explosion Artifact - Cannon",
    area: "maritimes_ns",
    placeType: "poi",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.579785, 44.683392],
  },
  {
    id: "jason_maccullough_entrance",
    name: "Jason MacCullough Park (Pinecrest Dr entrance)",
    area: "maritimes_ns",
    placeType: "park",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.585858, 44.68602],
  },
  {
    id: "true_north_cres",
    name: "True North Crescent",
    area: "maritimes_ns",
    placeType: "street",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.5835, 44.689203],
  },
  {
    id: "mac_trail_fork_east",
    name: "MacCullough trail fork (to 4 Franklyn Ct)",
    area: "maritimes_ns",
    placeType: "park",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.585952, 44.687795],
  },
  {
    id: "mac_trail_fork_west",
    name: "MacCullough trail fork (to Joseph Young St)",
    area: "maritimes_ns",
    placeType: "park",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.586489, 44.687025],
  },
  {
    id: "franklyn_ct_trail_end",
    name: "4 Franklyn Court (trail end, parking lot)",
    area: "maritimes_ns",
    placeType: "poi",
    inBlueZone: true,
    sharedWithCorridor: false,
    coordinates: [-63.584892, 44.687538],
  },
  {
    id: "joseph_young_st",
    name: "Joseph Young Street",
    area: "maritimes_ns",
    placeType: "street",
    inBlueZone: true,
    sharedWithCorridor: true,
    coordinates: [-63.587624, 44.686812],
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
  // Added from the Dec 29, 2026 photos (Mapbox walking directions): 7 legs
  {
    id: "mac_trail_north_walk",
    area: "maritimes_ns",
    roadClass: "path",
    travelMode: "walking",
    highway: "Jason MacCullough Memorial Park Trail",
    fromId: "true_north_cres",
    toId: "mac_trail_fork_east",
    from: "True North Crescent",
    to: "MacCullough trail fork (to 4 Franklyn Ct)",
    lengthM: 270,
    distanceKm: 0.27,
    durationMin: 3.2,
    duration: "3 mins",
    delayLevel: "N/A",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.5835, 44.689203],
      [-63.583825, 44.688947],
      [-63.583861, 44.688926],
      [-63.583892, 44.688915],
      [-63.583952, 44.688902],
      [-63.583998, 44.688897],
      [-63.584045, 44.688896],
      [-63.584092, 44.688901],
      [-63.584137, 44.688912],
      [-63.584349, 44.688852],
      [-63.58443, 44.688829],
      [-63.584525, 44.688793],
      [-63.584594, 44.688763],
      [-63.584706, 44.688723],
      [-63.584961, 44.688687],
      [-63.585053, 44.688676],
      [-63.585355, 44.688589],
      [-63.585395, 44.688535],
      [-63.585652, 44.688307],
      [-63.585776, 44.688189],
      [-63.585888, 44.68794],
      [-63.585952, 44.687795],
    ],
  },
  {
    id: "mac_trail_mid_walk",
    area: "maritimes_ns",
    roadClass: "path",
    travelMode: "walking",
    highway: "Jason MacCullough Memorial Park Trail",
    fromId: "mac_trail_fork_east",
    toId: "mac_trail_fork_west",
    from: "MacCullough trail fork (to 4 Franklyn Ct)",
    to: "MacCullough trail fork (to Joseph Young St)",
    lengthM: 96,
    distanceKm: 0.096,
    durationMin: 1.1,
    duration: "1 min",
    delayLevel: "N/A",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.585952, 44.687795],
      [-63.586056, 44.687612],
      [-63.586127, 44.687464],
      [-63.586245, 44.687312],
      [-63.58636, 44.687163],
      [-63.586489, 44.687025],
    ],
  },
  {
    id: "mac_trail_south_walk",
    area: "maritimes_ns",
    roadClass: "path",
    travelMode: "walking",
    highway: "Jason MacCullough Memorial Park Trail",
    fromId: "mac_trail_fork_west",
    toId: "jason_maccullough_entrance",
    from: "MacCullough trail fork (to Joseph Young St)",
    to: "Jason MacCullough Park (Pinecrest Dr entrance)",
    lengthM: 151,
    distanceKm: 0.151,
    durationMin: 1.8,
    duration: "2 mins",
    delayLevel: "N/A",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.586489, 44.687025],
      [-63.586401, 44.687007],
      [-63.586281, 44.686967],
      [-63.586197, 44.686933],
      [-63.586149, 44.686889],
      [-63.586113, 44.686843],
      [-63.586058, 44.686732],
      [-63.585992, 44.686599],
      [-63.58558, 44.686204],
      [-63.585771, 44.686093],
      [-63.585858, 44.68602],
    ],
  },
  {
    id: "mac_trail_franklyn_walk",
    area: "maritimes_ns",
    roadClass: "path",
    travelMode: "walking",
    highway: "Jason MacCullough Memorial Park Trail",
    fromId: "mac_trail_fork_east",
    toId: "franklyn_ct_trail_end",
    from: "MacCullough trail fork (to 4 Franklyn Ct)",
    to: "4 Franklyn Court (trail end, parking lot)",
    lengthM: 99,
    distanceKm: 0.099,
    durationMin: 1.6,
    duration: "2 mins",
    delayLevel: "N/A",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.585952, 44.687795],
      [-63.58582, 44.68778],
      [-63.585773, 44.687795],
      [-63.585683, 44.687802],
      [-63.585665, 44.687772],
      [-63.585636, 44.687732],
      [-63.58559, 44.68772],
      [-63.585537, 44.687732],
      [-63.585491, 44.687748],
      [-63.585407, 44.687765],
      [-63.58523, 44.687745],
      [-63.585166, 44.68771],
      [-63.585036, 44.687637],
      [-63.584941, 44.687569],
      [-63.584892, 44.687538],
    ],
  },
  {
    id: "joseph_young_trail_walk",
    area: "maritimes_ns",
    roadClass: "path",
    travelMode: "walking",
    highway: "Joseph Young St / Jason MacCullough Memorial Park Trail",
    fromId: "joseph_young_st",
    toId: "mac_trail_fork_west",
    from: "Joseph Young Street",
    to: "MacCullough trail fork (to Joseph Young St)",
    lengthM: 121,
    distanceKm: 0.121,
    durationMin: 1.4,
    duration: "1 min",
    delayLevel: "N/A",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.587624, 44.686812],
      [-63.587448, 44.686972],
      [-63.587427, 44.68699],
      [-63.587414, 44.687008],
      [-63.587146, 44.687223],
      [-63.587047, 44.687265],
      [-63.586634, 44.687056],
      [-63.586489, 44.687025],
    ],
  },
  {
    id: "park_pinecrest_walk",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "walking",
    highway: "Pinecrest Dr",
    fromId: "jason_maccullough_entrance",
    toId: "pinecrest_dr",
    from: "Jason MacCullough Park (Pinecrest Dr entrance)",
    to: "Pinecrest Drive",
    lengthM: 253,
    distanceKm: 0.253,
    durationMin: 2.8,
    duration: "3 mins",
    delayLevel: "N/A",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.585858, 44.68602],
      [-63.585771, 44.686093],
      [-63.58558, 44.686204],
      [-63.585449, 44.686252],
      [-63.58526, 44.686263],
      [-63.585077, 44.686244],
      [-63.584912, 44.686185],
      [-63.584695, 44.686065],
      [-63.584367, 44.685883],
      [-63.584265, 44.685826],
      [-63.583306, 44.685279],
    ],
  },
  {
    id: "pinecrest_cannon_walk",
    area: "maritimes_ns",
    roadClass: "street",
    travelMode: "walking",
    highway: "Pinecrest Dr / Albro Lake Rd",
    fromId: "pinecrest_dr",
    toId: "hfx_explosion_cannon",
    from: "Pinecrest Drive",
    to: "Halifax Explosion Artifact - Cannon",
    lengthM: 367,
    distanceKm: 0.367,
    durationMin: 4.1,
    duration: "4 mins",
    delayLevel: "N/A",
    isBridge: false,
    roadVerified: true,
    coordinates: [
      [-63.583306, 44.685279],
      [-63.582799, 44.68499],
      [-63.58138, 44.684193],
      [-63.581296, 44.684146],
      [-63.581252, 44.684122],
      [-63.580413, 44.683657],
      [-63.579901, 44.683373],
      [-63.579867, 44.683354],
      [-63.579811, 44.683325],
      [-63.579764, 44.683359],
      [-63.579785, 44.683392],
    ],
  },
];

/** Terrain areas (Polygon). Traced by eye on Mapbox satellite imagery, ~10 m. */
export interface ZoneTerrain {
  readonly id: string;
  readonly name: string;
  readonly area: "maritimes_ns";
  readonly terrain: "woods";
  /** RFC 7946 polygon rings of [longitude, latitude]; the first ring is the outline */
  readonly coordinates: readonly (readonly LonLat[])[];
}

export const TUFTS_COVE_TERRAIN: readonly ZoneTerrain[] = [
  {
    id: "jason_maccullough_woods",
    name: "Jason MacCullough Park woods",
    area: "maritimes_ns",
    terrain: "woods",
    coordinates: [
      [
        [-63.586205, 44.688323],
        [-63.585615, 44.68859],
        [-63.585294, 44.688819],
        [-63.585025, 44.688952],
        [-63.584543, 44.689009],
        [-63.584221, 44.688933],
        [-63.583845, 44.688933],
        [-63.58347, 44.689124],
        [-63.583255, 44.688666],
        [-63.583684, 44.688475],
        [-63.583899, 44.688209],
        [-63.583577, 44.68798],
        [-63.583255, 44.687751],
        [-63.583148, 44.68756],
        [-63.58347, 44.687522],
        [-63.583684, 44.687675],
        [-63.584328, 44.687922],
        [-63.584918, 44.687713],
        [-63.585025, 44.687369],
        [-63.584972, 44.687064],
        [-63.584703, 44.686759],
        [-63.584435, 44.686569],
        [-63.584543, 44.686416],
        [-63.585025, 44.686454],
        [-63.585401, 44.686683],
        [-63.585508, 44.686721],
        [-63.585937, 44.686759],
        [-63.586098, 44.686912],
        [-63.586313, 44.687064],
        [-63.586474, 44.687217],
        [-63.58642, 44.687636],
        [-63.586313, 44.688094],
        [-63.586205, 44.688323],
      ],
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

  const terrainFeatures: GeoJsonFeature[] = TUFTS_COVE_TERRAIN.map((area) => ({
    type: "Feature",
    properties: { id: area.id, name: area.name, area: area.area, terrain: area.terrain },
    geometry: { type: "Polygon", coordinates: area.coordinates },
  }));

  return {
    type: "FeatureCollection",
    bbox: ZONE_BBOX,
    metadata: {
      crs: "EPSG:4326",
      zone_id: "dartmouth_tufts_cove_blue_zone",
      source_note:
        "Maps route anchors (Dec 28, 2026); LineStrings are hub-to-hub schematic legs.",
    },
    features: [...pointFeatures, ...lineFeatures, ...terrainFeatures],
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
