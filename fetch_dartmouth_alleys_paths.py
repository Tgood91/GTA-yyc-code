# Copyright (c) 2026 Tgood91. All rights reserved.
"""Fetch Dartmouth alleys, service lanes and paths from OpenStreetMap.

Queries the Overpass API for highway=service ways (alleys, apartment
driveways, parking aisles) and walking paths inside a bounding box, turns
them into GeoJSON LineStrings with road_class and travel_mode, and can merge
them into an existing FeatureCollection such as albro_highfield_primrose.geojson.

Example:
    python3 fetch_dartmouth_alleys_paths.py \
      --out dartmouth_alleys_paths.geojson \
      --merge-into albro_highfield_primrose.geojson

"""

from __future__ import annotations

import argparse
import itertools
import json
import math
import sys
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

# (south, west, north, east). Reaches south to Lawtons Drugs Primrose Street
# (44.681312) and west to Joseph Young Street.
DEFAULT_BBOX = (44.6800, -63.5915, 44.6920, -63.5770)

OVERPASS_URL = "https://overpass-api.de/api/interpreter"
USER_AGENT = "dartmouth-alleys-fetch/1.0"
REQUEST_TIMEOUT_S = 60

AREA = "maritimes_ns"
OSM_ID_PREFIX = "osm_way_"
EARTH_RADIUS_KM = 6371.0088

ALLEY_SPEED_KMH = 15.0
PATH_SPEED_KMH = 5.0
STEPS_SPEED_KMH = 2.0

PATH_HIGHWAY_TAGS = frozenset(
    {"footway", "path", "pedestrian", "steps", "cycleway", "bridleway"},
)

SERVICE_LABELS: dict[str, str] = {
    "alley": "Alley",
    "driveway": "Service Driveway",
    "parking_aisle": "Parking Aisle",
}

Bbox = tuple[float, float, float, float]
Feature = dict[str, Any]


def haversine_km(lon1: float, lat1: float, lon2: float, lat2: float) -> float:
    """Return the great-circle distance between two lon/lat points in km."""
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2) ** 2
    )
    return 2.0 * EARTH_RADIUS_KM * math.asin(min(1.0, math.sqrt(a)))


def line_length_km(coords: list[list[float]]) -> float:
    """Return the length of a [[lon, lat], ...] line in km."""
    return sum(
        haversine_km(a[0], a[1], b[0], b[1]) for a, b in itertools.pairwise(coords)
    )


def format_duration(minutes: float) -> str:
    """Format minutes like the Lua side: '< 1 min', '4 mins', '1 hr 5 mins'."""
    if minutes < 1.0:
        return "< 1 min"
    total = math.floor(minutes + 0.5)
    hours, mins = divmod(total, 60)

    def unit(n: int, word: str) -> str:
        return f"{n} {word}" + ("" if n == 1 else "s")

    if hours == 0:
        return unit(mins, "min")
    if mins == 0:
        return unit(hours, "hr")
    return f"{unit(hours, 'hr')} {unit(mins, 'min')}"


def build_overpass_query(bbox: tuple[float, float, float, float]) -> str:
    """Build an Overpass QL query for alleys, service lanes, and paths."""
    south, west, north, east = bbox
    bounds = f"{south:.6f},{west:.6f},{north:.6f},{east:.6f}"
    return (
        "[out:json][timeout:25];\n"
        "(\n"
        f'  way["highway"="service"]({bounds});\n'
        '  way["highway"~"^(footway|path|pedestrian|steps|cycleway|'
        f'bridleway)$"]({bounds});\n'
        ");\n"
        "out geom;\n"
    )


def classify_way(tags: dict[str, Any]) -> tuple[str, str, float, str] | None:
    """Return (road_class, travel_mode, speed_kmh, display_label) or None."""
    highway = str(tags.get("highway", "")).strip().lower()
    service = str(tags.get("service", "")).strip().lower()
    raw_name = str(tags.get("name", "")).strip()

    if highway == "service":
        fallback = SERVICE_LABELS.get(service, "Service Lane")
        label = raw_name or fallback
        return ("alley", "driving", ALLEY_SPEED_KMH, label)
    if highway in PATH_HIGHWAY_TAGS:
        speed = STEPS_SPEED_KMH if highway == "steps" else PATH_SPEED_KMH
        label = raw_name or highway.replace("_", " ").title()
        return ("path", "walking", speed, label)
    return None


def fetch_overpass(query: str, url: str = OVERPASS_URL) -> dict[str, Any]:
    """POST a query to an Overpass API endpoint and return the decoded JSON."""
    if urllib.parse.urlparse(url).scheme != "https":
        msg = f"Overpass URL must use https: {url}"
        raise ValueError(msg)
    body = urllib.parse.urlencode({"data": query}).encode("utf-8")
    request = urllib.request.Request(  # noqa: S310 - scheme checked above
        url,
        data=body,
        headers={"User-Agent": USER_AGENT},
        method="POST",
    )
    with urllib.request.urlopen(  # noqa: S310  # nosec B310
        request,
        timeout=REQUEST_TIMEOUT_S,
    ) as response:
        data: dict[str, Any] = json.loads(response.read().decode("utf-8"))
    return data


def overpass_to_features(data: dict[str, Any]) -> list[Feature]:
    """Convert Overpass 'out geom' ways into GeoJSON LineString features."""
    features: list[Feature] = []
    for element in data.get("elements", []):
        if element.get("type") != "way":
            continue
        tags: dict[str, Any] = element.get("tags", {})
        kind = classify_way(tags)
        geometry = element.get("geometry") or []
        if kind is None or len(geometry) < 2:  # noqa: PLR2004
            continue
        road_class, travel_mode, speed_kmh, label = kind
        coords = [
            [round(float(pt["lon"]), 6), round(float(pt["lat"]), 6)] for pt in geometry
        ]
        distance_km = round(line_length_km(coords), 3)
        duration_min = round(distance_km / speed_kmh * 60.0, 1)
        props: dict[str, Any] = {
            "id": f"{OSM_ID_PREFIX}{element.get('id')}",
            "area": AREA,
            "road_class": road_class,
            "travel_mode": travel_mode,
            "highway": label,
            "osm_highway": str(tags.get("highway", "")).strip().lower(),
            # The app's parser reads "from"/"to" with getString, which throws
            # when a key is missing. OSM ways join no named hubs, so send "".
            "from": "",
            "to": "",
            "distance_km": distance_km,
            "duration_min": duration_min,
            "duration": format_duration(duration_min),
            "delay_level": "N/A",
        }
        service = str(tags.get("service", "")).strip().lower()
        if service:
            props["service_type"] = service
        features.append(
            {
                "type": "Feature",
                "properties": props,
                "geometry": {"type": "LineString", "coordinates": coords},
            },
        )
    return features


def compute_bbox(features: list[Feature]) -> list[float] | None:
    """Return [min_lon, min_lat, max_lon, max_lat] over Points and Lines."""
    points: list[list[float]] = []
    for feature in features:
        geometry = feature.get("geometry") or {}
        if geometry.get("type") == "Point":
            points.append(geometry["coordinates"])
        elif geometry.get("type") == "LineString":
            points.extend(geometry["coordinates"])
    if not points:
        return None
    lons = [p[0] for p in points]
    lats = [p[1] for p in points]
    return [min(lons), min(lats), max(lons), max(lats)]


def feature_collection(features: list[Feature]) -> dict[str, Any]:
    """Wrap features in a FeatureCollection with a bbox and metadata."""
    doc: dict[str, Any] = {"type": "FeatureCollection"}
    bbox = compute_bbox(features)
    if bbox is not None:
        doc["bbox"] = bbox
    doc["metadata"] = {
        "crs": "EPSG:4326",
        "source": "OpenStreetMap contributors (ODbL), via Overpass API",
    }
    doc["features"] = features
    return doc


def write_geojson(path: Path, doc: dict[str, Any]) -> None:
    """Write a GeoJSON document with a trailing newline."""
    path.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")


def merge_into(path: Path, new_features: list[Feature]) -> tuple[int, int]:
    """Merge OSM features into an existing FeatureCollection file.

    Earlier OSM features (ids starting with 'osm_way_') are replaced, so the
    merge can be rerun. Returns (features kept, OSM features added).
    """
    doc: dict[str, Any] = json.loads(path.read_text(encoding="utf-8"))
    if doc.get("type") != "FeatureCollection":
        msg = f"{path} is not a GeoJSON FeatureCollection"
        raise ValueError(msg)
    kept = [
        f
        for f in doc.get("features", [])
        if not str(f.get("properties", {}).get("id", "")).startswith(
            OSM_ID_PREFIX,
        )
    ]
    doc["features"] = kept + new_features
    bbox = compute_bbox(doc["features"])
    if bbox is not None:
        doc["bbox"] = bbox
    metadata = doc.setdefault("metadata", {})
    layers = metadata.setdefault("layers", [])
    if "alleys" not in layers:
        layers.append("alleys")
    write_geojson(path, doc)
    return len(kept), len(new_features)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    """Parse command-line options."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument(
        "--bbox",
        nargs=4,
        type=float,
        metavar=("SOUTH", "WEST", "NORTH", "EAST"),
        default=DEFAULT_BBOX,
        help="bounding box to query (default: %(default)s)",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=Path("dartmouth_alleys_paths.geojson"),
        help="GeoJSON file to write the OSM features to",
    )
    parser.add_argument(
        "--merge-into",
        type=Path,
        help="existing FeatureCollection to merge the OSM features into",
    )
    parser.add_argument(
        "--input",
        type=Path,
        help="read a saved Overpass JSON response instead of the network",
    )
    parser.add_argument(
        "--overpass-url",
        default=OVERPASS_URL,
        help="Overpass API endpoint (https only)",
    )
    parser.add_argument(
        "--print-query",
        action="store_true",
        help="print the Overpass query and exit",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    """Run the fetch, write and optional merge."""
    args = parse_args(argv)
    bbox: Bbox = (args.bbox[0], args.bbox[1], args.bbox[2], args.bbox[3])
    query = build_overpass_query(bbox)
    if args.print_query:
        sys.stdout.write(query)
        return 0

    if args.input is not None:
        data = json.loads(args.input.read_text(encoding="utf-8"))
    else:
        data = fetch_overpass(query, args.overpass_url)

    features = overpass_to_features(data)
    write_geojson(args.out, feature_collection(features))
    alleys = sum(1 for f in features if f["properties"]["road_class"] == "alley")
    sys.stdout.write(
        f"Wrote {len(features)} OSM ways ({alleys} alleys/service lanes, "
        f"{len(features) - alleys} paths) -> {args.out}\n",
    )

    if args.merge_into is not None:
        kept, added = merge_into(args.merge_into, features)
        sys.stdout.write(
            f"Merged into {args.merge_into}: {kept} existing + {added} OSM\n",
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
