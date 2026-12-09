// ESC491 - Three.js 3D Environment, Version 7
//
// V7 step 1: separate copy of V6 (src/main_v6.js is not modified).
// Scene, camera, lights and materials are identical to V6 so the
// rendered map looks the same. Additions in this step:
//   - per-model loading progress and error messages
//   - camera fitting that still runs when one model fails
//   - status dashboard that separates offline test results from
//     live connection state (no live connection is claimed)

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './style_v7.css';
import { AOI_RD, ORIGIN_RD, rdToWorldXZ, worldToRD, rdToWgs84 } from './v7/geo.js';
import { sunPosition, zonedToUtc } from './v7/sun.js';
import { PickGrid } from './v7/pickgrid.js';

// ---------------------------------------------------------------
// Model list (same files and colours as V6)
// ---------------------------------------------------------------
// Terrain V7 (default): error-bounded mesh from the AHN 0.5 m DTM of the
// extended window (dtm_05m_extended.tif, scripts/v7/build_terrain_v7.py,
// max vertical error 0.25 m at 1 m cells). It covers all 3DBAG buildings.
// Open index_v7.html?terrain=v6 to load the V6 terrain instead.
const TERRAIN_V6 = new URLSearchParams(window.location.search).get('terrain') === 'v6';

const MODELS = TERRAIN_V6 ? [
    { name: 'Terrain', path: '/models/terrain_extended.obj', color: 0x627d48,
      note: 'V6 mesh, 10 m grid', drape: true },
    { name: 'Buildings', path: '/models/buildings.obj', color: 0xd6d2c8,
      castShadow: true, roofWall: { roof: 0xd9d4c8, wall: 0xc2b9a9 } }
] : [
    { name: 'Terrain', path: '/models/terrain_v7.glb', color: 0x627d48,
      note: 'AHN DTM (extended window), 1 m cells, max error 0.25 m', drape: true },
    { name: 'Buildings', path: '/models/buildings.obj', color: 0xd6d2c8,
      castShadow: true, roofWall: { roof: 0xd9d4c8, wall: 0xc2b9a9 },
      note: '3DBAG LoD1.2, geometry unchanged' }
];

// ---------------------------------------------------------------
// Scene (unchanged from V6)
// ---------------------------------------------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdce9f5);

const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    1,
    20000
);
camera.position.set(4000, 4500, 4000);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
// V7: shadows from the sun
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;   // PCFSoftShadowMap is removed in three r187
// V7 performance: the scene is static, so the shadow map is only re-rendered
// when the sun, a layer or a model changes (requestRender(true))
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
document.getElementById('app').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(0, 0, 0);
controls.maxDistance = 15000;
// V7: keep the camera above the horizon so it cannot look up from below the terrain
controls.minDistance = 30;
controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
controls.update();

// V7: same light types as V6; colour, intensity and direction are set by
// updateSun() from the real solar position for the chosen date and time.
const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x777766, 1.5);
scene.add(hemisphereLight);

const sunlight = new THREE.DirectionalLight(0xfff4e5, 2.5);
sunlight.position.set(-3000, 4000, 2000);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(4096, 4096);
sunlight.shadow.bias = -0.0004;
sunlight.shadow.normalBias = 0.6;
sunlight.shadow.radius = 2;
// orthographic shadow box large enough for the whole terrain (about 4.9 x 3.5 km)
Object.assign(sunlight.shadow.camera, { left: -3100, right: 3100, top: 3100, bottom: -3100, near: 10, far: 14000 });
scene.add(sunlight);
scene.add(sunlight.target);
scene.fog = new THREE.FogExp2(0xdce9f5, 0.00004);

const modelGroup = new THREE.Group();
scene.add(modelGroup);

// ---------------------------------------------------------------
// Loading panel
// ---------------------------------------------------------------
const loadingPanel = document.getElementById('loading-panel');
const loadingList = document.getElementById('loading-list');
const loadState = {};   // name -> { status, text }

function formatMB(bytes) {
    return (bytes / 1e6).toFixed(1) + ' MB';
}

function setLoadState(name, status, text) {
    loadState[name] = { status, text };

    let item = document.getElementById('load-' + name);
    if (!item) {
        item = document.createElement('li');
        item.id = 'load-' + name;
        loadingList.appendChild(item);
    }
    item.className = status;
    item.textContent = name + ': ' + text;

    updateModelStatus();
}

// ---------------------------------------------------------------
// Camera fitting (same formula as V6)
// ---------------------------------------------------------------
function fitCamera() {
    const box = new THREE.Box3().setFromObject(modelGroup);
    if (box.isEmpty()) {
        return;
    }

    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const center = sphere.center;
    const radius = sphere.radius;

    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
    const fov = Math.min(verticalFov, horizontalFov);
    // V7: 1.05 instead of 1.35 (V6) so the map fills more of the view between the side panels
    const distance = radius / Math.sin(fov / 2) * 1.05;

    const direction = new THREE.Vector3(1, 1.15, 1).normalize();
    camera.position.copy(center).addScaledVector(direction, distance);
    controls.target.copy(center);

    camera.far = Math.max(20000, distance * 4);
    camera.updateProjectionMatrix();
    controls.update();
}

// ---------------------------------------------------------------
// Model loading
// ---------------------------------------------------------------
const drapeMeshes = [];   // terrain meshes that receive the land cover texture
const objLoader = new OBJLoader();
const gltfLoader = new GLTFLoader();

function countGeometry(object) {
    let vertices = 0;
    let triangles = 0;
    object.traverse(function (child) {
        if (child.isMesh) {
            const pos = child.geometry.attributes.position;
            vertices += pos.count;
            triangles += child.geometry.index
                ? child.geometry.index.count / 3
                : pos.count / 3;
        }
    });
    return { vertices, triangles };
}

function loadModel(model) {
    return new Promise(function (resolve) {
        setLoadState(model.name, 'loading', 'starting...');
        const t0 = performance.now();

        const isGltf = model.path.endsWith('.glb');
        (isGltf ? gltfLoader : objLoader).load(
            model.path,

            function (result) {
                const object = isGltf ? result.scene : result;
                object.name = model.name;

                object.traverse(function (child) {
                    if (child.isMesh) {
                        child.geometry.computeVertexNormals();
                        if (model.roofWall) {
                            colourRoofsAndWalls(child.geometry, model.roofWall);
                        }
                        child.castShadow = !!model.castShadow;
                        child.receiveShadow = true;
                        child.material = new THREE.MeshStandardMaterial({
                            color: model.roofWall ? 0xffffff : model.color,
                            vertexColors: !!model.roofWall,
                            roughness: 0.85,
                            metalness: 0,
                            side: THREE.DoubleSide,
                            // ring mesh overlaps the fine terrain by up to one 10 m cell:
                            // push it back in depth so the fine terrain wins
                            polygonOffset: !!model.behind,
                            polygonOffsetFactor: model.behind ? 4 : 0,
                            polygonOffsetUnits: model.behind ? 4 : 0
                        });
                        if (model.drape) {
                            drapeMeshes.push(child);
                        }
                    }
                });

                // convert Z-up to Y-up (as in V6)
                object.rotation.x = -Math.PI / 2;
                modelGroup.add(object);
                registerLayer(model.name, object, model.note);
                requestRender(true);

                const { triangles } = countGeometry(object);
                const seconds = ((performance.now() - t0) / 1000).toFixed(1);
                setLoadState(
                    model.name,
                    'loaded',
                    'loaded (' + Math.round(triangles).toLocaleString('en-US') +
                    ' triangles, ' + seconds + ' s)'
                );
                console.log(model.name + ' loaded successfully');
                resolve(true);
            },

            function (event) {
                if (event.lengthComputable && event.total > 0) {
                    const pct = Math.round(100 * event.loaded / event.total);
                    setLoadState(model.name, 'loading',
                        pct + ' % of ' + formatMB(event.total));
                } else {
                    setLoadState(model.name, 'loading', formatMB(event.loaded) + ' received');
                }
            },

            function (error) {
                const reason = (error && error.message) ? error.message : String(error);
                setLoadState(model.name, 'failed',
                    'FAILED to load ' + model.path + ' (' + reason + ')');
                console.error(model.name + ' loading error:', error);
                resolve(false);
            }
        );
    });
}

// Vite's dev server answers a missing file with index.html (HTTP 200),
// which OBJLoader would parse as an empty model. Check the response
// first so a missing model is reported as missing.
async function checkModelFile(model) {
    try {
        const response = await fetch(model.path, { method: 'HEAD' });
        const type = response.headers.get('content-type') || '';
        if (!response.ok) {
            return 'HTTP ' + response.status;
        }
        if (type.includes('text/html')) {
            return 'file not found in public/models';
        }
        return null;
    } catch (error) {
        return error.message;
    }
}

// V7: timing marks for the performance measurements (step 10)
const perfMarks = { start: performance.now() };

async function loadAllModels() {
    const results = await Promise.all(MODELS.map(async function (model) {
        const problem = await checkModelFile(model);
        if (problem) {
            setLoadState(model.name, 'failed',
                'FAILED to load ' + model.path + ' (' + problem + ')');
            return false;
        }
        return loadModel(model);
    }));

    const loaded = results.filter(Boolean).length;
    perfMarks.modelsLoaded = performance.now() - perfMarks.start;
    fitCamera();
    saveHomeView();
    updateSun();
    buildAoiOutline();
    loadLandcover();

    if (loaded === MODELS.length) {
        // hide the panel shortly after everything loaded
        setTimeout(function () { loadingPanel.classList.add('hidden'); }, 2500);
    } else {
        loadingPanel.classList.add('has-error');
    }
}

// ---------------------------------------------------------------
// Resize + render loop (unchanged from V6)
// ---------------------------------------------------------------
window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    requestRender(false);
});

// V7 performance: render only when something changed (camera, UI, data).
// V6 re-rendered the full scene on every animation frame, also when idle.
let needsRender = true;
const renderStats = { frames: 0 };

function requestRender(updateShadows) {
    needsRender = true;
    if (updateShadows) renderer.shadowMap.needsUpdate = true;
}

controls.addEventListener('change', function () { requestRender(false); });
// any control in the panels (checkbox, slider, date, button) may change the scene
['input', 'change', 'click'].forEach(function (type) {
    document.addEventListener(type, function () { requestRender(true); }, true);
});

function animate(time) {
    requestAnimationFrame(animate);
    if (tween) {
        updateCameraTween(time);
        needsRender = true;
    }
    controls.update();   // emits 'change' while damping is active
    if (!needsRender) return;
    needsRender = false;
    updateCompass();
    renderer.render(scene, camera);
    renderStats.frames++;
}

// ---------------------------------------------------------------
// System status dashboard
//
// Every V6 entry is kept. Entries are grouped by evidence:
//   - "Runtime (this page)": measured by this page while it runs
//   - "Offline validation": one-off tests from test-reports/ (7 Dec 2026);
//     shown as "Tested", never as connected/active
//   - "Live connection": V7 contains no WebSocket/rosbridge client code,
//     so it is shown as "Not connected" and the counters stay empty
// ---------------------------------------------------------------
const statusPanel = document.createElement('aside');
statusPanel.id = 'system-status';
statusPanel.className = 'panel';
statusPanel.innerHTML = `
    <div class="panel-head">
        <h2>System Dashboard <span class="subtitle">V7</span></h2>
        <button class="collapse" data-target="system-status" title="Hide / show (D)" aria-label="Hide or show dashboard">&minus;</button>
    </div>
    <div class="panel-body">

    <section>
        <h3>Runtime (this page)</h3>
        <p><span class="label">Three.js</span>
           <span class="badge active">Rendering</span></p>
        <p><span class="label">3D models</span>
           <span id="model-status" class="badge pending">Loading</span></p>
    </section>

    <section>
        <h3>Offline validation <span class="note">7 Dec 2026</span></h3>
        <p><span class="label">ROS 2</span>
           <span class="badge tested">Tested</span></p>
        <p><span class="label">Rosbridge</span>
           <span class="badge tested">Tested</span></p>
        <p><span class="label">PX4</span>
           <span class="badge tested">Installed</span></p>
        <p><span class="label">PX4 version</span>
           <span class="value">v1.16.2</span></p>
        <p><span class="label">PX4 - ROS 2 communication</span>
           <span class="badge pending">Not validated</span></p>
        <p class="source">Source: test-reports/ (one-off tests, not live status)</p>
    </section>

    <section>
        <h3>Live connection</h3>
        <p><span class="label">WebSocket</span>
           <span id="ws-status" class="badge inactive">Not connected</span></p>
        <p><span class="label">Messages</span>
           <span id="message-count" class="value">--</span></p>
        <p><span class="label">Frequency</span>
           <span id="message-frequency" class="value">-- Hz</span></p>
        <p><span class="label">Last message</span>
           <span id="last-message" class="value">--</span></p>
        <p class="source">No live client is implemented in V7.</p>
    </section>

    <footer class="legend">
        <span><i class="dot active"></i>measured now</span>
        <span><i class="dot tested"></i>tested earlier</span>
        <span><i class="dot pending"></i>not validated</span>
        <span><i class="dot inactive"></i>not connected</span>
    </footer>
    </div>
`;
document.body.appendChild(statusPanel);

function updateModelStatus() {
    const el = document.getElementById('model-status');
    if (!el) {
        return;
    }
    const states = MODELS.map(function (m) { return loadState[m.name]; });
    const loaded = states.filter(function (s) { return s && s.status === 'loaded'; }).length;
    const failed = states.filter(function (s) { return s && s.status === 'failed'; }).length;

    if (failed > 0) {
        el.className = 'badge failed';
        el.textContent = failed + ' failed, ' + loaded + '/' + MODELS.length + ' loaded';
    } else if (loaded === MODELS.length) {
        el.className = 'badge active';
        el.textContent = loaded + '/' + MODELS.length + ' loaded';
    } else {
        el.className = 'badge pending';
        el.textContent = 'Loading ' + loaded + '/' + MODELS.length;
    }
}

// ---------------------------------------------------------------
// V7: layer panel
// Only layers backed by real loaded data are listed. A layer whose
// model failed to load is not added.
// ---------------------------------------------------------------
const layers = {};   // name -> { object, materials }
const layerPanel = document.createElement('aside');
layerPanel.id = 'layer-panel';
layerPanel.className = 'panel';
layerPanel.innerHTML = `
    <div class="panel-head">
        <h2>Map</h2>
        <button class="collapse" data-target="layer-panel" title="Hide / show (L)" aria-label="Hide or show map panel">&minus;</button>
    </div>
    <div class="panel-body">
        <details open>
            <summary>Layers</summary>
            <div id="layer-list"><p class="empty">No layer loaded yet</p></div>
        </details>
        <details open>
            <summary>Camera</summary>
            <div class="view-buttons">
                <button data-view="home" title="Key: 1">Overview</button>
                <button data-view="top" title="Key: 2">Top (north up)</button>
                <button data-view="oblique" title="Key: 3">Low oblique</button>
                <button data-view="north" title="Key: N">Face north</button>
            </div>
        </details>
    </div>
`;
document.body.appendChild(layerPanel);

function setLayerOpacity(layer, value) {
    layer.materials.forEach(function (m) {
        m.opacity = value;
        m.transparent = value < 1;
        m.depthWrite = value >= 1;
        m.needsUpdate = true;
    });
}

function registerLayer(name, object, note) {
    const materials = [];
    object.traverse(function (c) { if (c.isMesh || c.isLine) materials.push(c.material); });
    layers[name] = { object, materials };

    const list = document.getElementById('layer-list');
    const empty = list.querySelector('.empty');
    if (empty) empty.remove();

    const row = document.createElement('div');
    row.className = 'layer-row';
    row.dataset.layer = name;
    row.innerHTML = `
        <label><input type="checkbox" checked> ${name}</label>
        <input type="range" min="0" max="1" step="0.05" value="1" aria-label="${name} opacity">
        ${note ? `<p class="layer-note">${note}</p>` : ''}
    `;
    const [check, slider] = row.querySelectorAll('input');
    check.addEventListener('change', function () { object.visible = check.checked; });
    slider.addEventListener('input', function () { setLayerOpacity(layers[name], parseFloat(slider.value)); });
    list.appendChild(row);

    // keep a fixed order (MODELS order, then extra layers) regardless of load order
    const order = MODELS.map(function (m) { return m.name; });
    const rank = function (el) { const i = order.indexOf(el.dataset.layer); return i < 0 ? 99 : i; };
    Array.from(list.children).sort(function (a, b) { return rank(a) - rank(b); })
        .forEach(function (el) { list.appendChild(el); });
}

// Study area boundary: AOI_RD from config.py (EPSG:28992), drawn as a line
// at terrain level. It is a configuration rectangle, not a geographic feature.
function buildAoiOutline() {
    if (!layers.Terrain) return;
    const box = new THREE.Box3().setFromObject(layers.Terrain.object);
    const y = box.max.y + 2;
    const corners = [[AOI_RD[0], AOI_RD[1]], [AOI_RD[2], AOI_RD[1]], [AOI_RD[2], AOI_RD[3]], [AOI_RD[0], AOI_RD[3]]]
        .map(function ([x, yRd]) { const w = rdToWorldXZ(x, yRd); return new THREE.Vector3(w.x, y, w.z); });
    const line = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(corners),
        new THREE.LineBasicMaterial({ color: 0xdc2626 })
    );
    line.name = 'Study area (AOI)';
    scene.add(line);
    registerLayer('Study area (AOI)', line, 'config.py AOI_RD, EPSG:28992');
}

// ---------------------------------------------------------------
// V7: camera views with smooth transitions
// ---------------------------------------------------------------
const home = { position: new THREE.Vector3(), target: new THREE.Vector3(), radius: 3000 };
let tween = null;

function saveHomeView() {
    home.position.copy(camera.position);
    home.target.copy(controls.target);
    const box = new THREE.Box3().setFromObject(modelGroup);
    if (!box.isEmpty()) home.radius = box.getBoundingSphere(new THREE.Sphere()).radius;
}

function flyTo(position, target, duration = 1200) {
    tween = {
        start: null, duration,
        fromPos: camera.position.clone(), toPos: position.clone(),
        fromTarget: controls.target.clone(), toTarget: target.clone()
    };
}

function updateCameraTween(time) {
    if (!tween) return;
    if (tween.start === null) tween.start = time;
    const t = Math.min(1, (time - tween.start) / tween.duration);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // easeInOutCubic
    camera.position.lerpVectors(tween.fromPos, tween.toPos, e);
    controls.target.lerpVectors(tween.fromTarget, tween.toTarget, e);
    if (t >= 1) tween = null;
}

function setView(name) {
    const target = home.target.clone();
    const r = home.radius;
    if (name === 'home') {
        flyTo(home.position, home.target);
    } else if (name === 'top') {
        // straight down is blocked by maxPolarAngle = 0 limit, so offset slightly to the south
        flyTo(new THREE.Vector3(target.x, target.y + r * 2.2, target.z + 1), target);
    } else if (name === 'oblique') {
        flyTo(new THREE.Vector3(target.x + r * 0.95, target.y + r * 0.32, target.z + r * 0.95), target);
    } else if (name === 'north') {
        // camera south of the target looking north (north = -Z)
        const d = camera.position.distanceTo(controls.target);
        const h = Math.max(camera.position.y - controls.target.y, d * 0.4);
        const flat = Math.sqrt(Math.max(d * d - h * h, 1));
        flyTo(new THREE.Vector3(controls.target.x, controls.target.y + h, controls.target.z + flat), controls.target);
    }
}

layerPanel.querySelectorAll('button[data-view]').forEach(function (b) {
    b.addEventListener('click', function () { setView(b.dataset.view); });
});

window.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
    const map = { '1': 'home', '2': 'top', '3': 'oblique', 'n': 'north', 'N': 'north' };
    if (map[e.key]) setView(map[e.key]);
});

// ---------------------------------------------------------------
// V7: compass (north arrow). North = -Z in world coordinates.
// ---------------------------------------------------------------
const compass = document.createElement('button');
compass.id = 'compass';
compass.title = 'North arrow - click to face north';
compass.innerHTML = '<svg viewBox="0 0 40 40"><polygon points="20,4 26,22 20,19 14,22" fill="#dc2626"/>' +
    '<polygon points="20,36 26,22 20,25 14,22" fill="#cbd5e1"/></svg><span>N</span>';
compass.addEventListener('click', function () { setView('north'); });
document.body.appendChild(compass);
const compassSvg = compass.querySelector('svg');

function updateCompass() {
    const dir = new THREE.Vector3().subVectors(controls.target, camera.position);
    // heading of the view direction, 0 = looking north (-Z), positive = clockwise
    const heading = Math.atan2(dir.x, -dir.z);
    compassSvg.style.transform = `rotate(${-THREE.MathUtils.radToDeg(heading)}deg)`;
}

// ---------------------------------------------------------------
// V7: cursor coordinate readout (raycast on loaded models)
// ---------------------------------------------------------------
const readout = document.createElement('div');
readout.id = 'coord-readout';
readout.textContent = 'Move the cursor over the map';
document.body.appendChild(readout);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let lastPick = 0;
let pickQueued = false;

function pick() {
    pickQueued = false;
    const t0 = performance.now();
    const targets = Object.keys(layers)
        .filter(function (n) { return layers[n].object.visible && n !== 'Study area (AOI)'; })
        .map(function (n) { return layers[n].object; });
    raycaster.setFromCamera(pointer, camera);
    let hit = null;
    targets.forEach(function (obj) {
        obj.traverse(function (child) {
            if (!child.isMesh) return;
            if (!child.userData.pickGrid) child.userData.pickGrid = new PickGrid(child);
            const h = child.userData.pickGrid.intersect(raycaster.ray);
            if (h && (!hit || h.distance < hit.distance)) hit = h;
        });
    });
    perfMarks.lastPickMs = performance.now() - t0;
    if (!hit) {
        readout.textContent = 'Cursor outside the model';
        return;
    }
    let layerName = hit.object.name;
    hit.object.traverseAncestors(function (a) { if (layers[a.name]) layerName = a.name; });
    const rd = worldToRD(hit.point);
    const wgs = rdToWgs84(rd.x, rd.y);
    readout.innerHTML =
        `<b>${layerName}</b> &nbsp; RD ${rd.x.toFixed(1)}, ${rd.y.toFixed(1)} m` +
        ` &nbsp; WGS84 ${wgs.lat.toFixed(6)}, ${wgs.lon.toFixed(6)}` +
        ` &nbsp; z (model) ${rd.zLocal.toFixed(1)} m`;
}

renderer.domElement.addEventListener('pointermove', function (e) {
    if (e.buttons !== 0) return;   // do not raycast while rotating / panning
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    const now = performance.now();
    if (!pickQueued && now - lastPick > 120) {
        lastPick = now;
        pickQueued = true;
        requestAnimationFrame(pick);
    }
});

// ---------------------------------------------------------------
// V7: surface layers from OpenStreetMap (scripts/v7/build_landcover_v7.py)
// Each layer is a transparent PNG on one grid that covers the terrain.
// The layers are composited into one canvas texture draped on the
// terrain; pixels without an OSM feature stay transparent and show the
// base colour, which is labelled in the legend.
// ---------------------------------------------------------------
const LANDCOVER_DIR = '/models/landcover/';
const BASE_V6 = '#627d48';          // V6 terrain colour (no land cover shown)
const BASE_NO_DATA = '#bdb8a8';     // shown when the land use layer is on: "no OSM land use"
const landcover = { manifest: null, images: {}, state: {}, canvas: null, texture: null };

function addTerrainUVs(extent) {
    const [ex0, ey0, ex1, ey1] = extent;
    drapeMeshes.forEach(function (mesh) {
        const pos = mesh.geometry.attributes.position;
        const uv = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) {
            uv[2 * i] = (pos.getX(i) - ex0) / (ex1 - ex0);       // local x (east), before Z-up rotation
            uv[2 * i + 1] = (pos.getY(i) - ey0) / (ey1 - ey0);   // local y (north)
        }
        mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    });
}

let composeQueued = false;
function composeLandcover() {
    // V7 performance: compositing the 3896 x 2824 canvas is expensive, so
    // slider events are merged to at most one composite per frame
    if (composeQueued) return;
    composeQueued = true;
    requestAnimationFrame(function () {
        composeQueued = false;
        composeLandcoverNow();
        requestRender(false);
    });
}

function composeLandcoverNow() {
    const { manifest, images, state, canvas } = landcover;
    const ctx = canvas.getContext('2d');
    const landuseOn = state.landuse && state.landuse.visible;
    ctx.globalAlpha = 1;
    ctx.fillStyle = landuseOn ? BASE_NO_DATA : BASE_V6;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    manifest.layers.forEach(function (layer) {
        const st = state[layer.id];
        if (st.visible && st.opacity > 0) {
            ctx.globalAlpha = st.opacity;
            ctx.drawImage(images[layer.id], 0, 0);
        }
    });
    ctx.globalAlpha = 1;
    landcover.texture.needsUpdate = true;
    updateLegend();
}

function updateLegend() {
    const box = document.getElementById('legend-list');
    const { manifest, state } = landcover;
    const rows = [];
    const landuseOn = state.landuse && state.landuse.visible;
    rows.push(`<li><i style="background:${landuseOn ? BASE_NO_DATA : BASE_V6}"></i>` +
        (landuseOn ? 'No OSM land use mapped' : 'Terrain (no land cover shown)') + '</li>');
    manifest.layers.forEach(function (layer) {
        if (!state[layer.id].visible) return;
        layer.legend.forEach(function (item) {
            rows.push(`<li><i style="background:${item.color}"></i>${item.label}</li>`);
        });
    });
    box.innerHTML = rows.join('');
}

function loadImage(url) {
    return new Promise(function (resolve, reject) {
        const img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { reject(new Error('cannot load ' + url)); };
        img.src = url;
    });
}

async function loadLandcover() {
    if (drapeMeshes.length === 0) return;
    setLoadState('Surface layers', 'loading', 'reading manifest...');
    try {
        const response = await fetch(LANDCOVER_DIR + 'landcover_v7.json');
        const type = response.headers.get('content-type') || '';
        if (!response.ok || type.includes('text/html')) {
            throw new Error('landcover_v7.json not found in public/models/landcover');
        }
        const manifest = await response.json();
        const imgs = await Promise.all(manifest.layers.map(function (l) {
            return loadImage(LANDCOVER_DIR + l.file);
        }));
        manifest.layers.forEach(function (l, i) { landcover.images[l.id] = imgs[i]; });
        landcover.manifest = manifest;

        const canvas = document.createElement('canvas');
        [canvas.width, canvas.height] = manifest.size_px;
        landcover.canvas = canvas;
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        landcover.texture = texture;

        addTerrainUVs(manifest.extent_local);
        drapeMeshes.forEach(function (mesh) {
            mesh.material.map = texture;
            mesh.material.color.set(0xffffff);
            mesh.material.needsUpdate = true;
        });

        manifest.layers.forEach(function (layer) {
            landcover.state[layer.id] = { visible: true, opacity: 1 };
            const n = Object.values(layer.features).reduce(function (a, b) { return a + b; }, 0);
            registerTextureLayer(layer, n);
        });
        document.getElementById('legend').hidden = false;
        composeLandcover();
        perfMarks.landcoverLoaded = performance.now() - perfMarks.start;
        setLoadState('Surface layers', 'loaded',
            'loaded (' + manifest.layers.length + ' OSM layers, ' + manifest.pixel_m + ' m/px)');
    } catch (error) {
        setLoadState('Surface layers', 'failed', 'FAILED: ' + error.message);
        loadingPanel.classList.remove('hidden');
        loadingPanel.classList.add('has-error');
    }
}

function registerTextureLayer(layer, featureCount) {
    const list = document.getElementById('layer-list');
    const row = document.createElement('div');
    row.className = 'layer-row';
    row.dataset.layer = layer.name;
    row.innerHTML = `
        <label><input type="checkbox" checked> ${layer.name}</label>
        <input type="range" min="0" max="1" step="0.05" value="1" aria-label="${layer.name} opacity">
        <p class="layer-note">${featureCount.toLocaleString('en-US')} features, draped on terrain</p>
    `;
    const [check, slider] = row.querySelectorAll('input');
    check.addEventListener('change', function () {
        landcover.state[layer.id].visible = check.checked;
        composeLandcover();
    });
    slider.addEventListener('input', function () {
        landcover.state[layer.id].opacity = parseFloat(slider.value);
        composeLandcover();
    });
    // insert surface layers right after the terrain rows
    const after = Array.from(list.children).filter(function (el) {
        return el.dataset.layer && el.dataset.layer.startsWith('Terrain');
    }).concat(Array.from(list.querySelectorAll('.layer-row.texture'))).pop();
    row.classList.add('texture');
    if (after && after.nextSibling) list.insertBefore(row, after.nextSibling); else list.appendChild(row);
}

const legend = document.createElement('details');
legend.open = true;
legend.id = 'legend';
legend.hidden = true;
legend.innerHTML = '<summary>Legend</summary><ul id="legend-list"></ul>' +
    '<p class="source">Surface layers: &copy; OpenStreetMap contributors (ODbL). ' +
    'Taxiway and untagged road widths are symbol widths.</p>';
// legend lives inside the layer panel (scrolls with it) to avoid overlapping panels
layerPanel.querySelector('.panel-body').appendChild(legend);

// ---------------------------------------------------------------
// V7: building roof / wall colours (geometry unchanged).
// buildings.obj is LoD1.2: every face is horizontal (roof or base) or
// vertical (wall), so the face normal tells which one it is.
// ---------------------------------------------------------------
function colourRoofsAndWalls(geometry, colours) {
    const n = geometry.attributes.normal;
    const roof = new THREE.Color(colours.roof);
    const wall = new THREE.Color(colours.wall);
    const col = new Float32Array(n.count * 3);
    for (let i = 0; i < n.count; i++) {
        const c = Math.abs(n.getZ(i)) > 0.9 ? roof : wall;   // local z = up (before rotation)
        col[3 * i] = c.r; col[3 * i + 1] = c.g; col[3 * i + 2] = c.b;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

// ---------------------------------------------------------------
// V7: sun from the real solar position at the AOI centre
// ---------------------------------------------------------------
const SITE = rdToWgs84(ORIGIN_RD[0], ORIGIN_RD[1]);
const TIME_ZONE = 'Europe/Amsterdam';
const today = new Date();
const sunState = {
    date: new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(today),  // YYYY-MM-DD
    hour: 13,
    shadows: true
};

const sunSection = document.createElement('details');
sunSection.id = 'sun-panel';
sunSection.open = true;
sunSection.innerHTML = `
    <summary>Sun &amp; shadows</summary>
    <label class="field">Date <input type="date" id="sun-date"></label>
    <label class="field">Local time (NL) <span id="sun-time-label"></span>
        <input type="range" id="sun-hour" min="0" max="24" step="0.25"></label>
    <label><input type="checkbox" id="sun-shadows" checked> Shadows</label>
    <p class="layer-note" id="sun-info"></p>
`;
layerPanel.querySelector('.panel-body').insertBefore(sunSection, layerPanel.querySelector('#legend'));

const skyDay = new THREE.Color(0xdce9f5);
const skyDusk = new THREE.Color(0xf2c9a0);
const skyNight = new THREE.Color(0x1b2433);
const sunWarm = new THREE.Color(0xffb46b);
const sunNoon = new THREE.Color(0xfff4e5);

function smooth(e0, e1, x) {
    const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
}

function updateSun() {
    const [y, m, d] = sunState.date.split('-').map(Number);
    const utc = zonedToUtc(y, m, d, sunState.hour, TIME_ZONE);
    const { elevation, azimuth } = sunPosition(utc, SITE.lat, SITE.lon);
    const el = THREE.MathUtils.degToRad(elevation);
    const az = THREE.MathUtils.degToRad(azimuth);
    // east = +X, north = -Z, up = +Y
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    const target = home.target.clone();
    sunlight.target.position.copy(target);
    sunlight.position.copy(target).addScaledVector(dir, 6000);
    sunlight.target.updateMatrixWorld();

    const day = smooth(-4, 8, elevation);        // 0 night .. 1 day
    const low = 1 - smooth(5, 25, elevation);    // warm light near the horizon
    sunlight.intensity = 2.5 * smooth(-1, 6, elevation);
    sunlight.color.copy(sunNoon).lerp(sunWarm, low * 0.7);
    sunlight.castShadow = sunState.shadows && elevation > 0;
    hemisphereLight.intensity = 0.25 + 1.25 * day;
    const sky = skyNight.clone().lerp(skyDusk, smooth(-6, 2, elevation)).lerp(skyDay, smooth(2, 15, elevation));
    scene.background = sky;
    scene.fog.color.copy(sky);

    const hh = Math.floor(sunState.hour) % 24;
    const mm = Math.round((sunState.hour % 1) * 60);
    document.getElementById('sun-time-label').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    document.getElementById('sun-info').textContent =
        'Sun elevation ' + elevation.toFixed(1) + '°, azimuth ' + azimuth.toFixed(1) + '° ' +
        '(UTC ' + utc.toISOString().slice(11, 16) + ')' + (elevation <= 0 ? ' - sun below horizon' : '');
    requestRender(true);
}

const sunDate = document.getElementById('sun-date');
const sunHour = document.getElementById('sun-hour');
const sunShadows = document.getElementById('sun-shadows');
sunDate.value = sunState.date;
sunHour.value = sunState.hour;
sunDate.addEventListener('change', function () { if (sunDate.value) { sunState.date = sunDate.value; updateSun(); } });
sunHour.addEventListener('input', function () { sunState.hour = parseFloat(sunHour.value); updateSun(); });
sunShadows.addEventListener('change', function () { sunState.shadows = sunShadows.checked; updateSun(); });
updateSun();

// ---------------------------------------------------------------
// V7: collapsible panels (buttons and keys L / D)
// ---------------------------------------------------------------
function togglePanel(id) {
    const panel = document.getElementById(id);
    const collapsed = panel.classList.toggle('collapsed');
    const btn = panel.querySelector('.collapse');
    btn.innerHTML = collapsed ? '+' : '&minus;';
    btn.setAttribute('aria-expanded', String(!collapsed));
}
document.querySelectorAll('.panel .collapse').forEach(function (btn) {
    btn.addEventListener('click', function () { togglePanel(btn.dataset.target); });
});
window.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'range') return;
    if (e.key === 'l' || e.key === 'L') togglePanel('layer-panel');
    if (e.key === 'd' || e.key === 'D') togglePanel('system-status');
});

// ---------------------------------------------------------------
// V7: debug hook for measurements, only with ?debug=1
// ---------------------------------------------------------------
if (new URLSearchParams(window.location.search).get('debug') === '1') {
    window.__V7 = { THREE, renderer, scene, camera, controls, perfMarks, layers, renderStats, raycaster, PickGrid };
}

animate();
loadAllModels();
