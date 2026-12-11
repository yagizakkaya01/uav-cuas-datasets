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

