# 3. Literature Review

**Owner:** Yağız Akkaya

This section reviews the background of the problem (3.1), earlier work on each part of the system (3.2) and the works closest to the project as a whole (3.3), and then states the research gap (3.4). It updates the literature review of the first progress report: the sensor, data and dataset parts now follow the design decisions made later in ESC 491, and Sections 3.2.2, 3.2.3 and 3.3 are new.

## 3.1 Theoretical background

### 3.1.1 The problem

Small drones have repeatedly closed airports and alarmed military bases. A survey of airport incidents lists ten serious cases between 2016 and 2019 [1], and a later study counts 144 incidents in 13 European countries between August 2024 and February 2026 [2]. Table 3.1 shows four cases from the regions the team has studied.

**Table 3.1.** Example drone incidents.

| Date | Location | Impact | Sources |
|---|---|---|---|
| Dec 2018 | Gatwick Airport, UK | Closed for about 30 hours; about 1,000 flights and more than 140,000 passengers affected | [3], [4] |
| Sep 2025 | Aalborg Airport, Denmark | Drones seen at night for about 3 hours; flights suspended | [5] |
| Nov 2025 | Volkel Air Base, Netherlands | Guards saw up to 10 drones over the base at night; the drones flew away and were not found | [6] |
| Nov 2025 | Eindhoven Airport, Netherlands | All civil and military flights halted for about two hours | [7] |

The four incidents in Table 3.1 share one pattern: a drone is reported, nobody can confirm what it is or where it is going, and the site closes as a precaution. The disruptions lasted from about two hours to more than a day, and airlines carry most of the resulting losses [4]. Jamming the drone is not a simple answer, because it is legally restricted for civil use and can disturb the airport's own landing systems [1]. The main need is therefore to detect the drone quickly and to help the operator decide what to do. The Eindhoven incident later became the reference scenario of the project, because its open data, including measured building heights, were the most detailed of the four candidates (Section 3.1.3).

### 3.1.2 Sensors

Each type of sensor has a different weak point (Table 3.2).

**Table 3.2.** Sensors for small-drone detection.

| Sensor | Strength | Weakness | Sources |
|---|---|---|---|
| Radar | Main detection layer at airports | Small drones reflect very little radar energy and look like birds | [1], [8], [9] |
| RF receiver | Detects the drone's radio link; signal strength gives a rough range | Misses drones that do not transmit; range depends on the unknown transmit power | [1], [9], [10] |
| Camera | Lets a human confirm the target; gives a precise direction | Needs a clear line of sight; a distant drone covers only a few pixels, so range is limited | [1], [11] |
| Acoustic | Works without a radio signal | Short range (under 300 m); unreliable in airport noise | [1] |

Table 3.2 shows that no sensor covers the weak points of all the others. Measurements of commercial drones gave radar reflections far below those of normal aircraft [8], and tests reported in a recent survey show that standard airport radar could not reliably track small drones beyond 500 m [12]. The main survey on airport protection therefore concludes that a single sensor technology is not enough [1]. The project combines the two low-cost sensors in the table whose strengths complement each other: the camera gives a precise direction, and the 2.4 GHz receiver gives a range. The range comes from the log-distance path-loss model, in which the received signal strength (RSSI) falls with the logarithm of distance [10]. This works in the campus demonstration only because the mock drone carries a known ESP32 transmitter. A hostile drone may not transmit, and its transmit power is unknown, so this range method does not carry over to a real threat; a real system would need a second camera or a ranging sensor such as radar (Section 7.7).

### 3.1.3 Map data

Sensors need a clear line of sight, so the system must know the height of the terrain, the buildings and the trees. Global elevation models give terrain heights on a 30 m grid [13], and OpenStreetMap adds roads, buildings, land use and site boundaries [14]. Some countries publish far more detailed data. The Dutch AHN height model covers the Netherlands at 0.5 m [15], and the 3DBAG dataset gives the height of every building in the country, with an error below 31 cm for 95 % of buildings [16]. Normal air traffic can be taken from ADS-B networks such as the OpenSky Network [17] and the adsb.lol archive [18]. They only show aircraft that broadcast their position, so drones must be detected by the project's own sensors.

**Table 3.3.** Open map data considered for the pilot region.

| Data | Resolution or content | Role in the project | Sources |
|---|---|---|---|
| Copernicus GLO-30 elevation model | 30 m grid, worldwide | Comparison only | [13] |
| AHN terrain and surface model | 0.5 m, Netherlands | Terrain, buildings and trees for line of sight | [15] |
| 3DBAG | Height of every building in the Netherlands | Building geometry of the world model | [16] |
| OpenStreetMap | Roads, runway, land use, site boundaries | Protected assets and map layers | [14] |
| OpenSky Network, adsb.lol | Broadcast positions of aircraft | Background air traffic and the incident timeline | [17], [18] |

Table 3.3 explains why the project works on a Dutch pilot region. The national data are about 60 times finer than the global model, and the difference matters for line of sight: in the team's test of the Eindhoven area the 30 m model differed from AHN by 3.27 m RMSE, comparable to the height of a building or a tree line (Section 8.2). A global model could therefore show a drone as visible when it is actually hidden. The air-traffic sources give background traffic but no drone positions.

## 3.2 Previous work

### 3.2.1 Detecting small drones in images

Visual detection is the first step of the system, and the main difficulty in the literature is the size of the target. A small drone at a distance covers only a few pixels and is easily confused with a bird. Table 3.4 lists the studies and datasets that shaped the detection design.

**Table 3.4.** Key studies and datasets on visual drone detection.

| Study | Year | Main finding | Use in the project |
|---|---|---|---|
| Svanström, Alonso-Fernandez and Englund, *Data in Brief* [11] | 2021 | Open infrared and visible dataset recorded at airports, with drones, birds, aircraft and helicopters | Test videos for the motion step (Section 8.6.1); shows how range limits detection |
| Seidaliyeva, Akhmetov, Ilipbayeva and Matson, *Sensors* [19] | 2020 | With a static camera, moving objects are found first and then classified as drone, bird or background | Supports the motion step before the detector |
| Lv *et al.*, *Sensors* [20] | 2022 | A background-difference step before a YOLOv5s detector raised mAP@0.5 from 73.3 % to 97.0 % on high-resolution images, but lowered the frame rate from 21.0 to 9.2 FPS | Supports cropping moving regions at full resolution; frame rate must be measured |
| Laroca, dos Santos and Menotti, IJCNN [21] | 2025 | A YOLOv11 detector with multi-scale processing and copy-paste augmentation won the 8th Drone-vs-Bird Detection Grand Challenge | Current candidate model and training techniques |
| Soni *et al.*, AOD-4 dataset [22] | 2024 | 22,516 images in four classes, including drones and birds | Training data |
| Shandilya *et al.*, Drone vs. Bird dataset [23] | 2023 | About 20,900 images of drones and birds, already in YOLO format | Training data |

Table 3.4 shows a consistent picture. Detecting the whole frame at a reduced size loses small drones, so the studies that use fixed cameras first find the moving region and then examine it at full resolution [19], [20]. This is the order adopted in the project's detection path (Section 5.3.2). The same studies also show the cost: the combination in [20] was more accurate but slower, so the frame rate has to be measured on the project laptop against NFR-2. The bird class is present in every dataset selected for training, because birds are the most likely false alarm near an airfield [1]. The first progress report had listed the DUT Anti-UAV and UAVSwarm camera datasets and the DroneRF radio dataset. They were replaced by the two datasets in the table because these contain birds and, in the case of the radio data, because the project no longer classifies the drone's own control link.

### 3.2.2 Threat assessment and the management of drone intrusions

After a drone is detected, the system has to judge how dangerous it is and what the airport should do. Table 3.5 compares four studies that address this step.

**Table 3.5.** Studies on threat assessment and on managing drone intrusions.

| Study | What is decided | Method | Evaluation |
|---|---|---|---|
| Pascarella *et al.*, *Aerospace* [24] | Risk of a drone intrusion for a whole airport | Airport vulnerability index combined with event trees | Case study of Milan Malpensa |
| Pascarella *et al.*, *Information* [25] | How the airport keeps operating during an intrusion | Operational concept with white, yellow, orange and red alert zones around each critical asset; operations are interrupted only for a red-zone infringement | Real-time simulations of Milan Malpensa and event-tree analysis |
| Arapoglou, Zacharia and Papoutsidakis, *Sensors* [26] | Which sensors and sensor pairs to deploy | Three-stage fuzzy inference system | MATLAB simulation of two scenarios |
| Guo, *Informatica* [27] | Whether a UAV in a flying ad hoc network behaves maliciously | Mamdani fuzzy inference on four network features | Simulation on a 1,000-sample public dataset |

Table 3.5 shows that the closest study to the project is the operational concept of Pascarella *et al.* [25]. Its alert zones around each asset play the same role as the assumed restricted zones of the project (Section 8.3.3): an intrusion does not automatically close the airport, and only a drone in the innermost zone stops operations. In its simulations, the mean departure delay was about 400 s with the concept, against about 1,360 s in reference scenarios that relied on human sightings alone [25]. It supports the project's decision to grade the response instead of treating every sighting as a reason to close. The risk framework of the same group [24] works at the level of the whole airport, so it cannot be used directly as the risk value of each map cell. The two fuzzy studies [26], [27] show that fuzzy logic is an established alternative to a weighted threat score, but neither grades a drone against protected assets: one ranks sensors for deployment, and the other detects misbehaving nodes in a network. The project therefore starts with a weighted score that the operator can read, and keeps fuzzy scoring as an extension (Section 5.3.1). Agent-based simulation of counter-UAS sensors [28] is a precedent for testing such models on simulated tracks before field data exist.

### 3.2.3 Doctrine and language models in decision support

The system's recommendations must come from accepted procedures, not from what a language model produces by itself. The knowledge base is therefore built only from public documents (Table 3.6), and every recommendation shows its source.

**Table 3.6.** Main documents in the knowledge base.

| Document | Content that will be used in the project |
|---|---|
| ATP 3-01.81, *Counter-Unmanned Aircraft System* (2023) [29] | Drone size groups 1–5, defence in several layers, and the sequence detect, identify, decide, engage |
| DoD Strategy for Countering Unmanned Systems (2024) [30] | The five top-level goals of the U.S. approach to countering drones |
| RUSI, *Protecting the Force from Uncrewed Aerial Systems* (2024) [31] | No single sensor or countermeasure is enough |
| CNAS, *Countering the Swarm* (2025) [32] | The threat of drone swarms and the need for defence in several layers |
| NATO IAMD COE, *The Evolving Asymmetric Threat of Unmanned Aircraft Systems* (c. 2024) [9] | What radar and RF sensors cannot detect in small drones |
| IATA and partners, *Unauthorized UA in the Vicinity of Airports: Guidance Material* [33] | Low, medium and high impact levels and the response at each level, for the civil side |

Table 3.6 covers both sides of the problem. The first five documents describe military counter-drone defence, and the IATA guidance describes how a civil airport classifies an event and responds to it. The guidance is the candidate source for the threat thresholds and the action table, which are still assumptions in the computational model; its chapter and page references will be checked before they are cited in the rules (Section 9.3).

The knowledge base is searched with retrieval-augmented generation (RAG), in which a language model answers from passages retrieved from a document collection instead of from its own memory [34]. Two recent studies apply language models to military decisions (Table 3.7).

**Table 3.7.** Language models in military decision support.

| Study | Year | What the language model does | Evaluation |
|---|---|---|---|
| Goecks and Waytowich, COA-GPT [35] | 2024 | Generates courses of action from mission information, with doctrine given as context | Militarised StarCraft II scenarios, compared with reinforcement-learning methods |
| Dantas, Cunha and Dietzsch [36] | 2026 | Offline RAG system that answers from technical manuals, with answers traceable to their sources | Pilot study with four Brazilian Air Force image analysts: same test score as the analysts (8/10), in 7.1 minutes against an average of 26.5 minutes |

Table 3.7 shows two different uses of a language model. In COA-GPT the model itself produces the plan [35], so the quality of the decision depends on the model. In the offline system of Dantas *et al.* the model gives access to doctrine and points to the source of each answer [36], which is closer to the project. The project goes one step further in the same direction: a fixed rule selects the action, and the language model only explains that rule and cites the document and page. If the model is unavailable, a template text is shown instead [43]. This keeps the recommendation testable, because the same situation always leads to the same action.

### 3.2.4 Turkish defence industry

Counter-drone systems are also an active industrial field in Türkiye. Table 3.8 compares publicly announced Turkish systems with the project.

**Table 3.8.** Turkish counter-drone systems compared with this project.

| Work | Detection | Response | Risk map for the operator | Recommendation citing doctrine |
|---|---|---|---|---|
| ASELSAN İHTAR [37] | Radar, camera, acoustic | Jammer | Not described | Not described |
| Meteksan Retinar [38] | Radar | None | Not described | Not described |
| KAPAN [39] | Radar and cameras, shown together on one screen | Jammer, laser | Not described | Not described |
| SDT AVCI [40] | Radar, cameras, RF | Jamming or physical destruction | Not described | Not described |
| STM TUNGA-X [41] | Uses a separate radar | Interceptor drone | Not described | Not described |
| ROKETSAN ALKA [42] | Radar | Jamming, laser | Not described | Not described |
| **This project** | Camera + 2.4 GHz receiver | None (the system only recommends) | Risk map with line of sight | Yes, from public doctrine |

In Table 3.8, "Not described" means that the feature does not appear in the public sources reviewed. The Turkish products concentrate on sensing and on response: jamming, interceptor drones and lasers. Their public descriptions do not explain how the operator is helped to decide. The project does not compete with them on sensing; it addresses the step between detection and response.

## 3.3 Comparison with the closest works

Table 3.9 places the project next to the works of Section 3.2 that come closest to it as a whole. The five criteria are the questions the team set for the novelty check in December 2026.

**Table 3.9.** The closest works compared with this project.

| Work | Recommends an action to an operator | What selects the action | Cites a source for the recommendation | Risk map with line of sight | Data |
|---|---|---|---|---|---|
| Pascarella *et al.* [25] | Yes, through the airport procedure | Alert zone and procedure | Not stated | Alert zones, no line of sight | Real-time simulation |
| Arapoglou *et al.* [26] | No (ranks sensors) | Fuzzy rules | No | No | Simulation |
| COA-GPT [35] | Yes, a course of action | Language model | No specific document | No | Game simulation |
| Dantas *et al.* [36] | Not stated (answers questions) | – | Yes | No | Technical manuals |
| Turkish systems [37]–[42] | Not described | Not described | Not described | Not described | Field systems |
| **This project** | Yes | Fixed rule | Yes, document and page | Yes | Campus sensors and open data of a real airport |

Table 3.9 shows that each criterion is met by at least one earlier work, but no reviewed work meets all of them. The alert zones of [25] and the traceable answers of [36] are the two ideas closest to the project, and they come from different fields. The comparison is based on the abstracts and the available full text of these works; the full text of [24], [25] and [36] will be read in ESC 492 before the claim is used in a publication or presentation.

## 3.4 Summary and research gap

The sources agree that small drones repeatedly close airports [1], [2] and that no single sensor is enough [1], [31]. The parts the project needs already exist separately: detectors that handle small drones and birds [19]–[21], open map data of high resolution [15], [16], graded responses to intrusions [25], and language models that answer from doctrine with traceable sources [36].

The gap is that these parts are not combined. Industrial products focus on detection and response, and research on intrusion management and on language-model decision support treats the problem from one side only. None of the works reviewed brings together low-cost detection with two sensors, a risk map that accounts for line of sight, and a recommendation selected by a fixed rule that cites public doctrine. The project aims to fill this gap with a low-cost system that detects and recommends but does not intervene. Its main limitation, stated in Section 3.1.2, is that the range measurement depends on a cooperative transmitter.

## References

*Numbering is local to this section and will be merged with the reference list of the combined report.*

[1] G. Lykou, D. Moustakas, and D. Gritzalis, "Defending airports from UAS: A survey on cyber-attacks and counter-drone sensing technologies," *Sensors*, vol. 20, no. 12, Art. no. 3537, 2020, doi: 10.3390/s20123537.

[2] C. Edwards, R. Fox O'Loughlin, and L. Bearn, "Russia's UAV campaign over Europe," International Institute for Strategic Studies (IISS), London, U.K., Jul. 2026. [Online]. Available: https://www.astrid-online.it/static/upload/russ/russia-uav-campaign-over-europe.pdf

[3] Office of the Sussex Police and Crime Commissioner, "Performance & Accountability Meeting," minutes, 18 Oct. 2019. [Online]. Available: https://www.sussex-pcc.gov.uk/media/4422/10-pam-minutes-18102019.pdf

[4] P. Wendt, A. Voltes-Dorta, and P. Suau-Sanchez, "Estimating the costs for the airport operator and airlines of a drone-related shutdown: An application to Frankfurt international airport," *J. Transp. Secur.*, vol. 13, pp. 93–116, 2020, doi: 10.1007/s12198-020-00212-4.

[5] L. Rasmussen, "Drones disrupt flights at second Danish airport in a week," Reuters (via The Star), 25 Sep. 2025. [Online]. Available: https://www.thestar.com.my/news/world/2025/09/25/denmark039s-aalborg-airport-closed-due-to-drones-in-airspace

[6] Omroep Brabant, "Tien drones boven Volkel, volgens minister Brekelmans was 'zicht beperkt' in Volkel" (ten drones over Volkel), 22 Nov. 2025. [Online]. Available: https://www.omroepbrabant.nl/nieuws/4794336/tien-drones-boven-vliegbasis-volkel-zegt-minister-brekelmans

[7] Al Jazeera, "Air traffic suspended at Netherlands airport after drone sightings," 22 Nov. 2025. [Online]. Available: https://www.aljazeera.com/news/2025/11/22/air-traffic-suspended-at-netherlands-airport-after-drone-sightings

[8] M. Ezuma, C. K. Anjinappa, M. Funderburk, and I. Guvenc, "Radar cross section based statistical recognition of UAVs at microwave frequencies," arXiv:2102.11954, 2021. [Online]. Available: https://arxiv.org/abs/2102.11954

[9] A. Blazogiannaki, "The evolving asymmetric threat of unmanned aircraft systems: A weapon of choice for non-state actors," NATO Integrated Air and Missile Defence Centre of Excellence (IAMD COE), Souda Air Base, Chania, Greece, c. 2024. [Online]. Available: https://iamd-coe.org/wp-content/uploads/2024/11/The-Evolving-Asymmetric-Threat-of-Unmanned-Aircraft-Systems-final.pdf

[10] T. S. Rappaport, *Wireless Communications: Principles and Practice*, 2nd ed. Upper Saddle River, NJ, USA: Prentice Hall, 2002.

[11] F. Svanström, F. Alonso-Fernandez, and C. Englund, "A dataset for multi-sensor drone detection," *Data in Brief*, 2021, doi: 10.1016/j.dib.2021.107521. [Online]. Available: https://arxiv.org/abs/2111.01888

[12] Y. Cui, J. Nie, W. Yuan, F. Liu, Z. Jia, J. Xu, Z. Feng, and M.-S. Alouini, "Low-altitude wireless networks: The next horizon of wireless infrastructure," arXiv:2605.24368, May 2026, Sec. 4.2.3. [Online]. Available: https://arxiv.org/abs/2605.24368

[13] European Space Agency, "Copernicus DEM: Global and European digital elevation model (GLO-30)," Copernicus Data Space Ecosystem, doi: 10.5270/ESA-c5d3d65. [Online]. Available: https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM

[14] OpenStreetMap contributors, "OpenStreetMap," ODbL 1.0. [Online]. Available: https://www.openstreetmap.org/copyright

[15] Het Waterschapshuis and Rijkswaterstaat, "Actueel Hoogtebestand Nederland (AHN)." [Online]. Available: https://www.ahn.nl/ (data service: https://service.pdok.nl/rws/ahn/wcs/v1_0)

[16] R. Peters, B. Dukai, S. Vitalis, J. van Liempt, and J. Stoter, "Automated 3D reconstruction of LoD2 and LoD1 models for all 10 million buildings of the Netherlands," *Photogramm. Eng. Remote Sens.*, vol. 88, no. 3, pp. 165–170, 2022, doi: 10.14358/PERS.21-00032R2.

[17] M. Schäfer, M. Strohmeier, V. Lenders, I. Martinovic, and M. Wilhelm, "Bringing up OpenSky: A large-scale ADS-B sensor network for research," in *Proc. 13th Int. Symp. Inf. Process. Sensor Netw. (IPSN)*, Berlin, Germany, Apr. 2014, pp. 83–94, doi: 10.1109/IPSN.2014.6846743.

[18] adsb.lol, "Open ADS-B data (ODbL)." [Online]. Available: https://www.adsb.lol/

[19] U. Seidaliyeva, D. Akhmetov, L. Ilipbayeva, and E. T. Matson, "Real-time and accurate drone detection in a video with a static background," *Sensors*, vol. 20, no. 14, Art. no. 3856, 2020, doi: 10.3390/s20143856.

[20] Y. Lv, Z. Ai, M. Chen, X. Gong, Y. Wang, and Z. Lu, "High-resolution drone detection based on background difference and SAG-YOLOv5s," *Sensors*, vol. 22, no. 15, Art. no. 5825, 2022, doi: 10.3390/s22155825.

[21] R. Laroca, M. dos Santos, and D. Menotti, "Improving small drone detection through multi-scale processing and data augmentation," in *Proc. Int. Joint Conf. Neural Networks (IJCNN)*, 2025, doi: 10.1109/IJCNN64981.2025.11227421. [Online]. Available: https://arxiv.org/abs/2504.19347

[22] V. Soni, D. Shah, and J. Joshi, "AOD 4: Dataset for air borne object detection," Mendeley Data, V1, 2024, doi: 10.17632/cd5z895tr2.1; described in V. Soni *et al.*, "Introducing AOD 4: A dataset for air borne object detection," *Data in Brief*, vol. 56, Art. no. 110801, 2024, doi: 10.1016/j.dib.2024.110801.

[23] A. Srivastav, S. K. Shandilya, A. Datta, K. Yemets, and A. Nagar, "Segmented dataset based on YOLOv7 for drone vs. bird identification for deep and machine learning algorithms," Mendeley Data, V5, 2023, doi: 10.17632/6ghdz52pd7.5; described in S. K. Shandilya *et al.*, "YOLO-based segmented dataset for drone vs. bird detection for deep and machine learning algorithms," *Data in Brief*, 2023, doi: 10.1016/j.dib.2023.109355.

[24] D. Pascarella, G. Gigante, A. Vozella, P. Bieber, T. Dubot, E. Martinavarro, G. Barraco, and G. Li Calzi, "A methodological framework for the risk assessment of drone intrusions in airports," *Aerospace*, vol. 9, no. 12, Art. no. 747, 2022, doi: 10.3390/aerospace9120747.

[25] D. Pascarella, G. Gigante, A. Vozella, M. Sodano, M. Ippolito, P. Bieber, T. Dubot, and E. Martinavarro, "Evaluation of a resilience-driven operational concept to manage drone intrusions in airports," *Information*, vol. 14, no. 4, Art. no. 239, 2023, doi: 10.3390/info14040239.

[26] F. Arapoglou, P. Zacharia, and M. Papoutsidakis, "Intelligent counter-UAV threat detection using hierarchical fuzzy decision-making and sensor fusion," *Sensors*, vol. 25, no. 19, Art. no. 6091, 2025, doi: 10.3390/s25196091.

[27] J. Guo, "A Mamdani-type fuzzy inference framework for UAV threat detection and countermeasure deployment in FANETs," *Informatica*, vol. 49, no. 15, 2025, doi: 10.31449/inf.v49i15.9259.

[28] J. A. Besada, I. Campaña, D. Carramiñana, L. Bergesio, and G. de Miguel, "Review and simulation of counter-UAS sensors for unmanned traffic management," *Sensors*, vol. 22, no. 1, Art. no. 189, 2022, doi: 10.3390/s22010189.

[29] Headquarters, Department of the Army, "Counter-unmanned aircraft system (C-UAS)," ATP 3-01.81, Washington, DC, USA, 11 Aug. 2023. [Online]. Available: https://irp.fas.org/doddir/army/atp3-01-81.pdf

[30] U.S. Department of Defense, "Fact sheet: Department of Defense strategy for countering unmanned systems," Dec. 5, 2024. [Online]. Available: https://www.suasnews.com/wp-content/uploads/2024/12/FACT-SHEET-STRATEGY-FOR-COUNTERING-UNMANNED-SYSTEMS.pdf

[31] J. Watling and J. Bronk, "Protecting the force from uncrewed aerial systems," Royal United Services Institute (RUSI), London, U.K., Occasional Paper, Oct. 15, 2024. [Online]. Available: https://rusi.org/explore-our-research/publications/occasional-papers/protecting-force-uncrewed-aerial-systems

[32] S. Pettyjohn and M. Campbell, "Countering the swarm: Protecting the joint force in the drone age," Center for a New American Security (CNAS), Washington, DC, USA, Sep. 10, 2025. [Online]. Available: https://www.cnas.org/publications/reports/countering-the-swarm

[33] International Air Transport Association (IATA) *et al.*, "Unauthorized UA in the vicinity of airports: Guidance material." [Online]. Available: https://www.iata.org/contentassets/fb1df0e634454acc9207418a5d1d636b/unauthorized-ua-guidance-material.pdf

[34] P. Lewis *et al.*, "Retrieval-augmented generation for knowledge-intensive NLP tasks," in *Advances in Neural Information Processing Systems (NeurIPS)*, vol. 33, 2020, pp. 9459–9474. [Online]. Available: https://arxiv.org/abs/2005.11401

[35] V. G. Goecks and N. Waytowich, "COA-GPT: Generative pre-trained transformers for accelerated course of action development in military operations," arXiv:2402.01786, 2024. [Online]. Available: https://arxiv.org/abs/2402.01786

[36] J. P. A. Dantas, J. A. Cunha, and G. Dietzsch, "Offline multimodal large language models for decision support in air operations," arXiv:2609.21390, Sep. 2026. [Online]. Available: https://arxiv.org/abs/2609.21390

[37] Janes, "IDEF 2019: Aselsan's iHTAR counter-UAV system breaks cover," 2019. [Online]. Available: https://janes.com/osint-insights/defence-news/idef-2019-aselsans-ihtar-counter-uav-system-breaks-cover

[38] Armada International, "Meteksan completed delivery drone detection radars," 29 Jul. 2020. [Online]. Available: https://www.armadainternational.com/2020/07/meteksan-completed-delivery-drone-detection-radars/

[39] Anadolu Ajansı, "Drone tehdidini 'Kapan' durduracak" ('Kapan' will stop the drone threat), 3 Jul. 2018. [Online]. Available: https://www.aa.com.tr/tr/bilim-teknoloji/drone-tehdidini-kapan-durduracak/1193364

[40] Defence Turkey, "AVCI – Anti-drone system," 15 Aug. 2021. [Online]. Available: https://www.defenceturkey.com/tr/icerik/avci-anti-drone-system-4717

[41] Milliyet, "İHA tehditlerine karşı maliyeti etkin çözüm! TUNGA-X ilk kez SAHA EXPO 2026'da görücüye çıktı" (cost-effective solution against UAV threats: TUNGA-X shown for the first time at SAHA EXPO 2026), 6 May 2026. [Online]. Available: https://www.milliyet.com.tr/milliyet-tv/iha-tehditlerine-karsi-maliyeti-etkin-cozum-tunga-x-ilk-kez-saha-expo-2026da-gorucuye-cikti-video-7583403

[42] Milliyet, "Roketsan'dan, kamikaze dron tehdidine karşı lazer silahı" (Roketsan laser weapon against the kamikaze drone threat), 23 Sep. 2024. [Online]. Available: https://www.milliyet.com.tr/ekonomi/roketsandan-kamikaze-dron-tehdidine-karsi-lazer-silahi-7194840

[43] Y. Akkaya, "Computational model of the UAV Threat Map and Decision Support System," ESC 491 project document, Nov.–Dec. 2026, Sec. 9.6. [Online]. Available: https://github.com/yagizakkaya01/uav-cuas-datasets/blob/main/docs/computational-model/computational-model.md
