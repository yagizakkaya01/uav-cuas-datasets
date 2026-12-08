# Eindhoven pilot region in Gazebo (simple pipeline)

*Yağız Akkaya, 2 December 2026.*

The overview map (`results/eindhoven-data-map.png`) is only a picture. A PNG has no
heights, so Gazebo cannot turn it into 3D. Instead, the 3D world is built from the
**same data the map was drawn from**, which the local data test already downloads:

| Map layer | Source file (after running the test scripts) | In Gazebo |
|---|---|---|
| Grey hillshade | `data/ahn/dtm_05m.tif` (AHN, 0.5 m) | terrain mesh (10 m grid) |
| Coloured buildings | `data/3dbag/buildings.geojson` (3DBAG) | buildings as extruded blocks (LoD1) |
| Red runway, orange taxiways | `data/osm/osm.geojson` (OSM) | flat dark strips |
| No-fly zone (magenta) | none (PDOK API retired) | not a physical object: keep it in the C2 map / risk model |

## Pipeline

```
AHN DTM (GeoTIFF) ──► resample to 10 m, fill gaps ──► terrain.obj  ┐
3DBAG footprints + heights ──► extrude (roof - ground) ──► buildings.obj ├─► eindhoven.sdf ──► gz sim
OSM runway/taxiway lines ──► buffer by width ──► runways.obj  ┘
```

Everything is done by one Python script, [`10_gazebo_world.py`](./10_gazebo_world.py). It shifts all
coordinates to a local origin at the AOI centre (RD New values around 155,000 m are
too large for Gazebo's float32 rendering) and writes the origin's latitude/longitude
into `<spherical_coordinates>`, so a simulated GPS or PX4 sees the real location.

## Steps

1. **Download the data** (on a laptop; PDOK/3DBAG/Overpass are not reachable from the cloud):
   ```bash
   cd local-data-test
   pip install -r requirements.txt
   python run_all.py 01 && python run_all.py 02 && python run_all.py 04
   ```
2. **Build the world:**
   ```bash
   python 10_gazebo_world.py          # writes gazebo_world/ (not committed)
   ```
   Options: `--cell 5` for a finer terrain (heavier), `--min-height 3` to drop small sheds.
3. **Install Gazebo Harmonic** (LTS, supported to 2028; works with ROS 2 Jazzy and PX4).
   Ubuntu 24.04, or WSL2 with Ubuntu 24.04 on Windows (the GUI opens through WSLg):
   ```bash
   sudo apt-get update && sudo apt-get install -y curl lsb-release gnupg
   sudo curl https://packages.osrfoundation.org/gazebo.gpg --output /usr/share/keyrings/pkgs-osrf-archive-keyring.gpg
   echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/pkgs-osrf-archive-keyring.gpg] http://packages.osrfoundation.org/gazebo/ubuntu-stable $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/gazebo-stable.list
   sudo apt-get update && sudo apt-get install -y gz-harmonic
   ```
4. **Open it:**
   ```bash
   cd gazebo_world && gz sim eindhoven.sdf
   ```
   The world is about 4.5 km x 3.3 km, so zoom out after it loads.

## Next steps (only if needed)

- **Drone:** PX4 SITL works with Harmonic. Copy `eindhoven.sdf` and `models/` into
  `PX4-Autopilot/Tools/simulation/gz/worlds/` and run `PX4_GZ_WORLD=eindhoven make px4_sitl gz_x500`.
  Spawn height must be above the local terrain (terrain is 0-25 m in local z).
- **Camera:** add a fixed camera model with a `<sensor type="camera">` at the camera
  position to produce synthetic images for the detector.
- **Nicer buildings:** 3DBAG also offers LoD2.2 tiles as OBJ on its download page;
  they can replace `buildings.obj` after shifting them by the same origin.
- **Aerial photo:** PDOK Luchtfoto could be draped on the terrain as a texture; skipped
  here to keep it simple.

## Limitations

- No trees: 3DBAG has only buildings, and trees cover about 32 % of the AOI. For
  line-of-sight work use the AHN DSM, not this world.
- Buildings are flat-roofed blocks (roof height = 3DBAG 70th-percentile roof height).
- The script was tested on synthetic data in the same format (mesh, orientation and SDF
  XML checked); it has not yet been opened in Gazebo with the real Eindhoven files.
