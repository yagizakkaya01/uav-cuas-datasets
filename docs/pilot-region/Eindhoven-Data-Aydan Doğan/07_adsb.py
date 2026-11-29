"""7. adsb.lol - historical ADS-B traffic near Eindhoven Airport on a given evening.

adsb.lol publishes one full day of global readsb traces per GitHub release
(repo adsblol/globe_history_2025, licence ODbL 1.0). Each day is a split tar (.aa + .ab, ~1.5-2 GB total).
This script streams the tar (nothing large is saved to disk) and keeps aircraft that are
within RADIUS_KM of the airport, below MAX_ALT_FT, from FROM_HOUR UTC onwards, in 15-minute bins.

Usage:
    python 07_adsb.py                 # INCIDENT_DAY and REFERENCE_DAY from config.py
    python 07_adsb.py 2025-11-08      # any other day
Output: results/adsb_<day>.json  (traces scanned, aircraft count, per-bin counts, aircraft list)
Runtime: 10-20 min per day, mostly download.
"""
import datetime
import gzip
import json
import math
import sys
import tarfile
from collections import defaultdict

from common import SESSION, log
from config import AIRPORT_ARP, INCIDENT_DAY, REFERENCE_DAY, RESULTS

RADIUS_KM, MAX_ALT_FT, FROM_HOUR = 15, 5000, 17
REPO = "https://github.com/adsblol/globe_history_2025/releases/download"
LAT0, LON0 = AIRPORT_ARP


class SplitStream:
    """File-like object that reads several URLs one after another (the .aa, .ab parts)."""

    def __init__(self, urls):
        self.urls, self.r = list(urls), None

    def read(self, n=-1):
        while True:
            if self.r is None:
                if not self.urls:
                    return b""
                url = self.urls.pop(0)
                self.r = SESSION.get(url, stream=True, timeout=120)
                if self.r.status_code == 404:  # no further part
                    self.r, self.urls = None, []
                    return b""
                self.r.raise_for_status()
            chunk = self.r.raw.read(n if n and n > 0 else 1 << 20)
            if chunk:
                return chunk
            self.r = None


def dist_km(lat, lon):
    dlat, dlon = math.radians(lat - LAT0), math.radians(lon - LON0)
    return 6371 * math.hypot(dlat, dlon * math.cos(math.radians((lat + LAT0) / 2)))


def scan(day):
    tag = f"v{day.replace('-', '.')}-planes-readsb-prod-0"
    urls = [f"{REPO}/{tag}/{tag}.tar.{p}" for p in ("aa", "ab", "ac")]
    tf = tarfile.open(fileobj=SplitStream(urls), mode="r|")
    bins, hits, n = defaultdict(set), {}, 0
    for m in tf:
        if not m.isfile() or "traces" not in m.name:
            continue
        n += 1
        raw = tf.extractfile(m).read()
        if raw[:2] == b"\x1f\x8b":
            raw = gzip.decompress(raw)
        try:
            j = json.loads(raw)
        except ValueError:
            continue
        t0, icao = j.get("timestamp", 0), j.get("icao")
        for pt in j.get("trace", []):
            lat, lon, alt = pt[1], pt[2], pt[3]
            if lat is None or lon is None or abs(lat - LAT0) > 0.2 or abs(lon - LON0) > 0.3:
                continue
            a = 0 if alt == "ground" else alt
            if a is None or a >= MAX_ALT_FT or dist_km(lat, lon) > RADIUS_KM:
                continue
            dt = datetime.datetime.fromtimestamp(t0 + pt[0], datetime.timezone.utc)
            if dt.strftime("%Y-%m-%d") != day or dt.hour < FROM_HOUR:
                continue
            cs = pt[8].get("flight", "").strip() if len(pt) > 8 and isinstance(pt[8], dict) else ""
            bins[dt.hour * 4 + dt.minute // 15].add(icao)
            h = hits.setdefault(icao, {"callsign": cs, "first": dt, "last": dt, "min_alt_ft": a})
            h["last"], h["min_alt_ft"], h["callsign"] = dt, min(h["min_alt_ft"], a), h["callsign"] or cs
        if n % 20000 == 0:
            print(f"  {day}: {n} traces scanned, {len(hits)} aircraft so far")
    return {
        "day": day, "filter": {"radius_km": RADIUS_KM, "max_alt_ft": MAX_ALT_FT, "from_hour_utc": FROM_HOUR,
                               "centre": AIRPORT_ARP},
        "traces_scanned": n, "aircraft": len(hits),
        "bins_utc": {f"{b // 4:02d}:{b % 4 * 15:02d}": len(v) for b, v in sorted(bins.items())},
        "list": [{"icao": k, "callsign": v["callsign"], "first_utc": f'{v["first"]:%H:%M}',
                  "last_utc": f'{v["last"]:%H:%M}', "min_alt_ft": v["min_alt_ft"]}
                 for k, v in sorted(hits.items(), key=lambda x: x[1]["first"])],
    }


def main():
    days = sys.argv[1:] or [INCIDENT_DAY, REFERENCE_DAY]
    for d in days:
        try:
            out = scan(d)
        except Exception as e:  # noqa: BLE001 - report any download/parse problem in the log
            log(f"07_adsb_{d}", False, f"{type(e).__name__}: {e}")
            continue
        (RESULTS / f"adsb_{d}.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
        log(f"07_adsb_{d}", out["traces_scanned"] > 0,
            f'{out["traces_scanned"]} traces, {out["aircraft"]} aircraft within {RADIUS_KM} km below {MAX_ALT_FT} ft '
            f"after {FROM_HOUR}:00 UTC")


if __name__ == "__main__":
    main()
