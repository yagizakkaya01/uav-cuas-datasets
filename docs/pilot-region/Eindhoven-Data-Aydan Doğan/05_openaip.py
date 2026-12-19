"""5. openAIP - airspace around Eindhoven (CTR, TMA, RMZ, TMZ, TSA, prohibited areas).

The public country export is downloadable without an account from the new storage host
(the older Google Cloud bucket is "requester pays" and fails anonymously).
Licence: CC BY-NC 4.0 - fine for a university project, not for commercial use; credit openAIP.

Output:
    data/openaip_nl_asp.geojson                     full Dutch export (not committed)
    data/openaip_eindhoven_airspace_<date>.csv      decoded list near Eindhoven (committed snapshot)
    results/openaip_eindhoven.geojson               same features with geometry, for a map layer
"""
import csv
import datetime
import json

from common import get, log
from config import CONTEXT_WGS84, DATA, RESULTS

URL = "https://storage.openaip.net/openaip-system-exports/nl_asp.geojson"

TYPE = {0: "Other", 1: "Restricted", 2: "Danger", 3: "Prohibited", 4: "CTR", 5: "TMZ", 6: "RMZ", 7: "TMA",
        8: "TRA", 9: "TSA", 10: "FIR", 11: "UIR", 12: "ADIZ", 13: "ATZ", 14: "MATZ", 15: "Airway",
        16: "MTR", 17: "Alert", 18: "Warning", 19: "Protected", 20: "HTZ", 21: "Gliding sector",
        22: "TRP", 23: "TIZ", 24: "TIA", 25: "MTA", 26: "CTA", 27: "ACC sector", 28: "Aerial sporting/recreational",
        29: "Low altitude overflight restriction", 30: "MRT", 31: "TFR", 32: "VFR sector", 33: "FIS sector",
        34: "LTA", 35: "UTA", 36: "MCTR"}
ICAO_CLASS = {0: "A", 1: "B", 2: "C", 3: "D", 4: "E", 5: "F", 6: "G", 8: "unclassified"}
UNIT = {0: "m", 1: "ft", 6: "FL"}
DATUM = {0: "GND", 1: "MSL", 2: "STD"}


def limit(d):
    if not d:
        return ""
    v, u, ref = d.get("value"), UNIT.get(d.get("unit"), "?"), DATUM.get(d.get("referenceDatum"), "?")
    if ref == "GND" and v == 0:
        return "GND"
    return f"FL{v}" if u == "FL" else f"{v} {u} {ref}"


def bbox_of(geom):
    pts = []

    def walk(c):
        if isinstance(c[0], (int, float)):
            pts.append(c)
        else:
            for k in c:
                walk(k)
    walk(geom["coordinates"])
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def intersects(a, b):
    return not (a[2] < b[0] or a[0] > b[2] or a[3] < b[1] or a[1] > b[3])


def main():
    r = get(URL)
    if r.status_code != 200:
        log("05_openaip", False, f"HTTP {r.status_code}")
        return
    (DATA / "openaip_nl_asp.geojson").write_bytes(r.content)
    feats = r.json()["features"]
    near = [f for f in feats if f.get("geometry") and intersects(bbox_of(f["geometry"]), CONTEXT_WGS84)]

    rows = []
    for f in near:
        p = f["properties"]
        rows.append({"name": p.get("name"), "type": TYPE.get(p.get("type"), p.get("type")),
                     "icao_class": ICAO_CLASS.get(p.get("icaoClass"), p.get("icaoClass")),
                     "lower": limit(p.get("lowerLimit")), "upper": limit(p.get("upperLimit")),
                     "country": p.get("country")})
    rows.sort(key=lambda x: (str(x["type"]), str(x["name"])))
    day = datetime.date.today().isoformat()
    with (DATA / f"openaip_eindhoven_airspace_{day}.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    (RESULTS / "openaip_eindhoven.geojson").write_text(
        json.dumps({"type": "FeatureCollection", "features": near}), encoding="utf-8")
    ctr = [x for x in rows if x["name"] and "EHEH" in x["name"] and x["type"] == "CTR"]
    log("05_openaip", bool(ctr),
        f"{len(feats)} NL features, {len(near)} near Eindhoven; "
        + (f'CTR EHEH class {ctr[0]["icao_class"]} {ctr[0]["lower"]} - {ctr[0]["upper"]}' if ctr else "CTR EHEH missing"))


if __name__ == "__main__":
    main()
