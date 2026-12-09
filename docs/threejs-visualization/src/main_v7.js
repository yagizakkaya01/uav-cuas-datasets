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
import './style_v7.css';

// ---------------------------------------------------------------
// Model list (same files and colours as V6)
// ---------------------------------------------------------------
const MODELS = [
    { name: 'Terrain', path: '/models/terrain_extended.obj', color: 0x627d48 },
    { name: 'Buildings', path: '/models/buildings.obj', color: 0xd6d2c8 }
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
document.getElementById('app').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(0, 0, 0);
controls.maxDistance = 15000;
controls.update();

scene.add(new THREE.HemisphereLight(0xffffff, 0x777766, 1.5));

const sunlight = new THREE.DirectionalLight(0xfff4e5, 2.5);
sunlight.position.set(-3000, 4000, 2000);
scene.add(sunlight);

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
    const distance = radius / Math.sin(fov / 2) * 1.35;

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
const loader = new OBJLoader();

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

        loader.load(
            model.path,

            function (object) {
                object.name = model.name;

                object.traverse(function (child) {
                    if (child.isMesh) {
                        child.geometry.computeVertexNormals();
                        child.material = new THREE.MeshStandardMaterial({
                            color: model.color,
                            roughness: 0.85,
                            metalness: 0,
                            side: THREE.DoubleSide
                        });
                    }
                });

                // convert Z-up to Y-up (as in V6)
                object.rotation.x = -Math.PI / 2;
                modelGroup.add(object);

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
    fitCamera();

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
});

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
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
statusPanel.innerHTML = `
    <header>
        <h2>ESC491 - System Dashboard</h2>
        <p class="subtitle">Version 7</p>
    </header>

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

animate();
loadAllModels();
