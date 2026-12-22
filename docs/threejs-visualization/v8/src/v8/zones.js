// V8: drone zone layer (where the mock drone may and may not fly).
//
// Two sources, tried in this order by src/main_v8.js:
//
// 1. OFFICIAL (preferred): the Dutch UAS geographical zones file published by
//    the Ministry of Infrastructure and Water Management (IenW), ED-269 JSON,
//    saved unchanged as public/models/zones/dronezones.json. Documented in
//    docs/research/Drone-Zones-Mert Gökalp/Netherlands-Official-Drone-Zones-Eindhoven.pdf
//    (version UASZoneVersion 2025-12-17 09:38, 743 zones). Circles are turned
//    into polygons and [0, 0] vertices (a known error in the file) are dropped,
//    as in the reader script of that note.
//
// 2. ASSUMED (fallback, only when the official file is missing): a buffer
//    around the runway 03/21 centreline (3 km in the project data test report)
//    and OSM military sites, from public/models/zones/zones_v8.json.
//
// In both cases the EU open category ceiling of 120 m above ground is drawn.
// Coordinates: local metres, x = east, y = north (origin = AOI centre).
// World: X = x * scale, Z = -y * scale, Y = height * scale.

import * as THREE from 'three';
import { ORIGIN_RD } from '../v7/geo.js';

export const OPEN_CATEGORY_CEILING_M = 120;
export const ZONE_COLORS = {
    PROHIBITED: '#7f1d1d',
    REQ_AUTHORISATION: '#ea580c',
    CONDITIONAL: '#dc2626',
    ASSUMED: '#dc2626',
    permitted: '#16a34a'
};

// WGS84 -> RD New (EPSG:28992), Schreutelkamp & Strang van Hees series
// (inverse of rdToWgs84 in src/v7/geo.js). Checked against pyproj: < 0.3 m here.
const RX = [[0, 1, 190094.945], [1, 1, -11832.228], [2, 1, -114.221], [0, 3, -32.391], [1, 0, -0.705],
    [3, 1, -2.340], [1, 3, -0.608], [0, 2, -0.008], [2, 3, 0.148]];
const RY = [[1, 0, 309056.544], [0, 2, 3638.893], [2, 0, 73.077], [1, 2, -157.984], [3, 0, 59.788],
    [0, 1, 0.433], [2, 2, -6.439], [1, 1, -0.032], [0, 4, 0.092], [1, 4, -0.054]];
export function wgs84ToLocal(lon, lat) {
    const dp = 0.36 * (lat - 52.15517440), dl = 0.36 * (lon - 5.38720621);
    let x = 155000, y = 463000;
    for (const [p, q, r] of RX) x += r * dp ** p * dl ** q;
    for (const [p, q, s] of RY) y += s * dp ** p * dl ** q;
    return [x - ORIGIN_RD[0], y - ORIGIN_RD[1]];
}

// ---------- 2D helpers (local metres) ----------

function capsule(a, b, r, segments = 32) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const pts = [];
    for (let i = 0; i <= segments; i++) {
        const t = ang - Math.PI / 2 + Math.PI * i / segments;
        pts.push([b[0] + r * Math.cos(t), b[1] + r * Math.sin(t)]);
    }
    for (let i = 0; i <= segments; i++) {
        const t = ang + Math.PI / 2 + Math.PI * i / segments;
        pts.push([a[0] + r * Math.cos(t), a[1] + r * Math.sin(t)]);
    }
    return pts;
}

function circle(c, r, segments = 96) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
        const t = 2 * Math.PI * i / segments;
        pts.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]);
    }
    return pts;
}

// Sutherland-Hodgman clip of a polygon by an axis-aligned rectangle
function clipToRect(poly, [x0, y0, x1, y1]) {
    const edges = [
        [function (p) { return p[0] >= x0; }, function (p, q) { const t = (x0 - p[0]) / (q[0] - p[0]); return [x0, p[1] + t * (q[1] - p[1])]; }],
        [function (p) { return p[0] <= x1; }, function (p, q) { const t = (x1 - p[0]) / (q[0] - p[0]); return [x1, p[1] + t * (q[1] - p[1])]; }],
        [function (p) { return p[1] >= y0; }, function (p, q) { const t = (y0 - p[1]) / (q[1] - p[1]); return [p[0] + t * (q[0] - p[0]), y0]; }],
        [function (p) { return p[1] <= y1; }, function (p, q) { const t = (y1 - p[1]) / (q[1] - p[1]); return [p[0] + t * (q[0] - p[0]), y1]; }]
    ];
    let out = poly;
    for (const [inside, cut] of edges) {
        const input = out;
        out = [];
        for (let i = 0; i < input.length; i++) {
            const p = input[i], q = input[(i + 1) % input.length];
            if (inside(q)) {
                if (!inside(p)) out.push(cut(p, q));
                out.push(q);
            } else if (inside(p)) {
                out.push(cut(p, q));
            }
        }
        if (out.length === 0) break;
    }
    return out;
}

function polygonArea(poly) {
    let a = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += (poly[j][0] + poly[i][0]) * (poly[j][1] - poly[i][1]);
    return Math.abs(a / 2);
}

export function pointInPolygon(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}

function distToSegment(x, y, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy));
}

// English part of the bilingual IenW message ("NL tekst / English text")
function englishMessage(msg) {
    if (!msg) return '';
    const i = msg.lastIndexOf(' / ');
    return (i >= 0 ? msg.slice(i + 3) : msg).trim();
}

// ---------- zone set ----------
// zone = { id, name, restriction, reason, message, poly, lower, upper, color, large }

export class DroneZones {
    // mode 'official': data = raw IenW file; mode 'assumed': data = zones_v8.json
    constructor(mode, data, extentLocal, scale, runway) {
        this.mode = mode;
        this.data = data;
        this.extent = extentLocal;
        this.scale = scale;
        this.runway = runway || (data && data.runway) || null;
        this.bufferM = 3000;
        this.opacity = 1;
        this.visible = true;
        this.group = new THREE.Group();
        this.group.name = 'Drone zones';
        this.zones = [];
        this.version = mode === 'official' ? (data.title || 'unknown version') : 'model assumptions';
        this.fileZoneCount = mode === 'official' ? (data.features || []).length : 0;
        this.droppedVertices = [];
        this.rebuild();
    }

    setBuffer(m) { this.bufferM = m; if (this.mode === 'assumed') this.rebuild(); }

    rebuild() {
        const ext = this.extent;
        const mapArea = (ext[2] - ext[0]) * (ext[3] - ext[1]);
        const zones = this.mode === 'official' ? this.officialZones() : this.assumedZones();
        zones.forEach(function (z) {
            z.poly = clipToRect(z.poly, ext);
            z.area = z.poly.length >= 3 ? polygonArea(z.poly) : 0;
            z.large = z.area > 0.9 * mapArea;    // e.g. the CTR, covers the whole map
        });
        // large zones first, so smaller zones are drawn on top of them
        this.zones = zones.filter(function (z) { return z.area > 1; })
            .sort(function (a, b) { return b.area - a.area; });
        this.buildMeshes();
    }

    officialZones() {
        const out = [];
        const dropped = this.droppedVertices;
        (this.data.features || []).forEach(function (z) {
            (z.geometry || []).forEach(function (g, gi) {
                const hp = g.horizontalProjection || {};
                let poly = null;
                if (hp.type === 'Circle') {
                    poly = circle(wgs84ToLocal(hp.center[0], hp.center[1]), hp.radius);
                } else if (hp.type === 'Polygon' && hp.coordinates && hp.coordinates[0]) {
                    const ring = hp.coordinates[0].filter(function (pt) { return !(pt[0] === 0 && pt[1] === 0); });
                    if (ring.length !== hp.coordinates[0].length) dropped.push(z.identifier);
                    poly = ring.map(function (pt) { return wgs84ToLocal(pt[0], pt[1]); });
                    if (poly.length > 1 && poly[0][0] === poly[poly.length - 1][0] && poly[0][1] === poly[poly.length - 1][1]) poly.pop();
                }
                if (!poly || poly.length < 3) return;
                const toM = g.uomDimensions === 'FT' ? 0.3048 : 1;
                const restriction = z.restriction || 'PROHIBITED';   // 7.88 has no type: its message says all flights prohibited
                out.push({
                    id: z.identifier + (z.geometry.length > 1 ? '/' + (gi + 1) : ''),
                    name: z.name,
                    restriction,
                    reason: (z.reason || []).join(', '),
                    message: englishMessage(z.message),
                    lower: (g.lowerLimit || 0) * toM,
                    upper: (g.upperLimit || 0) * toM,
                    ref: g.lowerVerticalReference || 'AGL',
                    color: ZONE_COLORS[restriction] || ZONE_COLORS.CONDITIONAL,
                    poly
                });
            });
        });
        return out;
    }

    assumedZones() {
        const out = [];
        const { runway, military } = this.data;
        if (this.bufferM > 0) {
            out.push({
                id: 'A1', name: `Runway ${runway.name} buffer ${(this.bufferM / 1000).toFixed(2).replace(/\.?0+$/, '')} km (assumption)`,
                restriction: 'ASSUMED', reason: 'model assumption', message: 'no flight (assumed)',
                lower: 0, upper: OPEN_CATEGORY_CEILING_M + 60, color: ZONE_COLORS.ASSUMED,
                poly: capsule(runway.thr03, runway.thr21, this.bufferM)
            });
        }
        military.forEach(function (m, i) {
            out.push({
                id: 'M' + (i + 1), name: m.name + ' (OSM military, assumption)', restriction: 'ASSUMED',
                reason: 'model assumption', message: 'no flight (assumed)',
                lower: 0, upper: OPEN_CATEGORY_CEILING_M + 60, color: ZONE_COLORS.ASSUMED,
                poly: m.ring.slice(0, -1)
            });
        });
        return out;
    }

    buildMeshes() {
        const S = this.scale;
        this.group.children.slice().forEach((c) => {
            this.group.remove(c);
            c.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        });
        this.zones.forEach((z) => {
            const shape = new THREE.Shape(z.poly.map(function ([x, y]) { return new THREE.Vector2(x * S, y * S); }));
            const bottom = z.lower > 0 ? z.lower : -20;               // ground zones start below the lowest terrain
            const geom = new THREE.ExtrudeGeometry(shape, { depth: (z.upper - bottom) * S, bevelEnabled: false, curveSegments: 1 });
            const fill = new THREE.MeshBasicMaterial({
                color: z.color, transparent: true, opacity: (z.large ? 0.05 : 0.16) * this.opacity,
                depthWrite: false, side: THREE.DoubleSide
            });
            const mesh = new THREE.Mesh(geom, fill);
            mesh.rotation.x = -Math.PI / 2;
            mesh.position.y = bottom * S;
            mesh.renderOrder = 5;
            this.group.add(mesh);
            const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geom, 40),
                new THREE.LineBasicMaterial({ color: z.color, transparent: true, opacity: (z.large ? 0.6 : 0.9) * this.opacity }));
            lines.rotation.x = -Math.PI / 2;
            lines.position.y = bottom * S;
            this.group.add(lines);
        });

        // EU open category ceiling: 120 m box outline over the map + faint plane
        const [x0, y0, x1, y1] = this.extent;
        const boxGeom = new THREE.BoxGeometry((x1 - x0) * S, OPEN_CATEGORY_CEILING_M * S, (y1 - y0) * S);
        const box = new THREE.LineSegments(new THREE.EdgesGeometry(boxGeom),
            new THREE.LineBasicMaterial({ color: ZONE_COLORS.permitted, transparent: true, opacity: 0.8 * this.opacity }));
        boxGeom.dispose();
        box.position.set((x0 + x1) / 2 * S, OPEN_CATEGORY_CEILING_M / 2 * S, -(y0 + y1) / 2 * S);
        this.group.add(box);
        const ceiling = new THREE.Mesh(
            new THREE.PlaneGeometry((x1 - x0) * S, (y1 - y0) * S),
            new THREE.MeshBasicMaterial({ color: ZONE_COLORS.permitted, transparent: true, opacity: 0.06 * this.opacity, depthWrite: false, side: THREE.DoubleSide })
        );
        ceiling.rotation.x = -Math.PI / 2;
        ceiling.position.set((x0 + x1) / 2 * S, OPEN_CATEGORY_CEILING_M * S, -(y0 + y1) / 2 * S);
        ceiling.renderOrder = 4;
        this.group.add(ceiling);
        this.group.visible = this.visible;
    }

    setOpacity(v) { this.opacity = v; this.buildMeshes(); }

    // zones that contain a point (local metres) at a height above ground (m)
    zonesAt(x, y, agl) {
        return this.zones.filter(function (z) {
            return agl >= z.lower && agl <= z.upper && pointInPolygon(x, y, z.poly);
        });
    }

    status(x, y, agl) {
        const [x0, y0, x1, y1] = this.extent;
        if (x < x0 || x > x1 || y < y0 || y > y1) return { restricted: null, reason: 'outside the map', zones: [] };
        const hits = this.zonesAt(x, y, agl);
        if (hits.length) {
            return {
                restricted: true, zones: hits,
                reason: hits.map(function (z) {
                    return `${z.name} [${z.id}, ${z.restriction}, ${Math.round(z.lower)}-${Math.round(z.upper)} m ${z.ref || 'AGL'}]` +
                        (z.message ? `: ${z.message}` : '');
                }).join(' | ')
            };
        }
        if (agl > OPEN_CATEGORY_CEILING_M) return { restricted: true, zones: [], reason: `above ${OPEN_CATEGORY_CEILING_M} m (EU open category)` };
        return { restricted: false, zones: [], reason: `in no zone, below ${OPEN_CATEGORY_CEILING_M} m` };
    }

    distanceToRunway(x, y) {
        return this.runway ? distToSegment(x, y, this.runway.thr03, this.runway.thr21) : null;
    }

    // ground tint for the land cover canvas (canvas covers this.extent)
    drawGround(ctx, width, height) {
        const [x0, y0, x1, y1] = this.extent;
        const px = function (x) { return (x - x0) / (x1 - x0) * width; };
        const py = function (y) { return (y1 - y) / (y1 - y0) * height; };
        const path = function (z) {
            ctx.beginPath();
            z.poly.forEach(function ([x, y], i) { if (i) ctx.lineTo(px(x), py(y)); else ctx.moveTo(px(x), py(y)); });
            ctx.closePath();
        };
        const groundZones = this.zones.filter(function (z) { return z.lower <= 0; });
        ctx.save();
        // green where no ground-level zone applies
        ctx.fillStyle = ZONE_COLORS.permitted;
        ctx.globalAlpha = 0.28 * this.opacity;
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        groundZones.forEach(function (z) { path(z); ctx.fill(); });
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineWidth = 6;
        groundZones.forEach((z) => {
            path(z);
            ctx.fillStyle = z.color;
            ctx.strokeStyle = z.color;
            ctx.globalAlpha = (z.large ? 0.16 : 0.32) * this.opacity;
            ctx.fill();
            ctx.globalAlpha = 0.9 * this.opacity;
            ctx.stroke();
        });
        ctx.restore();
    }
}
