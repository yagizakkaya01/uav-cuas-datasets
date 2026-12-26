// V8: mock DJI Mavic 3 Pro at true size.
//
// This is a simplified look-alike built from boxes and cylinders, not a
// DJI CAD model. Its outer size is taken from the DJI specification page
// (https://www.dji.com/mavic-3-pro/specs, read 21 Dec 2026):
//   unfolded, without propellers (L x W x H): 347.5 x 290.8 x 107.7 mm
//   folded (L x W x H):                       231.1 x 98.0 x 95.4 mm
//   takeoff weight:                           958 g
//   max horizontal speed: 21 m/s, max ascent: 8 m/s, max descent: 6 m/s
// Propellers: DJI 9453F, 9.4 inch (about 239 mm) diameter.
//
// The geometry is built in metres (1 unit = 1 m), Y up, nose towards -Z.
// The caller scales the returned group with the same factor as the map,
// so the drone keeps its real size relative to buildings and terrain.

import * as THREE from 'three';

export const MAVIC_3_PRO = {
    name: 'DJI Mavic 3 Pro',
    lengthM: 0.3475,      // unfolded, without propellers, nose to tail
    widthM: 0.2908,       // unfolded, without propellers, side to side
    heightM: 0.1077,
    folded: [0.2311, 0.098, 0.0954],
    massKg: 0.958,
    propDiameterM: 0.2388, // 9453F = 9.4 inch
    maxSpeed: 21,
    maxAscent: 8,
    maxDescent: 6,
    source: 'dji.com/mavic-3-pro/specs'
};

const S = MAVIC_3_PRO;

function box(w, h, d, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    return m;
}

function cylinder(r, h, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), material);
    m.position.set(x, y, z);
    return m;
}

// Returns { group, props, body } where group's origin is the ground point
// under the drone centre (bottom of the landing feet is at y = 0).
export function buildMockMavic() {
    const shell = new THREE.MeshStandardMaterial({ color: 0x4a4e55, roughness: 0.55, metalness: 0.1 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1d1f23, roughness: 0.5, metalness: 0.2 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.15, metalness: 0.6 });
    const propMat = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.6, transparent: true, opacity: 0.9 });
    const discMat = new THREE.MeshBasicMaterial({ color: 0x222428, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
    const ledFront = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const ledRear = new THREE.MeshBasicMaterial({ color: 0x34c759 });

    const group = new THREE.Group();
    group.name = 'Mock drone';
    const body = new THREE.Group();
    group.add(body);

    const motorR = 0.016;
    const motorH = 0.022;
    const mx = S.widthM / 2 - motorR;    // 0.1294 m
    const mz = S.lengthM / 2 - motorR;   // 0.1578 m

    // fuselage (top of the GPS hump = total height)
    body.add(box(0.096, 0.062, 0.215, shell, 0, 0.060, 0.005));
    body.add(box(0.070, 0.016, 0.120, shell, 0, S.heightM - 0.008, 0.010));
    body.add(box(0.080, 0.030, 0.050, dark, 0, 0.045, 0.118));       // battery tail
    // camera gimbal under the nose (Hasselblad + two tele cameras)
    body.add(box(0.058, 0.044, 0.040, dark, 0, 0.040, -0.122));
    body.add(cylinder(0.011, 0.006, glass, -0.014, 0.046, -0.145).rotateX(Math.PI / 2));
    body.add(cylinder(0.008, 0.006, glass, 0.016, 0.052, -0.145).rotateX(Math.PI / 2));
    body.add(cylinder(0.006, 0.006, glass, 0.016, 0.031, -0.145).rotateX(Math.PI / 2));

    // arms, motors, feet. Front motors sit higher than rear motors (as on the Mavic).
    const motors = [
        { x: -mx, z: -mz, y: S.heightM - motorH / 2 - 0.006, led: ledFront, dir: 1 },
        { x: mx, z: -mz, y: S.heightM - motorH / 2 - 0.006, led: ledFront, dir: -1 },
        { x: -mx, z: mz, y: S.heightM - motorH / 2 - 0.030, led: ledRear, dir: -1 },
        { x: mx, z: mz, y: S.heightM - motorH / 2 - 0.030, led: ledRear, dir: 1 }
    ];
    const props = [];
    motors.forEach(function (m) {
        const root = new THREE.Vector3(Math.sign(m.x) * 0.040, m.y - 0.012, Math.sign(m.z) * 0.060);
        const tip = new THREE.Vector3(m.x, m.y - 0.012, m.z);
        const len = root.distanceTo(tip);
        const arm = box(0.018, 0.012, len, shell, 0, 0, 0);
        arm.position.copy(root).add(tip).multiplyScalar(0.5);
        arm.lookAt(tip);
        body.add(arm);
        body.add(cylinder(motorR, motorH, dark, m.x, m.y, m.z));
        // landing foot under each motor; the front feet reach the ground (y = 0)
        const footTop = m.y - motorH / 2;
        body.add(box(0.008, footTop, 0.008, dark, m.x, footTop / 2, m.z));
        body.add(box(0.006, 0.004, 0.006, m.led, m.x, footTop - 0.004, m.z + Math.sign(m.z) * 0.006));

        // two-blade propeller + faint disc that reads as motion blur when spinning
        const prop = new THREE.Group();
        prop.position.set(m.x, m.y + motorH / 2 + 0.004, m.z);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(S.propDiameterM, 0.002, 0.018), propMat);
        prop.add(blade);
        const disc = new THREE.Mesh(new THREE.CircleGeometry(S.propDiameterM / 2, 40), discMat);
        disc.rotation.x = -Math.PI / 2;
        disc.visible = false;
        prop.add(disc);
        prop.userData = { dir: m.dir, disc, blade };
        body.add(prop);
        props.push(prop);
    });

    group.traverse(function (c) { if (c.isMesh) { c.castShadow = false; c.receiveShadow = false; } });
    return { group, body, props };
}

// Size of the airframe without propellers, measured from the built geometry.
export function measureAirframe(built) {
    const box3 = new THREE.Box3();
    built.body.updateMatrixWorld(true);
    built.body.traverse(function (c) {
        if (!c.isMesh) return;
        let isProp = false;
        c.traverseAncestors(function (a) { if (built.props.includes(a)) isProp = true; });
        if (!isProp) box3.expandByObject(c);
    });
    const size = box3.getSize(new THREE.Vector3());
    return { width: size.x, height: size.y, length: size.z };
}

// Screen-size label that keeps the true-size drone findable from far away.
function drawLocator(canvas, text, bg) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(4, 4, 504, 64, 14);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(240, 68); ctx.lineTo(256, 92); ctx.lineTo(272, 68);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 37, 480);
}

export function buildLocator(text, bg = 'rgba(15,23,42,0.82)') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 96;
    drawLocator(canvas, text, bg);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex, sizeAttenuation: false, depthTest: false, transparent: true
    }));
    sprite.center.set(0.5, 0);           // bottom-centre (arrow tip) on the drone
    sprite.scale.set(0.16, 0.03, 1);     // fraction of the viewport, does not grow with distance
    sprite.renderOrder = 10;
    sprite.userData.canvas = canvas;
    sprite.userData.label = text + bg;
    return sprite;
}

export function setLocatorLabel(sprite, text, bg) {
    if (sprite.userData.label === text + bg) return;
    sprite.userData.label = text + bg;
    drawLocator(sprite.userData.canvas, text, bg);
    sprite.material.map.needsUpdate = true;
}
