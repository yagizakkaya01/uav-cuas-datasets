# 5. Research Method

**Owner:** Aydan Doğan

This section explains which research method the project follows and why (5.1), where its data come from (5.2), which methods are used to implement the system (5.3), and how the system is tested and validated (5.4). The metrics and acceptance criteria are given in Section 7.

## 5.1 Selected method and reasons

The project follows the **Design Science Research Methodology (DSRM)** [1]. In DSRM, the research consists of building an artefact that solves a stated problem and evaluating how well it does so. Our artefact is the UAV Threat Map and Decision Support System. Figure 5.1 shows the six activities of DSRM and how they are applied in this project.

![Figure 5.1 – Research process of the project](./research-process.png)

**Figure 5.1.** Research process of the project.

The dashed arrows are the reason the method suits us: an evaluation result can send the work back to the design or to the requirements. This already happened in ESC 491. The first design estimated the drone's position from an assumed flight height. When we reviewed it, we found that this value could not be justified, and we replaced it with a range measured from the Wi-Fi signal strength. DSRM describes how the research is done; the way the team plans its weekly work is Agile and is described in Section 6.

Table 5.1 compares DSRM with the other methods we considered.

**Table 5.1.** Research methods considered.

| Method | What it would show | Decision |
|---|---|---|
| Simulation study only | Behaviour of the threat score, risk map and routes in many scenarios | Not enough alone: gives no evidence that a real camera and receiver can detect a drone |
| Controlled experiment on one component | Accuracy of, for example, the detector | Not enough alone: does not show whether the components work together as decision support |
| Field deployment at an airport | Performance under real conditions | Not possible: cost, flight permissions and safety |
| Design science (DSRM) | Whether the designed system works and meets its requirements | **Selected**; simulation and controlled experiments are used inside its evaluation activity |

Table 5.1 shows that the first two methods are not rejected but become parts of the evaluation. DSRM was selected for three reasons:

1. **The result is a system.** The aim is to build a working and explainable decision-support system, not to test a single hypothesis.
2. **The parts are different in nature.** Computer vision, wireless ranging, geospatial analysis and language models need different tests. DSRM allows several evaluation methods in one project.
3. **The design changes as we learn.** The hardware scope, the positioning method and the restricted zones all changed during ESC 491. DSRM treats such changes as part of the process.

## 5.2 Data and sources

The project uses three kinds of data:

- **Literature and documents** support the design decisions. The methods in Section 5.3 come from published sources, except the threat score, which the team defined in its computational model [11].
- **Open datasets** provide the pilot region and the training images. The Eindhoven terrain, buildings and air traffic come from open sources that were downloaded and checked in ESC 491 (Section 8.2). The detector will be trained on two public datasets that contain both drones and birds: AOD-4 [2] and Drone vs. Bird [3].
- **Our own measurements** will be collected on campus in ESC 492: camera recordings of the mock drone, the matching Wi-Fi signal logs, and surveyed reference positions.

A value that can be measured is not assumed. Camera parameters, the signal-strength model and the detection range will therefore be obtained by calibration when the hardware arrives. Values that remain assumptions, such as the threat weights, are stated as assumptions and examined in a sensitivity analysis (Section 7.4.3).

## 5.3 Implementation methods

### 5.3.1 Methods of each component

The system is divided into components that run as ROS 2 nodes [4] and exchange data only through defined messages. Each component can therefore be developed with recorded or mock data, and one method can be replaced without changing the other components. For the first version we chose the simplest established method that meets the requirement (Table 5.2).

**Table 5.2.** Implementation methods and reasons for their selection.

| Task | Method | Reason for the choice |
|---|---|---|
| Finding the drone in the image | Frame differencing [5], then YOLO [6] | The camera is fixed, so motion shows where to look; YOLO then decides what the moving object is (Section 5.3.2) |
| Keeping the drone's identity | ByteTrack [7] | Also uses low-confidence boxes, which helps when a small drone is detected weakly in some frames |
| Direction of the drone | Calibrated camera model [8] | Converts the pixel position into azimuth and elevation using measured camera parameters |
| Range of the drone | Log-distance path-loss model [9] | Gives a range from the ESP32 signal strength without assuming a drone size or flight height |
| Fusion of direction and range | Constant-velocity extended Kalman filter [10] | Weighs the precise direction and the rough range by their uncertainty and also estimates velocity |
| Threat level | Weighted score with fixed rules for restricted zones [11] | Transparent: the operator can see which feature raised the level |
| Safe route | Risk grid with A* search [12] | Finds the lowest-cost route on the grid when distance and risk are combined |
| Recommendation | Rule table, explained with retrieval-augmented generation (RAG) [13] | A fixed rule selects the action; the language model only explains it and cites the document and page |

Two principles are common to the choices in Table 5.2: each method can be explained to the operator, and each can be tested separately. More complex alternatives, such as fuzzy threat scoring or incremental route replanning, remain possible extensions if the evaluation shows that they are needed [11].

### 5.3.2 Visual detection method

The camera is fixed and watches one area. The detection method uses this: a motion step first finds where something has changed, and YOLO examines only those regions (Figure 5.2).

![Figure 5.2 – Visual detection path](./detection-path.png)

**Figure 5.2.** Visual detection path.

**Motion step.** Each greyscale frame is compared with the previous one, pixel by pixel [5]:

D(x, y) = | Iₜ(x, y) − Iₜ₋₁(x, y) |

A pixel is marked as moving if D is greater than a threshold T. Neighbouring moving pixels are joined into regions, very small regions are removed as noise, and each remaining region is cut out of the full-resolution frame with a margin around it. If no region remains, YOLO is not run for that frame.

**Detection step.** YOLO classifies each region as drone, bird or neither. Only drone boxes are kept, converted back to full-frame coordinates and passed to the tracker. The motion step alone cannot do this, because birds, moving branches and the person carrying the mock drone also cause motion.

**Reasons.** The main reason is the size of the target. The camera gives frames 2560 pixels wide, while YOLO models commonly work on inputs of 640 pixels. Reducing the whole frame to this size would, for example, shrink a drone 40 pixels wide to 10 pixels. Cutting out the region keeps its original resolution. Published work with fixed cameras supports this order of steps. Lv *et al.* [14], who used the older YOLOv5s model, placed a background-difference step before the detector and raised mAP@0.5 from 73.3 % to 97.0 % on their high-resolution drone dataset. We do not use this model; the study is cited because it tests the same order of steps. Seidaliyeva *et al.* [15] also detected moving objects first and then classified them as drone, bird or background.

These studies also show what we must check. In [14] the combination was slower than YOLOv5s alone (9.2 against 21.0 FPS), so the gain is in accuracy and the speed has to be measured. Both studies subtract a background model instead of the previous frame. We start with frame differencing because it needs no background model and adapts at once to changes in daylight. Its known weakness is that a drone that stops moving disappears from the difference image. This is not expected to be a problem in the demo, because the mock drone is carried by hand on a pole and is never completely still. For a drone that hovers for a long time, background subtraction would be the alternative.

The YOLO version is not fixed yet. YOLO11 is the current candidate; it was also used in a recent entry to the Drone-vs-Bird challenge [16]. The final version will be selected by experiment (Table 5.3). It will run on the laptop GPU through TensorRT [17].

## 5.4 Testing and validation methods

Testing checks that each part works as specified. Validation checks that the complete system meets the requirements and is useful for its purpose. Both follow the same three stages:

1. **Module tests.** Each component is tested alone with recorded or mock input.
2. **Desk integration.** The whole chain runs on recorded video and Wi-Fi logs, and the decision components run on simulated drone tracks over the Eindhoven model.
3. **Campus test.** The live system observes the mock drone in the demo area, and its output is compared with surveyed positions.

The results of the first two stages are used to improve the design, and the campus test is judged against the acceptance criteria. Section 7 describes the test bed, simulations, analytical models and emulation used in these stages, and Section 8.7 lists the hypotheses to be tested.

For visual detection, the open design choices will be settled by the experiments in Table 5.3.

**Table 5.3.** Planned experiments for the visual detection method (ESC 492).

| Question | Experiment | Measured |
|---|---|---|
| Which motion threshold T should be used? | Run the motion step on recorded video with different thresholds | Share of drone frames in which the drone's region is passed on; number of other regions per frame |
| Which YOLO version should be used? | Train candidate versions on the same data and test them on the same images | mAP@0.5; inference time per frame on the demo laptop |

Table 5.3 shows that one experiment sets up the motion step and the other selects the model. Both can start with public videos and images, before the hardware arrives. The selected detector must then reach at least 0.70 mAP@0.5 and 10 FPS (NFR-6 and NFR-2, Section 4).

Three rules keep the results reliable:

- Recordings used for training or for setting thresholds are not used for the final test. Data are divided by recording, not by frame, because neighbouring frames are almost identical.
- When two methods are compared, they run on the same recordings and the same computer.
- Campus measurements, simulation results and calculated values are reported separately.

The method has one main limit: the sensing part is tested only at campus scale with a cooperative mock drone, and the decision part only on simulated or scaled tracks. The results will show that the design works under these conditions, not that it is ready for use at a real airport.

## References

*Numbering is local to this section and will be merged with the reference list of the combined report.*

[1] K. Peffers, T. Tuunanen, M. A. Rothenberger, and S. Chatterjee, "A design science research methodology for information systems research," *Journal of Management Information Systems*, vol. 24, no. 3, pp. 45–77, 2007, doi: 10.2753/MIS0742-1222240302.

[2] Soni *et al.*, "AOD-4: Air borne object detection" (dataset), Mendeley Data, V1, doi: 10.17632/cd5z895tr2.1; described in *Data in Brief*, vol. 56, Art. no. 110801, 2024.

[3] Shandilya *et al.*, "Drone vs. Bird" (YOLO dataset), Mendeley Data, V5, doi: 10.17632/6ghdz52pd7.5; described in *Data in Brief*, 2023.

[4] S. Macenski, T. Foote, B. Gerkey, C. Lalancette, and W. Woodall, "Robot Operating System 2: Design, architecture, and uses in the wild," *Science Robotics*, vol. 7, no. 66, Art. no. eabm6074, 2022, doi: 10.1126/scirobotics.abm6074.

[5] A. J. Lipton, H. Fujiyoshi, and R. S. Patil, "Moving target classification and tracking from real-time video," in *Proc. 4th IEEE Workshop on Applications of Computer Vision (WACV)*, Princeton, NJ, USA, 1998, pp. 8–14, doi: 10.1109/ACV.1998.732851.

[6] Ultralytics, "Ultralytics YOLO documentation." [Online]. Available: https://docs.ultralytics.com (accessed Dec. 8, 2026).

[7] Y. Zhang *et al.*, "ByteTrack: Multi-object tracking by associating every detection box," in *Proc. European Conf. Computer Vision (ECCV)*, 2022, pp. 1–21, doi: 10.1007/978-3-031-20047-2_1.

[8] Z. Zhang, "A flexible new technique for camera calibration," *IEEE Transactions on Pattern Analysis and Machine Intelligence*, vol. 22, no. 11, pp. 1330–1334, 2000, doi: 10.1109/34.888718.

[9] T. S. Rappaport, *Wireless Communications: Principles and Practice*, 2nd ed. Upper Saddle River, NJ, USA: Prentice Hall, 2002.

[10] R. E. Kalman, "A new approach to linear filtering and prediction problems," *Journal of Basic Engineering*, vol. 82, no. 1, pp. 35–45, 1960, doi: 10.1115/1.3662552.

[11] Y. Akkaya, "Computational model of the UAV Threat Map and Decision Support System," ESC 491 project document, Nov.–Dec. 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/computational-model/computational-model.md

[12] P. E. Hart, N. J. Nilsson, and B. Raphael, "A formal basis for the heuristic determination of minimum cost paths," *IEEE Transactions on Systems Science and Cybernetics*, vol. 4, no. 2, pp. 100–107, 1968, doi: 10.1109/TSSC.1968.300136.

[13] P. Lewis *et al.*, "Retrieval-augmented generation for knowledge-intensive NLP tasks," in *Advances in Neural Information Processing Systems (NeurIPS)*, vol. 33, 2020, pp. 9459–9474. [Online]. Available: https://arxiv.org/abs/2005.11401

[14] Y. Lv, Z. Ai, M. Chen, X. Gong, Y. Wang, and Z. Lu, "High-resolution drone detection based on background difference and SAG-YOLOv5s," *Sensors*, vol. 22, no. 15, Art. no. 5825, 2022, doi: 10.3390/s22155825.

[15] U. Seidaliyeva, D. Akhmetov, L. Ilipbayeva, and E. T. Matson, "Real-time and accurate drone detection in a video with a static background," *Sensors*, vol. 20, no. 14, Art. no. 3856, 2020, doi: 10.3390/s20143856.

[16] R. Laroca, M. dos Santos, and D. Menotti, "Improving small drone detection through multi-scale processing and data augmentation," arXiv:2504.19347, 2025.

[17] NVIDIA, "TensorRT documentation." [Online]. Available: https://docs.nvidia.com/deeplearning/tensorrt/ (accessed Dec. 8, 2026).
