# 8. Preliminary Results and Discussion

**Owner:** Yaren Duyan (compiled from the results of all modules)

This section brings together the preliminary results of the project modules and discusses what they mean for the implementation in ESC 492. Section 8.1 summarises the status of each module. Sections 8.2 to 8.5 present the results obtained so far: the pilot-region data, the 3D world model with its restricted zones, the Gazebo environment, and the communication tools. Section 8.6 covers the sensing and decision modules, with a first test of the motion step in the camera path and calculated results where nothing has been measured yet, Section 8.7 states the models and hypotheses to be tested, and Section 8.8 discusses the findings and their limits. The evaluation methods, metrics and acceptance criteria are defined in Section 7.

Three kinds of result are kept apart throughout. A **measured** result comes from a test that was run. A **calculated** result follows from a model equation and has not been checked by measurement. A **planned** item has no result yet.

## 8.1 Overview of results by module

**Table 8.1.** Preliminary results and status of each module at the end of December 2026.

| Module | Responsible | Result available in ESC 491 | Type | Still to be obtained in ESC 492 |
|---|---|---|---|---|
| Pilot-region data | All members | 15 sources tested, 11 accessible; air traffic of the incident evening analysed (8.2) | Measured | Updated restricted-zone layer |
| 3D world model and zones | Yaren Duyan | Terrain RMSE of 0.076 m against AHN; software and zone tests passed (8.3) | Measured | Frame rate on GPU hardware |
| Gazebo environment | Yaren Duyan | Eindhoven world runs; collision and movement tests passed (8.4) | Measured | Flight dynamics with PX4 |
| ROS 2 and Rosbridge communication | Yaren Duyan | Messages delivered to a browser at 1.000 Hz (8.5) | Measured | Project topics; end-to-end latency |
| Visual detection and tracking | Aydan Doğan | Motion step tested on three public videos; two training datasets selected (8.6.1) | Measured (motion step only) | mAP@0.5, frame rate, detection range |
| ESP32 receiver and RSSI range | Adil Mert İş | Range error expected from the path-loss model; informal desk trial only, not reported (8.6.2) | Calculated | Systematic RSSI measurements, calibration and measured range error |
| Fusion and threat assessment | Mert Gökalp | Warning time expected from the zone distances (8.6.3) | Calculated | Tracking error, threat levels, false alarms |
| Risk grid and routing | Yaren Duyan | Grid size and input layers defined | Design | Risk field and route tests |
| Decision support and knowledge base | Yağız Akkaya | Decision rules and doctrine sources defined; RAG system left to ESC 492 (8.6.4) | Design | RAG system; retrieval quality, citations, response time |

As Table 8.1 shows, the measured results concern the geographic data, the world model, the simulation environment, the communication tools and the first step of the camera path. The other sensing and decision modules have been designed but not yet implemented, because the hardware has not been delivered and running the modules on mock data was moved to ESC 492 (Section 6). The complete system has therefore not been tested, and no result in this section should be read as system performance.

## 8.2 Pilot-region data

### 8.2.1 Data availability

The decision modules depend on open data for the Eindhoven pilot region, so access was tested before the region was selected. On 8 November 2026, 15 sources were queried with reproducible scripts; 11 returned usable data and 4 refused the request [1]. Table 8.2 lists the results that shaped the design.

**Table 8.2.** Main results of the pilot-region data tests [1], [2], [3].

| Data | Result | Consequence for the system |
|---|---|---|
| AHN terrain and surface model, 0.5 m | 40 tiles downloaded; valid pixels 88.5 % (terrain) and 97.5 % (surface) | Basis of the world model and of line of sight |
| 3DBAG buildings | 3,472 buildings, 3,464 of them with measured heights | Building geometry does not need to be estimated |
| Objects above ground | 15.8 % of the area has a surface more than 2.5 m above the terrain; tree cover is 32.1 % | Trees must be included in line of sight, and 3DBAG does not contain them |
| Copernicus 30 m elevation model | RMSE of 3.27 m against AHN; 5 % of the cells differ by more than 7.56 m | A 30 m global model is too coarse for line of sight |
| Runway 03/21 | True bearing 34.9° from the threshold coordinates; the source file states 31° | The approach corridors are built from the thresholds |
| Official drone zones | The former open service was closed on 30 June 2026; a ministry file with 743 zones was found later | The whole map lies inside the Eindhoven control zone |

Table 8.2 shows two kinds of finding. The first confirms that the region is suitable: terrain and buildings are available at a resolution that a global model does not offer. The error of the 30 m model is comparable to the height of a building or a tree line, so it could place a drone in view when it is actually hidden. The second kind changed the design. Because the official zones cover the entire map, they cannot separate a more dangerous position from a less dangerous one. The project therefore uses its own assumed zones, which are presented in Section 8.3.3.

### 8.2.2 Air traffic during the incident evening

On the evening of 22 November 2025, traffic at Eindhoven Airport was suspended after drone sightings [4]. This event is the reference scenario for the evaluation. Two archived days of ADS-B data were scanned for aircraft below 5,000 ft within 15 km of the airport: the incident evening and the same weekday one week earlier. The scan was run separately by two team members and gave the same aircraft counts [1], [2].

![Low-altitude air traffic near Eindhoven on the two evenings](./adsb-traffic.png)

**Figure 8.1.** Aircraft below 5,000 ft within 15 km of Eindhoven Airport per 15 minutes on the reference evening (top) and the incident evening (bottom). Data: adsb.lol [5].

Figure 8.1 shows 13 aircraft on the reference evening and 9 on the incident evening. Between 17:30 and 21:30 UTC no aircraft was recorded on the incident evening, whereas on the reference evening 15 of the 16 quarter-hour intervals in the same window contained at least one. Traffic returned at 21:30 UTC, close to the reported reopening.

The gap is consistent with the reported closure but does not prove it. It begins about two hours before the reported start at 19:30 UTC, which the public timeline does not explain. The archive also comes from volunteer receivers, whose coverage at low altitude may be incomplete. The data can therefore provide realistic background traffic for the scenario replay, but not an exact start time for the closure.

## 8.3 3D world model

### 8.3.1 Terrain accuracy

The world model was first built as a browser-based proof of concept in Three.js. Version V6 used a regular 10 m terrain grid. Version V7 replaced it with a mesh that adapts to the terrain and keeps the vertical error within 0.25 m. Both were compared with the AHN terrain model on 1 m cells with real AHN values (about 15.4 million cells).

**Table 8.3.** Terrain accuracy of versions V6 and V7 [6].

| Measure | V6 (10 m grid) | V7 (adaptive mesh) | Reduction |
|---|---|---|---|
| Mean error | −0.001 m | 0.002 m | – |
| RMSE | 0.347 m | 0.076 m | 78.1 % |
| 95th-percentile absolute error | 0.615 m | 0.155 m | 74.8 % |
| Maximum absolute error | 7.496 m | 0.250 m | 96.7 % |
| RMSE against 3DBAG ground level (3,472 buildings) | 0.441 m | 0.424 m | 3.9 % |
| Number of triangles | 342,144 | 588,906 | – |

Table 8.3 shows that the mean error was already close to zero in V6, so the improvement lies in local detail. The largest gain is in the maximum error, which fell from 7.496 m to 0.250 m: ditches and embankments that the 10 m grid smoothed out are now represented. The cost is 72 % more triangles. The agreement with the building ground levels hardly changed, because 3DBAG defines one ground level per building and is not a terrain measurement. The comparison shows how closely the mesh follows its source data; it is not an independent survey of the real terrain.

![Version V6 of the 3D model](./eindhoven-3d-v6.png)

**Figure 8.2.** Version V6 of the Eindhoven model, with the 10 m terrain grid and 3DBAG buildings.

![Version V7 of the 3D model](./eindhoven-3d-v7.png)

**Figure 8.3.** Version V7, with the adaptive terrain mesh and the OpenStreetMap surface layers.

Figures 8.2 and 8.3 show the visible effect of the change. The runway, taxiways, roads, water and land use can be recognised in V7, which is necessary if an operator is to relate a drone position to the airfield.

### 8.3.2 Software verification

V7 was tested in an automated browser on 9 December 2026. All tests passed: the loaded triangle counts matched the files, a missing model file produced a clear error message, and the layer controls, map orientation, sun position and panel layout behaved as specified. Three further checks support the use of the model as a map display:

- **Coordinates:** the conversion between Dutch national and geographic coordinates differs from the reference library by at most 0.3 m.
- **Layer alignment:** 2.61 % of the building pixels are covered by OpenStreetMap layers in the original position, against 3.35–3.70 % when the layers are shifted by 5 m in any direction. The layers therefore fit best without a shift.
- **Interaction:** the median time to read the position under the cursor fell from 66.5 and 85.1 ms to 1.8 and 2.1 ms in two runs.

These tests used software rendering without a graphics card. They verify correctness, not display speed, and the frame rate on GPU hardware has not been measured.

### 8.3.3 Restricted zones

Because the official zones cover the whole map (Section 8.2.1), a two-zone scenario was added to the 3D map in its later versions (V9.2 and V9.3). Its distances are project assumptions, not official limits. A drone in a red zone receives a threat level of at least "high" (Figure 8.4).

![Assumed restricted zones on the 3D map](./zones-3d-map.png)

**Figure 8.4.** Assumed zones on the 3D map, seen from above with north up (screenshot of V9.2; the zones are the same in V9.3). Inner zone and approach corridors are red, the outer zone is amber.

**Table 8.4.** Share of the map covered by each assumed zone.

| Zone | Definition | Minimum threat level | Share of the map |
|---|---|---|---|
| Inner zone | Within 500 m of runway 03/21 | High | 18 % |
| Approach corridors, outside the inner zone | 5 km from each runway end, 500 m to each side | High | 7 % |
| Outer zone, outside the areas above | Within 3 km of the runway | None | 73 % |
| Outside all zones | – | None | 2 % |

Table 8.4 shows that 25 % of the map leads to at least a "high" level, while 73 % is monitored without a fixed minimum. A single 3 km zone with a "high" minimum would have marked about 98 % of the map and removed the distinction between levels. The two-zone scenario keeps that distinction, which is the main reason for using it.

The zone display was tested in the browser by moving a mock drone from the outer zone towards the runway. Its label changed from "no minimum" to at least "high" when it came within 500 m of the runway, as defined. This verifies the zone rule on the map only. The threat score itself is not calculated yet, the drone height is ignored, and the 500 m distance still needs a supporting source. The zones are not part of the Gazebo world described in Section 8.4.

## 8.4 Gazebo simulation environment

### 8.4.1 Eindhoven world

The second progress report planned a first Gazebo version of the map for this report. It was completed on 27 December 2026. The V7 terrain, the surface texture and the 3DBAG buildings now open as one world in Gazebo Harmonic [7], with buildings at their real heights (Figure 8.5).

![Eindhoven buildings in Gazebo](./gazebo-buildings.png)

**Figure 8.5.** Buildings and airfield of the Eindhoven pilot region in Gazebo Harmonic.

A drone model with the dimensions of a DJI Mavic 3 Pro was added. It can be dragged with the mouse, driven from the keyboard or flown by a script (Figure 8.6). This is the version of the world used in the project (version 3).

![Drone in the Eindhoven world in Gazebo](./gazebo-drone.png)

**Figure 8.6.** The Eindhoven world in Gazebo while the drone is moved with the mouse. The orange pin marks the drone, and the panel on the right sends the driving commands.

### 8.4.2 Collision and movement tests

**Table 8.5.** Results of the Gazebo tests.

| Test | Date | Result |
|---|---|---|
| Empty world: start-up, gravity, ground collision | 7 December 2026 | Passed; mean real-time factor 0.9995 at a 1 ms step (four samples) |
| Terrain collision: 100 drone-sized boxes dropped from 3 m at random points | 27 December 2026 | Passed; no box fell through; height error against AHN: mean 0.010 m, RMSE 0.082 m, maximum 0.185 m |
| Building collision: 100 boxes dropped from 3 m onto random roofs | 27 December 2026 | Passed; all boxes stayed at roof height |
| Straight movement at 15 m/s for 7 s | 27 December 2026 | Passed; height change below 0.1 mm, tilt below 0.001° |
| Movement to the runway, landing, contact with walls and roofs | 27 December 2026 | Passed; the drone stops at obstacles and stays upright |

Table 8.5 shows that the terrain and the buildings act as solid surfaces and not only as images. The RMSE of 0.082 m for the resting boxes is close to the 0.076 m of the V7 mesh, which indicates that the transfer to Gazebo did not add a significant geometric error. The Eindhoven tests were run with Gazebo 8.16.0 on a cloud computer without a graphics card. The same version was also opened on a team member's laptop, where the drone was driven successfully.

The movement tests need careful interpretation. A first version simulated the four motors, but the drone rocked because commands reached it only about once per second. The current version moves at exactly the commanded velocity, with gravity switched off for the drone. It is suitable for producing known positions and tracks, but it does not represent real flight behaviour. Thrust, drag and wind require PX4, which has been installed and checked (v1.16.2) but not yet run.

## 8.5 Communication tools

The modules will exchange data through ROS 2 [8], and the operator map will receive it through Rosbridge [9]. Both were tested on 7 December 2026 with a test topic. A ROS 2 publisher and subscriber exchanged messages at a mean rate of 1.000 Hz, with intervals between 0.999 s and 1.001 s and a standard deviation of 0.38 ms. Rosbridge delivered the messages to a browser page, which updated its content.

The test ran on a Windows laptop with Ubuntu 24.04 under WSL2, and it confirms that the chosen path from ROS 2 to a browser works. The test is much lighter than the final system: it used one text message per second, whereas the camera component will publish detections for up to 20 frames per second alongside the other topics. End-to-end latency and long-term reliability were not measured, and the 3D map is not yet connected to ROS 2.

## 8.6 Sensing and decision modules

### 8.6.1 Visual detection and tracking

No detection model has been trained, so there are no accuracy or speed results for the detector. Two preparatory results are available: the choice of training data and a first test of the motion step.

**Training data.** Two public datasets with both drones and birds were selected: AOD-4, with 22,516 images in four classes [10], and the Drone vs. Bird dataset, with about 20,900 images already in YOLO format [11]. The bird class matters because birds are an obvious source of false alarms near an airfield. Both datasets mostly show large, clear objects, whereas the mock drone will be small and seen against buildings. Good results on these datasets would therefore not guarantee good results on campus, and recordings of the mock drone will be needed for fine-tuning and testing.

**Motion step.** The motion step that precedes YOLO (Section 5.3.2) was tested on three visible-light videos from the Halmstad multi-sensor drone dataset [12] (640 × 512 pixels, 30 fps), which has labels for every frame. Two settings were compared. Setting 1 uses a 5 × 5 Gaussian blur, a threshold of 18 and a minimum region area of 20 pixels. Setting 2 uses no blur, a threshold of 10 and a minimum area of 5 pixels. Both settings use a 3 × 3 opening and a 7 × 7 closing. Figure 8.7 shows one frame from each video.

**Table 8.6.** Share of labelled frames in which the motion step found the drone.

| Drone distance | Setting 1 | Setting 2 |
|---|---|---|
| Close | 98 % | 100 % |
| Medium | 81 % | 99 % |
| Distant | 0 % | 27 % |

Table 8.6 shows that one fixed setting does not suit all distances. Setting 1 works for the close drone but misses the distant one completely. The main cause is the blur: it lowers the largest frame difference of the small drone from 41 to 9 grey levels, which is below the threshold of 18. Setting 2 finds more, but it also produced 80 extra regions in the close video and 6 in the medium one. The threshold, blur and minimum area must therefore be chosen by experiment. These are results of the motion step alone on three videos, not of the complete detector.

![Motion step on three Halmstad videos](./motion-step-halmstad.jpg)

**Figure 8.7.** Motion step on the Halmstad videos: close (top), medium (middle) and distant drone (bottom). From left to right: frame with the label in green and the regions found with Setting 1 in red, enlarged difference image, result of Setting 1, result of Setting 2. Video frames from [12].

The distant drone matters most for the complete system. YOLO examines only the regions that the motion step passes on, so a drone missed here cannot be detected later. Even Setting 2 missed the distant drone in 73 % of the labelled frames. A close drone can also be split into several regions, as in the top row of Figure 8.7, where Setting 1 gives two regions for one drone; nearby regions may therefore have to be merged before they are passed to YOLO. Speed is a second open point. In a published study, a background-difference step before the detector raised mAP@0.5 from 73.3 % to 97.0 % but reduced the speed from 21.0 to 9.2 FPS [13]. That study used different hardware, data and models, so its values do not predict ours, but they show that the 10 FPS requirement must be checked for the two steps together.

### 8.6.2 Range from the ESP32 signal strength

The range of the drone will be estimated from the received signal strength (RSSI) with a log-distance path-loss model [14]. The receiver has not been calibrated, but the effect of an RSSI error can be calculated. An error of Δ dB multiplies the estimated range by 10^(Δ/(10n)), where n is the path-loss exponent. Figure 8.8 uses n = 2 (open air) and the ±3 to ±5 dB fluctuation assumed in the computational model [15].

![Calculated range error caused by RSSI error](./rssi-range-error.png)

**Figure 8.8.** Calculated effect of RSSI errors of 3 dB (dark band) and 5 dB (light band) on the estimated range, for n = 2. These are calculated values, not measurements.

Figure 8.8 shows that the error grows in proportion to the distance and is larger on the far side. At a true range of 10 m, an error of ±3 dB gives an estimate between 7.1 m and 14.1 m, and ±5 dB between 5.6 m and 17.8 m. Single readings are therefore too coarse for the 15 m × 17 m test area, and averaging and Kalman filtering are necessary.

The scaling to Eindhoven makes this more important. With the planned distance scale of 100, a campus error of 4.1 m becomes about 410 m on the map, which is almost the width of the 500 m inner zone. A range error alone could move the drone into or out of a red zone. The positioning threshold should therefore be derived from the zone distances and not chosen independently.

In ESC 491 only an informal trial of the signal strength measurement was made at a desk. It was not a systematic test, and a desk set-up is not expected to give accurate results for the demo area, so no values are reported. Systematic RSSI measurements and the calibration are planned for ESC 492 (Section 7.4.4).

### 8.6.3 Fusion and threat assessment

The threat score has been specified as a weighted sum of six features, with a minimum of "high" in the red zones [15]. It has not been implemented. However, the zone distances and the assumed drone speeds of 5–20 m/s already determine how much time the system would have.

**Table 8.7.** Calculated time for a drone flying straight towards the runway centreline.

| Drone speed | From the outer zone boundary (3 km) | From the inner zone boundary (500 m) | Left after a 2 s map update | Left after a further 15 s for the explanation |
|---|---|---|---|---|
| 5 m/s | 600 s | 100 s | 98 s | 83 s |
| 10 m/s | 300 s | 50 s | 48 s | 33 s |
| 20 m/s | 150 s | 25 s | 23 s | 8 s |

Table 8.7 uses the maximum times allowed by the requirements: 2 s for the map update and 15 s for the explanation. At 20 m/s, an operator who waits for the full explanation would have only 8 s left. Two design conclusions follow. The recommended action must be shown immediately and the explanation added afterwards, which the design allows because fixed rules select the action. In addition, a warning that starts only at the 500 m boundary is late for a fast drone, so tracks approaching through the outer zone should already raise the level through the time-to-reach feature. The calculation assumes detection at the zone boundary and constant speed.

No test of the Kalman filter or the threat score has been made yet; both are left to ESC 492. The team has agreed on the two-zone rule, with 500 m as an assumed value for now, while the threat weights are still assumptions. As a possible extension, a Wi-Fi feature (f_wifi) could be added to the six features in ESC 492, so that a Wi-Fi detection supports a camera track [15].

### 8.6.4 Decision support and knowledge base

The rule table that maps a threat level to an action and the doctrine sources for the explanations have been defined [15]. The language model only explains the rule that was applied and does not choose the action.

The retrieval-augmented generation (RAG) system that will produce the explanations was deliberately left to ESC 492. In ESC 491 the team gave priority to selecting the pilot region, building the simulation demonstration and collecting data, because the other modules depend on these results. There is therefore no retrieval result yet: retrieval quality, citation correctness and response time will be measured in ESC 492 (H8 in Table 8.8).

## 8.7 Models and hypotheses to be tested

The preliminary results lead to the hypotheses in Table 8.8, which will be tested in ESC 492. Each one names the observation that would lead the team to reject it.

**Table 8.8.** Models and hypotheses to be tested in ESC 492.

| No. | Model | Hypothesis | Basis so far | Rejected if |
|---|---|---|---|---|
| H1 | Motion step and YOLO detector | The motion step passes on the mock drone in nearly all frames, and the complete detector reaches mAP@0.5 ≥ 0.70 at 10 FPS or more on the project laptop | Motion step tested on three public videos (Table 8.6); YOLO not trained | No setting passes on the drone reliably, or either value is not reached on the team's own recordings |
| H2 | RSSI range and camera bearing | The position error lies mainly along the line of sight, and averaging and filtering reduce it to a level that preserves the zone decision | Calculated error (Figure 8.8) | The error across the line of sight is as large, or the scaled error still changes the zone |
| H3 | Wi-Fi confirmation | The receiver confirms the mock drone while other Wi-Fi devices are active, and Wi-Fi evidence without a camera track raises no alert | Design only | A phone hotspot alone produces an alert |
| H4 | Line of sight on the AHN surface model | Including trees changes the visible area noticeably compared with buildings alone | 32.1 % tree cover; 3DBAG has no trees | The two visibility maps are practically the same |
| H5 | Threat score with two zones | Drones heading for the runway reach "high" before the inner zone, while drones that stay in the outer zone do not | Zone rule checked on the 3D map; times calculated (Table 8.7) | Simulated tracks reach "high" only at the boundary, or harmless tracks are often rated "high" |
| H6 | Risk field and A* routing | Routes avoid the high-risk cells at an acceptable extra distance | Design only | Routes cross high-risk cells although an alternative exists |
| H7 | Whole chain | The threat map is updated within 2 s of the camera frame | Rosbridge path works at 1 Hz | The measured latency exceeds 2 s |
| H8 | Knowledge base | Every recommendation is supported by a correct document and page reference within 15 s | Design only | A citation is wrong or missing, or the time limit is exceeded |

In Table 8.8, H2 and H5 carry the greatest risk. H2 decides whether the low-cost positioning method is usable at all, and H5 depends on H2, because a wrong position leads to a wrong zone. The RSSI calibration should therefore be the first experiment once the hardware arrives. H1, H4, H6 and H8 can be tested without the camera and the ESP32 boards, at least with public or generated data, so work on them does not have to wait for the delivery.

## 8.8 Discussion

### 8.8.1 What the results show

**The geographic basis is ready.** The terrain follows its source within 0.25 m, the buildings have measured heights, and the same geometry behaves as a solid surface in Gazebo. Compared with the position errors expected from the sensors, which are in the order of metres on campus and hundreds of metres after scaling, the error of the map is negligible. Further effort on map accuracy would bring little benefit; positioning now limits the system.

**Testing early changed the design.** The official zones turned out to cover the whole map, which led to the two-zone scenario. The rocking drone showed that realistic flight needs a flight controller such as PX4. The motion-step test showed that settings that work for a close drone can miss a distant one completely. The time calculation showed that the recommendation must not wait for the explanation. Each of these would have been more expensive to discover during integration.

**The tools work separately, but not yet together.** Gazebo, ROS 2, Rosbridge and the 3D map each passed their own tests. The connections between them, and between PX4 and ROS 2, are untested. Integration is therefore the largest remaining uncertainty on the software side.

### 8.8.2 Limitations

- **No data from our own sensors.** All results come from open data, public videos, software tests or calculations. No systematic measurement has been made with the project camera or the ESP32 receiver, and the motion step was tested on only three videos.
- **Assumed values.** The zone distances, the threat weights, the path-loss exponent and the scale of 100 are assumptions, and the conclusions of Sections 8.6.2 and 8.6.3 depend on them.
- **Reference data.** The terrain was compared with the data it was built from. In addition, 10.13 % of the 1 m cells have no AHN value and were interpolated, mostly under buildings and water; they are excluded from Table 8.3.
- **Simplified model.** Buildings have flat roofs, and trees are not part of the 3D model or the Gazebo world.
- **Test conditions.** The Eindhoven world in Gazebo was tested on a computer without a graphics card. Its performance on the project laptop still has to be measured.

### 8.8.3 Implications for ESC 492

The results suggest the following order of work: (1) calibrate the RSSI model and measure the position error as soon as the hardware arrives; (2) tune the motion step and train and compare the detection models in parallel, since both can start without the project hardware; (3) implement the threat score and test it with simulated tracks, after adding the zones to the Gazebo world; (4) connect the modules through ROS 2 and measure latency; and (5) add PX4 when realistic flight behaviour is required. The RAG system can be built in parallel, because it needs neither the hardware nor the other modules. This order addresses the least certain parts of the system first.

## References

*Numbering is local to this section and will be merged with the reference list of the combined report.*

[1] Y. Akkaya, "Eindhoven local data test: results," ESC 491 project repository, Nov. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets

[2] A. Doğan, "Eindhoven pilot region – open data sources," ESC 491 project repository, Nov. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets

[3] M. Gökalp, "Official drone zones of the Netherlands: Data note for the Eindhoven (EHEH) pilot region," ESC 491 project repository, Nov. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets

[4] Omroep Brabant, "Vliegverkeer Eindhoven Airport weer hervat na meldingen van drones," Nov. 22, 2025. [Online]. Available: https://www.omroepbrabant.nl/nieuws/4794384/Vliegverkeer-Eindhoven-Airport-weer-hervat-na-meldingen-van-drones

[5] adsb.lol, "Open ADS-B data (ODbL)." [Online]. Available: https://www.adsb.lol/

[6] Y. Duyan, "V7 terrain comparison report," ESC 491 project repository, Dec. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets

[7] Open Robotics, "Gazebo Harmonic documentation." [Online]. Available: https://gazebosim.org/docs/harmonic/

[8] S. Macenski, T. Foote, B. Gerkey, C. Lalancette, and W. Woodall, "Robot Operating System 2: Design, architecture, and uses in the wild," *Science Robotics*, vol. 7, no. 66, Art. no. eabm6074, 2022, doi: 10.1126/scirobotics.abm6074.

[9] RobotWebTools, "rosbridge_suite." [Online]. Available: https://github.com/RobotWebTools/rosbridge_suite

[10] Soni *et al.*, "AOD-4: Air borne object detection" (dataset), Mendeley Data, V1, doi: 10.17632/cd5z895tr2.1; described in *Data in Brief*, vol. 56, Art. no. 110801, 2024.

[11] Shandilya *et al.*, "Drone vs. Bird" (YOLO dataset), Mendeley Data, V5, doi: 10.17632/6ghdz52pd7.5; described in *Data in Brief*, 2023.

[12] F. Svanström, F. Alonso-Fernandez, and C. Englund, "A dataset for multi-sensor drone detection," *Data in Brief*, vol. 39, Art. no. 107521, 2021, doi: 10.1016/j.dib.2021.107521.

[13] Y. Lv, Z. Ai, M. Chen, X. Gong, Y. Wang, and Z. Lu, "High-resolution drone detection based on background difference and SAG-YOLOv5s," *Sensors*, vol. 22, no. 15, Art. no. 5825, 2022, doi: 10.3390/s22155825.

[14] T. S. Rappaport, *Wireless Communications: Principles and Practice*, 2nd ed. Upper Saddle River, NJ, USA: Prentice Hall, 2002.

[15] Y. Akkaya, "Computational model of the UAV Threat Map and Decision Support System," ESC 491 project document, Nov.–Dec. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/computational-model/computational-model.md
