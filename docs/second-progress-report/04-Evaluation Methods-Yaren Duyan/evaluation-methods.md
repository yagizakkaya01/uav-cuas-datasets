# 4 Evaluation Methods

## 4.1 Evaluation Strategy

The UAV Threat Map and Decision Support System will be evaluated using a combination of four complementary methods: a physical test bed, computer simulation, analytical models, and emulator-based testing. This combined approach is selected because the system includes both hardware and software components that cannot be fully evaluated using a single method.

The evaluation process will be conducted in three stages:

- **Module-level testing:** Each system module will be evaluated independently to verify its functionality and performance.
- **Desk integration testing:** The modules will be integrated and evaluated using recorded sensor data and computer-generated test scenarios.
- **Live system testing:** The integrated system will be evaluated in the physical campus test area using an IP camera, an ESP32-based Wi-Fi receiver, and a mock drone.

Real geospatial datasets from the Eindhoven pilot region will be used for computer simulation, while physical sensor measurements will be collected in the campus test area. Simulated scenarios and physical measurements will be reported separately to ensure transparency and avoid misinterpretation of the results.

System performance will be assessed using the evaluation metrics and acceptance criteria established in Table 5.2 of the First Progress Report. These criteria will be extended by specifying the evaluation method, required data, and acceptance threshold for each module. Any remaining numerical thresholds will be finalised in consultation with the team members and project supervisors before formal testing.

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

## 4.4 Analytical Models

## 4.5 Emulator-Based Evaluation

## 4.6 Evaluation Metrics and Acceptance Criteria

## 4.7 Evaluation Limitations
