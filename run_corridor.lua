-- run_corridor.lua
-- Exports the whole corridor (every hub and leg, all layers) as GeoJSON for
-- the Android Studio "Full Corridor" view.
--
-- Usage: lua run_corridor.lua [input] [output]
--   input   a GeoJSON FeatureCollection, or "-" (default) for bc_ab_corridor.lua
--           merged with tufts_cove_highfield_zone.lua
--   output  file path, or "-" for stdout (default bc_ab_corridor.geojson)

local helpers = require("helpers")
local loader = require("geojson_loader")
local pathfinder = require("pathfinder")

local in_path = (arg and arg[1]) or "-"
local out_path = (arg and arg[2]) or "bc_ab_corridor.geojson"

local corridor
if in_path == "-" then
  -- The zone shares 5 Dartmouth hubs with the corridor; the merge skips those
  -- (plus Joseph Young St) and adds its 15 new hubs, 27 legs and 1 terrain area.
  local zone = require("tufts_cove_highfield_zone")
  local stats
  corridor, stats = zone.merge_into_corridor(require("bc_ab_corridor"))
  assert(stats.points_added == 15 and stats.lines_added == 27, "Tufts Cove merge")
else
  local doc, err = loader.load(in_path)
  if not doc then
    error(err)
  end
  corridor = doc
end

local json_escape = helpers.json_escape
local box = helpers.new_bbox()
local feat_chunks = {}
local pt_count, line_count, area_count = 0, 0, 0

for i = 1, #corridor.features do
  local f = corridor.features[i]
  local p = f.properties or {}
  local g = f.geometry or {}
  if g.type == "Point" then
    local lon, lat = g.coordinates[1], g.coordinates[2]
    helpers.extend_bbox(box, lon, lat)
    pt_count = pt_count + 1
    feat_chunks[#feat_chunks + 1] = string.format(
      '    {"type":"Feature","properties":{"id":%s,"name":%s,"area":%s},'
        .. '"geometry":{"type":"Point","coordinates":%s}}',
      json_escape(p.id),
      json_escape(p.name or p.id),
      json_escape(p.area or "unknown"),
      helpers.fmt_coord(lon, lat)
    )
  elseif g.type == "LineString" then
    for j = 1, #g.coordinates do
      helpers.extend_bbox(box, g.coordinates[j][1], g.coordinates[j][2])
    end
    local mode_val = string.lower(tostring(p.travel_mode or "driving"))
    local road_class = string.lower(tostring(p.road_class or "street"))
    line_count = line_count + 1
    feat_chunks[#feat_chunks + 1] = string.format(
      '    {"type":"Feature","properties":{"id":%s,"area":%s,'
        .. '"road_class":%s,"travel_mode":%s,"highway":%s,"from":%s,'
        .. '"to":%s,"from_id":%s,"to_id":%s,"distance_km":%.3f,'
        .. '"duration_min":%s,"duration":%s,"delay_level":%s},'
        .. '"geometry":{"type":"LineString","coordinates":[%s]}}',
      json_escape(p.id or ("edge_" .. i)),
      json_escape(p.area or "unknown"),
      json_escape(road_class),
      json_escape(mode_val),
      json_escape(p.highway or "Extracted Road"),
      json_escape(p.from or ""),
      json_escape(p.to or ""),
      helpers.json_or_null(p.from_id),
      helpers.json_or_null(p.to_id),
      p.distance_km or 0.0,
      helpers.number_or_null(p.duration_min, 1),
      json_escape(p.duration or "estimated"),
      json_escape(p.delay_level or "UNKNOWN"),
      helpers.fmt_coords(g.coordinates)
    )
  elseif g.type == "Polygon" then
    -- Terrain areas (for example woods): not part of the routing graph.
    local rings = {}
    for r = 1, #g.coordinates do
      local ring = g.coordinates[r]
      for j = 1, #ring do
        helpers.extend_bbox(box, ring[j][1], ring[j][2])
      end
      rings[r] = "[" .. helpers.fmt_coords(ring) .. "]"
    end
    area_count = area_count + 1
    feat_chunks[#feat_chunks + 1] = string.format(
      '    {"type":"Feature","properties":{"id":%s,"name":%s,"area":%s,'
        .. '"terrain":%s},"geometry":{"type":"Polygon","coordinates":[%s]}}',
      json_escape(p.id or ("area_" .. i)),
      json_escape(p.name or p.id or ("area_" .. i)),
      json_escape(p.area or "unknown"),
      json_escape(p.terrain or "unknown"),
      table.concat(rings, ",")
    )
  end
end

-- Building the graph checks every leg (negative weights, travel modes).
local graph = pathfinder.build_graph(corridor, { travel_mode = "all" })
local hub_count = 0
for _ in pairs(graph.nodes) do
  hub_count = hub_count + 1
end

-- Route checks on the built-in dataset (skipped for other input files).
if in_path == "-" then
  local drive = pathfinder.build_graph(corridor, { travel_mode = "driving" })
  local walk = pathfinder.build_graph(corridor, { travel_mode = "walking" })

  local bc_ab, bc_err = pathfinder.find_shortest_path(drive, "hope", "calgary")
  assert(bc_ab, bc_err)
  -- Sum of the six Mapbox legs: 120.68 + 86.88 + 213.29 + 147.75 + 138.61 + 127.8
  assert(helpers.approx(bc_ab.total_distance_km, 835.01), "Hope->Calgary: 835.01 km")
  assert(#bc_ab.edges == 6, "Hope->Calgary: 6 legs")
  assert(bc_ab.edges[1].highway == "BC-5 Coquihalla Hwy", "Leg 1 is BC-5")

  local north, n_err = pathfinder.find_shortest_path(drive, "calgary", "edmonton")
  assert(north, n_err)
  assert(helpers.approx(north.total_distance_km, 300.4), "Calgary->Edmonton: 300.4")

  local through = pathfinder.find_route_with_waypoints(drive, { "hope", "edmonton" })
  assert(through and #through.edges == 8, "Hope->Edmonton runs through Calgary")

  local walk_res = pathfinder.find_shortest_path(walk, "hope", "calgary")
  assert(walk_res == nil, "BC-AB must have no walking path")
  local cross = pathfinder.find_shortest_path(drive, "calgary", "albro_lake")
  assert(cross == nil, "Alberta and Nova Scotia are separate networks")

  if out_path ~= "-" then
    print(
      string.format(
        "Route checks passed: Hope->Calgary %.2f km (%s), "
          .. "Calgary->Edmonton %.2f km (%s)",
        bc_ab.total_distance_km,
        pathfinder.format_duration(bc_ab.total_duration_min),
        north.total_distance_km,
        pathfinder.format_duration(north.total_duration_min)
      )
    )
  end
end

local doc = helpers.feature_collection(box, {
  '"crs": "EPSG:4326"',
  '"layers": ["driving", "walking", "paths"]',
}, feat_chunks)
helpers.write_text_file(out_path, doc)

if out_path ~= "-" then
  print(
    string.format(
      "Exported %d points + %d lines + %d terrain areas (%d graph hubs) -> %s",
      pt_count,
      line_count,
      area_count,
      hub_count,
      out_path
    )
  )
end
