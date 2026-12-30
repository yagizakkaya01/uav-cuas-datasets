// V9.2: example scenario with the project's two-zone method (NOT official).
//
//   outer zone    3 km around runway 03/21: restricted, but sets no minimum
//                 threat level on its own
//   inner zone    500 m around the runway: threat level at least "high"
//   corridor      from each threshold outwards along the runway heading,
//                 5 km long, 500 m half-width: threat level at least "high"
//   military      OSM military sites: shown as restricted, no minimum level
//                 (they are not part of the computational model)
//
// All distances are project assumptions. 3 km and the corridor size come from
// docs/computational-model/computational-model.md; the 500 m inner zone is a
// team proposal without a source yet. The threat score itself is not computed
// here: between the zones it depends on distance and time to reach (module M4).

import { DroneZones, OPEN_CATEGORY_CEILING_M } from '../v8/zones.js';

export const SCENARIO_DEFAULTS = { outerM: 3000, innerM: 500, corridorLengthM: 5000, corridorHalfWidthM: 500 };
export const SCENARIO_COLORS = { OUTER: '#f59e0b', MILITARY: '#b45309', INNER: '#dc2626', CORRIDOR: '#be123c' };

const DRAWN_TOP_M = OPEN_CATEGORY_CEILING_M + 60;

function arc(c, r, from, to, segments = 32) {
    return Array.from({ length: segments + 1 }, function (_, i) {
        const t = from + (to - from) * i / segments;
        return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
    });
}

// area within r of the segment a-b
function bufferPolygon(a, b, r) {
    const h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return arc(b, r, h - Math.PI / 2, h + Math.PI / 2).concat(arc(a, r, h + Math.PI / 2, h + 3 * Math.PI / 2));
}

function km(m) { return m >= 1000 ? `${+(m / 1000).toFixed(2)} km` : `${m} m`; }

export class ScenarioZones extends DroneZones {
    constructor(data, extentLocal, scale, params) {
        super('assumed', data, extentLocal, scale, data.runway);
        this.setParams(params);
    }

    setParams(params) {
        this.params = { ...SCENARIO_DEFAULTS, ...this.params, ...params };
        this.rebuild();
    }

    // each threshold with the unit vector pointing away from the runway
    approaches() {
        const { thr03, thr21 } = this.data.runway;
        const len = Math.hypot(thr21[0] - thr03[0], thr21[1] - thr03[1]);
        const u = [(thr21[0] - thr03[0]) / len, (thr21[1] - thr03[1]) / len];
        return [{ name: '03', thr: thr03, dir: [-u[0], -u[1]] }, { name: '21', thr: thr21, dir: u }];
    }

    // corridor without the part that the inner zone already covers, so the two do not overlap
    corridorPolygon({ thr, dir }) {
        const { innerM: r, corridorLengthM: length, corridorHalfWidthM: w } = this.params;
        const at = function (along, across) {
            return [thr[0] + along * dir[0] - across * dir[1], thr[1] + along * dir[1] + across * dir[0]];
        };
        const h = Math.atan2(dir[1], dir[0]);
        const half = r > w ? Math.asin(w / r) : Math.PI / 2;
        const poly = arc(thr, r, h - half, h + half);
        if (r < w) { poly.unshift(at(0, -w)); poly.push(at(0, w)); }
        poly.push(at(length, w), at(length, -w));
        return poly;
    }

    assumedZones() {
        const p = this.params || (this.params = { ...SCENARIO_DEFAULTS });   // rebuild() also runs in the base constructor
        const { runway, military } = this.data;
        const zone = function (id, name, restriction, message, poly) {
            return { id, name, restriction, message, poly, reason: 'model assumption', lower: 0, upper: DRAWN_TOP_M, color: SCENARIO_COLORS[restriction] };
        };
        return [
            zone('A1', `Outer zone, ${km(p.outerM)} around runway ${runway.name}`, 'OUTER',
                'restricted, sets no minimum threat level (assumed)', bufferPolygon(runway.thr03, runway.thr21, p.outerM)),
            zone('A2', `Inner zone, ${km(p.innerM)} around runway ${runway.name}`, 'INNER',
                'threat level at least high (assumed)', bufferPolygon(runway.thr03, runway.thr21, p.innerM))
        ].concat(this.approaches().map((a) => zone('C' + a.name, `Approach corridor runway ${a.name}, ` +
            `${km(p.corridorLengthM)} x ${km(2 * p.corridorHalfWidthM)}`, 'CORRIDOR',
            'threat level at least high (assumed)', this.corridorPolygon(a))
        ), military.map(function (m, i) {
            return zone('M' + (i + 1), m.name + ' (OSM military)', 'MILITARY',
                'restricted, sets no minimum threat level (assumed)', m.ring.slice(0, -1));
        }));
    }

    // distance (m) to the nearest area with a "high" minimum, 0 when inside it
    distanceToHigh(x, y) {
        const p = this.params;
        const corridors = this.approaches().map(function ({ thr, dir }) {
            const dx = x - thr[0], dy = y - thr[1];
            const along = dx * dir[0] + dy * dir[1];
            const across = Math.abs(dy * dir[0] - dx * dir[1]);
            return Math.hypot(Math.max(-along, along - p.corridorLengthM, 0), Math.max(across - p.corridorHalfWidthM, 0));
        });
        const inner = Math.max(this.distanceToRunway(x, y) - p.innerM, 0);
        return { inner, corridor: Math.min(...corridors), nearest: Math.min(inner, ...corridors) };
    }

    // adds level, title and minimum threat level to the V8 status
    status(x, y, agl) {
        const base = super.status(x, y, agl);
        if (base.restricted === null) return base;
        const d = this.distanceToHigh(x, y);
        const at = (level, title, min, reason) => ({ ...base, restricted: level !== 'none', level, title, min, reason });
        if (d.inner === 0) {
            return at('inner', 'INNER ZONE', 'high', `within ${km(this.params.innerM)} of the runway` +
                (d.corridor === 0 ? ', also in the approach corridor' : ''));
        }
        if (d.corridor === 0) return at('corridor', 'APPROACH CORRIDOR', 'high', 'in the approach corridor');
        const away = `${Math.round(d.nearest)} m from the nearest "high" area`;
        if (this.distanceToRunway(x, y) <= this.params.outerM) return at('outer', 'OUTER ZONE', null, away);
        if (base.zones.length) return at('military', 'MILITARY SITE', null, away);
        return at('none', 'NO ZONE', null, away);
    }

    // share of the map (%, 100 m grid) with a "high" minimum
    highPercent() {
        const [x0, y0, x1, y1] = this.extent;
        let n = 0, high = 0;
        for (let x = x0 + 50; x < x1; x += 100) {
            for (let y = y0 + 50; y < y1; y += 100) {
                n++;
                if (this.distanceToHigh(x, y).nearest === 0) high++;
            }
        }
        return Math.round(100 * high / n);
    }
}
