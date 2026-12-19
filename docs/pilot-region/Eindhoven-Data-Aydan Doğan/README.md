# Eindhoven pilot region – open data sources (Aydan Doğan, CNG 2)

The nine open data sources we looked at for the Eindhoven pilot region. For each one you get a script that downloads
it, a short result, and a note on which part of the project it helps. All sources were checked live on
**24 Nov 2026**. The results agree with Yağız's test of 8 Nov (`../EindHoven-Yağız Akkaya/local-data-test/`) and
add three new findings, which are marked **NEW** below.

## Area of interest

| | West | South | East | North | CRS |
|---|---|---|---|---|---|
| AOI (airport + surroundings) | 5.355 | 51.440 | 5.420 | 51.470 | WGS84 (EPSG:4326) |
| AOI in Dutch RD | 152761 | 383434 | 157279 | 386772 | EPSG:28992 |
| Wider context (airspace) | 5.10 | 51.30 | 5.70 | 51.65 | WGS84 |

Airport: EHEH, reference point 51.4501 N, 5.3745 E. KNMI station: 370 Eindhoven.
Event day: **2025-11-22**, evening (UTC). Reference day for a normal evening: **2025-11-15**.
All values live in `config.py`. Change them there and every script follows.

## The 9 sources

| # | Source | What we get | Licence | Status 24 Nov 2026 | Key values | Helps |
|---|---|---|---|---|---|---|
| 1 | [AHN – PDOK WCS](https://service.pdok.nl/rws/ahn/wcs/v1_0?request=GetCapabilities&service=WCS) | DSM + DTM, 0.5 m GeoTIFF | CC0 | ✅ `dsm_05m`, `dtm_05m` (AHN4) | **NEW:** AHN5 for the Eindhoven region (flown 2024) is on the [AHN portal](https://www.ahn.nl), not on the WCS. AHN5 requires attribution | 3D terrain, line of sight, sensor placement |
| 2 | [3DBAG API](https://api.3dbag.nl/collections/pand/items) | every building with measured roof heights (CityJSON) | CC BY 4.0 | ✅ | 3,472 buildings, all with heights. Height above ground: median 6.2 m, p95 10.5 m, max 72.8 m. The API's `numberMatched` (6,946) also counts building parts | 3D map, occlusion for the camera, simulation scene |
| 3 | [OSM API v0.6](https://api.openstreetmap.org/api/0.6/map.json) | runway, taxiways, aprons, fences, buildings | ODbL 1.0 | ✅ (Overpass: 406 / no answer) | AOI has to be split into 4 quadrants (50,000-node limit) | base map, airport layout, threat-map background |
| 4 | [OurAirports runways.csv](https://davidmegginson.github.io/ourairports-data/runways.csv) | runway thresholds, length, width | Public domain | ✅ | 03/21, 3000 × 45 m. **NEW:** the CSV heading of 31° is wrong. The bearing computed from the thresholds is **34.9°**, and the [eAIP](https://eaip.lvnl.nl) gives 034.99° | runway axis, approach corridors |
| 5 | [openAIP export](https://storage.openaip.net/openaip-system-exports/nl_asp.geojson) | CTR, TMA, RMZ, TMZ, TSA, prohibited areas | CC BY-NC 4.0 | ✅ **NEW:** no account needed at this host (the old GCS bucket is requester-pays) | CTR EHEH class D GND–3000 ft MSL; TMA1 class C 1500 ft–FL65; RMZ EHEH GND–3000 ft; 21 areas near Eindhoven | airspace layer of the threat map, rule checks |
| 6 | [PDOK drone no-fly zones](https://service.pdok.nl/lvnl/drone-no-flyzones/wfs/v1_0?request=GetCapabilities&service=WFS) | – | – | ❌ 404, taken offline 30 Jun 2026 (LVNL request). A control endpoint on the same server returns 200 | use [GoDrone](https://www.godrone.nl) by hand, and openAIP for airspace | – |
| 7 | [adsb.lol globe_history_2025](https://github.com/adsblol/globe_history_2025/releases) | ADS-B traces of all aircraft, one day per release | ODbL 1.0 | ✅ | see "ADS-B result" below | "normal traffic" baseline, separating manned aircraft from drones |
| 8 | [KNMI hourly data](https://www.daggegevens.knmi.nl/klimatologie/uurgegevens) | wind, gusts, temperature, cloud, visibility, rain | CC BY 4.0 | ✅ (POST only; GET returns 500) | 22 Nov 17–24 UT: wind 4–5 m/s from 180°, gusts up to 9 m/s, −0.3 to 0.6 °C, dry, visibility 45–50 km, mostly overcast | camera/detection conditions, drone flyability |
| 9 | [PDOK Luchtfoto WMTS](https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0?request=GetCapabilities&service=WMTS) | aerial photos as map tiles | CC BY 4.0 | ✅ | `Actueel_ortho25` (25 cm), `Actueel_orthoHR` (8 cm), yearly layers since 2016, EPSG:3857/28992/4326 … | visual base map, labelling ground truth for the scene |

The 10-minute KNMI data needs a free API key from the [KNMI Data Platform](https://developer.dataplatform.knmi.nl).
`08_knmi.py --10min` lists those files, but this path has **not** been tested yet.

### ADS-B result (15 km around EHEH, below 5,000 ft, after 17:00 UTC)

| | 2025-11-15 (reference) | 2025-11-22 (event day) |
|---|---|---|
| Traces scanned | 62,531 | 66,048 |
| Aircraft in filter | 13 | 9 |
| Pattern | 1–4 aircraft in almost every 15-minute slot 17:00–21:30 | 17:00–17:30 one Ryanair, then **nothing until 21:30**, then 1–4 aircraft, almost all Transavia (TRA…) plus NAF11, until 23:59 |

Full per-aircraft lists (callsign, first/last time, lowest altitude) are in `results/adsb_*.json`.
Negative altitudes are barometric altitude on the ground and are not an error.

## Folder layout

```
config.py            AOI, airport, station, dates (edit here)
common.py            HTTP session with retry + results/status-log.json
01_ahn.py … 09_luchtfoto.py   one script per source (docstring at the top explains output and units)
run_all.py           runs them all (quick); --full adds the long downloads
data/                raw downloads. Ignored by git except three small snapshots:
  ourairports_EHEH_runways.csv                 the EHEH row from OurAirports
  openaip_eindhoven_airspace_2026-11-24.csv    airspace list near Eindhoven
  knmi_370_hourly_2025-11-22_17-24_snapshot.csv  event-evening weather (raw KNMI units)
results/             small processed results (committed)
  adsb_2025-11-15.json, adsb_2025-11-22.json, ourairports_EHEH.json
```

## How to run

```bash
cd "docs/pilot-region/Eindhoven-Data-Aydan Doğan"
pip install -r requirements.txt        # only "requests"
python run_all.py                       # ~5 min: every source except the big downloads
python 07_adsb.py                       # ~10–20 min per day (streams ~2 GB, saves nothing big)
python 07_adsb.py 2025-11-08            # any other day
python 01_ahn.py                        # whole AOI at 0.5 m (~30 tiles, several hundred MB)
python 09_luchtfoto.py 18               # aerial tiles at zoom 18; open results/luchtfoto_map.html
```

Each script prints `[OK]` or `[FAIL]` and writes one line to `results/status-log.json`. Run the scripts on your own
computer, because some cloud and university networks block these hosts.

## What was actually run for this commit

- **Run from the scripts:** the `07_adsb` results (both days) and the `04_ourairports` calculation (on the
  downloaded `runways.csv`).
- **Same URLs and parameters, checked in a browser on 24 Nov 2026:** AHN, 3DBAG, OSM, openAIP, no-fly, KNMI and
  Luchtfoto. The numbers above come from those checks.
- All scripts pass a syntax check, but they have **not** yet been run end to end on a normal network. If one of
  them fails for you, please open an issue or tell Aydan.

## Notes

- **Licences:** credit every source when you use it in a report or demo. openAIP is **non-commercial** (CC BY-NC).
  For OSM, write "© OpenStreetMap contributors".
- **Military side:** Eindhoven is also an air force base. This repo is public, so keep only open-data facts here. Do
  **not** add analyses of the base's coverage gaps, blind spots or weaknesses to this repo. Those stay private and
  go only to the advisors.
- Raw data is not committed because of its size. Run the scripts to download it again.
