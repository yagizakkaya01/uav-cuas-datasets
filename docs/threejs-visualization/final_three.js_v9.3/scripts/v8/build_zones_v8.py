"""V8: input data for the drone zone layer (restricted / permitted areas).

Reads the OpenStreetMap extract used by V7 (osm.geojson from 04_osm.py, WGS84)
and writes public/models/zones/zones_v8.json in local metres
(x = RD east - origin, y = RD north - origin; origin = AOI centre, as in src/v7/geo.js).

Contents (all from OSM, (c) OpenStreetMap contributors, ODbL):
  - runway 03/21 centreline from the two aeroway=threshold nodes
  - military sites: landuse=military, military=barracks, military=base polygons

The zone RULES (runway buffer distance, 120 m ceiling) are applied in the browser
(src/v8/zones.js); this script only converts geometry. No official Dutch drone
zone dataset is openly available (see local-data-test/results/data-test-report.md).

Usage:
  python build_zones_v8.py --osm osm.geojson --out public/models/zones/zones_v8.json
"""
import argparse
import json
from pathlib import Path

from pyproj import Transformer
from shapely.geometry import shape, mapping
from shapely.ops import transform

AOI_RD = (152761, 383434, 157279, 386772)
ORIGIN_RD = ((AOI_RD[0] + AOI_RD[2]) / 2, (AOI_RD[1] + AOI_RD[3]) / 2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--osm", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    to_rd = Transformer.from_crs(4326, 28992, always_xy=True).transform

    def to_local(x, y, z=None):
        ex, ny = to_rd(x, y)
        return ex - ORIGIN_RD[0], ny - ORIGIN_RD[1]

    fc = json.loads(Path(a.osm).read_text(encoding="utf-8"))
    thresholds = {}
    military = []
    for f in fc["features"]:
        p = f["properties"]
        g = f.get("geometry")
        if not g:
            continue
        if p.get("aeroway") == "threshold" and g["type"] == "Point":
            thresholds[str(p.get("ref"))] = to_local(*g["coordinates"])
        kind = None
        if p.get("landuse") == "military":
            kind = "landuse=military"
        elif p.get("military") in ("barracks", "base"):
            kind = "military=" + p["military"]
        if kind and g["type"] in ("Polygon", "MultiPolygon"):
            geom = transform(to_local, shape(g)).buffer(0)
            polys = [geom] if geom.geom_type == "Polygon" else list(geom.geoms)
            for poly in polys:
                military.append({
                    "name": p.get("name") or kind,
                    "kind": kind,
                    "osm_id": p.get("osm_id"),
                    "area_m2": round(poly.area),
                    "ring": [[round(x, 2), round(y, 2)] for x, y in poly.simplify(0.5).exterior.coords]
                })

    if not {"03", "21"} <= thresholds.keys():
        raise SystemExit(f"runway thresholds 03/21 not found, got {sorted(thresholds)}")
    out = {
        "source": "OpenStreetMap via Overpass (04_osm.py), (c) OpenStreetMap contributors, ODbL",
        "crs": "local metres, origin RD " + str(ORIGIN_RD),
        "runway": {"name": "03/21", "from": "aeroway=threshold nodes",
                   "thr03": [round(v, 2) for v in thresholds["03"]],
                   "thr21": [round(v, 2) for v in thresholds["21"]]},
        "military": military,
    }
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps(out, indent=1), encoding="utf-8")
    import math
    (x0, y0), (x1, y1) = thresholds["03"], thresholds["21"]
    print(f"runway length {math.hypot(x1 - x0, y1 - y0):.0f} m, {len(military)} military polygons")


if __name__ == "__main__":
    main()
