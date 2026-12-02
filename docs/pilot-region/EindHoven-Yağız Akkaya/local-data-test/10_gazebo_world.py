"""Optional step: build a simple Gazebo Harmonic world of the Eindhoven (EHEH) pilot region.

Uses the files that the local data test already downloads (run 01_ahn.py, 02_3dbag.py
and, optionally, 04_osm.py first):

    data/ahn/dtm_05m.tif          AHN 0.5 m terrain (EPSG:28992)  -> terrain mesh
    data/3dbag/buildings.geojson  3DBAG footprints + heights      -> extruded buildings (LoD1)
    data/osm/osm.geojson          OSM runway / taxiways (optional) -> flat strips

Output (default: gazebo_world/ next to this script):

    eindhoven.sdf                 the world file
    models/terrain.obj            ground, 10 m grid
    models/buildings.obj          all buildings merged into one mesh
    models/runways.obj            runway + taxiways (only if osm.geojson exists)

All coordinates are shifted to a local origin at the AOI centre (x = east, y = north,
z = up, metres), because raw RD New values (~155,000 m) lose precision in Gazebo's
float32 rendering. The origin's lat/lon is written to <spherical_coordinates>, so
GPS sensors / PX4 see the real location.

Run:   python 10_gazebo_world.py
View:  gz sim gazebo_world/eindhoven.sdf
"""
import argparse
import json
from pathlib import Path

import numpy as np
import rasterio
import trimesh
from rasterio.enums import Resampling
from rasterio.fill import fillnodata
from rasterio.warp import transform, transform_geom
from shapely.affinity import translate
from shapely.geometry import shape

AOI_RD = (152761, 383434, 157279, 386772)   # same box as config.py (EPSG:28992)
RUNWAY_WIDTH = {"runway": 45.0, "taxiway": 23.0}   # m, used when OSM has no width tag


def load_terrain(dtm_path, cell):
    """Resample the 0.5 m DTM to `cell` metres and fill the gaps under buildings."""
    x0, y0, x1, y1 = AOI_RD
    with rasterio.open(dtm_path) as src:
        w = rasterio.windows.from_bounds(x0, y0, x1, y1, src.transform)
        nx, ny = int((x1 - x0) / cell), int((y1 - y0) / cell)
        z = src.read(1, window=w, out_shape=(ny, nx), resampling=Resampling.average,
                     masked=True).astype("float64")
    mask = (~z.mask) & (z.data > -100)
    z = fillnodata(z.data, mask=mask.astype("uint8"), max_search_distance=200)
    return z  # row 0 = north edge


def terrain_mesh(z, z0, cell):
    x0, y0, x1, y1 = AOI_RD
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    ny, nx = z.shape
    xs = x0 + (np.arange(nx) + 0.5) * cell - cx
    ys = y1 - (np.arange(ny) + 0.5) * cell - cy          # row 0 is north
    X, Y = np.meshgrid(xs, ys)
    verts = np.column_stack([X.ravel(), Y.ravel(), (z - z0).ravel()])
    i = np.arange(ny * nx).reshape(ny, nx)
    a, b, c, d = i[:-1, :-1], i[:-1, 1:], i[1:, :-1], i[1:, 1:]
    # counter-clockwise seen from above, so normals point up
    faces = np.concatenate([np.column_stack([a.ravel(), c.ravel(), b.ravel()]),
                            np.column_stack([b.ravel(), c.ravel(), d.ravel()])])
    return trimesh.Trimesh(verts, faces, process=False)


def polygons(geom):
    geom = geom.buffer(0)   # repairs self-intersections
    return [g for g in getattr(geom, "geoms", [geom]) if g.geom_type == "Polygon" and g.area > 1]


def building_mesh(geojson_path, z0, min_height):
    x0, y0, x1, y1 = AOI_RD
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    fc = json.loads(Path(geojson_path).read_text(encoding="utf-8"))
    parts, seen, skipped = [], set(), 0
    for f in fc["features"]:
        p, g = f["properties"], f.get("geometry")
        if not g or p.get("id") in seen:
            continue
        seen.add(p.get("id"))
        ground = p.get("b3_h_maaiveld")
        roof = p.get("b3_h_dak_70p") or p.get("b3_h_dak_max")   # 70th percentile = 3DBAG LoD1.2 style
        if ground is None or roof is None or roof - ground < min_height:
            skipped += 1
            continue
        for poly in polygons(shape(g)):
            local = translate(poly, -cx, -cy)
            m = trimesh.creation.extrude_polygon(local, roof - ground)
            m.apply_translation([0, 0, ground - z0])
            parts.append(m)
    print(f"  buildings: {len(parts)} meshes, {skipped} skipped (no height or < {min_height} m)")
    return trimesh.util.concatenate(parts) if parts else None


def runway_mesh(osm_path, z_at, z0):
    x0, y0, x1, y1 = AOI_RD
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    fc = json.loads(Path(osm_path).read_text(encoding="utf-8"))
    parts = []
    for f in fc["features"]:
        kind = f["properties"].get("aeroway")
        if kind not in RUNWAY_WIDTH or f["geometry"]["type"] != "LineString":
            continue
        try:
            width = float(str(f["properties"].get("width", "")).split()[0])
        except (ValueError, IndexError):
            width = RUNWAY_WIDTH[kind]
        line = shape(transform_geom("EPSG:4326", "EPSG:28992", f["geometry"]))
        for poly in polygons(line.buffer(width / 2, cap_style=2)):
            c = poly.centroid
            m = trimesh.creation.extrude_polygon(translate(poly, -cx, -cy), 0.3)
            m.apply_translation([0, 0, z_at(c.x, c.y) - z0 + 0.05])
            parts.append(m)
    print(f"  runway/taxiway strips: {len(parts)}")
    return trimesh.util.concatenate(parts) if parts else None


def static_model(name, mesh_uri, rgb, collide=True):
    r, g, b = rgb
    col = f"""
        <collision name="collision">
          <geometry><mesh><uri>{mesh_uri}</uri></mesh></geometry>
        </collision>""" if collide else ""
    return f"""
    <model name="{name}">
      <static>true</static>
      <link name="link">{col}
        <visual name="visual">
          <geometry><mesh><uri>{mesh_uri}</uri></mesh></geometry>
          <material>
            <ambient>{r} {g} {b} 1</ambient>
            <diffuse>{r} {g} {b} 1</diffuse>
          </material>
        </visual>
      </link>
    </model>"""


def world_sdf(lat, lon, elev, models):
    return f"""<?xml version="1.0"?>
<sdf version="1.9">
  <world name="eindhoven">
    <physics name="1ms" type="ignored">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
    </physics>
    <plugin filename="gz-sim-physics-system" name="gz::sim::systems::Physics"/>
    <plugin filename="gz-sim-user-commands-system" name="gz::sim::systems::UserCommands"/>
    <plugin filename="gz-sim-scene-broadcaster-system" name="gz::sim::systems::SceneBroadcaster"/>
    <plugin filename="gz-sim-sensors-system" name="gz::sim::systems::Sensors">
      <render_engine>ogre2</render_engine>
    </plugin>
    <plugin filename="gz-sim-imu-system" name="gz::sim::systems::Imu"/>
    <plugin filename="gz-sim-navsat-system" name="gz::sim::systems::NavSat"/>

    <!-- Local origin = AOI centre. x east, y north, z up (ENU). -->
    <spherical_coordinates>
      <surface_model>EARTH_WGS84</surface_model>
      <world_frame_orientation>ENU</world_frame_orientation>
      <latitude_deg>{lat:.6f}</latitude_deg>
      <longitude_deg>{lon:.6f}</longitude_deg>
      <elevation>{elev:.1f}</elevation>
      <heading_deg>0</heading_deg>
    </spherical_coordinates>

    <scene>
      <ambient>0.6 0.6 0.6 1</ambient>
      <background>0.7 0.8 0.95 1</background>
      <sky></sky>
    </scene>

    <light type="directional" name="sun">
      <cast_shadows>true</cast_shadows>
      <pose>0 0 500 0 0 0</pose>
      <diffuse>0.9 0.9 0.9 1</diffuse>
      <specular>0.2 0.2 0.2 1</specular>
      <direction>-0.5 0.3 -0.9</direction>
    </light>
{''.join(models)}
  </world>
</sdf>
"""


def main():
    here = Path(__file__).resolve().parent
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default=str(here / "data"), help="folder with ahn/, 3dbag/, osm/")
    ap.add_argument("--out", default=str(here / "gazebo_world"))
    ap.add_argument("--cell", type=float, default=10.0, help="terrain grid size in metres")
    ap.add_argument("--min-height", type=float, default=2.0, help="skip buildings lower than this")
    a = ap.parse_args()
    data, out = Path(a.data), Path(a.out)
    (out / "models").mkdir(parents=True, exist_ok=True)

    print("terrain ...")
    z = load_terrain(data / "ahn" / "dtm_05m.tif", a.cell)
    z0 = float(np.floor(np.nanmin(z)))
    terrain_mesh(z, z0, a.cell).export(out / "models" / "terrain.obj", include_texture=False)
    print(f"  {z.shape[1]} x {z.shape[0]} cells, terrain {np.nanmin(z):.1f}-{np.nanmax(z):.1f} m NAP, z0 = {z0} m")

    x0, y0, x1, y1 = AOI_RD
    def z_at(x, y):
        c = int(np.clip((x - x0) / a.cell, 0, z.shape[1] - 1))
        r = int(np.clip((y1 - y) / a.cell, 0, z.shape[0] - 1))
        return float(z[r, c])

    models = [static_model("terrain", "models/terrain.obj", (0.45, 0.55, 0.35))]

    print("buildings ...")
    b = building_mesh(data / "3dbag" / "buildings.geojson", z0, a.min_height)
    if b is not None:
        b.export(out / "models" / "buildings.obj", include_texture=False)
        models.append(static_model("buildings", "models/buildings.obj", (0.75, 0.72, 0.68)))

    osm = data / "osm" / "osm.geojson"
    if osm.exists():
        print("runways ...")
        rw = runway_mesh(osm, z_at, z0)
        if rw is not None:
            rw.export(out / "models" / "runways.obj", include_texture=False)
            models.append(static_model("runways", "models/runways.obj", (0.25, 0.25, 0.27), collide=False))

    lon, lat = transform("EPSG:28992", "EPSG:4326", [(x0 + x1) / 2], [(y0 + y1) / 2])
    (out / "eindhoven.sdf").write_text(world_sdf(lat[0], lon[0], z0, models), encoding="utf-8")
    print(f"done -> {out / 'eindhoven.sdf'}  (origin {lat[0]:.5f}, {lon[0]:.5f})")


if __name__ == "__main__":
    main()
