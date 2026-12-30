# 7. Evaluation Methods

**Owner:** Yaren Duyan

## 7.1 Evaluation Strategy

The UAV Threat Map and Decision Support System will be evaluated using a combination of four complementary methods: a physical test bed, computer simulation, analytical models, and emulator-based testing. This combined approach is selected because the system includes both hardware and software components that cannot be fully evaluated using a single method.

The evaluation process will be conducted in three stages:

- **Module-level testing:** Each system module will be evaluated independently to verify its functionality and performance.
- **Desk integration testing:** The modules will be integrated and evaluated using recorded sensor data and computer-generated test scenarios.
- **Live system testing:** The integrated system will be evaluated in the physical campus test area using an IP camera, an ESP32-based Wi-Fi receiver, and a mock drone.

Real geospatial datasets from the Eindhoven pilot region will be used for computer simulation, while physical sensor measurements will be collected in the campus test area. Simulated scenarios and physical measurements will be reported separately to ensure transparency and avoid misinterpretation of the results.

System performance will be assessed using the evaluation metrics and acceptance criteria established in the First Progress Report (Table 5.2 of [1]) and the requirements in Section 4. These criteria will be extended by specifying the evaluation method, required data, and acceptance threshold for each module. Any remaining numerical thresholds will be finalised in consultation with the team members and project supervisors before formal testing.

### 7.1.1 Scope of ESC 491 and ESC 492

The project is carried out over two courses. ESC 491 covers research, data collection, system design, preliminary technical work and the planning of the evaluation. The final implementation, coding, integration and performance testing of the system will be carried out in ESC 492. This section therefore answers the question **how the system will be evaluated in ESC 492**. The preliminary results obtained in ESC 491 are reported and discussed separately in Section 8, and every activity that has not yet been carried out is labelled here as planned for ESC 492.

| Course | Evaluation-related work |
|---|---|
| ESC 491 (completed) | Research of evaluation methods and tools; specification of the analytical models [2]; download and verification of the Eindhoven geospatial datasets; a 3D geospatial proof of concept in Three.js and an initial Gazebo world of the pilot region with a drone model, both with preliminary technical validation (Section 7.3); preliminary tests of ROS 2, Rosbridge and Gazebo, and a PX4 installation check (Section 7.3.3); definition of metrics and initial acceptance criteria, with some thresholds still to be agreed (Section 7.6) |
| ESC 492 (planned) | Extension of the Gazebo world with PX4 and ROS 2; implementation and coding of the system modules; calibration of the model parameters; module-level, desk integration and live system tests; simulation and emulation tests; performance evaluation against the acceptance criteria |

**Table 7.1.1.** Scope of the evaluation work in ESC 491 and ESC 492.

Table 7.1.1 shows that ESC 491 establishes the research and technical foundation, including the 3D model of the pilot region and its first version in Gazebo, whereas ESC 492 applies that foundation through implementation, integration and formal evaluation. The formal testing of the complete system has not yet started.

The evaluation combines the four methods listed in Table 7.1.2.

| Method | Section | Main purpose |
|---|---|---|
| Physical test bed | 7.2 | Hardware and integrated-system performance with a mock drone on campus |
| Computer simulation | 7.3 | Evaluation of the decision layers in a real-data model of the Eindhoven pilot region |
| Analytical models | 7.4 | Verification and sensitivity analysis of the mathematical sub-models |
| Emulator-based evaluation | 7.5 | Repeatable desk tests of the real software with recorded or generated inputs |

**Table 7.1.2.** Evaluation methods and where they are described.

Table 7.1.2 serves as a guide to the remainder of this section. The four methods are complementary rather than interchangeable: each covers aspects of the system that the others cannot evaluate on their own. The metrics and acceptance criteria that connect them to the individual modules of the system are given in Table 7.6.1.

## 7.2 Physical Test Bed

A physical test bed will be established in an approximately 15 m × 17 m campus demonstration area to evaluate the performance of the hardware components and the integrated system under controlled conditions.

### 7.2.1 Test Bed Configuration

| Component | Specification / Purpose |
|---|---|
| IP camera | Hikvision DS-2CD1643G2-LIZSU |
| Video stream | 2560 × 1440 resolution at 20 FPS |
| Camera mounting | Fixed tripod |
| Wi-Fi receiver | ESP32, 2.4 GHz |
| Wi-Fi transmitter | ESP32 mounted on the mock drone |
| Processing unit | Laptop |
| Test area | Approximately 15 m × 17 m |

**Table 7.2.1.** Test bed configuration.

Table 7.2.1 shows that the same mock drone is observed by both the camera and the Wi-Fi receiver, so that the visual and the wireless detection paths can be exercised with one object. The test area defines the spatial scale of all physical measurements (Section 7.2.3), and the camera frame rate of 20 FPS is directly relevant to the processing-rate criterion of at least 10 FPS given in Section 7.2.4.

### 7.2.2 Evaluation Procedure

The physical evaluation will include the following tests:

- **Visual detection:** Evaluate detection accuracy, processing frame rate, and detection range.
- **Tracking accuracy:** Compare estimated positions with known reference positions and measure tracking errors and track continuity.
- **Range and position accuracy:** Compare the RSSI-based range and the resulting 3D position with surveyed points that were not used for calibration.
- **Wireless confirmation:** Evaluate correct and false confirmations in the presence of other Wi-Fi devices.
- **Background interference:** Assess whether unrelated Wi-Fi signals cause incorrect confirmations or system alerts.
- **System integration:** Measure end-to-end processing latency and verify communication between the system modules.
- **False alarm testing:** Evaluate system behaviour when no target drone is present.

### 7.2.3 Ground Truth and Data Collection

Reference positions and measured distances within the campus test area are proposed as ground truth for evaluating localisation and tracking accuracy. The final reference measurement procedure will be agreed upon before formal testing.

Camera recordings, Wi-Fi observations, detection outputs, estimated positions, timestamps, and system alerts will be collected for subsequent performance analysis.

Physical measurements will be reported at the original campus scale. Any transformation of campus observations into the Eindhoven geospatial model will be identified separately and will not be presented as a physical measurement collected at Eindhoven.

### 7.2.4 Acceptance Criteria

Visual detection performance will be evaluated against the previously established acceptance criteria of mAP@0.5 ≥ 0.70 and a processing rate of at least 10 FPS.

Tracking error, range and position error, wireless confirmation performance, and false alarm rates will be measured and compared against numerical acceptance thresholds to be agreed upon by the project team and supervisors.

## 7.3 Computer Simulation

Computer simulation evaluates the decision layers of the system (threat assessment, risk field, routing and decision support) inside a digital model of the Eindhoven pilot region, Eindhoven Airport / Air Base (ICAO: EHEH), because the system cannot be tested at a real airfield. In ESC 491, a 3D geospatial model of the region was built from real open datasets and first implemented with the web-based 3D library Three.js [3] as a **proof of concept**. The same terrain, buildings and surface layers were then transferred to Gazebo Harmonic [4], which is the simulation platform for ESC 492 and replaces Three.js in this role. The Gazebo world contains the Eindhoven terrain and buildings and one drone model. It is a test environment and not yet a test of the system: it does not receive data from the system modules, and PX4 and ROS 2 are not connected to it. The source code, build scripts and test reports of the Three.js model are in the project repository [5].

This section describes the simulation environment and how it will be used. The results of the preliminary technical validation carried out in ESC 491 are reported in Section 8.

### 7.3.1 Geospatial Data and Environment

#### Extent of the pilot region and model size

The area of interest (AOI) covers approximately 4.5 km × 3.3 km (15.08 km²) around the EHEH runway in the Dutch national grid RD New. Because buildings at the edge of the AOI extend beyond it, the terrain was extended to 4,870 m × 3,530 m (17.19 km²). The exact extent and the size of the model components are given in Appendix A.1 (Table A.1).

#### Real datasets, sources, resolutions and purposes

The simulation model uses only real, openly licensed datasets. They were downloaded with reproducible Python scripts in the project repository on 8 November 2026. Table 7.3.1 summarises the datasets, including those that were downloaded for the decision engine but are not part of the simulation model.

| Dataset | Provider and licence | Resolution / content | CRS (as delivered) | Purpose | In the simulation model |
|---|---|---|---|---|---|
| AHN digital terrain model (DTM) [6] | Rijkswaterstaat via PDOK, CC0 | 0.5 m raster; AOI 9,036 × 6,676 px; extended window 9,740 × 7,060 px; heights in m NAP | EPSG:28992 | Terrain mesh | Yes |
| AHN digital surface model (DSM) [6] | Rijkswaterstaat via PDOK, CC0 | 0.5 m raster including trees and buildings | EPSG:28992 | Line-of-sight obstruction (ESC 492) | No |
| 3DBAG [7], [8] | TU Delft 3D geoinformation group, CC BY 4.0 | 3,472 building footprints (LoD0) with LiDAR-derived roof and ground heights; 3,464 with heights | EPSG:28992 | Building prisms | Yes (3,443 buildings ≥ 2 m) |
| OpenStreetMap via Overpass [9], [10] | OpenStreetMap contributors, ODbL 1.0 | 8,297 vector features (5,120 polygons, 2,011 lines, 1,166 points) | EPSG:4326 | Land use, water, roads, runway, taxiways, aprons | Yes |
| ESA WorldCover 2021 [11] | ESA, CC BY 4.0 | 10 m land-cover classes | EPSG:4326 | Tree-cover check (32.1 % of the AOI) | No |
| ADS-B archive (adsb.lol) [12]; KNMI hourly weather | adsb.lol (ODbL); KNMI | Aircraft traces; station observations | – | Incident scenario context (Sections 7.3.4, 7.5) | No |

**Table 7.3.1.** Summary of the datasets.

Table 7.3.1 shows that the AHN DTM, 3DBAG and OpenStreetMap form the basis of the simulation model, whereas the AHN DSM, ESA WorldCover 2021, the ADS-B archive and the KNMI observations are retained for the decision engine and the evaluation in ESC 492, for example for line-of-sight obstruction, a tree-cover check and the reconstruction of the incident scenario. Because all datasets were downloaded with reproducible scripts, the model can be rebuilt and checked independently. The datasets are delivered in two coordinate reference systems (EPSG:28992 and EPSG:4326), so a common reference frame is required, as described in the following subsection. The official Dutch drone zones [13] are treated separately in Section 7.3.3, because they were used only as an optional layer of the Three.js view and not in the Gazebo world.

#### Coordinate reference system

Raster and building data are delivered in RD New (EPSG:28992) [14] with heights in NAP, and OpenStreetMap data in WGS84 (EPSG:4326), which was transformed to RD New with pyproj [15]. All geometry is then shifted to a local metric frame with its origin at the AOI centre; the details are given in Appendix A.2. The Gazebo world uses the same local frame (x east, y north, z up, in metres) and stores the geographic position of its origin.

#### Real geographic data and synthetic test data

The model contains no synthetic geographic data; terrain, buildings and surface layers come only from AHN, 3DBAG and OpenStreetMap. Gaps are documented rather than hidden: 10.13 % of the 1 m terrain cells have no AHN value (mainly under buildings and water) and are interpolated, with a mask recording each interpolated cell; OpenStreetMap has no width tag for any taxiway in the AOI, so taxiways are drawn with a labelled symbolic width; and the study-area outline is a configuration boundary, not a geographic feature. The drone model and the restricted zones are not geographic data: the drone is a test object, and the zones are modelling assumptions (Section 7.3.3). Synthetic inputs will be used in ESC 492 only as deliberate test inputs, such as the Monte Carlo drone tracks of Section 7.3.4, and their results will be reported as simulation results.

### 7.3.2 Data Processing and 3D Environment Development

The processing pipeline is shown in Figure 7.3.1.

```mermaid
flowchart LR
    subgraph S1["1. Download (8 Nov 2026)"]
        A1["01_ahn.py<br/>AHN 0.5 m DTM / DSM<br/>1 km tiles mosaicked"]
        A2["02_3dbag.py<br/>3DBAG footprints + heights"]
        A3["04_osm.py<br/>OSM features (WGS84)"]
    end
    subgraph S2["2. Processing (Python)"]
        B1["DTM to 1 m cells<br/>gap interpolation + fill mask"]
        B2["Error-bounded triangulation<br/>(max error 0.25 m)"]
        B3["Footprint extrusion<br/>(LoD1.2-style prisms)"]
        B4["WGS84 to RD New<br/>rasterise at 1.25 m/px"]
    end
    subgraph S3["3. Model files (local frame)"]
        C1["Terrain (GLB)"]
        C2["Buildings (OBJ)"]
        C3["Surface layers (PNG)"]
    end
    subgraph S4["4. Environments"]
        D1["Three.js 3D view<br/>(proof of concept)"]
        D2["Gazebo Harmonic world (SDF)<br/>+ drone model"]
    end
    subgraph S5["5. Verification"]
        E1["Accuracy check<br/>vs AHN and 3DBAG"]
        E2["Headless browser tests"]
        E3["Collision and<br/>motion checks"]
    end
    A1 --> B1 --> B2 --> C1
    A2 --> B3 --> C2
    A3 --> B4 --> C3
    C1 & C2 & C3 --> D1
    C1 & C2 & C3 --> D2
    C1 --> E1
    D1 --> E2
    D2 --> E3
```

**Figure 7.3.1.** Data processing pipeline from the open datasets to the two 3D environments. The Three.js view and the Gazebo world are built from the same terrain, building and surface files.

The AHN DTM was averaged to 1 m cells, cells without AHN data were interpolated and recorded in a fill mask, and the grid was triangulated into an error-bounded terrain mesh with a maximum vertical error of 0.25 m. The 3DBAG footprints were extruded into 3,443 LoD1.2-style building prisms, and the OpenStreetMap features were rasterised into four surface layers at 1.25 m per pixel. A second script converts these files into the Gazebo world: the terrain and building meshes are used both for display and for collision, and the surface layers are merged into one texture. The individual processing steps are described in Appendix A.3.

#### Development of the 3D environment

V1–V3 were local Three.js prototypes (scene, camera, lighting and materials). V4 (6 December 2026) was the first committed version and covered only the AOI; V5 added the extended terrain window; V6 (7 December 2026) added a static status panel. V7 (9 December 2026) replaced the 10 m terrain grid of V6 with the error-bounded mesh from 1 m cells and added surface layers, sun-position lighting and an extended user interface. V8 (21 December 2026) added a mock drone with the dimensions of a DJI Mavic 3 Pro and drone zones, and V9.3 (26 December 2026) added the two-zone scenario of Section 7.3.3 and scripted flights through it. The building geometry was not changed between V4 and V9.3; V8 and V9.3 can exaggerate the building heights for display only. The Gazebo world (27 December 2026) uses the V7 terrain and the building geometry at their true heights, because collision tests require true dimensions. V6 and V7 are compared in Appendix A.4 (Table A.3), and views of the environments are shown in Section 8.

#### Technical problems and solutions

The main technical problems encountered during the development of the model and the solutions applied are listed in Appendix A.5 (Table A.4). Several of these solutions directly affect the accuracy and reliability of the model; one issue remains open, the taxiway widths, for which official BGT data is proposed for ESC 492.

### 7.3.3 Simulation Platform and System Integration

#### Comparison of Gazebo and Three.js

Both platforms were used in ESC 491, and Table 7.3.2 compares them.

| Criterion | Gazebo Harmonic | Three.js |
|---|---|---|
| Purpose | Physics-based robot and sensor simulation | Interactive 3D visualisation in a browser |
| Physics (gravity, collision, dynamics) | Yes | No |
| PX4 / ROS 2 integration | Supported through appropriate PX4 and ROS 2 interfaces | Through a WebSocket bridge (Rosbridge) |
| Deployment | Linux or WSL2 installation | Any modern browser |
| GIS functions (layers, coordinates, legends) | Limited | Implemented in the proof of concept |
| Role in this project | Simulation platform for ESC 492; initial Eindhoven world built in ESC 491 | Preliminary 3D visualisation and proof of concept in ESC 491 |

**Table 7.3.2.** Comparison of the investigated platforms.

As shown in Table 7.3.2, the two platforms serve different purposes: Three.js offers lightweight browser-based geographic visualisation and interactive map functions, whereas Gazebo provides gravity, collision detection, physical dynamics, simulated sensors and integration with PX4 and ROS 2. These capabilities motivate the selection of Gazebo as the simulation platform for ESC 492. The Three.js prototype was still a useful first step, because it runs without a robotics stack, made it easy to check the geographic layers and coordinates, and produced the terrain, building and surface files that the Gazebo world now uses. Its functions are described in Appendix A.6.

#### Gazebo test environment

Table 7.3.3 lists the contents of the Gazebo world and what each part does and does not represent.

| Component | Content | Not represented |
|---|---|---|
| Terrain | V7 mesh from the AHN DTM (588,906 triangles), with collision | Interpolated cells are not measured heights |
| Buildings | 3,443 LoD1.2-style prisms at true height, with collision | Roof shapes; trees and other obstacles |
| Surface | OpenStreetMap land use, water, roads and airfield as a texture | Runway markings; measured road and taxiway widths where the tag is missing |
| Drone | One model with the size and mass of a DJI Mavic 3 Pro and a simplified shape; it can be dragged, driven by keyboard or flown by a script | Flight dynamics (tilt, thrust, drag, wind); obstacle avoidance |

**Table 7.3.3.** Contents and limits of the initial Gazebo world.

The most important limit in Table 7.3.3 concerns the drone. It moves with exactly the commanded velocity and stops at terrain and buildings, but gravity is switched off for it and no motor forces are simulated. The current world is therefore suitable for checking geometry, positions and collisions, and not for evaluating flight behaviour. Realistic flight dynamics will be added in ESC 492 with PX4 software-in-the-loop (SITL) simulation. The restricted zones described next are shown in the Three.js view and are not part of the Gazebo world; they will be added to the simulation tests in ESC 492.

#### Restricted zones assumed for the evaluation

The official Dutch drone zones [13] cover the whole map area, so they cannot separate threat levels inside it. A single 3 km buffer around the runway, as first specified in the computational model [2], has the same weakness: it covers almost the whole map, and a rule that rates every drone inside it as at least "high" would give nearly the same level everywhere. The evaluation will therefore use the zones in Table 7.3.4, which were implemented as an example scenario in Three.js V9.3.

| Zone | Definition | Minimum threat level | Basis |
|---|---|---|---|
| Outer zone | Within 3 km of runway 03/21 | None; the level depends on the other threat features | Assumption from the computational model [2] |
| Inner zone | Within 500 m of runway 03/21 | High | Team assumption; no published source found |
| Approach corridors | 5 km long and 1 km wide, outwards from each runway threshold | High | Assumption from [2]; same length and width as the standard UK runway protection zone [16] |
| Military sites | Site outlines from OpenStreetMap | None; shown for information | OpenStreetMap [9] |

**Table 7.3.4.** Restricted zones assumed for the evaluation.

With the zones in Table 7.3.4, a drone can start at a low or medium level in the outer zone and reach at least "high" when it enters the inner zone or an approach corridor, which makes the change of the threat level observable in a test. None of the distances is an official limit for Eindhoven. The UK runway protection zone is cited only to show that the corridor size is realistic; it has no legal effect in the Netherlands. The minimum levels are a proposed revision of the rule in the computational model and will be confirmed before the threat assessment is implemented. The Three.js view only shows which zone the mock drone is in and the minimum level of that zone; it does not calculate the threat score.

#### Status of PX4, ROS 2 and Rosbridge

Gazebo Harmonic, ROS 2 [17] and Rosbridge [18], [19] were each tested separately in ESC 491, and the PX4 [20] installation was checked; the results are given in Section 8. These tests establish the status of individual tools rather than of an integrated simulation: PX4 has not yet been run, and neither PX4–ROS 2 communication nor PX4 with Gazebo has been validated.

#### Completed and outstanding integrations

**Completed in ESC 491:** real-data 3D proof of concept in Three.js; initial Gazebo world with the Eindhoven terrain, buildings and a drone model; example scenario with the assumed zones in the Three.js view; ROS 2 publisher and subscriber; Rosbridge to a browser test page; PX4 installation check. **Planned for ESC 492:** PX4 SITL and ROS 2 integration with the Gazebo world; use of the assumed zones in the simulation tests; connection of the threat assessment, risk field and routing modules; and connection of the operator display to the system outputs.

### 7.3.4 Simulation-Based Evaluation Methodology

#### Use of the geographic environment in system evaluation

In ESC 492 the geospatial model will serve three purposes: (1) as the input of the analytical models for line of sight, detection range and risk (Section 7.4), with the AHN DSM added for obstruction because 3DBAG contains no trees; (2) as the scenario space for simulated drone tracks in Gazebo, so that each simulated position has a known terrain height, land-cover class and distance to the runway; and (3) as the environment in which the tracks, threat levels, risk grid and routes produced by the system are compared with the known state of the simulated drone.

#### Validation methods for the geospatial model

The model was validated against its reference data before being used for system evaluation, with the following checks: terrain error against the AHN DTM averaged to 1 m on all 15,449,725 cells with real AHN values (interpolated cells excluded); consistency of the terrain with the 3DBAG ground level of all 3,472 footprints; alignment of the OpenStreetMap layers with 3DBAG at zero shift and at 5 m shifts; the RD-to-WGS84 conversion against pyproj; the sun position against the astral package [21]; and mesh integrity (upward faces, no invalid values, error bound). The software of the Three.js view was checked with automated tests in a headless browser (Playwright [22] with SwiftShader software rendering [23]).

#### Verification methods for the Gazebo world

The Gazebo world was verified with three groups of checks:

- **World file and display:** the world file is checked with the Gazebo validation command, and the world is opened to confirm that terrain, surface and buildings are shown.
- **Collision:** drone-sized boxes are dropped from 3 m above 100 random terrain points and 100 random roof faces. No box may pass through the surface, and the resting height on the terrain is compared with the AHN DTM.
- **Drone motion:** a straight flight at constant speed is sampled to check that height and attitude stay constant. The drone is also flown to the runway, driven against a wall, placed on a roof and landed.

These checks verify the test environment, not the system under evaluation. Their results are reported in Section 8.

#### Planned simulation tests

| Test | Description | Outputs |
|---|---|---|
| Monte Carlo whole-chain test [24] | 1,000 synthetic drone tracks over the Eindhoven grid with random entry direction, speed (5–20 m/s) and altitude (30–120 m) [2] | Warning time before the protected asset; share of tracks rated "high" before the approach corridor; false alarms; latency |
| Zone transition test | Simulated flights from the outer zone into the inner zone and the approach corridors, and flights that stay outside them | Expected minimum level in every zone; level changes at the zone boundary |
| Scenario replay | Reconstruction of the evening of 22 November 2025, when drone sightings closed EHEH, using the ADS-B archive and KNMI weather | Recommended action compared with the real closure; time to recommendation |
| PX4 flight test | PX4 SITL flights in the Gazebo world with known ground-truth state | Tracking and prediction error on tracks with realistic dynamics |
| Line-of-sight check | Visibility from a candidate sensor position on the AHN DSM grid | Visible area (computed locally only) |
| Live display test | System topics shown on the operator display through Rosbridge | Correct display; message rate; display latency |

**Table 7.3.5.** Simulation tests planned for ESC 492.

Together, the tests in Table 7.3.5 move the evaluation from the verification of the model and the Gazebo world in ESC 491 to the evaluation of the decision layers of the system. The zone transition test is the simplest one, because its expected result follows directly from Table 7.3.4; the Monte Carlo test then covers many random tracks, and the scenario replay adds a real event. Their outputs correspond to the system-level and integration metrics in Table 7.3.6.

#### Repeatability and comparison with reference data

Every dataset can be downloaded again with the same scripts and area, and every request is logged. The reference frame is fixed in a configuration file, build parameters are given on the command line, and the terrain verification results are stored as JSON files, so a rebuilt model can be compared value by value with the reported one. For the Monte Carlo tests, the random seed and parameter ranges will be stored with each run. Results will be compared with AHN and 3DBAG (geometry), the ADS-B archive and the public incident timeline (scenario replay), and the airport drone-risk framework of Pascarella et al. [25] (risk levels).

#### Status of the Monte Carlo simulation

The Monte Carlo test was designed in ESC 491 in the computational model [2]. Its implementation and execution are planned for ESC 492, after the tracking and threat-assessment modules are available.

#### Separation of physical tests and computer simulation

Physical results (Section 7.2) and simulation results will be reported in separate tables. When campus tracks are mapped onto the Eindhoven model, a similarity transform with a distance scale s = 100 and a time scale k = 10 is used [1]; such results will be labelled as scaled demonstrations and not as measurements at Eindhoven. Synthetic tracks will not be reported as observed drone activity. Sensor-placement and blind-spot results for the real air base will be computed locally and not published, because the project repository is public.

### 7.3.5 Simulation Evaluation Metrics and Limitations

#### Performance metrics

| Category | Metric | Status |
|---|---|---|
| Geospatial accuracy | Terrain error against AHN; consistency with 3DBAG; layer alignment; coordinate conversion | Measured in ESC 491 |
| Visualisation correctness (Three.js) | Loaded geometry equal to the files; orientation; sun position | Measured in ESC 491 |
| Interaction (Three.js) | Cursor-pick time; renders while idle | Measured in software rendering in ESC 491 |
| Gazebo world | Resting height after collision against AHN; height and attitude in straight flight | Measured in ESC 491 |
| Simulation speed | Real-time factor and frame rate of the Gazebo world on the project laptop | ESC 492 |
| System level | Warning time; share of tracks rated "high" in time; false alarm rate; latency | ESC 492 (Monte Carlo and scenario replay) |
| Integration | Message rate and display latency from ROS 2 through Rosbridge to the operator display | Rate measured on a test topic in ESC 491; display latency in ESC 492 |

**Table 7.3.6.** Metrics for the computer simulation.

Table 7.3.6 makes the boundary between the preliminary validation of the model and the evaluation of the system explicit. The metrics of the geospatial model, the Three.js view and the Gazebo world were measured in ESC 491, and their values are reported and discussed in Section 8. The simulation speed, system-level and integration metrics will be obtained in ESC 492, the system-level metrics from the tests of Table 7.3.5. The values measured so far describe the quality of the test environment and do not show how well the system detects or assesses a drone.

#### Current limitations of the model

In addition to the limits listed in Table 7.3.3, the interpolated terrain cells and missing taxiway widths of Section 7.3.1 and the symbolic widths of Appendix A.3, the model has the following limitations: all buildings form one mesh without building identifiers; heights are given relative to z₀ rather than as absolute NAP values; and the completeness of OpenStreetMap has not been checked against an official source.

#### Work planned for ESC 492

In ESC 492, the Gazebo world will first be connected to PX4 and ROS 2, and the real-time factor will be measured on the project laptop. The zone transition, Monte Carlo and scenario-replay tests and the system-topic integration will follow as the system modules become available. Their results will be reported separately from the preliminary results of ESC 491.

#### Future improvements

Possible improvements are the official large-scale topographic map BGT [26] for real paved areas of runways, taxiways and roads, 3DBAG LoD2.2 for roof shapes, the AHN DSM for vegetation and line of sight, and an aerial-photo texture.

## 7.4 Analytical Models

Analytical models are the mathematical sub-models of the decision chain. They are evaluated by calculation on the geospatial grid, without hardware and without a running system. They answer questions that the physical test bed alone cannot answer, for example whether a drone at a given position would be in the line of sight of a sensor at Eindhoven, or how much an error in the received signal strength changes the estimated range. The models were researched and specified in ESC 491 in the project's computational model document [2]; their implementation and evaluation are planned for ESC 492.

### 7.4.1 Models to be Evaluated

The decision chain consists of a world model (M0) and seven processing sub-models (M1–M7) (Table 7.4.1).

| Sub-model | Analytical model | Main inputs | Planned evaluation |
|---|---|---|---|
| M0 World model | Raster stack on a 10 m grid (452 × 334 ≈ 151,000 cells): terrain, surface, object height, building, tree, protected-asset and restricted-zone masks | AHN DTM/DSM, 3DBAG, WorldCover, OSM | Comparison with the source rasters and vectors |
| M1 Line of sight | Radial-sweep viewshed [27] | Sensor position and height, DSM | Known-answer test cases; comparison with an independent GIS viewshed |
| M1 Camera detection | Pixels-on-target model, N ∝ f/R; about 7 pixels for detection and 15 for assessment [28] | Focal length, measured detection range R_det | R_det measured on the test bed; focal-length scaling checked with one additional measurement |
| M1 RF detection | Log-distance path loss PL(d) = PL(d₀) + 10 n log₁₀(d/d₀) [29] | Transmit power, sensitivity, exponent n | Calibration on the test bed; sensitivity analysis |
| M2 Positioning and tracking | Range from RSSI, R = 10^((RSSI₀ − RSSI)/(10 n)); azimuth and elevation from the calibrated camera [30]; constant-velocity (extended) Kalman filter [31] with χ² gating | Detections, RSSI₀, n, camera intrinsics | Error propagation (Section 7.4.3); comparison with surveyed points (Section 7.2.3) |
| M3 Trajectory prediction | Constant-velocity extrapolation with growing covariance for 15 s and 30 s | Track state and covariance | Predicted against later observed positions on recorded tracks |
| M4 Threat assessment | Weighted score T = Σ wᵢ fᵢ with overrides (inner zone or approach corridor → at least "high"; Table 7.3.4) | Distance, time to reach, zone, corridor, altitude, track confidence | Test case per rule; consistency with an airport drone-risk framework [25] |
| M5 Risk field | Gaussian spread of T over predicted positions plus a zone cost | M0, M3, M4 | Test cases on the shape and growth of the risk field |
| M6 Route planning | A* with cost = distance + λ · risk [32]; D* Lite as an extension [33] | Risk grid, start, goal | Route validity; avoidance of high-risk cells |
| M7 Decision rules | Rule table with a retrieval-augmented explanation citing document and page [34] | Threat level, doctrine corpus | Every rule tested; citation correctness |

**Table 7.4.1.** Analytical models and their planned evaluation.

Table 7.4.1 shows that each sub-model has a defined verification method. The parameters of the detection and positioning models (M1 and M2), such as the detection range and the path-loss exponent, link the analytical evaluation to the physical test bed, while the world model and the sub-models M3–M6 run on the Eindhoven grid of the computer simulation and are verified with test cases and recorded tracks.

### 7.4.2 Verification with Known-Answer Test Cases

Each model will first be verified with small test cases whose correct answer can be derived by hand. For example, a line-of-sight case places a wall of known height between a sensor and a target cell, and the target must be invisible below and visible above the sight line; a Kalman filter case feeds a straight-line track of known speed and checks that the estimate converges to it. These cases are artificial inputs used only to verify the code and are not geographic data. The models are then run on the real Eindhoven grid (Section 7.3).

### 7.4.3 Sensitivity and Error Analysis

Some properties can be evaluated analytically before any measurement. From the range equation, an RSSI error of Δ dB multiplies the estimated range by 10^(Δ/(10 n)). This relation is used to calculate the range factor for the expected RSSI fluctuations; the calculated values are given in Section 8. Because the RSSI range is coarse while the camera angle is precise, the position error is expected to lie mainly along the line of sight; this will be checked on the test bed. Sensitivity analyses are also planned for the parameters that are currently assumptions: threat weights and level thresholds (M4), the 3-of-5 track confirmation rule and the 10 missed updates before a track is dropped (M2), the 3 m camera mast height used for the Eindhoven simulation (M1), the radius of the inner zone (Table 7.3.4) and the risk weight λ (M6).

### 7.4.4 Calibration from Physical Measurements

Several parameters will be measured instead of assumed: RSSI₀ and n will be fitted by least squares to averaged readings with the mock drone at 1, 5, 10 and 15 m; the camera intrinsics and lens distortion will be obtained by chessboard calibration [30]; and the detection range R_det will be measured as the largest distance at which the mock drone is still detected in most frames. Points used for calibration will not be reused to evaluate positioning accuracy.

### 7.4.5 Design Decision to be Validated: Wi-Fi Confirmation and RSSI-Based Ranging

The role of the ESP32 receiver changed during ESC 491. In the hardware scope of 2 November 2026, the receiver only confirmed the presence of the drone, and its position was obtained from the camera with an assumed flight height. On 8 December 2026 the team decided to remove this height assumption and to use the receiver for two purposes: confirming the presence of the drone, and estimating its range from the RSSI of the ESP32 transmitter on the mock drone, which, combined with the camera bearing, gives a 3D position [2]. This decision has not yet been validated. In ESC 492 it will be evaluated by (1) the RSSI calibration and the resulting range and position errors (Sections 7.4.3 and 7.4.4), and (2) the wireless confirmation tests (Section 7.2.2), which check that ranging does not degrade the confirmation function. If the measured range error is too large for the agreed positioning threshold (Section 7.6), the positioning method will be revisited. The method also relies on a cooperative transmitter on the mock drone and does not transfer to real hostile drones (Section 7.7).

### 7.4.6 Status

**Completed in ESC 491:** Research and specification of analytical models, identification of model parameters and assumptions, and preparation of the required geospatial datasets.

**Planned for ESC 492:** Implementation, calibration, verification and performance evaluation of the analytical models.

## 7.5 Emulator-Based Evaluation

Emulator-based evaluation runs the **real system software** with **recorded or generated inputs** in place of live sensors. It differs from the physical test bed (Section 7.2), where the sensors observe a real mock drone, and from computer simulation (Section 7.3), where the system is evaluated in a model of the pilot region. It corresponds to the desk integration stage of Section 7.1 and is planned for ESC 492.

### 7.5.1 Emulated Inputs and Tools

The system components exchange data only through defined ROS 2 messages (modular design, Section 5), so each live input can be replaced by a source that publishes the same message (Table 7.5.1).

| Live input | Emulated by | Used to evaluate |
|---|---|---|
| IP camera stream (2560 × 1440, 20 FPS) | Recorded video read by the frame-source module instead of the RTSP stream | Detector and tracker on identical frames after every model change |
| ESP32 Wi-Fi observations (`/wifi_rssi`) | Replay of recorded Wi-Fi logs, including a baseline of the normal Wi-Fi background of the test area | Wireless confirmation (Wi-Fi) and false confirmations |
| Messages between components (`/detections`, `/wifi_rssi`, `/tracks`, `/threat`, `/risk_grid`, `/route`, `/recommendation`) | Recording and replay with rosbag2 [35] | Each component with fixed inputs; processing time per component |
| Drone tracks at Eindhoven | Scenario player with realistic kinematics; adapter that maps campus tracks with s = 100 and k = 10 | Threat assessment, risk field and routing on Eindhoven data |
| Air traffic | Replay of the adsb.lol ADS-B archive [12] for 22 and 15 November 2025 | Approach corridor; incident scenario |
| Drone flight controller (planned) | PX4 SITL [20], [36] in the Gazebo world (Section 7.3.3) | Flights with realistic dynamics and known ground-truth state |
| Operator display | Rosbridge WebSocket to the browser [18], [19] | Display of `/tracks`, `/threat`, `/risk_grid` and `/route`; display latency |

**Table 7.5.1.** Emulated inputs and tools.

Table 7.5.1 shows that sensor inputs are replaced by recordings, messages between components by rosbag2 replays, and the Eindhoven drone and air traffic by a scenario player and the ADS-B archive. Because every emulated source publishes the same messages as the live input it replaces, the real software can be tested at the desk without changes, and the Wi-Fi background baseline allows false confirmations to be evaluated.

### 7.5.2 Procedure

1. **Record** camera video and Wi-Fi logs of the mock drone on the test bed together with the reference positions (Section 7.2.3), and a Wi-Fi background baseline without the mock drone at the hours of the demo.
2. **Replay** each recording through the complete chain, using the time reference of Section 7.5.3.
3. **Record** all intermediate messages with rosbag2, so that any component can be re-evaluated with identical inputs.
4. **Repeat** the replay after every change to a module and compare the metrics with the previous run.
5. **Run scenarios** on the Eindhoven data: generated tracks, scaled campus tracks and the 22 November 2025 incident scenario.

Because the inputs are fixed, results are repeatable, and a difference between two runs can be attributed to the changed module.

### 7.5.3 Time Reference for Latency Measurement

All components run on one laptop, so the laptop's system clock is used and no clock synchronisation between computers is needed. During replay, the frame-source module reads the recorded video at its original frame rate and sets `header.stamp` of the detection message [37] to the system time at which each frame is injected; this injection time takes the place of the capture time, and Wi-Fi observations are stamped with their own receive time. The latency is the system time at which the corresponding output (track, threat level or map update) is published or displayed minus this stamp, and it is compared with the 2 s threshold of Section 7.6. Because rosbag2 republishes messages with their recorded time stamps, replays of intermediate messages use the receive and publish times logged by each component instead. The original recording time of each frame is kept in the log, so that replayed outputs can be matched with the reference positions of the recording.

The emulated latency does not include camera encoding and network transmission; these delays will be measured in the live tests on the test bed (Section 7.2) and reported separately.

### 7.5.4 Preparatory Work and Status

**Completed in ESC 491:** ROS 2 and Rosbridge communication tests and the PX4 installation check, and the download and analysis of the ADS-B archive for the evening of the incident and a reference evening one week earlier. The results are given in Section 8.

**Planned for ESC 492:** team recordings, replay tools, rosbag2 recordings, the scenario player, the incident scenario and all emulation measurements.

## 7.6 Evaluation Metrics and Acceptance Criteria

Table 7.6.1 links the evaluation methods of Sections 7.2–7.5 with the metrics and acceptance criteria that will be applied in ESC 492. It is based on Table 5.2 of the First Progress Report [1], abbreviated as "PR1, Table 5.2", and on the non-functional requirements NFR-2 to NFR-6 (Section 4). Thresholds that have not been agreed are marked "To be agreed"; no value is assumed for them. The verification metrics of the geospatial model itself are given in Section 7.3.5.

| Module | Method | Metric | Data | Acceptance criterion | Source |
|---|---|---|---|---|---|
| Visual detection | TB, EM | Precision, recall, mAP@0.5 [38]; frame rate; detection range R_det | Labelled test images; recordings of the mock drone | mAP@0.5 ≥ 0.70; ≥ 10 FPS | NFR-6, NFR-2 |
| Tracking | TB, EM | Position RMSE against reference positions; track breaks; ID switches [39] | Recordings with surveyed reference positions | To be agreed | PR1, Table 5.2 |
| Positioning (RSSI range and camera bearing) | TB, AM | Range error; position error along and across the line of sight | Surveyed points not used for calibration | To be agreed after calibration | Section 7.4.5 |
| Wireless confirmation (Wi-Fi) | TB, EM | Correct confirmations; false confirmations with other Wi-Fi devices present | Wi-Fi logs and baseline | To be agreed | PR1, Table 5.2 |
| Line of sight and risk field | AM, CS | Correct visibility in known-answer cases; risk-zone consistency | Test cases; Eindhoven grid | Line of sight and risk zones validated against reference scenarios | PR1, Table 5.2 |
| Threat assessment | AM, CS | Expected level per rule and per zone (Table 7.3.4); consistency with an airport drone-risk framework [25] | Test cases; scenarios | Every rule produces the expected level | PR1, Table 5.2 |
| Safe routing | AM, CS | Route validity; avoidance of high-risk zones | Risk-grid scenarios | Routes avoid the defined high-risk zones | PR1, Table 5.2 |
| Whole chain | EM, CS | End-to-end latency (Section 7.5.3); warning time; false alarm rate | Replays; Monte Carlo tracks | Threat map updated within 2 s; false alarm rate to be agreed | NFR-3; PR1, Table 5.2 |
| Knowledge base and explanation | EM | Recall@k, MRR [40]; correctness of document and page citations | Question set with known source passages | Every recommendation includes a verifiable document and page reference | PR1, Table 5.2 |
| Decision support | EM | Explanation generation time; operator override and logging | Replays | Explanation within 15 s; operator decisions recorded | NFR-4; PR1, Table 5.2 |
| Dashboard | EM | Page loading time | Browser measurement | Loads within 5 s | NFR-5 |

**Table 7.6.1.** Evaluation metrics and acceptance criteria per module. TB = physical test bed (7.2), CS = computer simulation (7.3), AM = analytical models (7.4), EM = emulator-based evaluation (7.5).

Most modules in Table 7.6.1 are evaluated with more than one method, so that a result obtained with one method can be checked against another. Where the requirements define a threshold (visual detection, threat map update, explanation time and dashboard loading), it is used directly, whereas threat assessment, safe routing and the knowledge base are judged with qualitative criteria. The table thus defines how each module will be judged in ESC 492.

**Reporting rules.** Every result will state the method, data, date and number of trials, and a criterion is considered met only on the basis of a measured value. The positioning threshold can only be set after the RSSI calibration.

## 7.7 Evaluation Limitations

The evaluation approach has the following limitations, which will be stated next to the corresponding results in ESC 492.

1. **No test at a real airfield.** The sensing layers are tested on a campus area of approximately 15 m × 17 m and the decision layers on the Eindhoven data. Campus tracks mapped onto Eindhoven use an assumed distance scale s = 100 and time scale k = 10, so scaled results do not show sensor performance at kilometre range.
2. **Cooperative mock drone.** RSSI ranging relies on the ESP32 transmitter carried by the mock drone. A hostile drone does not carry this transmitter and may not transmit at all, so the positioning results do not transfer to real threats; a real system would require a second camera or a ranging sensor such as radar.
3. **Single camera and single target.** Swarms, occlusion by other objects and multi-target tracking are not evaluated.
4. **Training data mismatch.** Public drone and bird datasets mostly show large, clear objects, whereas the mock drone in the test area is small and seen against buildings, so results on public test sets may differ from results on the team's recordings.
5. **Preliminary simulation environment.** The initial Gazebo world has no flight dynamics for the drone and is not yet connected to PX4, ROS 2 or the system modules (Section 7.3.3); radio propagation is not assumed to be provided by Gazebo itself.
6. **Model assumptions.** The analytical models assume constant velocity over 15–30 s, static terrain and buildings, constant weather during an event and a local flat-earth frame. Threat weights, level thresholds and several tracking parameters remain assumptions until they are calibrated or agreed.
7. **Assumed restricted zones.** The official Dutch drone zones cover our whole map area, so they cannot separate threat levels inside it. The outer zone, inner zone and approach corridors of Table 7.3.4 are modelling assumptions, so the resulting threat levels show how the rules behave and not the legal status of a flight at Eindhoven.
8. **Limited reference data for the incident scenario.** The ADS-B archive comes from a volunteer network with possible low-altitude gaps, and the public incident timeline is incomplete, so the scenario replay can only show qualitative agreement.
9. **Open thresholds.** Until the thresholds for tracking, positioning, wireless confirmation and false alarm rate are agreed, these results can be reported but not judged.
10. **Limited number of trials.** Physical tests can be repeated only a limited number of times; results will be reported with the number of trials, and small differences will not be interpreted as significant.
11. **Language model behaviour.** The explanation is generated by an external language model whose output can vary between runs. The action is selected by fixed rules, and the explanation is evaluated for citation correctness and response time.
12. **Publication restriction.** Sensor-placement and blind-spot results for the real air base are not published (Section 7.3.4); published coverage results will refer to the campus area.

## References

[1] ESC 491 Project Team (Y. Duyan, A. Doğan, M. Gökalp, A. M. İş, and Y. Akkaya), "UAV Threat Map and Decision Support System: First Progress Report," ESC 491 Senior Design Project, Nov. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/reports/01-first-progress-report/ESC491-First-Progress-Report.md

[2] Y. Akkaya, "Computational model of the UAV Threat Map and Decision Support System," ESC 491 project document, Nov.–Dec. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/computational-model/computational-model.md

[3] three.js authors, "three.js – JavaScript 3D library." [Online]. Available: https://threejs.org/

[4] Open Robotics, "Gazebo Harmonic documentation." [Online]. Available: https://gazebosim.org/docs/harmonic/

[5] Y. Akkaya, Y. Duyan, A. Doğan, M. Gökalp, and A. M. İş, "uav-cuas-datasets: ESC 491 UAV Threat Map and Decision Support System," GitHub repository, 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets

[6] Het Waterschapshuis and Rijkswaterstaat, "Actueel Hoogtebestand Nederland (AHN)." [Online]. Available: https://www.ahn.nl/ (data service: https://service.pdok.nl/rws/ahn/wcs/v1_0)

[7] R. Peters, B. Dukai, S. Vitalis, J. van Liempt, and J. Stoter, "Automated 3D reconstruction of LoD2 and LoD1 models for all 10 million buildings of the Netherlands," *Photogrammetric Engineering & Remote Sensing*, vol. 88, no. 3, pp. 165–170, 2022, doi: 10.14358/PERS.21-00032R2.

[8] 3D geoinformation research group, TU Delft, "3DBAG." [Online]. Available: https://3dbag.nl/

[9] OpenStreetMap contributors, "OpenStreetMap," ODbL 1.0. [Online]. Available: https://www.openstreetmap.org/copyright

[10] OpenStreetMap Wiki, "Overpass API." [Online]. Available: https://wiki.openstreetmap.org/wiki/Overpass_API

[11] D. Zanaga *et al.*, "ESA WorldCover 10 m 2021 v200," Zenodo, 2022, doi: 10.5281/zenodo.7254221.

[12] adsb.lol, "Open ADS-B data (ODbL)." [Online]. Available: https://www.adsb.lol/

[13] Government of the Netherlands, "Where can I fly a drone?" (UAS geographical zones file, version of 17 Dec. 2025). [Online]. Available: https://www.government.nl/faq/aviation/where-can-i-fly-a-drone

[14] IOGP, "EPSG:28992 – Amersfoort / RD New," EPSG Geodetic Parameter Dataset. [Online]. Available: https://epsg.io/28992

[15] pyproj contributors, "pyproj: Python interface to PROJ." [Online]. Available: https://pyproj4.github.io/pyproj/stable/

[16] United Kingdom, "The Air Navigation (Amendment) Order 2019," S.I. 2019/261, art. 94B. [Online]. Available: https://www.legislation.gov.uk/uksi/2019/261/data.html

[17] S. Macenski, T. Foote, B. Gerkey, C. Lalancette, and W. Woodall, "Robot Operating System 2: Design, architecture, and uses in the wild," *Science Robotics*, vol. 7, no. 66, Art. no. eabm6074, 2022, doi: 10.1126/scirobotics.abm6074.

[18] C. Crick, G. Jay, S. Osentoski, B. Pitzer, and O. C. Jenkins, "Rosbridge: ROS for non-ROS users," in *Robotics Research* (Springer Proceedings in Advanced Robotics, vol. 100). Cham, Switzerland: Springer, 2017, pp. 493–504, doi: 10.1007/978-3-319-29363-9_28.

[19] RobotWebTools, "rosbridge_suite." [Online]. Available: https://github.com/RobotWebTools/rosbridge_suite

[20] L. Meier, D. Honegger, and M. Pollefeys, "PX4: A node-based multithreaded open source robotics framework for deeply embedded platforms," in *Proc. IEEE Int. Conf. Robotics and Automation (ICRA)*, Seattle, WA, USA, 2015, pp. 6235–6240, doi: 10.1109/ICRA.2015.7140074.

[21] S. Kennedy, "astral: Python calculations for the position of the sun and moon." [Online]. Available: https://github.com/sffjunkie/astral

[22] Microsoft, "Playwright." [Online]. Available: https://playwright.dev/

[23] Google, "SwiftShader." [Online]. Available: https://github.com/google/swiftshader

[24] N. Metropolis and S. Ulam, "The Monte Carlo method," *Journal of the American Statistical Association*, vol. 44, no. 247, pp. 335–341, 1949, doi: 10.1080/01621459.1949.10483310.

[25] D. Pascarella, G. Gigante, A. Vozella *et al.*, "A methodological framework for the risk assessment of drone intrusions in airports," *Aerospace*, vol. 9, no. 12, Art. no. 747, 2022, doi: 10.3390/aerospace9120747.

[26] PDOK, "Basisregistratie Grootschalige Topografie (BGT)." [Online]. Available: https://www.pdok.nl/

[27] H. Haverkort, L. Toma, and Y. Zhuang, "Computing visibility on terrains in external memory," *ACM Journal of Experimental Algorithmics*, vol. 13, 2009, doi: 10.1145/1412228.1412233.

[28] G. C. Birch and B. L. Woo, "Counter unmanned aerial systems testing: Evaluation of VIS, SWIR, MWIR, and LWIR passive imagers," Sandia National Laboratories, Albuquerque, NM, USA, Rep. SAND2017-0921, 2017. [Online]. Available: https://www.osti.gov/servlets/purl/1342469

[29] T. S. Rappaport, *Wireless Communications: Principles and Practice*, 2nd ed. Upper Saddle River, NJ, USA: Prentice Hall, 2002.

[30] Z. Zhang, "A flexible new technique for camera calibration," *IEEE Transactions on Pattern Analysis and Machine Intelligence*, vol. 22, no. 11, pp. 1330–1334, 2000, doi: 10.1109/34.888718.

[31] R. E. Kalman, "A new approach to linear filtering and prediction problems," *Journal of Basic Engineering*, vol. 82, no. 1, pp. 35–45, 1960, doi: 10.1115/1.3662552.

[32] P. E. Hart, N. J. Nilsson, and B. Raphael, "A formal basis for the heuristic determination of minimum cost paths," *IEEE Transactions on Systems Science and Cybernetics*, vol. 4, no. 2, pp. 100–107, 1968, doi: 10.1109/TSSC.1968.300136.

[33] S. Koenig and M. Likhachev, "Fast replanning for navigation in unknown terrain," *IEEE Transactions on Robotics*, vol. 21, no. 3, pp. 354–363, 2005, doi: 10.1109/TRO.2004.838026.

[34] P. Lewis *et al.*, "Retrieval-augmented generation for knowledge-intensive NLP tasks," in *Advances in Neural Information Processing Systems (NeurIPS)*, vol. 33, 2020, pp. 9459–9474. [Online]. Available: https://arxiv.org/abs/2005.11401

[35] Open Robotics, "rosbag2." [Online]. Available: https://github.com/ros2/rosbag2

[36] PX4 Development Team, "Simulation," PX4 User Guide. [Online]. Available: https://docs.px4.io/main/en/simulation/

[37] ESC 491 Project Team (Y. Duyan, A. Doğan, M. Gökalp, A. M. İş, and Y. Akkaya), "UAV Threat Map and Decision Support System: Second Progress Report," ESC 491 Senior Design Project, Dec. 2026, Table 3.2. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/reports/02-second-progress-report/ESC491-Second-Progress-Report.md

[38] M. Everingham, L. Van Gool, C. K. I. Williams, J. Winn, and A. Zisserman, "The PASCAL Visual Object Classes (VOC) challenge," *International Journal of Computer Vision*, vol. 88, no. 2, pp. 303–338, 2010, doi: 10.1007/s11263-009-0275-4.

[39] K. Bernardin and R. Stiefelhagen, "Evaluating multiple object tracking performance: The CLEAR MOT metrics," *EURASIP Journal on Image and Video Processing*, vol. 2008, Art. no. 246309, 2008, doi: 10.1155/2008/246309.

[40] C. D. Manning, P. Raghavan, and H. Schütze, *Introduction to Information Retrieval*. Cambridge, U.K.: Cambridge University Press, 2008.

[41] F. H. Schreutelkamp and G. L. Strang van Hees, "Benaderingsformules voor de transformatie tussen RD- en WGS84-kaartcoördinaten," *NGT Geodesia*, Feb. 2001. [Online]. Available: https://dehollandsecirkel.courant.nu/issue/GEO/2001-02-01/edition/0/page/11

[42] rasterio contributors, "rasterio: Geospatial raster I/O for Python programmers." [Online]. Available: https://rasterio.readthedocs.io/

[43] M. Garland and P. S. Heckbert, "Fast polygonal approximation of terrains and height fields," Carnegie Mellon University, Pittsburgh, PA, USA, Tech. Rep. CMU-CS-95-181, 1995.

[44] V. Agafonkin (Mapbox), "Delatin," and K. Barron, "pydelatin." [Online]. Available: https://github.com/mapbox/delatin; https://github.com/kylebarron/pydelatin

[45] Khronos Group, "glTF 2.0 Specification." [Online]. Available: https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html

[46] International Civil Aviation Organization, *Annex 14 to the Convention on International Civil Aviation – Aerodromes, Volume I: Aerodrome Design and Operations*. Montréal, QC, Canada: ICAO. [Online]. Available: https://store.icao.int/

[47] Vite contributors, "Vite – Next generation frontend tooling." [Online]. Available: https://vite.dev/
