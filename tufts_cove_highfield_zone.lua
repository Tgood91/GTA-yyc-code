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

M.BBOX = { -63.609365, 44.675621, -63.580544, 44.690192 }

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
-- Skips the 5 shared Dartmouth hubs already present in base_corridor.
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
