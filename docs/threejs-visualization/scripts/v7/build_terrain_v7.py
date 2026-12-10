"""V7 terrain: error-bounded triangulated mesh from the AHN 0.5 m DTM.

New script; build_extended_terrain.py and build_gazebo_world*.py are not changed.

Inputs (real data only)
  --dtm        dtm_05m.tif (AHN, EPSG:28992, 0.5 m)  -> fine mesh inside the DTM extent
  --ref        reference.json                         -> origin_rd and z0 of the existing models
  --ring-obj   terrain_extended.obj (optional)        -> existing 10 m mesh, used ONLY outside the
                                                         DTM extent so the terrain under the 148
                                                         buildings that overhang the AOI is kept
Outputs
  terrain_v7.glb            fine mesh (local ENU metres, same frame as the OBJ models, Z up)
  terrain_v7_ring.glb       10 m ring outside the DTM extent (only with --ring-obj)
  terrain_v7_fillmask.png   interpolated cells (white) at the working resolution
  terrain_v7_report.json    parameters and verification results

Method
  1. DTM averaged to --res metres (default 1.0 m) using only valid pixels.
  2. Cells without any AHN value (mostly under buildings and water) are filled with
     rasterio.fill.fillnodata (inverse-distance) and written to the fill mask. Nothing else is invented.
  3. Delatin (greedy Delaunay refinement, pydelatin) adds vertices until every cell of the
     working grid is within --max-error metres of the triangulated surface.
  4. Vertex x/y = cell centres in RD minus origin_rd; z = height - z0 (same frame as V6 models).
Needs: numpy, rasterio, pydelatin, Pillow
"""
import argparse
import json
import struct
import time
from pathlib import Path

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.fill import fillnodata
from pydelatin import Delatin
from PIL import Image


def write_glb(path, vertices, faces, name):
    """Minimal glTF 2.0 binary writer: one mesh, POSITION float32 + uint32 indices."""
    v = np.ascontiguousarray(vertices, dtype="<f4")
    i = np.ascontiguousarray(faces, dtype="<u4").ravel()
    vb, ib = v.tobytes(), i.tobytes()
    pad = lambda b, c=b"\0": b + c * ((4 - len(b) % 4) % 4)
    bin_chunk = pad(vb) + pad(ib)
    gltf = {
        "asset": {"version": "2.0", "generator": "ESC491 build_terrain_v7.py"},
        "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": name}],
        "meshes": [{"name": name, "primitives": [{"attributes": {"POSITION": 0}, "indices": 1}]}],
        "buffers": [{"byteLength": len(bin_chunk)}],
        "bufferViews": [{"buffer": 0, "byteOffset": 0, "byteLength": len(vb), "target": 34962},
                        {"buffer": 0, "byteOffset": len(pad(vb)), "byteLength": len(ib), "target": 34963}],
        "accessors": [{"bufferView": 0, "componentType": 5126, "count": len(v), "type": "VEC3",
                       "min": v.min(axis=0).tolist(), "max": v.max(axis=0).tolist()},
                      {"bufferView": 1, "componentType": 5125, "count": len(i), "type": "SCALAR"}],
    }
    js = pad(json.dumps(gltf, separators=(",", ":")).encode(), b" ")
    with open(path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bin_chunk)))
        f.write(struct.pack("<II", len(js), 0x4E4F534A) + js)
        f.write(struct.pack("<II", len(bin_chunk), 0x004E4942) + bin_chunk)


def read_obj(path):
    v, f = [], []
    for line in open(path, encoding="utf-8"):
        if line.startswith("v "):
            v.append(line.split()[1:4])
        elif line.startswith("f "):
            f.append([int(t.split("/")[0]) - 1 for t in line.split()[1:4]])
    return np.array(v, "float64"), np.array(f, "int64")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dtm", required=True)
    ap.add_argument("--ref", required=True)
    ap.add_argument("--ring-obj")
    ap.add_argument("--out", required=True)
    ap.add_argument("--res", type=float, default=1.0, help="working grid size in metres")
    ap.add_argument("--max-error", type=float, default=0.25, help="max vertical error in metres")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    ref = json.loads(Path(a.ref).read_text(encoding="utf-8"))
    cx, cy = ref["origin_rd"]
    z0 = ref["z0_nap_m"]
    rep = {"inputs": {"dtm": Path(a.dtm).name, "ref": Path(a.ref).name, "ring_obj": a.ring_obj and Path(a.ring_obj).name},
           "origin_rd": [cx, cy], "z0_nap_m": z0, "res_m": a.res, "max_error_m": a.max_error}

    # 1. read + average valid pixels
    t0 = time.time()
    with rasterio.open(a.dtm) as s:
        assert s.crs.to_epsg() == 28992, s.crs
        x0, y0, x1, y1 = s.bounds
        nx, ny = int(round((x1 - x0) / a.res)), int(round((y1 - y0) / a.res))
        z = s.read(1, out_shape=(ny, nx), resampling=Resampling.average, masked=True)
    valid = ~np.ma.getmaskarray(z) & (np.ma.getdata(z) > -100)
    zf = np.where(valid, np.ma.getdata(z), 0).astype("float32")
    print(f"grid {nx} x {ny} at {a.res} m, valid {100 * valid.mean():.2f} %")

    # 2. fill gaps (IDW), keep mask
    zf = fillnodata(zf, mask=valid.astype("uint8"), max_search_distance=max(nx, ny))
    filled = ~valid
    assert np.isfinite(zf).all()
    Image.fromarray((filled * 255).astype("uint8")).save(out / "terrain_v7_fillmask.png")
    rep["cells"] = int(valid.size)
    rep["cells_interpolated"] = int(filled.sum())
    rep["cells_interpolated_pct"] = round(100 * float(filled.mean()), 2)
    rep["dtm_bounds_rd"] = [x0, y0, x1, y1]
    rep["z_range_nap_m"] = [float(zf.min()), float(zf.max())]

    # 3. Delatin
    tin = Delatin(zf.astype("float64"), width=nx, height=ny, max_error=a.max_error)
    px, tri = tin.vertices, tin.triangles
    # pydelatin returns (x, y, z) with x = column and y counted from the LAST row upwards
    # (checked: vertex (0, ny-1) carries zf[0, 0]); convert y back to a raster row index.
    col = px[:, 0].astype(int)
    row = (ny - 1) - px[:, 1].astype(int)
    assert np.allclose(px[:, 2], zf[row, col], atol=1e-4), "pydelatin vertex order check failed"
    # 4. to local frame: vertex at the centre of its working-grid cell
    vx = x0 + (col + 0.5) * a.res - cx
    vy = y1 - (row + 0.5) * a.res - cy
    vz = zf[row, col] - z0
    verts = np.column_stack([vx, vy, vz])
    # orient faces upward (counter-clockwise seen from +z)
    p0, p1, p2 = (verts[tri[:, k]] for k in range(3))
    nz = np.cross(p1 - p0, p2 - p0)[:, 2]
    tri = np.where((nz < 0)[:, None], tri[:, [0, 2, 1]], tri)
    p0, p1, p2 = (verts[tri[:, k]] for k in range(3))
    nz = np.cross(p1 - p0, p2 - p0)[:, 2]
    rep["fine_mesh"] = {"vertices": int(len(verts)), "triangles": int(len(tri)),
                        "faces_up": bool((nz > 0).all()), "finite": bool(np.isfinite(verts).all()),
                        "local_extent": [float(vx.min()), float(vy.min()), float(vx.max()), float(vy.max())],
                        "seconds": round(time.time() - t0, 1)}
    # verification: max vertical error vs working grid, sampled at every cell centre
    from matplotlib.tri import Triangulation, LinearTriInterpolator
    T = Triangulation(vx, vy, tri)
    gx = x0 + (np.arange(nx) + 0.5) * a.res - cx
    gy = y1 - (np.arange(ny) + 0.5) * a.res - cy
    GX, GY = np.meshgrid(gx, gy)
    zi = LinearTriInterpolator(T, vz)(GX, GY)
    err = np.abs(np.ma.filled(zi, np.nan) - (zf - z0))
    rep["fine_mesh"]["check_vs_grid"] = {"max_abs_err_m": float(np.nanmax(err)),
                                         "p99_abs_err_m": float(np.nanpercentile(err, 99)),
                                         "rmse_m": float(np.sqrt(np.nanmean(err ** 2))),
                                         "cells_outside_mesh": int(np.isnan(err).sum())}
    write_glb(out / "terrain_v7.glb", verts, tri, "Terrain V7")
    print(json.dumps(rep["fine_mesh"], indent=1))

    # ring: existing 10 m triangles that reach outside the DTM extent
    if a.ring_obj:
        rv, rf = read_obj(a.ring_obj)
        rx, ry = rv[:, 0] + cx, rv[:, 1] + cy
        out_v = (rx < x0) | (rx > x1) | (ry < y0) | (ry > y1)
        keep = out_v[rf].any(axis=1)
        used = np.unique(rf[keep])
        remap = -np.ones(len(rv), "int64")
        remap[used] = np.arange(len(used))
        write_glb(out / "terrain_v7_ring.glb", rv[used], remap[rf[keep]], "Terrain V7 ring (10 m, V6 mesh)")
        rep["ring_mesh"] = {"source": "terrain_extended.obj (unchanged vertices)", "vertices": int(len(used)),
                            "triangles": int(keep.sum())}
        print("ring", rep["ring_mesh"])

    (out / "terrain_v7_report.json").write_text(json.dumps(rep, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
