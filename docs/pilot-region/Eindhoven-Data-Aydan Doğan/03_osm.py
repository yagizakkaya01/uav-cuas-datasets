"""3. OpenStreetMap - airfield layout (runway, taxiways, aprons, fences) and buildings in the AOI.

Overpass returned HTTP 406 / no answer during our test, so this uses the main OSM API v0.6 "map" call.
That call refuses boxes with more than 50,000 nodes, so the AOI is split into 4 quadrants and merged.
Licence: ODbL 1.0 - credit "(c) OpenStreetMap contributors".

Output:
    data/osm_aoi.json             merged raw OSM elements (nodes, ways, relations)
    results/osm_aeroway.geojson   aeroway ways (runway, taxiway, apron, ...) as LineStrings
    results/osm_summary.json      counts per aeroway type, building count
"""
import collections
import json

from common import get, log
from config import AOI_WGS84, DATA, RESULTS

API = "https://api.openstreetmap.org/api/0.6/map.json"


def quadrants(b):
    x0, y0, x1, y1 = b
    xm, ym = (x0 + x1) / 2, (y0 + y1) / 2
    return [(x0, y0, xm, ym), (xm, y0, x1, ym), (x0, ym, xm, y1), (xm, ym, x1, y1)]


def main():
    elems = {}
    for q in quadrants(AOI_WGS84):
        r = get(API, params={"bbox": ",".join(f"{v:.5f}" for v in q)})
        if r.status_code != 200:
            log("03_osm", False, f"HTTP {r.status_code} for quadrant {q}: {r.text[:120]!r}")
            return
        for e in r.json().get("elements", []):
            elems[(e["type"], e["id"])] = e  # dedupe elements shared between quadrants
    allel = list(elems.values())
    (DATA / "osm_aoi.json").write_text(json.dumps({"elements": allel}), encoding="utf-8")

    nodes = {e["id"]: (e["lon"], e["lat"]) for e in allel if e["type"] == "node"}
    ways = [e for e in allel if e["type"] == "way"]
    aero = collections.Counter()
    feats = []
    for w in ways:
        t = w.get("tags", {})
        if "aeroway" in t:
            aero[t["aeroway"]] += 1
            coords = [nodes[n] for n in w["nodes"] if n in nodes]
            feats.append({"type": "Feature", "properties": {"id": w["id"], **t},
                          "geometry": {"type": "LineString", "coordinates": coords}})
    buildings = sum(1 for e in allel if e["type"] in ("way", "relation") and "building" in e.get("tags", {}))

    (RESULTS / "osm_aeroway.geojson").write_text(
        json.dumps({"type": "FeatureCollection", "features": feats}), encoding="utf-8")
    summary = {"elements": len(allel), "nodes": len(nodes), "ways": len(ways),
               "buildings": buildings, "aeroway": dict(aero.most_common())}
    (RESULTS / "osm_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    log("03_osm", aero.get("runway", 0) > 0,
        f"{len(allel)} elements, {buildings} buildings, aeroway {dict(aero.most_common(6))}")


if __name__ == "__main__":
    main()
