"""2. 3DBAG - every building in the AOI with measured heights, from the 3DBAG API (OGC API Features, CityJSON).

No account needed. The API pages 50 features at a time (about 140 pages for the AOI, a few minutes).
"numberMatched" in the API counts Building + BuildingPart objects, so it is about twice the real count.

Height attributes per building (metres above NAP):
    b3_h_maaiveld   ground level
    b3_h_dak_min / b3_h_dak_50p / b3_h_dak_70p / b3_h_dak_max   roof (min, median, 70th percentile, max)
    b3_h_nok        ridge
Height above ground used here: b3_h_dak_70p - b3_h_maaiveld (the 3DBAG-recommended LoD1.2 value).

Output:
    results/3dbag_buildings.csv    one row per building (id, year, roof type, heights)
    data/3dbag_aoi.city.jsonl      raw CityJSON features incl. 3D geometry (large, not committed)
"""
import csv
import json
import statistics

from common import get, log
from config import AOI_RD, DATA, RESULTS

URL = "https://api.3dbag.nl/collections/pand/items"
FIELDS = ["oorspronkelijkbouwjaar", "b3_dak_type", "b3_h_maaiveld", "b3_h_dak_min", "b3_h_dak_50p",
          "b3_h_dak_70p", "b3_h_dak_max", "b3_h_nok"]


def main():
    url = URL + "?bbox=" + ",".join(map(str, AOI_RD)) + "&limit=50"
    rows, seen, pages, meta = [], set(), 0, None
    raw = (DATA / "3dbag_aoi.city.jsonl").open("w", encoding="utf-8")
    while url:
        r = get(url, headers={"Accept": "application/json"})
        if r.status_code != 200:
            log("02_3dbag", False, f"HTTP {r.status_code} on page {pages + 1}")
            return
        j = r.json()
        pages += 1
        meta = meta or j.get("metadata")
        for f in j.get("features", []):
            raw.write(json.dumps(f) + "\n")
            for oid, o in f.get("CityObjects", {}).items():
                if o.get("type") != "Building" or oid in seen:
                    continue
                seen.add(oid)
                a = o.get("attributes", {})
                row = {"id": oid, **{k: a.get(k) for k in FIELDS}}
                if a.get("b3_h_dak_70p") is not None and a.get("b3_h_maaiveld") is not None:
                    row["height_above_ground_m"] = round(a["b3_h_dak_70p"] - a["b3_h_maaiveld"], 2)
                rows.append(row)
        nxt = next((l["href"] for l in j.get("links", []) if l.get("rel") == "next"), None)
        url = nxt
        if pages % 20 == 0:
            print(f"  {pages} pages, {len(rows)} buildings")
    raw.close()
    if meta:
        (DATA / "3dbag_metadata.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

    out = RESULTS / "3dbag_buildings.csv"
    with out.open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=["id", *FIELDS, "height_above_ground_m"])
        w.writeheader()
        w.writerows(rows)

    hs = sorted(r["height_above_ground_m"] for r in rows if "height_above_ground_m" in r)
    p95 = hs[int(len(hs) * 0.95)] if hs else None
    log("02_3dbag", bool(rows),
        f"{len(rows)} buildings, {len(hs)} with height; median {statistics.median(hs):.1f} m, "
        f"p95 {p95:.1f} m, max {hs[-1]:.1f} m ({pages} pages)" if hs else "no buildings returned",
        buildings=len(rows))


if __name__ == "__main__":
    main()
