"""9. PDOK Luchtfoto - aerial imagery of the AOI as web-map tiles (WMTS), no account needed.

Layers: Actueel_ortho25 (25 cm, current), Actueel_orthoHR (8 cm, current) and yearly layers (2016 onwards).
Licence: CC BY 4.0 (credit "Beeldmateriaal Nederland / PDOK").

Usage:
    python 09_luchtfoto.py            # Actueel_ortho25, zoom 16 (about 20 tiles)
    python 09_luchtfoto.py 18         # other zoom level (zoom 19 is about 300 tiles)
Output:
    data/luchtfoto/<layer>/<z>/<x>/<y>.jpeg
    results/luchtfoto_map.html        Leaflet map that loads the live tiles + the AOI box (open in a browser)
"""
import math
import sys

from common import get, log
from config import AOI_WGS84, DATA, RESULTS

LAYER = "Actueel_ortho25"
TILE_URL = "https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/{layer}/EPSG:3857/{z}/{x}/{y}.jpeg"


def tile_xy(lon, lat, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def write_map():
    x0, y0, x1, y1 = AOI_WGS84
    html = f"""<!doctype html><meta charset="utf-8"><title>Eindhoven AOI - PDOK Luchtfoto</title>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<div id="m" style="position:fixed;inset:0"></div>
<script>
const m = L.map('m').fitBounds([[{y0},{x0}],[{y1},{x1}]]);
L.tileLayer('{TILE_URL.format(layer=LAYER, z='{z}', x='{x}', y='{y}')}',
  {{maxZoom: 21, attribution: 'Beeldmateriaal Nederland / PDOK (CC BY 4.0)'}}).addTo(m);
L.rectangle([[{y0},{x0}],[{y1},{x1}]], {{color:'#ff3b30', fill:false}}).addTo(m);
</script>"""
    (RESULTS / "luchtfoto_map.html").write_text(html, encoding="utf-8")


def main():
    z = int(sys.argv[1]) if len(sys.argv) > 1 else 16
    x0, y0, x1, y1 = AOI_WGS84
    tx0, ty0 = tile_xy(x0, y1, z)  # top-left
    tx1, ty1 = tile_xy(x1, y0, z)  # bottom-right
    ok = total = 0
    for x in range(tx0, tx1 + 1):
        for y in range(ty0, ty1 + 1):
            total += 1
            r = get(TILE_URL.format(layer=LAYER, z=z, x=x, y=y))
            if r.status_code == 200 and r.headers.get("content-type", "").startswith("image/"):
                p = DATA / "luchtfoto" / LAYER / str(z) / str(x)
                p.mkdir(parents=True, exist_ok=True)
                (p / f"{y}.jpeg").write_bytes(r.content)
                ok += 1
    write_map()
    log("09_luchtfoto", ok == total, f"{LAYER} zoom {z}: {ok}/{total} tiles; map in results/luchtfoto_map.html")


if __name__ == "__main__":
    main()
