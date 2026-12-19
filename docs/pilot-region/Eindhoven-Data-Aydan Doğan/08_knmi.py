"""8. KNMI - hourly weather at station 370 (Eindhoven) for the incident and reference days.

The hourly service answers POST requests (a GET returned HTTP 500 in our test). No account needed.
Licence: CC BY 4.0 (credit KNMI).

Raw units -> converted columns:
    DD  wind direction, degrees (990 = variable)        FH/FF/FX  0.1 m/s  -> m/s
    T/TD temperature / dew point, 0.1 degC -> degC      N  cloud cover, octa (9 = sky invisible)
    VV  visibility code -> km (see vv_km)               U  relative humidity, %
    RH  rain in the hour, 0.1 mm (-1 = < 0.05 mm) -> mm  WW present-weather code
The "hour" is the hour ENDING at that UT time (hour 18 = 17:00-18:00 UTC).

Optional 10-minute data: set KNMI_API_KEY (free, from https://developer.dataplatform.knmi.nl)
and run with --10min; this only lists the matching files and is NOT tested yet.

Output: data/knmi_370_hourly_<days>.csv
"""
import csv
import io
import os
import sys

from common import get, log, post
from config import DATA, INCIDENT_DAY, KNMI_STATION, REFERENCE_DAY

URL = "https://www.daggegevens.knmi.nl/klimatologie/uurgegevens"
VARS = "DD:FH:FF:FX:T:TD:N:VV:WW:U:RH"


def vv_km(code):
    if code is None:
        return None
    if code <= 49:
        return code * 0.1
    if code == 50:
        return 5.5  # 5-6 km
    if 56 <= code <= 79:
        return float(code - 50)
    if 80 <= code <= 88:
        return 30 + (code - 80) * 5 + 2.5  # 80 = 30-35 km, 81 = 35-40 km, ... (mid value)
    if code == 89:
        return 70.0  # > 70 km
    return None


def num(s):
    s = s.strip()
    return int(s) if s not in ("", "-") else None


def fetch(day):
    d = day.replace("-", "")
    r = post(URL, data={"stns": str(KNMI_STATION), "vars": VARS, "start": d + "01", "end": d + "24", "fmt": "csv"})
    r.raise_for_status()
    lines = [l for l in r.text.splitlines() if l and not l.startswith("#")]
    out = []
    for row in csv.reader(io.StringIO("\n".join(lines))):
        if len(row) < 13:
            continue
        stn, date, hh, dd, fh, ff, fx, t, td, n, vv, ww, u, rh = (row + [""])[:14]
        g = {k: num(v) for k, v in dict(DD=dd, FH=fh, FF=ff, FX=fx, T=t, TD=td, N=n, VV=vv, WW=ww, U=u, RH=rh).items()}
        out.append({
            "date": f"{date[:4]}-{date[4:6]}-{date[6:]}", "hour_ut": int(hh), **g,
            "wind_mps": g["FF"] / 10 if g["FF"] is not None else None,
            "gust_mps": g["FX"] / 10 if g["FX"] is not None else None,
            "temp_c": g["T"] / 10 if g["T"] is not None else None,
            "dewpoint_c": g["TD"] / 10 if g["TD"] is not None else None,
            "visibility_km": vv_km(g["VV"]),
            "rain_mm": (0.0 if g["RH"] == -1 else g["RH"] / 10) if g["RH"] is not None else None,
        })
    return out


def ten_minute_listing():
    key = os.environ.get("KNMI_API_KEY")
    if not key:
        print("  --10min needs KNMI_API_KEY; skipped")
        return
    url = "https://api.dataplatform.knmi.nl/open-data/v1/datasets/10-minute-in-situ-meteorological-observations/versions/1.0/files"
    r = get(url, headers={"Authorization": key}, params={"maxKeys": 10, "startAfterFilename": f"KMDS__OPER_P___10M_OBS_L2_{INCIDENT_DAY.replace('-', '')}17"})
    log("08_knmi_10min", r.status_code == 200, f"file listing HTTP {r.status_code} (untested path)")


def main():
    rows = []
    for d in (REFERENCE_DAY, INCIDENT_DAY):
        try:
            rows += fetch(d)
        except Exception as e:  # noqa: BLE001
            log("08_knmi", False, f"{d}: {type(e).__name__}: {e}")
            return
    name = f"knmi_{KNMI_STATION}_hourly_{REFERENCE_DAY}_{INCIDENT_DAY[-2:]}.csv"
    with (DATA / name).open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    eve = [r for r in rows if r["date"] == INCIDENT_DAY and r["hour_ut"] >= 18]
    log("08_knmi", len(rows) == 48,
        f"{len(rows)} hourly rows; {INCIDENT_DAY} 17-24 UT: wind {min(r['wind_mps'] for r in eve)}-"
        f"{max(r['wind_mps'] for r in eve)} m/s, temp {min(r['temp_c'] for r in eve)}-{max(r['temp_c'] for r in eve)} C"
        if eve else f"{len(rows)} rows")
    if "--10min" in sys.argv:
        ten_minute_listing()


if __name__ == "__main__":
    main()
