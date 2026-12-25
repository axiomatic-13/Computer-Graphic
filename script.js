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

// 5. Tekstur Prosedural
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
  ctx.fillText('Letakkan file Fadly.png di folder proyek', 256, 205);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 6. Struktur Ruangan (Lantai, Dinding, Plafon, Pintu, Jendela)
const lantai = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 5),
  new THREE.MeshStandardMaterial({ map: buatTeksturLantai(), roughness: 0.75 })
);
lantai.rotation.x = -Math.PI / 2;
lantai.receiveShadow = true;
scene.add(lantai);

const matDinding = new THREE.MeshStandardMaterial({
  color: 0xe5e7eb,
  roughness: 0.85,
  side: THREE.FrontSide
});

const plafon = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 5),
  new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, side: THREE.FrontSide })
);
plafon.position.y = 3;
plafon.rotation.x = Math.PI / 2;
scene.add(plafon);

const dindingBelakang = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), matDinding);
dindingBelakang.position.set(0, 1.5, -2.5);
dindingBelakang.receiveShadow = true;
scene.add(dindingBelakang);

const dindingDepan = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), matDinding);
dindingDepan.position.set(0, 1.5, 2.5);
dindingDepan.rotation.y = Math.PI;
dindingDepan.receiveShadow = true;
scene.add(dindingDepan);

const dindingKiri = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), matDinding);
dindingKiri.position.set(-3, 1.5, 0);
dindingKiri.rotation.y = Math.PI / 2;
dindingKiri.receiveShadow = true;
scene.add(dindingKiri);

const dindingKanan = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), matDinding);
dindingKanan.position.set(3, 1.5, 0);
dindingKanan.rotation.y = -Math.PI / 2;
dindingKanan.receiveShadow = true;
scene.add(dindingKanan);

// Pintu
const pintu = new THREE.Mesh(
  new THREE.BoxGeometry(0.95, 2.15, 0.06),
  new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.7 })
);
pintu.position.set(-1.65, 1.075, -2.47);
scene.add(pintu);

// Jendela (dikelompokkan agar bisa disembunyikan pada tampak depan)
const jendelaGroup = new THREE.Group();
scene.add(jendelaGroup);

const matJendela = new THREE.MeshBasicMaterial({ map: texJendelaSiang });
[-1.35, 1.35].forEach((wx) => {
  const bingkai = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 1.42, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  bingkai.position.set(wx, 1.55, 2.47);
  jendelaGroup.add(bingkai);

  const kaca = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.32), matJendela);
  kaca.position.set(wx, 1.55, 2.435);
  kaca.rotation.y = Math.PI;
  jendelaGroup.add(kaca);
});

// Bingkai Foto Kelompok
const bingkaiFoto = new THREE.Mesh(
  new THREE.BoxGeometry(0.06, 1.02, 1.48),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
);
bingkaiFoto.position.set(2.97, 1.65, -0.45);
scene.add(bingkaiFoto);

const fotoMat = new THREE.MeshBasicMaterial({ map: buatFallbackFoto() });
new THREE.TextureLoader().load(
  'Dokumentasi Computer Graphic/Fadly.png',
  (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    fotoMat.map = tex;
    fotoMat.needsUpdate = true;
  },
  undefined,
  () => {
    console.warn('File Fadly.png belum ditemukan, menggunakan tekstur placeholder.');
  }
);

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

// 1. Sofa
const sofa = new THREE.Group();
const matSofa = new THREE.MeshStandardMaterial({ color: 0x5a7b9c, roughness: 0.85 });
const matKaki = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.6 });
const dudukan = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.28, 0.78), matSofa);
dudukan.position.set(0, 0.22, 0.04);
const sandaran = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.65, 0.2), matSofa);
sandaran.position.set(0, 0.45, -0.32);
sofa.add(dudukan, sandaran);
[-0.84, 0.84].forEach((lx) => {
  const lengan = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.82), matSofa);
  lengan.position.set(lx, 0.31, 0.02);
  sofa.add(lengan);
});
[-0.42, 0.42].forEach((bx) => {
  const bantal = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.14), matSofa);
  bantal.position.set(bx, 0.48, -0.16);
  bantal.rotation.x = -0.22;
  sofa.add(bantal);
});
[[-0.78, -0.3], [0.78, -0.3], [-0.78, 0.34], [0.78, 0.34]].forEach(([kx, kz]) => {
  const kaki = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.1), matKaki);
  kaki.position.set(kx, 0.05, kz);
  sofa.add(kaki);
});
sofa.position.set(0.45, 0, -1.85);
registerObject('sofa', '1. Sofa', sofa);

// 2. Meja
const meja = new THREE.Group();
const matKayu = new THREE.MeshStandardMaterial({ color: 0x6b533b, roughness: 0.65 });
const topMeja = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.62), matKayu);
topMeja.position.y = 0.42;
const rakBawah = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 0.52), matKayu);
rakBawah.position.y = 0.18;
meja.add(topMeja, rakBawah);
[[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]].forEach(([kx, kz]) => {
  const kakiM = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 0.05), matKayu);
  kakiM.position.set(kx, 0.2, kz);
  meja.add(kakiM);
});
const potMini = new THREE.Mesh(
  new THREE.CylinderGeometry(0.06, 0.045, 0.08, 16),
  new THREE.MeshStandardMaterial({ color: 0xf8fafc })
);
potMini.position.y = 0.49;
const kaktus = new THREE.Mesh(
  new THREE.DodecahedronGeometry(0.065),
  new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.8 })
);
kaktus.position.y = 0.55;
meja.add(potMini, kaktus);
meja.position.set(0.45, 0, -0.68);
registerObject('meja', '2. Meja', meja);

// 3. Lampu Berdiri
const lampu = new THREE.Group();
const matLogam = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.35 });
const matKap = new THREE.MeshStandardMaterial({
  color: 0xfef3c7,
  emissive: 0xfbbf24,
  emissiveIntensity: 0.12,
  roughness: 0.6
});
const alasLampu = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 24), matLogam);
alasLampu.position.y = 0.02;
const tiangLampu = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.35, 16), matLogam);
tiangLampu.position.y = 0.715;
const kapBerdiri = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.26, 24), matKap);
kapBerdiri.position.y = 1.46;
standingLampLight.position.set(0, 1.45, 0);
lampu.add(alasLampu, tiangLampu, kapBerdiri, standingLampLight);
lampu.position.set(2.15, 0, 0.55);
registerObject('lampu', '3. Lampu Berdiri', lampu);

// 4. Rak & Tv
const tv = new THREE.Group();
const matRak = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
[0.03, 0.38, 0.73].forEach((py) => {
  const papan = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.04, 0.36), matRak);
  papan.position.y = py;
  tv.add(papan);
});
for (let i = 0; i <= 6; i++) {
  const sx = -1.155 + i * (2.31 / 6);
  const sekat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.7, 0.36), matRak);
  sekat.position.set(sx, 0.38, 0);
  tv.add(sekat);
}
const standTv = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.2), matRak);
standTv.position.set(0, 0.78, 0);
const bodiTv = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.84, 0.06), matRak);
bodiTv.position.set(0, 1.24, 0);
const layarTv = new THREE.Mesh(
  new THREE.PlaneGeometry(1.37, 0.76),
  new THREE.MeshBasicMaterial({ map: buatTeksturTV() })
);
layarTv.position.set(0, 1.24, -0.032);
layarTv.rotation.y = Math.PI;
tv.add(standTv, bodiTv, layarTv);
tv.position.set(0.4, 0, 0.55);
registerObject('tv', '4. Rak & Tv', tv);

// 5. Tanaman
const tanaman = new THREE.Group();
const pot = new THREE.Mesh(
  new THREE.CylinderGeometry(0.2, 0.14, 0.34, 20),
  new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.7 })
);
pot.position.y = 0.17;
const tanah = new THREE.Mesh(
  new THREE.CylinderGeometry(0.185, 0.185, 0.04, 20),
  new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.9 })
);
tanah.position.y = 0.33;
const batang = new THREE.Mesh(
  new THREE.CylinderGeometry(0.025, 0.035, 0.65, 12),
  new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.85 })
);
batang.position.y = 0.65;
tanaman.add(pot, tanah, batang);
const matDaun = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.8 });
[
  [0, 1.15, 0, 0.24],
  [-0.16, 0.98, 0.1, 0.18],
  [0.16, 1.0, -0.08, 0.19],
  [0.08, 0.88, 0.15, 0.16],
  [-0.1, 0.9, -0.14, 0.17]
].forEach(([dx, dy, dz, r]) => {
  const daun = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), matDaun);
  daun.position.set(dx, dy, dz);
  tanaman.add(daun);
});
tanaman.position.set(2.35, 0, -1.85);
registerObject('tanaman', '5. Tanaman', tanaman);

// 6. Lampu Gantung
const lampuGantung = new THREE.Group();
const kabel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 12), matLogam);
kabel.position.y = -0.28;
const kapGantung = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 0.2, 24), matKap);
kapGantung.position.y = -0.64;
pendantLampLight.position.set(0, -0.75, 0);
lampuGantung.add(kabel, kapGantung, pendantLampLight);
lampuGantung.position.set(0.45, 3.0, -0.35);
registerObject('lampuGantung', '6. Lampu Gantung', lampuGantung);

// 8. Penanda Visual 3D (Bounding Box Biru Cyan) + Accordion Kontrol Per Objek
let selectedObjectId = 'sofa';
const selectionBox = new THREE.BoxHelper(sofa, 0x00d4ff);
scene.add(selectionBox);

const accordionContainer = document.getElementById('object-accordion');
const accordionRefs = {};

function selectObject(targetId) {
  selectedObjectId = targetId;

  Object.keys(accordionRefs).forEach((id) => {
    const { item, arrow } = accordionRefs[id];
    const isTarget = id === targetId;
    item.classList.toggle('open', isTarget);
    arrow.textContent = isTarget ? '▼' : '▶';
    if (isTarget) item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  if (targetId && objects[targetId]) {
    selectionBox.setFromObject(objects[targetId].group);
    selectionBox.visible = true;
  } else {
    selectionBox.visible = false;
  }
}

Object.values(objects).forEach(({ id, label, group }, idx) => {
  const init = initialStates[id];
  const item = document.createElement('div');
  item.className = 'accordion-item' + (idx === 0 ? ' open' : '');

  const header = document.createElement('button');
  header.type = 'button';
  header.className = 'accordion-header';

  const arrow = document.createElement('span');
  arrow.textContent = idx === 0 ? '▼' : '▶';

  const title = document.createElement('span');
  title.textContent = label;
  header.append(arrow, title);

  const body = document.createElement('div');
  body.className = 'accordion-body';

  function addSlider(name, min, max, step, startVal, suffix, onChange) {
    const row = document.createElement('div');
    row.className = 'slider-field';

    const lbl = document.createElement('label');
    const nameEl = document.createElement('span');
    nameEl.textContent = name;
    const valEl = document.createElement('strong');
    valEl.textContent = `${startVal}${suffix}`;
    lbl.append(nameEl, valEl);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = min;
    slider.max = max;
    slider.step = step;
    slider.value = startVal;

    slider.addEventListener('input', () => {
      const v = parseFloat(slider.value);
      valEl.textContent = `${v}${suffix}`;
      onChange(v);
    });

    row.append(lbl, slider);
    body.appendChild(row);
    return { slider, valEl };
  }

  const sX = addSlider('Geser X:', -2.7, 2.7, 0.05, init.pos.x.toFixed(2), '', (v) => {
    group.position.x = v;
  });
  const sZ = addSlider('Geser Z:', -2.2, 2.2, 0.05, init.pos.z.toFixed(2), '', (v) => {
    group.position.z = v;
  });
  const rotDeg = Math.round(THREE.MathUtils.radToDeg(init.rotY));
  const sRot = addSlider('Rotasi Y:', -180, 180, 1, rotDeg, '°', (deg) => {
    group.rotation.y = THREE.MathUtils.degToRad(deg);
  });
  const sScale = addSlider('Skala:', 0.3, 2.5, 0.05, init.scale.toFixed(1), '', (s) => {
    group.scale.set(s, s, s);
  });

  const btnReset = document.createElement('button');
  btnReset.type = 'button';
  btnReset.className = 'btn-reset';
  btnReset.textContent = 'Reset Posisi Benda';
  btnReset.addEventListener('click', () => {
    group.position.copy(init.pos);
    group.rotation.y = init.rotY;
    group.scale.set(init.scale, init.scale, init.scale);

    sX.slider.value = init.pos.x.toFixed(2);
    sX.valEl.textContent = init.pos.x.toFixed(2);
    sZ.slider.value = init.pos.z.toFixed(2);
    sZ.valEl.textContent = init.pos.z.toFixed(2);
    sRot.slider.value = rotDeg;
    sRot.valEl.textContent = `${rotDeg}°`;
    sScale.slider.value = init.scale.toFixed(1);
    sScale.valEl.textContent = init.scale.toFixed(1);
  });

  body.appendChild(btnReset);
  item.append(header, body);
  accordionContainer.appendChild(item);

  header.addEventListener('click', () => {
    if (item.classList.contains('open')) {
      item.classList.remove('open');
      arrow.textContent = '▶';
      selectedObjectId = null;
      selectionBox.visible = false;
    } else {
      selectObject(id);
    }
  });

  accordionRefs[id] = { item, arrow };
});

// 9. Event Kontrol Panel (Toggle, POV Kamera, Suasana, Lampu, Cahaya)
const btnTogglePanel = document.getElementById('btn-toggle-panel');
const panelContent = document.getElementById('panel-content');
btnTogglePanel.addEventListener('click', () => {
  const isHidden = panelContent.classList.toggle('hidden');
  btnTogglePanel.textContent = isHidden ? 'Show' : 'Hiden';
});

const btn3d = document.getElementById('btn-3d');
const btnFront = document.getElementById('btn-front');
const btnTop = document.getElementById('btn-top');

function setActivePov(btn) {
  [btn3d, btnFront, btnTop].forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  jendelaGroup.visible = btn !== btnFront;
}

btn3d.addEventListener('click', () => {
  camera.position.set(-2.3, 1.85, 1.95);
  controls.target.set(0.65, 1.0, -0.65);
  setActivePov(btn3d);
});

btnFront.addEventListener('click', () => {
  camera.position.set(0.4, 1.55, 4.9);
  controls.target.set(0.4, 1.1, -0.5);
  setActivePov(btnFront);
});

btnTop.addEventListener('click', () => {
  camera.position.set(0, 6.8, 0.01);
  controls.target.set(0, 0, 0);
  setActivePov(btnTop);
});

// Tombol Lampu Mati / Nyala
let lampOn = false;
const btnLamp = document.getElementById('btn-lamp');

function setLampState(state) {
  lampOn = state;
  if (lampOn) {
    btnLamp.textContent = 'Lampu: Nyala';
    btnLamp.classList.add('active');
    standingLampLight.intensity = 2.2;
    pendantLampLight.intensity = 2.0;
    matKap.emissiveIntensity = 0.95;
  } else {
    btnLamp.textContent = 'Lampu: Mati';
    btnLamp.classList.remove('active');
    standingLampLight.intensity = 0;
    pendantLampLight.intensity = 0;
    matKap.emissiveIntensity = 0.12;
  }
}

btnLamp.addEventListener('click', () => setLampState(!lampOn));

// Tombol Mode Siang / Malam
let isNight = false;
const btnTheme = document.getElementById('btn-theme');
const intensitySlider = document.getElementById('light-intensity');
const identityVal = document.getElementById('identity-val');
const lightColorSelect = document.getElementById('light-color');

btnTheme.addEventListener('click', () => {
  isNight = !isNight;
  if (isNight) {
    btnTheme.textContent = 'Mode: Malam 🌙';
    btnTheme.classList.add('night');
    scene.background.set(0x090d16);
    ambientLight.intensity = 0.18;
    mainLight.intensity = 0.25;
    intensitySlider.value = '0.25';
    identityVal.textContent = '0.25';
    lightColorSelect.value = '#93c5fd';
    mainLight.color.set('#93c5fd');
    ambientLight.color.set('#93c5fd');
    matJendela.map = texJendelaMalam;
    matJendela.needsUpdate = true;
    setLampState(true);
  } else {
    btnTheme.textContent = 'Mode: Siang ☀️';
    btnTheme.classList.remove('night');
    scene.background.set(0xdbeafe);
    ambientLight.intensity = 0.75;
    mainLight.intensity = 1.4;
    intensitySlider.value = '1.4';
    identityVal.textContent = '1.4';
    lightColorSelect.value = '#ffffff';
    mainLight.color.set('#ffffff');
    ambientLight.color.set('#ffffff');
    matJendela.map = texJendelaSiang;
    matJendela.needsUpdate = true;
    setLampState(false);
  }
});

intensitySlider.addEventListener('input', () => {
  const val = parseFloat(intensitySlider.value);
  mainLight.intensity = val;
  identityVal.textContent = val.toFixed(1);
});

lightColorSelect.addEventListener('change', () => {
  const hex = lightColorSelect.value;
  mainLight.color.set(hex);
  ambientLight.color.set(hex);
});

// 10. Raycasting (Klik Langsung Objek 3D)
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  const groups = Object.values(objects).map((o) => o.group);
  const hits = raycaster.intersectObjects(groups, true);
  if (hits.length > 0 && hits[0].object.userData.objectId) {
    selectObject(hits[0].object.userData.objectId);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 11. Render Loop
function animate() {
  requestAnimationFrame(animate);

  if (selectionBox.visible && selectedObjectId && objects[selectedObjectId]) {
    selectionBox.update();
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();