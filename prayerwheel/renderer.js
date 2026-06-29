// Buddhist prayers/mantras found in traditional prayer wheels
const PRAYERS = [
  {
    name: "Om Mani Padme Hum",
    text: "ॐ मणि पद्मे हूँ",
    transliteration: "OM MANI PADME HUM"
  },
  {
    name: "Green Tara Mantra",
    text: "ॐ तारे तुत्तारे तुरे स्वाहा",
    transliteration: "OM TARE TUTTARE TURE SOHA"
  },
  {
    name: "Guru Rinpoche Mantra",
    text: "ॐ आः हूँ वज्र गुरु पद्म सिद्धि हूँ",
    transliteration: "OM AH HUM VAJRA GURU PADMA SIDDHI HUM"
  },
  {
    name: "Heart Sutra Mantra",
    text: "गते गते पारगते पारसंगते बोधि स्वाहा",
    transliteration: "GATE GATE PARAGATE PARASAMGATE BODHI SVAHA"
  },
  {
    name: "Shakyamuni Buddha Mantra",
    text: "ॐ मुनि मुनि महामुनि शाक्यमुनये स्वाहा",
    transliteration: "OM MUNI MUNI MAHAMUNI SHAKYAMUNIYE SVAHA"
  },
  {
    name: "Medicine Buddha Mantra",
    text: "तद्यथा ॐ भैषज्ये भैषज्ये महाभैषज्ये राज समुद्गते स्वाहा",
    transliteration: "TADYATHA OM BHAISAJYE BHAISAJYE MAHABHAISAJYE RAJA SAMUDGATE SVAHA"
  }
];

// Scene setup
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
camera.position.z = 5;
camera.position.y = 0.5;

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true,
  premultipliedAlpha: false
});
renderer.setSize(350, 350);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setClearColor(0x000000, 0);
container.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xfff5e0, 1);
directionalLight.position.set(3, 5, 5);
scene.add(directionalLight);

const backLight = new THREE.DirectionalLight(0xffcc80, 0.4);
backLight.position.set(-3, -2, -3);
scene.add(backLight);

// Prayer wheel group
const wheelGroup = new THREE.Group();

// Materials
const goldMaterial = new THREE.MeshStandardMaterial({
  color: 0xd4a84b,
  metalness: 0.9,
  roughness: 0.2,
  emissive: 0x3d2810,
  emissiveIntensity: 0.15
});

const redMaterial = new THREE.MeshStandardMaterial({
  color: 0x8b1a1a,
  metalness: 0.3,
  roughness: 0.6,
  emissive: 0x1a0505,
  emissiveIntensity: 0.2
});

// Create canvas texture for prayer text
let currentPrayerIndex = 0;
let cycleCount = 0;
let lastRotation = 0;
const CYCLES_PER_PRAYER = 10;

function createPrayerTexture(prayerIndex) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // Canvas dimensions - wide to wrap around cylinder
  canvas.width = 1024;
  canvas.height = 512;

  // Dark red/maroon background
  ctx.fillStyle = '#6b1515';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add subtle texture/pattern
  ctx.fillStyle = '#5a1010';
  for (let i = 0; i < 50; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const prayer = PRAYERS[prayerIndex];

  // Gold text settings
  ctx.fillStyle = '#ffd700';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Draw the Sanskrit/Devanagari text - larger, centered
  ctx.font = 'bold 48px serif';
  ctx.shadowColor = '#8b6914';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  // Repeat the mantra text to fill the width
  const mantraText = prayer.text;
  const repetitions = 3;
  let fullText = '';
  for (let i = 0; i < repetitions; i++) {
    fullText += mantraText + '  ';
  }

  // Draw mantra in multiple rows
  const rows = 4;
  const rowHeight = canvas.height / (rows + 1);

  for (let row = 0; row < rows; row++) {
    const yPos = rowHeight * (row + 0.8);

    // Alternate between Sanskrit and transliteration
    if (row % 2 === 0) {
      ctx.font = 'bold 42px serif';
      // Scroll the text based on position for variety
      const offset = (row * 50) % canvas.width;
      ctx.fillText(fullText, canvas.width / 2 + offset, yPos);
      ctx.fillText(fullText, canvas.width / 2 + offset - canvas.width, yPos);
    } else {
      ctx.font = 'bold 28px Arial';
      const transText = prayer.transliteration + '   ' + prayer.transliteration + '   ' + prayer.transliteration;
      ctx.fillText(transText, canvas.width / 2, yPos);
    }
  }

  // Add decorative borders
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Inner decorative line
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Create texture from canvas
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;

  return texture;
}

// Create the main cylinder (prayer wheel body)
const cylinderRadius = 0.8;
const cylinderHeight = 1.8;
const cylinderGeometry = new THREE.CylinderGeometry(
  cylinderRadius, cylinderRadius, cylinderHeight, 64, 1, false
);

// Create material with prayer texture
let prayerTexture = createPrayerTexture(currentPrayerIndex);
const cylinderMaterial = new THREE.MeshStandardMaterial({
  map: prayerTexture,
  metalness: 0.2,
  roughness: 0.5,
  emissive: 0x1a0505,
  emissiveIntensity: 0.1
});

const cylinder = new THREE.Mesh(cylinderGeometry, cylinderMaterial);
wheelGroup.add(cylinder);

// Top cap (ornate gold)
const topCapGeometry = new THREE.CylinderGeometry(0.9, 0.85, 0.15, 32);
const topCap = new THREE.Mesh(topCapGeometry, goldMaterial);
topCap.position.y = cylinderHeight / 2 + 0.075;
wheelGroup.add(topCap);

// Top dome
const topDomeGeometry = new THREE.SphereGeometry(0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
const topDome = new THREE.Mesh(topDomeGeometry, goldMaterial);
topDome.position.y = cylinderHeight / 2 + 0.15;
wheelGroup.add(topDome);

// Top finial (small spire)
const finialGeometry = new THREE.ConeGeometry(0.08, 0.25, 16);
const finial = new THREE.Mesh(finialGeometry, goldMaterial);
finial.position.y = cylinderHeight / 2 + 0.5;
wheelGroup.add(finial);

// Bottom cap
const bottomCapGeometry = new THREE.CylinderGeometry(0.85, 0.9, 0.15, 32);
const bottomCap = new THREE.Mesh(bottomCapGeometry, goldMaterial);
bottomCap.position.y = -cylinderHeight / 2 - 0.075;
wheelGroup.add(bottomCap);

// Bottom base
const bottomBaseGeometry = new THREE.CylinderGeometry(0.5, 0.6, 0.1, 32);
const bottomBase = new THREE.Mesh(bottomBaseGeometry, goldMaterial);
bottomBase.position.y = -cylinderHeight / 2 - 0.2;
wheelGroup.add(bottomBase);

// Handle/spindle
const handleGeometry = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 16);
const handle = new THREE.Mesh(handleGeometry, goldMaterial);
handle.position.y = -cylinderHeight / 2 - 0.45;
wheelGroup.add(handle);

// Decorative rings around the cylinder
const ringMaterial = new THREE.MeshStandardMaterial({
  color: 0xd4a84b,
  metalness: 0.95,
  roughness: 0.15,
  emissive: 0x4a3510,
  emissiveIntensity: 0.2
});

const ringPositions = [-0.7, -0.35, 0, 0.35, 0.7];
ringPositions.forEach(yPos => {
  const ringGeometry = new THREE.TorusGeometry(cylinderRadius + 0.02, 0.025, 8, 64);
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = yPos;
  wheelGroup.add(ring);
});

// Add Om symbol embossed on top
const omSymbolCanvas = document.createElement('canvas');
const omCtx = omSymbolCanvas.getContext('2d');
omSymbolCanvas.width = 128;
omSymbolCanvas.height = 128;

omCtx.fillStyle = '#d4a84b';
omCtx.beginPath();
omCtx.arc(64, 64, 60, 0, Math.PI * 2);
omCtx.fill();

omCtx.fillStyle = '#8b1a1a';
omCtx.font = 'bold 72px serif';
omCtx.textAlign = 'center';
omCtx.textBaseline = 'middle';
omCtx.fillText('ॐ', 64, 68);

const omTexture = new THREE.CanvasTexture(omSymbolCanvas);
const omGeometry = new THREE.CircleGeometry(0.25, 32);
const omMaterial = new THREE.MeshStandardMaterial({
  map: omTexture,
  metalness: 0.8,
  roughness: 0.2
});
const omSymbol = new THREE.Mesh(omGeometry, omMaterial);
omSymbol.rotation.x = -Math.PI / 2;
omSymbol.position.y = cylinderHeight / 2 + 0.16;
wheelGroup.add(omSymbol);

// Position the wheel group
wheelGroup.position.y = 0.2;
wheelGroup.rotation.x = 0.15; // Slight tilt for better view
scene.add(wheelGroup);

// Animation variables
const rotationSpeed = 0.03;

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  // Rotate the wheel
  wheelGroup.rotation.y += rotationSpeed;

  // Track complete rotations
  const currentRotation = wheelGroup.rotation.y;
  const fullRotations = Math.floor(currentRotation / (Math.PI * 2));

  if (fullRotations > cycleCount) {
    cycleCount = fullRotations;

    // Check if we should change the prayer
    if (cycleCount > 0 && cycleCount % CYCLES_PER_PRAYER === 0) {
      currentPrayerIndex = (currentPrayerIndex + 1) % PRAYERS.length;

      // Update the texture
      prayerTexture = createPrayerTexture(currentPrayerIndex);
      cylinderMaterial.map = prayerTexture;
      cylinderMaterial.needsUpdate = true;

      console.log(`Prayer changed to: ${PRAYERS[currentPrayerIndex].name} (after ${cycleCount} cycles)`);
    }
  }

  // Rotate the Om symbol with the wheel but keep it facing up
  omSymbol.rotation.z = -wheelGroup.rotation.y;

  renderer.render(scene, camera);
}

animate();

console.log('Prayer Wheel initialized with:', PRAYERS[currentPrayerIndex].name);
console.log('Prayer changes every', CYCLES_PER_PRAYER, 'rotations. Press Escape to exit.');

// IPC for mouse event handling
const { ipcRenderer } = require('electron');

const canvas = renderer.domElement;

canvas.addEventListener('mouseenter', () => {
  ipcRenderer.send('set-ignore-mouse', false);
});

canvas.addEventListener('mouseleave', () => {
  ipcRenderer.send('set-ignore-mouse', true);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    ipcRenderer.send('quit-app');
  }
});
