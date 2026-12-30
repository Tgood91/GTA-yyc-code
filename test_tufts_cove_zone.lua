-- test_tufts_cove_zone.lua
local zone = require("tufts_cove_highfield_zone")
local pathfinder = require("pathfinder")

local EPS = 1e-6
local pt_count, line_count, area_count, total_m = 0, 0, 0, 0

for i = 1, #zone.features do
  local f = zone.features[i]
  if f.geometry.type == "Point" then
    pt_count = pt_count + 1
  elseif f.geometry.type == "LineString" then
    line_count = line_count + 1
    assert(zone.is_road_verified(f), "Edge below 50m: " .. f.properties.id)
    total_m = total_m + f.properties.length_m
  elseif f.geometry.type == "Polygon" then
    area_count = area_count + 1
  end
end

assert(pt_count == 21, "Expected 21 zone hubs")
assert(line_count == 27, "Expected 27 zone legs")
assert(total_m == 31447, "Expected 31,447m total road length")
assert(area_count == 1, "Expected 1 terrain area (the park woods)")

-- Check world-space origin maps to (0, 0).
local origin_xz = zone.lat_lon_to_world_xz(zone.ORIGIN.lat, zone.ORIGIN.lon)
assert(math.abs(origin_xz.x) < EPS and math.abs(origin_xz.z) < EPS)

-- Check shortest vs. fastest split from MacKay Bridge -> Courtney Rd.
local drive_g = pathfinder.build_graph(zone, {
  bidirectional = true,
  travel_mode = "driving",
})
local shortest =
  pathfinder.find_shortest_path(drive_g, "mackay_bridge", "courtney_rd", "distance_km")
local fastest =
  pathfinder.find_shortest_path(drive_g, "mackay_bridge", "courtney_rd", "duration_min")
assert(math.abs(shortest.total_distance_km - 4.2) < EPS)
assert(math.abs(fastest.total_duration_min - 7.0) < EPS)
assert(shortest.node_ids[2] == "norris_cove")
assert(fastest.node_ids[2] == "highfield_park_dr")

-- Check walking vs. driving trade-off: Albro Lake Rd -> Albro Lake Park.
local walk_g = pathfinder.build_graph(zone, {
  bidirectional = true,
  travel_mode = "walking",
})
local park_walk = pathfinder.find_shortest_path(
  walk_g,
  "albro_lake_rd",
  "albro_lake_park",
  "distance_km"
)
assert(math.abs(park_walk.total_distance_km - 1.6) < EPS)
assert(math.abs(park_walk.total_duration_min - 23.0) < EPS)

-- Park trails under the trees: Joseph Young St -> cannon and True North
-- Crescent -> the 4 Franklyn Court trail end.
local to_cannon =
  pathfinder.find_shortest_path(walk_g, "joseph_young_st", "hfx_explosion_cannon")
assert(math.abs(to_cannon.total_distance_km - 0.892) < EPS)
assert(to_cannon.node_ids[2] == "mac_trail_fork_west")
local to_franklyn =
  pathfinder.find_shortest_path(walk_g, "true_north_cres", "franklyn_ct_trail_end")
assert(math.abs(to_franklyn.total_distance_km - 0.369) < EPS)

-- Optional merge test if bc_ab_corridor.lua is in the same folder.
local ok, base = pcall(require, "bc_ab_corridor")
if ok then
  local _, stats = zone.merge_into_corridor(base)
  assert(stats.points_added == 15, "Expected 15 new hubs added to corridor")
  assert(stats.lines_added == 27, "Expected 27 new legs added to corridor")
end

print("Lua zone checks passed: 21 hubs, 27 legs (31.45 km total), 1 terrain area.")
