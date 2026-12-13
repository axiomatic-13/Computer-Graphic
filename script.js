import * as THREE from 'three';
import { orbitControls } from 'three/addons/controls/OrbitControls.js';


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

// LIGHTNING atau Pencahayaan
const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 1.4);
mainLight.position.set(1.5, 4.5, 3.5);
mainLight.shadow.mapSize.width = 1024;
mainLight.shadow.mapSize.height = 1024;
scene.add(mainLight);

const standingLamLight = new Three.PointLight(0xffedd5, 0.3, 4);
standingLamLight.position.set(2.15, 1.45, 0.55);
scene.add(standingLamLight);

const pendantLampLight = new THREE.PointLight(0xfef3c7, 0.3, 5);
pendantLampLight.position.set(0.45, 2.25, -0.35);
scene.add(pendantLampLight);

// 4. Membuat Objek 3D (Geometri + Material = Mesh)
const geometry = new THREE.BoxGeometry(1, 1, 1); // Bentuk kotak
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 }); // Warna hijau
const cube = new THREE.Mesh(geometry, material);
scene.add(cube); // Masukkan kotak ke dalam scene

camera.position.z = 5; // Mundurkan posisi kamera agar bisa melihat kotak

// 5. Membuat Fungsi Animasi / Render Loop
function animate() {
  requestAnimationFrame(animate);

  // Putar kotak perlahan
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;

  renderer.render(scene, camera);
}

animate();
