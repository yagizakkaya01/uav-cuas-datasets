# 4 Evaluation Methods

## 4.1 Evaluation Strategy

The UAV Threat Map and Decision Support System will be evaluated using a combination of four complementary methods: a physical test bed, computer simulation, analytical models, and emulator-based testing. This combined approach is selected because the system includes both hardware and software components that cannot be fully evaluated using a single method.

The evaluation process will be conducted in three stages:

- **Module-level testing:** Each system module will be evaluated independently to verify its functionality and performance.
- **Desk integration testing:** The modules will be integrated and evaluated using recorded sensor data and computer-generated test scenarios.
- **Live system testing:** The integrated system will be evaluated in the physical campus test area using an IP camera, an ESP32-based Wi-Fi receiver, and a mock drone.

Real geospatial datasets from the Eindhoven pilot region will be used for computer simulation, while physical sensor measurements will be collected in the campus test area. Simulated scenarios and physical measurements will be reported separately to ensure transparency and avoid misinterpretation of the results.

System performance will be assessed using the evaluation metrics and acceptance criteria established in Table 5.2 of the First Progress Report [1]. These criteria will be extended by specifying the evaluation method, required data, and acceptance threshold for each module. Any remaining numerical thresholds will be finalised in consultation with the team members and project supervisors before formal testing.

### 4.1.1 Scope of ESC 491 and ESC 492

The project is carried out over two courses. ESC 491 covers research, data collection, system design, preliminary technical work and the planning of the evaluation. The final implementation, coding, integration and performance testing of the system will be carried out in ESC 492. This chapter therefore answers the question **how the system will be evaluated in ESC 492**. Results reported in this chapter are limited to the preliminary technical validation carried out in ESC 491, and every activity that has not yet been carried out is labelled as planned for ESC 492.

| Course | Evaluation-related work |
|---|---|
| ESC 491 (completed) | Research of evaluation methods and tools; specification of the analytical models [2]; download and verification of the Eindhoven geospatial datasets; a 3D geospatial proof of concept with preliminary technical validation (Section 4.3); preliminary communication and environment tests of ROS 2, Rosbridge, Gazebo and PX4 (Section 4.3.3); definition of metrics and acceptance criteria (Section 4.6) |
| ESC 492 (planned) | Adaptation of the geospatial model to Gazebo; implementation and coding of the system modules; calibration of the model parameters; module-level, desk integration and live system tests; simulation and emulation tests; performance evaluation against the acceptance criteria |

**Table 4.1.1.** Scope of the evaluation work in ESC 491 and ESC 492.

Table 4.1.1 divides the evaluation-related work of the project between the two courses. The first row lists the work completed in ESC 491: the research of evaluation methods and tools, the specification of the analytical models, the download and verification of the Eindhoven geospatial datasets, the 3D geospatial proof of concept with its preliminary technical validation, the preliminary tests of ROS 2, Rosbridge, Gazebo and PX4, and the definition of metrics and acceptance criteria. The second row lists the work planned for ESC 492, which ranges from the implementation and coding of the system modules and the calibration of the model parameters to the module-level, desk integration and live system tests and the final performance evaluation against the acceptance criteria. The table therefore shows that ESC 491 has been devoted to preparation and preliminary technical validation, whereas the formal testing of the complete system has not yet started. This division is applied throughout the chapter: each section distinguishes the work that has been completed from the work that is planned, and results are reported only for the activities listed in the first row.

The distinction between the two courses is that ESC 491 establishes the research and technical foundation, whereas ESC 492 applies that foundation through implementation and formal evaluation. The Three.js prototype belongs to the former phase; the Gazebo-based environment belongs to the latter.

| Method | Section | Main purpose |
|---|---|---|
| Physical test bed | 4.2 | Hardware and integrated-system performance with a mock drone on campus |
| Computer simulation | 4.3 | Evaluation of the decision layers in a real-data model of the Eindhoven pilot region |
| Analytical models | 4.4 | Verification and sensitivity analysis of the mathematical sub-models |
| Emulator-based evaluation | 4.5 | Repeatable desk tests of the real software with recorded or generated inputs |

**Table 4.1.2.** Evaluation methods and where they are described.

Table 4.1.2 gives an overview of the four evaluation methods used in this project and serves as a guide to the remainder of the chapter. For each method, the table states the section in which it is described and its main purpose. The physical test bed (Section 4.2) evaluates the hardware and the integrated system with a mock drone on campus, while computer simulation (Section 4.3) evaluates the decision layers of the system in a model of the Eindhoven pilot region built from real data. The analytical models (Section 4.4) are verified and subjected to sensitivity analysis without hardware, and emulator-based evaluation (Section 4.5) allows the real software to be tested repeatably at the desk with recorded or generated inputs. Each method covers aspects of the system that the others cannot evaluate on their own, which is why the four methods are used together. The metrics and acceptance criteria that connect these methods to the individual modules of the system are given in Table 4.6.1.

The four methods are complementary rather than interchangeable. Physical testing provides measured hardware behaviour, simulation provides a controlled digital environment, analytical evaluation checks model assumptions, and emulation supports repeatable software tests.

## 4.2 Physical Test Bed

A physical test bed will be established in an approximately 15 m × 17 m campus demonstration area to evaluate the performance of the hardware components and the integrated system under controlled conditions.

The test bed will consist of a fixed Hikvision PoE IP camera mounted on a tripod, an ESP32-based 2.4 GHz Wi-Fi receiver, a mock drone equipped with an ESP32 transmitter, and a laptop for data processing and system operation.

### 4.2.1 Test Bed Configuration

| Component | Specification / Purpose |
|---|---|
| IP camera | Hikvision DS-2CD1643G2-LIZSU |
| Video stream | 2560 × 1440 resolution at 20 FPS |
| Camera mounting | Fixed tripod |
| Wi-Fi receiver | ESP32, 2.4 GHz |
| Wi-Fi transmitter | ESP32 mounted on the mock drone |
| Processing unit | Laptop |
| Test area | Approximately 15 m × 17 m |

**Table 4.2.1.** Test bed configuration.

Table 4.2.1 lists the components of the physical test bed together with their specification or purpose. The sensing hardware consists of a Hikvision DS-2CD1643G2-LIZSU IP camera, which provides a 2560 × 1440 video stream at 20 FPS from a fixed tripod, and an ESP32-based 2.4 GHz Wi-Fi receiver. The target is a mock drone carrying an ESP32 transmitter, so that both the visual and the wireless detection paths can be exercised with the same object. A laptop serves as the processing unit and runs the system software. The test area of approximately 15 m × 17 m defines the spatial scale of all physical measurements, which will therefore be reported at campus scale and not as measurements at Eindhoven. This configuration determines the conditions under which the tests described in Section 4.2.2 will be carried out in ESC 492, and the camera frame rate is directly relevant to the processing-rate criterion of at least 10 FPS given in Section 4.2.4.

### 4.2.2 Evaluation Procedure

The physical evaluation will include the following tests:

- **Visual detection:** Evaluate detection accuracy, processing frame rate, and detection range.
- **Tracking accuracy:** Compare estimated positions with known reference positions and measure tracking errors and track continuity.
- **Wireless confirmation:** Evaluate correct and false confirmations in the presence of other Wi-Fi devices.
- **Background interference:** Assess whether unrelated Wi-Fi signals cause incorrect confirmations or system alerts.
- **System integration:** Measure end-to-end processing latency and verify communication between the system modules.
- **False alarm testing:** Evaluate system behaviour when no target drone is present.

### 4.2.3 Ground Truth and Data Collection

Reference positions and measured distances within the campus test area are proposed as ground truth for evaluating localisation and tracking accuracy. The final reference measurement procedure will be agreed upon before formal testing.

Camera recordings, Wi-Fi observations, detection outputs, estimated positions, timestamps, and system alerts will be collected for subsequent performance analysis.

Physical measurements will be reported at the original campus scale. Any transformation of campus observations into the Eindhoven geospatial model will be identified separately and will not be presented as a physical measurement collected at Eindhoven.

### 4.2.4 Acceptance Criteria

Visual detection performance will be evaluated against the previously established acceptance criteria of mAP@0.5 ≥ 0.70 and a processing rate of at least 10 FPS.

Tracking error, wireless confirmation performance, and false alarm rates will be measured and compared against numerical acceptance thresholds to be agreed upon by the project team and supervisors.

## 4.3 Computer Simulation

Computer simulation evaluates the decision layers of the system (threat assessment, risk field, routing and decision support) inside a digital model of the Eindhoven pilot region, Eindhoven Airport / Air Base (ICAO: EHEH), because the system cannot be tested at a real airfield. In ESC 491, a 3D geospatial model of the region was built from real open datasets and implemented with the web-based 3D library Three.js [3] as a **proof of concept**, and its geometric accuracy and software behaviour were checked as a **preliminary technical validation**. The model is not the final system: it does not yet receive data from the system, and it is a visualisation of real geodata, not a physics-based simulation. During ESC 492, the existing geospatial model will be adapted to Gazebo to enable physics-based simulation. The Gazebo-based environment will replace Three.js as the primary simulation platform, and the resulting Gazebo-based 3D map, including screenshots of the implemented environment, will be presented in the Final Report together with the evaluation results (Section 4.3.4). The model was developed in seven versions (V1–V7); V7 (9 December 2026) is described here, and its source code, build scripts and test reports are in the project repository [4].

### 4.3.1 Geospatial Data and Environment

#### Extent of the pilot region and model size

The area of interest (AOI) is defined in the project configuration as 152,761–157,279 m east and 383,434–386,772 m north in the Dutch national grid RD New, approximately 4.5 km × 3.3 km (15.08 km²) around the EHEH runway. Because buildings at the edge of the AOI extend beyond it, the terrain was extended to 152,721–157,591 m east and 383,362–386,892 m north, i.e. 4,870 m × 3,530 m (17.19 km²). The terrain in this window ranges from 14.40 m to 38.20 m NAP (Normaal Amsterdams Peil, the Dutch height datum). Table 4.3.1 gives the size of the model components.

| Component | Vertices | Triangles | Resolution / note |
|---|---|---|---|
| Terrain, V4 (AOI only) | 150,183 | 298,800 | 10 m grid |
| Terrain, V5–V6 (extended window) | 171,911 | 342,144 | 10 m grid |
| Terrain, V7 (extended window) | 294,928 | 588,906 | 1 m cells, maximum vertical error 0.25 m |
| Buildings, V4–V7 (unchanged) | 50,754 | 87,736 | 3,443 LoD1.2-style building prisms |
| Surface layers, V7 | – | – | Four raster layers, 3,896 × 2,824 px at 1.25 m/px |

**Table 4.3.1.** Size of the 3D model components (from the model files and the V7 terrain report).

Table 4.3.1 summarises the size of each component of the 3D model in terms of vertices, triangles and resolution. The terrain rows show how the terrain developed over the model versions: V4 covered only the AOI on a 10 m grid, V5–V6 extended the terrain to the larger window at the same resolution, and V7 replaced the regular grid by a mesh derived from 1 m cells with a maximum vertical error of 0.25 m, which increased the number of triangles to 588,906. The building model, consisting of 3,443 LoD1.2-style prisms, was not changed between V4 and V7. The surface layers added in V7 are raster images and therefore have no vertices or triangles; they consist of four layers of 3,896 × 2,824 pixels at 1.25 m per pixel. The table thus documents the scale and level of detail of the model on which the preliminary technical validation of ESC 491 was performed.

The comparison shows that V5–V6 extended the geographical coverage of V4, while V7 increased terrain detail within the extended window. The building geometry remained unchanged. The higher terrain triangle count reflects the finer representation and should not be interpreted as a measured improvement in rendering performance.

#### Real datasets, sources, resolutions and purposes

Only real, openly licensed datasets were used. They were downloaded with reproducible Python scripts in the project repository on 8 November 2026. Table 4.3.2 summarises the datasets, including those that were downloaded for the decision engine but are not part of the 3D model.

| Dataset | Provider and licence | Resolution / content | CRS (as delivered) | Purpose | In the 3D model |
|---|---|---|---|---|---|
| AHN digital terrain model (DTM) [5] | Rijkswaterstaat via PDOK, CC0 | 0.5 m raster; AOI 9,036 × 6,676 px; extended window 9,740 × 7,060 px; heights in m NAP | EPSG:28992 | Terrain mesh | Yes |
| AHN digital surface model (DSM) [5] | Rijkswaterstaat via PDOK, CC0 | 0.5 m raster including trees and buildings | EPSG:28992 | Line-of-sight obstruction (ESC 492) | No |
| 3DBAG [6], [7] | TU Delft 3D geoinformation group, CC BY 4.0 | 3,472 building footprints (LoD0) with LiDAR-derived roof and ground heights; 3,464 with heights | EPSG:28992 | Building prisms | Yes (3,443 buildings ≥ 2 m) |
| OpenStreetMap via Overpass [8], [9] | OpenStreetMap contributors, ODbL 1.0 | 8,297 vector features (5,120 polygons, 2,011 lines, 1,166 points) | EPSG:4326 | Land use, water, roads, runway, taxiways, aprons | Yes |
| ESA WorldCover 2021 [10] | ESA, CC BY 4.0 | 10 m land-cover classes | EPSG:4326 | Tree-cover check (32.1 % of the AOI) | No |
| ADS-B archive (adsb.lol) [11]; KNMI hourly weather | adsb.lol (ODbL); KNMI | Aircraft traces; station observations | – | Incident scenario context (Sections 4.3.4, 4.5) | No |

**Table 4.3.2.** Summary of the datasets.

Table 4.3.2 lists all datasets used for the geospatial model and the decision engine, together with their provider and licence, resolution or content, coordinate reference system, purpose, and whether they appear in the 3D model. The AHN DTM, 3DBAG and OpenStreetMap form the basis of the model: the DTM supplies the terrain mesh, 3DBAG the building prisms (the 3,443 buildings of at least 2 m in height), and OpenStreetMap the land use, water, roads, runway, taxiways and aprons. The AHN DSM, ESA WorldCover 2021, the adsb.lol ADS-B archive and the KNMI weather observations are not part of the 3D model. They are retained for the decision engine and for the evaluation in ESC 492, for example for line-of-sight obstruction, a tree-cover check and the reconstruction of the incident scenario. All datasets are real and openly licensed and were downloaded with reproducible scripts, so the model can be rebuilt and checked independently. Because the datasets are delivered in different coordinate reference systems (EPSG:28992 and EPSG:4326), a common reference frame is required, which is described in the following subsection.

#### Coordinate reference system

Raster and building data are delivered in RD New (Amersfoort / RD New, EPSG:28992) [12] with heights in NAP; this was confirmed from the GeoTIFF headers of both DTM files (EPSG:28992, 0.5 m pixels, nodata −9999) and from the 3DBAG file. OpenStreetMap data is delivered in WGS84 (EPSG:4326) and was transformed to RD New with pyproj [13]. All geometry is then shifted to a local metric frame with its origin at the AOI centre (RD 155,020 m, 385,103 m) and heights relative to z₀ = 14.0 m NAP, because absolute RD coordinates lose precision in single-precision graphics arithmetic. For the cursor read-out, the 3D view converts local coordinates back to RD New and to WGS84 with the approximation of Schreutelkamp and Strang van Hees [14].

#### Real geographic data and synthetic test data

The model contains no synthetic geographic data; terrain, buildings and surface layers come only from AHN, 3DBAG and OpenStreetMap. Gaps are documented instead of being filled with assumed content: 10.13 % of the 1 m terrain cells have no AHN value (mainly under buildings and water) and are interpolated, with a mask recording each interpolated cell; OpenStreetMap has no width tag for any taxiway in the AOI, so taxiways are drawn with a labelled symbolic width; and the study-area outline is a configuration boundary, not a geographic feature. Synthetic inputs will be used in ESC 492 only as deliberate test inputs, such as the Monte Carlo drone tracks of Section 4.3.4, and their results will be reported as simulation results.

### 4.3.2 Data Processing and 3D Environment Development

The processing pipeline is shown in Figure 4.3.1.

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
        C4["Gazebo world (SDF, planned for ESC 492)"]
    end
    subgraph S4["4. Proof of concept and verification"]
        D1["Three.js 3D view"]
        D2["Accuracy check<br/>vs AHN and 3DBAG"]
        D3["Headless browser tests"]
    end
    A1 --> B1 --> B2 --> C1
    A2 --> B3 --> C2
    A3 --> B4 --> C3
    C1 & C2 & C3 --> D1
    C1 --> D2
    D1 --> D3
    A1 & A2 & A3 -. "world builder (10 m terrain)" .-> C4
```

**Figure 4.3.1.** Data processing pipeline from the open datasets to the 3D geospatial model. The dotted path represents the existing world-builder approach that will be developed further for the planned Gazebo environment in ESC 492.

#### Downloading and preparing the datasets

The download scripts query each provider for the AOI and log every request with its result. The AHN DTM and DSM are too large for a single request at 0.5 m, so they were downloaded as 1 km tiles (40 tiles for the AOI) and mosaicked. The AOI DTM has 88.5 % valid pixels; the gaps lie mainly under buildings, as expected for a terrain model. A second DTM was obtained for the extended window; inside the AOI it is identical to the first file. The 3DBAG interface returned 3,472 buildings with their LoD0 footprints and height attributes (ground level, 50th- and 70th-percentile and maximum roof height, roof type).

#### Raster and vector processing and coordinate transformations

Raster data (AHN) remain in RD New and are only resampled. 3DBAG footprints are already in RD New and are shifted to the local frame. OpenStreetMap features are transformed from WGS84 to RD New and then rasterised. All outputs use the same origin and z₀, which were fixed in a configuration file when the first models were built and are reused by every later step, so that all layers align.

#### Terrain mesh generation

Two methods were used. In V4–V6, the 0.5 m DTM was averaged to 10 m cells, gaps were filled by inverse-distance interpolation [15], and one vertex was placed at each cell; in the extension area, 4.68 % of the cells were interpolated. In V7, the DTM is averaged to 1 m cells using only valid pixels, cells without AHN data are interpolated and recorded in a fill mask, and the grid is triangulated by greedy Delaunay refinement (Delatin) [16], [17] until no cell deviates by more than 0.25 m from the mesh. Flat areas such as the airfield therefore receive large triangles, while ditches and embankments receive small ones. A 0.15 m bound was also tested (990,936 triangles, RMSE 0.047 m) but not adopted, because it nearly doubles the triangle count for a small visual gain.

#### Raster, OBJ, GLB and STL conversions

The raster DTM is converted into a triangle mesh. The V4–V6 terrain and the building mesh are stored as Wavefront OBJ; the V7 terrain is stored as binary glTF 2.0 (GLB) [18], which loads faster in a browser than text-based OBJ. Vector surface data are converted into raster PNG textures. No STL conversion is part of the pipeline, because neither the browser model nor the Gazebo world requires STL.

#### 3D building models

Each 3DBAG footprint is extruded from its ground height to its 70th-percentile roof height, which corresponds to the flat-roof LoD1.2 representation of 3DBAG [6]. Buildings without height or lower than 2 m are omitted, leaving 3,443 of the 3,472 footprints, which are merged into a single mesh. V7 loads this mesh unchanged and only colours roof and wall faces separately. Real roof shapes are not represented, although 1,706 buildings have the 3DBAG roof type "slanted", because this would require 3DBAG LoD2.2 geometry.

#### Merging of geographic layers

All layers share the local frame and are combined in one Three.js scene. The four surface-layer images are composited into one texture and draped on the terrain, and each layer can be shown, hidden or made transparent independently.

#### Visualisation of runway, taxiways, aprons, roads, water and land cover

OpenStreetMap features were rasterised at 1.25 m per pixel into four layers (Table 4.3.3). Urban land-use polygons (industrial, residential, military) were not used, because they would cover the whole base, and OpenStreetMap buildings were not used, because 3DBAG provides the building geometry. Areas without mapped land use are shown in a neutral colour labelled "No OSM land use mapped".

| Layer | OSM source | Features | Share of model area | Width rule for line features |
|---|---|---|---|---|
| Land use and vegetation | grass, forest, wood, farmland, meadow, scrub, wetland, sand and similar | 1,000 | 54.62 % | Polygons |
| Water | natural = water | 81 | 1.72 % | Polygons |
| Roads and paths | highway lines (7 proposed roads excluded) | 1,866 | 6.26 % | Width tag (122), lanes × 3.5 m (405), otherwise symbolic class width (1,339) |
| Runway, taxiways, aprons | runway (3), taxiway (113), apron (4) | 120 | 3.43 % | Runway: OSM width tag (45 m); taxiway: symbolic 23 m; apron: polygons |

**Table 4.3.3.** Surface layers derived from OpenStreetMap.

Table 4.3.3 describes the four surface layers rasterised from OpenStreetMap at 1.25 m per pixel. For each layer, it gives the OpenStreetMap source, the number of features, the share of the model area and the rule used to give line features a width. Land use and vegetation form the largest layer, covering 54.62 % of the model area, whereas water, roads and paths, and the runway, taxiways and aprons cover 1.72 %, 6.26 % and 3.43 % respectively. The width rules show how missing width information in OpenStreetMap was handled: road widths are taken from the width tag where available, otherwise from the number of lanes multiplied by 3.5 m, and otherwise from a symbolic width per road class. The runway uses its OpenStreetMap width tag of 45 m, while the taxiways are given a symbolic width of 23 m. These layers make the airfield and its surroundings recognisable in the model, but the symbolic widths are a visual approximation and not measured dimensions, as explained below.

The symbolic taxiway width of 23 m equals the ICAO Annex 14 taxiway width for code letter E aircraft [19]. It makes the taxiways visible at a realistic scale but is not the measured paved width at EHEH.

#### Differences between the earlier and current 3D proof of concept

V1–V3 were local prototypes (scene, camera, lighting and materials). V4 (6 December 2026) was the first committed version and covered only the AOI; V5 added the extended terrain window; V6 (7 December 2026) added a static status panel. Table 4.3.4 compares V6 with the current proof of concept, V7, and Figures 4.3.2 and 4.3.3 show both versions.

| Aspect | V6 | V7 |
|---|---|---|
| Terrain method | AHN DTM averaged to a 10 m grid | AHN DTM, 1 m cells, error-bounded mesh (≤ 0.25 m) |
| Terrain vertices / triangles | 171,911 / 342,144 | 294,928 / 588,906 |
| Terrain RMSE against AHN (Table 4.3.11) | 0.347 m | 0.076 m |
| Buildings | 3,443 LoD1.2-style prisms, one colour | Same geometry, roof and wall colours |
| Surface layers | None | Land use, water, roads, runway, taxiways, aprons |
| Lighting | Fixed lights | Sun position from date and local time, shadow map |
| User interface | Orbit camera, information box | Layer panel, camera presets, north arrow, RD/WGS84 cursor read-out |
| System status display | Static labels | Runtime values, offline test results and live connection shown separately |
| Rendering | Every animation frame | Only after a change; cached shadow map |
| Terrain file format | OBJ | GLB |

**Table 4.3.4.** Comparison of the V6 and V7 3D models.

Table 4.3.4 demonstrates the improvements achieved during the transition from V6 to V7. The initial 10 m terrain grid was replaced by an error-bounded mesh generated from 1 m terrain cells. V7 also introduced geographic surface layers, separate roof and wall colours, dynamic lighting, enhanced camera controls and a more informative system dashboard. The building geometry remained unchanged. Rendering was redesigned to update the scene only when necessary, although GPU performance has not yet been measured. The reduction in terrain RMSE from 0.347 m to 0.076 m corresponds to approximately 78.1% relative to V6. These results demonstrate improved agreement with the source terrain data, not the performance of a completed physics-based simulator. Figures 4.3.2 and 4.3.3 document this preliminary development; the Gazebo-based 3D map will be presented in the Final Report.

![Initial Eindhoven 3D Environment V6](./eindhoven_3d_initial.png)

**Figure 4.3.2.** Initial version (V6) of the Eindhoven 3D environment developed using AHN terrain data and 3DBAG building geometry.

![Enhanced Eindhoven 3D Environment V7](./eindhoven_3d_v7.png)

**Figure 4.3.3.** Enhanced version (V7) of the Eindhoven 3D environment developed using AHN, 3DBAG and OpenStreetMap datasets. The model represents a preliminary proof of concept developed during ESC 491 for the planned evaluation activities in ESC 492.

#### Technical problems and solutions

| Problem | Solution |
|---|---|
| AHN tiles written as an all-zero mosaic because of an implicit nodata value | Explicit nodata value (−9999) |
| Absolute RD coordinates too large for single-precision rendering | Local frame with origin at the AOI centre and z₀ = 14.0 m NAP |
| Buildings at the AOI edge outside the terrain | Extended DTM window and terrain |
| 10 m terrain too coarse (maximum error 7.5 m) and offset by up to about 8 m | Error-bounded V7 mesh with vertices at cell centres |
| DTM gaps under buildings and water | Interpolation with a saved fill mask |
| No taxiway widths in OpenStreetMap | Labelled symbolic width; official BGT data proposed for ESC 492 |
| A missing model file was parsed as an empty model without an error | File availability checked before loading; explicit error message |
| Static status labels looked like live values | Indicators grouped by evidence; nothing shown as connected without a real connection |
| Slow cursor picking on a 676,642-triangle scene | Grid-accelerated picking (25 m cells) |
| Geodata services blocked in the cloud development environment | Data downloaded on a team laptop with reproducible scripts |

**Table 4.3.5.** Technical problems encountered and solutions applied.

Table 4.3.5 lists the main technical problems encountered during the development of the geospatial model, each paired with the solution applied. Several problems concerned data processing: an implicit nodata value caused the AHN tiles to be written as an all-zero mosaic, gaps in the DTM under buildings and water required interpolation with a saved fill mask, and OpenStreetMap contains no taxiway widths. Others concerned geometry and rendering: absolute RD coordinates were too large for single-precision rendering and were replaced by a local frame, buildings at the edge of the AOI lay outside the terrain until the DTM window was extended, and the 10 m terrain was too coarse, which led to the error-bounded V7 mesh. The remaining problems related to software behaviour and the development environment, such as a missing model file being parsed silently as an empty model, static status labels that looked like live values, slow cursor picking and blocked geodata services. The table is included because several of these solutions directly affect the accuracy and reliability of the model, for example the terrain errors reported in Table 4.3.11. It also explains design decisions in the dashboard and the data pipeline, and it identifies one open issue, the taxiway widths, for which official BGT data is proposed for ESC 492.

### 4.3.3 Simulation Platform and System Integration

#### Work carried out with Gazebo

Gazebo Harmonic [20] was investigated first, because it is a physics-based robot simulator that integrates with PX4 and ROS 2. A world-builder script was written that converts the AHN DTM (10 m grid), the 3DBAG buildings and the OpenStreetMap runway and taxiways into OBJ meshes and an SDF world, and writes the geographic position of the local origin into the world so that a simulated GPS would see the real location. The OBJ files used by the first Three.js versions were produced with this script. The script was tested only on test files of the same format; opening the full Eindhoven world in Gazebo with the real files is planned for ESC 492. Separately, a physics test was carried out in an empty world (Table 4.3.7).

#### Work carried out with Three.js

The Three.js application, served with Vite [21], loads the model files of Section 4.3.2 and provides a layer panel with visibility and opacity control, four camera presets (overview, top, low oblique, face north), a north arrow, a cursor read-out in RD New, WGS84 and model height, and a sun panel. The sun position is computed from the date and local time (Europe/Amsterdam) and drives a directional light with a 4,096 × 4,096 shadow map; sky colour and haze are visual choices, not a physical sky model. To keep the static scene responsive, V7 renders only after a change, recomputes the shadow map only when the sun or a layer changes, and uses grid-accelerated cursor picking. Three.js renders geometry and light only; it does not compute flight dynamics, gravity, collisions, sensors or radio propagation.

#### Comparison of Gazebo and Three.js

| Criterion | Gazebo Harmonic | Three.js |
|---|---|---|
| Purpose | Physics-based robot and sensor simulation | Interactive 3D visualisation in a browser |
| Physics (gravity, collision, dynamics) | Yes | No |
| PX4 / ROS 2 integration | Supported through appropriate PX4 and ROS 2 interfaces | Through a WebSocket bridge (Rosbridge) |
| Deployment | Linux or WSL2 installation | Any modern browser |
| GIS functions (layers, coordinates, legends) | Limited | Implemented in the proof of concept |
| Role in this project | Primary physics-based simulation platform planned for ESC 492 | Preliminary 3D visualisation and proof of concept in ESC 491 |

**Table 4.3.6.** Comparison of the investigated platforms.

As shown in Table 4.3.6, Three.js and Gazebo serve different purposes within the project. Three.js provides a lightweight browser-based environment for geographic visualisation and interactive map features. Its lack of a built-in physics engine, however, limits its suitability for realistic flight simulation. Gazebo supports gravity, collision detection, physical dynamics and simulated sensors, with integration capabilities for PX4 and ROS 2. These capabilities motivate its selection as the primary simulation platform for the next semester. The existing Three.js prototype remains evidence of the preparatory work completed in ESC 491. The resulting Gazebo-based 3D map and screenshots will be presented in the Final Report.

#### Technical reasons for using Three.js and planned transition to Gazebo

Three.js was selected for the 3D view of the pilot region for four reasons: (1) the operator interface of the system is a map with layers and alerts, which a browser-based view can host directly; (2) the view runs without installing a robotics stack, which simplifies demonstrations and reviews; (3) GIS functions needed for evaluation, such as layer control and coordinate read-out, are straightforward to implement; and (4) the decision layers compute line of sight, threat and risk analytically on the geospatial grid (Section 4.4) and do not require rigid-body physics. However, Three.js does not include a built-in physics engine. During ESC 492, the existing geospatial assets will be adapted to Gazebo Harmonic [20], which will replace Three.js as the primary simulation platform. This transition concerns the terrain, building geometry and geographic representation rather than a direct transfer of the browser application. Physics-based simulation and the planned PX4 and ROS 2 integration will be evaluated in the next semester. The resulting Gazebo-based 3D map and its screenshots will be included in the Final Report.

#### Status of PX4, ROS 2 and Rosbridge

The preliminary environment tests are listed in Table 4.3.7. The Gazebo physics test and the PX4 checks are separate activities: the physics test ran Gazebo alone in an empty world, whereas PX4 was only checked for a correct installation and has not yet been run.

| Item | Carried out in ESC 491 | Result | Planned for ESC 492 |
|---|---|---|---|
| Gazebo physics | Gazebo Harmonic 8.15.0 (DART engine) in an empty world: start-up, gravity, ground collision | Passed; mean real-time factor 0.9995 at a 1 ms step (four samples) | Collision with the Eindhoven terrain |
| Gazebo Eindhoven world | World-builder script | Tested on format-identical test files only | World checked with the real files |
| PX4 installation | PX4-Autopilot v1.16.2 [22]: source, SITL binary, dependencies, `px4_msgs` version match | Installation verified | – |
| PX4 runtime | Not carried out | – | PX4 SITL flight; PX4–ROS 2 communication; PX4 with Gazebo |
| ROS 2 | ROS 2 Jazzy [23] publisher and subscriber on a test topic (Ubuntu 24.04 under WSL2) | Passed; mean rate 1.000 Hz, intervals 0.999–1.001 s | System topics (Section 4.5) |
| Rosbridge | Rosbridge 2.7.1 [24], [25] WebSocket to a browser test page | Messages received and displayed | Connection to the 3D view; display latency |

**Table 4.3.7.** Preliminary simulation and middleware tests (7 December 2026).

Table 4.3.7 summarises the preliminary tests of the simulation and middleware tools carried out on 7 December 2026. For each item, it states what was carried out in ESC 491, the result obtained and the work planned for ESC 492. The Gazebo physics test passed in an empty world with a mean real-time factor of 0.9995 at a 1 ms step, and ROS 2 delivered messages on a test topic at a mean rate of 1.000 Hz. Rosbridge transmitted messages to a browser test page, where they were received and displayed, and the PX4 installation was verified. The table also shows what has not yet been done: the Gazebo Eindhoven world has been tested only on format-identical test files, and PX4 has not been run, so neither PX4–ROS 2 communication nor PX4 with Gazebo has been validated. The table therefore establishes the starting point of the integration work in ESC 492 and prevents the individual tool tests from being read as evidence of an integrated simulation, as noted below.

These tests establish the status of individual tools rather than an integrated simulation. In particular, the empty-world Gazebo test and the PX4 installation check do not demonstrate that the Eindhoven environment and PX4 operate together. That integration remains planned for ESC 492.

#### System Dashboard and verification tests

The System Dashboard of V7 shows the integration status in three groups, so that test results are not mistaken for live status: runtime values measured by the page (rendering, number of models loaded), offline validation results from the reports of Table 4.3.7 with their test date, and the live connection, which shows "Not connected" because no WebSocket client has been implemented yet. PX4–ROS 2 communication is shown as "Not validated". The software was verified with automated tests in a headless browser (Playwright [26] with SwiftShader software rendering [27]) (Table 4.3.8).

| Test | Result |
|---|---|
| Model loading | Passed: loaded triangle counts equal the files (terrain 588,906; buildings 87,736) |
| Missing model file | Passed: explicit error shown; remaining model still displayed |
| Layer visibility and opacity | Passed |
| Map orientation and cursor read-out | Passed: north up; values inside the expected RD and WGS84 extents |
| Sun position and shadows | Passed: night view dark with shadows off; shadows north-east of buildings for a south-western sun |
| Panel layout at 1400 × 900 and 1920 × 1080 px | Passed: no overlap |
| Console errors | None |

**Table 4.3.8.** Software verification tests of the V7 proof of concept (9 December 2026).

Table 4.3.8 lists the automated software verification tests carried out on the V7 proof of concept on 9 December 2026, together with their results. The tests cover model loading, where the loaded triangle counts were confirmed to equal those in the files, and the handling of a missing model file, for which an explicit error is shown while the remaining model is still displayed. They also cover layer visibility and opacity, map orientation and cursor read-out, the sun position and shadows, and the panel layout at two screen resolutions. All tests passed and no console errors were recorded. Because the tests were run in a headless browser with software rendering, they verify correctness and not rendering performance on GPU hardware, which remains to be measured in ESC 492. The table shows that the model is loaded and displayed correctly, which is a precondition for using it as the display and scenario space in the evaluation of the system.

#### Completed and outstanding integrations

**Completed in ESC 491:** real-data 3D proof of concept (V7); ROS 2 publisher and subscriber; Rosbridge to a browser test page; PX4 installation check; Gazebo physics test in an empty world. **Planned for ESC 492:** adaptation of the existing geospatial assets to Gazebo; verification of the Gazebo environment; planned PX4 SITL and ROS 2 integration; and connection of the operator display to the system outputs (Section 3). The Gazebo-based 3D map will be documented in the Final Report.

### 4.3.4 Simulation-Based Evaluation Methodology

#### Use of the geographic environment in system evaluation

In ESC 492 the geospatial model, adapted to Gazebo for physics-based simulation, will serve three purposes: (1) as the input of the analytical models for line of sight, detection range and risk (Section 4.4), with the AHN DSM added for obstruction because 3DBAG contains no trees; (2) as the scenario space for simulated drone tracks, so that each simulated position has a known terrain height, land-cover class and distance to the runway; and (3) as the display on which the tracks, threat levels, risk grid and routes produced by the system are shown for evaluation.

#### Geospatial model validation methods

The model was validated against its reference data before being used for system evaluation: terrain error against the AHN DTM averaged to 1 m on all 15,449,725 cells with real AHN values (interpolated cells excluded); consistency of the terrain with the 3DBAG ground level of all 3,472 footprints; alignment of the OpenStreetMap layers with 3DBAG at zero shift and at 5 m shifts; the RD-to-WGS84 conversion against pyproj; the sun position against the astral package [28]; and mesh integrity (upward faces, no invalid values, error bound). The results are given in Section 4.3.5.

#### Planned simulation tests

| Test | Description | Outputs |
|---|---|---|
| Monte Carlo whole-chain test [29] | 1,000 synthetic drone tracks over the Eindhoven grid with random entry direction, speed (5–20 m/s) and altitude (30–120 m) [2] | Warning time before the protected asset; share of tracks rated "high" before the approach corridor; false alarms; latency |
| Scenario replay | Reconstruction of the evening of 22 November 2025, when drone sightings closed EHEH, using the ADS-B archive and KNMI weather | Recommended action compared with the real closure; time to recommendation |
| Line-of-sight check | Visibility from a candidate sensor position on the AHN DSM grid | Visible area (computed locally only) |
| Live display test | System topics shown in the 3D view through Rosbridge | Correct display; message rate; display latency |

**Table 4.3.9.** Simulation tests planned for ESC 492.

Table 4.3.9 describes the four simulation tests planned for ESC 492, giving a description and the expected outputs of each. The Monte Carlo whole-chain test will generate 1,000 synthetic drone tracks over the Eindhoven grid with random entry direction, speed and altitude, and will measure the warning time, the share of tracks rated "high" before the approach corridor, false alarms and latency. The scenario replay will reconstruct the evening of 22 November 2025, when drone sightings closed EHEH, and compare the action recommended by the system with the real closure. The line-of-sight check will compute the area visible from a candidate sensor position on the AHN DSM grid; these results will be computed locally only. The live display test will verify that system topics are shown correctly in the 3D view through Rosbridge and will measure the message rate and display latency. Together, these tests move the evaluation from the geometric validation of the model in ESC 491 to the evaluation of the decision layers of the system, and their outputs correspond to the system-level and integration metrics in Table 4.3.10.

#### Repeatability and comparison with reference data

Every dataset can be downloaded again with the same scripts and area, and every request is logged. The reference frame is fixed in a configuration file, build parameters are given on the command line, and verification results are stored as JSON files, so a rebuilt model can be compared value by value with the reported one. For the Monte Carlo tests, the random seed and parameter ranges will be stored with each run. Results will be compared with AHN and 3DBAG (geometry), the ADS-B archive and the public incident timeline (scenario replay), and the airport drone-risk framework of Pascarella et al. [30] (risk levels).

#### Status of the Monte Carlo simulation

The Monte Carlo test was designed in ESC 491 in the computational model [2]. Its implementation and execution are planned for ESC 492, after the tracking and threat-assessment modules are available.

#### Separation of physical tests and computer simulation

Physical results (Section 4.2) and simulation results will be reported in separate tables. When campus tracks are mapped onto the Eindhoven model, a similarity transform with a distance scale s = 100 and a time scale k = 10 is used [1]; such results will be labelled as scaled demonstrations and not as measurements at Eindhoven. Synthetic tracks will not be reported as observed drone activity. Sensor-placement and blind-spot results for the real air base will be computed locally and not published, because the project repository is public.

### 4.3.5 Simulation Evaluation Metrics and Limitations

#### Performance metrics

| Category | Metric | Status |
|---|---|---|
| Geospatial accuracy | Terrain error against AHN; consistency with 3DBAG; layer alignment; coordinate conversion | Measured in ESC 491 |
| Visualisation correctness | Loaded geometry equal to the files; orientation; sun position | Measured in ESC 491 |
| Interaction | Cursor-pick time; renders while idle | Measured in software rendering in ESC 491 |
| Rendering | Frame rate on GPU hardware | ESC 492 |
| System level | Warning time; share of tracks rated "high" in time; false alarm rate; latency | ESC 492 (Monte Carlo and scenario replay) |
| Integration | Message rate and display latency from ROS 2 through Rosbridge to the 3D view | Rate measured on a test topic in ESC 491; display latency in ESC 492 |

**Table 4.3.10.** Metrics for the computer simulation.

Table 4.3.10 groups the metrics of the computer simulation into six categories and shows, for each, whether it was measured in ESC 491 or will be measured in ESC 492. The geospatial accuracy and visualisation correctness metrics, such as the terrain error against AHN, the consistency with 3DBAG and the sun position, have already been measured; the terrain results are given in Table 4.3.11. The interaction metrics, such as the cursor-pick time, were measured in software rendering only, whereas the frame rate on GPU hardware remains to be measured in ESC 492. The system-level metrics, namely the warning time, the share of tracks rated "high" in time, the false alarm rate and the latency, will be obtained from the Monte Carlo and scenario replay tests of Table 4.3.9. In the integration category, the message rate has been measured on a test topic, while the display latency from ROS 2 through Rosbridge to the 3D view will be measured in ESC 492. The table therefore makes the boundary between the preliminary validation of the model and the evaluation of the system explicit.

#### Tests performed and measured results

| Measure | V6 (10 m grid) | V7 |
|---|---|---|
| Mean error | −0.001 m | 0.002 m |
| RMSE | 0.347 m | 0.076 m |
| 95th-percentile absolute error | 0.615 m | 0.155 m |
| Maximum absolute error | 7.496 m | 0.250 m |
| RMSE against 3DBAG ground level (3,472 footprints) | 0.441 m | 0.424 m |

**Table 4.3.11.** Terrain accuracy of V6 and V7 against the AHN DTM (1 m cells with real AHN values).

Table 4.3.11 compares the terrain accuracy of V6 and V7 against the AHN DTM, using all 1 m cells with real AHN values, and against the ground level of the 3,472 3DBAG footprints. For each version, the table reports the mean error, the root mean square error (RMSE), the 95th-percentile absolute error and the maximum absolute error. The RMSE decreases from 0.347 m in V6 to 0.076 m in V7, and the maximum absolute error decreases from 7.496 m to 0.250 m, which is consistent with the maximum vertical error of 0.25 m used to build the V7 mesh. The RMSE against the 3DBAG ground level changes only slightly, from 0.441 m to 0.424 m. These values provide the quantitative basis for the geospatial accuracy metric of Table 4.3.10 and are measured results of the preliminary technical validation carried out in ESC 491.

Compared with V6, V7 reduces the RMSE by approximately 78.1%, the 95th-percentile absolute error by 74.8%, and the maximum absolute error by 96.7%. The mean error remains close to zero in both versions. These comparisons indicate improved agreement with the AHN reference data; they do not establish independent real-world surveying accuracy or Gazebo simulation performance.

The RMSE against 3DBAG ground-level data decreased from 0.441 m to 0.424 m, a reduction of approximately 3.9%. Although smaller than the improvements against AHN, this reduction indicates that consistency between the buildings and terrain was maintained. The 3DBAG ground level is defined per building and is not an independent terrain measurement. Overall, these results provide a preliminary geometric baseline for the planned Gazebo environment, rather than evidence of its physics-based performance. Further results of the preliminary technical validation are:

- **Layer alignment:** OpenStreetMap layers cover 2.61 % of 3DBAG building pixels at zero shift and 3.35–3.70 % when shifted by 5 m in any direction; no building pixels fall on OpenStreetMap water.
- **Coordinate conversion:** at most 0.3 m difference from pyproj at the AOI corners and centre.
- **Sun position:** within 0.18° elevation and 0.01° azimuth of the astral package for four dates.
- **Cursor picking (software rendering, 1400 × 900 px):** median pick time reduced from 66.5 / 85.1 ms to 1.8 / 2.1 ms (two runs), with no mismatch against the standard Three.js ray caster in 600 random rays; renders per second while idle reduced from 1.7–2 to 0.

Frame rate on GPU hardware was not measured. Software rendering without a GPU gives frame times of about 450–700 ms, which are not representative and are not reported as a result; on a GPU computer the model was only checked visually.

#### Current limitations of the model

The model is a visualisation without flight dynamics, sensor or radio-propagation models. Buildings are flat-roofed LoD1.2-style prisms in one mesh without building identifiers; trees are not represented; taxiways and many roads have symbolic widths; 10.13 % of the terrain cells are interpolated; heights are read out relative to z₀ rather than as absolute NAP values; the completeness of OpenStreetMap has not been checked against an official source; no open restricted-zone dataset is available, so the 3 km runway buffer used by the decision engine is a modelling assumption and not part of the model; and the generated model files must be rebuilt locally with the scripts.

#### Work planned for ESC 492

The primary simulation task for ESC 492 is the adaptation of the existing geospatial assets to Gazebo and the verification of the resulting physics-based environment. The planned Monte Carlo and scenario-replay tests, analytical evaluation, system-topic integration and GPU rendering measurements remain part of the next-semester evaluation plan. Simulation and integration evaluations will follow the transition, with results reported separately from the preliminary Three.js tests. The Gazebo-based 3D map, screenshots and available evaluation results will be presented in the Final Report. The preliminary Three.js results reported here will remain the baseline for documenting the development process.

#### Future improvements

Possible improvements are the official large-scale topographic map BGT [31] for real paved areas of runways, taxiways and roads, 3DBAG LoD2.2 for roof shapes, the AHN DSM for vegetation and line of sight, and an aerial-photo texture.

## 4.4 Analytical Models

Analytical models are the mathematical sub-models of the decision chain. They are evaluated by calculation on the geospatial grid, without hardware and without a running system. They answer questions that the physical test bed alone cannot answer, for example whether a drone at a given position would be in the line of sight of a sensor at Eindhoven, or how much an error in the received signal strength changes the estimated range. The models were researched and specified in ESC 491 in the project's computational model document [2]; their implementation and evaluation are planned for ESC 492.

### 4.4.1 Models to be Evaluated

The decision chain consists of a world model (M0) and seven processing sub-models (M1–M7) (Table 4.4.1).

| Sub-model | Analytical model | Main inputs | Planned evaluation |
|---|---|---|---|
| M0 World model | Raster stack on a 10 m grid (452 × 334 ≈ 151,000 cells): terrain, surface, object height, building, tree, protected-asset and restricted-zone masks | AHN DTM/DSM, 3DBAG, WorldCover, OSM | Comparison with the source rasters and vectors |
| M1 Line of sight | Radial-sweep viewshed [32] | Sensor position and height, DSM | Known-answer test cases; comparison with an independent GIS viewshed |
| M1 Camera detection | Pixels-on-target model, N ∝ f/R; about 7 pixels for detection and 15 for assessment [33] | Focal length, measured detection range R_det | R_det measured on the test bed; focal-length scaling checked with one additional measurement |
| M1 RF detection | Log-distance path loss PL(d) = PL(d₀) + 10 n log₁₀(d/d₀) [34] | Transmit power, sensitivity, exponent n | Calibration on the test bed; sensitivity analysis |
| M2 Positioning and tracking | Range from RSSI, R = 10^((RSSI₀ − RSSI)/(10 n)); azimuth and elevation from the calibrated camera [35]; constant-velocity (extended) Kalman filter [36] with χ² gating | Detections, RSSI₀, n, camera intrinsics | Error propagation (Section 4.4.3); comparison with surveyed points (Section 4.2.3) |
| M3 Trajectory prediction | Constant-velocity extrapolation with growing covariance for 15 s and 30 s | Track state and covariance | Predicted against later observed positions on recorded tracks |
| M4 Threat assessment | Weighted score T = Σ wᵢ fᵢ with overrides (restricted zone or approach corridor → at least "high") | Distance, time to reach, zone, corridor, altitude, track confidence | Test case per rule; consistency with an airport drone-risk framework [30] |
| M5 Risk field | Gaussian spread of T over predicted positions plus a zone cost | M0, M3, M4 | Test cases on the shape and growth of the risk field |
| M6 Route planning | A* with cost = distance + λ · risk [37]; D* Lite as an extension [38] | Risk grid, start, goal | Route validity; avoidance of high-risk cells |
| M7 Decision rules | Rule table with a retrieval-augmented explanation citing document and page [39] | Threat level, doctrine corpus | Every rule tested; citation correctness |

**Table 4.4.1.** Analytical models and their planned evaluation.

Table 4.4.1 lists the world model (M0) and the processing sub-models (M1–M7) of the decision chain, giving for each the analytical model, its inputs and the planned method of evaluation. M0 is a raster stack on a 10 m grid that combines terrain, surface, building, tree and zone information from AHN, 3DBAG, WorldCover and OpenStreetMap. The detection and positioning models (M1 and M2) describe line of sight, camera detection, RF detection and tracking; their parameters, such as the detection range and the path-loss exponent, will be measured or calibrated on the physical test bed. Trajectory prediction, threat assessment, the risk field and route planning (M3–M6) will be verified with test cases and recorded tracks, and threat assessment will additionally be compared with an airport drone-risk framework. The decision rules (M7) will be tested rule by rule, including the correctness of the document and page citations. The table therefore shows that each sub-model has a defined verification method and that the analytical evaluation is linked to both the physical test bed and the computer simulation. The models were specified in ESC 491; their implementation and verification are planned for ESC 492.

### 4.4.2 Verification with Known-Answer Test Cases

Each model will first be verified with small test cases whose correct answer can be derived by hand. For example, a line-of-sight case places a wall of known height between a sensor and a target cell, and the target must be invisible below and visible above the sight line; a Kalman filter case feeds a straight-line track of known speed and checks that the estimate converges to it. These cases are artificial inputs used only to verify the code and are not geographic data. The models are then run on the real Eindhoven grid (Section 4.3).

### 4.4.3 Sensitivity and Error Analysis

Some properties can be evaluated analytically before any measurement. From the range equation, an RSSI error of Δ dB multiplies the estimated range by 10^(Δ/(10 n)). With n = 2, ±3 dB gives a range factor of 0.71–1.41 and ±5 dB a factor of 0.56–1.78. These are calculated values, not measurements. They indicate that the RSSI range is coarse while the camera angle is precise, so the position error is expected to lie mainly along the line of sight; this will be checked on the test bed. Sensitivity analyses are also planned for the parameters that are currently assumptions: threat weights and level thresholds (M4), the 3-of-5 track confirmation rule and the 10 missed updates before a track is dropped (M2), the 3 m camera mast height used for the Eindhoven simulation (M1) and the risk weight λ (M6).

### 4.4.4 Calibration from Physical Measurements

Several parameters will be measured instead of assumed: RSSI₀ and n will be fitted by least squares to averaged readings with the mock drone at 1, 5, 10 and 15 m; the camera intrinsics and lens distortion will be obtained by chessboard calibration [35]; and the detection range R_det will be measured as the largest distance at which the mock drone is still detected in most frames. Points used for calibration will not be reused to evaluate positioning accuracy.

### 4.4.5 Design Decision to be Validated: Wi-Fi Confirmation and RSSI-Based Ranging

The role of the ESP32 receiver changed during ESC 491. In the hardware scope of 2 November 2026, the receiver only confirmed the presence of the drone, and its position was obtained from the camera with an assumed flight height. On 8 December 2026 the team decided to remove this height assumption and to use the receiver for two purposes: confirming the presence of the drone, and estimating its range from the RSSI of the ESP32 transmitter on the mock drone, which, combined with the camera bearing, gives a 3D position [2]. This decision has not yet been validated. In ESC 492 it will be evaluated by (1) the RSSI calibration and the resulting range and position errors (Sections 4.4.3 and 4.4.4), and (2) the wireless confirmation tests (Section 4.2.2), which check that ranging does not degrade the confirmation function. If the measured range error is too large for the agreed positioning threshold (Section 4.6), the positioning method will be revisited. The method also relies on a cooperative transmitter on the mock drone and does not transfer to real hostile drones (Section 4.7).

### 4.4.6 Status

**Completed in ESC 491:** Research and specification of analytical models, identification of model parameters and assumptions, and preparation of the required geospatial datasets.

**Planned for ESC 492:** Implementation, calibration, verification and performance evaluation of the analytical models.

## 4.5 Emulator-Based Evaluation

Emulator-based evaluation runs the **real system software** with **recorded or generated inputs** in place of live sensors. It differs from the physical test bed (Section 4.2), where the sensors observe a real mock drone, and from computer simulation (Section 4.3), where the system is evaluated in a model of the pilot region. It corresponds to the desk integration stage of Section 4.1 and is planned for ESC 492.

### 4.5.1 Emulated Inputs and Tools

The system components exchange data only through defined ROS 2 messages (Section 3, Modular Design), so each live input can be replaced by a source that publishes the same message (Table 4.5.1).

| Live input | Emulated by | Used to evaluate |
|---|---|---|
| IP camera stream (2560 × 1440, 20 FPS) | Recorded video read by the frame-source module instead of the RTSP stream | Detector and tracker on identical frames after every model change |
| ESP32 Wi-Fi observations (`/wifi_rssi`) | Replay of recorded Wi-Fi logs, including a baseline of the normal Wi-Fi background of the test area | Wireless confirmation (Wi-Fi) and false confirmations |
| Messages between components (`/detections`, `/wifi_rssi`, `/tracks`, `/threat`, `/risk_grid`, `/route`, `/recommendation`) | Recording and replay with rosbag2 [40] | Each component with fixed inputs; processing time per component |
| Drone tracks at Eindhoven | Scenario player with realistic kinematics; adapter that maps campus tracks with s = 100 and k = 10 | Threat assessment, risk field and routing on Eindhoven data |
| Air traffic | Replay of the adsb.lol ADS-B archive [11] for 22 and 15 November 2025 | Approach corridor; incident scenario |
| Drone flight controller (planned) | PX4 SITL [22], [41] | Flights with realistic dynamics and known ground-truth state |
| Operator display | Rosbridge WebSocket to the browser [24] | Display of `/tracks`, `/threat`, `/risk_grid` and `/route`; display latency |

**Table 4.5.1.** Emulated inputs and tools.

Table 4.5.1 lists each live input of the system, the source that will emulate it and the components that the emulated input will be used to evaluate. Sensor inputs are replaced by recordings: the IP camera stream by recorded video, and the ESP32 Wi-Fi observations by replayed Wi-Fi logs that include a baseline of the normal Wi-Fi background of the test area. Messages between components are recorded and replayed with rosbag2, so that each component can be tested with fixed inputs and its processing time can be measured. Drone tracks at Eindhoven are produced by a scenario player, which can also map campus tracks onto the Eindhoven model, and air traffic is replayed from the adsb.lol ADS-B archive for 22 and 15 November 2025. PX4 SITL is planned to provide flights with realistic dynamics, and the operator display is connected through a Rosbridge WebSocket. Because every emulated source publishes the same messages as the live input it replaces, the real software can be tested repeatably at the desk, and differences between runs can be attributed to changes in the modules.

### 4.5.2 Procedure

1. **Record** camera video and Wi-Fi logs of the mock drone on the test bed together with the reference positions (Section 4.2.3), and a Wi-Fi background baseline without the mock drone at the hours of the demo.
2. **Replay** each recording through the complete chain, using the time reference of Section 4.5.3.
3. **Record** all intermediate messages with rosbag2, so that any component can be re-evaluated with identical inputs.
4. **Repeat** the replay after every change to a module and compare the metrics with the previous run.
5. **Run scenarios** on the Eindhoven data: generated tracks, scaled campus tracks and the 22 November 2025 incident scenario.

Because the inputs are fixed, results are repeatable, and a difference between two runs can be attributed to the changed module.

### 4.5.3 Time Reference for Latency Measurement

All components run on one laptop, so a single clock is used and no clock synchronisation between computers is needed. Latency will be measured with the laptop's system clock as follows:

- **Start time.** In the detection message, `header.stamp` is the capture time of the frame (Section 3). During replay, the frame-source module reads the recorded video at its original frame rate and sets `header.stamp` to the system time at which each frame is injected. This injection time takes the place of the capture time, so that the measured latency covers the processing chain of the laptop. Wi-Fi observations are stamped with their own receive time in the same way.
- **End time.** The system time at which the corresponding output (track, threat level or map update) is published or displayed.
- **Latency.** End time minus the `header.stamp` of the frame that produced the output. This value is compared with the 2 s threshold of Section 4.6.
- **Replayed messages.** rosbag2 republishes messages with the time stamps that were recorded, so these stamps cannot be used to measure replay latency. For replays of intermediate messages, each component will therefore log its own receive and publish times, and the processing time per component will be computed from these logs.
- **Ground truth.** The original recording time of each frame is kept in the log, so that replayed outputs can be matched with the reference positions of the recording.

The emulated latency does not include camera encoding and network transmission. These delays will be measured separately in the live tests on the test bed (Section 4.2), and the two values will be reported separately.

### 4.5.4 Preparatory Work and Status

**Completed in ESC 491:** ROS 2 and Rosbridge communication tests and the PX4 installation check (Table 4.3.7), and the download and analysis of the ADS-B archive for the incident evening. Within 15 km of EHEH and below 5,000 ft, 9 aircraft were found on 22 November 2025 between 17:00 and 24:00 UTC, against 13 on the reference evening one week earlier, and no aircraft were recorded in this filter from 17:30 to 21:30 UTC. Because adsb.lol is a volunteer receiver network, this gap is consistent with the reported closure but does not prove it.

**Planned for ESC 492:** team recordings, replay tools, rosbag2 recordings, the scenario player, the incident scenario and all emulation measurements.

## 4.6 Evaluation Metrics and Acceptance Criteria

Table 4.6.1 links the evaluation methods of Sections 4.2–4.5 with the metrics and acceptance criteria that will be applied in ESC 492. It is based on Table 5.2 and the non-functional requirements NFR-2 to NFR-6 of the First Progress Report [1]. Thresholds that have not been agreed are marked "To be agreed"; no value is assumed for them. The verification metrics of the geospatial model itself are given in Section 4.3.5.

| Module | Method | Metric | Data | Acceptance criterion | Source |
|---|---|---|---|---|---|
| Visual detection | TB, EM | Precision, recall, mAP@0.5 [42]; frame rate; detection range R_det | Labelled test images; recordings of the mock drone | mAP@0.5 ≥ 0.70; ≥ 10 FPS | NFR-6, NFR-2 |
| Tracking | TB, EM | Position RMSE against reference positions; track breaks; ID switches [43] | Recordings with surveyed reference positions | To be agreed | Table 5.2 |
| Positioning (RSSI range and camera bearing) | TB, AM | Range error; position error along and across the line of sight | Surveyed points not used for calibration | To be agreed after calibration | Section 4.4.5 |
| Wireless confirmation (Wi-Fi) | TB, EM | Correct confirmations; false confirmations with other Wi-Fi devices present | Wi-Fi logs and baseline | To be agreed | Table 5.2 |
| Line of sight and risk field | AM, CS | Correct visibility in known-answer cases; risk-zone consistency | Test cases; Eindhoven grid | Line of sight and risk zones validated against reference scenarios | Table 5.2 |
| Threat assessment | AM, CS | Expected level per rule; consistency with an airport drone-risk framework [30] | Test cases; scenarios | Every rule produces the expected level | Table 5.2 |
| Safe routing | AM, CS | Route validity; avoidance of high-risk zones | Risk-grid scenarios | Routes avoid the defined high-risk zones | Table 5.2 |
| Whole chain | EM, CS | End-to-end latency (Section 4.5.3); warning time; false alarm rate | Replays; Monte Carlo tracks | Threat map updated within 2 s; false alarm rate to be agreed | NFR-3; Table 5.2 |
| Knowledge base and explanation | EM | Recall@k, MRR [44]; correctness of document and page citations | Question set with known source passages | Every recommendation includes a verifiable document and page reference | Table 5.2 |
| Decision support | EM | Explanation generation time; operator override and logging | Replays | Explanation within 15 s; operator decisions recorded | NFR-4; Table 5.2 |
| Dashboard | EM | Page loading time | Browser measurement | Loads within 5 s | NFR-5 |

**Table 4.6.1.** Evaluation metrics and acceptance criteria per module. TB = physical test bed (4.2), CS = computer simulation (4.3), AM = analytical models (4.4), EM = emulator-based evaluation (4.5).

Table 4.6.1 links each module of the system to its evaluation methods, metrics, required data, acceptance criterion and the source of that criterion. The abbreviations in the method column refer to the four methods described in Sections 4.2–4.5. For several modules, the criteria are taken directly from the First Progress Report: visual detection must reach mAP@0.5 ≥ 0.70 at a rate of at least 10 FPS, the threat map must be updated within 2 s, explanations must be generated within 15 s, and the dashboard must load within 5 s. For tracking, positioning, wireless confirmation and the false alarm rate, the thresholds are marked "To be agreed", because they depend on calibration or have not yet been agreed with the supervisors; no values are assumed for them. Other modules, such as threat assessment, safe routing and the knowledge base, are assessed with qualitative criteria, for example that every rule produces the expected level or that every recommendation includes a verifiable document and page reference. Most modules are evaluated with more than one method, so that a result obtained with one method can be checked against another. The table thus brings together the methods of this chapter and defines how each module will be judged in ESC 492.

**Reporting rules.** Every result will state the method, data, date and number of trials. Physical measurements will be reported at campus scale, and results on the Eindhoven model will be labelled as simulation or emulation results. A criterion is considered met only on the basis of a measured value. The open thresholds will be agreed with the supervisors before formal testing (Section 4.1); the positioning threshold can only be set after the RSSI calibration.

## 4.7 Evaluation Limitations

The evaluation approach has the following limitations, which will be stated next to the corresponding results in ESC 492.

1. **No test at a real airfield.** The sensing layers are tested on a campus area of approximately 15 m × 17 m and the decision layers on the Eindhoven data. Campus tracks mapped onto Eindhoven use an assumed distance scale s = 100 and time scale k = 10, so scaled results do not show sensor performance at kilometre range.
2. **Cooperative mock drone.** RSSI ranging relies on the ESP32 transmitter carried by the mock drone. A hostile drone does not carry this transmitter and may not transmit at all, so the positioning results do not transfer to real threats; a real system would require a second camera or a ranging sensor such as radar.
3. **Single camera and single target.** Swarms, occlusion by other objects and multi-target tracking are not evaluated.
4. **Training data mismatch.** Public drone and bird datasets mostly show large, clear objects, whereas the mock drone in the test area is small and seen against buildings, so results on public test sets may differ from results on the team's recordings.
5. **Limitations of the preliminary visualisation platform.** The Three.js model developed in ESC 491 visualises real geospatial data but does not provide a built-in physics engine. The geospatial assets will therefore be adapted to Gazebo in ESC 492 for physics-based simulation. The resulting Gazebo-based 3D map and its screenshots will be included in the Final Report. Radio propagation is not assumed to be provided by Gazebo itself, and the integrated simulation has not yet been validated (Section 4.3).
6. **Model assumptions.** The analytical models assume constant velocity over 15–30 s, static terrain and buildings, constant weather during an event and a local flat-earth frame. Threat weights, level thresholds and several tracking parameters remain assumptions until they are calibrated or agreed.
7. **No official restricted-zone data.** No open, licensed drone no-fly-zone dataset is currently available for the Netherlands; a 3 km buffer around the runway is used as a stated modelling assumption.
8. **Limited reference data for the incident scenario.** The ADS-B archive comes from a volunteer network with possible low-altitude gaps, and the public incident timeline is incomplete, so the scenario replay can only show qualitative agreement.
9. **Open thresholds.** Until the thresholds for tracking, positioning, wireless confirmation and false alarm rate are agreed, these results can be reported but not judged.
10. **Limited number of trials.** Physical tests can be repeated only a limited number of times; results will be reported with the number of trials, and small differences will not be interpreted as significant.
11. **Language model behaviour.** The explanation is generated by an external language model whose output can vary between runs. The action is selected by fixed rules, and the explanation is evaluated for citation correctness and response time.
12. **Publication restriction.** Sensor-placement and blind-spot results for the real air base will be computed locally and not published; published coverage results will refer to the campus area.

## References

[1] ESC 491 Project Team (Y. Duyan, A. Doğan, M. Gökalp, A. M. İş, and Y. Akkaya), "UAV Threat Map and Decision Support System: First Progress Report," ESC 491 Senior Design Project, Nov. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/progress-report/ESC491-First-Progress-Report.md

[2] Y. Akkaya, "Computational model of the UAV Threat Map and Decision Support System," ESC 491 project document, Nov.–Dec. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/computational-model/computational-model.md

[3] three.js authors, "three.js – JavaScript 3D library." [Online]. Available: https://threejs.org/

[4] Y. Akkaya, Y. Duyan, A. Doğan, M. Gökalp, and A. M. İş, "uav-cuas-datasets: ESC 491 UAV Threat Map and Decision Support System," GitHub repository, 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets

[5] Het Waterschapshuis and Rijkswaterstaat, "Actueel Hoogtebestand Nederland (AHN)." [Online]. Available: https://www.ahn.nl/ (data service: https://service.pdok.nl/rws/ahn/wcs/v1_0)

[6] R. Peters, B. Dukai, S. Vitalis, J. van Liempt, and J. Stoter, "Automated 3D reconstruction of LoD2 and LoD1 models for all 10 million buildings of the Netherlands," *Photogrammetric Engineering & Remote Sensing*, vol. 88, no. 3, pp. 165–170, 2022, doi: 10.14358/PERS.21-00032R2.

[7] 3D geoinformation research group, TU Delft, "3DBAG." [Online]. Available: https://3dbag.nl/

[8] OpenStreetMap contributors, "OpenStreetMap," ODbL 1.0. [Online]. Available: https://www.openstreetmap.org/copyright

[9] OpenStreetMap Wiki, "Overpass API." [Online]. Available: https://wiki.openstreetmap.org/wiki/Overpass_API

[10] D. Zanaga *et al.*, "ESA WorldCover 10 m 2021 v200," Zenodo, 2022, doi: 10.5281/zenodo.7254221.

[11] adsb.lol, "Open ADS-B data (ODbL)." [Online]. Available: https://www.adsb.lol/

[12] IOGP, "EPSG:28992 – Amersfoort / RD New," EPSG Geodetic Parameter Dataset. [Online]. Available: https://epsg.io/28992

[13] pyproj contributors, "pyproj: Python interface to PROJ." [Online]. Available: https://pyproj4.github.io/pyproj/stable/

[14] F. H. Schreutelkamp and G. L. Strang van Hees, "Benaderingsformules voor de transformatie tussen RD- en WGS84-kaartcoördinaten," *NGT Geodesia*, Feb. 2001. [Online]. Available: https://dehollandsecirkel.courant.nu/issue/GEO/2001-02-01/edition/0/page/11

[15] rasterio contributors, "rasterio: Geospatial raster I/O for Python programmers." [Online]. Available: https://rasterio.readthedocs.io/

[16] M. Garland and P. S. Heckbert, "Fast polygonal approximation of terrains and height fields," Carnegie Mellon University, Pittsburgh, PA, USA, Tech. Rep. CMU-CS-95-181, 1995.

[17] V. Agafonkin (Mapbox), "Delatin," and K. Barron, "pydelatin." [Online]. Available: https://github.com/mapbox/delatin; https://github.com/kylebarron/pydelatin

[18] Khronos Group, "glTF 2.0 Specification." [Online]. Available: https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html

[19] International Civil Aviation Organization, *Annex 14 to the Convention on International Civil Aviation – Aerodromes, Volume I: Aerodrome Design and Operations*. Montréal, QC, Canada: ICAO. [Online]. Available: https://store.icao.int/

[20] Open Robotics, "Gazebo Harmonic documentation." [Online]. Available: https://gazebosim.org/docs/harmonic/

[21] Vite contributors, "Vite – Next generation frontend tooling." [Online]. Available: https://vite.dev/

[22] L. Meier, D. Honegger, and M. Pollefeys, "PX4: A node-based multithreaded open source robotics framework for deeply embedded platforms," in *Proc. IEEE Int. Conf. Robotics and Automation (ICRA)*, Seattle, WA, USA, 2015, pp. 6235–6240, doi: 10.1109/ICRA.2015.7140074.

[23] S. Macenski, T. Foote, B. Gerkey, C. Lalancette, and W. Woodall, "Robot Operating System 2: Design, architecture, and uses in the wild," *Science Robotics*, vol. 7, no. 66, Art. no. eabm6074, 2022, doi: 10.1126/scirobotics.abm6074.

[24] C. Crick, G. Jay, S. Osentoski, B. Pitzer, and O. C. Jenkins, "Rosbridge: ROS for non-ROS users," in *Robotics Research* (Springer Proceedings in Advanced Robotics, vol. 100). Cham, Switzerland: Springer, 2017, pp. 493–504, doi: 10.1007/978-3-319-29363-9_28.

[25] RobotWebTools, "rosbridge_suite." [Online]. Available: https://github.com/RobotWebTools/rosbridge_suite

[26] Microsoft, "Playwright." [Online]. Available: https://playwright.dev/

[27] Google, "SwiftShader." [Online]. Available: https://github.com/google/swiftshader

[28] S. Kennedy, "astral: Python calculations for the position of the sun and moon." [Online]. Available: https://github.com/sffjunkie/astral

[29] N. Metropolis and S. Ulam, "The Monte Carlo method," *Journal of the American Statistical Association*, vol. 44, no. 247, pp. 335–341, 1949, doi: 10.1080/01621459.1949.10483310.

[30] D. Pascarella, G. Gigante, A. Vozella *et al.*, "A methodological framework for the risk assessment of drone intrusions in airports," *Aerospace*, vol. 9, no. 12, Art. no. 747, 2022, doi: 10.3390/aerospace9120747.

[31] PDOK, "Basisregistratie Grootschalige Topografie (BGT)." [Online]. Available: https://www.pdok.nl/

[32] H. Haverkort, L. Toma, and Y. Zhuang, "Computing visibility on terrains in external memory," *ACM Journal of Experimental Algorithmics*, vol. 13, 2009, doi: 10.1145/1412228.1412233.

[33] G. C. Birch and B. L. Woo, "Counter unmanned aerial systems testing: Evaluation of VIS, SWIR, MWIR, and LWIR passive imagers," Sandia National Laboratories, Albuquerque, NM, USA, Rep. SAND2017-0921, 2017. [Online]. Available: https://www.osti.gov/servlets/purl/1342469

[34] T. S. Rappaport, *Wireless Communications: Principles and Practice*, 2nd ed. Upper Saddle River, NJ, USA: Prentice Hall, 2002.

[35] Z. Zhang, "A flexible new technique for camera calibration," *IEEE Transactions on Pattern Analysis and Machine Intelligence*, vol. 22, no. 11, pp. 1330–1334, 2000, doi: 10.1109/34.888718.

[36] R. E. Kalman, "A new approach to linear filtering and prediction problems," *Journal of Basic Engineering*, vol. 82, no. 1, pp. 35–45, 1960, doi: 10.1115/1.3662552.

[37] P. E. Hart, N. J. Nilsson, and B. Raphael, "A formal basis for the heuristic determination of minimum cost paths," *IEEE Transactions on Systems Science and Cybernetics*, vol. 4, no. 2, pp. 100–107, 1968, doi: 10.1109/TSSC.1968.300136.

[38] S. Koenig and M. Likhachev, "Fast replanning for navigation in unknown terrain," *IEEE Transactions on Robotics*, vol. 21, no. 3, pp. 354–363, 2005, doi: 10.1109/TRO.2004.838026.

[39] P. Lewis *et al.*, "Retrieval-augmented generation for knowledge-intensive NLP tasks," in *Advances in Neural Information Processing Systems (NeurIPS)*, vol. 33, 2020, pp. 9459–9474. [Online]. Available: https://arxiv.org/abs/2005.11401

[40] Open Robotics, "rosbag2." [Online]. Available: https://github.com/ros2/rosbag2

[41] PX4 Development Team, "Simulation," PX4 User Guide. [Online]. Available: https://docs.px4.io/main/en/simulation/

[42] M. Everingham, L. Van Gool, C. K. I. Williams, J. Winn, and A. Zisserman, "The PASCAL Visual Object Classes (VOC) challenge," *International Journal of Computer Vision*, vol. 88, no. 2, pp. 303–338, 2010, doi: 10.1007/s11263-009-0275-4.

[43] K. Bernardin and R. Stiefelhagen, "Evaluating multiple object tracking performance: The CLEAR MOT metrics," *EURASIP Journal on Image and Video Processing*, vol. 2008, Art. no. 246309, 2008, doi: 10.1155/2008/246309.

[44] C. D. Manning, P. Raghavan, and H. Schütze, *Introduction to Information Retrieval*. Cambridge, U.K.: Cambridge University Press, 2008.
