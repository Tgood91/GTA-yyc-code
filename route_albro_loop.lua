-- route_albro_loop.lua
-- Exports the 12-hub, 21-edge Dartmouth Loop (driving, walking, park paths)
-- and verifies multi-layer pathfinding assertions. Compatible with Lua 5.1-5.4.
--
-- Usage: lua route_albro_loop.lua [output]   (default albro_highfield_primrose.geojson)

local corridor = require("bc_ab_corridor")
local helpers = require("helpers")
local pathfinder = require("pathfinder")

local out_path = (arg and arg[1]) or "albro_highfield_primrose.geojson"
local EPS = 1e-6

local LOOP_NODES = {
  albro_lake = true,
  highfield_park_dr = true,
  primrose_st = true,
  joseph_young_st = true,
  jason_maccullough_park = true,
  pinecrest_dr = true,
  brule_st = true,
  burke_st = true,
  robert_burns_dr = true,
  jackson_rd = true,
  lawtons_primrose = true,
  gray_arena = true,
}

local function print_route(title, graph, route)
  helpers.print_route(title, graph, route, pathfinder.format_duration)
end

-- Writes the hubs in node_filter, and every leg whose both ends are in it,
-- with road_class and travel_mode so the app can draw each layer.
local function export_loop_geojson(dataset, node_filter, target_path)
  local json_escape = helpers.json_escape
  local box = helpers.new_bbox()
  local chunks = {}
  local pt_count = 0
  local line_count = 0

  for i = 1, #dataset.features do
    local f = dataset.features[i]
    local p = f.properties
    local g = f.geometry
    if g.type == "Point" and node_filter[p.id] then
      local lon, lat = g.coordinates[1], g.coordinates[2]
      helpers.extend_bbox(box, lon, lat)
      pt_count = pt_count + 1
      chunks[#chunks + 1] = string.format(
        '    {"type":"Feature","properties":{"id":%s,"name":%s,"area":%s},'
          .. '"geometry":{"type":"Point","coordinates":%s}}',
        json_escape(p.id),
        json_escape(p.name),
        json_escape(p.area or "unknown"),
        helpers.fmt_coord(lon, lat)
      )
    elseif
      g.type == "LineString"
      and node_filter[p.from_id]
      and node_filter[p.to_id]
    then
      local road_class = string.lower(tostring(p.road_class or "street"))
      local mode_val = string.lower(tostring(p.travel_mode or "driving"))
      line_count = line_count + 1
      chunks[#chunks + 1] = string.format(
        '    {"type":"Feature","properties":{"id":%s,"area":%s,'
          .. '"road_class":%s,"travel_mode":%s,"highway":%s,'
          .. '"from":%s,"to":%s,"from_id":%s,"to_id":%s,'
          .. '"distance_km":%.3f,"duration_min":%s,"duration":%s,'
          .. '"delay_level":%s},"geometry":{"type":"LineString",'
          .. '"coordinates":[%s]}}',
        json_escape(p.id),
        json_escape(p.area or "unknown"),
        json_escape(road_class),
        json_escape(mode_val),
        json_escape(p.highway or "Extracted Road"),
        json_escape(p.from or ""),
        json_escape(p.to or ""),
        json_escape(p.from_id),
        json_escape(p.to_id),
        p.distance_km or 0.0,
        helpers.number_or_null(p.duration_min, 1),
        json_escape(p.duration or "estimated"),
        json_escape(p.delay_level or "UNKNOWN"),
        helpers.fmt_coords(g.coordinates)
      )
    end
  end

  local doc = helpers.feature_collection(box, {
    '"crs": "EPSG:4326"',
    '"layers": ["driving", "walking", "paths"]',
    '"note": "Hub-to-hub legs derived from Maps route lookups."',
  }, chunks)
  helpers.write_text_file(target_path, doc)
  return pt_count, line_count
end

local stops = { "albro_lake", "highfield_park_dr", "primrose_st" }
local drive_graph = pathfinder.build_graph(corridor, {
  bidirectional = true,
  travel_mode = "driving",
})
local walk_graph = pathfinder.build_graph(corridor, {
  bidirectional = true,
  travel_mode = "walking",
})
local walk_no_paths = pathfinder.build_graph(corridor, {
  bidirectional = true,
  travel_mode = "walking",
  include_paths = false,
})
local mixed_graph = pathfinder.build_graph(corridor, {
  bidirectional = true,
  travel_mode = "all",
})

local drive_wp, d_err =
  pathfinder.find_route_with_waypoints(drive_graph, stops, "distance_km")
assert(drive_wp, d_err)

local walk_wp, w_err =
  pathfinder.find_route_with_waypoints(walk_graph, stops, "distance_km")
assert(walk_wp, w_err)

local park_walk, p_err = pathfinder.find_shortest_path(
  walk_graph,
  "highfield_park_dr",
  "pinecrest_dr",
  "distance_km"
)
assert(park_walk, p_err)

local pinecrest_lawtons, pl_err = pathfinder.find_shortest_path(
  drive_graph,
  "pinecrest_dr",
  "lawtons_primrose",
  "distance_km"
)
assert(pinecrest_lawtons, pl_err)

local brule_jackson, bj_err =
  pathfinder.find_shortest_path(drive_graph, "brule_st", "jackson_rd", "distance_km")
assert(brule_jackson, bj_err)

local mixed_dist, md_err =
  pathfinder.find_route_with_waypoints(mixed_graph, stops, "distance_km")
assert(mixed_dist, md_err)

local mixed_time, mt_err =
  pathfinder.find_route_with_waypoints(mixed_graph, stops, "duration_min")
assert(mixed_time, mt_err)

-- Verify existing loop & new screenshot neighborhood routing metrics.
assert(math.abs(drive_wp.total_distance_km - 3.5) < EPS, "Driving: 3.5 km")
assert(math.abs(drive_wp.total_duration_min - 7.0) < EPS, "Driving: 7 mins")
assert(math.abs(walk_wp.total_distance_km - 1.75) < EPS, "Walking: 1.75 km")
assert(math.abs(walk_wp.total_duration_min - 25.0) < EPS, "Walking: 25 mins")
assert(math.abs(park_walk.total_distance_km - 0.77) < EPS, "Park walk: 0.77")
assert(math.abs(park_walk.total_duration_min - 10.0) < EPS, "Park walk: 10m")
assert(
  math.abs(pinecrest_lawtons.total_distance_km - 1.14) < EPS,
  "Pinecrest->Lawtons: 1.14 km"
)
assert(
  math.abs(brule_jackson.total_distance_km - 0.58) < EPS,
  "Brule->Jackson: 0.58 km"
)
assert(mixed_dist.edges[1].travel_mode == "walking", "All/dist picks walk")
assert(mixed_time.edges[1].travel_mode == "driving", "All/time picks drive")

-- Verify Paths toggle disconnects the park shortcut cleanly.
local no_path_res = pathfinder.find_shortest_path(
  walk_no_paths,
  "highfield_park_dr",
  "pinecrest_dr",
  "distance_km"
)
assert(no_path_res == nil, "include_paths=false must hide park shortcut")

print_route("Screenshot Park Cut-Through (walk)", walk_graph, park_walk)
print_route("Pinecrest -> Lawtons (drive)", drive_graph, pinecrest_lawtons)
print_route("Brule -> Jackson Rd (drive)", drive_graph, brule_jackson)

local pts, lines = export_loop_geojson(corridor, LOOP_NODES, out_path)
assert(pts == 12 and lines == 21, "Expected 12 hubs and 21 edges")
print(
  string.format(
    "All assertions passed! Exported %d hubs + %d edges -> %s",
    pts,
    lines,
    out_path
  )
)
