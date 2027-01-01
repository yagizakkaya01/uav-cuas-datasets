## 1.1 Project management type

We manage the project with an Agile approach. It is loosely based on Scrum, but adapted to a team of five students who also follow other courses. In practice this means we plan and review our work week by week, and we build the system in small pieces, each of which should end with something we can actually run and show.

### How a week works

Every week we hold a short in-person meeting. Each of us shows what they managed to get working since the last meeting, and together we decide what comes next. Every two weeks we also meet our supervisors, and their comments go straight into the following week's plan.

All our work lives in a shared GitHub repository. Changes go in through pull requests and are looked at before they are merged, so the main branch always shows the current state of the project. Between 6 November and 6 December 2026, 27 pull requests were merged this way.

Since the modules only talk to each other through agreed interface definitions, everyone can develop their part in parallel on mock data and change their own plan from week to week without waiting for the others. This is the same iterative prototyping idea we described in the first report (Section 5.1), based on the Design Science Research Methodology.

### Increments

The five phases from the first progress report (Table 5.1) now serve as our increments. What closes each one is a working result, not a finished document. Table 1.1 shows the weeks of the first plan and where each increment stands now.

**Table 1.1 – Increments: first plan and current status**

| Increment | First plan (weeks) | Working result that closes it | Current status |
|---|---|---|---|
| P1 – Requirements and contracts | 1–3 | Hardware list, interface definitions, data downloaded | Hardware list and Eindhoven data done; interface definitions partly defined |
| P2 – Independent prototypes | 4–6 | Each layer runs alone on mock data | First 3D view of Eindhoven built; the other modules follow in ESC 492 |
| P3 – End-to-end (desk) | 7–9 | Whole chain runs on recorded data | Planned for ESC 492 |
| P4 – Hardware and field | 10–12 | Live single-camera detection on campus, shown on the map | Planned for ESC 492, after the hardware arrives |
| P5 – Final | 13–14 | Report, presentation, demo | ESC 491 closes with the final report and presentation; the demo is part of ESC 492 |

Table 1.1 shows that most of the first increment was completed in ESC 491, while the increments that need the integrated software or the hardware are carried into ESC 492.

We treat the planned weeks as targets that we revisit at our weekly meetings, not as fixed gates. The dates we cannot move, such as the report deadlines, the hardware request accepted by our supervisors (₺10,088, November 2026) and the final presentation, are listed as milestones in Section 1.5. The Gantt chart in Section 1.7 shows where we actually stand.

### Why not Waterfall

Waterfall works well when the requirements are known at the start and each stage can be finished before the next one begins. That was simply not our situation. In the first months of the project:

- our hardware scope changed four times between 28 October and 2 November, going from four Jetson-based nodes on masts to a single fixed PoE IP camera with all processing done on a laptop;
- the pilot region stayed open until 3 December, when we chose Eindhoven, even though the first plan expected the region's data to be downloaded in weeks 1–3;
- the role of the Wi-Fi receiver in the threat score was revised twice, on 12 November and again on 3 December;
- the 3D view of the pilot region was first planned in Gazebo; in early December we built a browser-based Three.js proof of concept instead, and the model will now be transferred to Gazebo for the ESC 491 Final Report. In ESC 492 it will be extended with PX4 and ROS 2 and will replace Three.js as the primary simulation platform (Section 4.3.3).

With Waterfall, every one of these changes would have reopened a stage we had already closed and forced us to redo the plan. Working in weekly cycles, we could adjust only the tasks that were affected at the next meeting and keep going with everything else.

### How we adapted Agile

We do not follow full Scrum, because it assumes a team working on the product full time. All five of us work on this project alongside other courses, each with their own exams and projects. Daily stand-ups, separate sprint planning and review meetings, or a dedicated product owner would cost us more time than they would save in a team of our size, so the weekly meeting covers these roles instead.

Two things in the course are not flexible, and we plan around them. The report deadlines and the final presentation are fixed. The hardware also had to be requested as one accepted list and then delivered, so the field tests cannot start until it arrives (Section 1.4).
## 1.2 Project deliverables

For the ESC 491 term, we focused on getting the core design and planning right before moving on to physical assembly and outdoor tests. We looked at existing UAV detection and tracking methods, compared different hardware and software options to pick the best components for our setup, and drew component diagrams to show how everything connects. Along with writing our design report, researching object detection datasets, and uploading our diagrams to GitHub, we also built a 3D map of Eindhoven using Three.js to visualize and test our mapping approach early on.

### ESC 491 Deliverables
* **Design Report:** A technical report where we explain the overall system architecture, our component selections, and why we made our initial design choices.
* **Literature Research:** A look into existing UAV/CUAS detection, tracking, and mapping approaches that helped us decide how to structure our own workflow.
* **System & Component Diagrams:** Component and data-flow diagrams showing how our software and hardware modules connect, all saved in our GitHub repository.
* **3D Mapping Prototype:** A working 3D model of the Eindhoven area built with Three.js that lets us test and visualize our coordinate and mapping setup.
* **Initial Gazebo Map:** A first Gazebo version of the Eindhoven model with terrain and buildings, to be presented with screenshots in the ESC 491 Final Report.
* **Object Detection Dataset Research:** An evaluation of available datasets to find the best image data for training and testing our detection models.

### ESC 492 Deliverables
* **Integrated Source Code:** The complete codebase that connects our image processing, Wi-Fi detection module, and the 3D mapping interface into one working system.
* **Gazebo Simulation Environment:** The initial Gazebo map extended into a full Gazebo Harmonic environment for physics-based simulation with PX4 and ROS 2 (Section 4.3.3).
* **Dataset & Source Catalogue:** An organized catalogue of the datasets and data sources we use to train, benchmark, and validate our real-time detection models.
* **Campus Demo / Testbed:** A working physical prototype that we will set up and test outdoors in our designated area on campus.
* **Final Report & Presentation:** Our final graduation report covering all test results and system evaluations, along with our final defense presentation.

## 1.3 Project responsibilities

To keep our workflow organized and avoid overlapping work, we divided the system into distinct modules based on our current single-camera setup. Rather than relying on heavy onboard hardware like a Jetson or running a local LLM, everything runs on a standard laptop connected via ROS 2, where the camera provides the drone's bearing and the ESP32 receiver estimates its range via RSSI. Each team member is responsible for building and testing their assigned module while also helping out with calibration, data preparation, and system integration.

**Table 1.3 – Project responsibilities**

| Team Member | Primary Responsibility (Module/Layer) | Secondary Task |
| :--- | :--- | :--- |
| **Yaren Duyan** | Builds the world model, risk grid and safe routing, and the simulation environment. In ESC 491: a Three.js proof of concept of Eindhoven and an initial Gazebo version of the map for the Final Report. In ESC 492: the risk grid and routing module, and the full Gazebo Harmonic environment with PX4 and ROS 2.| Prepares spatial geodata for the Eindhoven environment, validates the terrain model against AHN and 3DBAG, and runs the Monte Carlo evaluation with Yağız Akkaya in ESC 492. |
| **Aydan Doğan** | Handles the camera detection layer, using YOLO for visual object detection and target tracking in camera frames, and passes the drone's pixel box to the fusion module, which converts it into a bearing. | Works on camera calibration using OpenCV and evaluates datasets to improve detection accuracy. |
| **Adil Mert İş** | Develops the RF detection and range model by capturing 2.4 GHz Wi-Fi packets via the ESP32 receiver and converting RSSI values into distance estimates. | Sets up the ESP32 receiver hardware on-site and runs field calibration tests to tune signal loss parameters. |
| **Mert Gökalp** | Owns the tracking and sensor fusion layer (Kalman filter), threat scoring, and the C2 operator interface built with Three.js and milsymbol.js. | Leads end-to-end ROS 2 integration across all software modules and tests real-time UI visualization updates. |
| **Yağız Akkaya** | Implements the decision and recommendation engine, combining deterministic doctrine rules with a cloud LLM API and RAG for cited explanations. | Manages technical documentation and runs Monte Carlo simulation scenarios to evaluate system performance. |

Table 1.3 shows that each member owns one module of the system and also takes on a supporting task, so that calibration, data preparation, integration and evaluation are shared across the team.

## 1.4 Assumptions, dependencies, and constraints

To keep our project realistic, we clearly defined the limits of our prototype from the start. Since we are working with a student budget, a two-semester timeline, and an outdoor ~15 m × 17 m campus area instead of a real 1.5 km airport, we had to keep our design practical. That is why we chose a single-camera and Wi-Fi setup and scaled our campus tests to match the Eindhoven airport scenario. The three tables below list our main assumptions, task dependencies, and project constraints, along with the reasons behind each one.

### Assumptions

**Table 1.4.1 – Assumptions**

| Assumption | Justification |
| :--- | :--- |
| **Single fixed camera setup** | Using one stationary camera avoids the synchronization complexity and hardware cost of multi-camera triangulation while providing accurate bearing angles. |
| **Calibrated RSSI path-loss model** | The drone's range is estimated from the ESP32 RSSI with a log-distance model whose parameters (RSSI₀, n) are fitted in the demo area. Combined with the camera's azimuth and elevation, this gives a 3D position without assuming a flight height or drone size (team decision of 8 December 2026, Section 4.4.5). |
| **15–20 m active detection zone** | Fits the physical limits of our campus test area and matches the camera's calibrated focal length for reliable visual tracking. |
| **Single target in daylight** | Reduces the need for infrared/night-vision sensors and multi-target data association algorithms during the initial prototype phase. |
| **Cooperative 2.4 GHz Wi-Fi signal for confirmation and ranging** | In the physical demo, the mock drone carries an ESP32 transmitter so the receiver can confirm RF presence and estimate range via RSSI. |
| **Centralized processing on a standard laptop** | Running all ROS 2 nodes on one laptop removes the need for onboard compute hardware (such as a Jetson) and simplifies real-time debugging during live tests. |
| **Success criteria agreed before field testing** | Defining clear position error and detection thresholds before field testing ensures objective validation of the prototype. The thresholds that are still marked "to be agreed" in Section 4.6 will be set with our supervisors at the start of ESC 492, before the campus tests begin. |
| **Campus-to-Eindhoven scaling (s = 100, k = 10)** | Scales our 15 m campus demo tracks up to the 1.5 km Eindhoven airport grid (s = 100) inside the simulation environment (Three.js and an initial Gazebo map in ESC 491, the full Gazebo environment in ESC 492) while keeping simulated drone speeds realistic at 10 m/s (k = 10). |

Table 1.4.1 shows that our assumptions keep the prototype simple enough to build within two terms: one fixed camera, one cooperative target in daylight and all processing on one laptop, while the calibrated RSSI model and the scaling factors connect the campus tests to the Eindhoven scenario.

### Dependencies

**Table 1.4.2 – Dependencies**

| Dependency | Justification |
| :--- | :--- |
| **Hardware delivery → Field calibration and testing** | Physical sensor measurements, camera chessboard calibration, and RSSI path-loss fitting cannot begin until the camera and ESP32 modules arrive. |
| **Module interface definitions → ROS 2 integration** | Agreed topic and message schemas between detection, tracking, and the C2 UI are required so team members can develop in parallel and merge cleanly. |
| **Eindhoven geodata → Risk grid and routing** | Accurate terrain (AHN 0.5 m), building heights, and restricted zone masks must be processed before risk scores and safe paths can be computed. |
| **Cloud LLM API availability → Doctrine explanations** | The decision support module relies on external API access to generate cited doctrine explanations, falling back to deterministic templates if offline. |

Table 1.4.2 shows that two dependencies set the order of our work: the interface definitions must be agreed before the modules can be integrated, and the field calibration cannot start until the hardware arrives.

### Constraints

**Table 1.4.3 – Constraints**

| Constraint | Justification |
| :--- | :--- |
| **Total hardware budget of ₺10,088** | Limits sensor selection to cost-effective off-the-shelf components (a single PoE IP camera and ESP32 boards) rather than expensive radar or LiDAR units. |
| **Demo area dimensions (~15 m × 17 m, next to Academic Hall 1)** | Restricts physical flight paths to a small, controlled outdoor area, requiring spatial and temporal scaling in the simulation environment to simulate real airport airspaces. |
| **Flight and campus area permissions** | Test flights on campus require prior approval and strict safety boundaries to protect equipment and people in the area. |
| **Academic semester timeline** | Limits ESC 491 to research, design and first prototypes, with the integrated working system planned for ESC 492; advanced features such as swarm tracking or D* Lite replanning are treated as extensions. |
| **Gaps in open airport security data** | Official military/airport blind-spot maps and restricted zone boundaries are classified, requiring us to use public OpenStreetMap data and a 3 km runway buffer assumption. |

Table 1.4.3 shows that the budget, the size of the demo area and the structure of the two terms are the main limits on our design, which is why ESC 491 covers the design and first prototypes and the integrated system follows in ESC 492.
