# 2. Introduction

**Owner:** Mert Gökalp

## 2.1 Statement of the problem

### 2.1.1 What is the problem?

Small commercial drones are cheap, easy to buy and hard to see. Over the past decade they have gone from a hobbyist curiosity to a real security problem for airports, military bases and other critical sites. When one appears near such a site, the people protecting it have to answer three questions quickly: is it really a drone, how dangerous is it, and what should we do about it? This project tries to answer all three. A deep-learning detector recognises the drone in a camera image, and a Wi-Fi receiver confirms that its signal is present and estimates its distance from the signal strength. The system then places the drone on a real terrain model of the protected site, estimates how threatening it is, and recommends a response that the operator can check against published doctrine.

### 2.1.2 Why does it matter?

The problem is no longer hypothetical. In December 2018 drone sightings closed London Gatwick for 33 hours [1]. On 22 November 2025, civil and military flights at Eindhoven were halted for about two hours after drones were reported near the airfield [2], and an IISS study counted 144 drone incidents across 13 European countries between August 2024 and February 2026 [3]. In the United States, the FAA receives more than 100 reports of drone sightings near airports every month [4], and in July 2026 NATO allies announced that they would invest more than 40 billion dollars in counter-drone capabilities over five years [5].

Detecting these aircraft is hard. Small drones have radar cross-sections well below 0 dBsm, so radar alone often misses them [6], and studies of airport protection recommend combining several types of sensors rather than relying on one [7]. Detection, however, is only half of the job. Once a track appears, an operator still has to judge, usually within seconds, which assets are exposed, whether the terrain hides the drone's approach, and which procedure applies. Most counter-UAS products put their effort into the sensors and effectors: radar, RF, electro-optical and acoustic detection, and jamming or interception. As far as we can tell from public documentation, their command-and-control software fuses tracks and assigns effectors, but it does not explain why a track is dangerous in terms of the terrain, the protected assets and doctrine. Türkiye's national UAV traffic platform İHATTYS, announced in 2026, is meant to monitor and manage drone traffic through flight notifications and permits [8]; a drone that does not announce its flight is outside its scope by definition. This is the gap we want to address: an explainable layer between "a drone has been detected" and "this is what to do". The project does not build radar sensing or any means of neutralising a drone; it uses a camera for detection and a 2.4 GHz Wi-Fi receiver for confirmation and ranging, and concentrates on assessment and decision support. Terrain effects such as line of sight are computed on the terrain model of the pilot region, onto which the detections from the flat campus demo area are mapped.

### 2.1.3 How do we address it?

The system is divided into six software components that run on one laptop and exchange data only through defined ROS 2 messages (Section 5.3):

- **Visual detection and tracking** finds the drone in the IP camera stream with frame differencing and a YOLO detector, and keeps the same ID for it from frame to frame.
- **Wi-Fi sensing** uses an ESP32 receiver to confirm that the 2.4 GHz signal of the mock drone is present and to estimate its range from the received signal strength (RSSI).
- **Fusion and threat assessment** combines the camera bearing and the RSSI range into a 3D position, tracks the drone with a Kalman filter and computes a threat score that shows how it was calculated. No flight height or drone size has to be assumed.
- **Risk grid and routing** places the track on a terrain and building model of the pilot region, spreads its risk over a grid while taking line of sight into account, and computes safe routes.
- **Knowledge base** uses retrieval-augmented generation [9] to find relevant passages in unclassified counter-UAS doctrine such as ATP 3-01.81 [10].
- **Decision support and C2 interface** selects the recommended action with fixed rules, adds an explanation that cites the document and page it is based on, and shows tracks, alerts and recommendations on a web map with MIL-STD-2525D / APP-6D symbols [11].

The responsibilities of each team member are given in Section 6.3.

The whole system is built on real, openly available data instead of invented inputs: terrain heights from AHN [12], buildings from 3DBAG [13], land use, roads and the runway from OpenStreetMap [14], archived air traffic from adsb.lol [15], and two public image datasets with both drones and birds, AOD-4 [16] and Drone vs. Bird [17], for training the detector. Every source is catalogued in the project repository [18].

The system will be demonstrated physically on campus. After discussions with our supervisors, the setup has been deliberately kept small:

- One fixed PoE IP camera on a tripod watches an area of roughly 15 m × 17 m next to Academic Hall 1.
- All processing runs on a single laptop, and the language model is accessed through an API.
- A 3D-printed mock drone carrying an ESP32 transmitter plays the intruder.

The first design used four Jetson-based sensor nodes on masts. It was narrowed to this setup between 28 October and 2 November 2026 (Section 6.1). Because each additional camera would run the same pipeline, more cameras could be added later. The hardware has been ordered but has not arrived yet, so the campus demonstration is planned for ESC 492.

Detections from the demo area will be shown on the terrain model of the pilot region, Eindhoven Airport (EHEH). It was chosen on 3 December 2026, after the data of four candidates (Eindhoven, Gatwick, Aalborg and Akrotiri/Chania) had been compared. In ESC 491 the region was built as a 3D proof of concept in Three.js, and a first version of the map was opened in Gazebo Harmonic (Section 8.4). In ESC 492 the Gazebo map will be extended with PX4 and ROS 2 into the main simulation platform. Campus tracks are mapped onto the Eindhoven model with a distance scale of 100 and a time scale of 10, and such results are reported as scaled demonstrations, not as measurements at Eindhoven (Section 7.3).

## 2.2 Aim and objectives

**Aim:** To design and demonstrate a decision-support system that turns UAV detections into a live, explainable threat picture of a protected site and recommends a response the operator can verify.

**Objectives:**

1. Detect a single mock UAV in the camera stream in daylight and estimate its 3D position from the camera bearing and the range obtained from the Wi-Fi signal strength, without assuming a flight height, showing it on the map within the latency set in the non-functional requirements and within a detection range to be agreed with the supervisors.
2. Confirm the drone's presence from changes in the 2.4 GHz Wi-Fi background of the demo area and estimate its range from the received signal strength, accepting a confirmation only together with a camera track, so that other transmitters such as campus Wi-Fi and phones cannot confirm a drone on their own.
3. Build a terrain and infrastructure model of the Eindhoven pilot region from open data, and use it to compute line of sight, a risk grid and safe routes.
4. Retrieve relevant passages from unclassified counter-UAS doctrine and generate recommendations in which every statement cites its source document and page.
5. Fuse camera and Wi-Fi evidence into a single threat score that shows how it was calculated, and present tracks, alerts and recommendations on a web map with MIL-STD-2525D / APP-6D symbols, logging every operator decision.
6. Test the complete pipeline end to end, first on recorded data and then live in the demo area, against the acceptance criteria in Section 7; the thresholds that are still open will be agreed with the supervisors before the tests.

## References

[1] Flight Safety Foundation, "Gatwick reopens after drone siege," 21 Dec. 2018. [Online]. Available: https://flightsafety.org/gatwick-reopens-after-drone-siege/

[2] Al Jazeera, "Air traffic suspended at Netherlands airport after drone sightings," 22 Nov. 2025. [Online]. Available: https://www.aljazeera.com/news/2025/11/22/air-traffic-suspended-at-netherlands-airport-after-drone-sightings

[3] C. Edwards, R. Fox O'Loughlin, and L. Bearn, "Russia's UAV campaign over Europe," International Institute for Strategic Studies (IISS), London, U.K., Jul. 2026. [Online]. Available: https://www.astrid-online.it/static/upload/russ/russia-uav-campaign-over-europe.pdf

[4] Federal Aviation Administration, "Drone sightings near airports." [Online]. Available: https://www.faa.gov/uas/resources/public_records/uas_sightings_report

[5] NATO, "NATO Allies invest 40 billion dollars in counter-drone capabilities and drone training," 7 Jul. 2026. [Online]. Available: https://www.nato.int/en/news-and-events/articles/news/2026/07/07/nato-allies-invest-40-billion-dollars-in-counter-drone-capabilities-and-drone-training

[6] M. Ezuma, C. K. Anjinappa, M. Funderburk, and I. Guvenc, "Radar cross section based statistical recognition of UAVs at microwave frequencies," arXiv:2102.11954, 2021. [Online]. Available: https://arxiv.org/abs/2102.11954

[7] G. Lykou, D. Moustakas, and D. Gritzalis, "Defending airports from UAS: A survey on cyber-attacks and counter-drone sensing technologies," *Sensors*, vol. 20, no. 12, Art. no. 3537, 2020, doi: 10.3390/s20123537.

[8] TRT Haber, "SHGM'nin 'İnsansız Hava Aracı Sistemleri Talimatı' yayımlandı" [SHGM's Unmanned Aircraft Systems Instruction published], 30 Jul. 2026. [Online]. Available: https://www.trthaber.com/haber/ekonomi/shgmnin-insansiz-hava-araci-sistemleri-talimati-yayimlandi-952622.html

[9] P. Lewis et al., "Retrieval-augmented generation for knowledge-intensive NLP tasks," in *Proc. Advances in Neural Information Processing Systems (NeurIPS)*, 2020.

[10] Headquarters, Department of the Army, "Counter-unmanned aircraft system (C-UAS)," ATP 3-01.81, Washington, DC, USA, 11 Aug. 2023. [Online]. Available: https://irp.fas.org/doddir/army/atp3-01-81.pdf

[11] U.S. Department of Defense, *Department of Defense Interface Standard: Joint Military Symbology*, MIL-STD-2525D, Jun. 10, 2014. Distribution A: approved for public release. [Online]. Available: https://everyspec.com/MIL-STD/MIL-STD-2000-2999/MIL-STD-2525D_50933/

[12] Het Waterschapshuis and Rijkswaterstaat, "Actueel Hoogtebestand Nederland (AHN)." [Online]. Available: https://www.ahn.nl/ (data service: https://service.pdok.nl/rws/ahn/wcs/v1_0)

[13] 3D geoinformation research group, TU Delft, "3DBAG." [Online]. Available: https://3dbag.nl/

[14] OpenStreetMap contributors, "OpenStreetMap," ODbL 1.0. [Online]. Available: https://www.openstreetmap.org/copyright

[15] adsb.lol, "Open ADS-B data (ODbL)." [Online]. Available: https://www.adsb.lol/

[16] V. Soni, D. Shah, and J. Joshi, "AOD 4: Dataset for air borne object detection," Mendeley Data, V1, 2024, doi: 10.17632/cd5z895tr2.1; described in V. Soni *et al.*, "Introducing AOD 4: A dataset for air borne object detection," *Data in Brief*, vol. 56, Art. no. 110801, 2024, doi: 10.1016/j.dib.2024.110801. [Online]. Available: https://data.mendeley.com/datasets/cd5z895tr2/1

[17] A. Srivastav, S. K. Shandilya, A. Datta, K. Yemets, and A. Nagar, "Segmented dataset based on YOLOv7 for drone vs. bird identification for deep and machine learning algorithms," Mendeley Data, V5, 2023, doi: 10.17632/6ghdz52pd7.5; described in S. K. Shandilya *et al.*, "YOLO-based segmented dataset for drone vs. bird detection for deep and machine learning algorithms," *Data in Brief*, 2023, doi: 10.1016/j.dib.2023.109355. [Online]. Available: https://data.mendeley.com/datasets/6ghdz52pd7/5

[18] Y. Akkaya, Y. Duyan, A. Doğan, M. Gökalp, and A. M. İş, "uav-cuas-datasets: ESC 491 UAV Threat Map and Decision Support System," GitHub repository, 2026. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets
