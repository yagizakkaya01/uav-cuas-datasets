"""Compare V6 and V7 terrain meshes against the AHN DTM and the 3DBAG ground heights.

  1. Vertical error of each mesh vs the DTM averaged to 1 m, evaluated only on cells with
     REAL AHN values (interpolated cells excluded).
  2. 3DBAG b3_h_maaiveld (ground level per building) vs each mesh at the footprint centroid.
Usage: python compare_terrain_v7.py --dtm dtm_05m.tif --ref reference.json --v6 terrain.obj
       --v7 terrain_v7.glb --bag buildings.geojson --out compare.json
Needs: numpy, rasterio, matplotlib, shapely
"""
import argparse
import json
import struct

import numpy as np
import rasterio
from rasterio.enums import Resampling
from matplotlib.tri import Triangulation, LinearTriInterpolator
from shapely.geometry import shape


def read_obj(path):
    v, f = [], []
    for line in open(path, encoding="utf-8"):
        if line.startswith("v "):
            v.append(line.split()[1:4])
        elif line.startswith("f "):
            f.append([int(t.split("/")[0]) - 1 for t in line.split()[1:4]])
    return np.array(v, "float64"), np.array(f, "int64")


def read_glb(path):
    data = open(path, "rb").read()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20:20 + jlen])
    b = data[20 + jlen + 8:]
    acc, bv = g["accessors"], g["bufferViews"]
    pv = bv[acc[0]["bufferView"]]
    iv = bv[acc[1]["bufferView"]]
    v = np.frombuffer(b, "<f4", acc[0]["count"] * 3, pv["byteOffset"]).reshape(-1, 3).astype("float64")
    f = np.frombuffer(b, "<u4", acc[1]["count"], iv["byteOffset"]).reshape(-1, 3).astype("int64")
    return v, f


def interp(v, f):
    return LinearTriInterpolator(Triangulation(v[:, 0], v[:, 1], f), v[:, 2])


def stats(e):
    e = e[np.isfinite(e)]
    a = np.abs(e)
    return {"n": int(e.size), "mean_m": round(float(e.mean()), 3), "rmse_m": round(float(np.sqrt((e ** 2).mean())), 3),
            "p95_abs_m": round(float(np.percentile(a, 95)), 3), "max_abs_m": round(float(a.max()), 3)}


def main():
    ap = argparse.ArgumentParser()
    for k in ("dtm", "ref", "v6", "v7", "bag", "out"):
        ap.add_argument("--" + k, required=True)
    a = ap.parse_args()
    ref = json.load(open(a.ref))
    cx, cy = ref["origin_rd"]
    z0 = ref["z0_nap_m"]
    with rasterio.open(a.dtm) as s:
        x0, y0, x1, y1 = s.bounds
        nx, ny = int(x1 - x0), int(y1 - y0)
        z = s.read(1, out_shape=(ny, nx), resampling=Resampling.average, masked=True)
    real = ~np.ma.getmaskarray(z) & (np.ma.getdata(z) > -100)
    gx = x0 + np.arange(nx) + 0.5 - cx
    gy = y1 - np.arange(ny) - 0.5 - cy
    GX, GY = np.meshgrid(gx, gy)
    truth = np.ma.getdata(z) - z0

    meshes = {"V6 terrain (10 m grid)": read_obj(a.v6), "V7 terrain (0.25 m error bound)": read_glb(a.v7)}
    fc = json.load(open(a.bag))
    pts, ground = [], []
    for ft in fc["features"]:
        g = ft["properties"].get("b3_h_maaiveld")
        if g is None or not ft.get("geometry"):
            continue
        c = shape(ft["geometry"]).representative_point()
        if x0 <= c.x <= x1 and y0 <= c.y <= y1:
            pts.append((c.x - cx, c.y - cy))
            ground.append(g - z0)
    pts, ground = np.array(pts), np.array(ground)

    res = {"cells_real_ahn": int(real.sum()), "buildings_compared": int(len(ground))}
    for name, (v, f) in meshes.items():
        it = interp(v, f)
        zi = np.ma.filled(it(GX, GY), np.nan)
        e = (zi - truth)[real]
        zb = np.ma.filled(it(pts[:, 0], pts[:, 1]), np.nan)
        res[name] = {"triangles": int(len(f)), "vs_ahn_1m_real_cells": stats(e),
                     "vs_3dbag_ground_level": stats(zb - ground)}
        print(name, json.dumps(res[name]))
    json.dump(res, open(a.out, "w"), indent=2)


if __name__ == "__main__":
    main()
