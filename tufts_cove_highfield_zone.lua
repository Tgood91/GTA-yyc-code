-- tufts_cove_highfield_zone.lua
-- Dartmouth Tufts Cove / Highfield Park / Albro Lake / Norris Cove zone.
-- Coordinates use RFC 7946 { longitude, latitude } order.
-- Compatible with Lua 5.1-5.4 and LuaJIT.

local M = {}

local EARTH_RADIUS_M = 6371008.8
local MIN_VERIFIED_DRIVE_M = 50

-- Shared game-world origin: Albro Lake (+x = East, -z = North, meters).
M.ORIGIN = {
  id = "albro_lake",
  lat = 44.686269,
  lon = -63.580988,
}

M.BBOX = { -63.609365, 44.675621, -63.579785, 44.690192 }

M.type = "FeatureCollection"
M.bbox = M.BBOX
M.metadata = {
  crs = "EPSG:4326",
  zone_id = "dartmouth_tufts_cove_blue_zone",
  area = "maritimes_ns",
  source_note = "Hub coordinates and leg metrics from Maps route lookups "
    .. "(Dec 28, 2026); LineStrings are schematic hub-to-hub segments.",
}

M.features = {
  -- Existing bc_ab_corridor.lua hubs referenced by zone legs (5)
  {
    type = "Feature",
    properties = {
      id = "highfield_park_dr",
      name = "Highfield Park Drive",
      area = "maritimes_ns",
      place_type = "street",
      in_blue_zone = true,
      shared_with_corridor = true,
    },
    geometry = { type = "Point", coordinates = { -63.587318, 44.688967 } },
  },
  {
    type = "Feature",
    properties = {
      id = "pinecrest_dr",
      name = "Pinecrest Drive",
      area = "maritimes_ns",
      place_type = "street",
      in_blue_zone = true,
      shared_with_corridor = true,
    },
    geometry = { type = "Point", coordinates = { -63.583306, 44.685279 } },
  },
  {
    type = "Feature",
    properties = {
      id = "primrose_st",
      name = "Primrose Street",
      area = "maritimes_ns",
      place_type = "street",
      in_blue_zone = true,
      shared_with_corridor = true,
    },
    geometry = { type = "Point", coordinates = { -63.583890, 44.683994 } },
  },
  {
    type = "Feature",
    properties = {
      id = "brule_st",
      name = "Brule Street",
      area = "maritimes_ns",
      place_type = "street",
      in_blue_zone = true,
      shared_with_corridor = true,
    },
    geometry = { type = "Point", coordinates = { -63.586258, 44.684029 } },
  },
  {
    type = "Feature",
    properties = {
      id = "albro_lake",
      name = "Albro Lake",
      area = "maritimes_ns",
      place_type = "lake",
      in_blue_zone = true,
      shared_with_corridor = true,
    },
    geometry = { type = "Point", coordinates = { -63.580988, 44.686269 } },
  },

  -- New hubs & POIs extracted from the blue zone screenshot (9)
  {
    type = "Feature",
    properties = {
      id = "courtney_rd",
      name = "Courtney Road",
      area = "maritimes_ns",
      place_type = "street",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.589673, 44.679316 } },
  },
  {
    type = "Feature",
    properties = {
      id = "india_st",
      name = "India Street",
      area = "maritimes_ns",
      place_type = "street",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.593329, 44.675621 } },
  },
  {
    type = "Feature",
    properties = {
      id = "albro_lake_rd",
      name = "Albro Lake Road",
      area = "maritimes_ns",
      place_type = "street",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.583122, 44.680295 } },
  },
  {
    type = "Feature",
    properties = {
      id = "albro_lake_park",
      name = "Albro Lake Park",
      area = "maritimes_ns",
      place_type = "park",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.580544, 44.690192 } },
  },
  {
    type = "Feature",
    properties = {
      id = "fans_chinese",
      name = "Fan's Chinese Restaurant",
      area = "maritimes_ns",
      place_type = "poi",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.599328, 44.684957 } },
  },
  {
    type = "Feature",
    properties = {
      id = "night_barber_dartmouth",
      name = "The Night Barber Dartmouth",
      area = "maritimes_ns",
      place_type = "poi",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.594370, 44.679940 } },
  },
  {
    type = "Feature",
    properties = {
      id = "ns_power_tufts_cove",
      name = "Nova Scotia Power (Tufts Cove)",
      area = "maritimes_ns",
      place_type = "poi",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.596063, 44.676560 } },
  },
  {
    type = "Feature",
    properties = {
      id = "norris_cove",
      name = "Norris Cove",
      area = "maritimes_ns",
      place_type = "cove",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.605329, 44.678520 } },
  },
  {
    type = "Feature",
    properties = {
      id = "mackay_bridge",
      name = "A. Murray MacKay Bridge",
      area = "maritimes_ns",
      place_type = "bridge",
      in_blue_zone = false,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.609365, 44.680651 } },
  },

  -- Driving road legs (18)
  {
    type = "Feature",
    properties = {
      id = "courtney_middle_india_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Courtney Rd / Middle St",
      from_id = "courtney_rd",
      to_id = "india_st",
      from = "Courtney Road",
      to = "India Street",
      length_m = 550,
      distance_km = 0.55,
      duration_min = 2,
      duration = "2 mins",
      delay_level = "UNKNOWN",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.589673, 44.679316 },
        { -63.593329, 44.675621 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "india_albro_lake_rd_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Albro Lake Rd",
      from_id = "india_st",
      to_id = "albro_lake_rd",
      from = "India Street",
      to = "Albro Lake Road",
      length_m = 1300,
      distance_km = 1.3,
      duration_min = 3,
      duration = "3 mins",
      delay_level = "LIGHT",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.593329, 44.675621 },
        { -63.583122, 44.680295 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "albro_lake_rd_pinecrest_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Albro Lake Rd / Pinecrest Dr",
      from_id = "albro_lake_rd",
      to_id = "pinecrest_dr",
      from = "Albro Lake Road",
      to = "Pinecrest Drive",
      length_m = 800,
      distance_km = 0.8,
      duration_min = 2,
      duration = "2 mins",
      delay_level = "LIGHT",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.583122, 44.680295 },
        { -63.583306, 44.685279 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "albro_lake_rd_park_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Victoria Rd / NS-322 N / Highfield Park Dr",
      highway_shield = "NS-322",
      from_id = "albro_lake_rd",
      to_id = "albro_lake_park",
      from = "Albro Lake Road",
      to = "Albro Lake Park",
      length_m = 2200,
      distance_km = 2.2,
      duration_min = 4,
      duration = "4 mins",
      delay_level = "LIGHT",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.583122, 44.680295 },
        { -63.580544, 44.690192 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "albro_lake_park_highfield_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Highfield Park Dr",
      from_id = "albro_lake_park",
      to_id = "highfield_park_dr",
      from = "Albro Lake Park",
      to = "Highfield Park Drive",
      length_m = 3300,
      distance_km = 3.3,
      duration_min = 5,
      duration = "5 mins",
      delay_level = "LIGHT",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.580544, 44.690192 },
        { -63.587318, 44.688967 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "courtney_highfield_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Highfield Park Dr",
      from_id = "courtney_rd",
      to_id = "highfield_park_dr",
      from = "Courtney Road",
      to = "Highfield Park Drive",
      length_m = 1700,
      distance_km = 1.7,
      duration_min = 3,
      duration = "3 mins",
      delay_level = "UNKNOWN",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.589673, 44.679316 },
        { -63.587318, 44.688967 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "fans_night_barber_trunk7_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Windmill Rd / Nova Scotia Trunk 7 E",
      highway_shield = "NS-7",
      from_id = "fans_chinese",
      to_id = "night_barber_dartmouth",
      from = "Fan's Chinese Restaurant",
      to = "The Night Barber Dartmouth",
      length_m = 1600,
      distance_km = 1.6,
      duration_min = 4,
      duration = "4 mins",
      delay_level = "UNKNOWN",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.599328, 44.684957 },
        { -63.594370, 44.679940 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "norris_cove_courtney_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Nootka Ave / Windmill Rd / NS Trunk 7 E",
      highway_shield = "NS-7",
      from_id = "norris_cove",
      to_id = "courtney_rd",
      from = "Norris Cove",
      to = "Courtney Road",
      length_m = 1900,
      distance_km = 1.9,
      duration_min = 5,
      duration = "5 mins",
      delay_level = "UNKNOWN",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.605329, 44.678520 },
        { -63.589673, 44.679316 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "mackay_bridge_highfield_drive",
      area = "maritimes_ns",
      road_class = "bridge",
      travel_mode = "driving",
      highway = "A. Murray MacKay Bridge / Hwy 111 S",
      highway_shield = "NS-111",
      from_id = "mackay_bridge",
      to_id = "highfield_park_dr",
      from = "A. Murray MacKay Bridge",
      to = "Highfield Park Drive",
      length_m = 3000,
      distance_km = 3.0,
      duration_min = 4,
      duration = "4 mins",
      delay_level = "LIGHT",
      is_bridge = true,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.609365, 44.680651 },
        { -63.587318, 44.688967 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "primrose_albro_lake_rd_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Primrose St / Victoria Rd / NS-322 S",
      highway_shield = "NS-322",
      from_id = "primrose_st",
      to_id = "albro_lake_rd",
      from = "Primrose Street",
      to = "Albro Lake Road",
      length_m = 850,
      distance_km = 0.85,
      duration_min = 2,
      duration = "2 mins",
      delay_level = "LIGHT",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.583890, 44.683994 },
        { -63.583122, 44.680295 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "night_barber_courtney_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Windmill Rd / Nova Scotia Trunk 7 W & E",
      highway_shield = "NS-7",
      from_id = "night_barber_dartmouth",
      to_id = "courtney_rd",
      from = "The Night Barber Dartmouth",
      to = "Courtney Road",
      length_m = 2900,
      distance_km = 2.9,
      duration_min = 5,
      duration = "5 mins",
      delay_level = "LIGHT",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.594370, 44.679940 },
        { -63.589673, 44.679316 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "fans_highfield_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Highfield Park Dr",
      from_id = "fans_chinese",
      to_id = "highfield_park_dr",
      from = "Fan's Chinese Restaurant",
      to = "Highfield Park Drive",
      length_m = 2700,
      distance_km = 2.7,
      duration_min = 5,
      duration = "5 mins",
      delay_level = "LIGHT",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.599328, 44.684957 },
        { -63.587318, 44.688967 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "brule_courtney_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Primrose St",
      from_id = "brule_st",
      to_id = "courtney_rd",
      from = "Brule Street",
      to = "Courtney Road",
      length_m = 950,
      distance_km = 0.95,
      duration_min = 3,
      duration = "3 mins",
      delay_level = "UNKNOWN",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.586258, 44.684029 },
        { -63.589673, 44.679316 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "fans_norris_cove_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Nootka Ave",
      from_id = "fans_chinese",
      to_id = "norris_cove",
      from = "Fan's Chinese Restaurant",
      to = "Norris Cove",
      length_m = 1000,
      distance_km = 1.0,
      duration_min = 3,
      duration = "3 mins",
      delay_level = "UNKNOWN",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.599328, 44.684957 },
        { -63.605329, 44.678520 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "courtney_catherine_albro_rd_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Catherine St / Albro Lake Rd",
      from_id = "courtney_rd",
      to_id = "albro_lake_rd",
      from = "Courtney Road",
      to = "Albro Lake Road",
      length_m = 750,
      distance_km = 0.75,
      duration_min = 2,
      duration = "2 mins",
      delay_level = "UNKNOWN",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.589673, 44.679316 },
        { -63.583122, 44.680295 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "nspower_sunnydale_india_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Sunnydale Ave",
      from_id = "ns_power_tufts_cove",
      to_id = "india_st",
      from = "Nova Scotia Power (Tufts Cove)",
      to = "India Street",
      length_m = 450,
      distance_km = 0.45,
      duration_min = 1,
      duration = "1 min",
      delay_level = "UNKNOWN",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.596063, 44.676560 },
        { -63.593329, 44.675621 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "nspower_night_barber_trunk7_drive",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "driving",
      highway = "Windmill Rd / Nova Scotia Trunk 7 W",
      highway_shield = "NS-7",
      from_id = "ns_power_tufts_cove",
      to_id = "night_barber_dartmouth",
      from = "Nova Scotia Power (Tufts Cove)",
      to = "The Night Barber Dartmouth",
      length_m = 240,
      distance_km = 0.24,
      duration_min = 1,
      duration = "1 min",
      delay_level = "LIGHT",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.596063, 44.676560 },
        { -63.594370, 44.679940 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "mackay_bridge_norris_cove_drive",
      area = "maritimes_ns",
      road_class = "bridge",
      travel_mode = "driving",
      highway = "A. Murray MacKay Bridge / Hwy 111 S",
      highway_shield = "NS-111",
      from_id = "mackay_bridge",
      to_id = "norris_cove",
      from = "A. Murray MacKay Bridge",
      to = "Norris Cove",
      length_m = 2300,
      distance_km = 2.3,
      duration_min = 5,
      duration = "5 mins",
      delay_level = "UNKNOWN",
      is_bridge = true,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.609365, 44.680651 },
        { -63.605329, 44.678520 },
      },
    },
  },

  -- Walking legs (2)
  {
    type = "Feature",
    properties = {
      id = "albro_lake_park_walk",
      area = "maritimes_ns",
      road_class = "path",
      travel_mode = "walking",
      highway = "Primrose St",
      from_id = "albro_lake",
      to_id = "albro_lake_park",
      from = "Albro Lake",
      to = "Albro Lake Park",
      length_m = 650,
      distance_km = 0.65,
      duration_min = 9,
      duration = "9 mins",
      delay_level = "N/A",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.580988, 44.686269 },
        { -63.580544, 44.690192 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "albro_lake_rd_lake_walk",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "walking",
      highway = "Albro Lake Rd / Pinecrest Dr",
      from_id = "albro_lake_rd",
      to_id = "albro_lake",
      from = "Albro Lake Road",
      to = "Albro Lake",
      length_m = 950,
      distance_km = 0.95,
      duration_min = 14,
      duration = "14 mins",
      delay_level = "N/A",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.583122, 44.680295 },
        { -63.580988, 44.686269 },
      },
    },
  },

  -- Added from the Dec 29, 2026 photos: the Mont-Blanc cannon, Jason
  -- MacCullough Park and its trails under the trees (7 hubs, 1 shared with
  -- the corridor; 7 walking legs)
  -- and the park's woods (terrain). Hubs: Mapbox geocoding. Legs: Mapbox
  -- walking directions (real path shapes; long routes split at forks and hubs
  -- with distance and time shared by length). Woods outline: traced by eye
  -- on Mapbox satellite imagery, about 10 m accuracy.
  {
    type = "Feature",
    properties = {
      id = "hfx_explosion_cannon",
      name = "Halifax Explosion Artifact - Cannon",
      area = "maritimes_ns",
      place_type = "poi",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.579785, 44.683392 } },
  },
  {
    type = "Feature",
    properties = {
      id = "jason_maccullough_entrance",
      name = "Jason MacCullough Park (Pinecrest Dr entrance)",
      area = "maritimes_ns",
      place_type = "park",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.585858, 44.686020 } },
  },
  {
    type = "Feature",
    properties = {
      id = "true_north_cres",
      name = "True North Crescent",
      area = "maritimes_ns",
      place_type = "street",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.583500, 44.689203 } },
  },
  {
    type = "Feature",
    properties = {
      id = "mac_trail_fork_east",
      name = "MacCullough trail fork (to 4 Franklyn Ct)",
      area = "maritimes_ns",
      place_type = "park",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.585952, 44.687795 } },
  },
  {
    type = "Feature",
    properties = {
      id = "mac_trail_fork_west",
      name = "MacCullough trail fork (to Joseph Young St)",
      area = "maritimes_ns",
      place_type = "park",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.586489, 44.687025 } },
  },
  {
    type = "Feature",
    properties = {
      id = "franklyn_ct_trail_end",
      name = "4 Franklyn Court (trail end, parking lot)",
      area = "maritimes_ns",
      place_type = "poi",
      in_blue_zone = true,
      shared_with_corridor = false,
    },
    geometry = { type = "Point", coordinates = { -63.584892, 44.687538 } },
  },
  {
    type = "Feature",
    properties = {
      id = "joseph_young_st",
      name = "Joseph Young Street",
      area = "maritimes_ns",
      place_type = "street",
      in_blue_zone = true,
      shared_with_corridor = true,
    },
    geometry = { type = "Point", coordinates = { -63.587624, 44.686812 } },
  },
  {
    type = "Feature",
    properties = {
      id = "mac_trail_north_walk",
      area = "maritimes_ns",
      road_class = "path",
      travel_mode = "walking",
      highway = "Jason MacCullough Memorial Park Trail",
      from_id = "true_north_cres",
      to_id = "mac_trail_fork_east",
      from = "True North Crescent",
      to = "MacCullough trail fork (to 4 Franklyn Ct)",
      length_m = 270,
      distance_km = 0.27,
      duration_min = 3.2,
      duration = "3 mins",
      delay_level = "N/A",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.583500, 44.689203 },
        { -63.583825, 44.688947 },
        { -63.583861, 44.688926 },
        { -63.583892, 44.688915 },
        { -63.583952, 44.688902 },
        { -63.583998, 44.688897 },
        { -63.584045, 44.688896 },
        { -63.584092, 44.688901 },
        { -63.584137, 44.688912 },
        { -63.584349, 44.688852 },
        { -63.584430, 44.688829 },
        { -63.584525, 44.688793 },
        { -63.584594, 44.688763 },
        { -63.584706, 44.688723 },
        { -63.584961, 44.688687 },
        { -63.585053, 44.688676 },
        { -63.585355, 44.688589 },
        { -63.585395, 44.688535 },
        { -63.585652, 44.688307 },
        { -63.585776, 44.688189 },
        { -63.585888, 44.687940 },
        { -63.585952, 44.687795 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "mac_trail_mid_walk",
      area = "maritimes_ns",
      road_class = "path",
      travel_mode = "walking",
      highway = "Jason MacCullough Memorial Park Trail",
      from_id = "mac_trail_fork_east",
      to_id = "mac_trail_fork_west",
      from = "MacCullough trail fork (to 4 Franklyn Ct)",
      to = "MacCullough trail fork (to Joseph Young St)",
      length_m = 96,
      distance_km = 0.096,
      duration_min = 1.1,
      duration = "1 min",
      delay_level = "N/A",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.585952, 44.687795 },
        { -63.586056, 44.687612 },
        { -63.586127, 44.687464 },
        { -63.586245, 44.687312 },
        { -63.586360, 44.687163 },
        { -63.586489, 44.687025 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "mac_trail_south_walk",
      area = "maritimes_ns",
      road_class = "path",
      travel_mode = "walking",
      highway = "Jason MacCullough Memorial Park Trail",
      from_id = "mac_trail_fork_west",
      to_id = "jason_maccullough_entrance",
      from = "MacCullough trail fork (to Joseph Young St)",
      to = "Jason MacCullough Park (Pinecrest Dr entrance)",
      length_m = 151,
      distance_km = 0.151,
      duration_min = 1.8,
      duration = "2 mins",
      delay_level = "N/A",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.586489, 44.687025 },
        { -63.586401, 44.687007 },
        { -63.586281, 44.686967 },
        { -63.586197, 44.686933 },
        { -63.586149, 44.686889 },
        { -63.586113, 44.686843 },
        { -63.586058, 44.686732 },
        { -63.585992, 44.686599 },
        { -63.585580, 44.686204 },
        { -63.585771, 44.686093 },
        { -63.585858, 44.686020 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "mac_trail_franklyn_walk",
      area = "maritimes_ns",
      road_class = "path",
      travel_mode = "walking",
      highway = "Jason MacCullough Memorial Park Trail",
      from_id = "mac_trail_fork_east",
      to_id = "franklyn_ct_trail_end",
      from = "MacCullough trail fork (to 4 Franklyn Ct)",
      to = "4 Franklyn Court (trail end, parking lot)",
      length_m = 99,
      distance_km = 0.099,
      duration_min = 1.6,
      duration = "2 mins",
      delay_level = "N/A",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.585952, 44.687795 },
        { -63.585820, 44.687780 },
        { -63.585773, 44.687795 },
        { -63.585683, 44.687802 },
        { -63.585665, 44.687772 },
        { -63.585636, 44.687732 },
        { -63.585590, 44.687720 },
        { -63.585537, 44.687732 },
        { -63.585491, 44.687748 },
        { -63.585407, 44.687765 },
        { -63.585230, 44.687745 },
        { -63.585166, 44.687710 },
        { -63.585036, 44.687637 },
        { -63.584941, 44.687569 },
        { -63.584892, 44.687538 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "joseph_young_trail_walk",
      area = "maritimes_ns",
      road_class = "path",
      travel_mode = "walking",
      highway = "Joseph Young St / Jason MacCullough Memorial Park Trail",
      from_id = "joseph_young_st",
      to_id = "mac_trail_fork_west",
      from = "Joseph Young Street",
      to = "MacCullough trail fork (to Joseph Young St)",
      length_m = 121,
      distance_km = 0.121,
      duration_min = 1.4,
      duration = "1 min",
      delay_level = "N/A",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.587624, 44.686812 },
        { -63.587448, 44.686972 },
        { -63.587427, 44.686990 },
        { -63.587414, 44.687008 },
        { -63.587146, 44.687223 },
        { -63.587047, 44.687265 },
        { -63.586634, 44.687056 },
        { -63.586489, 44.687025 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "park_pinecrest_walk",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "walking",
      highway = "Pinecrest Dr",
      from_id = "jason_maccullough_entrance",
      to_id = "pinecrest_dr",
      from = "Jason MacCullough Park (Pinecrest Dr entrance)",
      to = "Pinecrest Drive",
      length_m = 253,
      distance_km = 0.253,
      duration_min = 2.8,
      duration = "3 mins",
      delay_level = "N/A",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.585858, 44.686020 },
        { -63.585771, 44.686093 },
        { -63.585580, 44.686204 },
        { -63.585449, 44.686252 },
        { -63.585260, 44.686263 },
        { -63.585077, 44.686244 },
        { -63.584912, 44.686185 },
        { -63.584695, 44.686065 },
        { -63.584367, 44.685883 },
        { -63.584265, 44.685826 },
        { -63.583306, 44.685279 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "pinecrest_cannon_walk",
      area = "maritimes_ns",
      road_class = "street",
      travel_mode = "walking",
      highway = "Pinecrest Dr / Albro Lake Rd",
      from_id = "pinecrest_dr",
      to_id = "hfx_explosion_cannon",
      from = "Pinecrest Drive",
      to = "Halifax Explosion Artifact - Cannon",
      length_m = 367,
      distance_km = 0.367,
      duration_min = 4.1,
      duration = "4 mins",
      delay_level = "N/A",
      is_bridge = false,
      road_verified = true,
    },
    geometry = {
      type = "LineString",
      coordinates = {
        { -63.583306, 44.685279 },
        { -63.582799, 44.684990 },
        { -63.581380, 44.684193 },
        { -63.581296, 44.684146 },
        { -63.581252, 44.684122 },
        { -63.580413, 44.683657 },
        { -63.579901, 44.683373 },
        { -63.579867, 44.683354 },
        { -63.579811, 44.683325 },
        { -63.579764, 44.683359 },
        { -63.579785, 44.683392 },
      },
    },
  },
  {
    type = "Feature",
    properties = {
      id = "jason_maccullough_woods",
      name = "Jason MacCullough Park woods",
      area = "maritimes_ns",
      terrain = "woods",
    },
    geometry = {
      type = "Polygon",
      coordinates = {
        {
          { -63.586205, 44.688323 },
          { -63.585615, 44.688590 },
          { -63.585294, 44.688819 },
          { -63.585025, 44.688952 },
          { -63.584543, 44.689009 },
          { -63.584221, 44.688933 },
          { -63.583845, 44.688933 },
          { -63.583470, 44.689124 },
          { -63.583255, 44.688666 },
          { -63.583684, 44.688475 },
          { -63.583899, 44.688209 },
          { -63.583577, 44.687980 },
          { -63.583255, 44.687751 },
          { -63.583148, 44.687560 },
          { -63.583470, 44.687522 },
          { -63.583684, 44.687675 },
          { -63.584328, 44.687922 },
          { -63.584918, 44.687713 },
          { -63.585025, 44.687369 },
          { -63.584972, 44.687064 },
          { -63.584703, 44.686759 },
          { -63.584435, 44.686569 },
          { -63.584543, 44.686416 },
          { -63.585025, 44.686454 },
          { -63.585401, 44.686683 },
          { -63.585508, 44.686721 },
          { -63.585937, 44.686759 },
          { -63.586098, 44.686912 },
          { -63.586313, 44.687064 },
          { -63.586474, 44.687217 },
          { -63.586420, 44.687636 },
          { -63.586313, 44.688094 },
          { -63.586205, 44.688323 },
        },
      },
    },
  },
}

-- Converts WGS84 (lat, lon) into right-handed game meters (+x East, -z North).
function M.lat_lon_to_world_xz(lat, lon, origin_lat, origin_lon)
  local ref_lat = origin_lat or M.ORIGIN.lat
  local ref_lon = origin_lon or M.ORIGIN.lon
  local x = math.rad(lon - ref_lon) * math.cos(math.rad(ref_lat)) * EARTH_RADIUS_M
  local z = -math.rad(lat - ref_lat) * EARTH_RADIUS_M
  return { x = x, z = z }
end

-- Checks whether an edge meets the 50m+ single-drive verification rule.
function M.is_road_verified(feature)
  local p = feature and feature.properties
  return type(p) == "table"
    and type(p.length_m) == "number"
    and p.length_m >= MIN_VERIFIED_DRIVE_M
end

-- Non-destructively merges new hubs & legs into bc_ab_corridor.lua.
-- Skips the 6 shared Dartmouth hubs already present in base_corridor.
function M.merge_into_corridor(base_corridor)
  assert(
    type(base_corridor) == "table" and type(base_corridor.features) == "table",
    "base_corridor must be a FeatureCollection table"
  )
  local seen = {}
  local merged = {}
  for i = 1, #base_corridor.features do
    local f = base_corridor.features[i]
    merged[#merged + 1] = f
    if f.properties and f.properties.id then
      seen[f.properties.id] = true
    end
  end
  local added_pts = 0
  local added_lines = 0
  for i = 1, #M.features do
    local f = M.features[i]
    local id = f.properties and f.properties.id
    if id and not seen[id] then
      merged[#merged + 1] = f
      seen[id] = true
      if f.geometry.type == "Point" then
        added_pts = added_pts + 1
      elseif f.geometry.type == "LineString" then
        added_lines = added_lines + 1
      end
    end
  end
  return {
    type = "FeatureCollection",
    bbox = base_corridor.bbox,
    metadata = base_corridor.metadata,
    features = merged,
  }, {
    points_added = added_pts,
    lines_added = added_lines,
  }
end

return M
