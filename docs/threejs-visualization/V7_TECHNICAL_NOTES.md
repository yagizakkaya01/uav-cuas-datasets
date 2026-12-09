# Version 7 - Technical Notes

V7 is developed in separate files. V4, V5 and V6 files are not modified.

| Version | Entry point | Script | Style |
|---|---|---|---|
| V4 | `index.html` | `src/main.js` | `src/style.css` |
| V5 | `index_extended.html` | `src/main_extended.js` | `src/style.css` |
| V6 | `index_v6.html` | `src/main_v6.js` | `src/style_v6.css` |
| V7 | `index_v7.html` | `src/main_v7.js` | `src/style_v7.css` |

Run: `npx vite --host 127.0.0.1`, open `http://localhost:5173/index_v7.html`.
Models are read from `public/models/` (not in the repository).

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
