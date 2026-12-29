-- pathfinder.lua
-- Builds a routing graph from GeoJSON-style features and runs Dijkstra
-- shortest-path searches over it. Compatible with Lua 5.1-5.4 and LuaJIT
-- (no continue, goto or bitwise operators).

local loader = require("geojson_loader")

local M = {}

-- Grid-bucket spatial index used to snap unlabeled line ends onto hubs.
local function make_spatial_index(snap_km)
  -- One degree of latitude is about 111 km; buckets are snap_km wide.
  return { snap_km = snap_km, cell = snap_km / 111.0, buckets = {} }
end

local function cell_key(idx, lon, lat)
  return math.floor(lon / idx.cell) .. ":" .. math.floor(lat / idx.cell)
end

local function index_add(idx, node)
  if not idx or type(node.lon) ~= "number" or type(node.lat) ~= "number" then
    return
  end
  local key = cell_key(idx, node.lon, node.lat)
  local bucket = idx.buckets[key]
  if not bucket then
    bucket = {}
    idx.buckets[key] = bucket
  end
  bucket[#bucket + 1] = node
end

local function index_find_nearest(idx, lon, lat)
  if not idx then
    return nil
  end
  local cx = math.floor(lon / idx.cell)
  local cy = math.floor(lat / idx.cell)
  local best, best_km = nil, idx.snap_km
  for dx = -1, 1 do
    for dy = -1, 1 do
      local bucket = idx.buckets[(cx + dx) .. ":" .. (cy + dy)]
      if bucket then
        for i = 1, #bucket do
          local node = bucket[i]
          local d = loader.haversine_km(lon, lat, node.lon, node.lat)
          if d <= best_km then
            best, best_km = node, d
          end
        end
      end
    end
  end
  return best
end

local function add_edge(adj, edge)
  local list = adj[edge.from_id]
  if not list then
    list = {}
    adj[edge.from_id] = list
  end
  list[#list + 1] = edge
end

-- opts:
--   bidirectional      (default true)  add a reverse edge for every line
--   include_unlabeled  (default true)  keep lines without from_id/to_id
--   include_paths      (default true)  keep road_class = "path" lines
--   travel_mode        "all" | "driving" | "walking" (default "all")
--   snap_km            snap unlabeled line ends to hubs within this distance
--   fallback_speed_kmh speed for lines without duration_min
function M.build_graph(corridor_or_features, opts)
  opts = opts or {}
  local bidirectional = (opts.bidirectional ~= false)
  local include_unlabeled = (opts.include_unlabeled ~= false)
  local include_paths = (opts.include_paths ~= false)
  local snap_km = opts.snap_km or 0.0
  local mode_filter = string.lower(tostring(opts.travel_mode or "all"))
  assert(
    mode_filter == "all" or mode_filter == "driving" or mode_filter == "walking",
    "travel_mode must be 'all', 'driving', or 'walking'"
  )

  local features = corridor_or_features.features or corridor_or_features
  local nodes = {}
  local name_to_id = {}
  local adj = {}
  local sp_idx = (snap_km > 0.0) and make_spatial_index(snap_km) or nil

  local function ensure_node(id, name, area, lon, lat)
    if not nodes[id] then
      local node = {
        id = id,
        name = name or id,
        area = area or "unknown",
        lon = lon,
        lat = lat,
      }
      nodes[id] = node
      name_to_id[string.lower(node.name)] = id
      index_add(sp_idx, node)
    end
    return nodes[id]
  end

  -- Pass 1: register all explicit Point hubs regardless of mode filter
  -- so unreachable cross-layer queries return "No path..." clearly.
  for i = 1, #features do
    local feat = features[i]
    local geom = feat.geometry or {}
    local props = feat.properties or {}
    if geom.type == "Point" and geom.coordinates then
      local c = geom.coordinates
      local id = tostring(props.id or ("pt_" .. i))
      ensure_node(id, props.name, props.area, c[1], c[2])
    end
  end

  -- Pass 2: add LineString edges matching the active travel_mode layer.
  for i = 1, #features do
    local feat = features[i]
    local geom = feat.geometry or {}
    local props = feat.properties or {}
    local edge_mode = string.lower(tostring(props.travel_mode or "driving"))
    local road_class = string.lower(tostring(props.road_class or "street"))
    local mode_matches = (mode_filter == "all" or edge_mode == mode_filter)
    local class_matches = include_paths or road_class ~= "path"

    if
      mode_matches
      and class_matches
      and geom.type == "LineString"
      and geom.coordinates
      and #geom.coordinates >= 2
    then
      local coords = geom.coordinates
      local from_id = props.from_id
      local to_id = props.to_id
      if not from_id and type(props.from) == "string" then
        from_id = name_to_id[string.lower(props.from)]
      end
      if not to_id and type(props.to) == "string" then
        to_id = name_to_id[string.lower(props.to)]
      end

      local is_labeled = (from_id ~= nil and to_id ~= nil)
      if is_labeled or include_unlabeled then
        local first = coords[1]
        local last = coords[#coords]
        local edge_id = tostring(props.id or ("edge_" .. i))

        if not from_id then
          local near = index_find_nearest(sp_idx, first[1], first[2])
          if near then
            from_id = near.id
          else
            from_id = edge_id .. "_start"
            ensure_node(from_id, from_id, props.area, first[1], first[2])
          end
        end
        if not to_id then
          local near = index_find_nearest(sp_idx, last[1], last[2])
          if near then
            to_id = near.id
          else
            to_id = edge_id .. "_end"
            ensure_node(to_id, to_id, props.area, last[1], last[2])
          end
        end
        -- Labeled lines may name hubs that have no Point feature.
        ensure_node(from_id, props.from, props.area, first[1], first[2])
        ensure_node(to_id, props.to, props.area, last[1], last[2])

        local dist_km = props.distance_km
        if type(dist_km) ~= "number" then
          dist_km = loader.line_length_km(coords)
        end
        local dur_min = props.duration_min
        local is_estimated = false
        if type(dur_min) ~= "number" then
          local default_speed = (edge_mode == "walking") and 5.0 or 60.0
          local speed_kmh = opts.fallback_speed_kmh or default_speed
          dur_min = (dist_km / speed_kmh) * 60.0
          is_estimated = true
        end

        if dist_km < 0 or dur_min < 0 then
          error("Negative edge weight on " .. edge_id)
        end

        local base_highway = tostring(props.highway or "Extracted Road")
        local fwd = {
          id = edge_id,
          from_id = from_id,
          to_id = to_id,
          highway = base_highway,
          area = tostring(props.area or "unknown"),
          road_class = road_class,
          travel_mode = edge_mode,
          distance_km = dist_km,
          duration_min = dur_min,
          duration_estimated = is_estimated,
          delay_level = tostring(props.delay_level or "UNKNOWN"),
        }
        add_edge(adj, fwd)
        if bidirectional and from_id ~= to_id then
          add_edge(adj, {
            id = edge_id .. "_rev",
            from_id = to_id,
            to_id = from_id,
            highway = base_highway,
            area = fwd.area,
            road_class = road_class,
            travel_mode = edge_mode,
            distance_km = dist_km,
            duration_min = dur_min,
            duration_estimated = is_estimated,
            delay_level = fwd.delay_level,
          })
        end
      end
    end
  end

  return { nodes = nodes, adj = adj, travel_mode = mode_filter }
end

-- Binary min-heap keyed on .cost, used by Dijkstra.
local function heap_push(heap, item)
  heap[#heap + 1] = item
  local i = #heap
  while i > 1 do
    local parent = math.floor(i / 2)
    if heap[parent].cost <= heap[i].cost then
      break
    end
    heap[parent], heap[i] = heap[i], heap[parent]
    i = parent
  end
end

local function heap_pop(heap)
  local top = heap[1]
  local last = heap[#heap]
  heap[#heap] = nil
  if #heap > 0 then
    heap[1] = last
    local i = 1
    while true do
      local l, r = 2 * i, 2 * i + 1
      local small = i
      if l <= #heap and heap[l].cost < heap[small].cost then
        small = l
      end
      if r <= #heap and heap[r].cost < heap[small].cost then
        small = r
      end
      if small == i then
        break
      end
      heap[small], heap[i] = heap[i], heap[small]
      i = small
    end
  end
  return top
end

-- Dijkstra from start_id to goal_id, weighted by weight_key
-- ("distance_km" or "duration_min"). Returns route, nil or nil, err.
function M.find_shortest_path(graph, start_id, goal_id, weight_key)
  weight_key = weight_key or "distance_km"
  if weight_key ~= "distance_km" and weight_key ~= "duration_min" then
    return nil, "weight_key must be 'distance_km' or 'duration_min'"
  end
  if not graph.nodes[start_id] then
    return nil, "Unknown start node: " .. tostring(start_id)
  end
  if not graph.nodes[goal_id] then
    return nil, "Unknown goal node: " .. tostring(goal_id)
  end

  local dist = { [start_id] = 0.0 }
  local prev_edge = {}
  local done = {}
  local heap = {}
  heap_push(heap, { id = start_id, cost = 0.0 })

  while #heap > 0 do
    local item = heap_pop(heap)
    local u = item.id
    if not done[u] then
      done[u] = true
      if u == goal_id then
        break
      end
      local edges = graph.adj[u] or {}
      for i = 1, #edges do
        local e = edges[i]
        local alt = dist[u] + e[weight_key]
        if not done[e.to_id] and (dist[e.to_id] == nil or alt < dist[e.to_id]) then
          dist[e.to_id] = alt
          prev_edge[e.to_id] = e
          heap_push(heap, { id = e.to_id, cost = alt })
        end
      end
    end
  end

  if dist[goal_id] == nil then
    return nil,
      string.format(
        "No path from %s to %s in %s graph",
        tostring(start_id),
        tostring(goal_id),
        tostring(graph.travel_mode or "all")
      )
  end

  local rev_edges = {}
  local node = goal_id
  while node ~= start_id do
    local e = prev_edge[node]
    rev_edges[#rev_edges + 1] = e
    node = e.from_id
  end

  local node_ids = { start_id }
  local edges = {}
  local total_km, total_min, estimated = 0.0, 0.0, false
  for i = #rev_edges, 1, -1 do
    local e = rev_edges[i]
    edges[#edges + 1] = e
    node_ids[#node_ids + 1] = e.to_id
    total_km = total_km + e.distance_km
    total_min = total_min + e.duration_min
    if e.duration_estimated then
      estimated = true
    end
  end

  return {
    weight_key = weight_key,
    cost = dist[goal_id],
    node_ids = node_ids,
    edges = edges,
    total_distance_km = total_km,
    total_duration_min = total_min,
    duration_estimated = estimated,
  },
    nil
end

-- Chains shortest-path searches across an ordered list of stop IDs.
-- Example: { "albro_lake", "highfield_park_dr", "primrose_st" }
function M.find_route_with_waypoints(graph, stop_ids, weight_key)
  weight_key = weight_key or "distance_km"
  if type(stop_ids) ~= "table" or #stop_ids < 2 then
    return nil, "stop_ids must contain at least 2 node IDs"
  end

  local combined_nodes = { stop_ids[1] }
  local combined_edges = {}
  local leg_results = {}
  local total_km = 0.0
  local total_min = 0.0
  local total_cost = 0.0
  local used_estimated = false

  for i = 1, #stop_ids - 1 do
    local start_id = stop_ids[i]
    local goal_id = stop_ids[i + 1]
    local leg, err = M.find_shortest_path(graph, start_id, goal_id, weight_key)
    if not leg then
      return nil,
        string.format(
          "Leg %d (%s -> %s) failed: %s",
          i,
          tostring(start_id),
          tostring(goal_id),
          tostring(err)
        )
    end

    -- Start at index 2 so each intermediate waypoint appears once.
    for j = 2, #leg.node_ids do
      combined_nodes[#combined_nodes + 1] = leg.node_ids[j]
    end
    for j = 1, #leg.edges do
      combined_edges[#combined_edges + 1] = leg.edges[j]
    end

    leg_results[#leg_results + 1] = leg
    total_km = total_km + leg.total_distance_km
    total_min = total_min + leg.total_duration_min
    total_cost = total_cost + leg.cost
    if leg.duration_estimated then
      used_estimated = true
    end
  end

  return {
    weight_key = weight_key,
    cost = total_cost,
    node_ids = combined_nodes,
    edges = combined_edges,
    legs = leg_results,
    total_distance_km = total_km,
    total_duration_min = total_min,
    duration_estimated = used_estimated,
  },
    nil
end

-- 0.5 -> "< 1 min", 7 -> "7 mins", 95 -> "1 hr 35 mins".
function M.format_duration(minutes)
  if type(minutes) ~= "number" then
    return "unknown"
  end
  if minutes < 1.0 then
    return "< 1 min"
  end
  local total = math.floor(minutes + 0.5)
  local hours = math.floor(total / 60)
  local mins = total % 60
  local function unit(n, word)
    return string.format("%d %s%s", n, word, (n == 1) and "" or "s")
  end
  if hours == 0 then
    return unit(mins, "min")
  elseif mins == 0 then
    return unit(hours, "hr")
  end
  return unit(hours, "hr") .. " " .. unit(mins, "min")
end

return M
