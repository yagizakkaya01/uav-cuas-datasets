// V7: fast ray picking for large, mostly horizontal meshes (terrain, LoD1 buildings).
//
// Triangles are binned once into a regular 2D grid over the mesh's local x/y
// (the models are Z-up in local space). A ray is walked through the grid cells
// it crosses (2D DDA) from near to far, and only the triangles of those cells
// are tested. Returns the same nearest hit as a full Raycaster test, without
// testing all ~680,000 triangles on every mouse move. No external dependency.

import * as THREE from 'three';

const EPS = 1e-9;

export class PickGrid {
    constructor(mesh, cellSize = 25) {
        this.mesh = mesh;
        const geom = mesh.geometry;
        const pos = geom.attributes.position.array;
        const index = geom.index ? geom.index.array : null;
        const triCount = index ? index.length / 3 : pos.length / 9;
        this.pos = pos;
        this.index = index;

        geom.computeBoundingBox();
        const bb = geom.boundingBox;
        this.x0 = bb.min.x; this.y0 = bb.min.y;
        this.cell = cellSize;
        this.nx = Math.max(1, Math.ceil((bb.max.x - bb.min.x) / cellSize));
        this.ny = Math.max(1, Math.ceil((bb.max.y - bb.min.y) / cellSize));

        // two passes: count, then fill (compact CSR layout)
        const counts = new Uint32Array(this.nx * this.ny + 1);
        const forEachCell = (t, fn) => {
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            for (let k = 0; k < 3; k++) {
                const v = index ? index[3 * t + k] : 3 * t + k;
                const x = pos[3 * v], y = pos[3 * v + 1];
                if (x < minX) minX = x; if (x > maxX) maxX = x;
                if (y < minY) minY = y; if (y > maxY) maxY = y;
            }
            const c0 = this.clampX(Math.floor((minX - this.x0) / cellSize));
            const c1 = this.clampX(Math.floor((maxX - this.x0) / cellSize));
            const r0 = this.clampY(Math.floor((minY - this.y0) / cellSize));
            const r1 = this.clampY(Math.floor((maxY - this.y0) / cellSize));
            for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) fn(r * this.nx + c);
        };
        for (let t = 0; t < triCount; t++) forEachCell(t, (cell) => { counts[cell + 1]++; });
        for (let i = 1; i < counts.length; i++) counts[i] += counts[i - 1];
        this.start = counts;
        this.items = new Uint32Array(counts[counts.length - 1]);
        const fill = counts.slice(0, -1);
        for (let t = 0; t < triCount; t++) forEachCell(t, (cell) => { this.items[fill[cell]++] = t; });
    }

    clampX(c) { return Math.min(this.nx - 1, Math.max(0, c)); }
    clampY(r) { return Math.min(this.ny - 1, Math.max(0, r)); }

    vertex(t, k, out) {
        const v = this.index ? this.index[3 * t + k] : 3 * t + k;
        out[0] = this.pos[3 * v]; out[1] = this.pos[3 * v + 1]; out[2] = this.pos[3 * v + 2];
    }

    // Moller-Trumbore, double sided; returns distance along the ray or Infinity
    hitTriangle(t, o, d) {
        const a = this._a || (this._a = [0, 0, 0]);
        const b = this._b || (this._b = [0, 0, 0]);
        const c = this._c || (this._c = [0, 0, 0]);
        this.vertex(t, 0, a); this.vertex(t, 1, b); this.vertex(t, 2, c);
        const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
        const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
        const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x;
        const det = e1x * px + e1y * py + e1z * pz;
        if (Math.abs(det) < EPS) return Infinity;
        const inv = 1 / det;
        const tx = o.x - a[0], ty = o.y - a[1], tz = o.z - a[2];
        const u = (tx * px + ty * py + tz * pz) * inv;
        if (u < 0 || u > 1) return Infinity;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
        const v = (d.x * qx + d.y * qy + d.z * qz) * inv;
        if (v < 0 || u + v > 1) return Infinity;
        const dist = (e2x * qx + e2y * qy + e2z * qz) * inv;
        return dist > EPS ? dist : Infinity;
    }

    // ray in WORLD space -> nearest hit {distance, point} in world space, or null
    intersect(worldRay) {
        const inv = new THREE.Matrix4().copy(this.mesh.matrixWorld).invert();
        const ray = worldRay.clone().applyMatrix4(inv);   // local space; direction stays unit length (rotation only)
        const o = ray.origin, d = ray.direction;
        const W = this.nx * this.cell, H = this.ny * this.cell;

        // clip the ray to the grid rectangle in x/y
        let tMin = 0, tMax = Infinity;
        const slab = (oc, dc, lo, hi) => {
            if (Math.abs(dc) < EPS) return oc >= lo && oc <= hi;
            let t0 = (lo - oc) / dc, t1 = (hi - oc) / dc;
            if (t0 > t1) [t0, t1] = [t1, t0];
            tMin = Math.max(tMin, t0); tMax = Math.min(tMax, t1);
            return tMin <= tMax;
        };
        if (!slab(o.x, d.x, this.x0, this.x0 + W) || !slab(o.y, d.y, this.y0, this.y0 + H)) return null;

        // 2D DDA through the cells
        const sx = o.x + d.x * tMin, sy = o.y + d.y * tMin;
        let c = this.clampX(Math.floor((sx - this.x0) / this.cell));
        let r = this.clampY(Math.floor((sy - this.y0) / this.cell));
        const stepC = d.x > 0 ? 1 : -1, stepR = d.y > 0 ? 1 : -1;
        const nextX = this.x0 + (c + (stepC > 0 ? 1 : 0)) * this.cell;
        const nextY = this.y0 + (r + (stepR > 0 ? 1 : 0)) * this.cell;
        let tNextX = Math.abs(d.x) < EPS ? Infinity : (nextX - o.x) / d.x;
        let tNextY = Math.abs(d.y) < EPS ? Infinity : (nextY - o.y) / d.y;
        const dtX = Math.abs(d.x) < EPS ? Infinity : this.cell / Math.abs(d.x);
        const dtY = Math.abs(d.y) < EPS ? Infinity : this.cell / Math.abs(d.y);

        let best = Infinity;
        for (;;) {
            const cell = r * this.nx + c;
            for (let i = this.start[cell]; i < this.start[cell + 1]; i++) {
                const dist = this.hitTriangle(this.items[i], o, d);
                if (dist < best) best = dist;
            }
            const tExit = Math.min(tNextX, tNextY, tMax);
            if (best <= tExit) break;              // nearest hit lies inside the cells seen so far
            if (tExit >= tMax) break;
            if (tNextX < tNextY) { c += stepC; tNextX += dtX; } else { r += stepR; tNextY += dtY; }
            if (c < 0 || r < 0 || c >= this.nx || r >= this.ny) break;
        }
        if (best === Infinity) return null;
        const pointLocal = ray.at(best, new THREE.Vector3());
        const point = pointLocal.applyMatrix4(this.mesh.matrixWorld);
        return { distance: point.distanceTo(worldRay.origin), point, object: this.mesh };
    }
}
