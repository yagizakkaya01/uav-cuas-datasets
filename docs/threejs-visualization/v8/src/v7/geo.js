// Coordinate helpers for V7.
//
// Local model frame (from build_gazebo_world_original.py / build_extended_terrain.py):
//   OBJ x = RD x - cx, OBJ y = RD y - cy, OBJ z = NAP height - z0
//   cx, cy = centre of AOI_RD (152761, 383434, 157279, 386772) = (155020, 385103)
// After the Z-up -> Y-up rotation used in V6/V7 (rotation.x = -PI/2):
//   world X = east, world Y = up, world Z = -north

export const AOI_RD = [152761, 383434, 157279, 386772];
export const ORIGIN_RD = [(AOI_RD[0] + AOI_RD[2]) / 2, (AOI_RD[1] + AOI_RD[3]) / 2];

export function worldToRD(point) {
    return {
        x: point.x + ORIGIN_RD[0],
        y: -point.z + ORIGIN_RD[1],
        zLocal: point.y
    };
}

export function rdToWorldXZ(x, y) {
    return { x: x - ORIGIN_RD[0], z: -(y - ORIGIN_RD[1]) };
}

// RD New (EPSG:28992) -> WGS84 approximation by Schreutelkamp & Strang van Hees
// (polynomial series, stated accuracy about 1 m inside the Netherlands).
const K = [[0, 1, 3235.65389], [2, 0, -32.58297], [0, 2, -0.2475], [2, 1, -0.84978],
    [0, 3, -0.0655], [2, 2, -0.01709], [1, 0, -0.00738], [4, 0, 0.0053],
    [2, 3, -0.00039], [4, 1, 0.00033], [1, 1, -0.00012]];
const L = [[1, 0, 5260.52916], [1, 1, 105.94684], [1, 2, 2.45656], [3, 0, -0.81885],
    [1, 3, 0.05594], [3, 1, -0.05607], [0, 1, 0.01199], [3, 2, -0.00256],
    [1, 4, 0.00128], [0, 2, 0.00022], [2, 0, -0.00022], [5, 0, 0.00026]];

export function rdToWgs84(x, y) {
    const dX = (x - 155000) * 1e-5;
    const dY = (y - 463000) * 1e-5;
    let lat = 0;
    let lon = 0;
    for (const [p, q, k] of K) lat += k * dX ** p * dY ** q;
    for (const [p, q, l] of L) lon += l * dX ** p * dY ** q;
    return { lat: 52.1551744 + lat / 3600, lon: 5.38720621 + lon / 3600 };
}
