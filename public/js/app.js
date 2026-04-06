import * as THREE from 'three';

// ─────────────────────────────────────────────
// SOCKET.IO
// ─────────────────────────────────────────────
const socket = io();

socket.on('connect', () => console.log('[socket] connected', socket.id));
socket.on('connect_error', (e) => console.error('[socket] error', e.message));

socket.on('user-count', (n) => {
  document.getElementById('user-count').textContent = `● ${n} online`;
});

const lockedBricks = new Set();
socket.on('perimeter-update', ({ lockedBrickIds }) => {
  lockedBricks.clear();
  lockedBrickIds.forEach(id => lockedBricks.add(id));
});

// ─────────────────────────────────────────────
// RENDERER — fixed 1920×1080, CSS-scaled to fit
// ─────────────────────────────────────────────
const W = 1920, H = 1080;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);

function fitCanvas() {
  const winW = window.innerWidth;
  const winH = window.innerHeight;
  const ar   = W / H;
  let cw, ch;
  if (winW / winH > ar) { ch = winH; cw = winH * ar; }
  else                   { cw = winW; ch = winW / ar; }
  renderer.domElement.style.width  = cw + 'px';
  renderer.domElement.style.height = ch + 'px';
}
fitCanvas();

// ─────────────────────────────────────────────
// SCENE & CAMERA
// ─────────────────────────────────────────────
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
camera.position.set(0, 0, 7);

// ─────────────────────────────────────────────
// LIGHTS
// ─────────────────────────────────────────────
scene.add(new THREE.AmbientLight(0xffffff, 1.8));

const fill = new THREE.DirectionalLight(0xfff5ee, 2.2);
fill.position.set(2, 3, 5);
scene.add(fill);

const rim = new THREE.DirectionalLight(0x8ab4f8, 0.6);
rim.position.set(-3, -2, 4);
scene.add(rim);

// ─────────────────────────────────────────────
// SVG-DERIVED BRICK GRID  (VECTORalignmetbricks.svg)
// Format per row: [yTop, yBot, [[left, right], ...]]
// ─────────────────────────────────────────────
const GRID = [[1.5,60.7,[[0,135.7],[135.7,304.7],[304.7,383.7],[383.7,557],[557,725.4],[725.4,800.2],[800.2,970.3],[970.3,1133.2],[1133.2,1210.5],[1210.5,1384.2],[1384.2,1555.6],[1555.6,1638.4],[1638.4,1816],[1816,1920]]],[60.7,120.3,[[0,96],[96,176.5],[176.5,345],[345,519],[519,596.6],[596.6,762.5],[762.5,932.7],[932.7,1008.5],[1008.5,1174.1],[1174.1,1350.1],[1350.1,1423.7],[1423.7,1555.6],[1555.6,1598.5],[1598.5,1775.4],[1775.4,1856.2],[1856.2,1920]]],[120.3,178.7,[[0,136.5],[136.5,305.6],[305.6,385],[385,558.6],[558.6,726.6],[726.6,801.7],[801.7,971.8],[971.8,1135],[1135,1213],[1213,1386],[1386,1559.6],[1559.6,1640.8],[1640.8,1818.8],[1818.8,1920]]],[178.7,238.1,[[0,96.6],[96.6,176.7],[176.7,346.3],[346.3,519.9],[519.9,598.1],[598.1,763.9],[763.9,933.7],[933.7,1010.3],[1010.3,1175.4],[1175.4,1351.7],[1351.7,1425.8],[1425.8,1600.4],[1600.4,1777.4],[1777.4,1859],[1859,1920]]],[238.1,297.6,[[0,137.3],[137.3,306.4],[306.4,385.3],[385.3,559.9],[559.9,727.7],[727.7,802.8],[802.8,973.5],[973.5,1136],[1136,1214.4],[1214.4,1387.6],[1387.6,1561],[1561,1642.9],[1642.9,1821],[1821,1920]]],[297.6,357.1,[[0,97.2],[97.2,177.1],[177.1,347.2],[347.2,521.1],[521.1,599.5],[599.5,765.3],[765.3,935.1],[935.1,1011],[1011,1176.9],[1176.9,1353.3],[1353.3,1427.9],[1427.9,1602.8],[1602.8,1779.5],[1779.5,1861.4],[1861.4,1920]]],[357.1,416.2,[[0,138],[138,307.7],[307.7,386.7],[386.7,561.2],[561.2,729.6],[729.6,804.4],[804.4,975.1],[975.1,1138.2],[1138.2,1216.2],[1216.2,1390.2],[1390.2,1563.3],[1563.3,1645.1],[1645.1,1823.7],[1823.7,1920]]],[416.2,475.1,[[0,97.6],[97.6,178],[178,347.9],[347.9,522.2],[522.2,600.7],[600.7,766.7],[766.7,936.5],[936.5,1013.5],[1013.5,1178.6],[1178.6,1355.1],[1355.1,1429.9],[1429.9,1605.2],[1605.2,1781.5],[1781.5,1863.7],[1863.7,1920]]],[475.1,534.1,[[0,138.8],[138.8,308.6],[308.6,387.4],[387.4,562],[562,731],[731,805.8],[805.8,976.6],[976.6,1139.9],[1139.9,1218.4],[1218.4,1391.6],[1391.6,1564.7],[1564.7,1648.5],[1648.5,1826.3],[1826.3,1920]]],[534.1,593.3,[[0,98.9],[98.9,178.9],[178.9,349.3],[349.3,523.5],[523.5,602.2],[602.2,768.3],[768.3,938.1],[938.1,1014.6],[1014.6,1179.7],[1179.7,1356.4],[1356.4,1431.8],[1431.8,1606.9],[1606.9,1783.7],[1783.7,1866.5],[1866.5,1920]]],[593.3,653.5,[[0,140],[140,309.4],[309.4,388.5],[388.5,563.1],[563.1,732.4],[732.4,807.4],[807.4,977.9],[977.9,1141.5],[1141.5,1219.8],[1219.8,1393.4],[1393.4,1566.8],[1566.8,1649.1],[1649.1,1828.6],[1828.6,1920]]],[653.5,713.8,[[0,100.1],[100.1,180],[180,350.3],[350.3,524.6],[524.6,603.6],[603.6,769.7],[769.7,939.4],[939.4,1016.5],[1016.5,1181.5],[1181.5,1358.6],[1358.6,1434.7],[1434.7,1609.5],[1609.5,1785.8],[1785.8,1869.1],[1869.1,1920]]],[713.8,773.5,[[0,140.2],[140.2,310.7],[310.7,389.5],[389.5,564.5],[564.5,733.8],[733.8,808.5],[808.5,979.9],[979.9,1143.3],[1143.3,1221.8],[1221.8,1396.3],[1396.3,1569.3],[1569.3,1651.4],[1651.4,1831],[1831,1920]]],[773.5,833.8,[[0,100.2],[100.2,180.2],[180.2,351.1],[351.1,525.8],[525.8,605.1],[605.1,771.3],[771.3,940.9],[940.9,1017.7],[1017.7,1182.8],[1182.8,1360.1],[1360.1,1436.1],[1436.1,1611.8],[1611.8,1788.3],[1788.3,1871.5],[1871.5,1920]]],[833.8,893.6,[[0,141],[141,311.7],[311.7,390.7],[390.7,565.9],[565.9,735],[735,809.8],[809.8,981.5],[981.5,1145.2],[1145.2,1223.4],[1223.4,1397.4],[1397.4,1570.9],[1570.9,1653.2],[1653.2,1833.6],[1833.6,1920]]],[893.6,953.6,[[0,101.2],[101.2,181],[181,351.7],[351.7,526.7],[526.7,605.8],[605.8,772.5],[772.5,942.5],[942.5,1019],[1019,1184.8],[1184.8,1361.9],[1361.9,1438.3],[1438.3,1614.1],[1614.1,1789.8],[1789.8,1874.5],[1874.5,1920]]],[953.6,1013.9,[[0,141.9],[141.9,312.9],[312.9,391.5],[391.5,567.2],[567.2,736.6],[736.6,811.5],[811.5,982.7],[982.7,1146.7],[1146.7,1225.3],[1225.3,1399.1],[1399.1,1573.4],[1573.4,1655.5],[1655.5,1836.2],[1836.2,1920]]],[1013.9,1073.9,[[0,101.9],[101.9,181.5],[181.5,352.8],[352.8,527.9],[527.9,607.4],[607.4,774],[774,943.8],[943.8,1021.1],[1021.1,1186.5],[1186.5,1363.4],[1363.4,1440.3],[1440.3,1616.4],[1616.4,1792.1],[1792.1,1876.6],[1876.6,1920]]]];

const BD    = 0.24;
const CAM_Z = 7;
const FOV   = 55;
const _fovRad = THREE.MathUtils.degToRad(FOV);
const _visH   = 2 * CAM_Z * Math.tan(_fovRad / 2);
const _visW   = _visH * (W / H);

// Convert pixel (1920×1080) → world at z = 0
function px2world(px, py) {
  return [(px / W - 0.5) * _visW, (0.5 - py / H) * _visH];
}

// Camera centred, looking straight at origin
camera.position.set(0, 0, CAM_Z);
camera.lookAt(0, 0, 0);


// ─────────────────────────────────────────────
// LAYER 2 (middle): video — revealed as bricks fall
// ─────────────────────────────────────────────
const videoEl = document.createElement('video');
videoEl.src        = '/video/giant';
videoEl.loop       = true;
videoEl.muted      = true;
videoEl.playsInline = true;
videoEl.autoplay   = true;
videoEl.play().catch(() => {
  document.addEventListener('click', () => videoEl.play(), { once: true });
});

const videoTex = new THREE.VideoTexture(videoEl);
videoTex.colorSpace = THREE.SRGBColorSpace;

// Render video as a screen-space background plate —
// always fills the canvas, never moves with the camera
scene.background = videoTex;

// ─────────────────────────────────────────────
// LAYER 3 (front): shared brick geometry & materials
// ─────────────────────────────────────────────
const brickGeo = new THREE.BoxGeometry(1, 1, BD);

// ─────────────────────────────────────────────
// PROCEDURAL CANVAS TEXTURES & MATERIALS
// ─────────────────────────────────────────────
const MAT_TYPES = ['brick','wood','metal','glass','concrete','asphalt','plastic','photo'];

function makeCanvasTex(type, seed) {
  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d');

  // Deterministic LCG seeded random
  let _s = (seed + 1) * 9301 + 49297;
  function rnd() { _s = (_s * 9301 + 49297) % 233280; return _s / 233280; }
  function rr(a, b) { return a + rnd() * (b - a); }

  switch (type) {
    case 'brick': {
      const hue = rr(8, 22), sat = rr(55, 70), lgt = rr(22, 35);
      ctx.fillStyle = `hsl(${hue},${sat}%,${lgt}%)`;
      ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < 3000; i++) {
        ctx.fillStyle = `hsla(${hue+rr(-8,8)},${sat}%,${lgt+rr(-12,12)}%,${rr(0.25,0.55)})`;
        ctx.beginPath(); ctx.arc(rnd()*S, rnd()*S, rr(0.5,3.5), 0, Math.PI*2); ctx.fill();
      }
      break;
    }
    case 'wood': {
      const hue = rr(22, 35), sat = rr(50, 70), lgt = rr(15, 30);
      ctx.fillStyle = `hsl(${hue},${sat}%,${lgt}%)`;
      ctx.fillRect(0, 0, S, S);
      const ng = Math.floor(rr(10, 22)), off = rnd() * S;
      for (let i = 0; i < ng * 4; i++) {
        const yBase = (i / (ng * 4)) * S * 1.5 - S * 0.25;
        ctx.strokeStyle = `hsla(${hue+rr(0,8)},${sat}%,${lgt+rr(-10,10)}%,${rr(0.3,0.7)})`;
        ctx.lineWidth = rr(1, 4);
        ctx.beginPath();
        for (let x = 0; x <= S; x += 8) {
          const y = yBase + Math.sin((x + off) * 0.04 + rnd()*0.3) * rr(3, 10);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case 'metal': {
      const base = Math.floor(rr(120, 175));
      ctx.fillStyle = `rgb(${base},${base+5},${base+12})`;
      ctx.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += rr(0.8, 2.5)) {
        const b = Math.floor(base + rr(-18, 18));
        ctx.strokeStyle = `rgba(${b},${b+5},${b+12},${rr(0.2,0.5)})`;
        ctx.lineWidth = rr(0.5, 2);
        ctx.beginPath(); ctx.moveTo(0, y+rr(-0.5,0.5)); ctx.lineTo(S, y+rr(-0.5,0.5)); ctx.stroke();
      }
      break;
    }
    case 'glass': {
      const hue = rr(190, 225);
      ctx.fillStyle = `hsl(${hue},65%,52%)`;
      ctx.fillRect(0, 0, S, S);
      const grd = ctx.createLinearGradient(0, 0, S, S);
      grd.addColorStop(0,   `hsla(${hue},80%,82%,0.45)`);
      grd.addColorStop(0.5, `hsla(${hue},60%,48%,0.05)`);
      grd.addColorStop(1,   `hsla(${hue},70%,30%,0.35)`);
      ctx.fillStyle = grd; ctx.fillRect(0, 0, S, S);
      const rx = rr(0.15,0.4), ry = rr(0.08,0.3);
      const grd2 = ctx.createRadialGradient(rx*S, ry*S, 0, rx*S+10, ry*S+10, S*0.45);
      grd2.addColorStop(0, 'rgba(255,255,255,0.72)');
      grd2.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grd2; ctx.fillRect(0, 0, S, S);
      break;
    }
    case 'concrete': {
      const base = Math.floor(rr(88, 140));
      ctx.fillStyle = `rgb(${base},${base-2},${base-6})`;
      ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < 2800; i++) {
        const b = Math.floor(base + rr(-30, 30));
        ctx.fillStyle = `rgba(${b},${b-2},${b-5},${rr(0.25,0.6)})`;
        ctx.beginPath(); ctx.arc(rnd()*S, rnd()*S, rr(0.4,3), 0, Math.PI*2); ctx.fill();
      }
      break;
    }
    case 'asphalt': {
      const base = Math.floor(rr(20, 42));
      ctx.fillStyle = `rgb(${base},${base},${Math.max(0,base-4)})`;
      ctx.fillRect(0, 0, S, S);
      for (let i = 0; i < 2200; i++) {
        const b = Math.floor(base + rr(0, 50));
        ctx.fillStyle = `rgba(${b},${b},${Math.max(0,b-3)},${rr(0.35,0.65)})`;
        ctx.beginPath(); ctx.arc(rnd()*S, rnd()*S, rr(0.4,2.2), 0, Math.PI*2); ctx.fill();
      }
      break;
    }
    case 'plastic': {
      const hue = rnd() * 360, sat = rr(65, 90), lgt = rr(38, 58);
      ctx.fillStyle = `hsl(${hue},${sat}%,${lgt}%)`;
      ctx.fillRect(0, 0, S, S);
      const grd = ctx.createRadialGradient(S*0.35, S*0.22, 0, S*0.5, S*0.5, S*0.7);
      grd.addColorStop(0,   `hsla(${hue},${sat}%,${lgt+28}%,0.65)`);
      grd.addColorStop(0.5, `hsla(${hue},${sat}%,${lgt+10}%,0.1)`);
      grd.addColorStop(1,   `hsla(${hue},${sat}%,${lgt-10}%,0)`);
      ctx.fillStyle = grd; ctx.fillRect(0, 0, S, S);
      break;
    }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const MAT_PROPS = {
  brick:    { roughness: .97, metalness: 0   },
  concrete: { roughness: .98, metalness: 0   },
  wood:     { roughness: .94, metalness: 0   },
  metal:    { roughness: .65, metalness: .92 },
  glass:    { roughness: .45, metalness: .04, transparent: true, opacity: 0.90 },
  asphalt:  { roughness: .99, metalness: 0   },
  plastic:  { roughness: .72, metalness: 0   },
  photo:    { roughness: .85, metalness: 0   },
};

// Pre-generate a pool of 12 materials per type
const POOL_SIZE = 12;
const MAT_POOL = {};
MAT_TYPES.filter(t => t !== 'photo').forEach((type, ti) => {
  MAT_POOL[type] = Array.from({ length: POOL_SIZE }, (_, i) => {
    const tex = makeCanvasTex(type, ti * 1000 + i * 137 + 1);
    return new THREE.MeshStandardMaterial({ ...MAT_PROPS[type], map: tex });
  });
});

// Photo material pool — one material per image file
const PHOTO_FILES = [
  'IMG_1448.jpeg','IMG_1449.jpeg','IMG_1450.PNG','IMG_1451.PNG',
  'IMG_7238.jpeg','IMG_7242.JPG','IMG_7245.JPG'
];
const _photoLoader = new THREE.TextureLoader();
MAT_POOL['photo'] = PHOTO_FILES.map(file => {
  const tex = _photoLoader.load(`/images/${file}`);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ ...MAT_PROPS['photo'], map: tex });
});

// ─────────────────────────────────────────────
// WHITE-ZONE MASK  (interactive bricks vs dark frame)
// Even rows: cols 1–7, Odd rows: cols 1–8
// ─────────────────────────────────────────────
function isWhite(col, row) {
  if (col === 0) return false;
  return row % 2 === 0 ? col <= 7 : col <= 8;
}

const darkMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

// ─────────────────────────────────────────────
// BUILD BRICK GRID
// ─────────────────────────────────────────────
const brickGroup  = new THREE.Group();
scene.add(brickGroup);

const bricks      = {};
const brickMeshes = [];              // only white bricks — raycaster targets

for (let row = 0; row < GRID.length; row++) {
  const [yTop, yBot, cells] = GRID[row];
  const yCenterPx = (yTop + yBot) / 2;
  const cellHPx   = yBot - yTop;
  const worldH    = (cellHPx / H) * _visH;

  for (let col = 0; col < cells.length; col++) {
    const [l, r] = cells[col];
    const xCenterPx = (l + r) / 2;
    const cellWPx   = r - l;
    const worldW    = (cellWPx / W) * _visW;

    const [wx, wy] = px2world(xCenterPx, yCenterPx);
    const id = `${col}_${row}`;
    const white = isWhite(col, row);

    const _mt   = white ? MAT_TYPES[Math.floor(Math.random() * MAT_TYPES.length)] : 'dark';
    const _pool = white ? MAT_POOL[_mt] : null;
    const mat   = white ? _pool[Math.floor(Math.random() * _pool.length)] : darkMat;
    const mesh  = new THREE.Mesh(brickGeo, mat);
    mesh.scale.set(worldW, worldH, 1);
    mesh.position.set(wx, wy, 0);
    mesh.userData.brickId = id;
    brickGroup.add(mesh);

    bricks[id] = { id, mesh, baseX: wx, baseY: wy, x: wx, y: wy,
                   baseScaleX: worldW, baseScaleY: worldH,
                   dark: !white,
                   fallen: false, animating: false, matType: _mt };
    if (white) brickMeshes.push(mesh);
  }
}

// ─────────────────────────────────────────────
// ANIMATIONS
// ─────────────────────────────────────────────
function fallBrick(brick) {
  if (brick.fallen || brick.animating) return;
  brick.fallen    = true;
  brick.animating = true;

  const { mesh, x, y } = brick;
  const spin = Math.random() < 0.5 ? 1 : -1;

  const dur = 1.0 + Math.random() * 0.45;

  // Horizontal + forward: initial push that bleeds off, like a knocked object
  gsap.to(mesh.position, {
    z: 1.1 + Math.random() * 1.2,
    x: x + (Math.random() - 0.5) * 1.4,
    duration: dur,
    ease: 'power1.out',
  });

  // Vertical: gravity — slow start, accelerates hard
  gsap.to(mesh.position, {
    y: y - 22,
    duration: dur,
    ease: 'power3.in',
    onComplete() {
      mesh.visible = false;
      mesh.position.set(x, y, 0);
      mesh.rotation.set(0, 0, 0);
      brick.animating = false;
    },
  });

  // Tumble: constant angular velocity the whole way down (no easing = realistic spin)
  gsap.to(mesh.rotation, {
    x: spin * Math.PI * (1.8 + Math.random() * 1.4),
    y: (Math.random() - 0.5) * Math.PI * 1.0,
    z: (Math.random() - 0.5) * Math.PI * 1.8,
    duration: dur,
    ease: 'none',
  });
}

function returnBrick(brick) {
  brick.animating = true;
  const { mesh, x, y } = brick;

  mesh.position.set(x, y, -8);
  mesh.rotation.set(0, 0, 0);
  mesh.visible = true;

  gsap.to(mesh.position, {
    z:        0,
    duration: 0.72,
    ease:     'back.out(1.6)',
    onComplete() {
      brick.fallen    = false;
      brick.animating = false;
    },
  });
}

// ─────────────────────────────────────────────
// SOCKET.IO EVENTS
// ─────────────────────────────────────────────
socket.on('init-state', (state) => {
  for (const [id, data] of Object.entries(state)) {
    if (data.fallen && bricks[id] && !bricks[id].dark) {
      bricks[id].fallen       = true;
      bricks[id].mesh.visible = false;
    }
  }
});

socket.on('group-fall', ({ brickIds }) => {
  brickIds.forEach((id, i) => {
    const b = bricks[id];
    if (b && !b.dark) setTimeout(() => fallBrick(b), i === 0 ? 0 : Math.random() * 260);
  });
});

socket.on('group-return', ({ brickIds }) => {
  const newType = MAT_TYPES[Math.floor(Math.random() * MAT_TYPES.length)];
  const pool = MAT_POOL[newType];
  brickIds.forEach(id => {
    const b = bricks[id];
    if (!b || b.dark) return;
    b.mesh.material = pool[Math.floor(Math.random() * pool.length)];
    b.matType = newType;
    returnBrick(b);
  });
});

// ─────────────────────────────────────────────
// INPUT — mouse & touch (uses canvas rect for letterbox-safe coords)
// ─────────────────────────────────────────────
const raycaster = new THREE.Raycaster();
const pointer   = new THREE.Vector2();

function onInteract(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.set(
     ((clientX - rect.left) / rect.width)  * 2 - 1,
    -((clientY - rect.top)  / rect.height) * 2 + 1
  );
  raycaster.setFromCamera(pointer, camera);

  const visible = brickMeshes.filter(m => m.visible);
  const hit     = raycaster.intersectObjects(visible, false)[0];

  console.log('[click]', { pointer: pointer.toArray(), visibleCount: visible.length, hit: !!hit });

  if (hit) {
    const id    = hit.object.userData.brickId;
    const brick = bricks[id];
    console.log('[hit]', id, { fallen: brick?.fallen, animating: brick?.animating });
    if (brick && !brick.dark && !brick.fallen && !brick.animating && !lockedBricks.has(id)) {
      socket.emit('brick-click', { brickId: id, material: brick.matType });
      console.log('[emit] brick-click', id, brick.matType);
    }
  }
}

renderer.domElement.addEventListener('click', (e) => {
  onInteract(e.clientX, e.clientY);
});

renderer.domElement.addEventListener('touchend', (e) => {
  e.preventDefault();
  const t = e.changedTouches[0];
  onInteract(t.clientX, t.clientY);
}, { passive: false });

// ─────────────────────────────────────────────
// RENDER LOOP
// ─────────────────────────────────────────────
(function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}());

// ─────────────────────────────────────────────
// RESIZE — only re-fit CSS, renderer stays 1920×1080
// ─────────────────────────────────────────────
window.addEventListener('resize', fitCanvas);

// ─────────────────────────────────────────────
// DEBUG PANEL
// ─────────────────────────────────────────────
const debugPanel  = document.getElementById('debug-panel');
const debugToggle = document.getElementById('debug-toggle');
const debugClose  = document.getElementById('debug-close');

debugToggle.addEventListener('click', () => debugPanel.classList.toggle('open'));
debugClose.addEventListener('click',  () => debugPanel.classList.remove('open'));

// Stats — online count fed from existing socket event
socket.on('user-count', (n) => {
  document.getElementById('db-online').textContent = n;
});

// Latency ping/pong
function pingLatency() {
  const t0 = Date.now();
  socket.emit('latency-ping');
  socket.once('latency-pong', () => {
    document.getElementById('db-latency').textContent = `${Date.now() - t0} ms`;
  });
}
pingLatency();
setInterval(pingLatency, 3000);

// ── Global color state (applied on top of per-material)
const globalColorState = { b: 1 };

// ── Per-material color state { h:0-360, s:0-1, b:0.1-2.5 }
const matColorState = {};
MAT_TYPES.forEach(t => { matColorState[t] = { h: 0, s: 0, b: 1 }; });
let activeMatType = MAT_TYPES[0];

function applyMatColor(type) {
  const { h, s, b } = matColorState[type];
  const totalB = b * globalColorState.b;
  // Lerp white→pure hue by saturation, then scale by brightness
  const hueCol = new THREE.Color().setHSL(h / 360, 1.0, 0.5);
  const tint   = new THREE.Color(1, 1, 1).lerp(hueCol, s).multiplyScalar(totalB);
  MAT_POOL[type].forEach(mat => mat.color.copy(tint));
}

function applyAllMats() {
  MAT_TYPES.forEach(t => applyMatColor(t));
}

const dbHue = document.getElementById('db-hue');
const dbSat = document.getElementById('db-sat');
const dbBri = document.getElementById('db-bri');

function syncSlidersToMat(type) {
  const st = matColorState[type];
  dbHue.value = st.h;
  dbSat.value = Math.round(st.s * 100);
  dbBri.value = Math.round(st.b * 100);
  document.getElementById('db-hue-val').textContent = `${st.h}°`;
  document.getElementById('db-sat-val').textContent = `${Math.round(st.s * 100)}%`;
  document.getElementById('db-bri-val').textContent = `${Math.round(st.b * 100)}%`;
}

document.querySelectorAll('.mat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeMatType = btn.dataset.mat;
    syncSlidersToMat(activeMatType);
  });
});

dbHue.addEventListener('input', () => {
  matColorState[activeMatType].h = parseInt(dbHue.value);
  document.getElementById('db-hue-val').textContent = `${dbHue.value}°`;
  applyMatColor(activeMatType);
});
dbSat.addEventListener('input', () => {
  matColorState[activeMatType].s = parseInt(dbSat.value) / 100;
  document.getElementById('db-sat-val').textContent = `${dbSat.value}%`;
  applyMatColor(activeMatType);
});
dbBri.addEventListener('input', () => {
  matColorState[activeMatType].b = parseInt(dbBri.value) / 100;
  document.getElementById('db-bri-val').textContent = `${dbBri.value}%`;
  applyMatColor(activeMatType);
});

// ── Reposition all bricks using current scale + gap
let currentScale = 1.0;
let currentGap   = 0; // expansion factor (0 = SVG-exact)

function repositionBricks() {
  const s  = currentScale;
  const gf = 1 + currentGap;              // gap → uniform expand from centre
  for (const brick of Object.values(bricks)) {
    brick.mesh.scale.set(brick.baseScaleX * s, brick.baseScaleY * s, 1);
    const newX = brick.baseX * gf;
    const newY = brick.baseY * gf;
    brick.x = newX;
    brick.y = newY;
    if (!brick.fallen && !brick.animating) {
      gsap.to(brick.mesh.position, { x: newX, y: newY, duration: 0.35, ease: 'power2.out' });
    } else {
      brick.mesh.position.x = newX;
      brick.mesh.position.y = newY;
    }
  }
}

const dbScale = document.getElementById('db-scale');
dbScale.addEventListener('input', () => {
  currentScale = parseFloat(dbScale.value);
  document.getElementById('db-scale-val').textContent = currentScale.toFixed(2);
  repositionBricks();
});

const dbGap = document.getElementById('db-gap');
dbGap.addEventListener('input', () => {
  currentGap = parseFloat(dbGap.value);
  document.getElementById('db-gap-val').textContent = currentGap.toFixed(3);
  repositionBricks();
});

const dbRot = document.getElementById('db-rot');
dbRot.addEventListener('input', () => {
  const deg = parseFloat(dbRot.value);
  document.getElementById('db-rot-val').textContent = `${deg}°`;
  brickGroup.rotation.x = deg * Math.PI / 180;
});

// ── Background: video toggle + white value
const bgColor = new THREE.Color(0, 0, 0);

document.getElementById('db-novideo').addEventListener('change', (e) => {
  scene.background = e.target.checked ? bgColor : videoTex;
});

const dbBgval = document.getElementById('db-bgval');
dbBgval.addEventListener('input', () => {
  const v = parseInt(dbBgval.value) / 100;
  bgColor.setScalar(v);
  document.getElementById('db-bgval-val').textContent = `${dbBgval.value}%`;
});

// ── Global: all-materials brightness + screen brightness
const dbGbri   = document.getElementById('db-gbri');
const dbScreen = document.getElementById('db-screen');

dbGbri.addEventListener('input', () => {
  globalColorState.b = parseInt(dbGbri.value) / 100;
  document.getElementById('db-gbri-val').textContent = `${dbGbri.value}%`;
  applyAllMats();
});

dbScreen.addEventListener('input', () => {
  renderer.domElement.style.filter = `brightness(${parseInt(dbScreen.value) / 100})`;
  document.getElementById('db-screen-val').textContent = `${dbScreen.value}%`;
});

// ── Scale preview — vertical column, one brick per scale step (largest→smallest)
const N_SCALE_STEPS = 10;
const SCALE_COL_MIN = 0.3;
const SCALE_COL_MAX = 1.8;

const scaleGroup = new THREE.Group();
scene.add(scaleGroup);
scaleGroup.visible = false;

let scaleColMeshes = [];
let scalePreviewEnabled = false;
let scalePreviewMat = 'brick';

function buildScaleColumn() {
  scaleColMeshes.forEach(m => scaleGroup.remove(m));
  scaleColMeshes = [];

  const spacing = _visH / N_SCALE_STEPS;
  const pool    = MAT_POOL[scalePreviewMat];

  // Typical brick world dimensions (avg from SVG grid)
  const typW = (_visW / W) * 170;   // ~170px wide
  const typH = (_visH / H) * 59;    // ~59px tall

  for (let i = 0; i < N_SCALE_STEPS; i++) {
    const t     = i / (N_SCALE_STEPS - 1);                    // 0 = top, 1 = bottom
    const scale = SCALE_COL_MAX - t * (SCALE_COL_MAX - SCALE_COL_MIN);
    const y     = (_visH / 2) - (i + 0.5) * spacing;

    const mesh = new THREE.Mesh(brickGeo, pool[Math.floor(Math.random() * pool.length)]);
    mesh.scale.set(typW * scale, typH * scale, 1);
    mesh.position.set(0, y, 0);
    scaleGroup.add(mesh);
    scaleColMeshes.push(mesh);
  }
}

document.getElementById('db-accent').addEventListener('change', (e) => {
  scalePreviewEnabled = e.target.checked;
  if (scalePreviewEnabled) {
    brickGroup.visible = false;
    buildScaleColumn();
    scaleGroup.visible = true;
  } else {
    scaleGroup.visible = false;
    brickGroup.visible = true;
  }
});

document.querySelectorAll('[data-accent-mat]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-accent-mat]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    scalePreviewMat = btn.dataset.accentMat;
    if (scalePreviewEnabled) buildScaleColumn();
  });
});

// ── X-offset — slide brick group left/right
const dbXoff = document.getElementById('db-xoff');
dbXoff.addEventListener('input', () => {
  const v = parseFloat(dbXoff.value);
  document.getElementById('db-xoff-val').textContent = v.toFixed(2);
  brickGroup.position.x = v;
});
