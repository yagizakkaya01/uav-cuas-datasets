# Appendix B – Preliminary Tests of the Simulation Tools and the 3D Proof of Concept

This appendix gives the details of the preliminary tool, middleware and software tests carried out in ESC 491 for the computer simulation (Section 4.3).

## B.1 Work carried out with Three.js

The Three.js application, served with Vite [21], loads the model files of Section 4.3.2 (Appendix A.3) and provides a layer panel with visibility and opacity control, four camera presets (overview, top, low oblique, face north), a north arrow, a cursor read-out in RD New, WGS84 and model height, and a sun panel. The sun position is computed from the date and local time (Europe/Amsterdam) and drives a directional light with a 4,096 × 4,096 shadow map; sky colour and haze are visual choices, not a physical sky model. To keep the static scene responsive, V7 renders only after a change, recomputes the shadow map only when the sun or a layer changes, and uses grid-accelerated cursor picking. Three.js renders geometry and light only; it does not compute flight dynamics, gravity, collisions, sensors or radio propagation.

## B.2 Status of PX4, ROS 2 and Rosbridge

The preliminary environment tests are listed in Table B.1. The Gazebo physics test and the PX4 checks are separate activities: the physics test ran Gazebo alone in an empty world, whereas PX4 was only checked for a correct installation and has not yet been run.

| Item | Carried out in ESC 491 | Result | Planned (ESC 492 unless stated) |
|---|---|---|---|
| Gazebo physics | Gazebo Harmonic 8.15.0 (DART engine) in an empty world: start-up, gravity, ground collision | Passed; mean real-time factor 0.9995 at a 1 ms step (four samples) | Collision with the Eindhoven terrain |
| Gazebo Eindhoven world | World-builder script | Tested on format-identical test files only | World checked with the real files (ESC 491 Final Report) |
| PX4 installation | PX4-Autopilot v1.16.2 [22]: source, SITL binary, dependencies, `px4_msgs` version match | Installation verified | – |
| PX4 runtime | Not carried out | – | PX4 SITL flight; PX4–ROS 2 communication; PX4 with Gazebo |
| ROS 2 | ROS 2 Jazzy [23] publisher and subscriber on a test topic (Ubuntu 24.04 under WSL2) | Passed; mean rate 1.000 Hz, intervals 0.999–1.001 s | System topics (Section 4.5) |
| Rosbridge | Rosbridge 2.7.1 [24], [25] WebSocket to a browser test page | Messages received and displayed | Connection to the 3D view; display latency |


**Table B.1.** Preliminary simulation and middleware tests (7 December 2026).

Table B.1 establishes the status of individual tools rather than of an integrated simulation. The Gazebo Eindhoven world has been tested only on format-identical test files, so the empty-world physics test and the PX4 installation check do not demonstrate that the Eindhoven environment and PX4 operate together, and neither PX4–ROS 2 communication nor PX4 with Gazebo has been validated. That integration is planned for ESC 492, and the table marks its starting point.

## B.3 System Dashboard and verification tests

The System Dashboard of V7 shows the integration status in three groups, so that test results are not mistaken for live status: runtime values measured by the page (rendering, number of models loaded), offline validation results from the reports of Table B.1 with their test date, and the live connection, which shows "Not connected" because no WebSocket client has been implemented yet. PX4–ROS 2 communication is shown as "Not validated". The software was verified with automated tests in a headless browser (Playwright [26] with SwiftShader software rendering [27]) (Table B.2).

| Test | Result |
|---|---|
| Model loading | Passed: loaded triangle counts equal the files (terrain 588,906; buildings 87,736) |
| Missing model file | Passed: explicit error shown; remaining model still displayed |
| Layer visibility and opacity | Passed |
| Map orientation and cursor read-out | Passed: north up; values inside the expected RD and WGS84 extents |
| Sun position and shadows | Passed: night view dark with shadows off; shadows north-east of buildings for a south-western sun |
| Panel layout at 1400 × 900 and 1920 × 1080 px | Passed: no overlap |
| Console errors | None |

**Table B.2.** Software verification tests of the V7 proof of concept (9 December 2026).

All tests in Table B.2 passed and no console errors were recorded. Because the tests were run in a headless browser with software rendering, they verify correctness and not rendering performance on GPU hardware, which remains to be measured in ESC 492. The results show that the model is loaded and displayed correctly, which is a precondition for using it as the display and scenario space in the evaluation of the system.

## B.4 Further results of the preliminary technical validation

Further results of the preliminary technical validation (Section 4.3.5) are:

- **Layer alignment:** OpenStreetMap layers cover 2.61 % of 3DBAG building pixels at zero shift and 3.35–3.70 % when shifted by 5 m in any direction; no building pixels fall on OpenStreetMap water.
- **Coordinate conversion:** at most 0.3 m difference from pyproj at the AOI corners and centre.
- **Sun position:** within 0.18° elevation and 0.01° azimuth of the astral package for four dates.
- **Cursor picking (software rendering, 1400 × 900 px):** median pick time reduced from 66.5 / 85.1 ms to 1.8 / 2.1 ms (two runs), with no mismatch against the standard Three.js ray caster in 600 random rays; renders per second while idle reduced from 1.7–2 to 0.

Frame rate on GPU hardware was not measured. Software rendering without a GPU gives frame times of about 450–700 ms, which are not representative and are not reported as a result; on a GPU computer the model was only checked visually.
