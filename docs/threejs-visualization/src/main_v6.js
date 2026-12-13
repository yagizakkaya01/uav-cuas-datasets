import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import './style_v6.css';

// scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdce9f5);

// camera
const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    1,
    20000
);

camera.position.set(4000, 4500, 4000);

// renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

document.getElementById('app').appendChild(renderer.domElement);

// camera controls
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(0, 0, 0);
controls.maxDistance = 15000;
controls.update();

// hemisphere light
const hemisphereLight = new THREE.HemisphereLight(
    0xffffff,
    0x777766,
    1.5
);

scene.add(hemisphereLight);

// directional light
const sunlight = new THREE.DirectionalLight(
    0xfff4e5,
    2.5
);

sunlight.position.set(-3000, 4000, 2000);
scene.add(sunlight);

// model loader
const loader = new OBJLoader();

const modelGroup = new THREE.Group();
scene.add(modelGroup);

let loadedModels = 0;

function fitCamera() {

    const box = new THREE.Box3().setFromObject(modelGroup);

    const sphere = box.getBoundingSphere(
        new THREE.Sphere()
    );

    const center = sphere.center;
    const radius = sphere.radius;

    const verticalFov = THREE.MathUtils.degToRad(camera.fov);

    const horizontalFov = 2 * Math.atan(
        Math.tan(verticalFov / 2) * camera.aspect
    );

    const fov = Math.min(verticalFov, horizontalFov);

    const distance = radius / Math.sin(fov / 2) * 1.35;

    const direction = new THREE.Vector3(
        1, 1.15, 1
    ).normalize();

    camera.position.copy(center).addScaledVector(
        direction, distance
    );

    controls.target.copy(center);

    camera.far = Math.max(20000, distance * 4);
    camera.updateProjectionMatrix();

    controls.update();
}

// load model
function loadModel(path, color, name) {

    loader.load(
        path,

        function (object) {

            object.name = name;

            object.traverse(function (child) {

                if (child.isMesh) {

                    child.geometry.computeVertexNormals();

                    child.material = new THREE.MeshStandardMaterial({
                        color: color,
                        roughness: 0.85,
                        metalness: 0,
                        side: THREE.DoubleSide
                    });
                }
            });

            // convert Z-up to Y-up
            object.rotation.x = -Math.PI / 2;

            modelGroup.add(object);

            loadedModels++;

            if (loadedModels === 2) {
                fitCamera();
            }

            console.log(name + ' loaded successfully');
        },

        undefined,

        function (error) {
            console.error(name + ' loading error:', error);
        }
    );
}

// terrain
loadModel(
    '/models/terrain_extended.obj',
    0x627d48,
    'Terrain'
);

// buildings
loadModel(
    '/models/buildings.obj',
    0xd6d2c8,
    'Buildings'
);

// window resize
window.addEventListener('resize', function () {

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

// animation
function animate() {

    requestAnimationFrame(animate);

    controls.update();

    renderer.render(scene, camera);
}

animate();

// V6 System Status Panel
const statusPanel = document.createElement('aside');

statusPanel.id = 'system-status';

statusPanel.innerHTML = `
    <h2>ESC491 - System Dashboard</h2>
    <p class="subtitle">Version 6</p>

    <hr>

    <h3>System Components</h3>

    <p>Three.js: <span class="success">Ready</span></p>
    <p>ROS 2: <span class="success">Tested</span></p>
    <p>Rosbridge: <span class="success">Tested</span></p>
    <p>PX4: <span class="success">Installed</span></p>

    <hr>

    <h3>Communication Status</h3>

    <p>WebSocket: <span id="ws-status">Disconnected</span></p>
    <p>Messages: <span id="message-count">0</span></p>
    <p>Frequency: <span id="message-frequency">-- Hz</span></p>
    <p>Last message: <span id="last-message">--</span></p>

    <hr>

    <h3>PX4 Validation</h3>

    <p>Version: v1.16.2</p>
    <p>ROS 2 communication:
        <span class="pending">Not validated</span>
    </p>
`;

document.body.appendChild(statusPanel);

