# 9. Conclusions

**Owner:** Yağız Akkaya

This section summarises what the project achieved in ESC 491 (9.1), looks back on the first semester (9.2), sets out the work planned for ESC 492 and beyond (9.3), and closes with the main conclusions (9.4).

## 9.1 Summary of ESC 491

The aim of the project is a decision-support system that turns drone detections into an explainable threat picture of a protected site and recommends a response that the operator can check against published doctrine (Section 2.2). In ESC 491 the team designed this system, chose and tested its data, and built and tested the parts that do not depend on the sensor hardware.

The main results of the semester are:

- **Design.** The system was divided into six components that exchange data through ROS 2 messages (Section 2.1.3), and each component was given a published method (Section 5.3). The requirements were written as 13 functional, 6 non-functional and 6 domain requirements (Section 4).
- **Positioning method.** On 8 December 2026 the team replaced a position estimate based on an assumed flight height with one that combines the camera bearing and the range from the ESP32 signal strength. The system no longer needs a value that cannot be justified.
- **Pilot region.** Eindhoven Airport was chosen on 3 December 2026 after the data of four candidates had been downloaded and compared. Of 15 open sources tested, 11 returned usable data (Section 8.2).
- **World model.** The 3D model of the region follows the AHN terrain model with an RMSE of 0.076 m, and the same geometry now opens in Gazebo Harmonic, where 100 dropped test objects came to rest on the terrain and 100 on the roofs without falling through (Sections 8.3 and 8.4).
- **Communication.** The path from ROS 2 through Rosbridge to a browser was tested and delivered messages at a steady 1 Hz (Section 8.5).
- **Camera path.** The motion step that precedes the detector was tested on three public Halmstad videos. One setting found a close drone in 98 % of the labelled frames but a distant one in none, and the most sensitive setting still missed the distant drone in 73 % of the frames (Section 8.6.1).
- **Evaluation plan.** Four evaluation methods, their metrics and acceptance criteria, and eight hypotheses for ESC 492 were defined (Sections 7 and 8.7).

Apart from this first test of the motion step, the sensing and decision components have been designed but not implemented, because the hardware has not been delivered and work on mock data was moved to ESC 492 (Section 6). The evaluation of the knowledge base was postponed by choice, as explained in Section 9.2.2. The complete system has therefore not been tested, and the results above describe its data, its environment and one preparatory step, not its performance.

## 9.2 First-semester retrospective

### 9.2.1 What went well

**Decisions were based on checked data and early tests.** Every pilot-region candidate was backed by an actual data download rather than a description, and the region was chosen on that basis. The same habit caught problems early: the official drone zones turned out to cover the whole Eindhoven map, the runway bearing in a source file was about 4° off, and the 30 m global elevation model was too coarse for line of sight (Section 8.2). The motion-step test showed early that one fixed setting cannot serve both close and distant drones (Section 8.6.1). Each of these would have been more expensive to find during integration.

**Reviews improved the design.** The architecture review of 12 November 2026 and the later review of the positioning method removed assumptions that could not be defended, such as the flight height, and added the time scale that the mapping from campus to Eindhoven needs. The Design Science method adopted in Section 5.1 expects exactly this kind of return from evaluation to design.

**Shared repository and pull requests.** All work is kept in one GitHub repository, and 55 pull requests were merged between November and December 2026. Each report section had an owner and a folder, so several members could write in parallel, and earlier versions could always be recovered.

**Supervisor feedback kept the scope realistic.** The hardware was reduced from four Jetson-based nodes on masts to one IP camera and a laptop in agreement with the supervisors, which made the demonstration affordable and buildable within two semesters.

### 9.2.2 What did not go as planned

**Decisions took longer than planned.** The hardware list was accepted in early November instead of week 3, the pilot region was chosen on 3 December instead of in the first three weeks, and the role of the Wi-Fi receiver was revised twice (Section 6). Each decision was better for the delay, but together they pushed the module prototypes and the end-to-end desk test into ESC 492.

**Hardware dependency.** The ordered hardware had not arrived by the end of the semester. Only an informal desk trial of the signal strength was possible, so no systematic data from the project's own sensors could be collected, and the hypotheses with the greatest risk, the RSSI range error and the zone decision that depends on it (H2 and H5 in Section 8.7), remain untested.

**The simulation platform changed.** The 3D view was first planned in Gazebo, then built in Three.js as a proof of concept, and only at the end of the semester transferred to Gazebo. The Three.js work was not wasted, because it tested the terrain and the coordinates, but the Gazebo world was completed only on 27 December 2026.

**Retrieval evaluation was postponed by choice.** The team gave priority to the pilot-region selection, the simulation demonstration and data collection in ESC 491. A meaningful retrieval test needs a domain-specific document collection and a set of questions with known source passages (Section 7.6), and these did not yet exist; testing retrieval on a general corpus would not have shown whether the system finds the right doctrine passage. The retrieval infrastructure itself is ready, because Yağız Akkaya has built it in earlier RAG projects, so the work left for ESC 492 is the corpus and its evaluation rather than the software.

**Interfaces were defined late.** The message definitions between the components are only partly written (milestone M6 in Section 6), because they depended on decisions that were settled in December. Until they are complete, the components cannot be connected.

**Report coordination.** The second progress report was assembled from four sections written by different members, and the team found inconsistencies between them close to the deadline, for example different statements of the simulation platform and of the report dates. On one occasion a direct edit of the main branch overwrote text that another member had added a few hours earlier; it was recovered from the history the same day.

### 9.2.3 Lessons for ESC 492

1. **Set a decision date together with the options.** A short list of criteria and a date agreed at the start would have led to the pilot-region and hardware decisions sooner.
2. **Work on mock data instead of waiting for hardware.** The modules can be developed with recorded or simulated input through the agreed interfaces, so the delivery date should not stop software work.
3. **Finish the interface definitions first.** They are the precondition for every integration test.
4. **Change shared files only through pull requests,** and check each combined report against all its sections before submission, not only each section on its own.
5. **Keep measured, calculated and planned results apart,** as Section 8 does. This made clear what the team actually knows and will remain the rule for the final evaluation.

## 9.3 Future work

### 9.3.1 Work planned for ESC 492

The preliminary results suggest an order of work that addresses the least certain parts first (Section 8.8.3). Table 9.1 lists the planned work with the hypotheses it tests and the milestones it closes.

**Table 9.1.** Work planned for ESC 492.

| Order | Work | Tests hypothesis | Closes milestone |
|---|---|---|---|
| 1 | Complete the interface definitions between the components | – | M6 |
| 2 | Calibrate the RSSI range model and measure the position error as soon as the hardware arrives (M11) | H2, H3 | – |
| 3 | Tune the motion step (threshold, blur, minimum area) for distant drones, and train and compare YOLO models on the selected datasets and on recordings of the mock drone | H1 | M10 |
| 4 | Implement the threat score and test it on simulated tracks, after adding the zones to the Gazebo world | H5 | M10 |
| 5 | Compute line of sight on the AHN surface model and test the risk grid and A* routing | H4, H6 | M10 |
| 6 | Build the doctrine corpus and the question set, derive the thresholds and actions from the IATA guidance where possible, and evaluate retrieval (Recall@k, MRR), citation correctness and response time | H8 | M10 |
| 7 | Connect the components through ROS 2, run the whole chain on recorded data and measure latency | H7 | M12 |
| 8 | Add PX4 flight dynamics to the Gazebo world when realistic flight is needed | – | – |
| 9 | Run the live campus test with the mock drone and present the results | All | M13, M14 |

Table 9.1 shows that the first two steps are preconditions for most of the others. The RSSI calibration is the first experiment because the positioning method, and through it the zone decision, depends on it. Steps 3 to 6 need no project hardware and can start at the beginning of the semester with public or simulated data, in parallel with the wait for delivery. Step 6 is the retrieval evaluation postponed from ESC 491 (Section 9.2.2); it can start as soon as the doctrine documents are collected, because the retrieval software already exists. The live campus test comes last, because it needs every component and the hardware.

Two further tasks come from the literature review. The full text of the closest works (Section 3.3) will be read before the research gap is stated in a publication or presentation, and the IATA chapter and page references will be checked before they are cited in the decision rules.

### 9.3.2 Beyond ESC 492

Several extensions are outside the scope of the two courses but follow from the limits of the current design:

- **Non-cooperative drones.** The RSSI range works only with the project's own transmitter. A second camera for triangulation or a ranging sensor such as radar would be needed for a real threat (Section 7.7).
- **Several drones.** The tracker assumes a single target; swarms, which the doctrine sources treat as a growing threat, would need multi-target tracking.
- **Trees and detailed buildings.** Trees are not yet part of the 3D model or the Gazebo world, and roofs are flat (Section 8.8.2).
- **Alternative models.** Fuzzy threat scoring, incremental route replanning and learned trajectory prediction remain possible if the simpler methods prove insufficient (Section 5.3.1).
- **Operator evaluation.** The usefulness of the explanations can only be judged by people who would use them. A test with operators, as in the study of Dantas *et al.* (Section 3.2.3), would be the next step after a working system.

## 9.4 Concluding remarks

ESC 491 produced a design with a published method for every component, a pilot region whose data have been tested, and a world model that follows its source data to within a few centimetres and already works as a physical environment in Gazebo. The map is no longer the limiting factor: the accuracy of the low-cost positioning method is. Whether the system can place a drone in the correct zone, and recommend the correct response in time, will be decided by the sensor measurements and the integration tests of ESC 492. The semester also showed the value of testing assumptions early, and the team will apply the same approach to the parts that are still untested.
