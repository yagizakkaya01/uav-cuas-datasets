# 6. Project Management

**Owners:** Mert Gökalp, Adil Mert İş

## 6.1 Project management type

We manage the project with an Agile approach. It is loosely based on Scrum, but adapted to a team of five students who also follow other courses. In practice this means we plan and review our work week by week, and we build the system in small pieces, each of which should end with something we can actually run and show.

### How a week works

Every week we hold a short in-person meeting. Each of us shows what they managed to get working since the last meeting, and together we decide what comes next. Every two weeks we also meet our supervisors, and their comments go straight into the following week's plan.

All our work lives in a shared GitHub repository. Changes go in through pull requests and are looked at before they are merged, so the main branch always shows the current state of the project. Between 6 November and 6 December 2026, 27 pull requests were merged this way.

Since the modules only talk to each other through agreed interface definitions, everyone can develop their part in parallel on mock data and change their own plan from week to week without waiting for the others. This fits the iterative build-and-evaluate cycle of the Design Science Research Methodology that the project follows (Section 5.1).

### Increments

The five phases from the first progress report (Table 5.1 of that report) serve as our increments. What closes each one is a working result, not a finished document. Table 6.1 shows the weeks of the first plan and where each increment stands at the end of ESC 491.

**Table 6.1.** Increments: first plan and current status.

| Increment | First plan (weeks) | Working result that closes it | Current status |
|---|---|---|---|
| P1 – Requirements and contracts | 1–3 | Hardware list, interface definitions, data downloaded | Hardware list and Eindhoven data done; interface definitions partly defined |
| P2 – Independent prototypes | 4–6 | Each layer runs alone on mock data | 3D views of Eindhoven built in Three.js and a first Gazebo map completed (Section 8.4); the other modules follow in ESC 492 |
| P3 – End-to-end (desk) | 7–9 | Whole chain runs on recorded data | Planned for ESC 492 |
| P4 – Hardware and field | 10–12 | Live single-camera detection on campus, shown on the map | Planned for ESC 492, after the hardware arrives |
| P5 – Final | 13–14 | Report, presentation, demo | ESC 491 closes with this report and the presentation; the demo is part of ESC 492 |

Table 6.1 shows that most of the first increment was completed in ESC 491, while the increments that need the integrated software or the hardware are carried into ESC 492.

We treat the planned weeks as targets that we revisit at our weekly meetings, not as fixed gates. The dates we cannot move, such as the report deadlines, the hardware request accepted by our supervisors (₺10,088, November 2026) and the final presentation, are listed as milestones in Section 6.5. The Gantt chart in Section 6.7 shows where we actually stand.

### Why not Waterfall

Waterfall works well when the requirements are known at the start and each stage can be finished before the next one begins. That was simply not our situation. During ESC 491:

- our hardware scope changed four times between 28 October and 2 November, going from four Jetson-based nodes on masts to a single fixed PoE IP camera with all processing done on a laptop;
- the pilot region stayed open until 3 December, when we chose Eindhoven, even though the first plan expected the region's data to be downloaded in weeks 1–3;
- the role of the Wi-Fi receiver in the threat score was revised twice, on 12 November and again on 3 December;
- the 3D view of the pilot region was first planned in Gazebo; in early December we built a browser-based Three.js proof of concept instead, and the model was then transferred to Gazebo, where a first map was completed on 27 December (Section 8.4). In ESC 492 it will be extended with PX4 and ROS 2 and will replace Three.js as the primary simulation platform (Section 7.3.3).

With Waterfall, every one of these changes would have reopened a stage we had already closed and forced us to redo the plan. Working in weekly cycles, we could adjust only the tasks that were affected at the next meeting and keep going with everything else.

### How we adapted Agile

We do not follow full Scrum, because it assumes a team working on the product full time. All five of us work on this project alongside other courses, each with their own exams and projects. Daily stand-ups, separate sprint planning and review meetings, or a dedicated product owner would cost us more time than they would save in a team of our size, so the weekly meeting covers these roles instead.

Two things in the course are not flexible, and we plan around them. The report deadlines and the final presentation are fixed. The hardware also had to be requested as one accepted list and then delivered, so the field tests cannot start until it arrives (Section 6.4).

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

## 6.5 Milestones

Table 6.5 lists our milestones for both terms. The "planned" column comes from the first task plan we agreed on 15 October 2026, where week 1 is the last week of September. Since we work in an Agile way (Section 6.1), we see these planned weeks as targets rather than fixed dates: when a milestone slips, we agree on a new target at the weekly meeting and update the Gantt chart in Section 6.7.

**Table 6.5.** Milestones.

| # | Milestone | Planned (first plan) | Actual date / status |
|---|---|---|---|
| | ***ESC 491*** | | |
| M1 | Proposal revised after the first supervisor meeting | – | Done, 1 October 2026 |
| M2 | Task distribution and 14-week plan agreed | – | Done, 15 October 2026 |
| M3 | Hardware list accepted by the supervisors (₺10,088) | Week 3 | Done, early November 2026 |
| M4 | First progress report submitted | Week 8 | Done, 15 November 2026 |
| M5 | Pilot region chosen: Eindhoven (EHEH) | Weeks 1–3 (data download) | Done, 3 December 2026 |
| M6 | Interface definitions between the modules | Week 3 | Partly defined – to be completed at the start of ESC 492 (Section 6.8) |
| M7 | Second progress report submitted | – | Done, 27 December 2026 |
| M8 | Final report (ESC 491) | Week 14 | Due 2 January 2027 (this report) |
| M9 | Final presentation (ESC 491) | Week 14 | Planned for 7 January 2027 |
| | ***ESC 492*** | | |
| M10 | Every module runs on its own with mock data | Week 6 | Moved to ESC 492 – 3D views in Three.js and a first Gazebo map exist |
| M11 | Hardware delivered | – | Ordered; expected in ESC 492 |
| M12 | Whole chain runs end-to-end on recorded data (desk) | Week 9 | Moved to ESC 492 |
| M13 | Campus demo: live single-camera detection shown on the map | Week 12 | Moved to ESC 492, after M11 |
| M14 | Final report and presentation (ESC 492) | – | Date not yet announced |

### Progress against the first plan

As Table 6.5 shows, M1–M5 and M7 are done, M6 is partly done, M8 and M9 close ESC 491, and M10–M14 are planned for ESC 492.

Six milestones are already behind us, and the remaining ones are planned with what we have learned so far. Some of them took longer than the first plan expected. In most cases this was because we took the time to make a decision properly, and those decisions shaped the project for the better (Section 6.1).

The hardware list (M3) was accepted in early November rather than in week 3. Between 28 October and 2 November we refined the scope together with our supervisors, from four Jetson-based nodes to a single fixed PoE IP camera with processing on a laptop. This gave us a setup that is affordable, realistic to build, and fits the demo area. Choosing the pilot region (M5) also took longer than planned: instead of picking a region early, we prepared and tested four candidates and chose Eindhoven on 3 December, based on the data we could actually access and verify.

We decided to write the interface definitions (M6) once the decisions they depend on were settled, such as the role of the Wi-Fi receiver, which was settled in early December. This way the interfaces describe the system we are really building. They are now partly defined, and completing them is the first step of ESC 492, before the modules are developed and integrated.

Running every module on its own with mock data (M10) does not need the hardware, so it can start at the beginning of ESC 492. The hardware has been ordered but has not arrived yet; it is needed for the on-site calibration and the campus demo (M13). In line with the deliverables in Section 6.2, the integrated end-to-end run (M12) and the campus demo (M13) are planned for ESC 492. In ESC 491 we focused on a solid design, the research behind it and the first prototypes, and we close the term with this report and the presentation (M8, M9).

## 6.6 Activity diagram

Figure 6.6 shows how we run the project, from the first proposal to the end of ESC 492, as a UML activity diagram. It describes our way of working rather than the system itself; the components of the system and the methods used to build them are described in Section 5.3.

![](./project-activity.png)

**Figure 6.6.** Project process activity diagram.

We started by revising the proposal and agreeing on a task plan. Next we defined the requirements and the hardware scope, and refined that scope together with our supervisors until the hardware list was accepted and could be ordered. Once we had chosen the pilot region and started the interface definitions, the modules could be developed in parallel by their owners. The figure shows this as five parallel branches, because the fusion, the threat score and the C2 map are one branch owned by the same member. The bars in the figure mark where the work splits into these parallel branches and where it comes together again.

Every week we meet as a team, and every two weeks we also meet our supervisors. When the scope or the design changes, we update the interface definitions and the affected tasks before the next iteration begins. This loop is the core of our Agile approach (Section 6.1), and it continues until the end of the term. ESC 491 then closes with the second progress report, the final report and the presentation.

In ESC 492 we keep working in the same weekly cycles until every module runs on mock data. After that, the whole chain is integrated and tested at the desk on recorded data. When the hardware is available, we calibrate the camera and the ESP32 RSSI model in the demo area and run the campus demo with the mock drone, repeating the tests until the acceptance criteria in Section 7.6 are met. The project ends with the ESC 492 final report and presentation.

## 1.7 Gantt chart

Figure 1.7 shows how our work in ESC 491 was spread over the term, week by week, from the start of the semester on 28 September 2026 to the final presentation. The upper part shows the tasks we did together as a team, and the lower part shows the work each of us did on their own part of the system. The work planned for ESC 492 is shown in the task allocation chart in Section 1.8.

![Figure 1.7 – Gantt chart for ESC 491](gantt.png)

**Figure 1.7 – Gantt chart for ESC 491**

Solid bars are periods whose dates are recorded in our repository. Much of our research, however, does not leave a dated trace until its result is uploaded, so for these tasks we know when the work was finished but not exactly when it started. We show them as lighter, dashed bars and give their periods as approximate. The diamonds mark milestones and deadlines (Section 1.5), and the dashed red line marks where we stood on 27 December 2026. Each member's rows include the sections they wrote for the first and second progress reports.

The first half of the term was mostly shared work. After revising the proposal and agreeing on a task plan, we prepared and tested proposals for four candidate pilot regions and wrote the first progress report, while Yağız worked out the hardware scope and list together with our supervisors. Comparing the regions turned out to take longer than the proposals themselves, and the discussion continued until we chose Eindhoven on 3 December. Alongside these, everyone carried out literature and data-source research for their own part: the doctrine corpus, the literature review, the system diagrams and the system requirements.

In the second half of the term the focus moved to the individual modules. Each of us researched the methods and tools for our own part: tracking and the C2 link, the camera detection pipeline and the drone detection datasets it will be trained on, the Wi-Fi receiver and ROS 2, and the simulation environment, including a first Gazebo world builder that will be used to prepare the initial Gazebo map for the ESC 491 Final Report and developed further in ESC 492. Once Eindhoven had been chosen, we also prepared the data for the pilot region. This research led to concrete results, such as the selected YOLO training datasets, the first Three.js 3D views of the pilot region and the decision on how the drone's position will be estimated (8 December).

The hardware was ordered after the list had been accepted and is still on its way, so the work that needs it is planned for ESC 492. We close ESC 491 with the second progress report (27 December), the final report (2 January 2027) and the final presentation (7 January 2027).


## 1.8 Task allocation chart

Figures 1.8a and 1.8b show how the work is divided between us and how the tasks depend on each other: Figure 1.8a covers ESC 491 and Figure 1.8b covers ESC 492. The ESC 491 tasks that the work in ESC 492 builds on are repeated in Figure 1.8b as dashed boxes. Each box is one task, with its owner, its duration and a letter we use to refer to it. The colour shows who owns the task, and boxes with two colours are shared by two members. An arrow means that a task has to be finished before the next one can start. Finished tasks are marked with a tick and show their real duration; for the open tasks we give our current estimate (est.), which we will revise as the work goes on.

![Figure 1.8a – Task allocation chart, ESC 491](task-network-esc491.png)

**Figure 1.8a – Task allocation chart, ESC 491 (Fall 2026)**

![Figure 1.8b – Task allocation chart, ESC 492](task-network-esc492.png)

**Figure 1.8b – Task allocation chart, ESC 492 (Spring 2027)**

The chart follows the deliverables in Section 1.2, the responsibilities in Section 1.3 and the dependencies in Section 1.4. In ESC 491 much of the work was shared: the planning, the literature research, the comparison and choice of the pilot region, and the reports. Some tasks were led by one member: Yağız worked out the hardware scope and list together with our supervisors (C), Aydan researched the drone detection datasets the camera model will be trained on (Z), and once Eindhoven had been chosen, Yaren built the first 3D mapping prototype of the region in Three.js (X). The interface definitions (I) are the link between the two terms. Once they are completed, the four modules (camera detection, the ESP32 receiver, the risk grid and 3D world model, and the decision engine) can be developed in parallel by their owners.

In parallel, Yaren completes the adaptation of the Eindhoven model to Gazebo (T): the initial Gazebo map, prepared for the ESC 491 Final Report, is extended with PX4 and ROS 2 and becomes the main platform for physics-based simulation. The camera detection (L) builds on Aydan's dataset research. The fusion and threat score (P) needs the outputs of the camera and the ESP32 receiver, and the C2 interface and ROS 2 integration (Q) brings all modules together at the desk. The on-site calibration (R) is the only task that depends on the hardware delivery (H). The campus demo (S) therefore needs both the integrated system and the calibrated sensors, and the Monte Carlo evaluation (U) runs on the integrated system and the Gazebo environment in parallel with it. Together with the dataset and source catalogue (Y), they feed into the ESC 492 final report.

We do not expect the hardware to arrive before the end of ESC 491, so everything that needs it is planned for ESC 492. With our current estimates, the longest chain of tasks in ESC 492 (camera or ESP32 module → fusion → integration → campus demo → final report) takes about 12 weeks. Together with finishing the interface definitions (I, about a week) at the start of the term, this becomes about 13 weeks, which leaves around one week of margin in a 14-week term. Because the calibration (R) takes about a week and has to be finished before the campus demo starts, the hardware should arrive by roughly week 8 of ESC 492 for this plan to hold.

**Table 1.8 – Tasks, owners, durations and dependencies**

| ID | Task | Owner | Duration | Depends on |
|---|---|---|---|---|
| A | Proposal revision | All | 0.5 wk (done) | – |
| B | Task distribution and plan | All | 2 wk (done) | A |
| C | Hardware scope and list (with the supervisors) | Yağız Akkaya | 1.5 wk (done) | B |
| D | Pilot-region proposals and data tests | All | 3 wk (done) | B |
| E | Computational model and design review | Yağız Akkaya | 0.5 wk (done) | B |
| W | Literature research | All | 6 wk (done) | B |
| Z | Drone detection dataset research (YOLO) | Aydan Doğan | 1.5 wk (done) | W |
| F | First progress report | All | 2 wk (done) | C, D, E, W |
| G | Pilot-region comparison and decision (Eindhoven) | All | 5.5 wk (done) | B |
| X | 3D mapping prototype of Eindhoven (Three.js) | Yaren Duyan | 1 wk (done) | G |
| I | Interface definitions | Mert Gökalp, Adil Mert İş | 1 wk est. | G, E |
| J | Second progress report | All | 3.5 wk | F, G |
| K | Final report and presentation (ESC 491) | All | 1.5 wk | J |
| H | Hardware delivery (expected in ESC 492) | All | date open | C |
| L | Camera detection and tracking (YOLO) | Aydan Doğan | 3 wk est. | I, Z |
| M | ESP32 receiver and RSSI range model | Adil Mert İş | 3 wk est. | I |
| N | Risk grid, routing and 3D world model | Yaren Duyan | 3 wk est. | I, X |
| O | Decision engine and doctrine RAG | Yağız Akkaya | 3 wk est. | I |
| P | Fusion (Kalman) and threat score | Mert Gökalp | 2 wk est. | L, M |
| Q | C2 interface and ROS 2 integration (desk run) | Mert Gökalp | 3 wk est. | P, N, O |
| R | Camera and RSSI calibration on site | Aydan Doğan, Adil Mert İş | 1 wk est. | H, L, M |
| S | Campus demo / testbed with the mock drone | All | 2 wk est. | Q, R |
| T | Adapt the Eindhoven model to Gazebo (PX4, ROS 2) | Yaren Duyan | 3 wk est. | X |
| U | Monte Carlo simulation evaluation | Yağız Akkaya, Yaren Duyan | 2 wk est. | Q, T |
| Y | Dataset and source catalogue | All | 2 wk est. | Z, L |
| V | Final report and presentation (ESC 492) | All | 2 wk est. | S, U, Y |

Table 1.8 shows that ten of the thirteen ESC 491 tasks are finished: the second progress report (J) is being completed, the interface definitions (I) are partly defined, and the final ESC 491 report and presentation (K) are still open. The ESC 492 work is shared among all five members, and the longest chain of tasks runs through the camera and ESP32 modules, the fusion and integration tasks (P, Q) and the campus demo (S).
