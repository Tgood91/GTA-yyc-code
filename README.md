# GTA-yyc-code

Corridor routing data and exporters for the Android Studio corridor map
(Full Corridor and Dartmouth Loop views).

| File | What it does |
|---|---|
| `bc_ab_corridor.lua` | Corridor dataset: BC-AB (Hope to Calgary), North AB (Calgary to Edmonton) and the 12-hub, 21-leg Dartmouth Loop. |
| `pathfinder.lua` | Builds the routing graph (`travel_mode`, `include_paths`) and runs Dijkstra. |
| `geojson_loader.lua` | Distance helpers and a small JSON reader for GeoJSON files. |
| `helpers.lua` | Shared exporter helpers: JSON text, coordinates, bbox, file output, route printing. |
| `tufts_cove_highfield_zone.lua` | Dartmouth, Nova Scotia zone: Tufts Cove, Highfield Park, Albro Lake, Norris Cove, the Mont-Blanc cannon and the Jason MacCullough Park trails (21 hubs, 6 shared with the corridor; 18 driving and 9 walking legs) plus the park woods as a terrain area, with `merge_into_corridor` and an (x, z) metre projection. |
| `tuftsCoveHighfieldZone.ts` | The same zone in TypeScript: data, terrain, GeoJSON export, (x, z) projection and a Dijkstra router. |
| `bcAbCorridor.ts` | The corridor dataset (`bc_ab_corridor.lua`) in TypeScript, value for value. |
| `corridorExport.ts`, `export_corridor.ts` | TypeScript port of `run_corridor.lua`: merges the zone, writes the same GeoJSON text and runs the same route checks. |
| `parkMap.ts`, `parkStreets.ts`, `export_park_map.ts` | Jason MacCullough Park trail map (SVG) drawn from the data: woods, trails, hubs, real street shapes from Mapbox as background, and straight-line legs drawn faint as links. |
| `fictional/cinderQuay.ts`, `fictional/export_cinder_quay.ts` | Cinder Quay, a made-up waterfront district in the made-up city of Port Varrow: invented streets, landmarks, races, deliveries, collectibles and the fictional Kaiju GT-90 coupe. Local game metres, not real coordinates. |
| `golden/cinder_quay.golden.svg`, `fictional/cinderQuay.test.ts` | Checks for Cinder Quay (connectivity, walk-only pier and breakwater, race loops, golden SVG). `npm run test:quay`. |
| `golden/jason_maccullough_park.golden.svg`, `parkMap.golden.test.ts` | Golden SVG for the park map (exact match). |
| `golden/corridor.golden.geojson`, `corridor.golden.test.ts` | Golden JSON: the Lua and TypeScript exporters must both reproduce this file (features compared by id). |
| `export_zone.ts` | Writes the TypeScript zone to `tufts_cove_zone.geojson` for the schema check. |
| `test_tufts_cove_zone.lua`, `tuftsCoveHighfieldZone.test.ts` | Zone tests: counts, total length, shortest vs fastest from the MacKay Bridge, walking legs, merge. |
| `run_corridor.lua` | Merges the zone into the corridor and exports it all to `bc_ab_corridor.geojson`. |
| `route_albro_loop.lua` | Checks the Dartmouth Loop routes and exports `albro_highfield_primrose.geojson`. |
| `fetch_dartmouth_alleys_paths.py` | Pulls alleys, service lanes and paths from OpenStreetMap and merges them in. |
| `verify_geojson.ts` | Checks exported GeoJSON against `schema/corridor.schema.json` plus hub, bbox and distance cross-checks. |
| `darmouth-Lua` | Saved notes the code was built from. |

## Run

```bash
lua run_corridor.lua - bc_ab_corridor.geojson
lua route_albro_loop.lua albro_highfield_primrose.geojson
python3 fetch_dartmouth_alleys_paths.py \
  --out dartmouth_alleys_paths.geojson \
  --merge-into albro_highfield_primrose.geojson
```

`--input saved_overpass.json` reads a saved Overpass response instead of the
network; `--print-query` prints the Overpass query.

## Checks

Before copying files into `res/raw/` (needs Node 20+, `npm ci` once):

```bash
npm run verify -- bc_ab_corridor.geojson albro_highfield_primrose.geojson
npm run typecheck
npm run test:zone   # Lua + TypeScript zone tests
npm run zone        # TypeScript export -> JSON schema check
npm run corridor    # TypeScript corridor export -> JSON schema check
npm run test:golden # Lua and TypeScript corridor exports == golden JSON; park map == golden SVG
npm run park-map    # write jason_maccullough_park.svg
npm run golden:update  # regenerate the golden file from Lua after an intended data change
```

Code checks:

```bash
ruff check --select ALL --ignore D203,D213,T201 fetch_dartmouth_alleys_paths.py
ruff format --check fetch_dartmouth_alleys_paths.py
flake8 --max-line-length=88 fetch_dartmouth_alleys_paths.py
mypy --strict fetch_dartmouth_alleys_paths.py
bandit fetch_dartmouth_alleys_paths.py
luacheck --globals arg --max-line-length 88 *.lua
stylua --check --indent-type Spaces --indent-width 2 --column-width 88 *.lua
```

## Known gaps

- The three original driving legs between Albro Lake, Highfield Park Dr and
  Primrose St use placeholder per-leg values (marked in `bc_ab_corridor.lua`).
  Only their totals were in the notes.
- The BC-AB and North AB legs come from Mapbox Directions (typical traffic),
  not the Google Maps lookups the Dartmouth legs used, so the two sources can
  differ by a few percent.
