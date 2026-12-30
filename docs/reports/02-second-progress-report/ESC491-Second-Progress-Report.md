<div class="cover">

<p class="logo"><img src="figures/metu-ncc-seal.png" alt="METU Northern Cyprus Campus logo" width="190"></p>

<p class="uni">MIDDLE EAST TECHNICAL UNIVERSITY<br>NORTHERN CYPRUS CAMPUS</p>

<p class="course">ESC 491 Multidisciplinary Engineering<br>System Design</p>

<p class="title">UAV Threat Map and Decision Support System</p>
<p class="subtitle">Second Progress Report</p>

<p class="members">Adil Mert İş<br>Aydan Doğan<br>Mert Gökalp<br>Yağız Akkaya<br>Yaren Duyan</p>

<p class="date">December 2026</p>

</div>

## Table of contents

- [Overview (Executive Summary)](#overview-executive-summary)
- [Introduction](#introduction)
- [1 Project Management](#1-project-management)
  - [1.1 Project management type](#11-project-management-type)
  - [1.2 Project deliverables](#12-project-deliverables)
  - [1.3 Project responsibilities](#13-project-responsibilities)
  - [1.4 Assumptions, dependencies, and constraints](#14-assumptions-dependencies-and-constraints)
  - [1.5 Milestones](#15-milestones)
  - [1.6 Activity diagram](#16-activity-diagram)
  - [1.7 Gantt chart](#17-gantt-chart)
  - [1.8 Task allocation chart](#18-task-allocation-chart)
- [2 Standards in Engineering](#2-standards-in-engineering)
  - [2.1 IEEE 802.11 (Wireless LAN)](#21-ieee-80211-wireless-lan)
  - [2.2 MIL-STD-2525D / NATO APP-6D (Military Symbology)](#22-mil-std-2525d--nato-app-6d-military-symbology)
  - [2.3 Summary](#23-summary)
- [3 Modular Design](#3-modular-design)
  - [3.1 System components](#31-system-components)
  - [3.2 Visual detection and tracking component](#32-visual-detection-and-tracking-component)
  - [3.3 Justification](#33-justification)
- [4 Evaluation Methods](#4-evaluation-methods)
  - [4.1 Evaluation Strategy](#41-evaluation-strategy)
  - [4.2 Physical Test Bed](#42-physical-test-bed)
  - [4.3 Computer Simulation](#43-computer-simulation)
  - [4.4 Analytical Models](#44-analytical-models)
  - [4.5 Emulator-Based Evaluation](#45-emulator-based-evaluation)
  - [4.6 Evaluation Metrics and Acceptance Criteria](#46-evaluation-metrics-and-acceptance-criteria)
  - [4.7 Evaluation Limitations](#47-evaluation-limitations)
- [5 Conclusion](#5-conclusion)
  - [5.1 Progress so far](#51-progress-so-far)
  - [5.2 Difficulties faced](#52-difficulties-faced)
  - [5.3 Retrospective](#53-retrospective)
  - [5.4 Next steps](#54-next-steps)
- [References](#references)
- [Appendix A – Construction of the Eindhoven 3D Geospatial Model](#appendix-a--construction-of-the-eindhoven-3d-geospatial-model)
  - [A.1 Extent of the pilot region and model size](#a1-extent-of-the-pilot-region-and-model-size)
  - [A.2 Coordinate reference system](#a2-coordinate-reference-system)
  - [A.3 Data processing steps](#a3-data-processing-steps)
  - [A.4 Differences between the earlier and current 3D proof of concept](#a4-differences-between-the-earlier-and-current-3d-proof-of-concept)
  - [A.5 Technical problems and solutions](#a5-technical-problems-and-solutions)
- [Appendix B – Preliminary Tests of the Simulation Tools and the 3D Proof of Concept](#appendix-b--preliminary-tests-of-the-simulation-tools-and-the-3d-proof-of-concept)
  - [B.1 Work carried out with Three.js](#b1-work-carried-out-with-threejs)
  - [B.2 Status of PX4, ROS 2 and Rosbridge](#b2-status-of-px4-ros-2-and-rosbridge)
  - [B.3 System Dashboard and verification tests](#b3-system-dashboard-and-verification-tests)
  - [B.4 Further results of the preliminary technical validation](#b4-further-results-of-the-preliminary-technical-validation)

# Overview (Executive Summary)

This report presents the second stage of the UAV Threat Map and Decision Support System, the ESC 491 project of a team of four Computer Engineering students and one Electrical and Electronics Engineering student. The first progress report explained the problem, reviewed the literature, set out the requirements and proposed a design. This report moves from that design to the plan for building and testing it.

The report first describes how the project is managed. We work in an adapted Agile way, and this part sets out the deliverables of both terms, the responsibilities of each member, the assumptions, dependencies and constraints, and the milestones, together with an activity diagram, a Gantt chart and a task allocation chart. It then presents the two engineering standards the system follows: IEEE 802.11 for the Wi-Fi link between the mock drone and the receiver, and MIL-STD-2525D / NATO APP-6D for the symbols on the operator's map. The modular design follows, with the six software components of the system and a closer look at how the visual detection and tracking component is divided into modules. The last part explains how the system will be evaluated, by combining a physical test bed on campus, computer simulation in a model of the Eindhoven pilot region, analytical models and emulator-based tests, with clear metrics and acceptance criteria. The report closes with the progress made this term, the difficulties we faced and our plans for ESC 492.

# Introduction

When we submitted the first progress report, several important questions were still open. We had not yet chosen the pilot region, the drone's position was going to be estimated from an assumed flight height, and the hardware list had only just been accepted. Over the second half of the term we settled most of these questions. We chose Eindhoven Airport as the pilot region on 3 December, after comparing the data of all four candidates. On 8 December we changed the way the position is estimated: the camera now gives the direction of the drone and the range comes from the strength of its Wi-Fi signal, so no flight height or drone size has to be assumed. We also built a first 3D model of the Eindhoven region from real geospatial data, and the hardware has been ordered.

This second report builds on those decisions. Its aim is not to describe the system again, but to show how we are going to build it and how we will know that it works. Section 1 explains how we organise the work across the two terms and who is responsible for what. Section 2 presents the engineering standards we follow, and Section 3 shows how the system is divided into components and modules, and why. Section 4 describes the evaluation methods we will use in ESC 492, together with the metrics and acceptance criteria that the system will be judged against.

Because the hardware has not arrived yet, this term has been about research, data, design and first prototypes. The integrated system and the campus demonstration are planned for ESC 492, and the report says clearly which work has already been done and which is still planned.


# 1 Project Management

## 1.1 Project management type

We manage the project with an Agile approach. It is loosely based on Scrum, but adapted to a team of five students who also follow other courses. In practice this means we plan and review our work week by week, and we build the system in small pieces, each of which should end with something we can actually run and show.

### How a week works

Every week we hold a short in-person meeting. Each of us shows what they managed to get working since the last meeting, and together we decide what comes next. Every two weeks we also meet our supervisors, and their comments go straight into the following week's plan.

All our work lives in a shared GitHub repository. Changes go in through pull requests and are looked at before they are merged, so the main branch always shows the current state of the project. Between 6 November and 6 December 2026, 27 pull requests were merged this way.

Since the modules only talk to each other through agreed interface definitions, everyone can develop their part in parallel on mock data and change their own plan from week to week without waiting for the others. This is the same iterative prototyping idea we described in the first report (Section 5.1), based on the Design Science Research Methodology.

### Increments

The five phases from the first progress report (Table 5.1) now serve as our increments. What closes each one is a working result, not a finished document. Table 1.1 shows the weeks of the first plan and where each increment stands now.

**Table 1.1.** Increments: first plan and current status.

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

**Table 1.3.** Project responsibilities.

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

**Table 1.4.1.** Assumptions.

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

**Table 1.4.2.** Dependencies.

| Dependency | Justification |
| :--- | :--- |
| **Hardware delivery → Field calibration and testing** | Physical sensor measurements, camera chessboard calibration, and RSSI path-loss fitting cannot begin until the camera and ESP32 modules arrive. |
| **Module interface definitions → ROS 2 integration** | Agreed topic and message schemas between detection, tracking, and the C2 UI are required so team members can develop in parallel and merge cleanly. |
| **Eindhoven geodata → Risk grid and routing** | Accurate terrain (AHN 0.5 m), building heights, and restricted zone masks must be processed before risk scores and safe paths can be computed. |
| **Cloud LLM API availability → Doctrine explanations** | The decision support module relies on external API access to generate cited doctrine explanations, falling back to deterministic templates if offline. |

Table 1.4.2 shows that two dependencies set the order of our work: the interface definitions must be agreed before the modules can be integrated, and the field calibration cannot start until the hardware arrives.

### Constraints

**Table 1.4.3.** Constraints.

| Constraint | Justification |
| :--- | :--- |
| **Total hardware budget of ₺10,088** | Limits sensor selection to cost-effective off-the-shelf components (a single PoE IP camera and ESP32 boards) rather than expensive radar or LiDAR units. |
| **Demo area dimensions (~15 m × 17 m, next to Academic Hall 1)** | Restricts physical flight paths to a small, controlled outdoor area, requiring spatial and temporal scaling in the simulation environment to simulate real airport airspaces. |
| **Flight and campus area permissions** | Test flights on campus require prior approval and strict safety boundaries to protect equipment and people in the area. |
| **Academic semester timeline** | Limits ESC 491 to research, design and first prototypes, with the integrated working system planned for ESC 492; advanced features such as swarm tracking or D* Lite replanning are treated as extensions. |
| **Gaps in open airport security data** | Official military/airport blind-spot maps and restricted zone boundaries are classified, requiring us to use public OpenStreetMap data and a 3 km runway buffer assumption. |

Table 1.4.3 shows that the budget, the size of the demo area and the structure of the two terms are the main limits on our design, which is why ESC 491 covers the design and first prototypes and the integrated system follows in ESC 492.

## 1.5 Milestones

Table 1.5 lists our milestones for both terms. The "planned" column comes from the first task plan we agreed on 15 October 2026, where week 1 is the last week of September. Since we work in an Agile way (Section 1.1), we see these planned weeks as targets rather than fixed dates: when a milestone slips, we agree on a new target at the weekly meeting and update the Gantt chart in Section 1.7.

**Table 1.5.** Milestones.

| # | Milestone | Planned (first plan) | Actual date / status |
|---|---|---|---|
| | ***ESC 491*** | | |
| M1 | Proposal revised after the first supervisor meeting | – | Done, 1 October 2026 |
| M2 | Task distribution and 14-week plan agreed | – | Done, 15 October 2026 |
| M3 | Hardware list accepted by the supervisors (₺10,088) | Week 3 | Done, early November 2026 |
| M4 | First progress report submitted | Week 8 | Done, 15 November 2026 |
| M5 | Pilot region chosen: Eindhoven (EHEH) | Weeks 1–3 (data download) | Done, 3 December 2026 |
| M6 | Interface definitions between the modules | Week 3 | Partly defined – completion target to be agreed |
| M7 | Second progress report submitted | – | Due 27 December 2026 |
| M8 | Final report (ESC 491) | Week 14 | Due 2 January 2027 |
| M9 | Final presentation (ESC 491) | Week 14 | Planned for 7 January 2027 |
| | ***ESC 492*** | | |
| M10 | Every module runs on its own with mock data | Week 6 | Moved to ESC 492 – a first 3D view prototype exists |
| M11 | Hardware delivered | – | Ordered; expected in ESC 492 |
| M12 | Whole chain runs end-to-end on recorded data (desk) | Week 9 | Moved to ESC 492 |
| M13 | Campus demo: live single-camera detection shown on the map | Week 12 | Moved to ESC 492, after M11 |
| M14 | Final report and presentation (ESC 492) | – | Date not yet announced |

### Progress against the first plan

As Table 1.5 shows, M1–M5 are done, M6 is partly done, M7–M9 close ESC 491, and M10–M14 are planned for ESC 492.

Five milestones are already behind us, and the remaining ones are planned with what we have learned so far. Some of them took longer than the first plan expected. In most cases this was because we took the time to make a decision properly, and those decisions shaped the project for the better (Section 1.1).

The hardware list (M3) was accepted in early November rather than in week 3. Between 28 October and 2 November we refined the scope together with our supervisors, from four Jetson-based nodes to a single fixed PoE IP camera with processing on a laptop. This gave us a setup that is affordable, realistic to build, and fits the demo area. Choosing the pilot region (M5) also took longer than planned: instead of picking a region early, we prepared and tested four candidates and chose Eindhoven on 3 December, based on the data we could actually access and verify.

We decided to write the interface definitions (M6) once the decisions they depend on were settled, such as the role of the Wi-Fi receiver, which was settled in early December. This way the interfaces describe the system we are really building. They are now partly defined, and completing them is one of our next steps before the integrated system is developed.

Running every module on its own with mock data (M10) does not need the hardware, so it can start at the beginning of ESC 492. The hardware has been ordered but has not arrived yet; it is needed for the on-site calibration and the campus demo (M13). In line with the deliverables in Section 1.2, the integrated end-to-end run (M12) and the campus demo (M13) are planned for ESC 492. In ESC 491 we focus on a solid design, the research behind it and the first prototypes, and we close the term with the final report and presentation (M8, M9).

## 1.6 Activity diagram

Figure 1.6 shows how we run the project, from the first proposal to the end of ESC 492, as a UML activity diagram. It describes our way of working rather than the system itself; the components of the system and the data flow between them are shown in Section 3 (Figure 3.1).

![](figures/project-activity.png)

**Figure 1.6.** Project process activity diagram.

We started by revising the proposal and agreeing on a task plan. Next we defined the requirements and the hardware scope, and refined that scope together with our supervisors until the hardware list was accepted and could be ordered. Once we had chosen the pilot region and started the interface definitions, the five modules could be developed in parallel, each by its owner. The bars in the figure mark where the work splits into these parallel branches and where it comes together again.

Every week we meet as a team, and every two weeks we also meet our supervisors. When the scope or the design changes, we update the interface definitions and the affected tasks before the next iteration begins. This loop is the core of our Agile approach (Section 1.1), and it continues until the end of the term. ESC 491 then closes with the second progress report, the final report and the presentation.

In ESC 492 we keep working in the same weekly cycles until every module runs on mock data. After that, the whole chain is integrated and tested at the desk on recorded data. When the hardware is available, we calibrate the camera and the ESP32 RSSI model in the demo area and run the campus demo with the mock drone, repeating the tests until the acceptance criteria are met (first progress report, Table 5.2, and Section 4.6). The project ends with the ESC 492 final report and presentation.

## 1.7 Gantt chart

Figure 1.7 shows how our work in ESC 491 was spread over the term, week by week, from the start of the semester on 28 September 2026 to the final presentation. The upper part shows the tasks we did together as a team, and the lower part shows the work each of us did on their own part of the system. The work planned for ESC 492 is shown in the task allocation chart in Section 1.8.

![](figures/gantt.png)

**Figure 1.7.** Gantt chart for ESC 491.

Solid bars are periods whose dates are recorded in our repository. Much of our research, however, does not leave a dated trace until its result is uploaded, so for these tasks we know when the work was finished but not exactly when it started. We show them as lighter, dashed bars and give their periods as approximate. The diamonds mark milestones and deadlines (Section 1.5), and the dashed red line marks where we stood on 27 December 2026. Each member's rows include the sections they wrote for the first and second progress reports.

The first half of the term was mostly shared work. After revising the proposal and agreeing on a task plan, we prepared and tested proposals for four candidate pilot regions and wrote the first progress report, while Yağız worked out the hardware scope and list together with our supervisors. Comparing the regions turned out to take longer than the proposals themselves, and the discussion continued until we chose Eindhoven on 3 December. Alongside these, everyone carried out literature and data-source research for their own part: the doctrine corpus, the literature review, the system diagrams and the system requirements.

In the second half of the term the focus moved to the individual modules. Each of us researched the methods and tools for our own part: tracking and the C2 link, the camera detection pipeline and the drone detection datasets it will be trained on, the Wi-Fi receiver and ROS 2, and the simulation environment, including a first Gazebo world builder that will be used to prepare the initial Gazebo map for the ESC 491 Final Report and developed further in ESC 492. Once Eindhoven had been chosen, we also prepared the data for the pilot region. This research led to concrete results, such as the selected YOLO training datasets, the first Three.js 3D views of the pilot region and the decision on how the drone's position will be estimated (8 December).

The hardware was ordered after the list had been accepted and is still on its way, so the work that needs it is planned for ESC 492. We close ESC 491 with the second progress report (27 December), the final report (2 January 2027) and the final presentation (7 January 2027).

## 1.8 Task allocation chart

Figures 1.8a and 1.8b show how the work is divided between us and how the tasks depend on each other: Figure 1.8a covers ESC 491 and Figure 1.8b covers ESC 492. The ESC 491 tasks that the work in ESC 492 builds on are repeated in Figure 1.8b as dashed boxes. Each box is one task, with its owner, its duration and a letter we use to refer to it. The colour shows who owns the task, and boxes with two colours are shared by two members. An arrow means that a task has to be finished before the next one can start. Finished tasks are marked with a tick and show their real duration; for the open tasks we give our current estimate (est.), which we will revise as the work goes on.

![](figures/task-network-esc491.png)

**Figure 1.8a.** Task allocation chart, ESC 491 (Fall 2026).

![](figures/task-network-esc492.png)

**Figure 1.8b.** Task allocation chart, ESC 492 (Spring 2027).

The chart follows the deliverables in Section 1.2, the responsibilities in Section 1.3 and the dependencies in Section 1.4. In ESC 491 much of the work was shared: the planning, the literature research, the comparison and choice of the pilot region, and the reports. Some tasks were led by one member: Yağız worked out the hardware scope and list together with our supervisors (C), Aydan researched the drone detection datasets the camera model will be trained on (Z), and once Eindhoven had been chosen, Yaren built the first 3D mapping prototype of the region in Three.js (X). The interface definitions (I) are the link between the two terms. Once they are completed, the four modules (camera detection, the ESP32 receiver, the risk grid and 3D world model, and the decision engine) can be developed in parallel by their owners.

In parallel, Yaren completes the adaptation of the Eindhoven model to Gazebo (T): the initial Gazebo map, prepared for the ESC 491 Final Report, is extended with PX4 and ROS 2 and becomes the main platform for physics-based simulation. The camera detection (L) builds on Aydan's dataset research. The fusion and threat score (P) needs the outputs of the camera and the ESP32 receiver, and the C2 interface and ROS 2 integration (Q) brings all modules together at the desk. The on-site calibration (R) is the only task that depends on the hardware delivery (H). The campus demo (S) therefore needs both the integrated system and the calibrated sensors, and the Monte Carlo evaluation (U) runs on the integrated system and the Gazebo environment in parallel with it. Together with the dataset and source catalogue (Y), they feed into the ESC 492 final report.

We do not expect the hardware to arrive before the end of ESC 491, so everything that needs it is planned for ESC 492. With our current estimates, the longest chain of tasks in ESC 492 (camera or ESP32 module → fusion → integration → campus demo → final report) takes about 12 weeks. Together with finishing the interface definitions (I, about a week) at the start of the term, this becomes about 13 weeks, which leaves around one week of margin in a 14-week term. Because the calibration (R) takes about a week and has to be finished before the campus demo starts, the hardware should arrive by roughly week 8 of ESC 492 for this plan to hold.

**Table 1.8.** Tasks, owners, durations and dependencies.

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


# 2 Standards in Engineering

The project is in its design phase, so this section states which engineering standards the system will follow and why, rather than how each one is implemented in detail. Two standards were selected because they sit at the two ends of the processing chain: **IEEE 802.11**, which governs the wireless link that the sensing layer observes, and **MIL-STD-2525D / NATO APP-6D**, which governs how the result is shown to the operator. Both will be applied in the implementation work of ESC 492.

## 2.1 IEEE 802.11 (Wireless LAN)

**What it is.** IEEE 802.11 is the IEEE standard that specifies the medium access control (MAC) and physical layer (PHY) of wireless local area networks, commonly known as Wi-Fi [1]. The current consolidated edition is IEEE Std 802.11-2024, which incorporates the amendments published between 2021 and 2024 [1]. The standard is already used in drone-related systems close to ours: the broadcast Remote ID standards for unmanned aircraft let a drone send its identification and position over Bluetooth or IEEE 802.11 Wi-Fi (Wi-Fi Neighbor Awareness Networking under ASTM F3411, and Wi-Fi Beacon frames under the European ASD-STAN standard), so that receivers on the ground can read these frames [2]. Our ESP32 receiver works on the same principle of reading Wi-Fi frames sent from a drone, although it measures the mock drone's signal rather than decoding Remote ID messages.

**Where it is used in the project.** The wireless part of the system consists of two ESP32 boards. One is mounted on the 3D-printed mock drone and transmits in the 2.4 GHz band; the other is connected to the team laptop over USB and reads that Wi-Fi signal. The ESP32 supports IEEE 802.11b/g/n in the 2.4 GHz band and provides a promiscuous (sniffer) mode in which received frames are passed to the application [3], [4]. The receiver compares the signal it hears with a recording of the normal Wi-Fi background of the demo area, and the result is fused with the camera track (computational model, section 9.3). The receiver also measures the signal strength (RSSI), from which the drone's range is estimated (Section 4.4.5).

**Why it was chosen.**

- The mock drone's link and the receiver both use standard, low-cost hardware that implements IEEE 802.11, which fits the accepted budget.
- Following the standard means the receiver works with documented frame formats and channel definitions instead of a custom radio protocol, which keeps the design testable and repeatable.

**How the project will follow it.** The transmitter and receiver will operate only within the 2.4 GHz IEEE 802.11 band and modes supported by the ESP32 [3], and the receiver will rely on the standard frame structure when it measures the signal. The exact settings (channel, which frame types are counted, measurement window) will be fixed during implementation and documented with the test results.

## 2.2 MIL-STD-2525D / NATO APP-6D (Military Symbology)

**What it is.** MIL-STD-2525D, *Joint Military Symbology*, issued by the U.S. Department of Defense in June 2014, establishes the rules and requirements for developing and displaying joint military symbols [5]. Its NATO counterpart is APP-6, *NATO Joint Military Symbology*, ratified by NATO members through STANAG 2019; MIL-STD-2525D states that it implements STANAG 2019/APP-6 [5, Sec. 6.3]. In both, the frame shape and colour of a symbol show its identity, for example friend, hostile, neutral or unknown, and the symbol sets include unmanned aircraft [5].

**Where it is used in the project.** The command-and-control (C2) web map, owned by Mert Gökalp, will show every detected drone as a standard symbol instead of a custom icon. The symbols will be drawn with milsymbol.js, an open-source (MIT-licensed) JavaScript library that renders MIL-STD-2525 and APP-6 symbols [6].

Figure 2.1 shows how a drone would appear on the map with four example identities. The inner glyph marks an unmanned aircraft, and only the frame shape and colour change with the identity.

![](figures/uav-symbols.png)

**Figure 2.1.** Example MIL-STD-2525D unmanned aircraft symbols for the identities friend, unknown, suspect and hostile, generated with milsymbol.js [6]. Illustrative only; the symbols used in the C2 map will be fixed during implementation.

**Why it was chosen.**

- The system is meant to support an operator at an airfield or a military site. A symbol language that operators already know makes the map readable at a glance, without a project-specific legend.
- The standard separates identity from symbol type, so a drone's symbol can change from *unknown* to *hostile* as its threat level rises, which matches the threat-assessment layer of the design.
- An open, well-documented library already implements the standard, so following it adds little development effort.

**How the project will follow it.** Drone tracks, alerts and protected assets on the C2 map will use symbols defined by MIL-STD-2525D / APP-6D, generated through milsymbol.js. The mapping from threat level to symbol identity, and the list of symbols used, will be defined when the interface is implemented.

## 2.3 Summary

**Table 2.1.** Engineering standards followed in the project.

| Standard | Area | Module | Responsible | Status |
|---|---|---|---|---|
| IEEE 802.11 [1] | Wireless LAN (2.4 GHz Wi-Fi) | Wi-Fi sensing (ESP32 transmitter and receiver) | Adil Mert İş | Selected in design; applied in ESC 492 |
| MIL-STD-2525D / NATO APP-6D [5] | Military symbology | C2 map and alerts | Mert Gökalp | Selected in design; applied in ESC 492 |

Table 2.1 brings the two standards described in Sections 2.1 and 2.2 together in one place. Each row gives the standard, the engineering area it covers, the module of the system in which it is applied and the team member responsible for that module. IEEE 802.11 belongs to the sensing end of the processing chain: it governs the 2.4 GHz Wi-Fi link between the ESP32 transmitter on the mock drone and the ESP32 receiver connected to the laptop, and Adil Mert İş is responsible for it. MIL-STD-2525D / NATO APP-6D belongs to the display end: it defines the symbols with which drone tracks, alerts and protected assets are shown on the C2 map, and Mert Gökalp is responsible for it. The Status column shows that both standards were selected during the design work of ESC 491 and that neither has been implemented yet. In ESC 492, the exact Wi-Fi settings (channel, counted frame types and measurement window) and the mapping from threat level to symbol identity will be fixed during implementation and documented with the test results. The table therefore also shows, for each standard, which module and which team member will apply it in the next term.


# 3 Modular Design

The system is divided into six software components that run on the laptop and exchange data only through defined messages. Section 3.1 shows this division. Section 3.2 shows how one component, visual detection and tracking, is divided into modules, and Section 3.3 explains why it is divided this way.

## 3.1 System components

Figure 3.1 shows the components, the team member responsible for each and the messages between them. Each component is planned as a ROS 2 node [7], and the labels that start with a slash are ROS 2 topics. A component knows only the messages it receives and sends, not how the other components produce them. Each team member can therefore develop and test a component with recorded or mock messages before the other components are ready. The fusion, threat score and C2 subsystem of the first report is shown here as two components, because its two parts exchange data only through messages.

![](figures/component-diagram.png)

**Figure 3.1.** System component diagram.

The camera and Wi-Fi components send their outputs to the fusion and threat assessment component. This component sends tracks to the risk grid and routing component, threat-level changes to the knowledge base, and both to the decision support and C2 interface. The C2 interface collects the risk grid, the safe route and the cited recommendation, and it is the only component the operator uses.

## 3.2 Visual detection and tracking component

This component finds the mock drone in each camera frame and gives it an ID that stays the same from frame to frame. It has four runtime modules and one offline module (Figure 3.2, Table 3.1). The runtime modules run inside one ROS 2 node, because sending full-resolution frames between separate nodes 20 times per second would add copying and delay. Inside the node, each module is a separate class with one input and one output. This is the planned design, and its details may change during the implementation in ESC 492.

![](figures/module-diagram.png)

**Figure 3.2.** Modules of the visual detection and tracking component.

A frame passes through the four runtime modules in order, and only the publisher communicates with another component. The offline model build is connected to the runtime chain by a single file, the TensorRT engine, shown by the dashed arrow.

**Table 3.1.** Modules, inputs and outputs.

| Module | Input | Output | Design decision it hides |
|---|---|---|---|
| Frame source | RTSP stream from the IP camera (2560 × 1440, 20 fps) or a recorded video | Decoded frame and its capture time | Decoding method (CPU or GPU); live camera or recording |
| Detector | Frame | Drone boxes (centre, width, height in pixels) with confidence scores | YOLO model [8] and its classes, input size, runtime (PyTorch or TensorRT FP16 [9]) |
| Tracker | Drone boxes and capture time | The same boxes with a persistent track ID | Matching algorithm (ByteTrack [10]) and its thresholds |
| Publisher | Tracked boxes | Message on `/detections` (Table 3.2) | Message transport (ROS 2) |
| Model build (offline) | Labelled drone and bird images | TensorRT engine file | Training data and export settings |

Table 3.1 shows that each module has one input and one output and hides a different design decision. The output of one module is the input of the next, so a module can be replaced as long as it keeps the same input and output.

The model is trained with two classes, drone and bird. The bird class prevents birds that pass through the scene from being reported as drones; bird detections are dropped inside the detector, and only drone boxes leave it. The YOLO version has not been fixed yet. YOLO11 is the current candidate, and the final choice will be made in ESC 492 by comparing the accuracy (mAP@0.5) and inference time of candidate versions on the same data.

The detector also separates the model from the program that runs it. The model is trained offline and exported to a TensorRT engine file, and the runtime detector only loads this file. TensorRT is therefore not a separate step after YOLO: it is the way the YOLO model is executed on the laptop GPU. The model can be retrained without changing the runtime, and the runtime precision can be changed without retraining the model.

The tracker gives each drone an ID in image coordinates. The fusion and threat assessment component keeps its own track IDs and compares them with the IDs it receives from this component, for example to recognise false detections. In the first report this component also estimated the drone's ground position; this step has moved to the fusion component, which combines the camera detections with the range obtained from the ESP32 RSSI. Table 3.2 gives the message between the two components.

**Table 3.2.** Detection message (`/detections`), one per frame.

| Field | Type or unit | Meaning |
|---|---|---|
| `header.stamp` | ROS 2 time | Capture time of the frame (not processing time), used to match camera and Wi-Fi evidence |
| `detections[].track_id` | integer | Persistent ID from the tracker |
| `detections[].bbox` | cx, cy, w, h in pixels | Box in full-frame image coordinates |
| `detections[].score` | 0–1 | Detector confidence |

The message carries only image coordinates and the capture time, not a position. The capture time allows the fusion component to match each detection with the RSSI measurement taken at the same moment.

## 3.3 Justification

The division follows the information-hiding principle [11]: each module hides one design decision that is likely to change, so a change stays inside one module as long as the module's input and output stay the same. Table 3.3 lists the changes that are expected in this project.

**Table 3.3.** Expected changes and the modules they affect.

| Change | Why it may happen | Module that changes | Modules that do not change |
|---|---|---|---|
| Different YOLO version, training data or model settings | The model has not been fixed yet and will be chosen after tests in ESC 492 | Detector and model build | Frame source, tracker, publisher, fusion |
| Frame differencing added to YOLO | Tests show false or missed detections that motion information could correct | Detector | Tracker, publisher, fusion |
| Another tracker (e.g. BoT-SORT [12]) | Comparison of track breaks, ID switches and speed on the same video | Tracker settings | Detector, publisher, fusion |
| GPU video decoding | CPU decoding becomes a bottleneck | Frame source | Detector, tracker, publisher, fusion |
| Recorded video instead of the camera | Desk testing before the camera is available, and repeatable evaluation | Frame source input | All other modules |

In every row of Table 3.3 the change stays inside this component and does not reach the fusion component, because the detection message in Table 3.2 stays the same.

The division also lets each module be tested on its own, which is the module-level testing stage in Section 4: decoding time per frame for the frame source, inference time and mAP@0.5 for the detector, and track breaks and ID switches for the tracker. Because the frame source accepts recorded video, these tests can be repeated on the same recordings for every change in Table 3.3.

The modules are not fully independent, and two dependencies remain. First, a TensorRT engine is tied to the GPU, the TensorRT version and the input size, so it is rebuilt on the demo laptop after any of these changes. Second, the tracker thresholds depend on the confidence scores the detector produces, so they are tuned again when the model changes, although the tracker code does not change.


# 4 Evaluation Methods

## 4.1 Evaluation Strategy

The UAV Threat Map and Decision Support System will be evaluated using a combination of four complementary methods: a physical test bed, computer simulation, analytical models, and emulator-based testing. This combined approach is selected because the system includes both hardware and software components that cannot be fully evaluated using a single method.

The evaluation process will be conducted in three stages:

- **Module-level testing:** Each system module will be evaluated independently to verify its functionality and performance.
- **Desk integration testing:** The modules will be integrated and evaluated using recorded sensor data and computer-generated test scenarios.
- **Live system testing:** The integrated system will be evaluated in the physical campus test area using an IP camera, an ESP32-based Wi-Fi receiver, and a mock drone.

Real geospatial datasets from the Eindhoven pilot region will be used for computer simulation, while physical sensor measurements will be collected in the campus test area. Simulated scenarios and physical measurements will be reported separately to ensure transparency and avoid misinterpretation of the results.

System performance will be assessed using the evaluation metrics and acceptance criteria established in Table 5.2 of the First Progress Report [13]. These criteria will be extended by specifying the evaluation method, required data, and acceptance threshold for each module. Any remaining numerical thresholds will be finalised in consultation with the team members and project supervisors before formal testing.

### 4.1.1 Scope of ESC 491 and ESC 492

The project is carried out over two courses. ESC 491 covers research, data collection, system design, preliminary technical work and the planning of the evaluation. The final implementation, coding, integration and performance testing of the system will be carried out in ESC 492. This chapter therefore answers the question **how the system will be evaluated in ESC 492**. Results reported in this chapter are limited to the preliminary technical validation carried out in ESC 491, and every activity that has not yet been carried out is labelled as planned, either for the ESC 491 Final Report or for ESC 492.

**Table 4.1.1.** Scope of the evaluation work in ESC 491 and ESC 492.

| Course | Evaluation-related work |
|---|---|
| ESC 491 (completed and ongoing) | Research of evaluation methods and tools; specification of the analytical models [14]; download and verification of the Eindhoven geospatial datasets; a 3D geospatial proof of concept with preliminary technical validation (Section 4.3); preliminary tests of ROS 2, Rosbridge and Gazebo, and a PX4 installation check (Section 4.3.3); definition of metrics and initial acceptance criteria, with some thresholds still to be agreed (Section 4.6); an initial Gazebo version of the map (planned for the Final Report) |
| ESC 492 (planned) | Completion of the Gazebo environment with PX4 and ROS 2; implementation and coding of the system modules; calibration of the model parameters; module-level, desk integration and live system tests; simulation and emulation tests; performance evaluation against the acceptance criteria |

Table 4.1.1 shows that ESC 491 establishes the research and technical foundation, including the preliminary Three.js visualisation of the pilot region, whereas ESC 492 applies that foundation through implementation, the physics-based Gazebo environment and formal evaluation; the formal testing of the complete system has not yet started. Each section of this chapter keeps this distinction, and results are reported only for the completed work in the first row.

**Table 4.1.2.** Evaluation methods and where they are described.

| Method | Section | Main purpose |
|---|---|---|
| Physical test bed | 4.2 | Hardware and integrated-system performance with a mock drone on campus |
| Computer simulation | 4.3 | Evaluation of the decision layers in a real-data model of the Eindhoven pilot region |
| Analytical models | 4.4 | Verification and sensitivity analysis of the mathematical sub-models |
| Emulator-based evaluation | 4.5 | Repeatable desk tests of the real software with recorded or generated inputs |

Table 4.1.2 serves as a guide to the remainder of the chapter. The four methods are complementary rather than interchangeable: each covers aspects of the system that the others cannot evaluate on their own. The metrics and acceptance criteria that connect them to the individual modules of the system are given in Table 4.6.1.

## 4.2 Physical Test Bed

A physical test bed will be established in an approximately 15 m × 17 m campus demonstration area to evaluate the performance of the hardware components and the integrated system under controlled conditions.

### 4.2.1 Test Bed Configuration

**Table 4.2.1.** Test bed configuration.

| Component | Specification / Purpose |
|---|---|
| IP camera | Hikvision DS-2CD1643G2-LIZSU |
| Video stream | 2560 × 1440 resolution at 20 FPS |
| Camera mounting | Fixed tripod |
| Wi-Fi receiver | ESP32, 2.4 GHz |
| Wi-Fi transmitter | ESP32 mounted on the mock drone |
| Processing unit | Laptop |
| Test area | Approximately 15 m × 17 m |

Table 4.2.1 shows that the same mock drone is observed by both the camera and the Wi-Fi receiver, so that the visual and the wireless detection paths can be exercised with one object. The test area defines the spatial scale of all physical measurements (Section 4.2.3), and the camera frame rate of 20 FPS is directly relevant to the processing-rate criterion of at least 10 FPS given in Section 4.2.4.

### 4.2.2 Evaluation Procedure

The physical evaluation will include the following tests:

- **Visual detection:** Evaluate detection accuracy, processing frame rate, and detection range.
- **Tracking accuracy:** Compare estimated positions with known reference positions and measure tracking errors and track continuity.
- **Range and position accuracy:** Compare the RSSI-based range and the resulting 3D position with surveyed points that were not used for calibration.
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

Tracking error, range and position error, wireless confirmation performance, and false alarm rates will be measured and compared against numerical acceptance thresholds to be agreed upon by the project team and supervisors.

## 4.3 Computer Simulation

Computer simulation evaluates the decision layers of the system (threat assessment, risk field, routing and decision support) inside a digital model of the Eindhoven pilot region, Eindhoven Airport / Air Base (ICAO: EHEH), because the system cannot be tested at a real airfield. In ESC 491, a 3D geospatial model of the region was built from real open datasets and implemented with the web-based 3D library Three.js [15] as a **proof of concept**, and its geometric accuracy and software behaviour were checked as a **preliminary technical validation**. The model is not the final system: it does not yet receive data from the system, and it is a visualisation of real geodata, not a physics-based simulation. Still within ESC 491, the existing geospatial model will be transferred to Gazebo, and the resulting Gazebo-based 3D map of the Eindhoven terrain and buildings will be presented with screenshots in the ESC 491 Final Report. In ESC 492, this map will be extended with PX4 and ROS 2 into the primary, physics-based simulation platform, replacing Three.js, and the simulation tests and evaluation results will follow. The Three.js model was developed in seven versions (V1–V7); V7 (9 December 2026) is described here, and its source code, build scripts and test reports are in the project repository [16].

### 4.3.1 Geospatial Data and Environment

#### Extent of the pilot region and model size

The area of interest (AOI) covers approximately 4.5 km × 3.3 km (15.08 km²) around the EHEH runway in the Dutch national grid RD New. Because buildings at the edge of the AOI extend beyond it, the terrain was extended to 4,870 m × 3,530 m (17.19 km²). The exact extent and the size of the model components are given in Appendix A.1 (Table A.1).

#### Real datasets, sources, resolutions and purposes

Only real, openly licensed datasets were used. They were downloaded with reproducible Python scripts in the project repository on 8 November 2026. Table 4.3.1 summarises the datasets, including those that were downloaded for the decision engine but are not part of the 3D model.

**Table 4.3.1.** Summary of the datasets.

| Dataset | Provider and licence | Resolution / content | CRS (as delivered) | Purpose | In the 3D model |
|---|---|---|---|---|---|
| AHN digital terrain model (DTM) [17] | Rijkswaterstaat via PDOK, CC0 | 0.5 m raster; AOI 9,036 × 6,676 px; extended window 9,740 × 7,060 px; heights in m NAP | EPSG:28992 | Terrain mesh | Yes |
| AHN digital surface model (DSM) [17] | Rijkswaterstaat via PDOK, CC0 | 0.5 m raster including trees and buildings | EPSG:28992 | Line-of-sight obstruction (ESC 492) | No |
| 3DBAG [18], [19] | TU Delft 3D geoinformation group, CC BY 4.0 | 3,472 building footprints (LoD0) with LiDAR-derived roof and ground heights; 3,464 with heights | EPSG:28992 | Building prisms | Yes (3,443 buildings ≥ 2 m) |
| OpenStreetMap via Overpass [20], [21] | OpenStreetMap contributors, ODbL 1.0 | 8,297 vector features (5,120 polygons, 2,011 lines, 1,166 points) | EPSG:4326 | Land use, water, roads, runway, taxiways, aprons | Yes |
| ESA WorldCover 2021 [22] | ESA, CC BY 4.0 | 10 m land-cover classes | EPSG:4326 | Tree-cover check (32.1 % of the AOI) | No |
| ADS-B archive (adsb.lol) [23]; KNMI hourly weather | adsb.lol (ODbL); KNMI | Aircraft traces; station observations | – | Incident scenario context (Sections 4.3.4, 4.5) | No |

Table 4.3.1 shows that the AHN DTM, 3DBAG and OpenStreetMap form the basis of the 3D model, whereas the AHN DSM, ESA WorldCover 2021, the ADS-B archive and the KNMI observations are retained for the decision engine and the evaluation in ESC 492, for example for line-of-sight obstruction, a tree-cover check and the reconstruction of the incident scenario. Because all datasets were downloaded with reproducible scripts, the model can be rebuilt and checked independently. The datasets are delivered in two coordinate reference systems (EPSG:28992 and EPSG:4326), so a common reference frame is required, as described in the following subsection.

#### Coordinate reference system

Raster and building data are delivered in RD New (EPSG:28992) [24] with heights in NAP, and OpenStreetMap data in WGS84 (EPSG:4326), which was transformed to RD New with pyproj [25]. All geometry is then shifted to a local metric frame with its origin at the AOI centre; the details are given in Appendix A.2.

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
        C4["Gazebo world (SDF, initial map<br/>planned for the ESC 491<br/>Final Report)"]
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

**Figure 4.3.1.** Data processing pipeline from the open datasets to the 3D geospatial model. The dotted path represents the existing world-builder approach that will be used to prepare the initial Gazebo map for the ESC 491 Final Report and developed further in ESC 492.

The AHN DTM was averaged to 1 m cells, cells without AHN data were interpolated and recorded in a fill mask, and the grid was triangulated into an error-bounded terrain mesh with a maximum vertical error of 0.25 m. The 3DBAG footprints were extruded into 3,443 LoD1.2-style building prisms, and the OpenStreetMap features were rasterised into four surface layers at 1.25 m per pixel. The individual processing steps are described in Appendix A.3.

#### Differences between the earlier and current 3D proof of concept

V1–V3 were local prototypes (scene, camera, lighting and materials). V4 (6 December 2026) was the first committed version and covered only the AOI; V5 added the extended terrain window; V6 (7 December 2026) added a static status panel. The current proof of concept, V7, replaced the 10 m terrain grid of V6 with an error-bounded mesh from 1 m cells, which reduced the terrain RMSE against AHN from 0.347 m to 0.076 m (Table 4.3.5), and added surface layers, sun-position lighting and an extended user interface; the building geometry was not changed. Figures 4.3.2 and 4.3.3 show both versions, and the full comparison is given in Appendix A.4 (Table A.3).

![](figures/eindhoven_3d_initial.png)

**Figure 4.3.2.** Initial version (V6) of the Eindhoven 3D environment developed using AHN terrain data and 3DBAG building geometry.

![](figures/eindhoven_3d_v7.png)

**Figure 4.3.3.** Enhanced version (V7) of the Eindhoven 3D environment developed using AHN, 3DBAG and OpenStreetMap datasets. The model represents a preliminary proof of concept developed during ESC 491 for the planned evaluation activities in ESC 492.

#### Technical problems and solutions

The main technical problems encountered during the development of the model and the solutions applied are listed in Appendix A.5 (Table A.4). Several of these solutions directly affect the accuracy and reliability of the model; one issue remains open, the taxiway widths, for which official BGT data is proposed for ESC 492.

### 4.3.3 Simulation Platform and System Integration

#### Work carried out with Gazebo

Gazebo Harmonic [26] was investigated first, because it is a physics-based robot simulator that integrates with PX4 and ROS 2. A world-builder script was written that converts the AHN DTM (10 m grid), the 3DBAG buildings and the OpenStreetMap runway and taxiways into OBJ meshes and an SDF world, and writes the geographic position of the local origin into the world so that a simulated GPS would see the real location. The OBJ files used by the first Three.js versions were produced with this script. The script was tested only on test files of the same format; opening the full Eindhoven world in Gazebo with the real files is planned for the ESC 491 Final Report. Separately, a physics test was carried out in an empty world (Appendix B.2, Table B.1).

#### Work carried out with Three.js

The Three.js application, served with Vite [27], loads the model files of Section 4.3.2 and provides layer control, camera presets, a cursor read-out in RD New and WGS84, and lighting from the computed sun position; the details are given in Appendix B.1. Three.js renders geometry and light only; it does not compute flight dynamics, gravity, collisions, sensors or radio propagation.

#### Comparison of Gazebo and Three.js

**Table 4.3.2.** Comparison of the investigated platforms.

| Criterion | Gazebo Harmonic | Three.js |
|---|---|---|
| Purpose | Physics-based robot and sensor simulation | Interactive 3D visualisation in a browser |
| Physics (gravity, collision, dynamics) | Yes | No |
| PX4 / ROS 2 integration | Supported through appropriate PX4 and ROS 2 interfaces | Through a WebSocket bridge (Rosbridge) |
| Deployment | Linux or WSL2 installation | Any modern browser |
| GIS functions (layers, coordinates, legends) | Limited | Implemented in the proof of concept |
| Role in this project | Primary physics-based simulation platform planned for ESC 492 | Preliminary 3D visualisation and proof of concept in ESC 491 |

As shown in Table 4.3.2, the two platforms serve different purposes: Three.js offers lightweight browser-based geographic visualisation and interactive map functions, whereas Gazebo provides gravity, collision detection, physical dynamics, simulated sensors and integration with PX4 and ROS 2. These capabilities motivate the selection of Gazebo as the primary simulation platform for ESC 492, while the Three.js prototype documents the preparatory work of ESC 491.

#### Technical reasons for using Three.js and planned transition to Gazebo

Three.js was selected for the 3D view of the pilot region for four reasons: (1) the operator interface of the system is a map with layers and alerts, which a browser-based view can host directly; (2) the view runs without installing a robotics stack, which simplifies demonstrations and reviews; (3) GIS functions needed for evaluation, such as layer control and coordinate read-out, are straightforward to implement; and (4) the decision layers compute line of sight, threat and risk analytically on the geospatial grid (Section 4.4) and do not require rigid-body physics. The planned transition to Gazebo Harmonic [26] concerns the terrain, building geometry and geographic representation rather than a direct transfer of the browser application.

#### Status of PX4, ROS 2 and Rosbridge

Preliminary tests on 7 December 2026 showed that Gazebo Harmonic runs in an empty world with a mean real-time factor of 0.9995, that ROS 2 and Rosbridge deliver messages to a browser test page, and that PX4 is correctly installed (Appendix B.2, Table B.1). These tests establish the status of individual tools rather than of an integrated simulation: PX4 has not yet been run, the Gazebo Eindhoven world has been tested only on format-identical test files, and neither PX4–ROS 2 communication nor PX4 with Gazebo has been validated.

#### System Dashboard and verification tests

The System Dashboard of V7 shows runtime values, offline test results and the live connection separately, so that test results are not mistaken for live status; the live connection shows "Not connected" because no WebSocket client has been implemented yet. Automated headless-browser tests of V7 on 9 December 2026 all passed (Appendix B.3, Table B.2). Because they used software rendering, they verify correctness and not rendering performance on GPU hardware, which remains to be measured in ESC 492.

#### Completed and outstanding integrations

**Completed in ESC 491:** real-data 3D proof of concept (V7); ROS 2 publisher and subscriber; Rosbridge to a browser test page; PX4 installation check; Gazebo physics test in an empty world. **Planned for the ESC 491 Final Report:** initial Gazebo map of the Eindhoven terrain and buildings. **Planned for ESC 492:** extension of the initial Gazebo map; verification of the Gazebo environment; planned PX4 SITL and ROS 2 integration; and connection of the operator display to the system outputs (Section 3).

### 4.3.4 Simulation-Based Evaluation Methodology

#### Use of the geographic environment in system evaluation

In ESC 492 the geospatial model, adapted to Gazebo for physics-based simulation, will serve three purposes: (1) as the input of the analytical models for line of sight, detection range and risk (Section 4.4), with the AHN DSM added for obstruction because 3DBAG contains no trees; (2) as the scenario space for simulated drone tracks, so that each simulated position has a known terrain height, land-cover class and distance to the runway; and (3) as the display on which the tracks, threat levels, risk grid and routes produced by the system are shown for evaluation.

#### Geospatial model validation methods

The model was validated against its reference data before being used for system evaluation: terrain error against the AHN DTM averaged to 1 m on all 15,449,725 cells with real AHN values (interpolated cells excluded); consistency of the terrain with the 3DBAG ground level of all 3,472 footprints; alignment of the OpenStreetMap layers with 3DBAG at zero shift and at 5 m shifts; the RD-to-WGS84 conversion against pyproj; the sun position against the astral package [28]; and mesh integrity (upward faces, no invalid values, error bound). The results are given in Section 4.3.5.

#### Planned simulation tests

**Table 4.3.3.** Simulation tests planned for ESC 492.

| Test | Description | Outputs |
|---|---|---|
| Monte Carlo whole-chain test [29] | 1,000 synthetic drone tracks over the Eindhoven grid with random entry direction, speed (5–20 m/s) and altitude (30–120 m) [14] | Warning time before the protected asset; share of tracks rated "high" before the approach corridor; false alarms; latency |
| Scenario replay | Reconstruction of the evening of 22 November 2025, when drone sightings closed EHEH, using the ADS-B archive and KNMI weather | Recommended action compared with the real closure; time to recommendation |
| Line-of-sight check | Visibility from a candidate sensor position on the AHN DSM grid | Visible area (computed locally only) |
| Live display test | System topics shown in the 3D view through Rosbridge | Correct display; message rate; display latency |

Together, the tests in Table 4.3.3 move the evaluation from the geometric validation of the model in ESC 491 to the evaluation of the decision layers of the system. Their outputs correspond to the system-level and integration metrics in Table 4.3.4.

#### Repeatability and comparison with reference data

Every dataset can be downloaded again with the same scripts and area, and every request is logged. The reference frame is fixed in a configuration file, build parameters are given on the command line, and verification results are stored as JSON files, so a rebuilt model can be compared value by value with the reported one. For the Monte Carlo tests, the random seed and parameter ranges will be stored with each run. Results will be compared with AHN and 3DBAG (geometry), the ADS-B archive and the public incident timeline (scenario replay), and the airport drone-risk framework of Pascarella et al. [30] (risk levels).

#### Status of the Monte Carlo simulation

The Monte Carlo test was designed in ESC 491 in the computational model [14]. Its implementation and execution are planned for ESC 492, after the tracking and threat-assessment modules are available.

#### Separation of physical tests and computer simulation

Physical results (Section 4.2) and simulation results will be reported in separate tables. When campus tracks are mapped onto the Eindhoven model, a similarity transform with a distance scale s = 100 and a time scale k = 10 is used [13]; such results will be labelled as scaled demonstrations and not as measurements at Eindhoven. Synthetic tracks will not be reported as observed drone activity. Sensor-placement and blind-spot results for the real air base will be computed locally and not published, because the project repository is public.

### 4.3.5 Simulation Evaluation Metrics and Limitations

#### Performance metrics

**Table 4.3.4.** Metrics for the computer simulation.

| Category | Metric | Status |
|---|---|---|
| Geospatial accuracy | Terrain error against AHN; consistency with 3DBAG; layer alignment; coordinate conversion | Measured in ESC 491 |
| Visualisation correctness | Loaded geometry equal to the files; orientation; sun position | Measured in ESC 491 |
| Interaction | Cursor-pick time; renders while idle | Measured in software rendering in ESC 491 |
| Rendering | Frame rate on GPU hardware | ESC 492 |
| System level | Warning time; share of tracks rated "high" in time; false alarm rate; latency | ESC 492 (Monte Carlo and scenario replay) |
| Integration | Message rate and display latency from ROS 2 through Rosbridge to the 3D view | Rate measured on a test topic in ESC 491; display latency in ESC 492 |

Table 4.3.4 makes the boundary between the preliminary validation of the model and the evaluation of the system explicit: the geospatial accuracy and visualisation metrics were measured in ESC 491 (terrain results in Table 4.3.5), the interaction metrics were measured in software rendering only, and the rendering, system-level and integration metrics will be obtained in ESC 492, the latter from the tests of Table 4.3.3.

#### Tests performed and measured results

**Table 4.3.5.** Terrain accuracy of V6 and V7 against the AHN DTM (1 m cells with real AHN values).

| Measure | V6 (10 m grid) | V7 |
|---|---|---|
| Mean error | −0.001 m | 0.002 m |
| RMSE | 0.347 m | 0.076 m |
| 95th-percentile absolute error | 0.615 m | 0.155 m |
| Maximum absolute error | 7.496 m | 0.250 m |
| RMSE against 3DBAG ground level (3,472 footprints) | 0.441 m | 0.424 m |

Table 4.3.5 shows that the mean error remains close to zero in both versions. Compared with V6, V7 reduces the RMSE by approximately 78.1 %, the 95th-percentile absolute error by 74.8 % and the maximum absolute error by 96.7 %; the V7 maximum of 0.250 m is consistent with the 0.25 m error bound used to build the mesh. These results indicate improved agreement with the AHN reference data and provide the quantitative basis for the geospatial accuracy metric of Table 4.3.4; they do not establish independent real-world surveying accuracy or Gazebo simulation performance.

The RMSE against the 3DBAG ground level decreased by approximately 3.9 %, which indicates that the consistency between buildings and terrain was maintained; the 3DBAG ground level is defined per building and is not an independent terrain measurement. These results therefore provide a preliminary geometric baseline for the planned Gazebo environment rather than evidence of its physics-based performance. Further results on layer alignment, coordinate conversion, sun position and cursor picking are given in Appendix B.4; the frame rate on GPU hardware was not measured.

#### Current limitations of the model

In addition to the platform limitations of Section 4.3.3, the interpolated terrain cells and missing taxiway widths of Section 4.3.1 and the symbolic widths of Appendix A.3, the model has the following limitations: buildings are flat-roofed LoD1.2-style prisms in one mesh without building identifiers; trees are not represented; heights are read out relative to z₀ rather than as absolute NAP values; the completeness of OpenStreetMap has not been checked against an official source; and the generated model files must be rebuilt locally with the scripts.

#### Work planned for ESC 492

In ESC 492, the initial Gazebo map will be extended and verified first; the Monte Carlo and scenario-replay tests, the system-topic integration and the GPU rendering measurements will follow. Their results will be reported separately from the preliminary Three.js results, which remain the baseline for documenting the development process.

#### Future improvements

Possible improvements are the official large-scale topographic map BGT [31] for real paved areas of runways, taxiways and roads, 3DBAG LoD2.2 for roof shapes, the AHN DSM for vegetation and line of sight, and an aerial-photo texture.

## 4.4 Analytical Models

Analytical models are the mathematical sub-models of the decision chain. They are evaluated by calculation on the geospatial grid, without hardware and without a running system. They answer questions that the physical test bed alone cannot answer, for example whether a drone at a given position would be in the line of sight of a sensor at Eindhoven, or how much an error in the received signal strength changes the estimated range. The models were researched and specified in ESC 491 in the project's computational model document [14]; their implementation and evaluation are planned for ESC 492.

### 4.4.1 Models to be Evaluated

The decision chain consists of a world model (M0) and seven processing sub-models (M1–M7) (Table 4.4.1).

**Table 4.4.1.** Analytical models and their planned evaluation.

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

Table 4.4.1 shows that each sub-model has a defined verification method. The parameters of the detection and positioning models (M1 and M2), such as the detection range and the path-loss exponent, link the analytical evaluation to the physical test bed, while the world model and the sub-models M3–M6 run on the Eindhoven grid of the computer simulation and are verified with test cases and recorded tracks.

### 4.4.2 Verification with Known-Answer Test Cases

Each model will first be verified with small test cases whose correct answer can be derived by hand. For example, a line-of-sight case places a wall of known height between a sensor and a target cell, and the target must be invisible below and visible above the sight line; a Kalman filter case feeds a straight-line track of known speed and checks that the estimate converges to it. These cases are artificial inputs used only to verify the code and are not geographic data. The models are then run on the real Eindhoven grid (Section 4.3).

### 4.4.3 Sensitivity and Error Analysis

Some properties can be evaluated analytically before any measurement. From the range equation, an RSSI error of Δ dB multiplies the estimated range by 10^(Δ/(10 n)). With n = 2, ±3 dB gives a range factor of 0.71–1.41 and ±5 dB a factor of 0.56–1.78. These are calculated values, not measurements. They indicate that the RSSI range is coarse while the camera angle is precise, so the position error is expected to lie mainly along the line of sight; this will be checked on the test bed. Sensitivity analyses are also planned for the parameters that are currently assumptions: threat weights and level thresholds (M4), the 3-of-5 track confirmation rule and the 10 missed updates before a track is dropped (M2), the 3 m camera mast height used for the Eindhoven simulation (M1) and the risk weight λ (M6).

### 4.4.4 Calibration from Physical Measurements

Several parameters will be measured instead of assumed: RSSI₀ and n will be fitted by least squares to averaged readings with the mock drone at 1, 5, 10 and 15 m; the camera intrinsics and lens distortion will be obtained by chessboard calibration [35]; and the detection range R_det will be measured as the largest distance at which the mock drone is still detected in most frames. Points used for calibration will not be reused to evaluate positioning accuracy.

### 4.4.5 Design Decision to be Validated: Wi-Fi Confirmation and RSSI-Based Ranging

The role of the ESP32 receiver changed during ESC 491. In the hardware scope of 2 November 2026, the receiver only confirmed the presence of the drone, and its position was obtained from the camera with an assumed flight height. On 8 December 2026 the team decided to remove this height assumption and to use the receiver for two purposes: confirming the presence of the drone, and estimating its range from the RSSI of the ESP32 transmitter on the mock drone, which, combined with the camera bearing, gives a 3D position [14]. This decision has not yet been validated. In ESC 492 it will be evaluated by (1) the RSSI calibration and the resulting range and position errors (Sections 4.4.3 and 4.4.4), and (2) the wireless confirmation tests (Section 4.2.2), which check that ranging does not degrade the confirmation function. If the measured range error is too large for the agreed positioning threshold (Section 4.6), the positioning method will be revisited. The method also relies on a cooperative transmitter on the mock drone and does not transfer to real hostile drones (Section 4.7).

### 4.4.6 Status

**Completed in ESC 491:** Research and specification of analytical models, identification of model parameters and assumptions, and preparation of the required geospatial datasets.

**Planned for ESC 492:** Implementation, calibration, verification and performance evaluation of the analytical models.

## 4.5 Emulator-Based Evaluation

Emulator-based evaluation runs the **real system software** with **recorded or generated inputs** in place of live sensors. It differs from the physical test bed (Section 4.2), where the sensors observe a real mock drone, and from computer simulation (Section 4.3), where the system is evaluated in a model of the pilot region. It corresponds to the desk integration stage of Section 4.1 and is planned for ESC 492.

### 4.5.1 Emulated Inputs and Tools

The system components exchange data only through defined ROS 2 messages (Section 3, Modular Design), so each live input can be replaced by a source that publishes the same message (Table 4.5.1).

**Table 4.5.1.** Emulated inputs and tools.

| Live input | Emulated by | Used to evaluate |
|---|---|---|
| IP camera stream (2560 × 1440, 20 FPS) | Recorded video read by the frame-source module instead of the RTSP stream | Detector and tracker on identical frames after every model change |
| ESP32 Wi-Fi observations (`/wifi_rssi`) | Replay of recorded Wi-Fi logs, including a baseline of the normal Wi-Fi background of the test area | Wireless confirmation (Wi-Fi) and false confirmations |
| Messages between components (`/detections`, `/wifi_rssi`, `/tracks`, `/threat`, `/risk_grid`, `/route`, `/recommendation`) | Recording and replay with rosbag2 [40] | Each component with fixed inputs; processing time per component |
| Drone tracks at Eindhoven | Scenario player with realistic kinematics; adapter that maps campus tracks with s = 100 and k = 10 | Threat assessment, risk field and routing on Eindhoven data |
| Air traffic | Replay of the adsb.lol ADS-B archive [23] for 22 and 15 November 2025 | Approach corridor; incident scenario |
| Drone flight controller (planned) | PX4 SITL [41], [42] | Flights with realistic dynamics and known ground-truth state |
| Operator display | Rosbridge WebSocket to the browser [43] | Display of `/tracks`, `/threat`, `/risk_grid` and `/route`; display latency |

Table 4.5.1 shows that sensor inputs are replaced by recordings, messages between components by rosbag2 replays, and the Eindhoven drone and air traffic by a scenario player and the ADS-B archive. Because every emulated source publishes the same messages as the live input it replaces, the real software can be tested at the desk without changes, and the Wi-Fi background baseline allows false confirmations to be evaluated.

### 4.5.2 Procedure

1. **Record** camera video and Wi-Fi logs of the mock drone on the test bed together with the reference positions (Section 4.2.3), and a Wi-Fi background baseline without the mock drone at the hours of the demo.
2. **Replay** each recording through the complete chain, using the time reference of Section 4.5.3.
3. **Record** all intermediate messages with rosbag2, so that any component can be re-evaluated with identical inputs.
4. **Repeat** the replay after every change to a module and compare the metrics with the previous run.
5. **Run scenarios** on the Eindhoven data: generated tracks, scaled campus tracks and the 22 November 2025 incident scenario.

Because the inputs are fixed, results are repeatable, and a difference between two runs can be attributed to the changed module.

### 4.5.3 Time Reference for Latency Measurement

All components run on one laptop, so the laptop's system clock is used and no clock synchronisation between computers is needed. During replay, the frame-source module reads the recorded video at its original frame rate and sets `header.stamp` of the detection message (Section 3) to the system time at which each frame is injected; this injection time takes the place of the capture time, and Wi-Fi observations are stamped with their own receive time. The latency is the system time at which the corresponding output (track, threat level or map update) is published or displayed minus this stamp, and it is compared with the 2 s threshold of Section 4.6. Because rosbag2 republishes messages with their recorded time stamps, replays of intermediate messages use the receive and publish times logged by each component instead. The original recording time of each frame is kept in the log, so that replayed outputs can be matched with the reference positions of the recording.

The emulated latency does not include camera encoding and network transmission; these delays will be measured in the live tests on the test bed (Section 4.2) and reported separately.

### 4.5.4 Preparatory Work and Status

**Completed in ESC 491:** ROS 2 and Rosbridge communication tests and the PX4 installation check (Appendix B.2, Table B.1), and the download and analysis of the ADS-B archive for the incident evening. Within 15 km of EHEH and below 5,000 ft, 9 aircraft were found on 22 November 2025 between 17:00 and 24:00 UTC, against 13 on the reference evening one week earlier, and no aircraft were recorded in this filter from 17:30 to 21:30 UTC. Because adsb.lol is a volunteer receiver network, this gap is consistent with the reported closure but does not prove it.

**Planned for ESC 492:** team recordings, replay tools, rosbag2 recordings, the scenario player, the incident scenario and all emulation measurements.

## 4.6 Evaluation Metrics and Acceptance Criteria

Table 4.6.1 links the evaluation methods of Sections 4.2–4.5 with the metrics and acceptance criteria that will be applied in ESC 492. It is based on Table 5.2 and the non-functional requirements NFR-2 to NFR-6 of the First Progress Report [13]. Thresholds that have not been agreed are marked "To be agreed"; no value is assumed for them. The verification metrics of the geospatial model itself are given in Section 4.3.5.

**Table 4.6.1.** Evaluation metrics and acceptance criteria per module. TB = physical test bed (4.2), CS = computer simulation (4.3), AM = analytical models (4.4), EM = emulator-based evaluation (4.5).

| Module | Method | Metric | Data | Acceptance criterion | Source |
|---|---|---|---|---|---|
| Visual detection | TB, EM | Precision, recall, mAP@0.5 [44]; frame rate; detection range R_det | Labelled test images; recordings of the mock drone | mAP@0.5 ≥ 0.70; ≥ 10 FPS | NFR-6, NFR-2 |
| Tracking | TB, EM | Position RMSE against reference positions; track breaks; ID switches [45] | Recordings with surveyed reference positions | To be agreed | Table 5.2 |
| Positioning (RSSI range and camera bearing) | TB, AM | Range error; position error along and across the line of sight | Surveyed points not used for calibration | To be agreed after calibration | Section 4.4.5 |
| Wireless confirmation (Wi-Fi) | TB, EM | Correct confirmations; false confirmations with other Wi-Fi devices present | Wi-Fi logs and baseline | To be agreed | Table 5.2 |
| Line of sight and risk field | AM, CS | Correct visibility in known-answer cases; risk-zone consistency | Test cases; Eindhoven grid | Line of sight and risk zones validated against reference scenarios | Table 5.2 |
| Threat assessment | AM, CS | Expected level per rule; consistency with an airport drone-risk framework [30] | Test cases; scenarios | Every rule produces the expected level | Table 5.2 |
| Safe routing | AM, CS | Route validity; avoidance of high-risk zones | Risk-grid scenarios | Routes avoid the defined high-risk zones | Table 5.2 |
| Whole chain | EM, CS | End-to-end latency (Section 4.5.3); warning time; false alarm rate | Replays; Monte Carlo tracks | Threat map updated within 2 s; false alarm rate to be agreed | NFR-3; Table 5.2 |
| Knowledge base and explanation | EM | Recall@k, MRR [46]; correctness of document and page citations | Question set with known source passages | Every recommendation includes a verifiable document and page reference | Table 5.2 |
| Decision support | EM | Explanation generation time; operator override and logging | Replays | Explanation within 15 s; operator decisions recorded | NFR-4; Table 5.2 |
| Dashboard | EM | Page loading time | Browser measurement | Loads within 5 s | NFR-5 |

Most modules in Table 4.6.1 are evaluated with more than one method, so that a result obtained with one method can be checked against another. Where the First Progress Report defines a threshold (visual detection, threat map update, explanation time and dashboard loading), it is used directly, whereas threat assessment, safe routing and the knowledge base are judged with qualitative criteria. The table thus defines how each module will be judged in ESC 492.

**Reporting rules.** Every result will state the method, data, date and number of trials, and a criterion is considered met only on the basis of a measured value. The positioning threshold can only be set after the RSSI calibration.

## 4.7 Evaluation Limitations

The evaluation approach has the following limitations, which will be stated next to the corresponding results in ESC 492.

1. **No test at a real airfield.** The sensing layers are tested on a campus area of approximately 15 m × 17 m and the decision layers on the Eindhoven data. Campus tracks mapped onto Eindhoven use an assumed distance scale s = 100 and time scale k = 10, so scaled results do not show sensor performance at kilometre range.
2. **Cooperative mock drone.** RSSI ranging relies on the ESP32 transmitter carried by the mock drone. A hostile drone does not carry this transmitter and may not transmit at all, so the positioning results do not transfer to real threats; a real system would require a second camera or a ranging sensor such as radar.
3. **Single camera and single target.** Swarms, occlusion by other objects and multi-target tracking are not evaluated.
4. **Training data mismatch.** Public drone and bird datasets mostly show large, clear objects, whereas the mock drone in the test area is small and seen against buildings, so results on public test sets may differ from results on the team's recordings.
5. **Preliminary visualisation platform.** The ESC 491 model has no physics engine, and the integrated Gazebo simulation has not yet been validated (Section 4.3.3); radio propagation is not assumed to be provided by Gazebo itself.
6. **Model assumptions.** The analytical models assume constant velocity over 15–30 s, static terrain and buildings, constant weather during an event and a local flat-earth frame. Threat weights, level thresholds and several tracking parameters remain assumptions until they are calibrated or agreed.
7. **No usable restricted-zone distinction.** The official Dutch drone zones cover our whole map area, so they cannot separate threat levels inside it; a 3 km buffer around the runway is used as a stated modelling assumption.
8. **Limited reference data for the incident scenario.** The ADS-B archive comes from a volunteer network with possible low-altitude gaps, and the public incident timeline is incomplete, so the scenario replay can only show qualitative agreement.
9. **Open thresholds.** Until the thresholds for tracking, positioning, wireless confirmation and false alarm rate are agreed, these results can be reported but not judged.
10. **Limited number of trials.** Physical tests can be repeated only a limited number of times; results will be reported with the number of trials, and small differences will not be interpreted as significant.
11. **Language model behaviour.** The explanation is generated by an external language model whose output can vary between runs. The action is selected by fixed rules, and the explanation is evaluated for citation correctness and response time.
12. **Publication restriction.** Sensor-placement and blind-spot results for the real air base are not published (Section 4.3.4); published coverage results will refer to the campus area.


# 5 Conclusion

## 5.1 Progress so far

Since the first progress report, the team has:

- chosen Eindhoven Airport as the pilot region (3 December);
- decided to estimate the drone's position from the camera bearing and the Wi-Fi signal strength, without an assumed flight height (8 December);
- built a first 3D model of the Eindhoven region from real geospatial data, run first software tests of Gazebo, ROS 2 and Rosbridge, and installed PX4;
- researched drone and bird datasets for training the camera detector;
- selected the engineering standards for the Wi-Fi link and the operator's map;
- divided the system into components and defined the modules of the visual detection and tracking component;
- defined how the system will be evaluated, with metrics and acceptance criteria;
- ordered the hardware from the list accepted by our supervisors.

## 5.2 Difficulties faced

- **Decisions that depended on each other:** The role of the Wi-Fi receiver changed twice during the term. Since the messages between the modules depend on it, we could only partly define the interfaces, and we left the rest until the decision was final.
- **Hardware delivery:** The hardware has been ordered but has not arrived yet. The tests that need the camera and the ESP32, and the campus demonstration, therefore had to move to ESC 492.
- **Scale:** Our demo area on campus is only about 15 m × 17 m, while the Eindhoven model covers about 4.5 km × 3.3 km. Results from the campus tests have to be scaled (s = 100, k = 10) before they can be shown on the Eindhoven model, and we will need to explain this carefully when we report them.

## 5.3 Retrospective

**What went well:** In the first report we said that from then on all work would be shared through the common repository, and we kept to that. Every change went in through a pull request, so each of us could see what the others were doing. Working in short weekly cycles also helped: when a decision changed, we adjusted only the tasks it affected and kept going with the rest.

**What we would do differently:** We waited for decisions to be final before writing the interface definitions. Looking back, it would have been better to write a first version early and update it as decisions changed, so that the modules could be developed against the same messages from the start.

## 5.4 Next steps

For the ESC 491 Final Report we will prepare an initial Gazebo map of Eindhoven with terrain and buildings. At the start of ESC 492 we will complete the interface definitions, implement the modules on recorded data and extend the Gazebo map with PX4 and ROS 2. As soon as the hardware arrives, we will calibrate the camera and the Wi-Fi signal model in the demo area, bring the whole chain together and run the campus demonstration and the simulation tests against the acceptance criteria in Section 4.


# References

[1] *IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems—Local and Metropolitan Area Networks—Specific Requirements—Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications*, IEEE Std 802.11-2024, 2025. [Online]. Available: https://standards.ieee.org/ieee/802.11/10548/

[2] S. Card, Ed., A. Wiethuechter, R. Moskowitz and A. Gurtov, "Drone Remote Identification Protocol (DRIP) Requirements and Terminology," RFC 9153, Internet Engineering Task Force, Feb. 2022. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9153.html

[3] Espressif Systems, *ESP32 Series Datasheet*, ver. 5.3. [Online]. Available: https://documentation.espressif.com/esp32_datasheet_en.pdf

[4] Espressif Systems, "Wi-Fi Driver," *ESP-IDF Programming Guide*. [Online]. Available: https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/wifi-driver/index.html

[5] U.S. Department of Defense, *Department of Defense Interface Standard: Joint Military Symbology*, MIL-STD-2525D, Jun. 10, 2014. Distribution A: approved for public release. [Online]. Available: https://everyspec.com/MIL-STD/MIL-STD-2000-2999/MIL-STD-2525D_50933/

[6] Spatial Illusions, "milsymbol: Military symbols in JavaScript," GitHub repository. [Online]. Available: https://github.com/spatialillusions/milsymbol

[7] S. Macenski, T. Foote, B. Gerkey, C. Lalancette, and W. Woodall, "Robot Operating System 2: Design, architecture, and uses in the wild," *Science Robotics*, vol. 7, no. 66, Art. no. eabm6074, 2022, doi: 10.1126/scirobotics.abm6074.

[8] Ultralytics, "Ultralytics YOLO documentation." [Online]. Available: https://docs.ultralytics.com (accessed Dec. 8, 2026).

[9] NVIDIA, "TensorRT documentation." [Online]. Available: https://docs.nvidia.com/deeplearning/tensorrt/ (accessed Dec. 8, 2026).

[10] Y. Zhang *et al.*, "ByteTrack: Multi-object tracking by associating every detection box," in *Proc. European Conf. Computer Vision (ECCV)*, 2022, pp. 1–21, doi: 10.1007/978-3-031-20047-2_1.

[11] D. L. Parnas, "On the criteria to be used in decomposing systems into modules," *Communications of the ACM*, vol. 15, no. 12, pp. 1053–1058, Dec. 1972, doi: 10.1145/361598.361623.

[12] N. Aharon, R. Orfaig, and B.-Z. Bobrovsky, "BoT-SORT: Robust associations multi-pedestrian tracking," arXiv:2206.14651, 2022.

[13] ESC 491 Project Team (Y. Duyan, A. Doğan, M. Gökalp, A. M. İş, and Y. Akkaya), "UAV Threat Map and Decision Support System: First Progress Report," ESC 491 Senior Design Project, Nov. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/progress-report/ESC491-First-Progress-Report.md

[14] Y. Akkaya, "Computational model of the UAV Threat Map and Decision Support System," ESC 491 project document, Nov.–Dec. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/computational-model/computational-model.md

[15] three.js authors, "three.js – JavaScript 3D library." [Online]. Available: https://threejs.org/

[16] Y. Akkaya, Y. Duyan, A. Doğan, M. Gökalp, and A. M. İş, "uav-cuas-datasets: ESC 491 UAV Threat Map and Decision Support System," GitHub repository, 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets

[17] Het Waterschapshuis and Rijkswaterstaat, "Actueel Hoogtebestand Nederland (AHN)." [Online]. Available: https://www.ahn.nl/ (data service: https://service.pdok.nl/rws/ahn/wcs/v1_0)

[18] R. Peters, B. Dukai, S. Vitalis, J. van Liempt, and J. Stoter, "Automated 3D reconstruction of LoD2 and LoD1 models for all 10 million buildings of the Netherlands," *Photogrammetric Engineering & Remote Sensing*, vol. 88, no. 3, pp. 165–170, 2022, doi: 10.14358/PERS.21-00032R2.

[19] 3D geoinformation research group, TU Delft, "3DBAG." [Online]. Available: https://3dbag.nl/

[20] OpenStreetMap contributors, "OpenStreetMap," ODbL 1.0. [Online]. Available: https://www.openstreetmap.org/copyright

[21] OpenStreetMap Wiki, "Overpass API." [Online]. Available: https://wiki.openstreetmap.org/wiki/Overpass_API

[22] D. Zanaga *et al.*, "ESA WorldCover 10 m 2021 v200," Zenodo, 2022, doi: 10.5281/zenodo.7254221.

[23] adsb.lol, "Open ADS-B data (ODbL)." [Online]. Available: https://www.adsb.lol/

[24] IOGP, "EPSG:28992 – Amersfoort / RD New," EPSG Geodetic Parameter Dataset. [Online]. Available: https://epsg.io/28992

[25] pyproj contributors, "pyproj: Python interface to PROJ." [Online]. Available: https://pyproj4.github.io/pyproj/stable/

[26] Open Robotics, "Gazebo Harmonic documentation." [Online]. Available: https://gazebosim.org/docs/harmonic/

[27] Vite contributors, "Vite – Next generation frontend tooling." [Online]. Available: https://vite.dev/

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

[41] L. Meier, D. Honegger, and M. Pollefeys, "PX4: A node-based multithreaded open source robotics framework for deeply embedded platforms," in *Proc. IEEE Int. Conf. Robotics and Automation (ICRA)*, Seattle, WA, USA, 2015, pp. 6235–6240, doi: 10.1109/ICRA.2015.7140074.

[42] PX4 Development Team, "Simulation," PX4 User Guide. [Online]. Available: https://docs.px4.io/main/en/simulation/

[43] C. Crick, G. Jay, S. Osentoski, B. Pitzer, and O. C. Jenkins, "Rosbridge: ROS for non-ROS users," in *Robotics Research* (Springer Proceedings in Advanced Robotics, vol. 100). Cham, Switzerland: Springer, 2017, pp. 493–504, doi: 10.1007/978-3-319-29363-9_28.

[44] M. Everingham, L. Van Gool, C. K. I. Williams, J. Winn, and A. Zisserman, "The PASCAL Visual Object Classes (VOC) challenge," *International Journal of Computer Vision*, vol. 88, no. 2, pp. 303–338, 2010, doi: 10.1007/s11263-009-0275-4.

[45] K. Bernardin and R. Stiefelhagen, "Evaluating multiple object tracking performance: The CLEAR MOT metrics," *EURASIP Journal on Image and Video Processing*, vol. 2008, Art. no. 246309, 2008, doi: 10.1155/2008/246309.

[46] C. D. Manning, P. Raghavan, and H. Schütze, *Introduction to Information Retrieval*. Cambridge, U.K.: Cambridge University Press, 2008.

[47] F. H. Schreutelkamp and G. L. Strang van Hees, "Benaderingsformules voor de transformatie tussen RD- en WGS84-kaartcoördinaten," *NGT Geodesia*, Feb. 2001. [Online]. Available: https://dehollandsecirkel.courant.nu/issue/GEO/2001-02-01/edition/0/page/11

[48] rasterio contributors, "rasterio: Geospatial raster I/O for Python programmers." [Online]. Available: https://rasterio.readthedocs.io/

[49] M. Garland and P. S. Heckbert, "Fast polygonal approximation of terrains and height fields," Carnegie Mellon University, Pittsburgh, PA, USA, Tech. Rep. CMU-CS-95-181, 1995.

[50] V. Agafonkin (Mapbox), "Delatin," and K. Barron, "pydelatin." [Online]. Available: https://github.com/mapbox/delatin; https://github.com/kylebarron/pydelatin

[51] Khronos Group, "glTF 2.0 Specification." [Online]. Available: https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html

[52] International Civil Aviation Organization, *Annex 14 to the Convention on International Civil Aviation – Aerodromes, Volume I: Aerodrome Design and Operations*. Montréal, QC, Canada: ICAO. [Online]. Available: https://store.icao.int/

[53] RobotWebTools, "rosbridge_suite." [Online]. Available: https://github.com/RobotWebTools/rosbridge_suite

[54] Microsoft, "Playwright." [Online]. Available: https://playwright.dev/

[55] Google, "SwiftShader." [Online]. Available: https://github.com/google/swiftshader

# Appendix A – Construction of the Eindhoven 3D Geospatial Model

This appendix gives the technical details of how the 3D geospatial model used for the computer simulation (Section 4.3) was built in ESC 491.

## A.1 Extent of the pilot region and model size

The area of interest (AOI) is defined in the project configuration as 152,761–157,279 m east and 383,434–386,772 m north in the Dutch national grid RD New, approximately 4.5 km × 3.3 km (15.08 km²) around the EHEH runway. Because buildings at the edge of the AOI extend beyond it, the terrain was extended to 152,721–157,591 m east and 383,362–386,892 m north, i.e. 4,870 m × 3,530 m (17.19 km²). The terrain in this window ranges from 14.40 m to 38.20 m NAP (Normaal Amsterdams Peil, the Dutch height datum). Table A.1 gives the size of the model components.

**Table A.1.** Size of the 3D model components (from the model files and the V7 terrain report).

| Component | Vertices | Triangles | Resolution / note |
|---|---|---|---|
| Terrain, V4 (AOI only) | 150,183 | 298,800 | 10 m grid |
| Terrain, V5–V6 (extended window) | 171,911 | 342,144 | 10 m grid |
| Terrain, V7 (extended window) | 294,928 | 588,906 | 1 m cells, maximum vertical error 0.25 m |
| Buildings, V4–V7 (unchanged) | 50,754 | 87,736 | 3,443 LoD1.2-style building prisms |
| Surface layers, V7 | – | – | Four raster layers, 3,896 × 2,824 px at 1.25 m/px |

Table A.1 shows how the terrain developed over the model versions, while the building model was not changed between V4 and V7. The higher triangle count of V7 reflects the finer terrain representation and should not be interpreted as a measured improvement in rendering performance; the surface layers are raster images and therefore have no vertices or triangles. The table documents the scale and level of detail of the model on which the preliminary technical validation of ESC 491 was performed.

## A.2 Coordinate reference system

Raster and building data are delivered in RD New (Amersfoort / RD New, EPSG:28992) [24] with heights in NAP; this was confirmed from the GeoTIFF headers of both DTM files (EPSG:28992, 0.5 m pixels, nodata −9999) and from the 3DBAG file. OpenStreetMap data is delivered in WGS84 (EPSG:4326) and was transformed to RD New with pyproj [25]. All geometry is then shifted to a local metric frame with its origin at the AOI centre (RD 155,020 m, 385,103 m) and heights relative to z₀ = 14.0 m NAP, because absolute RD coordinates lose precision in single-precision graphics arithmetic. For the cursor read-out, the 3D view converts local coordinates back to RD New and to WGS84 with the approximation of Schreutelkamp and Strang van Hees [47].

## A.3 Data processing steps

### Downloading and preparing the datasets

The download scripts query each provider for the AOI and log every request with its result. The AHN DTM and DSM are too large for a single request at 0.5 m, so they were downloaded as 1 km tiles (40 tiles for the AOI) and mosaicked. The AOI DTM has 88.5 % valid pixels; the gaps lie mainly under buildings, as expected for a terrain model. A second DTM was obtained for the extended window; inside the AOI it is identical to the first file. The 3DBAG interface returned 3,472 buildings with their LoD0 footprints and height attributes (ground level, 50th- and 70th-percentile and maximum roof height, roof type).

### Raster and vector processing and coordinate transformations

Raster data (AHN) remain in RD New and are only resampled. 3DBAG footprints are already in RD New and are shifted to the local frame. OpenStreetMap features are transformed from WGS84 to RD New and then rasterised. All outputs use the same origin and z₀, which were fixed in a configuration file when the first models were built and are reused by every later step, so that all layers align.

### Terrain mesh generation

Two methods were used. In V4–V6, the 0.5 m DTM was averaged to 10 m cells, gaps were filled by inverse-distance interpolation [48], and one vertex was placed at each cell; in the extension area, 4.68 % of the cells were interpolated. In V7, the DTM is averaged to 1 m cells using only valid pixels, cells without AHN data are interpolated and recorded in a fill mask, and the grid is triangulated by greedy Delaunay refinement (Delatin) [49], [50] until no cell deviates by more than 0.25 m from the mesh. Flat areas such as the airfield therefore receive large triangles, while ditches and embankments receive small ones. A 0.15 m bound was also tested (990,936 triangles, RMSE 0.047 m) but not adopted, because it nearly doubles the triangle count for a small visual gain.

### Raster, OBJ, GLB and STL conversions

The raster DTM is converted into a triangle mesh. The V4–V6 terrain and the building mesh are stored as Wavefront OBJ; the V7 terrain is stored as binary glTF 2.0 (GLB) [51], which loads faster in a browser than text-based OBJ. Vector surface data are converted into raster PNG textures. No STL conversion is part of the pipeline, because neither the browser model nor the Gazebo world requires STL.

### 3D building models

Each 3DBAG footprint is extruded from its ground height to its 70th-percentile roof height, which corresponds to the flat-roof LoD1.2 representation of 3DBAG [18]. Buildings without height or lower than 2 m are omitted, leaving 3,443 of the 3,472 footprints, which are merged into a single mesh. V7 loads this mesh unchanged and only colours roof and wall faces separately. Real roof shapes are not represented, although 1,706 buildings have the 3DBAG roof type "slanted", because this would require 3DBAG LoD2.2 geometry.

### Merging of geographic layers

All layers share the local frame and are combined in one Three.js scene. The four surface-layer images are composited into one texture and draped on the terrain, and each layer can be shown, hidden or made transparent independently.

### Visualisation of runway, taxiways, aprons, roads, water and land cover

OpenStreetMap features were rasterised at 1.25 m per pixel into four layers (Table A.2). Urban land-use polygons (industrial, residential, military) were not used, because they would cover the whole base, and OpenStreetMap buildings were not used, because 3DBAG provides the building geometry. Areas without mapped land use are shown in a neutral colour labelled "No OSM land use mapped".

**Table A.2.** Surface layers derived from OpenStreetMap.

| Layer | OSM source | Features | Share of model area | Width rule for line features |
|---|---|---|---|---|
| Land use and vegetation | grass, forest, wood, farmland, meadow, scrub, wetland, sand and similar | 1,000 | 54.62 % | Polygons |
| Water | natural = water | 81 | 1.72 % | Polygons |
| Roads and paths | highway lines (7 proposed roads excluded) | 1,866 | 6.26 % | Width tag (122), lanes × 3.5 m (405), otherwise symbolic class width (1,339) |
| Runway, taxiways, aprons | runway (3), taxiway (113), apron (4) | 120 | 3.43 % | Runway: OSM width tag (45 m); taxiway: symbolic 23 m; apron: polygons |

Table A.2 shows that land use and vegetation form by far the largest layer, and how missing width information in OpenStreetMap was handled for line features. These layers make the airfield and its surroundings recognisable in the model, but the symbolic widths are a visual approximation and not measured dimensions.

The symbolic taxiway width of 23 m equals the ICAO Annex 14 taxiway width for code letter E aircraft [52]. It makes the taxiways visible at a realistic scale but is not the measured paved width at EHEH.

## A.4 Differences between the earlier and current 3D proof of concept

V1–V3 were local prototypes (scene, camera, lighting and materials). V4 (6 December 2026) was the first committed version and covered only the AOI; V5 added the extended terrain window; V6 (7 December 2026) added a static status panel. Table A.3 compares V6 with the current proof of concept, V7, and Figures 4.3.2 and 4.3.3 show both versions.

**Table A.3.** Comparison of the V6 and V7 3D models.

| Aspect | V6 | V7 |
|---|---|---|
| Terrain method | AHN DTM averaged to a 10 m grid | AHN DTM, 1 m cells, error-bounded mesh (≤ 0.25 m) |
| Terrain vertices / triangles | 171,911 / 342,144 | 294,928 / 588,906 |
| Terrain RMSE against AHN (Table 4.3.5) | 0.347 m | 0.076 m |
| Buildings | 3,443 LoD1.2-style prisms, one colour | Same geometry, roof and wall colours |
| Surface layers | None | Land use, water, roads, runway, taxiways, aprons |
| Lighting | Fixed lights | Sun position from date and local time, shadow map |
| User interface | Orbit camera, information box | Layer panel, camera presets, north arrow, RD/WGS84 cursor read-out |
| System status display | Static labels | Runtime values, offline test results and live connection shown separately |
| Rendering | Every animation frame | Only after a change; cached shadow map |
| Terrain file format | OBJ | GLB |

Table A.3 shows that the transition from V6 to V7 changed the terrain, the surface layers, the lighting, the user interface and the rendering, while the building geometry remained unchanged. The reduction in terrain RMSE of approximately 78.1 % indicates improved agreement with the source terrain data, not the performance of a completed physics-based simulator, and GPU rendering performance has not yet been measured.

## A.5 Technical problems and solutions

**Table A.4.** Technical problems encountered and solutions applied.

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

Table A.4 is included because several of these solutions directly affect the accuracy and reliability of the model, for example the terrain errors reported in Table 4.3.5, and because they explain design decisions in the dashboard and the data pipeline. One issue remains open: the taxiway widths, for which official BGT data is proposed for ESC 492.


# Appendix B – Preliminary Tests of the Simulation Tools and the 3D Proof of Concept

This appendix gives the details of the preliminary tool, middleware and software tests carried out in ESC 491 for the computer simulation (Section 4.3).

## B.1 Work carried out with Three.js

The Three.js application, served with Vite [27], loads the model files of Section 4.3.2 (Appendix A.3) and provides a layer panel with visibility and opacity control, four camera presets (overview, top, low oblique, face north), a north arrow, a cursor read-out in RD New, WGS84 and model height, and a sun panel. The sun position is computed from the date and local time (Europe/Amsterdam) and drives a directional light with a 4,096 × 4,096 shadow map; sky colour and haze are visual choices, not a physical sky model. To keep the static scene responsive, V7 renders only after a change, recomputes the shadow map only when the sun or a layer changes, and uses grid-accelerated cursor picking. Three.js renders geometry and light only; it does not compute flight dynamics, gravity, collisions, sensors or radio propagation.

## B.2 Status of PX4, ROS 2 and Rosbridge

The preliminary environment tests are listed in Table B.1. The Gazebo physics test and the PX4 checks are separate activities: the physics test ran Gazebo alone in an empty world, whereas PX4 was only checked for a correct installation and has not yet been run.

**Table B.1.** Preliminary simulation and middleware tests (7 December 2026).

| Item | Carried out in ESC 491 | Result | Planned (ESC 492 unless stated) |
|---|---|---|---|
| Gazebo physics | Gazebo Harmonic 8.15.0 (DART engine) in an empty world: start-up, gravity, ground collision | Passed; mean real-time factor 0.9995 at a 1 ms step (four samples) | Collision with the Eindhoven terrain |
| Gazebo Eindhoven world | World-builder script | Tested on format-identical test files only | World checked with the real files (ESC 491 Final Report) |
| PX4 installation | PX4-Autopilot v1.16.2 [41]: source, SITL binary, dependencies, `px4_msgs` version match | Installation verified | – |
| PX4 runtime | Not carried out | – | PX4 SITL flight; PX4–ROS 2 communication; PX4 with Gazebo |
| ROS 2 | ROS 2 Jazzy [7] publisher and subscriber on a test topic (Ubuntu 24.04 under WSL2) | Passed; mean rate 1.000 Hz, intervals 0.999–1.001 s | System topics (Section 4.5) |
| Rosbridge | Rosbridge 2.7.1 [43], [53] WebSocket to a browser test page | Messages received and displayed | Connection to the 3D view; display latency |

Table B.1 establishes the status of individual tools rather than of an integrated simulation. The Gazebo Eindhoven world has been tested only on format-identical test files, so the empty-world physics test and the PX4 installation check do not demonstrate that the Eindhoven environment and PX4 operate together, and neither PX4–ROS 2 communication nor PX4 with Gazebo has been validated. That integration is planned for ESC 492, and the table marks its starting point.

## B.3 System Dashboard and verification tests

The System Dashboard of V7 shows the integration status in three groups, so that test results are not mistaken for live status: runtime values measured by the page (rendering, number of models loaded), offline validation results from the reports of Table B.1 with their test date, and the live connection, which shows "Not connected" because no WebSocket client has been implemented yet. PX4–ROS 2 communication is shown as "Not validated". The software was verified with automated tests in a headless browser (Playwright [54] with SwiftShader software rendering [55]) (Table B.2).

**Table B.2.** Software verification tests of the V7 proof of concept (9 December 2026).

| Test | Result |
|---|---|
| Model loading | Passed: loaded triangle counts equal the files (terrain 588,906; buildings 87,736) |
| Missing model file | Passed: explicit error shown; remaining model still displayed |
| Layer visibility and opacity | Passed |
| Map orientation and cursor read-out | Passed: north up; values inside the expected RD and WGS84 extents |
| Sun position and shadows | Passed: night view dark with shadows off; shadows north-east of buildings for a south-western sun |
| Panel layout at 1400 × 900 and 1920 × 1080 px | Passed: no overlap |
| Console errors | None |

All tests in Table B.2 passed and no console errors were recorded. Because the tests were run in a headless browser with software rendering, they verify correctness and not rendering performance on GPU hardware, which remains to be measured in ESC 492. The results show that the model is loaded and displayed correctly, which is a precondition for using it as the display and scenario space in the evaluation of the system.

## B.4 Further results of the preliminary technical validation

Further results of the preliminary technical validation (Section 4.3.5) are:

- **Layer alignment:** OpenStreetMap layers cover 2.61 % of 3DBAG building pixels at zero shift and 3.35–3.70 % when shifted by 5 m in any direction; no building pixels fall on OpenStreetMap water.
- **Coordinate conversion:** at most 0.3 m difference from pyproj at the AOI corners and centre.
- **Sun position:** within 0.18° elevation and 0.01° azimuth of the astral package for four dates.
- **Cursor picking (software rendering, 1400 × 900 px):** median pick time reduced from 66.5 / 85.1 ms to 1.8 / 2.1 ms (two runs), with no mismatch against the standard Three.js ray caster in 600 random rays; renders per second while idle reduced from 1.7–2 to 0.

Frame rate on GPU hardware was not measured. Software rendering without a GPU gives frame times of about 450–700 ms, which are not representative and are not reported as a result; on a GPU computer the model was only checked visually.
