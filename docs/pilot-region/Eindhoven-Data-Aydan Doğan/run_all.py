"""Run every source check in order. Quick by default; add --full for the long downloads.

    python run_all.py          # AHN sample tile, 3DBAG, OSM, OurAirports, openAIP, no-fly, KNMI, Luchtfoto
    python run_all.py --full   # also the whole-AOI AHN download and the adsb.lol day scans (30+ min)
Results: results/status-log.json
"""
import runpy
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

QUICK = [("01_ahn.py", ["--sample"]), ("02_3dbag.py", []), ("03_osm.py", []), ("04_ourairports.py", []),
         ("05_openaip.py", []), ("06_nofly.py", []), ("08_knmi.py", []), ("09_luchtfoto.py", [])]
FULL = [("01_ahn.py", []), ("07_adsb.py", [])]


def main():
    steps = QUICK + (FULL if "--full" in sys.argv else [])
    for script, args in steps:
        print(f"\n== {script} {' '.join(args)}")
        sys.argv = [script, *args]
        try:
            runpy.run_path(str(HERE / script), run_name="__main__")
        except Exception as e:  # noqa: BLE001 - keep going with the next source
            print(f"[FAIL] {script}: {type(e).__name__}: {e}")


if __name__ == "__main__":
    main()
