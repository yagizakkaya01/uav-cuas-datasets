# 2 Standards in Engineering

> Guidance (delete when writing): The guideline asks for at least one engineering standard that the project uses. Describing one or two in depth (version, which parts apply, how the project uses them) is better than listing many names. Candidates already used in the design:
> - **IEEE 802.11** (2.4 GHz Wi-Fi): the ESP32 transmitter on the mock drone and the ESP32 receiver that reads its signal.
> - **MIL-STD-2525D / NATO APP-6D**: tactical symbols on the C2 map (milsymbol.js, `layers/05-visualization-standards.md`).
> - **WGS 84 (EPSG:4326) and RD New (EPSG:28992)**: map exchange and metric calculations for Eindhoven.
> - **ICAO / ADS-B**: air-traffic data (OpenSky, adsb.lol).
> - Optional: ISO/IEC/IEEE 29148 for the requirements structure.
>
> Do not claim standards that are only researched and not used (e.g. ASTM F3411 Remote ID). The official Dutch drone-zone file (`docs/research/Drone-Zones-Mert Gökalp/`) can support the geofence part.
