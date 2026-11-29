"""4. OurAirports - runway of Eindhoven Airport (EHEH), public domain.

The CSV's own heading field says 31 deg for runway 03, but the bearing between its two threshold
coordinates is about 34.9 deg; the Dutch eAIP gives 034.99 deg true. Use the computed value.

Output:
    data/ourairports_EHEH_runways.csv   the EHEH row(s) of runways.csv (committed)
    results/ourairports_EHEH.json       length, width, thresholds, computed bearing
"""
import csv
import io
import json
import math

from common import get, log
from config import AIRPORT_ICAO, DATA, RESULTS

URL = "https://davidmegginson.github.io/ourairports-data/runways.csv"


def bearing(lat1, lon1, lat2, lon2):
    p1, p2, dl = math.radians(lat1), math.radians(lat2), math.radians(lon2 - lon1)
    y = math.sin(dl) * math.cos(p2)
    x = math.cos(p1) * math.sin(p2) - math.sin(p1) * math.cos(p2) * math.cos(dl)
    return (math.degrees(math.atan2(y, x)) + 360) % 360


def haversine_m(lat1, lon1, lat2, lon2):
    p1, p2 = math.radians(lat1), math.radians(lat2)
    a = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return 2 * 6371000 * math.asin(math.sqrt(a))


def main():
    r = get(URL)
    if r.status_code != 200:
        log("04_ourairports", False, f"HTTP {r.status_code}")
        return
    rows = [x for x in csv.DictReader(io.StringIO(r.text)) if x["airport_ident"] == AIRPORT_ICAO]
    if not rows:
        log("04_ourairports", False, f"no runway rows for {AIRPORT_ICAO}")
        return
    with (DATA / "ourairports_EHEH_runways.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)

    out = []
    for x in rows:
        la1, lo1 = float(x["le_latitude_deg"]), float(x["le_longitude_deg"])
        la2, lo2 = float(x["he_latitude_deg"]), float(x["he_longitude_deg"])
        out.append({
            "runway": f'{x["le_ident"]}/{x["he_ident"]}',
            "length_m": round(int(x["length_ft"]) * 0.3048), "width_m": round(int(x["width_ft"]) * 0.3048),
            "surface": x["surface"],
            "threshold_le": [la1, lo1], "threshold_he": [la2, lo2],
            "threshold_distance_m": round(haversine_m(la1, lo1, la2, lo2)),
            "heading_in_csv_deg": float(x["le_heading_degT"] or "nan"),
            "bearing_computed_deg": round(bearing(la1, lo1, la2, lo2), 2),
        })
    (RESULTS / "ourairports_EHEH.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
    o = out[0]
    log("04_ourairports", True,
        f'{o["runway"]}: {o["length_m"]} x {o["width_m"]} m, bearing {o["bearing_computed_deg"]} deg '
        f'(CSV says {o["heading_in_csv_deg"]:.0f})')


if __name__ == "__main__":
    main()
