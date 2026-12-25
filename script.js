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

// 5. Tekstur Prosedural & Foto kelompok
function buatTeksturLantai() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c8a97e';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#9c7a4c';
  ctx.lineWidth = 3;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const offset = (y / 64) % 2 === 0 ? 0 : 128;
    for (let x = offset; x < 512; x += 256) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 64);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buatTeksturJendela(malam = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = malam ? '#0f172a' : '#7dd3fc';
  ctx.fillRect(0, 0, 256, 180);
  ctx.fillStyle = malam ? '#14532d' : '#4ade80';
  ctx.fillRect(0, 180, 256, 76);
  ctx.fillStyle = malam ? '#052e16' : '#16a34a';
  ctx.beginPath();
  ctx.arc(75, 155, 34, 0, Math.PI * 2);
  ctx.arc(185, 160, 28, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const texJendelaSiang = buatTeksturJendela(false);
const texJendelaMalam = buatTeksturJendela(true);

function buatTeksturTV() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(24, 24, 464, 92);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SMART TV - KELOMPOK (K)', 40, 78);
  const warna = ['#38bdf8', '#facc15', '#4ade80', '#f472b6'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = warna[i];
    ctx.fillRect(24 + i * 118, 136, 106, 86);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buatFallbackFoto() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 350;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 350);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 480, 318);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOTO KELOMPOK (K)', 256, 165);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '16px sans-serif';
  ctx.fillText('Letakkan file kelompok-k.png di folder proyek', 256, 205);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Pintu
const pintu = new THREE.Mesh(
  new THREE.BoxGeometry(0.95, 2.15, 0.06),
  new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.7 })
);
pintu.position.set(-1.65, 1.075, -2.47);
scene.add(pintu);

// Jendela
const matJendela = new THREE.MeshBasicMaterial({ map: texJendelaSiang });
[-1.35, 1.35].forEach((wx) => {
  const bingkai = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 1.42, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  bingkai.position.set(wx, 1.55, 2.47);
  scene.add(bingkai);

  const kaca = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.32), matJendela);
  kaca.position.set(wx, 1.55, 2.435);
  kaca.rotation.y = Math.PI;
  scene.add(kaca);
});

// Bingkai Foto Kelompok (Panggil langsung file kelompok-k.png)
const bingkaiFoto = new THREE.Mesh(
  new THREE.BoxGeometry(0.06, 1.02, 1.48),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
);
bingkaiFoto.position.set(2.97, 1.65, -0.45);
scene.add(bingkaiFoto);

const fotoMat = new THREE.MeshBasicMaterial({ map: buatFallbackFoto() });
new THREE.TextureLoader().load('kelompok-k.png', (tex) => {
  tex.colorSpace = THREE.SRGBColorSpace;
  fotoMat.map = tex;
  fotoMat.needsUpdate = true;
});

const kanvasFoto = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.92), fotoMat);
kanvasFoto.position.set(2.935, 1.65, -0.45);
kanvasFoto.rotation.y = -Math.PI / 2;
scene.add(kanvasFoto);

// 7. 6 Objek Furnitur Ruang Tamu
const objects = {};
const initialStates = {};

function registerObject(id, label, group) {
  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.objectId = id;
    }
  });
  scene.add(group);
  objects[id] = { id, label, group };
  initialStates[id] = {
    pos: group.position.clone(),
    rotY: group.rotation.y,
    scale: group.scale.x
  };
}
