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
    text: "ॐ भैषज्ये भैषज्ये महाभैषज्ये स्वाहा",
    transliteration: "OM BHAISAJYE BHAISAJYE MAHABHAISAJYE SVAHA"
  },
  {
    name: "Amitabha Mantra",
    text: "ॐ अमिताभ ह्रीः",
    transliteration: "OM AMITABHA HRIH"
  },
  {
    name: "Vajrasattva Mantra",
    text: "ॐ वज्रसत्त्व हूँ",
    transliteration: "OM VAJRASATTVA HUM"
  }
];

const NUM_WHEELS = 8;
const CYCLES_PER_PRAYER = 10;

// Scene setup
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

// Camera setup for 2x4 grid
const camera = new THREE.PerspectiveCamera(45, 750 / 520, 0.1, 1000);
camera.position.z = 9;
camera.position.y = 0;

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true,
  premultipliedAlpha: false
});
renderer.setSize(750, 520);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setClearColor(0x000000, 0);
container.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xfff5e0, 1);
directionalLight.position.set(3, 5, 8);
scene.add(directionalLight);

const backLight = new THREE.DirectionalLight(0xffcc80, 0.3);
backLight.position.set(-3, -2, -5);
scene.add(backLight);

// Main group for everything
const mainGroup = new THREE.Group();

// Materials
const goldMaterial = new THREE.MeshStandardMaterial({
  color: 0xd4a84b,
  metalness: 0.9,
  roughness: 0.2,
  emissive: 0x3d2810,
  emissiveIntensity: 0.15
});

const darkWoodMaterial = new THREE.MeshStandardMaterial({
  color: 0x4a3728,
  metalness: 0.1,
  roughness: 0.8,
  emissive: 0x1a0f0a,
  emissiveIntensity: 0.1
});

const bracketMaterial = new THREE.MeshStandardMaterial({
  color: 0x8b7355,
  metalness: 0.3,
  roughness: 0.6
});

// Create prayer texture for a wheel (same size as original prayerwheel)
function createPrayerTexture(prayerIndex) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = 1024;
  canvas.height = 512;

  // Dark red/maroon background
  ctx.fillStyle = '#6b1515';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle texture
  ctx.fillStyle = '#5a1010';
  for (let i = 0; i < 50; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const prayer = PRAYERS[prayerIndex % PRAYERS.length];

  // Gold text
  ctx.fillStyle = '#ffd700';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#8b6914';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  // Draw mantra in rows - single repetition per row
  const rows = 4;
  const rowHeight = canvas.height / (rows + 1);

  for (let row = 0; row < rows; row++) {
    const yPos = rowHeight * (row + 0.8);

    if (row % 2 === 0) {
      ctx.font = 'bold 42px serif';
      ctx.fillText(prayer.text, canvas.width / 2, yPos);
    } else {
      ctx.font = 'bold 28px Arial';
      ctx.fillText(prayer.transliteration, canvas.width / 2, yPos);
    }
  }

  // Decorative borders
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;

  return texture;
}

// Create a single prayer wheel
function createPrayerWheel(prayerIndex) {
  const wheelGroup = new THREE.Group();

  // Original dimensions
  const cylinderRadius = 0.8;
  const cylinderHeight = 1.8;

  // Main cylinder with prayer texture
  const cylinderGeometry = new THREE.CylinderGeometry(
    cylinderRadius, cylinderRadius, cylinderHeight, 64, 1, false
  );

  const prayerTexture = createPrayerTexture(prayerIndex);
  const cylinderMaterial = new THREE.MeshStandardMaterial({
    map: prayerTexture,
    metalness: 0.2,
    roughness: 0.5,
    emissive: 0x1a0505,
    emissiveIntensity: 0.1
  });

  const cylinder = new THREE.Mesh(cylinderGeometry, cylinderMaterial);
  wheelGroup.add(cylinder);

  // Store for texture updates
  wheelGroup.userData.cylinderMaterial = cylinderMaterial;
  wheelGroup.userData.currentPrayer = prayerIndex;
  wheelGroup.userData.cycleCount = 0;

  // Top cap
  const topCapGeometry = new THREE.CylinderGeometry(0.9, 0.85, 0.15, 32);
  const topCap = new THREE.Mesh(topCapGeometry, goldMaterial);
  topCap.position.y = cylinderHeight / 2 + 0.075;
  wheelGroup.add(topCap);

  // Top dome
  const topDomeGeometry = new THREE.SphereGeometry(0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const topDome = new THREE.Mesh(topDomeGeometry, goldMaterial);
  topDome.position.y = cylinderHeight / 2 + 0.15;
  wheelGroup.add(topDome);

  // Top finial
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

  // Spindle (connects to bar)
  const spindleGeometry = new THREE.CylinderGeometry(0.06, 0.06, 0.4, 12);
  const spindle = new THREE.Mesh(spindleGeometry, goldMaterial);
  spindle.position.y = -cylinderHeight / 2 - 0.45;
  wheelGroup.add(spindle);

  // Decorative rings
  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4a84b,
    metalness: 0.95,
    roughness: 0.15,
    emissive: 0x4a3510,
    emissiveIntensity: 0.2
  });

  [-0.7, -0.35, 0, 0.35, 0.7].forEach(yPos => {
    const ringGeometry = new THREE.TorusGeometry(cylinderRadius + 0.02, 0.025, 8, 64);
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = yPos;
    wheelGroup.add(ring);
  });

  // Om symbol on top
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
  wheelGroup.userData.omSymbol = omSymbol;

  return wheelGroup;
}

// Create the horizontal bar in the middle
const barLength = 7.5;
const barGeometry = new THREE.BoxGeometry(barLength, 0.2, 0.25);
const bar = new THREE.Mesh(barGeometry, darkWoodMaterial);
bar.position.y = 0; // Bar in the middle
mainGroup.add(bar);

// Decorative end caps for the bar
const endCapGeometry = new THREE.SphereGeometry(0.18, 16, 16);
const leftEndCap = new THREE.Mesh(endCapGeometry, goldMaterial);
leftEndCap.position.set(-barLength / 2, 0, 0);
mainGroup.add(leftEndCap);

const rightEndCap = new THREE.Mesh(endCapGeometry, goldMaterial);
rightEndCap.position.set(barLength / 2, 0, 0);
mainGroup.add(rightEndCap);

// Create 8 prayer wheels: 4 on top, 4 on bottom
const wheels = [];
const wheelSpacing = 1.9; // Horizontal spacing
const topRowY = 1.7; // Top row above bar
const bottomRowY = -1.7; // Bottom row below bar
const startX = -2.85; // Starting X position

// Top row - wheels sit on top of bar (spindle goes down to bar)
for (let i = 0; i < 4; i++) {
  const wheel = createPrayerWheel(i);
  const xPos = startX + i * wheelSpacing;
  wheel.position.x = xPos;
  wheel.position.y = topRowY;

  // Clockwise rotation (negative speed), slowed by 33%
  wheel.userData.rotationSpeed = -(0.02 + Math.random() * 0.01);
  wheel.userData.rotationOffset = Math.random() * Math.PI * 2;
  wheel.rotation.y = wheel.userData.rotationOffset;

  // Bracket connecting to bar
  const bracketGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8);
  const bracket = new THREE.Mesh(bracketGeometry, bracketMaterial);
  bracket.position.set(xPos, 0.35, 0);
  mainGroup.add(bracket);

  wheels.push(wheel);
  mainGroup.add(wheel);
}

// Bottom row - wheels hang below bar (no flip, same orientation as top)
for (let i = 0; i < 4; i++) {
  const wheel = createPrayerWheel(i + 4);
  const xPos = startX + i * wheelSpacing;
  wheel.position.x = xPos;
  wheel.position.y = bottomRowY;

  // No flip - keep same orientation as top row

  // Clockwise rotation (negative speed), slowed by 33%
  wheel.userData.rotationSpeed = -(0.02 + Math.random() * 0.01);
  wheel.userData.rotationOffset = Math.random() * Math.PI * 2;
  wheel.rotation.y = wheel.userData.rotationOffset;

  // Bracket connecting to bar
  const bracketGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8);
  const bracket = new THREE.Mesh(bracketGeometry, bracketMaterial);
  bracket.position.set(xPos, -0.35, 0);

  wheels.push(wheel);
  mainGroup.add(wheel);
}

// Slight tilt for better 3D view
mainGroup.rotation.x = 0.1;
scene.add(mainGroup);

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  // Rotate each wheel
  wheels.forEach((wheel, index) => {
    const prevRotation = wheel.rotation.y;
    wheel.rotation.y += wheel.userData.rotationSpeed;

    // Track complete rotations
    const prevFullRotations = Math.floor(prevRotation / (Math.PI * 2));
    const currentFullRotations = Math.floor(wheel.rotation.y / (Math.PI * 2));

    if (currentFullRotations > prevFullRotations) {
      wheel.userData.cycleCount++;

      // Check if we should change the prayer
      if (wheel.userData.cycleCount % CYCLES_PER_PRAYER === 0) {
        wheel.userData.currentPrayer = (wheel.userData.currentPrayer + 1) % PRAYERS.length;

        // Update texture
        const newTexture = createPrayerTexture(wheel.userData.currentPrayer);
        wheel.userData.cylinderMaterial.map = newTexture;
        wheel.userData.cylinderMaterial.needsUpdate = true;
      }
    }

    // Keep Om symbol facing up
    if (wheel.userData.omSymbol) {
      wheel.userData.omSymbol.rotation.z = -wheel.rotation.y;
    }
  });

  renderer.render(scene, camera);
}

animate();

console.log('Prayer Wheel Bar initialized with', NUM_WHEELS, 'wheels (2 rows of 4).');
console.log('Drag the bar to move. Press Escape to exit.');

// IPC for dragging
const { ipcRenderer } = require('electron');

let isDragging = false;

container.addEventListener('mousedown', (e) => {
  isDragging = true;
  ipcRenderer.send('start-drag', { x: e.screenX, y: e.screenY });
  container.style.cursor = 'grabbing';
});

document.addEventListener('mousemove', (e) => {
  if (isDragging) {
    ipcRenderer.send('drag-move', { x: e.screenX, y: e.screenY });
  }
});

document.addEventListener('mouseup', () => {
  if (isDragging) {
    isDragging = false;
    ipcRenderer.send('end-drag');
    container.style.cursor = 'grab';
  }
});

// Speed control (1-0 keys = 10 speed levels)
let speedLevel = 3; // Default to level 3
const baseSpeed = 0.02;
const baseVariation = 0.01;

function updateWheelSpeeds(level) {
  // Level 1-10: 0.2x, 0.4x, 0.6x, 0.8x, 1x, 2x, 3x, 4x, 5x, 6x
  const speedMultipliers = [0.2, 0.4, 0.6, 0.8, 1, 2, 3, 4, 5, 6];
  const multiplier = speedMultipliers[level - 1];

  wheels.forEach(wheel => {
    const sign = wheel.userData.rotationSpeed < 0 ? -1 : 1;
    const randomFactor = Math.random() * baseVariation;
    wheel.userData.rotationSpeed = sign * (baseSpeed + randomFactor) * multiplier;
  });
  console.log('Speed set to level', level, '(' + multiplier + 'x)');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    ipcRenderer.send('quit-app');
  }

  // Speed control with number keys 1-9 and 0
  if (e.key >= '1' && e.key <= '9') {
    speedLevel = parseInt(e.key);
    updateWheelSpeeds(speedLevel);
  } else if (e.key === '0') {
    speedLevel = 10;
    updateWheelSpeeds(speedLevel);
  }
});
