# Gazebo, PX4 and ROS 2 Research

**Author:** Yaren Duyan  
**Project:** ESC 491 – UAV-CUAS  
**Pilot Region:** Eindhoven, Netherlands

## 1. Research Objective

The objective of this research is to investigate the integration of Gazebo, PX4 and ROS 2 for a drone simulation and risk map publication system.

The research focuses on testing the decision-support system in a controlled virtual environment without requiring a physical drone.

## 2. Research Scope

- Gazebo simulation environment
- PX4 Autopilot and Software-in-the-Loop (SITL)
- ROS 2 communication architecture
- RViz2 visualization
- Geospatial dataset integration
- Digital Terrain Model (DTM)
- Digital Surface Model (DSM)
- ROS 2 risk map publication

## 3. Geospatial Datasets

| Dataset | Purpose |
|---|---|
| AHN DTM | Terrain elevation modelling |
| AHN DSM | Surface elevation modelling |
| 3DBAG | 3D building geometry |
| OpenStreetMap | Geographic features |
| ESA WorldCover | Land-cover classification |
| Copernicus DEM | Elevation resolution comparison |
| KNMI | Weather observations |
| OpenSky | Air-traffic context |
| adsb.lol | Historical aircraft data |

## 4. Proposed System Architecture

The proposed architecture consists of:

- Gazebo and PX4 SITL
- Risk Map Node
- ROS 2 topics
- RViz2 and dashboard visualization

Simulated drone state information can be used as ground truth for evaluating tracking performance.

## 5. Risk Map Publication

The proposed ROS 2 interface uses:

- Topic: `/risk_map`
- Message type: `nav_msgs/msg/OccupancyGrid`
- Publisher: Risk Map Node
- Subscriber: RViz2 or Dashboard

The interpretation of risk scores must be defined and documented by the project team.

## 6. Proposed Software Environment

| Software | Version |
|---|---|
| Ubuntu | 24.04 LTS |
| Gazebo | Harmonic |
| ROS 2 | Jazzy |
| PX4 | Compatible stable release |
| Micro XRCE-DDS Agent | PX4-compatible version |
| RViz2 | Jazzy-compatible version |
| QGIS | 3.x |
| Python | 3.x |

Additional Python libraries:

- Rasterio
- GeoPandas
- NumPy

## 7. Research Status

- Technology research completed.
- Geospatial dataset applications investigated.
- Simulation architecture proposed.
- ROS 2 risk map interface investigated.
- Full system integration and validation pending.

## 8. Research Report

The complete illustrated research report is available below:

[Gazebo, PX4 and ROS 2 – Research Report (PDF)](./Gazebo_PX4_ROS2_YarenDuyan.pdf)

## 9. References

- [Gazebo Documentation](https://gazebosim.org/docs/)
- [PX4 Documentation](https://docs.px4.io/)
- [ROS 2 Jazzy Documentation](https://docs.ros.org/en/jazzy/)
- Eindhoven Local Data Test – Yağız Akkaya, 8 November 2026.
