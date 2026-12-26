# ESC 491 Three.js 3D Environment - Final V9.3

Contributor: Yaren Duyan. Date: 26 December 2026.

Interactive 3D map of Eindhoven Airport (EHEH) with real terrain, buildings and land cover, a mock
DJI Mavic 3 Pro and drone zones. This folder is self-contained: source code and model files are
included. Earlier versions are in the parent folder; V8 is in `../v8`.

## Running

Node.js is required.

```bash
cd docs/threejs-visualization/final_three.js_v9.3
npm ci
npx vite --host 127.0.0.1
```

Then open http://localhost:5173/index_v9.html. In Windows PowerShell use `npm.cmd` and `npx.cmd`.

## Changes since V8

- **Building heights x7 by default** (V8: x16). Slider x1-x32; `?bh=1` shows real heights.
- **Drone size slider** (x1-x300, default x50). Only the look is enlarged. Position, height above
  terrain, speed and the zone check stay real. `?drone=1` draws the true size.
- **Two-zone example scenario** (`src/v9/scenarioZones.js`), shown when the page opens:

  | Area | Size | Minimum threat level |
  |---|---|---|
  | Outer zone (amber) | 3 km around runway 03/21 | none |
  | Inner zone (red) | 500 m around the runway | high |
  | Approach corridors (dark red) | 5 km x 1 km from each threshold | high |
  | Military sites (OSM, dark amber) | site outline | none |

  The two radii have sliders (`?zone=` and `?inner=`, in metres). 25 % of the map has a "high"
  minimum and 2 % is outside all zones.
- **Zone set switch**: example scenario or the official Dutch zones (`?zones=official`).
- **Flight modes** at 1-21 m/s: tour over the map (default; crosses the red areas), approach from the
  outer zone to the middle of the runway, hover, and a 150 m circle. The drone label shows the zone
  and the minimum level it sets. A time factor (real time to x20, default x10) speeds up the flight.
- The drone starts at 100 m above terrain. "Go to drone" (key F) follows a flying drone.

## Assumptions and Limitations

- **The zone distances are assumptions, not official limits.** 3 km and the corridor size come from
  `docs/computational-model/computational-model.md` on `main`; the 500 m inner zone is a team
  proposal without a source yet. The page shows a notice while the example is on.
- In the official data the whole map lies in the Eindhoven CTR, so no part of it is zone-free.
- The page shows only the minimum level that a zone sets. It does not calculate the threat score.
- Flights follow simple paths without flight dynamics or obstacle avoidance. Because buildings are
  exaggerated, the drone can look lower than a roof that it really clears; use x1 to compare heights.
- There is no live ROS 2, PX4 or WebSocket connection.

## Files

| Path | Content |
|---|---|
| `index_v9.html`, `src/main_v9.js`, `src/style_v9.css` | the V9.3 page |
| `src/v9/scenarioZones.js` | two-zone example scenario |
| `src/v8/`, `src/v7/`, `src/style_v8.css`, `src/style_v7.css` | modules and styles from V7 and V8 that V9.3 uses |
| `public/models/` | terrain, buildings, land cover and zone data |
| `scripts/v8/build_zones_v8.py` | builds `zones_v8.json` (runway and military sites) from OpenStreetMap data |

## Data Sources and Licences

| File | Source | Licence |
|---|---|---|
| `public/models/terrain_v7.glb` | AHN 0.5 m DTM | CC0 |
| `public/models/buildings.obj` | 3DBAG (LoD1.2) | CC BY 4.0, (c) 3DBAG by tudelft3d and 3DGI |
| `public/models/landcover/*`, `public/models/zones/zones_v8.json` | OpenStreetMap | ODbL, (c) OpenStreetMap contributors |
| `public/models/zones/dronezones.json` | Dutch Ministry of Infrastructure and Water Management (IenW), unchanged file | **To be confirmed.** No licence is stated in the file; the publishing page's metadata showed CC0 1.0 on 24 November 2026 |
