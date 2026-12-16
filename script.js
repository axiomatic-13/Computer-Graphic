import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Buat Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbeafe);

// 2. Membuat Kamera (Field of View, Aspect Ratio, Near, Far)
const camera = new THREE.PerspectiveCamera(
  58,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(-2.3, 1.85, 1.95);

// 3. Membuat Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0.65, 1.0, -0.65);

// 4. LIGHTING atau Pencahayaan
const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 1.4);
mainLight.position.set(-2.5, 4.8, 3.2);
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 1024;
mainLight.shadow.mapSize.height = 1024;
mainLight.shadow.camera.near = 0.5;
mainLight.shadow.camera.far = 16;
mainLight.shadow.camera.left = -4.5;
mainLight.shadow.camera.right = 4.5;
mainLight.shadow.camera.top = 4.5;
mainLight.shadow.camera.bottom = -4.5;
scene.add(mainLight);

const standingLampLight = new THREE.PointLight(0xffedd5, 0, 5);
const pendantLampLight = new THREE.PointLight(0xfef3c7, 0, 6);
