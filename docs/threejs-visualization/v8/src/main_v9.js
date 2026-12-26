// ESC491 - Three.js 3D Environment, Version 9
//
// V9 = V8 (src/main_v8.js, not modified) plus:
//   - drone size slider: enlarges only how the mock drone is drawn, from the
//     point under its landing feet. Position, height above terrain, speed and
//     the zone check do not use this factor. ?drone=1 = true size.
//   - "Zone set" switch between the official zones and an example scenario with
//     ASSUMED zones (src/v9/scenarioZones.js): a 3 km outer zone that sets no
//     minimum threat level, and a 500 m inner zone and approach corridors where
//     the level is at least "high". The page opens in the example, marked as not
//     official, with the drone in the outer zone. ?zones=official opens the real
//     zones; ?zone= and ?inner= set the two radii in metres.
//   - the drone flies by itself: a tour over the map (default) or an approach
//     from the outer zone to the runway, with a time factor so that the movement
//     is visible from far away. Positions follow the real speed in real metres.
//   - building heights x7 by default instead of x16 (slider and ?bh= as in V8)
// The V8 modules in src/v8/ are shared and unchanged.
//
// ----- V8 header -----
//
// V8 = V7 (src/main_v7.js, not modified) plus:
//   - WORLD_SCALE: the whole map (terrain, buildings, land cover, AOI line)
//     is drawn 16x larger in scene units. Heights and footprints are scaled
//     by the same factor, so proportions stay real (no vertical exaggeration).
//     Camera limits that are fixed in scene units (closest zoom 30 units)
//     therefore allow a 16x closer look (about 1.9 m in real metres).
//     Open index_v8.html?scale=1 to compare with the V7 scale.
//   - building heights x16 (vertical exaggeration of the buildings only,
//     each stretched up from its own base; slider 1-32, ?bh=1 = real heights)
//   - drone zones (src/v8/zones.js): official Dutch UAS geographical zones
//     (IenW file public/models/zones/dronezones.json) drawn as volumes with
//     their altitude bands, plus an in-zone indicator on the mock drone.
//     Without that file, assumed zones are shown and clearly labelled.
//   - a mock DJI Mavic 3 Pro at true size (src/v8/mockDrone.js), scaled with
//     the same factor so it stays true to scale next to the buildings.
//
// ----- V7 header -----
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
import { buildMockMavic, buildLocator, setLocatorLabel, measureAirframe, MAVIC_3_PRO } from './v8/mockDrone.js';
import { DroneZones, ZONE_COLORS, OPEN_CATEGORY_CEILING_M } from './v8/zones.js';
import { ScenarioZones, SCENARIO_DEFAULTS } from './v9/scenarioZones.js';
import './style_v8.css';
import './style_v9.css';

// ---------------------------------------------------------------
// Model list (same files and colours as V6)
// ---------------------------------------------------------------
// Terrain V7 (default): error-bounded mesh from the AHN 0.5 m DTM of the
// extended window (dtm_05m_extended.tif, scripts/v7/build_terrain_v7.py,
// max vertical error 0.25 m at 1 m cells). It covers all 3DBAG buildings.
// Open index_v7.html?terrain=v6 to load the V6 terrain instead.
const URL_PARAMS = new URLSearchParams(window.location.search);
const TERRAIN_V6 = URL_PARAMS.get('terrain') === 'v6';

// V8: scene units per real metre. Everything placed in the scene is
// multiplied by this factor; readouts divide by it and show real metres.
const WORLD_SCALE = Math.max(0.1, parseFloat(URL_PARAMS.get('scale')) || 16);
const SC = WORLD_SCALE;

// V8: building height exaggeration. Each building is stretched upwards from
// its own base, so bases stay on the terrain and footprints are unchanged.
// V9: default 7x (V8: 16x); ?bh=1 shows real heights. Adjustable in the panel.
const BUILDING_HEIGHT_DEFAULT = Math.min(32, Math.max(1, parseFloat(URL_PARAMS.get('bh')) || 7));

// V9: how many times larger than real the mock drone is drawn (display only).
// The slider moves through these stops; ?drone= picks the nearest one.
const DRONE_SIZES = [1, 2, 5, 10, 20, 50, 100, 200, 300];
const DRONE_SIZE_DEFAULT = (function () {
    const wanted = parseFloat(URL_PARAMS.get('drone')) || 50;
    return DRONE_SIZES.reduce(function (a, b) { return Math.abs(b - wanted) < Math.abs(a - wanted) ? b : a; });
})();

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
    20000 * SC
);
camera.position.set(4000 * SC, 4500 * SC, 4000 * SC);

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
controls.maxDistance = 15000 * SC;
// V7: keep the camera above the horizon so it cannot look up from below the terrain
// V8: kept in scene units on purpose: at WORLD_SCALE 16 this is 30 / 16 = 1.9 real metres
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
sunlight.shadow.normalBias = 0.6 * SC;
sunlight.shadow.radius = 2;
// orthographic shadow box large enough for the whole terrain (about 4.9 x 3.5 km)
Object.assign(sunlight.shadow.camera, { left: -3100 * SC, right: 3100 * SC, top: 3100 * SC, bottom: -3100 * SC, near: 10 * SC, far: 14000 * SC });
scene.add(sunlight);
scene.add(sunlight.target);
scene.fog = new THREE.FogExp2(0xdce9f5, 0.00004 / SC);

const modelGroup = new THREE.Group();
modelGroup.scale.setScalar(SC);   // V8: whole map, uniform (x, y and z)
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

    camera.far = Math.max(20000 * SC, distance * 4);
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
                            prepareBuildingHeights(child);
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
                if (model.roofWall) setBuildingHeightScale(buildingHeight.factor);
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
    placeDroneAtStart();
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

let lastFrameTime = null;
function animate(time) {
    requestAnimationFrame(animate);
    const dt = lastFrameTime === null || time === undefined ? 0 : Math.min(0.5, (time - lastFrameTime) / 1000);
    lastFrameTime = time === undefined ? lastFrameTime : time;
    if (tween) {
        updateCameraTween(time);
        needsRender = true;
    }
    if (updateDrone(dt)) needsRender = true;
    controls.update();   // emits 'change' while damping is active
    if (!needsRender) return;
    needsRender = false;
    updateNearPlane();
    updateCompass();
    renderer.render(scene, camera);
    renderStats.frames++;
}

// V8: the near plane follows the camera distance. With the map 16x larger a
// fixed near plane of 1 unit would waste depth precision in the overview
// (buildings flicker against the terrain), while a large fixed one would cut
// off the drone when the camera is close to it.
function updateNearPlane() {
    const d = camera.position.distanceTo(controls.target);
    const near = THREE.MathUtils.clamp(d * 0.004, 0.05, 50 * SC);
    if (Math.abs(near - camera.near) / camera.near > 0.05) {
        camera.near = near;
        camera.updateProjectionMatrix();
    }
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
        <h2>System Dashboard <span class="subtitle">V9</span></h2>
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
        <p class="source">No live client is implemented in V9.</p>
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
    const y = box.max.y + 2 * SC;
    const corners = [[AOI_RD[0], AOI_RD[1]], [AOI_RD[2], AOI_RD[1]], [AOI_RD[2], AOI_RD[3]], [AOI_RD[0], AOI_RD[3]]]
        .map(function ([x, yRd]) { const w = rdToWorldXZ(x, yRd); return new THREE.Vector3(w.x * SC, y, w.z * SC); });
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
        .filter(function (n) { return layers[n].object.visible && n !== 'Study area (AOI)' && n !== 'Mock drone'; })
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
    const rd = worldToRD(hit.point.clone().divideScalar(SC));   // V8: scene units -> real metres
    const wgs = rdToWgs84(rd.x, rd.y);
    readout.innerHTML =
        `<b>${layerName}</b> &nbsp; RD ${rd.x.toFixed(1)}, ${rd.y.toFixed(1)} m` +
        ` &nbsp; WGS84 ${wgs.lat.toFixed(6)}, ${wgs.lon.toFixed(6)}` +
        ` &nbsp; z (model) ${rd.zLocal.toFixed(1)} m` +
        (layerName === 'Buildings' && buildingHeight.factor !== 1
            ? ` (building height &times;${buildingHeight.factor})` : '');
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
    if (zoneState.zones && zoneState.zones.visible && zoneState.canvas) {
        ctx.drawImage(zoneState.canvas, 0, 0);
    }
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
        loadZones();
    } catch (error) {
        setLoadState('Surface layers', 'failed', 'FAILED: ' + error.message);
        loadZones();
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
    sunlight.position.copy(target).addScaledVector(dir, 6000 * SC);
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
// V8: building height exaggeration
// buildings.obj is one mesh of LoD1.2 prisms. Vertices are grouped into
// buildings by connectivity (triangles that share a vertex position); the
// lowest z of each building is its base. New z = base + (z - base) * factor.
// ---------------------------------------------------------------
const buildingHeight = { factor: BUILDING_HEIGHT_DEFAULT, meshes: [] };
console.log('V9 building height factor x' + BUILDING_HEIGHT_DEFAULT);

// visible in the top bar so it is clear which build and factors are running
function updateVersionTag() {
    document.querySelector('#topbar .version').textContent =
        'V9.3 \u00b7 buildings \u00d7' + buildingHeight.factor + ' \u00b7 drone \u00d7' + drone.state.visualScale;
}

function prepareBuildingHeights(mesh) {
    const geom = mesh.geometry;
    const pos = geom.attributes.position;
    const n = pos.count;
    const index = geom.index ? geom.index.array : null;
    // one id per distinct vertex position (OBJLoader output is not indexed)
    const keyToId = new Map();
    const vid = new Int32Array(n);
    for (let i = 0; i < n; i++) {
        const key = Math.round(pos.getX(i) * 1000) + ',' + Math.round(pos.getY(i) * 1000) + ',' + Math.round(pos.getZ(i) * 1000);
        let id = keyToId.get(key);
        if (id === undefined) { id = keyToId.size; keyToId.set(key, id); }
        vid[i] = id;
    }
    // union-find over the triangles
    const parent = new Int32Array(keyToId.size).map(function (_, i) { return i; });
    const find = function (a) { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
    const triCount = index ? index.length / 3 : n / 3;
    for (let t = 0; t < triCount; t++) {
        const a = find(vid[index ? index[3 * t] : 3 * t]);
        const b = find(vid[index ? index[3 * t + 1] : 3 * t + 1]);
        const c = find(vid[index ? index[3 * t + 2] : 3 * t + 2]);
        parent[b] = a; parent[find(c)] = a;
    }
    const baseByRoot = new Map();
    for (let i = 0; i < n; i++) {
        const root = find(vid[i]);
        const z = pos.getZ(i);
        const b = baseByRoot.get(root);
        if (b === undefined || z < b) baseByRoot.set(root, z);
    }
    const base = new Float32Array(n);
    const origZ = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        base[i] = baseByRoot.get(find(vid[i]));
        origZ[i] = pos.getZ(i);
    }
    mesh.userData.heightBase = base;
    mesh.userData.origZ = origZ;
    mesh.userData.buildingCount = baseByRoot.size;
    buildingHeight.meshes.push(mesh);
}

function setBuildingHeightScale(factor) {
    buildingHeight.factor = factor;
    buildingHeight.meshes.forEach(function (mesh) {
        const pos = mesh.geometry.attributes.position;
        const base = mesh.userData.heightBase;
        const origZ = mesh.userData.origZ;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, base[i] + (origZ[i] - base[i]) * factor);
        pos.needsUpdate = true;
        mesh.geometry.computeBoundingBox();
        mesh.geometry.computeBoundingSphere();
        delete mesh.userData.pickGrid;     // rebuilt on the next cursor pick
    });
    const label = document.getElementById('bh-label');
    if (label) label.textContent = '\u00d7' + factor;
    updateVersionTag();
    requestRender(true);
}

const scaleSection = document.createElement('details');
scaleSection.id = 'scale-panel';
scaleSection.open = true;
scaleSection.innerHTML = `
    <summary>Building height</summary>
    <label class="field">Height factor <span id="bh-label">&times;${buildingHeight.factor}</span>
        <input type="range" id="bh-factor" min="1" max="32" step="1" value="${buildingHeight.factor}"></label>
    <p class="layer-note">Buildings are stretched upwards from their base; footprints
        and terrain keep their real size. &times;1 = real 3DBAG heights. Above &times;1 the drone can
        look lower than a roof that it really clears.</p>
`;

// ---------------------------------------------------------------
// V8: drone zones (restricted / permitted). Rules and assumptions are
// documented in src/v8/zones.js; geometry from scripts/v8/build_zones_v8.py.
// ---------------------------------------------------------------
function urlMetres(name, fallback, min, max) {
    const v = parseFloat(URL_PARAMS.get(name));
    return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
}

const zoneState = {
    zones: null,                 // the set that is shown and used for the zone check
    sets: { official: null, assumed: null },
    officialPct: null,           // share of the map inside an official ground-level zone
    canvas: null,
    // V9: radii of the example scenario (m)
    outerM: urlMetres('zone', SCENARIO_DEFAULTS.outerM, 1000, 3000),
    innerM: urlMetres('inner', SCENARIO_DEFAULTS.innerM, 100, 1000)
};

function terrainExtentLocal() {
    if (landcover.manifest) return landcover.manifest.extent_local.slice();
    const box = new THREE.Box3().setFromObject(layers.Terrain.object);
    return [box.min.x / SC, -box.max.z / SC, box.max.x / SC, -box.min.z / SC];
}

function redrawZoneGround() {
    const z = zoneState.zones;
    if (!z || !landcover.canvas) return;
    if (!zoneState.canvas) {
        zoneState.canvas = document.createElement('canvas');
        zoneState.canvas.width = landcover.canvas.width;
        zoneState.canvas.height = landcover.canvas.height;
    }
    const c = zoneState.canvas;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    z.drawGround(ctx, c.width, c.height);
    composeLandcover();
}

async function fetchJson(url) {
    const response = await fetch(url);
    const type = response.headers.get('content-type') || '';
    if (!response.ok || type.includes('text/html')) return null;   // Vite answers a missing file with index.html
    return response.json();
}

// Official IenW UAS zones (public/models/zones/dronezones.json, the raw file
// from government.nl) are used when present; otherwise the assumed zones.
async function loadZones() {
    if (!layers.Terrain) return;
    setLoadState('Drone zones', 'loading', 'reading zone files...');
    try {
        const [official, osmZones] = await Promise.all([
            fetchJson('/models/zones/dronezones.json').catch(function (e) { throw new Error('dronezones.json: ' + e.message); }),
            fetchJson('/models/zones/zones_v8.json').catch(function () { return null; })
        ]);
        const runway = osmZones ? osmZones.runway : null;
        if (!official && !osmZones) {
            throw new Error('neither dronezones.json nor zones_v8.json found in public/models/zones');
        }
        const extent = terrainExtentLocal();
        if (official) {
            zoneState.sets.official = new DroneZones('official', official, extent, SC, runway);
            zoneState.officialPct = restrictedPercent(zoneState.sets.official);
        }
        if (osmZones) {
            zoneState.sets.assumed = new ScenarioZones(osmZones, extent, SC,
                { outerM: zoneState.outerM, innerM: zoneState.innerM });
        }
        const wantOfficial = URL_PARAMS.get('zones') === 'official';
        showZoneSet(official && (wantOfficial || !osmZones) ? 'official' : 'assumed');
        if (zoneState.zones.mode === 'assumed') moveDroneToOuterZone();
        setLoadState('Drone zones', 'loaded', [
            official ? 'official IenW file (' + zoneState.sets.official.version + ')' : 'official dronezones.json not found',
            osmZones ? 'example scenario (assumed)' : 'no example scenario'
        ].join(', '));
    } catch (error) {
        setLoadState('Drone zones', 'failed', 'FAILED: ' + error.message);
        loadingPanel.classList.remove('hidden');
        loadingPanel.classList.add('has-error');
    }
}

// V9: switch between the official zones and the example scenario
function showZoneSet(mode) {
    const next = zoneState.sets[mode];
    if (!next) return;
    if (zoneState.zones) scene.remove(zoneState.zones.group);
    next.visible = document.getElementById('zone-show').checked;
    next.setOpacity(parseFloat(document.getElementById('zone-opacity').value));
    zoneState.zones = next;
    scene.add(next.group);
    redrawZoneGround();
    updateZonePanel();
    placeDrone();
    requestRender(false);
}

// share of the map area covered by a ground-level zone (100 m grid)
function restrictedPercent(z) {
    const [x0, y0, x1, y1] = z.extent;
    let n = 0, red = 0;
    for (let x = x0 + 50; x < x1; x += 100) {
        for (let y = y0 + 50; y < y1; y += 100) {
            n++;
            if (z.zonesAt(x, y, 1).length) red++;
        }
    }
    return Math.round(100 * red / n);
}

// always on screen while assumed zones are shown, so that green is not read as permission
const zoneBanner = document.createElement('div');
zoneBanner.id = 'zone-banner';
zoneBanner.hidden = true;
document.body.appendChild(zoneBanner);

function updateZoneBanner() {
    const z = zoneState.zones;
    zoneBanner.hidden = !z || z.mode !== 'assumed' || !z.visible;
    zoneBanner.innerHTML = '<b>EXAMPLE SCENARIO</b> Two-zone method with assumed distances, not official zones.' +
        (zoneState.officialPct === null ? ''
            : ` In the official data ${zoneState.officialPct} % of this map is in a drone zone.`);
}

const zoneSection = document.createElement('details');
zoneSection.id = 'zone-panel';
zoneSection.open = true;
zoneSection.innerHTML = `
    <summary>Drone zones</summary>
    <p class="layer-note" id="zone-source">Loading...</p>
    <label class="field">Zone set
        <select id="zone-set">
            <option value="assumed">Example: two zones (assumed)</option>
            <option value="official">Official zones (IenW)</option>
        </select></label>
    <label><input type="checkbox" id="zone-show" checked> Show zones</label>
    <div id="zone-radii" hidden>
        <label class="field">Outer zone (assumed) <span id="zone-outer-label"></span>
            <input type="range" id="zone-outer" min="1000" max="3000" step="250"></label>
        <label class="field">Inner zone (assumed) <span id="zone-inner-label"></span>
            <input type="range" id="zone-inner" min="100" max="1000" step="50"></label>
    </div>
    <label class="field">Opacity
        <input type="range" id="zone-opacity" min="0.2" max="1" step="0.05" value="1"></label>
    <ul class="zone-legend" id="zone-legend"></ul>
    <p class="layer-note" id="zone-summary"></p>
    <details class="zone-list"><summary>Zones on this map</summary><ul id="zone-list"></ul></details>
`;

function updateZonePanel() {
    const z = zoneState.zones;
    document.getElementById('zone-outer-label').textContent = (zoneState.outerM / 1000).toFixed(2) + ' km';
    document.getElementById('zone-inner-label').textContent = zoneState.innerM + ' m';
    updateZoneBanner();
    if (!z) return;
    const setSelect = document.getElementById('zone-set');
    setSelect.value = z.mode;
    Array.from(setSelect.options).forEach(function (o) { o.disabled = !zoneState.sets[o.value]; });
    document.getElementById('zone-radii').hidden = z.mode !== 'assumed';
    document.getElementById('zone-source').innerHTML = z.mode === 'official'
        ? `<b class="zone-green">Official</b> Dutch UAS geographical zones (IenW, ED-269 file
           <code>dronezones.json</code>, ${z.version}, ${z.fileZoneCount} zones nationwide).
           Source: government.nl &rarr; "Where can I fly a drone?". See the project note
           Netherlands-Official-Drone-Zones-Eindhoven.pdf.` +
          (z.droppedVertices.length ? ` Dropped [0,0] vertices in zone ${z.droppedVertices.join(', ')} (error in the file).` : '')
        : `<b class="zone-red">Example scenario, not official.</b> Two-zone method for runway 03/21; all
           distances are project assumptions. The map shows only the minimum threat level that a zone sets,
           not the threat score.` +
          (zoneState.sets.official ? '' : ` The official file <code>public/models/zones/dronezones.json</code> was not found.`);

    const used = {};
    z.zones.forEach(function (zone) { used[zone.restriction] = zone.color; });
    const labels = {
        PROHIBITED: 'Prohibited', REQ_AUTHORISATION: 'Requires authorisation',
        CONDITIONAL: 'Conditional (see message; mostly: open category not allowed)', OUTER: 'Outer zone: restricted, no minimum level', INNER: 'Inner zone: at least "high"',
        CORRIDOR: 'Approach corridor: at least "high"', MILITARY: 'Military site (OSM): restricted, no minimum level'
    };
    document.getElementById('zone-legend').innerHTML =
        Object.keys(used).map(function (k) { return `<li><i style="background:${used[k]}"></i>${labels[k] || k}</li>`; }).join('') +
        `<li><i style="background:${ZONE_COLORS.permitted}"></i>${z.mode === 'assumed' ? 'Outside all example zones' : 'No zone: EU rules only'}, ground to ${OPEN_CATEGORY_CEILING_M} m</li>` +
        `<li><i class="line" style="border-color:${ZONE_COLORS.permitted}"></i>${OPEN_CATEGORY_CEILING_M} m ceiling (EU open category)</li>`;

    document.getElementById('zone-list').innerHTML = z.zones.map(function (zone) {
        return `<li><i style="background:${zone.color}"></i><span><b>${zone.id}</b> ${zone.name}<br>` +
            `${zone.restriction}, ${Math.round(zone.lower)}&ndash;${Math.round(zone.upper)} m ${zone.ref || 'AGL'}` +
            (zone.message ? `<br><em>${zone.message}</em>` : '') + '</span></li>';
    }).join('') || '<li>No zone intersects the map.</li>';

    const pct = restrictedPercent(z);
    document.getElementById('zone-summary').textContent =
        z.mode === 'assumed'
        ? `${z.highPercent()} % of the map is in the inner zone or a corridor (at least "high"). ` +
          `${100 - pct} % is outside all zones.`
        : `${pct} % of the map lies in at least one zone at 1 m above ground, ${100 - pct} % in none.`;
}

// ---------------------------------------------------------------
// V8: mock drone (DJI Mavic 3 Pro)
// The drone is built in real metres and scaled by WORLD_SCALE, the same
// factor as the map. V9 multiplies that by state.visualScale (display only);
// at 1 its size next to the map is real.
// State is kept in real metres; only the scene objects use scene units.
// ---------------------------------------------------------------
const drone = (function () {
    const built = buildMockMavic();
    built.group.scale.setScalar(SC * DRONE_SIZE_DEFAULT);
    built.group.visible = false;               // shown once the terrain is loaded
    scene.add(built.group);

    const locator = buildLocator('Mavic 3 Pro (mock)');
    locator.visible = false;
    scene.add(locator);

    const stem = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)]),
        new THREE.LineDashedMaterial({ color: 0x0f172a, dashSize: 0.05, gapSize: 0.04, transparent: true, opacity: 0.7 })
    );
    stem.computeLineDistances();
    stem.visible = false;
    scene.add(stem);

    return {
        built, locator, stem,
        size: measureAirframe(built),    // real metres, without propellers
        state: {
            x: 0, z: 0,                  // real metres east / south of the AOI origin (scene x/z divided by SC)
            agl: 100,                    // height of the feet above the terrain (m)
            groundY: 0,                  // terrain height under the drone (model z, m)
            visualScale: DRONE_SIZE_DEFAULT, // V9: drawn size / real size, display only
            heading: 0,                  // rad, 0 = north
            mode: 'tour',                // hover | tour | approach | circle
            timeFactor: 10,              // V9: simulated seconds per real second while moving
            tourIndex: 0,                // next tour waypoint
            arrived: false,              // approach finished
            speed: 10,                   // m/s, all moving modes
            radius: 150,                 // m, circle mode
            angle: 0,
            centre: { x: 0, z: 0 },
            showLocator: true,
            follow: false,
            movedByUser: false,
            ready: false
        }
    };
})();

// terrain height (real metres, model z) under a point given in real metres
const downRay = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
function terrainHeightAt(x, z) {
    return layers.Terrain ? layerHeightAt(layers.Terrain, x, z) : null;
}

// highest surface of a layer at a point, or null when the layer has none there
function layerHeightAt(layer, x, z) {
    downRay.origin.set(x * SC, 1e5 * SC, z * SC);
    let best = null;
    layer.object.traverse(function (child) {
        if (!child.isMesh) return;
        if (!child.userData.pickGrid) child.userData.pickGrid = new PickGrid(child);
        const h = child.userData.pickGrid.intersect(downRay);
        if (h && (best === null || h.point.y > best)) best = h.point.y;
    });
    return best === null ? null : best / SC;
}

function placeDrone() {
    const st = drone.state;
    const ground = terrainHeightAt(st.x, st.z);
    if (ground !== null) st.groundY = ground;
    const y = st.groundY + st.agl;
    const g = drone.built.group;
    g.position.set(st.x * SC, y * SC, st.z * SC);
    g.rotation.y = -st.heading;
    drone.built.body.rotation.x = isDroneMoving() ? -0.25 * st.speed / MAVIC_3_PRO.maxSpeed : 0;

    drone.locator.position.set(st.x * SC, (y + (MAVIC_3_PRO.heightM + 0.15) * st.visualScale) * SC, st.z * SC);
    drone.stem.position.set(st.x * SC, st.groundY * SC, st.z * SC);
    drone.stem.scale.set(1, Math.max(st.agl, 0.001) * SC, 1);
    // dash lengths are in geometry units (the line is 1 unit long before scaling)
    drone.stem.material.dashSize = 2 / Math.max(st.agl, 0.001);
    drone.stem.material.gapSize = 1.5 / Math.max(st.agl, 0.001);
    const show = g.visible && st.showLocator;
    drone.locator.visible = show;
    // V8 zones: in-zone indicator on the drone label
    st.zone = zoneState.zones && zoneState.zones.visible ? zoneState.zones.status(st.x, -st.z, st.agl) : null;
    if (st.zone && st.zone.level) {
        const bg = { inner: 'rgba(185,28,28,0.92)', corridor: 'rgba(185,28,28,0.92)', none: 'rgba(21,128,61,0.92)' };
        setLocatorLabel(drone.locator, st.zone.title + (st.zone.min ? ' · at least HIGH' : ' · no minimum'),
            bg[st.zone.level] || 'rgba(180,83,9,0.94)');
    } else if (st.zone && st.zone.restricted === true) {
        setLocatorLabel(drone.locator, 'Mavic 3 Pro · RESTRICTED', 'rgba(185,28,28,0.92)');
    } else if (st.zone && st.zone.restricted === false) {
        setLocatorLabel(drone.locator, 'Mavic 3 Pro · PERMITTED', 'rgba(21,128,61,0.92)');
    } else {
        setLocatorLabel(drone.locator, 'Mavic 3 Pro (mock)', 'rgba(15,23,42,0.82)');
    }
    drone.stem.visible = show && st.agl > 0.5;
    updateDroneInfo();
}

// V9: the group's origin is the point under the feet, so scaling it leaves
// the drone's position and height above terrain unchanged.
function setDroneVisualScale(factor) {
    drone.state.visualScale = factor;
    drone.built.group.scale.setScalar(SC * factor);
    updateDroneSizeText();
    updateVersionTag();
    placeDrone();
    requestRender(false);
}

function updateDroneSizeText() {
    const k = drone.state.visualScale;
    document.getElementById('drone-size-label').textContent = '\u00d7' + k;
    document.getElementById('drone-size-note').textContent = k === 1
        ? `${MAVIC_3_PRO.name}, drawn at true size.`
        : `${MAVIC_3_PRO.name}, drawn ${k}\u00d7 larger than real. Only its look is enlarged; ` +
          'position, height and zone check stay real.';
}

function placeDroneAtStart() {
    if (!layers.Terrain) return;
    drone.state.x = home.target.x / SC;
    drone.state.z = home.target.z / SC;
    drone.state.centre = { x: drone.state.x, z: drone.state.z + drone.state.radius };
    drone.state.angle = Math.PI / 2 * 3;
    drone.state.ready = true;
    drone.built.group.visible = document.getElementById('drone-show').checked;
    placeDrone();
    requestRender(false);
}

// V9: start in the outer zone of the example scenario, so that approaching the
// runway visibly changes the label. Takes the candidate closest to the map
// centre that is 300 m away from the inner zone and corridors, whose 150 m
// circle also stays out of them, and that has no building within 60 m (as drawn,
// a building can be taller than the drone's height). Skipped once the user moved it.
function moveDroneToOuterZone() {
    const st = drone.state;
    if (!st.ready || st.movedByUser) return;
    const z = zoneState.zones;
    const ring = function (x, y, r, n) {
        return Array.from({ length: n }, function (_, i) {
            const t = 2 * Math.PI * i / n;
            return [x + r * Math.cos(t), y + r * Math.sin(t)];
        });
    };
    const outer = function (p) { return z.status(p[0], p[1], st.agl).level === 'outer'; };
    const free = function (p) { return !layers.Buildings || layerHeightAt(layers.Buildings, p[0], -p[1]) === null; };
    const cx = home.target.x / SC, cy = -home.target.z / SC;
    const [x0, y0, x1, y1] = z.extent;
    const candidates = [];
    for (let x = x0 + 50; x < x1; x += 50) for (let y = y0 + 50; y < y1; y += 50) candidates.push([x, y]);
    candidates.sort(function (a, b) { return Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy); });
    const spot = candidates.find(function ([x, y]) {
        return z.distanceToHigh(x, y).nearest >= 300 &&
            [[x, y]].concat(ring(x, y - st.radius, st.radius + 50, 36)).every(outer) &&
            [[x, y]].concat(ring(x, y, 20, 8), ring(x, y, 40, 12), ring(x, y, 60, 16)).every(free);
    });
    if (!spot) return;
    st.x = spot[0];
    st.z = -spot[1];
    st.centre = { x: st.x, z: st.z + st.radius };
    st.angle = Math.PI * 1.5;
    placeDrone();
    requestRender(false);
}

// V9: flight modes. Tour waypoints are fractions of the map (0,0 = south-west);
// the loop crosses the runway, both corridors and the outer zone.
const TOUR = [[0.80, 0.25], [0.82, 0.80], [0.48, 0.85], [0.35, 0.40], [0.12, 0.12], [0.12, 0.60], [0.30, 0.55], [0.50, 0.25]];
const TURN_RADIUS_M = 60;
const WAYPOINT_REACHED_M = 130;
const TIME_FACTORS = [1, 2, 5, 10, 20];

function isDroneMoving() {
    const st = drone.state;
    return st.ready && st.mode !== 'hover' && !(st.mode === 'approach' && st.arrived);
}

function runwayMiddle() {
    const r = zoneState.zones && zoneState.zones.runway;
    return r ? { x: (r.thr03[0] + r.thr21[0]) / 2, z: -(r.thr03[1] + r.thr21[1]) / 2 } : null;
}

// Approach start: straight out from the middle of the runway to the north-west
// (few buildings there), as far as the map allows.
function approachStart() {
    const mid = runwayMiddle();
    if (!mid) return null;
    const { thr03, thr21 } = zoneState.zones.runway;
    const len = Math.hypot(thr21[0] - thr03[0], thr21[1] - thr03[1]);
    const nx = -(thr21[1] - thr03[1]) / len, ny = (thr21[0] - thr03[0]) / len;
    const [x0, y0, x1, y1] = zoneState.zones.extent;
    let far = 0;
    for (let k = 0; k <= 3000; k += 50) {
        const x = mid.x + nx * k, y = -mid.z + ny * k;
        if (x < x0 + 100 || x > x1 - 100 || y < y0 + 100 || y > y1 - 100) break;
        far = k;
    }
    return { x: mid.x + nx * far, z: mid.z - ny * far };
}

// (re)starts the chosen flight mode
function startFlight() {
    const st = drone.state;
    st.arrived = false;
    if (st.mode === 'circle') {
        // start the circle at the current position, centre 150 m to the south
        st.centre = { x: st.x, z: st.z + st.radius };
        st.angle = Math.PI * 1.5;
    } else if (st.mode === 'tour') {
        st.tourIndex = 0;
    } else if (st.mode === 'approach') {
        const start = approachStart();
        const mid = runwayMiddle();
        if (start) {
            moveDroneTo(start.x, start.z);
            st.heading = Math.atan2(mid.x - start.x, start.z - mid.z);
        }
    }
    setPropsSpinning(isDroneMoving());
    placeDrone();
    requestRender(false);
}

// puts the drone at a point; a following camera goes along
function moveDroneTo(x, z) {
    const before = drone.built.group.position.clone();
    drone.state.x = x;
    drone.state.z = z;
    placeDrone();
    followDrone(before);
}

function followDrone(before) {
    if (!drone.state.follow) return;
    const delta = drone.built.group.position.clone().sub(before);
    camera.position.add(delta);
    controls.target.add(delta);
    if (tween) [tween.fromPos, tween.toPos, tween.fromTarget, tween.toTarget].forEach(function (v) { v.add(delta); });
}

// one simulated step towards a point, with a limited turn rate; returns the distance left
function steerTowards(target, dt) {
    const st = drone.state;
    const wanted = Math.atan2(target.x - st.x, st.z - target.z);          // 0 = north, clockwise
    const diff = Math.atan2(Math.sin(wanted - st.heading), Math.cos(wanted - st.heading));
    const maxTurn = st.speed / TURN_RADIUS_M * dt;
    st.heading += Math.max(-maxTurn, Math.min(maxTurn, diff));
    st.x += Math.sin(st.heading) * st.speed * dt;
    st.z -= Math.cos(st.heading) * st.speed * dt;
    return Math.hypot(target.x - st.x, target.z - st.z);
}

function stepDrone(dt) {
    const st = drone.state;
    if (st.mode === 'circle') {
        st.angle += st.speed / st.radius * dt;
        st.x = st.centre.x + st.radius * Math.cos(st.angle);
        st.z = st.centre.z + st.radius * Math.sin(st.angle);
        // tangent of the counter-clockwise (seen from above: clockwise in x/z) circle
        st.heading = Math.atan2(-Math.sin(st.angle), -Math.cos(st.angle));
    } else if (st.mode === 'tour') {
        const [x0, y0, x1, y1] = zoneState.zones.extent;
        const [fx, fy] = TOUR[st.tourIndex];
        const left = steerTowards({ x: x0 + fx * (x1 - x0), z: -(y0 + fy * (y1 - y0)) }, dt);
        if (left < WAYPOINT_REACHED_M) st.tourIndex = (st.tourIndex + 1) % TOUR.length;
    } else if (st.mode === 'approach') {
        const mid = runwayMiddle();
        if (steerTowards(mid, dt) < st.speed * dt + 5) {
            st.x = mid.x;
            st.z = mid.z;
            st.arrived = true;
        }
    }
}

// returns true while the drone moves (keeps the render loop running)
function updateDrone(dt) {
    const st = drone.state;
    if (!isDroneMoving() || !zoneState.zones || !drone.built.group.visible) return false;
    const before = drone.built.group.position.clone();
    for (let left = dt * st.timeFactor; left > 1e-6 && !st.arrived; left -= 0.25) stepDrone(Math.min(left, 0.25));
    placeDrone();
    if (st.arrived) setPropsSpinning(false);
    drone.built.props.forEach(function (p) { p.rotation.y += p.userData.dir * 60 * dt; });  // visual only
    followDrone(before);
    return true;
}

function setPropsSpinning(on) {
    drone.built.props.forEach(function (p) {
        p.userData.disc.visible = on || drone.state.agl > 0;
        p.userData.blade.visible = !(drone.state.agl > 0) || on;
    });
}

function focusDrone() {
    if (!drone.state.ready) return;
    const p = drone.built.group.position.clone();
    p.y += MAVIC_3_PRO.heightM / 2 * drone.state.visualScale * SC;
    // at true size about 2.4 m from the drone (limited by minDistance), looking down at
    // about 50 degrees so stretched buildings hide less of it than in V8;
    // V9: the distance grows with the drawn size so the drone fills the same part of the view
    const offset = new THREE.Vector3(0.9, 1.85, 1.25).multiplyScalar(SC * drone.state.visualScale);
    if (isDroneMoving()) {                     // otherwise the drone would leave the view at once
        drone.state.follow = true;
        document.getElementById('drone-follow').checked = true;
    }
    flyTo(p.clone().add(offset), p, 1500);
}

const droneSection = document.createElement('details');
droneSection.id = 'drone-panel';
droneSection.open = true;
droneSection.innerHTML = `
    <summary>Mock drone</summary>
    <p class="layer-note" id="drone-size-note"></p>
    <label><input type="checkbox" id="drone-show" checked> Show drone</label>
    <label><input type="checkbox" id="drone-locator" checked> Label + ground line</label>
    <label class="field">Drone size (look only) <span id="drone-size-label"></span>
        <input type="range" id="drone-size" min="0" max="${DRONE_SIZES.length - 1}" step="1"></label>
    <label class="field">Height above terrain <span id="drone-agl-label"></span>
        <input type="range" id="drone-agl" min="0" max="120" step="1"></label>
    <label class="field">Flight
        <select id="drone-mode">
            <option value="tour">Tour over the map</option>
            <option value="approach">Approach the runway</option>
            <option value="hover">Hover in place</option>
            <option value="circle">Circle (radius 150 m)</option>
        </select></label>
    <label class="field">Speed <span id="drone-speed-label"></span>
        <input type="range" id="drone-speed" min="1" max="${MAVIC_3_PRO.maxSpeed}" step="1"></label>
    <label class="field">Time factor <span id="drone-time-label"></span>
        <input type="range" id="drone-time" min="0" max="${TIME_FACTORS.length - 1}" step="1"></label>
    <div class="view-buttons">
        <button id="drone-restart">Restart flight</button>
        <button id="drone-focus" title="Key: F">Go to drone</button>
        <label class="inline"><input type="checkbox" id="drone-follow"> Follow</label>
    </div>
    <p class="layer-note">Shift + click on the map moves the drone there.</p>
    <p class="layer-note" id="drone-info"></p>
`;
layerPanel.querySelector('.panel-body').insertBefore(droneSection, layerPanel.querySelector('#sun-panel'));
layerPanel.querySelector('.panel-body').insertBefore(scaleSection, droneSection);
layerPanel.querySelector('.panel-body').insertBefore(zoneSection, droneSection);
(function wireZonePanel() {
    [['zone-outer', 'outerM'], ['zone-inner', 'innerM']].forEach(function ([id, key]) {
        const slider = document.getElementById(id);
        slider.value = zoneState[key];
        slider.addEventListener('input', function () {
            zoneState[key] = parseFloat(slider.value);
            if (zoneState.sets.assumed) {
                zoneState.sets.assumed.setParams({ [key]: zoneState[key] });
                redrawZoneGround();
                placeDrone();
            }
            updateZonePanel();
        });
    });
    updateZonePanel();
    document.getElementById('zone-set').addEventListener('change', function (e) { showZoneSet(e.target.value); });
    document.getElementById('zone-show').addEventListener('change', function (e) {
        if (!zoneState.zones) return;
        zoneState.zones.visible = e.target.checked;
        zoneState.zones.group.visible = e.target.checked;
        updateZoneBanner();
        composeLandcover();
        placeDrone();
    });
    document.getElementById('zone-opacity').addEventListener('input', function (e) {
        if (!zoneState.zones) return;
        zoneState.zones.setOpacity(parseFloat(e.target.value));
        redrawZoneGround();
    });
})();
document.getElementById('bh-factor').addEventListener('input', function (e) {
    setBuildingHeightScale(parseFloat(e.target.value));
});

function zoneClass(zone) {
    if (zone.level === 'outer' || zone.level === 'military') return 'zone-amber';
    return zone.restricted ? 'zone-red' : 'zone-green';
}

function zoneText(zone) {
    if (zone.level) return `${zone.title} (example), minimum threat level: ${zone.min || 'none'}`;
    return zone.restricted ? 'RESTRICTED' : zone.restricted === false ? 'PERMITTED' : 'UNKNOWN';
}

function updateDroneInfo() {
    const st = drone.state;
    const sz = drone.size;
    document.getElementById('drone-agl-label').textContent = st.agl.toFixed(0) + ' m';
    document.getElementById('drone-speed-label').textContent = st.speed.toFixed(0) + ' m/s';
    document.getElementById('drone-time-label').textContent = st.timeFactor === 1 ? 'real time' : '\u00d7' + st.timeFactor + ' faster';
    const rd = worldToRD({ x: st.x, y: st.groundY + st.agl, z: st.z });
    document.getElementById('drone-info').innerHTML =
        `Real size (no props): ${(sz.length * 1000).toFixed(0)} &times; ${(sz.width * 1000).toFixed(0)} &times; ` +
        `${(sz.height * 1000).toFixed(0)} mm, props &Oslash; ${(MAVIC_3_PRO.propDiameterM * 1000).toFixed(0)} mm ` +
        `(DJI spec 347.5 &times; 290.8 &times; 107.7 mm, ${MAVIC_3_PRO.massKg * 1000} g)<br>` +
        `RD ${rd.x.toFixed(1)}, ${rd.y.toFixed(1)} m &middot; terrain z ${st.groundY.toFixed(1)} m &middot; ` +
        `drone z ${(st.groundY + st.agl).toFixed(1)} m` +
        (st.zone ? `<br><b class="${zoneClass(st.zone)}">${zoneText(st.zone)}</b>: ${st.zone.reason}` +
            (zoneState.zones.distanceToRunway(st.x, -st.z) !== null
                ? ` &middot; ${Math.round(zoneState.zones.distanceToRunway(st.x, -st.z))} m from runway centreline` : '') : '');
}

(function wireDronePanel() {
    const st = drone.state;
    const agl = document.getElementById('drone-agl');
    const speed = document.getElementById('drone-speed');
    const mode = document.getElementById('drone-mode');
    agl.value = st.agl;
    speed.value = st.speed;
    const size = document.getElementById('drone-size');
    size.value = DRONE_SIZES.indexOf(st.visualScale);
    size.addEventListener('input', function () { setDroneVisualScale(DRONE_SIZES[parseInt(size.value, 10)]); });
    updateDroneSizeText();
    updateVersionTag();
    document.getElementById('drone-show').addEventListener('change', function (e) {
        drone.built.group.visible = e.target.checked && st.ready;
        placeDrone();
    });
    document.getElementById('drone-locator').addEventListener('change', function (e) {
        st.showLocator = e.target.checked;
        placeDrone();
    });
    agl.addEventListener('input', function () {
        st.agl = parseFloat(agl.value);
        setPropsSpinning(isDroneMoving());
        placeDrone();
    });
    speed.addEventListener('input', function () { st.speed = parseFloat(speed.value); updateDroneInfo(); });
    mode.addEventListener('change', function () {
        st.mode = mode.value;
        startFlight();
    });
    const time = document.getElementById('drone-time');
    time.value = TIME_FACTORS.indexOf(st.timeFactor);
    time.addEventListener('input', function () { st.timeFactor = TIME_FACTORS[parseInt(time.value, 10)]; updateDroneInfo(); });
    document.getElementById('drone-restart').addEventListener('click', startFlight);
    mode.value = st.mode;
    document.getElementById('drone-focus').addEventListener('click', focusDrone);
    document.getElementById('drone-follow').addEventListener('change', function (e) {
        st.follow = e.target.checked;
        if (st.follow && st.ready) {
            // centre the view on the drone, keep the current viewing angle and distance
            tween = null;
            const p = drone.built.group.position.clone();
            p.y += MAVIC_3_PRO.heightM / 2 * drone.state.visualScale * SC;
            camera.position.add(p.clone().sub(controls.target));
            controls.target.copy(p);
            controls.update();
        }
    });
    window.addEventListener('keydown', function (e) {
        if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
        if (e.key === 'f' || e.key === 'F') focusDrone();
    });
    setPropsSpinning(true);
    updateDroneInfo();

    // Shift + click (no drag) on the terrain or a building moves the drone there
    let down = null;
    renderer.domElement.addEventListener('pointerdown', function (e) { down = e.shiftKey ? [e.clientX, e.clientY] : null; });
    renderer.domElement.addEventListener('pointerup', function (e) {
        if (!down || !e.shiftKey || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4 || !st.ready) return;
        const ndc = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        if (!layers.Terrain) return;
        let hit = null;
        layers.Terrain.object.traverse(function (child) {
            if (!child.isMesh) return;
            if (!child.userData.pickGrid) child.userData.pickGrid = new PickGrid(child);
            const h = child.userData.pickGrid.intersect(raycaster.ray);
            if (h && (!hit || h.distance < hit.distance)) hit = h;
        });
        if (!hit) return;
        st.movedByUser = true;
        st.x = hit.point.x / SC;
        st.z = hit.point.z / SC;
        st.centre = { x: st.x, z: st.z + st.radius };
        st.angle = Math.PI * 1.5;
        st.arrived = false;         // an approach continues from the new point
        setPropsSpinning(isDroneMoving());
        placeDrone();
        requestRender(false);
    });
})();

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
    window.__V9 = { startFlight, stepDrone, TOUR, setDroneVisualScale, placeDrone, layerHeightAt, zoneState, WORLD_SCALE, buildingHeight, setBuildingHeightScale, drone, measureAirframe, MAVIC_3_PRO, setView, focusDrone };
}

animate();
loadAllModels();
