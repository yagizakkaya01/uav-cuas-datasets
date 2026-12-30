"""Shared settings for the Eindhoven data scripts (same boxes as the team's local data test)."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"          # large raw downloads (ignored by git, except the small snapshots listed in .gitignore)
RESULTS = ROOT / "results"    # small outputs that can be committed

# Area of interest: Eindhoven Airport / Air Base (EHEH), about 4.5 x 3.3 km
AOI_WGS84 = (5.355, 51.440, 5.420, 51.470)       # lon_min, lat_min, lon_max, lat_max
AOI_RD = (152761, 383434, 157279, 386772)        # EPSG:28992 (RD New), same box

# Wider box for airspace (CTR/TMA are larger than the AOI)
CONTEXT_WGS84 = (5.10, 51.30, 5.70, 51.65)

AIRPORT_ICAO = "EHEH"
AIRPORT_ARP = (51.4501, 5.3745)                  # lat, lon (approximate aerodrome reference point)
KNMI_STATION = 370                               # Eindhoven

INCIDENT_DAY = "2025-11-22"                      # drone sightings, evening (local time = UTC+1)
REFERENCE_DAY = "2025-11-15"                     # same weekday, one week earlier

USER_AGENT = "uav-cuas-datasets-eindhoven-data/1.0 (METU NCC senior design project)"
TIMEOUT = 90

for d in (DATA, RESULTS):
    d.mkdir(parents=True, exist_ok=True)
