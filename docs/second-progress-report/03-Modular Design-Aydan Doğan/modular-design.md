# 3 Modular Design

The system is divided into six software components that run on the laptop and exchange data only through defined messages. Section 3.1 shows this division. Section 3.2 shows how one component, visual detection and tracking, is divided into modules, and Section 3.3 explains why it is divided this way.

## 3.1 System components

Figure 3.1 shows the components, the team member responsible for each and the messages between them. Each component is planned as a ROS 2 node [1], and the labels that start with a slash are ROS 2 topics. A component knows only the messages it receives and sends, not how the other components produce them. Each team member can therefore develop and test a component with recorded or mock messages before the other components are ready. The fusion, threat score and C2 subsystem of the first report is shown here as two components, because its two parts exchange data only through messages.

![Figure 3.1 – System component diagram](./component-diagram.png)

**Figure 3.1.** System component diagram.

The camera and Wi-Fi components send their outputs to the fusion and threat assessment component. This component sends tracks to the risk grid and routing component, threat-level changes to the knowledge base, and both to the decision support and C2 interface. The C2 interface collects the risk grid, the safe route and the cited recommendation, and it is the only component the operator uses.

## 3.2 Visual detection and tracking component

This component finds the mock drone in each camera frame and gives it an ID that stays the same from frame to frame. It has four runtime modules and one offline module (Figure 3.2, Table 3.1). The runtime modules run inside one ROS 2 node, because sending full-resolution frames between separate nodes 20 times per second would add copying and delay. Inside the node, each module is a separate class with one input and one output. This is the planned design, and its details may change during the implementation in ESC 492.

![Figure 3.2 – Modules of the visual detection and tracking component](./module-diagram.png)

**Figure 3.2.** Modules of the visual detection and tracking component.

A frame passes through the four runtime modules in order, and only the publisher communicates with another component. The offline model build is connected to the runtime chain by a single file, the TensorRT engine, shown by the dashed arrow.


| Module | Input | Output | Design decision it hides |
|---|---|---|---|
| Frame source | RTSP stream from the IP camera (2560 × 1440, 20 fps) or a recorded video | Decoded frame and its capture time | Decoding method (CPU or GPU); live camera or recording |
| Detector | Frame | Drone boxes (centre, width, height in pixels) with confidence scores | YOLO model [2] and its classes, input size, runtime (PyTorch or TensorRT FP16 [3]) |
| Tracker | Drone boxes and capture time | The same boxes with a persistent track ID | Matching algorithm (ByteTrack [4]) and its thresholds |
| Publisher | Tracked boxes | Message on `/detections` (Table 3.2) | Message transport (ROS 2) |
| Model build (offline) | Labelled drone and bird images | TensorRT engine file | Training data and export settings |

**Table 3.1.** Modules, inputs and outputs.

Table 3.1 shows that each module has one input and one output and hides a different design decision. The output of one module is the input of the next, so a module can be replaced as long as it keeps the same input and output.

The model is trained with two classes, drone and bird. The bird class prevents birds that pass through the scene from being reported as drones; bird detections are dropped inside the detector, and only drone boxes leave it. The YOLO version has not been fixed yet. YOLO11 is the current candidate, and the final choice will be made in ESC 492 by comparing the accuracy (mAP@0.5) and inference time of candidate versions on the same data.

The detector also separates the model from the program that runs it. The model is trained offline and exported to a TensorRT engine file, and the runtime detector only loads this file. TensorRT is therefore not a separate step after YOLO: it is the way the YOLO model is executed on the laptop GPU. The model can be retrained without changing the runtime, and the runtime precision can be changed without retraining the model.

The tracker gives each drone an ID in image coordinates. The fusion and threat assessment component keeps its own track IDs and compares them with the IDs it receives from this component, for example to recognise false detections. In the first report this component also estimated the drone's ground position; this step has moved to the fusion component, which combines the camera detections with the range obtained from the ESP32 RSSI. Table 3.2 gives the message between the two components.


| Field | Type or unit | Meaning |
|---|---|---|
| `header.stamp` | ROS 2 time | Capture time of the frame (not processing time), used to match camera and Wi-Fi evidence |
| `detections[].track_id` | integer | Persistent ID from the tracker |
| `detections[].bbox` | cx, cy, w, h in pixels | Box in full-frame image coordinates |
| `detections[].score` | 0–1 | Detector confidence |

**Table 3.2.** Detection message (`/detections`), one per frame.

The message carries only image coordinates and the capture time, not a position. The capture time allows the fusion component to match each detection with the RSSI measurement taken at the same moment.

## 3.3 Justification

The division follows the information-hiding principle [5]: each module hides one design decision that is likely to change, so a change stays inside one module as long as the module's input and output stay the same. Table 3.3 lists the changes that are expected in this project.


| Change | Why it may happen | Module that changes | Modules that do not change |
|---|---|---|---|
| Different YOLO version, training data or model settings | The model has not been fixed yet and will be chosen after tests in ESC 492 | Detector and model build | Frame source, tracker, publisher, fusion |
| Frame differencing added to YOLO | Tests show false or missed detections that motion information could correct | Detector | Tracker, publisher, fusion |
| Another tracker (e.g. BoT-SORT [6]) | Comparison of track breaks, ID switches and speed on the same video | Tracker settings | Detector, publisher, fusion |
| GPU video decoding | CPU decoding becomes a bottleneck | Frame source | Detector, tracker, publisher, fusion |
| Recorded video instead of the camera | Desk testing before the camera is available, and repeatable evaluation | Frame source input | All other modules |

**Table 3.3.** Expected changes and the modules they affect.

In every row of Table 3.3 the change stays inside this component and does not reach the fusion component, because the detection message in Table 3.2 stays the same.

The division also lets each module be tested on its own, which is the module-level testing stage in Section 4: decoding time per frame for the frame source, inference time and mAP@0.5 for the detector, and track breaks and ID switches for the tracker. Because the frame source accepts recorded video, these tests can be repeated on the same recordings for every change in Table 3.3.

The modules are not fully independent, and two dependencies remain. First, a TensorRT engine is tied to the GPU, the TensorRT version and the input size, so it is rebuilt on the demo laptop after any of these changes. Second, the tracker thresholds depend on the confidence scores the detector produces, so they are tuned again when the model changes, although the tracker code does not change.

## References

[1] S. Macenski, T. Foote, B. Gerkey, C. Lalancette, and W. Woodall, "Robot Operating System 2: Design, architecture, and uses in the wild," *Science Robotics*, vol. 7, no. 66, Art. no. eabm6074, 2022, doi: 10.1126/scirobotics.abm6074.
[2] Ultralytics, "Ultralytics YOLO documentation." [Online]. Available: https://docs.ultralytics.com (accessed Dec. 8, 2026).
[3] NVIDIA, "TensorRT documentation." [Online]. Available: https://docs.nvidia.com/deeplearning/tensorrt/ (accessed Dec. 8, 2026).
[4] Y. Zhang *et al.*, "ByteTrack: Multi-object tracking by associating every detection box," in *Proc. European Conf. Computer Vision (ECCV)*, 2022, pp. 1–21, doi: 10.1007/978-3-031-20047-2_1.
[5] D. L. Parnas, "On the criteria to be used in decomposing systems into modules," *Communications of the ACM*, vol. 15, no. 12, pp. 1053–1058, Dec. 1972, doi: 10.1145/361598.361623.
[6] N. Aharon, R. Orfaig, and B.-Z. Bobrovsky, "BoT-SORT: Robust associations multi-pedestrian tracking," arXiv:2206.14651, 2022.
