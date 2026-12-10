# Version 7 - Technical Notes

V7 is developed in separate files. V4, V5 and V6 files are not modified.

| Version | Entry point | Script | Style |
|---|---|---|---|
| V4 | `index.html` | `src/main.js` | `src/style.css` |
| V5 | `index_extended.html` | `src/main_extended.js` | `src/style.css` |
| V6 | `index_v6.html` | `src/main_v6.js` | `src/style_v6.css` |
| V7 | `index_v7.html` | `src/main_v7.js` | `src/style_v7.css` |

## Overview

V7 improves the V6 map of Eindhoven Airport (EHEH) using only real geographic data:
AHN 0.5 m DTM, 3DBAG LoD1.2 buildings and OpenStreetMap. No synthetic terrain or buildings are
created. The step sections below are in the order the work was done; this overview summarises them.

| # | Requested improvement | Status in V7 | Section |
|---|---|---|---|
| 1 | Inspect the existing code | Done | Input data, Step 1 |
| 2 | Terrain mesh quality | Done: 0.5 m DTM, 0.25 m max error, RMSE 0.347 -> 0.076 m | Steps 2, 2b |
| 3 | Keep the real building geometry | Done: `buildings.obj` loaded unchanged (87,736 triangles) | Step 1 |
| 4 | Building / roof detail | Partly: roof and wall colours only. Real roof shapes need 3DBAG LoD2.2 (not provided) | Step 6 |
| 5 | Surfaces from real land cover | Done with OSM; taxiway and untagged road widths are symbol widths | Step 5 |
| 6 | Lighting, shadows, materials | Done: real sun position, shadow map | Step 6 |
| 7 | Layer control panel | Done | Steps 7-8, 5 |
| 8 | Camera controls | Done | Steps 7-8, 9 |
| 9 | Professional dashboard | Done | Step 9 |
| 10 | Performance | Done; frame rate not measured (no GPU in test environment) | Step 10 |
| 11 | Keep status indicators, no unverified "active" connections | Done | Step 1 |
| 12 | Technical documentation | This file | - |

User check on a real GPU (Yaren, 9 Dec 2026): V7 runs smoothly in the browser. No frame rate
number was recorded.

## How to build and run

Data folders as produced by `docs/pilot-region/.../local-data-test` and `build_extended_terrain.py`:
`data/osm/osm.geojson`, `extension/dtm_05m_extended.tif`, `extension/reference.json`.

```
cd docs/threejs-visualization
pip install numpy rasterio pydelatin pillow matplotlib shapely pyproj
mkdir -p public/models/landcover
python scripts/v7/build_terrain_v7.py --dtm <extension>/dtm_05m_extended.tif \
    --ref <extension>/reference.json --out public/models --max-error 0.25
python scripts/v7/build_landcover_v7.py --osm <data>/osm/osm.geojson \
    --ref <extension>/reference.json --out public/models/landcover
# buildings.obj (and terrain_extended.obj for ?terrain=v6) must also be in public/models/
npm ci
npx vite --host 127.0.0.1
```

Open `http://localhost:5173/index_v7.html`. URL options: `?terrain=v6` loads the V6 terrain for
comparison, `?debug=1` exposes `window.__V7` for measurements.

Optional check of the terrain against AHN and 3DBAG:
`python scripts/v7/compare_terrain_v7.py --dtm <extension>/dtm_05m_extended.tif --ref <extension>/reference.json --v6 public/models/terrain_extended.obj --v7 public/models/terrain_v7.glb --bag <data>/3dbag/buildings.geojson --out compare.json`

### V7 files

| File | Purpose |
|---|---|
| `index_v7.html` | entry page, top bar, loading panel |
| `src/main_v7.js` | scene, loading, layers, camera, sun, dashboard, performance logic |
| `src/style_v7.css` | V7 styles |
| `src/v7/geo.js` | local frame <-> RD New <-> WGS84 |
| `src/v7/sun.js` | solar position, Europe/Amsterdam time conversion |
| `src/v7/pickgrid.js` | grid-accelerated cursor picking |
| `scripts/v7/build_terrain_v7.py` | terrain GLB from the AHN DTM |
| `scripts/v7/build_landcover_v7.py` | OSM surface layer PNGs + manifest |
| `scripts/v7/compare_terrain_v7.py` | V6 vs V7 terrain accuracy |
| `test-reports/v7/` | terrain report, comparison, fill mask, land cover manifest |

### Data sources and licences

- AHN (Actueel Hoogtebestand Nederland) 0.5 m DTM via PDOK, CC0.
- 3DBAG buildings (TU Delft 3D geoinformation), CC BY 4.0.
- OpenStreetMap via Overpass, (c) OpenStreetMap contributors, ODbL 1.0 (attribution shown in the legend).

## Limitations and remaining work

- **Roof shapes (item 4):** buildings are LoD1.2 prisms with flat roofs. 1,706 of 3,472 buildings
  have `b3_dak_type = slanted`, but their slopes cannot be shown without 3DBAG LoD2.2 geometry.
- **Taxiway and road widths:** no OSM taxiway has a width tag; a 23 m symbol width is used.
  BGT (PDOK, 1:1000 surface polygons) would give the real paved areas.
- **Interpolated terrain:** 10.13 % of the 1 m cells have no AHN value (mostly under buildings
  and water) and are interpolated; see `test-reports/v7/terrain_v7_fillmask.png`.
- **Heights:** shown relative to z0 = 14.0 m NAP ("model z") in the cursor readout.
- **Live connection:** V7 has no WebSocket / rosbridge client; the dashboard shows "Not connected".
  PX4 - ROS 2 communication remains "Not validated".
- **Testing:** automated tests ran in headless Chromium with software WebGL. Frame rate on GPU
  hardware was only checked visually by the user.
- Generated model files (`terrain_v7.glb`, `landcover/`) are not in git (`public/models/` is ignored)
  and must be built with the scripts above.

## Input data (as used by V6 and V7 step 1)

| File | Vertices | Triangles | Notes |
|---|---|---|---|
| `terrain_extended.obj` | 171,911 (487 x 353 grid) | 342,144 | 10 m cells, AHN 0.5 m DTM block averages; local ENU metres, origin = AOI centre, z = NAP height - z0 |
| `buildings.obj` | 50,754 | 87,736 | 3DBAG LoD1 prisms, 3,443 connected parts, flat roofs, one mesh without building ids |

## Step 1 - V7 skeleton (9 Dec 2026)

Changes compared with V6:

- Scene, camera, lights, materials, model files and colours are identical to V6.
- Loading panel: per-model progress (percent of file size), triangle count and load time
  after success, and an explicit error message on failure.
- Missing models are detected before parsing (`HEAD` request). Vite's dev server returns
  `index.html` with HTTP 200 for missing files, which V6 would parse as an empty model
  without any message.
- Camera fitting runs after all loads have finished, including when one model fails.
  In V6 the camera was only fitted when both models loaded.
- Status dashboard: all V6 entries are kept and grouped by evidence:
  - Runtime (this page): values measured by the page (`Three.js` rendering, number of models loaded).
  - Offline validation (7 Dec 2026): ROS 2, Rosbridge, PX4 results from `test-reports/`. Shown as
    blue "Tested"/"Installed" badges, not green, because they are one-off tests and not live status.
  - Live connection: V6 and V7 contain no WebSocket or rosbridge client code, so the WebSocket
    is shown as "Not connected" and message, frequency and last-message fields stay empty (`--`).
    V6 showed `Messages: 0`, which looked like a measured value.
  - A colour legend explains the four states.

## Tests performed (step 1)

Headless Chromium (Playwright, SwiftShader WebGL), 1400 x 850 viewport, Vite dev server.

| Test | Result |
|---|---|
| V7 loads both models | PASS: Terrain 342,144 triangles, Buildings 87,736 triangles (equal to the OBJ files) |
| V7 map rendering equals V6 | PASS: screenshot difference limited to the dashboard edge (panel width 290 -> 300 px) |
| Missing `buildings.obj` | PASS: error shown in loading panel and dashboard ("1 failed, 1/2 loaded"), terrain still displayed and camera fitted |
| Console errors | none |

Not tested: real GPU browsers, mobile devices, live ROS 2 connection (not implemented).

## Steps 7-8 - Layer panel and camera controls (9 Dec 2026)

New file: `src/v7/geo.js` (coordinate helpers). Changes in `src/main_v7.js` and `src/style_v7.css`.

### Coordinate frame

Derived from `build_gazebo_world_original.py` and `build_extended_terrain.py`:

- OBJ x = RD x - 155020, OBJ y = RD y - 385103 (centre of `AOI_RD` in `config.py`), OBJ z = NAP height - z0.
- z0 = floor(minimum DTM height). Its absolute value is not stored in the OBJ files, so V7 shows
  heights as "z (model)" and does not claim NAP heights.
- After the Z-up to Y-up rotation: world X = east, world Y = up, world Z = -north.
- RD to WGS84 uses the Schreutelkamp & Strang van Hees polynomial approximation. Checked against
  pyproj (EPSG:28992 -> EPSG:4326) at the AOI corners and centre: difference 0.3 m.

### Layer panel

- Lists only layers that loaded from real files: Terrain, Buildings, and the study area outline.
- Study area outline = the `AOI_RD` rectangle from `config.py`. It is a configuration boundary, not a geographic feature, and it is labelled as such.
- Each layer: visibility checkbox and opacity slider. Fixed order independent of load order.

### Camera

- Views: Overview (the fitted V6 view), Top (north up), Low oblique, Face north. Keys 1, 2, 3, N.
- Smooth transitions (1.2 s, ease-in-out).
- Camera kept above the horizon (`maxPolarAngle` 88 degrees) and `minDistance` 30 m.
- North arrow rotates with the camera heading; clicking it turns the view to face north.
- Cursor readout: raycast on visible layers (throttled to one pick per 120 ms, skipped while dragging), showing layer name, RD, WGS84 and model z.

### Tests (headless Chromium, SwiftShader)

| Test | Result |
|---|---|
| Layer list | PASS: Terrain, Buildings, Study area (AOI), in that order |
| Visibility / opacity | PASS: Buildings hidden, Terrain at 40 % opacity (screenshot) |
| Top view orientation | PASS: cursor at top edge RD y 386765, bottom 383490, left RD x 152827, right 157486 (north up, east right) |
| Readout values | PASS: inside the expected extent; WGS84 within the `AOI_WGS84` box |
| North arrow | PASS: 0 degrees in top and face-north views, 45 degrees in the oblique view (camera looking north-west) |
| Console / page errors | none |
| Frame rate | 7 fps in software rendering (SwiftShader, no GPU); not representative, a GPU browser test is still needed |

Known limitation: the side panels cover part of the map at 1400 x 850; to be addressed in the dashboard redesign step.

## Step 2 - Terrain mesh from the AHN 0.5 m DTM (9 Dec 2026)

New scripts (existing build scripts unchanged):

- `scripts/v7/build_terrain_v7.py`: builds `terrain_v7.glb` (+ `terrain_v7_ring.glb`).
- `scripts/v7/compare_terrain_v7.py`: compares V6 and V7 terrain with AHN and 3DBAG.

```
python scripts/v7/build_terrain_v7.py --dtm dtm_05m.tif --ref reference.json \
    --ring-obj public/models/terrain_extended.obj --out public/models --max-error 0.25
```
Requires numpy, rasterio, pydelatin, Pillow, matplotlib (for the built-in error check).

### Input check

| Item | Value |
|---|---|
| `dtm_05m.tif` | EPSG:28992, 0.5 m, 9036 x 6676 px, bounds = `AOI_RD` exactly, nodata -9999 |
| Valid pixels | 88.5 % at 0.5 m; 90.0 % of 1 m cells have at least one valid pixel |
| Height range | 14.34 - 38.26 m NAP |
| `reference.json` | origin_rd (155020, 385103), z0 = 14.0 m NAP |
| `buildings.geojson` | 3,472 3DBAG features, EPSG:28992; roof types: slanted 1,706, horizontal 1,292, multiple horizontal 466, unknown 8 |

### Method

1. DTM averaged to 1 m cells using only valid pixels.
2. Cells without any AHN value (10.0 %, mostly under buildings and water) filled by
   inverse-distance interpolation (`rasterio.fill.fillnodata`). Mask saved as
   `test-reports/v7/terrain_v7_fillmask.png` (white = interpolated).
3. Delatin (greedy Delaunay refinement) inserts vertices until no 1 m cell deviates more than
   0.25 m from the mesh. Flat areas get large triangles, ditches and embankments get small ones.
4. Same local frame as V6 (x/y minus origin_rd, z minus z0); vertices at cell centres.
   This removes the up to ~8 m east/south shift of the V6 averaging window noted in
   `build_extended_terrain.py`.
5. Outside the DTM extent there is no 0.5 m data in this delivery. There the unchanged V6
   10 m triangles are used (`terrain_v7_ring.glb`, 41,778 triangles) so the terrain under the
   148 buildings that overhang the AOI is kept. The ring overlaps the fine mesh by up to one
   10 m cell and is drawn with polygon offset so the fine mesh stays in front.

### Verification (`test-reports/v7/terrain_v7_compare.json`)

Error against the DTM averaged to 1 m, only on cells with real AHN values:

| Mesh | Triangles | Mean | RMSE | 95 % abs | Max abs |
|---|---|---|---|---|---|
| V6 `terrain.obj` (10 m grid) | 298,800 | -0.001 m | 0.359 m | 0.643 m | 7.496 m |
| V7 `terrain_v7.glb` (0.25 m bound) | 487,707 | 0.002 m | 0.076 m | 0.154 m | 0.250 m |

3DBAG ground level (`b3_h_maaiveld`) at building centroids: RMSE 0.442 m (V6) and 0.423 m (V7).
This value is defined per building by 3DBAG and is not the DTM value at the centroid, so it
mainly shows that the buildings stay consistent with the new terrain.

Mesh checks: all faces point up, no NaN/inf, the built-in check confirms max error = 0.250 m.
A 0.15 m bound was also tested: 990,936 triangles, RMSE 0.047 m; not chosen because it doubles
the triangle count for a small visual gain.

### Browser test

| Test | Result |
|---|---|
| V7 loads terrain_v7.glb, ring and buildings | PASS (487,707 + 41,778 + 87,736 triangles), no console errors |
| `index_v7.html?terrain=v6` loads the V6 terrain for comparison | PASS |
| Seam between fine mesh and ring | no gaps visible in the overview screenshot |

Visual difference is small under the current flat lighting; it becomes visible with shadows/relief shading (step 6).

### Missing data

- 0.5 m DTM for the extended window (`required_raster_window_rd` in reference.json:
  152721, 383362 - 157591, 386892; the `dtm_05m_extended.tif` used by
  `build_extended_terrain.py`). With it the ring can also be built at full resolution.

## Step 5 - Surface layers from OpenStreetMap (9 Dec 2026)

New script `scripts/v7/build_landcover_v7.py`:

```
python scripts/v7/build_landcover_v7.py --osm osm.geojson --ref reference.json --out public/models/landcover
```

### Input

`osm.geojson` (04_osm.py, Overpass, WGS84): 8,297 features (5,120 polygons, 2,011 lines, 1,166 points).

### Method

- Features transformed WGS84 -> RD New (pyproj) and rasterised at 1.25 m/px on one grid covering
  the whole V7 terrain (`required_raster_window_rd`: 152721, 383362 - 157591, 386892; 3896 x 2824 px).
- Four RGBA layers, transparent where OSM has no feature:

| Layer | OSM source | Features | Coverage | Width rule |
|---|---|---|---|---|
| Land use & vegetation | landuse/natural = grass, grassland, meadow, greenery, forest, wood, farmland, orchard, plant_nursery, scrub, shrubbery, wetland, sand, beach | 1,000 | 54.6 % | polygons |
| Water | natural=water | 81 | 1.7 % | polygons |
| Roads & paths | highway lines (proposed excluded: 7) | 1,866 | 6.3 % | width tag (if present), else lanes x 3.5 m, else per-class **symbol width** |
| Runway, taxiways, aprons | aeroway = runway, taxiway, apron | 120 | 3.4 % | runway: OSM width tag (45 m); taxiway: **symbol width 23 m** (no width tag in OSM); apron: polygons |

- Symbol widths are cartographic choices, not measurements; they are named as such in the legend
  and in `test-reports/v7/landcover_v7_manifest.json`. The 23 m taxiway symbol is the ICAO Annex 14
  minimum taxiway width for code E aircraft.
- Not used: urban landuse polygons (industrial, residential, military, education...), because they
  would cover the whole base; OSM buildings, hangars and terminal (3DBAG buildings are used);
  point features (masts, navigation aids).

### Browser

- The four PNGs are composited into one canvas texture draped on both terrain meshes with UVs
  computed from local x/y. Each layer has its own visibility and opacity in the layer panel.
- Where no OSM land use exists, a neutral colour is shown and labelled "No OSM land use mapped".
  When the land use layer is off, the V6 terrain colour is restored.
- Legend lists only visible layers; OSM attribution (ODbL) shown.

### Verification

| Test | Result |
|---|---|
| All layers load, no console errors | PASS |
| Alignment: share of 3DBAG building pixels covered by OSM land use/water/roads | 2.61 % at 0 shift; 3.35 - 3.70 % when shifted by 5 m in any direction (minimum at 0 = layers aligned with 3DBAG) |
| 3DBAG building pixels on OSM water | 0.00 % |
| Toggle land use off | PASS: base returns to V6 colour, legend updated |

### Data that would improve this step

- BGT (Basisregistratie Grootschalige Topografie, PDOK): official 1:1000 surface polygons, including
  the real paved area of taxiways and roads. It would replace the symbol widths.

## Step 2b - Terrain from the extended 0.5 m DTM (9 Dec 2026)

`dtm_05m_extended.tif` received: EPSG:28992, 0.5 m, 9740 x 7060 px, bounds 152721, 383362 - 157591, 386892
(= `required_raster_window_rd` in reference.json). Inside the AOI it is identical to `dtm_05m.tif`
(max difference 0.0 m on all pixels valid in both).

The terrain is rebuilt with the same script and parameters from this file only; the 10 m ring from
step 2 is no longer used (`terrain_v7_ring.glb` removed from V7; the ring code in
`build_terrain_v7.py` stays available but is not called).

| Mesh (extended window) | Triangles | RMSE vs AHN 1 m (real cells) | 95 % abs | Max abs |
|---|---|---|---|---|
| V6 `terrain_extended.obj` | 342,144 | 0.347 m | 0.615 m | 7.496 m |
| V7 `terrain_v7.glb` | 588,906 | 0.076 m | 0.155 m | 0.250 m |

- Interpolated 1 m cells: 10.13 % (mask: `test-reports/v7/terrain_v7_fillmask.png`).
- All 3,472 3DBAG buildings now lie on the 0.5 m based terrain (3DBAG ground level RMSE 0.424 m, V6 0.441 m).
- Browser test: terrain, buildings and the four OSM layers load, no console errors.

Files in `test-reports/v7/` (`terrain_v7_report.json`, `terrain_v7_compare.json`, `terrain_v7_fillmask.png`)
are replaced with the results for the extended window. The step 2 table above describes the AOI-only run.

## Step 6 - Lighting, shadows and materials (9 Dec 2026)

New file `src/v7/sun.js`; changes in `src/main_v7.js` and `src/style_v7.css`.

- **Sun position from real date and time.** Low-precision solar almanac algorithm at the AOI
  centre (51.455 N, 5.387 E), local time Europe/Amsterdam (DST handled with `Intl`).
  Checked against the `astral` Python package: elevation within 0.18 degrees (largest near the
  horizon, where astral includes refraction), azimuth within 0.01 degrees.

  | UTC | V7 elevation / azimuth | astral |
  |---|---|---|
  | 2026-06-21 12:00 | 61.72 / 189.59 | 61.74 / 189.59 |
  | 2026-12-21 11:30 | 15.10 / 178.46 | 15.15 / 178.45 |
  | 2026-03-20 07:00 | 11.31 / 104.75 | 11.39 / 104.75 |
  | 2025-11-22 15:00 | 4.25 / 229.42 | 4.43 / 229.41 |

- Panel "Sun & shadows": date, local time slider (15 min steps), shadows on/off, and a readout of
  sun elevation, azimuth and UTC time. Default: today, 13:00 local.
- Directional light follows the sun; intensity fades between -1 and 6 degrees elevation, colour
  warms near the horizon; hemisphere light dims at night; background and haze follow the sky colour.
  These colour curves are visual choices, not a physical sky model.
- **Shadows:** 4096 x 4096 PCF shadow map (radius 2; `PCFSoftShadowMap` is removed in three r187) covering the whole terrain (about 1.5 m per texel).
  Buildings cast and receive; terrain receives. Disabled automatically when the sun is below the horizon.
- **Materials:** buildings coloured per face type (roof vs wall) from the face normal; LoD1.2 has
  only horizontal and vertical faces, so this is exact. Building geometry is not changed.
- Light exponential haze (`FogExp2`, density 0.00004, about 10 % at 8 km).

### Tests (headless Chromium, SwiftShader)

| Test | Result |
|---|---|
| 21 Jun 13:00 / 9 Dec 15:30 / 9 Dec 20:00 | elevation 60.9 / 6.0 / -31.4 degrees shown; night view dark, shadows off |
| Shadows on vs off (9 Dec 14:00, close top view) | 11.8 % of pixels change; shadows fall north-east of buildings (sun at south-west), as expected |
| Console errors | none |

## Step 9 - Dashboard design (9 Dec 2026)

Changes in `index_v7.html`, `src/main_v7.js`, `src/style_v7.css` (rewritten with CSS variables).

- **Top bar** replaces the V6 `#info` box. Same content (title, data sources, mouse controls)
  plus the keyboard shortcuts and a version badge. Shortcut hints hide below 1100 px width.
- **Map panel (left)** and **System dashboard (right)** use one panel style: header with a
  collapse button, scrollable body. Keys: `L` map panel, `D` dashboard.
- Map panel sections (Layers, Camera, Sun & shadows, Legend) are collapsible `<details>` blocks.
- Dashboard content and status logic are unchanged from step 1 (runtime / offline validation /
  live connection, colour legend). Nothing is shown as connected.
- Overview camera distance factor 1.35 -> 1.05 so the map is larger in the default view.

### Tests (headless Chromium)

| Test | Result |
|---|---|
| 1400 x 900 and 1920 x 1080 layouts | panels do not overlap; screenshots checked |
| `L` / `D` keys and collapse buttons | PASS: both panels collapse and expand |
| Section collapse (Layers) | PASS |
| Console errors | none |

## Step 10 - Performance (9 Dec 2026)

New file `src/v7/pickgrid.js`; changes in `src/main_v7.js`. No new npm dependency.

### Changes

1. **Render on demand.** V6 rendered the full scene on every animation frame, also when nothing
   moved. V7 renders only after a camera change (OrbitControls `change`, including damping),
   a camera transition, a window resize, a model load, or any input in the panels.
2. **Shadow map only on change.** `renderer.shadowMap.autoUpdate = false`; the shadow pass runs
   again only when the sun, a layer or a model changes. The scene is static, so moving the camera
   does not need a new shadow map.
3. **Fast cursor picking.** `PickGrid` bins the triangles of each mesh into a 25 m grid (local x/y)
   once, then walks the ray through the grid cells (2D DDA) and tests only those triangles.
   It returns the same nearest hit as `THREE.Raycaster`.
4. **Land cover compositing throttled** to at most one composite of the 3896 x 2824 canvas per
   frame while an opacity slider is dragged.
5. Shadow type `PCFShadowMap` (three r187 replaced `PCFSoftShadowMap`, which printed a warning).
6. A measurement hook is available with `index_v7.html?debug=1` (`window.__V7`). It does nothing
   without that parameter.

### Measurements (headless Chromium with SwiftShader = software WebGL, 1400 x 900, 2 runs)

| Metric | Before (step 9) | After (step 10) |
|---|---|---|
| Renders per second while idle | 1.7 - 2 (as fast as the CPU renderer allows) | 0 |
| Cursor pick, median of 5 | 66.5 / 85.1 ms | 1.8 / 2.1 ms |
| Pick correctness, 600 random rays (2 views) vs `THREE.Raycaster` | - | 0 mismatches, max point difference 0.0000 m |
| Pick grid build (once, first pick) | - | 129 ms |
| Triangles / draw calls per frame | 676,642 / 3 | 676,642 / 3 (unchanged) |

Frame times in this environment (about 450 - 700 ms per frame) come from software rasterisation
on the CPU, vary by more than the effect being measured, and are **not** reported as results.
A test on a real GPU browser is still needed for frame rate numbers.

### Regression tests after the change

| Test | Result |
|---|---|
| Shadows on vs off (9 Dec 14:00) | 11.2 % of pixels change (11.8 % before; same shadows) |
| Top view orientation / readout values | unchanged within 5 m of the previous run (different cursor hit due to new overview distance) |
| Layer toggles, sun changes, camera views, collapse panels | render updates correctly |
| Console errors / warnings | none |
