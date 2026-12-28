-- helpers.lua
-- Shared helpers for the corridor exporters (run_corridor.lua and
-- route_albro_loop.lua): JSON text, coordinates, bounding boxes, file output
-- and route printing. Compatible with Lua 5.1-5.4 and LuaJIT.

local M = {}

local JSON_ESCAPES = {
  ["\\"] = "\\\\",
  ['"'] = '\\"',
  ["\b"] = "\\b",
  ["\f"] = "\\f",
  ["\n"] = "\\n",
  ["\r"] = "\\r",
  ["\t"] = "\\t",
}

-- Returns str as a quoted JSON string.
function M.json_escape(str)
  local out = tostring(str):gsub('[\\"\b\f\n\r\t]', JSON_ESCAPES)
  out = out:gsub("[%z\1-\31]", function(ch)
    return string.format("\\u%04x", ch:byte())
  end)
  return '"' .. out .. '"'
end

-- json_escape for optional values: nil becomes JSON null.
function M.json_or_null(value)
  if value == nil then
    return "null"
  end
  return M.json_escape(value)
end

-- A number with a fixed number of decimals, or JSON null.
function M.number_or_null(value, decimals)
  if type(value) ~= "number" then
    return "null"
  end
  return string.format("%." .. (decimals or 3) .. "f", value)
end

-- fmt_coord(lon, lat) or fmt_coord({ lon, lat }) -> "[lon, lat]" (6 dp).
function M.fmt_coord(lon, lat)
  if type(lon) == "table" then
    lon, lat = lon[1], lon[2]
  end
  return string.format("[%.6f, %.6f]", lon, lat)
end

-- Comma-joined "[lon, lat]" list for a LineString's coordinates.
function M.fmt_coords(coords)
  local pts = {}
  for i = 1, #coords do
    pts[i] = M.fmt_coord(coords[i])
  end
  return table.concat(pts, ",")
end

-- Bounding box accumulator: box = new_bbox(); extend_bbox(box, lon, lat).
function M.new_bbox()
  return { min_lon = 180.0, min_lat = 90.0, max_lon = -180.0, max_lat = -90.0 }
end

function M.extend_bbox(box, lon, lat)
  if lon < box.min_lon then
    box.min_lon = lon
  end
  if lon > box.max_lon then
    box.max_lon = lon
  end
  if lat < box.min_lat then
    box.min_lat = lat
  end
  if lat > box.max_lat then
    box.max_lat = lat
  end
end

function M.bbox_json(box)
  return string.format(
    "[%.6f, %.6f, %.6f, %.6f]",
    box.min_lon,
    box.min_lat,
    box.max_lon,
    box.max_lat
  )
end

-- Wraps feature JSON chunks in a FeatureCollection document.
-- metadata_lines: already-formatted JSON lines for the "metadata" object.
function M.feature_collection(box, metadata_lines, chunks)
  local parts = {
    "{",
    '  "type": "FeatureCollection",',
    '  "bbox": ' .. M.bbox_json(box) .. ",",
    '  "metadata": {',
  }
  for i = 1, #metadata_lines do
    local sep = (i < #metadata_lines) and "," or ""
    parts[#parts + 1] = "    " .. metadata_lines[i] .. sep
  end
  parts[#parts + 1] = "  },"
  parts[#parts + 1] = '  "features": ['
  parts[#parts + 1] = table.concat(chunks, ",\n")
  parts[#parts + 1] = "  ]"
  parts[#parts + 1] = "}"
  return table.concat(parts, "\n")
end

-- Writes text to path ("-" means stdout). Raises on any I/O error.
function M.write_text_file(path, text)
  if path == "-" then
    io.write(text, "\n")
    return
  end
  local fh, open_err = io.open(path, "wb")
  if not fh then
    error("Failed to open " .. path .. ": " .. tostring(open_err))
  end
  local wrote, write_err = fh:write(text, "\n")
  local closed, close_err = fh:close()
  if not wrote then
    error("Failed to write " .. path .. ": " .. tostring(write_err))
  end
  if not closed then
    error("Failed to close " .. path .. ": " .. tostring(close_err))
  end
end

-- True when a and b differ by less than eps (default 1e-6).
function M.approx(a, b, eps)
  return math.abs(a - b) < (eps or 1e-6)
end

-- Prints a route's path, totals and each leg. format_duration comes from
-- pathfinder so this module stays free of routing code.
function M.print_route(title, graph, route, format_duration)
  local names = {}
  for i = 1, #route.node_ids do
    names[i] = graph.nodes[route.node_ids[i]].name
  end
  print(string.format("[%s]", title))
  print("  Path: " .. table.concat(names, " -> "))
  print(
    string.format(
      "  Totals: %.2f km | %s",
      route.total_distance_km,
      format_duration(route.total_duration_min)
    )
  )
  for i = 1, #route.edges do
    local e = route.edges[i]
    print(
      string.format(
        "  Leg %d [%s/%s]: %s -> %s (%.2f km, %s)",
        i,
        e.road_class or "street",
        e.travel_mode or "driving",
        graph.nodes[e.from_id].name,
        graph.nodes[e.to_id].name,
        e.distance_km,
        format_duration(e.duration_min)
      )
    )
  end
end

return M
