"""1. AHN - terrain (DTM) and surface (DSM) elevation, 0.5 m, from the PDOK WCS.

The PDOK WCS serves AHN4 (flown 2020-2022), licence CC0. AHN5 (Eindhoven's southern region flown in 2024)
is only on the AHN portal (https://www.ahn.nl), not on this WCS.

Usage:
    python 01_ahn.py            # whole AOI in 1 km tiles, both layers (~16 MB per tile per layer)
    python 01_ahn.py --sample   # one 50 x 50 m tile, quick access test
Output: data/ahn/<layer>_<xmin>_<ymin>.tif  (GeoTIFF, EPSG:28992, float32 metres above NAP)
"""
import sys

from common import get, log
from config import AOI_RD, DATA

WCS = "https://service.pdok.nl/rws/ahn/wcs/v1_0"
LAYERS = ("dsm_05m", "dtm_05m")
TILE = 1000  # metres
OUT = DATA / "ahn"


def coverage(layer, x0, y0, x1, y1):
    params = [
        ("service", "WCS"), ("version", "2.0.1"), ("request", "GetCoverage"),
        ("coverageId", layer), ("format", "image/tiff"),
        ("subset", f"x({x0},{x1})"), ("subset", f"y({y0},{y1})"),
    ]
    return get(WCS, params=params)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    cap = get(WCS, params={"service": "WCS", "request": "GetCapabilities", "version": "2.0.1"})
    ids = [l for l in LAYERS if l in cap.text]
    if cap.status_code != 200 or len(ids) != 2:
        log("01_ahn", False, f"GetCapabilities HTTP {cap.status_code}, layers found: {ids}")
        return

    if "--sample" in sys.argv:
        boxes = [(154000, 385000, 154050, 385050)]
    else:
        x0, y0, x1, y1 = AOI_RD
        boxes = [(x, y, min(x + TILE, x1), min(y + TILE, y1))
                 for x in range(x0, x1, TILE) for y in range(y0, y1, TILE)]

    ok, total = 0, 0
    for layer in LAYERS:
        for b in boxes:
            r = coverage(layer, *b)
            path = OUT / f"{layer}_{b[0]}_{b[1]}.tif"
            if r.status_code == 200 and r.headers.get("content-type", "").startswith("image/tiff"):
                path.write_bytes(r.content)
                ok += 1
                total += len(r.content)
            else:
                print(f"  tile {layer} {b}: HTTP {r.status_code} {r.text[:120]!r}")
    log("01_ahn", ok == len(LAYERS) * len(boxes),
        f"AHN4 0.5 m DSM+DTM: {ok}/{len(LAYERS) * len(boxes)} tiles, {total / 1e6:.1f} MB in {OUT}")


if __name__ == "__main__":
    main()
