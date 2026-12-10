# Layer 1 — Geospatial & Sensor Data Ingestion

![Sources](https://img.shields.io/badge/sources-19-informational)

This layer handles terrain modeling, road/building context, baseline air-traffic patterns, real UAV detection/tracking sensor data, and real-world incident geolocation. It is the foundation the grid/graph engine (Layer 3) and the fusion layer (Layer 4) build on.

> 🇹🇷 **Kısaca:** Sistemin temel verileri burada. Arazinin yükseklik haritası, yollar ve binalar, normal hava trafiği, kamera/radar/ses ile kaydedilmiş gerçek dron tespit verileri ve daha önce yaşanmış dron olaylarının konumları bu katmanda yer alır.

[← Back to README](../README.md)

---

## 1.1 Terrain / GIS

> **Note (Nov 2026):** the global 30 m models below were the first terrain sources checked. The pilot-region candidates use national LiDAR models where they exist (for example AHN 0.5 m for Eindhoven); see [`docs/pilot-region/`](../docs/pilot-region/). A 30 m model differs from AHN by 3.3 m RMSE in the Eindhoven test, so it is a fallback, not the primary source.

| Source | Status | License | Notes |
|---|:---:|---|---|
| **[Copernicus DEM GLO-30 — OpenTopography](https://opentopography.org)** | 🟡 | Free, attribution required (DLR/Airbus/ESA) | Global DSM, 30 m resolution, COG/GeoTIFF. **What to look for:** on the Data Catalog page, find "Copernicus 30m Global DEM" → "Get Copernicus 30m Data" → draw your AOI bounding box → select product type **DSM**, format **GeoTIFF**. Excluded countries: only Armenia & Azerbaijan — Turkey is fully covered. |
| **[Copernicus DEM — AWS Registry of Open Data](https://registry.opendata.aws/copernicus-dem)** | 🟡 | Free, attribution required | Direct S3 bucket access (`copernicus-dem-30m`) if the web GUI is unreliable — pull tiles by lat/lon tile name (`Copernicus_DSM_COG_30_N**_00_E**_00_DEM`). |
| **[Copernicus Data Space Ecosystem](https://dataspace.copernicus.eu)** | 🟡 | Free, attribution required | Register → "Copernicus Browser" → add DEM layer → draw AOI → download GLO-30 DGED product. |
| **[ALOS World 3D-30m (AW3D30) — OpenTopography](https://portal.opentopography.org/dataCatalog)** | ✅ | Free (JAXA) | **Personally verified — accessible.** Global DSM, 30 m, coverage to ~82° N/S (includes Turkey). Vertical datum EGM1996 (differs from Copernicus's EGM2008 — reconcile when merging). Easier GUI download than Copernicus; used as primary terrain source, cross-checked against GLO-30. |
| **[OpenStreetMap — Geofabrik extracts](https://download.geofabrik.de)** | 🟡 | ODbL (share-alike) | **[Turkey extract](https://download.geofabrik.de/europe/turkey.html) — personally verified.** Download `.osm.pbf`, filter tags with `osmium tags-filter` before loading: `highway=*` (road network), `building=*`, `landuse=military` / `military=*` (facility boundaries), `aeroway=*` (airports), `natural=water` / `natural=wood` (terrain cover). Load into PostGIS with `osm2pgsql --slim`. |

## 1.2 Baseline Air-Traffic / Track Data

| Source | Status | License | Notes |
|---|:---:|---|---|
| **[OpenSky Network](https://opensky-network.org)** | 🟡 | Free for academic/research use; commercial use requires separate license | Use the **Trino/SQL interface**, not the 30-day-limited REST API, for historical bulk data. Query `state_vectors_data4` for `icao24, callsign, lat, lon, baro_altitude, velocity, heading, vertical_rate, time`, filtered to your AOI bounding box over at least a few weeks (to derive statistically meaningful "normal traffic" patterns). |
| **[pyopensky](https://github.com/open-aviation/pyopensky)** | 🟢 | Open | Python client for the Trino interface — follow the README for connection setup and example queries. |

## 1.3 Real UAV Detection & Tracking Datasets (vision / IR / RF / acoustic)

> **Note (Nov 2026):** with the single-camera, single-target, daytime demo scope, the visible-light detection sets are the ones used for training. DroneRF and DroneDetect are raw SDR captures; the demo's ESP32 receiver works at Wi-Fi packet level and cannot use them, so they are context only. UAVSwarm and the infrared part of Halmstad are ESC 492 material.

| Source | Status | License | Notes |
|---|:---:|---|---|
| **[DUT Anti-UAV](https://github.com/wangdongdut/DUT-Anti-UAV)** | 🟢 | MIT | 10,000 annotated images (detection) + 20 tracking videos. Google/Baidu Drive links in repo. |
| **[UAVSwarm](https://github.com/UAVSwarm/UAVSwarm-dataset)** | 🟢 | CC BY 4.0 | 72 sequences, MOT-format bounding boxes — multi-target/swarm tracking validation. |
| **[MMAUD](https://github.com/ntu-aris/MMAUD)** | 🟡 | CC BY-NC-SA 4.0 (dataset), MIT (code) | Multi-modal: stereo RGB + 2× LiDAR + mmWave radar + 4-node microphone array. ROS bags + 3D trajectory labels. UG2+ 2024 subset (102 train / 16 val) recommended starting point. |
| **[Halmstad multi-sensor dataset](https://github.com/DroneDetectionThesis/Drone-detection-dataset)** | 🟢 | Open (CC-BY family) | 650 videos (365 IR + 285 visible) + 90 audio clips, 203K+ annotated frames. Labels in `.mat` — decode with the repo's `mcos-decoder`. |
| **[Anti-UAV (300/410/600 series)](https://github.com/ZhaoJ9014/Anti-UAV)** | 🔴 | MIT (project), but platform-gated access | Anti-UAV300 easiest (Google/Baidu Drive, password `sagx`). 410/600 require ModelScope account or Baidu-gated access. |
| **[Drone-vs-Bird Challenge](https://github.com/wosdetc/challenge)** | 🔴 | Request-only, signed DUA | Email wosdetc@googlegroups.com for a Data Usage Agreement — apply early, has lead time. |
| **[TIB-Net](https://github.com/kyn0v/TIB-Net)** | 🟢 | Open (CC-BY paper) | 2,850 images, PASCAL VOC XML format, tiny-target detection. |
| **[AOD-4: Air Borne Object Detection (Mendeley Data)](https://data.mendeley.com/datasets/cd5z895tr2/1)** | 🟢 | CC BY 4.0 | 22,516 images, 4 classes: airplane, helicopter, drone, bird (~7,900 annotations per class, Roboflow-annotated). Frames from YouTube-8M and Anti-UAV plus a Roboflow image set. DOI `10.17632/cd5z895tr2.1`; paper: Soni et al., *Data in Brief* 56 (2024) 110801. Use for the `bird` class (drone vs bird separation); objects are mostly large, so not representative of our small-target case. |
| **[Drone vs. Bird YOLO dataset (Mendeley Data)](https://data.mendeley.com/datasets/6ghdz52pd7/5)** | 🟢 | CC BY 4.0 | 20,925 JPEG images at 640×640 of birds and drones in motion, built from Pexels images/videos. Already in YOLOv7 PyTorch format: `train` (18,323) / `valid` (1,740) / `test` (889), each with `images/` and `labels/`. DOI `10.17632/6ghdz52pd7.5`; paper: Shandilya et al., *Data in Brief* (2023). Also mirrored on Kaggle as "Bird vs Drone". Use as extra drone/bird training data; stock-photo style, large and clear objects. |
| **[DroneRF (Mendeley Data)](https://data.mendeley.com)** | 🟢 | Open | RF signal segments, 3 drone models (Parrot Bebop, Parrot AR, DJI Phantom 3), >40 GB. |
| **[DroneDetect (IEEE DataPort)](https://ieee-dataport.org)** | 🟡 | Open, free login required | BladeRF SDR-collected RF data, 7 UAS models. |

## 1.4 Real-World Incident / Sighting Data (geolocated)

| Source | Status | License | Notes |
|---|:---:|---|---|
| **[FAA UAS Sighting Reports](https://www.faa.gov/uas/resources/public_records/uas_sightings_report)** | 🟢 | Public US government record | Quarterly Excel/PDF releases: date, time, city, state, narrative. |
| **[FAA data — cleaned version, Purdue PURR](https://purr.purdue.edu)** (DOI: `10.4231/H31Y-7197`) | 🟢 | CC0 | 6,551 structured records — much easier to work with than raw FAA releases. |
| **[ACLED](https://acleddata.com)** | 🔴 | Registration + tiered access | Register for myACLED → Data Export Tool → filter event type for drone/UAV sub-categories, region, lat/long. |
| **[ACLED — HDX mirror](https://data.humdata.org)** | 🔴 | Registration required | Country/region CSV exports. |
| **IISS Report (2026, European drone incidents)** | 🟢 | Open reading | Search iiss.org for "drone incidents Europe 2026" — analysis of 144 incidents across 13 European states. |

---

## 1.5 Team-Collected Field Data (Physical Demo)

Recorded by the team during field tests with the single-camera demo setup (see [`docs/hardware/`](../docs/hardware/)). Status: **planned** — rows are added to [`docs/verified-access-log.md`](../docs/verified-access-log.md) once recorded.

| Data | Sensor | Purpose | Notes |
|---|---|---|---|
| Camera footage of the 3D-printed mock drone | Fixed PoE IP camera (RTSP) | Fine-tuning and field evaluation of the visual detector | Reduces the domain gap between public datasets and our mock drone; annotate in YOLO format |
| Wi-Fi captures of the demo area, with and without the mock drone | ESP32 receiver | Baseline of the normal Wi-Fi environment and testing of the RF confirmation | 2.4 GHz Wi-Fi, packet level; record at the hours of the demo on several days |
| Camera position, height and orientation | Tape measure / surveyed points | Placing detections in the local frame of the demo area | Needed for camera calibration and position estimates |
| Ground-truth mock-drone path | Marked ground points / manual log | Measuring detection range, latency and localisation error | Method still to be defined (see the [design review](../docs/design-review/architecture-review-2026-11-12.md)) |

> 🇹🇷 Fiziksel demoda ekibin kendi topladığı veriler: dron maketinin kamera görüntüleri, Wi-Fi sinyal kayıtları, sensör düğümlerinin konumları ve maketin gerçek rotası. Bu veriler hem modelleri sahaya uyarlamak hem de sistemin başarımını ölçmek için kullanılacak.

---

## Add a New Source

```markdown
| **[Name](link)** | 🟢/🟡/🔴 | license | notes + what specifically to search for/download |
```

[← Back to README](../README.md) · [Next: Layer 2 →](./02-semantic-threat-knowledge-base.md)
