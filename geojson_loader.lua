-- geojson_loader.lua
-- Distance helpers and a small JSON reader for GeoJSON files.
-- Compatible with Lua 5.1-5.4 and LuaJIT.

local M = {}

local EARTH_RADIUS_KM = 6371.0088

-- Great-circle distance between two lon/lat points, in kilometres.
function M.haversine_km(lon1, lat1, lon2, lat2)
  local rad = math.pi / 180.0
  local dlat = (lat2 - lat1) * rad
  local dlon = (lon2 - lon1) * rad
  local a = math.sin(dlat / 2) ^ 2
    + math.cos(lat1 * rad) * math.cos(lat2 * rad) * math.sin(dlon / 2) ^ 2
  return 2.0 * EARTH_RADIUS_KM * math.asin(math.min(1.0, math.sqrt(a)))
end

-- Total length of a LineString coordinate list ({ {lon, lat}, ... }), in km.
function M.line_length_km(coords)
  local total = 0.0
  for i = 2, #coords do
    local a, b = coords[i - 1], coords[i]
    total = total + M.haversine_km(a[1], a[2], b[1], b[2])
  end
  return total
end

-- Minimal JSON decoder (objects, arrays, strings, numbers, true/false/null).
-- JSON null becomes nil, so a missing key and a null key read the same.
local function decode_error(str, pos, msg)
  error(
    string.format("JSON error at byte %d: %s near %q", pos, msg, str:sub(pos, pos + 10))
  )
end

local function skip_ws(str, pos)
  local _, last = str:find("^[ \n\r\t]*", pos)
  return last + 1
end

local ESCAPES = {
  ['"'] = '"',
  ["\\"] = "\\",
  ["/"] = "/",
  b = "\b",
  f = "\f",
  n = "\n",
  r = "\r",
  t = "\t",
}

local function utf8_char(code)
  if code < 0x80 then
    return string.char(code)
  elseif code < 0x800 then
    return string.char(0xC0 + math.floor(code / 0x40), 0x80 + code % 0x40)
  elseif code < 0x10000 then
    return string.char(
      0xE0 + math.floor(code / 0x1000),
      0x80 + math.floor(code / 0x40) % 0x40,
      0x80 + code % 0x40
    )
  end
  return string.char(
    0xF0 + math.floor(code / 0x40000),
    0x80 + math.floor(code / 0x1000) % 0x40,
    0x80 + math.floor(code / 0x40) % 0x40,
    0x80 + code % 0x40
  )
end

local decode_value

local function decode_string(str, pos)
  local parts = {}
  local i = pos + 1
  while true do
    local ch = str:sub(i, i)
    if ch == "" then
      decode_error(str, pos, "unterminated string")
    elseif ch == '"' then
      return table.concat(parts), i + 1
    elseif ch == "\\" then
      local esc = str:sub(i + 1, i + 1)
      if esc == "u" then
        local hex = str:sub(i + 2, i + 5)
        local code = tonumber(hex, 16)
        if not code then
          decode_error(str, i, "bad \\u escape")
        end
        i = i + 6
        if code >= 0xD800 and code <= 0xDBFF and str:sub(i, i + 1) == "\\u" then
          local low = tonumber(str:sub(i + 2, i + 5), 16)
          if low and low >= 0xDC00 and low <= 0xDFFF then
            code = 0x10000 + (code - 0xD800) * 0x400 + (low - 0xDC00)
            i = i + 6
          end
        end
        parts[#parts + 1] = utf8_char(code)
      elseif ESCAPES[esc] then
        parts[#parts + 1] = ESCAPES[esc]
        i = i + 2
      else
        decode_error(str, i, "bad escape")
      end
    else
      local stop = str:find('["\\]', i) or (#str + 1)
      parts[#parts + 1] = str:sub(i, stop - 1)
      i = stop
    end
  end
end

local function decode_array(str, pos)
  local out = {}
  local n = 0
  pos = skip_ws(str, pos + 1)
  if str:sub(pos, pos) == "]" then
    return out, pos + 1
  end
  while true do
    local val
    val, pos = decode_value(str, pos)
    n = n + 1
    out[n] = val
    pos = skip_ws(str, pos)
    local ch = str:sub(pos, pos)
    if ch == "]" then
      return out, pos + 1
    elseif ch ~= "," then
      decode_error(str, pos, "expected ',' or ']'")
    end
    pos = skip_ws(str, pos + 1)
  end
end

local function decode_object(str, pos)
  local out = {}
  pos = skip_ws(str, pos + 1)
  if str:sub(pos, pos) == "}" then
    return out, pos + 1
  end
  while true do
    if str:sub(pos, pos) ~= '"' then
      decode_error(str, pos, "expected string key")
    end
    local key
    key, pos = decode_string(str, pos)
    pos = skip_ws(str, pos)
    if str:sub(pos, pos) ~= ":" then
      decode_error(str, pos, "expected ':'")
    end
    local val
    val, pos = decode_value(str, skip_ws(str, pos + 1))
    out[key] = val
    pos = skip_ws(str, pos)
    local ch = str:sub(pos, pos)
    if ch == "}" then
      return out, pos + 1
    elseif ch ~= "," then
      decode_error(str, pos, "expected ',' or '}'")
    end
    pos = skip_ws(str, pos + 1)
  end
end

decode_value = function(str, pos)
  pos = skip_ws(str, pos)
  local ch = str:sub(pos, pos)
  if ch == "{" then
    return decode_object(str, pos)
  elseif ch == "[" then
    return decode_array(str, pos)
  elseif ch == '"' then
    return decode_string(str, pos)
  elseif str:sub(pos, pos + 3) == "true" then
    return true, pos + 4
  elseif str:sub(pos, pos + 4) == "false" then
    return false, pos + 5
  elseif str:sub(pos, pos + 3) == "null" then
    return nil, pos + 4
  end
  local num = str:match("^-?%d+%.?%d*[eE]?[-+]?%d*", pos)
  if num and num ~= "" and tonumber(num) then
    return tonumber(num), pos + #num
  end
  decode_error(str, pos, "unexpected character")
end

function M.decode(str)
  local val, pos = decode_value(str, 1)
  pos = skip_ws(str, pos)
  if pos <= #str then
    decode_error(str, pos, "trailing data")
  end
  return val
end

-- Reads a GeoJSON FeatureCollection from disk.
function M.load(path)
  local fh, err = io.open(path, "rb")
  if not fh then
    return nil, "Failed to open " .. path .. ": " .. tostring(err)
  end
  local text = fh:read("*a")
  fh:close()
  local ok, doc = pcall(M.decode, text)
  if not ok then
    return nil, path .. ": " .. tostring(doc)
  end
  if type(doc) ~= "table" or type(doc.features) ~= "table" then
    return nil, path .. ": not a GeoJSON FeatureCollection"
  end
  return doc, nil
end

return M
