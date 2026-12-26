# Three.js 3D Environment Visualization

## Project Information

- Course: ESC 491 - Senior Design Project
- Contributor: Yaren Duyan
- Current version: V5
- Status: Working visualization prototype

## Technology Transition

The team decided to transition from Gazebo to
Three.js for browser-based 3D environment
visualization.

Gazebo was initially investigated as a simulation
platform. Three.js was selected for the current
visualization stage due to its browser accessibility,
interactive camera controls, and rendering flexibility.

## Implemented Features

- Interactive 3D environment visualization
- OBJ model loading
- Orbit camera controls
- Automatic camera positioning
- Zoom, rotation, and panning
- Hemisphere and directional lighting
- Automatic vertex normal computation
- Responsive viewport
- Z-up to Y-up coordinate conversion

## Technology Stack

- Three.js
- JavaScript
- HTML5
- CSS
- Vite
- Node.js
- WebGL

## Installation

npm ci

## Running the Application

npx vite --host 127.0.0.1

Open the local URL displayed in the terminal.

## Model Dependencies

The application requires compatible OBJ models
in the public/models directory.

Model files and raw geospatial datasets are not
included in this source-code submission.

## Current Limitations

- V4 is a visualization prototype.
- Physics simulation is not implemented.
- PX4 and ROS 2 integration is not implemented.
- Updated terrain visualization is pending.
- The application requires external model files.

## Version History

- V1: Initial Three.js visualization
- V2: Camera and lighting improvements
- V3: Rendering and material improvements
- V4: Automatic camera fitting

## Development Status

V4 is retained as the previous working version.
Further visualization improvements are in progress.

## V5 Update - Extended Terrain Visualization

V5 introduces an updated terrain visualization
while preserving the original V4 implementation.

### Implemented Improvements

- Separate HTML entry point for V5.
- Separate JavaScript module for V5.
- Existing camera and lighting settings preserved.
- Original building model preserved.
- Successful OBJLoader compatibility test.
- Successful browser visualization test.

### Available Versions

- V4: http://localhost:5173/
- V5: http://localhost:5173/index_extended.html

### Validation Results

Both terrain and building models were successfully
loaded in the browser.

The V5 visualization was visually inspected.
Full geospatial accuracy has not been independently
validated.

### Data Limitations

The terrain preparation report indicates that
4.68% of the newly added region required interpolation.

Raw datasets and OBJ model files are excluded
from this repository.

### Current Status

V5 is the latest working visualization prototype.
V4 remains available for comparison and rollback.

Physics simulation, PX4 integration, and ROS 2
integration are not implemented.

## Version 6 - System Status Dashboard

Date: 7 December 2026

### Completed Work

- Added a separate V6 visualization interface.
- Added a system status dashboard.
- Preserved previous visualization versions.
- Validated ROS 2 publisher/subscriber communication.
- Validated Rosbridge WebSocket communication.
- Successfully displayed live ROS 2 test messages in a browser.
- Verified the PX4 installation and dependencies.
- Verified PX4 and px4_msgs version compatibility.
- Validated basic Gazebo physics, gravity and ground collision.
- Created and verified a local V6 source code backup.

### Technical Test Reports

- [ROS 2 Test Report](test-reports/ROS2_Test_Report.md)
- [PX4 Environment Report](test-reports/PX4_Environment_Report.md)
- [Gazebo Physics Report](test-reports/Gazebo_Physics_Report.md)

### Current Limitations and Pending Work

- Runway and taxiway visualization is incomplete.
- PX4 runtime communication with ROS 2 is not validated.
- PX4 and Gazebo runtime integration is not validated.
- Full system integration is not completed.
- Complex terrain collision is not validated.
- The V6 dashboard currently displays static system status information.
- Large geographic datasets and OBJ models are excluded from this repository update.


## Version 7 - Improved 3D Environment

Date: 9 December 2026

V7 is a separate version (`index_v7.html`, `src/main_v7.js`, `src/style_v7.css`, `src/v7/`,
`scripts/v7/`). V4, V5 and V6 files are unchanged.

### Completed Work

- Terrain rebuilt from the AHN 0.5 m DTM with a 0.25 m maximum vertical error
  (RMSE against AHN: 0.347 m in V6, 0.076 m in V7).
- Real OpenStreetMap surface layers draped on the terrain: land use and vegetation,
  water, roads, runway, taxiways and aprons.
- Sun position from date and local time, building shadows, roof and wall colours.
- Layer panel with visibility and opacity, camera views, north arrow, RD and WGS84 cursor readout.
- Redesigned dashboard with collapsible panels.
- Status dashboard separates runtime values, offline test results and live connection state;
  no connection is shown as active.
- Rendering only on change, cached shadow map and faster cursor picking.

### Available Versions

- V6: http://localhost:5173/index_v6.html
- V7: http://localhost:5173/index_v7.html

### Documentation

- [V7 Technical Notes](V7_TECHNICAL_NOTES.md): build steps, methods, measurements and limitations.

### Current Limitations

- Roof shapes require 3DBAG LoD2.2 data; V7 shows LoD1.2 buildings.
- Taxiway widths are not in OpenStreetMap; a symbol width is used.
- V7 has no live ROS 2 / WebSocket client.
- Model files are generated locally and are not in the repository.


## Version 8 - 16x Scene Scale and Mock Drone

Date: 21 December 2026

V8 is a separate version (`index_v8.html`, `src/main_v8.js`, `src/style_v8.css`, `src/v8/`).
It uses the same model files as V7 (`public/models/`). V7 files are unchanged.

### Changes

- **World scale 16x.** Terrain, buildings, land cover and the AOI line are drawn at
  16 scene units per metre. The scale is uniform (x, y and z), so heights are not
  exaggerated and all proportions stay real. Camera limits that are fixed in scene
  units now allow a 16x closer view: the closest zoom is 30 units = 1.9 m instead of 30 m.
  The near plane follows the camera distance so close-up and overview both render cleanly.
  Cursor and drone readouts are converted back to real metres.
  `index_v8.html?scale=1` gives the V7 scale for comparison.
- **Mock DJI Mavic 3 Pro at true size** (`src/v8/mockDrone.js`). Simplified box and
  cylinder model whose airframe measures 347.5 x 290.8 x 107.7 mm without propellers
  (unfolded size from https://www.dji.com/mavic-3-pro/specs), with 9.4 in (239 mm)
  9453F propellers. It is scaled with the same factor as the map, so its size next to
  the buildings is real. Panel controls: show/hide, label and ground line, height above
  terrain (0-120 m), hover or 150 m circle at 1-21 m/s, "Go to drone" (key F), follow.
  Shift + click on the map moves the drone. It is not a DJI CAD model and has no
  flight dynamics.

### Available Versions

- V8: http://localhost:5173/index_v8.html
