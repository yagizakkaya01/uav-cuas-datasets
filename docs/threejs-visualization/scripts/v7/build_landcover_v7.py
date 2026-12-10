"""V7 surface layers: rasterise real OpenStreetMap features into draped texture layers.

New script; existing scripts are not changed. Input: osm.geojson from 04_osm.py (WGS84).
Output (--out): one RGBA PNG per layer + landcover_v7.json (extent, legend, counts, sources).
The PNGs share one grid that covers the whole V7 terrain (reference.json
required_raster_window_rd), so the browser drapes them on the terrain with UVs from x/y.

Layers (drawn bottom to top in the browser)
  landuse   OSM landuse / natural polygons (vegetation, farmland, sand, wetland)
  water     natural=water polygons
  roads     highway lines, buffered by the OSM width tag; without it by lanes x 3.5 m;
            without both by a per-class SYMBOL width (cartographic, not measured)
  airfield  aeroway=apron polygons, aeroway=runway lines buffered by their OSM width tag (45 m),
            aeroway=taxiway lines buffered by a SYMBOL width (no taxiway in this OSM extract
            has a width tag)
Nothing is generated where OSM has no feature; those pixels stay transparent.
Needs: numpy, rasterio, shapely, pyproj, Pillow
"""
import argparse
import json
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image
from pyproj import Transformer
from rasterio.features import rasterize
from rasterio.transform import from_origin
from shapely.geometry import shape, mapping
from shapely.ops import transform as shp_transform

LANDUSE = {   # tag value -> (legend label, RGB)
    "grass": ("Grass", (143, 179, 106)), "grassland": ("Grass", (143, 179, 106)),
    "meadow": ("Grass", (143, 179, 106)), "greenery": ("Grass", (143, 179, 106)),
    "forest": ("Forest / wood", (63, 107, 53)), "wood": ("Forest / wood", (63, 107, 53)),
    "farmland": ("Farmland / orchard", (201, 194, 122)), "orchard": ("Farmland / orchard", (201, 194, 122)),
    "plant_nursery": ("Farmland / orchard", (201, 194, 122)),
    "scrub": ("Scrub / shrubbery", (111, 138, 69)), "shrubbery": ("Scrub / shrubbery", (111, 138, 69)),
    "wetland": ("Wetland", (127, 163, 154)),
    "sand": ("Sand / beach", (217, 200, 154)), "beach": ("Sand / beach", (217, 200, 154)),
}
WATER = ("Water", (91, 143, 199))
RUNWAY = ("Runway (OSM width)", (58, 58, 60))
TAXIWAY = ("Taxiway (symbol width 23 m)", (85, 85, 89))
APRON = ("Apron", (138, 138, 142))
ROAD_MAJOR = ("Major road", (236, 232, 222))
ROAD_MINOR = ("Minor road / path", (207, 198, 176))
TAXIWAY_SYMBOL_M = 23.0   # ICAO Annex 14 minimum taxiway width for code E aircraft; symbol only
ROAD_SYMBOL_M = {"motorway": 14, "trunk": 10, "motorway_link": 6, "trunk_link": 6, "primary": 8,
                 "secondary": 7, "secondary_link": 5, "tertiary": 6, "unclassified": 5, "residential": 5,
                 "busway": 4, "service": 3.5, "track": 3, "cycleway": 2.5, "footway": 2, "path": 1.5,
                 "pedestrian": 3, "steps": 2, "platform": 2, "raceway": 6}
MAJOR = {"motorway", "trunk", "motorway_link", "trunk_link", "primary", "secondary", "secondary_link", "tertiary"}


def num(v):
    try:
        return float(str(v).replace(",", ".").split()[0])
    except (TypeError, ValueError, IndexError):
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--osm", required=True)
    ap.add_argument("--ref", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--px", type=float, default=1.25, help="pixel size in metres")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    ref = json.loads(Path(a.ref).read_text(encoding="utf-8"))
    cx, cy = ref["origin_rd"]
    x0, y0, x1, y1 = ref["required_raster_window_rd"]
    w, h = int(round((x1 - x0) / a.px)), int(round((y1 - y0) / a.px))
    tf = from_origin(x0, y1, a.px, a.px)
    to_rd = Transformer.from_crs(4326, 28992, always_xy=True).transform

    fc = json.loads(Path(a.osm).read_text(encoding="utf-8"))
    layers = {k: [] for k in ("landuse", "water", "roads", "airfield")}   # (geom, legend, rgb)
    counts = {k: Counter() for k in layers}
    skipped = Counter()
    for f in fc["features"]:
        p, gj = f["properties"], f["geometry"]
        g = shp_transform(to_rd, shape(gj))
        t = gj["type"]
        if t == "Polygon":
            key = p.get("landuse") or p.get("natural")
            if p.get("natural") == "water":
                layers["water"].append((g, *WATER)); counts["water"]["natural=water"] += 1
            elif key in LANDUSE:
                layers["landuse"].append((g, *LANDUSE[key])); counts["landuse"][key] += 1
            elif p.get("aeroway") == "apron":
                layers["airfield"].append((g, *APRON)); counts["airfield"]["apron"] += 1
        elif t == "LineString":
            aw, hw = p.get("aeroway"), p.get("highway")
            if aw == "runway":
                wd = num(p.get("width"))
                if wd is None:
                    skipped["runway without width"] += 1
                    continue
                layers["airfield"].append((g.buffer(wd / 2, cap_style=2), *RUNWAY)); counts["airfield"]["runway"] += 1
            elif aw == "taxiway":
                layers["airfield"].append((g.buffer(TAXIWAY_SYMBOL_M / 2, cap_style=2), *TAXIWAY))
                counts["airfield"]["taxiway (symbol width)"] += 1
            elif hw and hw != "proposed":
                wd, src = num(p.get("width")), "width tag"
                if wd is None and num(p.get("lanes")):
                    wd, src = num(p.get("lanes")) * 3.5, "lanes x 3.5 m"
                if wd is None:
                    wd, src = ROAD_SYMBOL_M.get(hw), "symbol width"
                if wd is None:
                    skipped[f"highway={hw}"] += 1
                    continue
                style = ROAD_MAJOR if hw in MAJOR else ROAD_MINOR
                layers["roads"].append((g.buffer(wd / 2, cap_style=2), *style)); counts["roads"][src] += 1
            elif hw == "proposed":
                skipped["highway=proposed (not built)"] += 1

    manifest = {"source": "OpenStreetMap via Overpass (04_osm.py), (c) OpenStreetMap contributors, ODbL",
                "extent_rd": [x0, y0, x1, y1],
                "extent_local": [x0 - cx, y0 - cy, x1 - cx, y1 - cy],
                "pixel_m": a.px, "size_px": [w, h], "layers": [], "skipped": dict(skipped),
                "taxiway_symbol_width_m": TAXIWAY_SYMBOL_M, "road_symbol_width_m": ROAD_SYMBOL_M}
    names = {"landuse": "Land use & vegetation (OSM)", "water": "Water (OSM)",
             "roads": "Roads & paths (OSM)", "airfield": "Runway, taxiways, aprons (OSM)"}
    # small-to-large order inside a layer is not needed; later features paint over earlier ones
    order = {"landuse": lambda it: -it[0].area}
    for key, items in layers.items():
        if key in order:
            items.sort(key=order[key])
        legend = {}
        for _, lab, rgb in items:
            legend.setdefault(lab, rgb)
        idx = {lab: i + 1 for i, lab in enumerate(legend)}
        cls = rasterize(((mapping(g), idx[lab]) for g, lab, _ in items if not g.is_empty),
                        out_shape=(h, w), transform=tf, fill=0, dtype="uint8", all_touched=False)
        rgba = np.zeros((h, w, 4), "uint8")
        for lab, i in idx.items():
            m = cls == i
            rgba[m, :3] = legend[lab]
            rgba[m, 3] = 255
        fn = f"landcover_v7_{key}.png"
        Image.fromarray(rgba, "RGBA").save(out / fn, optimize=True)
        cover = float((cls > 0).mean())
        manifest["layers"].append({"id": key, "name": names[key], "file": fn, "features": dict(counts[key]),
                                   "coverage_pct": round(100 * cover, 2),
                                   "legend": [{"label": lab, "color": "#%02x%02x%02x" % rgb} for lab, rgb in legend.items()]})
        print(f"{key:9s} {sum(counts[key].values()):5d} features  {100 * cover:5.1f} % of extent  -> {fn}")
    print("skipped", dict(skipped))
    (out / "landcover_v7.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
