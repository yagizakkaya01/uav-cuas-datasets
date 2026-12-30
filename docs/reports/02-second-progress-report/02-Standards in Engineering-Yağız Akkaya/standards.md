# 2 Standards in Engineering

The project is in its design phase, so this section states which engineering standards the system will follow and why, rather than how each one is implemented in detail. Two standards were selected because they sit at the two ends of the processing chain: **IEEE 802.11**, which governs the wireless link that the sensing layer observes, and **MIL-STD-2525D / NATO APP-6D**, which governs how the result is shown to the operator. Both will be applied in the implementation work of ESC 492.

## 2.1 IEEE 802.11 (Wireless LAN)

**What it is.** IEEE 802.11 is the IEEE standard that specifies the medium access control (MAC) and physical layer (PHY) of wireless local area networks, commonly known as Wi-Fi [1]. The current consolidated edition is IEEE Std 802.11-2024, which incorporates the amendments published between 2021 and 2024 [1]. The standard is already used in drone-related systems close to ours: the broadcast Remote ID standards for unmanned aircraft let a drone send its identification and position over Bluetooth or IEEE 802.11 Wi-Fi (Wi-Fi Neighbor Awareness Networking under ASTM F3411, and Wi-Fi Beacon frames under the European ASD-STAN standard), so that receivers on the ground can read these frames [6]. Our ESP32 receiver works on the same principle of reading Wi-Fi frames sent from a drone, although it measures the mock drone's signal rather than decoding Remote ID messages.

**Where it is used in the project.** The wireless part of the system consists of two ESP32 boards. One is mounted on the 3D-printed mock drone and transmits in the 2.4 GHz band; the other is connected to the team laptop over USB and reads that Wi-Fi signal. The ESP32 supports IEEE 802.11b/g/n in the 2.4 GHz band and provides a promiscuous (sniffer) mode in which received frames are passed to the application [2], [3]. The receiver compares the signal it hears with a recording of the normal Wi-Fi background of the demo area, and the result is fused with the camera track (computational model, section 9.3). The receiver also measures the signal strength (RSSI), from which the drone's range is estimated (Section 4.4.5).

**Why it was chosen.**

- The mock drone's link and the receiver both use standard, low-cost hardware that implements IEEE 802.11, which fits the accepted budget.
- Following the standard means the receiver works with documented frame formats and channel definitions instead of a custom radio protocol, which keeps the design testable and repeatable.

**How the project will follow it.** The transmitter and receiver will operate only within the 2.4 GHz IEEE 802.11 band and modes supported by the ESP32 [2], and the receiver will rely on the standard frame structure when it measures the signal. The exact settings (channel, which frame types are counted, measurement window) will be fixed during implementation and documented with the test results.

## 2.2 MIL-STD-2525D / NATO APP-6D (Military Symbology)

**What it is.** MIL-STD-2525D, *Joint Military Symbology*, issued by the U.S. Department of Defense in June 2014, establishes the rules and requirements for developing and displaying joint military symbols [4]. Its NATO counterpart is APP-6, *NATO Joint Military Symbology*, ratified by NATO members through STANAG 2019; MIL-STD-2525D states that it implements STANAG 2019/APP-6 [4, Sec. 6.3]. In both, the frame shape and colour of a symbol show its identity, for example friend, hostile, neutral or unknown, and the symbol sets include unmanned aircraft [4].

**Where it is used in the project.** The command-and-control (C2) web map, owned by Mert Gökalp, will show every detected drone as a standard symbol instead of a custom icon. The symbols will be drawn with milsymbol.js, an open-source (MIT-licensed) JavaScript library that renders MIL-STD-2525 and APP-6 symbols [5].

Figure 2.1 shows how a drone would appear on the map with four example identities. The inner glyph marks an unmanned aircraft, and only the frame shape and colour change with the identity.

![Figure 2.1 – Example unmanned aircraft symbols](uav-symbols.png)

**Figure 2.1.** Example MIL-STD-2525D unmanned aircraft symbols for the identities friend, unknown, suspect and hostile, generated with milsymbol.js [5]. Illustrative only; the symbols used in the C2 map will be fixed during implementation.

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
| MIL-STD-2525D / NATO APP-6D [4] | Military symbology | C2 map and alerts | Mert Gökalp | Selected in design; applied in ESC 492 |

Table 2.1 brings the two standards described in Sections 2.1 and 2.2 together in one place. Each row gives the standard, the engineering area it covers, the module of the system in which it is applied and the team member responsible for that module. IEEE 802.11 belongs to the sensing end of the processing chain: it governs the 2.4 GHz Wi-Fi link between the ESP32 transmitter on the mock drone and the ESP32 receiver connected to the laptop, and Adil Mert İş is responsible for it. MIL-STD-2525D / NATO APP-6D belongs to the display end: it defines the symbols with which drone tracks, alerts and protected assets are shown on the C2 map, and Mert Gökalp is responsible for it. The Status column shows that both standards were selected during the design work of ESC 491 and that neither has been implemented yet. In ESC 492, the exact Wi-Fi settings (channel, counted frame types and measurement window) and the mapping from threat level to symbol identity will be fixed during implementation and documented with the test results. The table therefore also shows, for each standard, which module and which team member will apply it in the next term.

## References

[1] *IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems—Local and Metropolitan Area Networks—Specific Requirements—Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications*, IEEE Std 802.11-2024, 2025. [Online]. Available: https://standards.ieee.org/ieee/802.11/10548/

[2] Espressif Systems, *ESP32 Series Datasheet*, ver. 5.3. [Online]. Available: https://documentation.espressif.com/esp32_datasheet_en.pdf

[3] Espressif Systems, "Wi-Fi Driver," *ESP-IDF Programming Guide*. [Online]. Available: https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/wifi-driver/index.html

[4] U.S. Department of Defense, *Department of Defense Interface Standard: Joint Military Symbology*, MIL-STD-2525D, Jun. 10, 2014. Distribution A: approved for public release. [Online]. Available: https://everyspec.com/MIL-STD/MIL-STD-2000-2999/MIL-STD-2525D_50933/

[5] Spatial Illusions, "milsymbol: Military symbols in JavaScript," GitHub repository. [Online]. Available: https://github.com/spatialillusions/milsymbol

[6] S. Card, Ed., A. Wiethuechter, R. Moskowitz and A. Gurtov, "Drone Remote Identification Protocol (DRIP) Requirements and Terminology," RFC 9153, Internet Engineering Task Force, Feb. 2022. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9153.html
