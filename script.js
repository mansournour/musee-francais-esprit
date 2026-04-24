// ═══════════════════════════════════════════════════════════
//  MUSÉE VIRTUEL DES ODD  —  Professional 3D Edition
// ═══════════════════════════════════════════════════════════

// ── Renderer ────────────────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// ── Scène ────────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf7f5f0);
scene.fog = new THREE.Fog(0xf7f5f0, 45, 110);

// ── Caméra ───────────────────────────────────────────────────
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 150);
camera.position.set(0, 1.72, 0);

const loader = new THREE.TextureLoader();

// ═══════════════════════════════════════════════════════════
//  MATÉRIAUX PREMIUM
// ═══════════════════════════════════════════════════════════

// Marbre blanc (murs) - finition galerie
function marbleMat(color = 0xf3ede6) {
  return new THREE.MeshStandardMaterial({
    color, roughness: 0.32, metalness: 0.02
  });
}

// Marbre sol (damier coloré) - finition raffinée
function makeFloorTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  const size = 64;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#9a7054" : "#b0895f";
      ctx.fillRect(x * size, y * size, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

const floorMat = new THREE.MeshStandardMaterial({
  map: makeFloorTexture(), roughness: 0.18, metalness: 0.05
});

// Or (cadres, moulures) - finition premium
const goldMat = new THREE.MeshStandardMaterial({ 
  color: 0xd4af37, roughness: 0.25, metalness: 0.85 
});

// ═══════════════════════════════════════════════════════════
//  ARCHITECTURE
// ═══════════════════════════════════════════════════════════

const ROOM = 26;   // demi-taille musée
const H    = 7;    // hauteur murs
const MID  = H / 2;

// Sol
const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM*2, ROOM*2), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Plafond
const ceilTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f5f0e8";
  ctx.fillRect(0, 0, 512, 512);
  // caissons
  ctx.strokeStyle = "rgba(180,160,120,0.4)"; ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(i * 128, 0); ctx.lineTo(i * 128, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * 128); ctx.lineTo(512, i * 128); ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4);
  return t;
})();
const ceil = new THREE.Mesh(
  new THREE.PlaneGeometry(ROOM*2, ROOM*2),
  new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.9 })
);
ceil.rotation.x = Math.PI / 2; ceil.position.y = H;
scene.add(ceil);

// Murs helper
function addWall(x, y, z, w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat || marbleMat());
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  scene.add(m); return m;
}

// Murs extérieurs
const wm = marbleMat(0xf5f5dc);
addWall(0,    MID, -ROOM, ROOM*2, H, 0.4, wm);
addWall(0,    MID,  ROOM, ROOM*2, H, 0.4, wm);
addWall(-ROOM,MID,  0,   0.4,    H, ROOM*2, wm);
addWall( ROOM,MID,  0,   0.4,    H, ROOM*2, wm);

// Murs intérieurs — 4 salles avec couloirs (ouvertures de 12u)
const iw = marbleMat(0xf5f5dc); // beige
// Séparateur vertical (avec ouvertures haut/bas)
addWall(-6, MID, -14, 0.4, H, 20, iw);
addWall(-6, MID,  14, 0.4, H, 20, iw);
addWall( 6, MID, -14, 0.4, H, 20, iw);
addWall( 6, MID,  14, 0.4, H, 20, iw);
// Séparateur horizontal
addWall(-14, MID, -6, 20, H, 0.4, iw);
addWall( 14, MID, -6, 20, H, 0.4, iw);
addWall(-14, MID,  6, 20, H, 0.4, iw);
addWall( 14, MID,  6, 20, H, 0.4, iw);

// Linteaux au-dessus des ouvertures
function lintel(x, y, z, w, d) {
  addWall(x, H - 0.6, z, w, 1.2, d, iw);
}
lintel(0, 0, -6, 12, 0.4);
lintel(0, 0,  6, 12, 0.4);
lintel(-6, 0, 0, 0.4, 12);
lintel( 6, 0, 0, 0.4, 12);

// ── Portes des salles ──────────────────────────────────────────
function addDoor(x, z, ry = 0) {
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(2, H - 0.2, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.8 })
  );
  door.position.set(x, MID, z);
  door.rotation.y = 0;
  door.castShadow = true; door.receiveShadow = true;
  door.userData = { open: false, initialRy: ry };
  scene.add(door);
  // Poignée
  const handle = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xc0c0c0, metalness: 0.8 })
  );
  handle.position.set(x + 0.8, 1.2, z + 0.06);
  scene.add(handle);
}

// Portes pour chaque salle
addDoor(-12, -6, -Math.PI/2); // ODD 4, ouverte vers la gauche
addDoor( 12, -6,  Math.PI/2); // ODD 5, ouverte vers la droite
addDoor(-12,  6, -Math.PI/2); // ODD 10, ouverte vers la gauche
addDoor( 12,  6,  Math.PI/2); // ODD 16, ouverte vers la droite

// ── Colonnes ─────────────────────────────────────────────────
function column(x, z) {
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, H - 1.2, 16),
    new THREE.MeshStandardMaterial({ color: 0xf0ebe0, roughness: 0.3, metalness: 0.05 })
  );
  shaft.position.set(x, (H - 1.2) / 2 + 0.2, z);
  shaft.castShadow = true; shaft.receiveShadow = true;
  scene.add(shaft);

  // Base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.2, 0.7),
    new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.4 })
  );
  base.position.set(x, 0.1, z); scene.add(base);

  // Chapiteau
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.3, 0.75),
    new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.4 })
  );
  cap.position.set(x, H - 0.75, z); scene.add(cap);

  // Anneau doré
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.04, 8, 24),
    goldMat
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(x, H - 1.1, z); scene.add(ring);
}

// Colonnes aux intersections et entrées
[[-12, -12], [12, -12], [-12, 12], [12, 12],
 [-12, 0], [12, 0], [0, -12], [0, 12]].forEach(([x, z]) => column(x, z));

// ── Moulures dorées (plinthes) ────────────────────────────────
function goldenMolding(x, y, z, w, d) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.15, d), goldMat);
  m.position.set(x, y, z); scene.add(m);
}
// Plinthes basses
goldenMolding(0, 0.08, -ROOM + 0.3, ROOM*2, 0.1);
goldenMolding(0, 0.08,  ROOM - 0.3, ROOM*2, 0.1);
goldenMolding(-ROOM + 0.3, 0.08, 0, 0.1, ROOM*2);
goldenMolding( ROOM - 0.3, 0.08, 0, 0.1, ROOM*2);
// Corniche haute
goldenMolding(0, H - 0.1, -ROOM + 0.3, ROOM*2, 0.1);
goldenMolding(0, H - 0.1,  ROOM - 0.3, ROOM*2, 0.1);
goldenMolding(-ROOM + 0.3, H - 0.1, 0, 0.1, ROOM*2);
goldenMolding( ROOM - 0.3, H - 0.1, 0, 0.1, ROOM*2);

// ── Bancs de musée ────────────────────────────────────────────
function museumBench(x, z, ry = 0) {
  const g = new THREE.Group();
  // Assise
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.12, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x5a3a1a, roughness: 0.7 })
  );
  seat.position.y = 0.46; g.add(seat);
  // Dossier
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.5, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x5a3a1a, roughness: 0.7 })
  );
  back.position.set(0, 0.75, -0.31); g.add(back);
  // Pieds
  [[-1.3, 0.3], [1.3, 0.3]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.46, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x3a2010, roughness: 0.6 })
    );
    leg.position.set(lx, 0.23, 0); g.add(leg);
  });
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  g.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  scene.add(g);
}

museumBench(-18, -18); museumBench(18, -18);
museumBench(-18,  18); museumBench(18,  18);
museumBench(0, -18, Math.PI / 2); museumBench(0, 18, Math.PI / 2);

// ── Piédestaux (sculptures) ───────────────────────────────────
function pedestal(x, z, color = 0xe0d8c8) {
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.1, 0.9),
    new THREE.MeshStandardMaterial({ color, roughness: 0.4 })
  );
  base.position.set(x, 0.55, z);
  base.castShadow = true; base.receiveShadow = true;
  scene.add(base);

  // Moulure dorée
  const ring2 = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.06, 1.0), goldMat
  );
  ring2.position.set(x, 1.13, z); scene.add(ring2);

  // Sphère décorative
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xd4c090, roughness: 0.2, metalness: 0.6 })
  );
  sphere.position.set(x, 1.45, z);
  sphere.castShadow = true; scene.add(sphere);
}

pedestal(-20, -20); pedestal(20, -20);
pedestal(-20,  20); pedestal(20,  20);

// ── Panneau d'entrée 3D ───────────────────────────────────────
function makeEntranceSign() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 256;
  const ctx = c.getContext("2d");

  // Fond dégradé coloré
  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, "#1a3a6c");
  grad.addColorStop(0.5, "#2a5a9a");
  grad.addColorStop(1, "#1a3a6c");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 256);

  // Bordure jaune
  ctx.strokeStyle = "#f9ca24"; ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 1008, 240);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 62px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("L'art comme miroir des luttes humaines", 512, 100);

  ctx.fillStyle = "#f9ca24";
  ctx.font = "italic 32px Georgia, serif";
  ctx.fillText("Liberté · Éducation · Justice · Résistance", 512, 160);

  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "28px Georgia, serif";
  ctx.fillText("Musée Virtuel des ODD", 512, 210);

  const tex = new THREE.CanvasTexture(c);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(10, 2.5, 0.15),
    [
      new THREE.MeshStandardMaterial({ color: 0x1a1208 }),
      new THREE.MeshStandardMaterial({ color: 0x1a1208 }),
      new THREE.MeshStandardMaterial({ color: 0x1a1208 }),
      new THREE.MeshStandardMaterial({ color: 0x1a1208 }),
      new THREE.MeshStandardMaterial({ map: tex }),
      new THREE.MeshStandardMaterial({ color: 0x1a1208 }),
    ]
  );
  sign.position.set(0, 5, ROOM - 0.5);
  sign.castShadow = true;
  scene.add(sign);

  // Cadre doré autour
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 2.9, 0.08), goldMat
  );
  frame.position.set(0, 5, ROOM - 0.42);
  scene.add(frame);
}
makeEntranceSign();

// ═══════════════════════════════════════════════════════════
//  DÉCORATIONS — couloir central + salles
// ═══════════════════════════════════════════════════════════

// ── Banderoles suspendues dans le couloir central ─────────────
function makeBanner(text, color, x, z, ry = 0) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 200;
  const ctx = c.getContext("2d");
  ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 200);
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.fillRect(0, 0, 512, 8); ctx.fillRect(0, 192, 512, 8);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 52px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(text, 256, 120);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 1.1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide })
  );
  mesh.position.set(x, H - 0.8, z);
  mesh.rotation.y = ry;
  scene.add(mesh);
  // Fil de suspension
  const wire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.6, 4),
    new THREE.MeshStandardMaterial({ color: 0xc8a84b })
  );
  wire.position.set(x, H - 0.25, z);
  scene.add(wire);
}

// Banderoles dans le couloir central
makeBanner("ODD 4 · Éducation",   "#c0202a",  0, -6);
makeBanner("ODD 5 · Égalité",     "#ef402b",  0,  0);
makeBanner("ODD 10 · Inégalités", "#dd1367",  0,  6);
makeBanner("ODD 16 · Paix",       "#02558b", -6,  0, Math.PI/2);
makeBanner("ODD 16 · Paix",       "#02558b",  6,  0, Math.PI/2);

// ── Bandes colorées sur les murs intérieurs du couloir ────────
function corridorStripe(x, z, w, d, color) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.08, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.6 })
  );
  m.position.set(x, 1.2, z); scene.add(m);
  const m2 = m.clone();
  m2.position.set(x, 2.8, z); scene.add(m2);
  const m3 = m.clone();
  m3.position.set(x, 4.4, z); scene.add(m3);
}

// Bandes horizontales colorées sur les murs séparateurs
corridorStripe(-6, -14, 0.06, 20, 0xc0202a);
corridorStripe( 6, -14, 0.06, 20, 0xc0202a);
corridorStripe(-6,  14, 0.06, 20, 0xdd1367);
corridorStripe( 6,  14, 0.06, 20, 0xdd1367);
corridorStripe(-14, -6, 20, 0.06, 0xef402b);
corridorStripe( 14, -6, 20, 0.06, 0xef402b);
corridorStripe(-14,  6, 20, 0.06, 0x02558b);
corridorStripe( 14,  6, 20, 0.06, 0x02558b);

// ── Sol coloré par salle (bandes de couleur au sol) ───────────
function floorAccent(x, z, w, d, color) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.1 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.01, z);
  scene.add(m);
}

// Bande de couleur au sol près des murs de chaque salle
floorAccent(-18, -18, 14, 1.2, 0xc0202a); // ODD 4
floorAccent( 18, -18, 14, 1.2, 0xef402b); // ODD 5
floorAccent(-18,  18, 14, 1.2, 0xdd1367); // ODD 10
floorAccent( 18,  18, 14, 1.2, 0x02558b); // ODD 16

// ── Plantes décoratives (cylindres verts) ─────────────────────
function plant(x, z) {
  // Pot
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.2, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: 0xc8a84b, roughness: 0.6 })
  );
  pot.position.set(x, 0.2, z); scene.add(pot);
  // Tige
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x2d5a1b })
  );
  stem.position.set(x, 0.8, z); scene.add(stem);
  // Feuillage
  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x3a7d2c, roughness: 0.8 })
  );
  leaves.position.set(x, 1.4, z); scene.add(leaves);
  // 2e boule
  const leaves2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x4a9d3c, roughness: 0.8 })
  );
  leaves2.position.set(x + 0.3, 1.7, z); scene.add(leaves2);
}

// Plantes aux coins du couloir central
plant(-3, -3); plant(3, -3);
plant(-3,  3); plant(3,  3);
// Plantes aux entrées des salles
plant(-20, -24); plant(-16, -24);
plant( 16, -24); plant( 20, -24);
plant(-20,  24); plant(-16,  24);
plant( 16,  24); plant( 20,  24);

// ── Murs d'accent colorés par salle ──────────────────────────
// ODD 4 Éducation — rouge foncé
addWall(-ROOM+0.25, MID, -18, 0.1, H, 14, new THREE.MeshStandardMaterial({ color: 0xc0202a, roughness: 0.6 }));
// ODD 5 Égalité — rouge-orange
addWall( ROOM-0.25, MID, -18, 0.1, H, 14, new THREE.MeshStandardMaterial({ color: 0xef402b, roughness: 0.6 }));
// ODD 10 Inégalités — rose magenta
addWall(-ROOM+0.25, MID,  18, 0.1, H, 14, new THREE.MeshStandardMaterial({ color: 0xdd1367, roughness: 0.6 }));
// ODD 16 Paix — bleu foncé
addWall( ROOM-0.25, MID,  18, 0.1, H, 14, new THREE.MeshStandardMaterial({ color: 0x02558b, roughness: 0.6 }));

// Murs du fond colorés (même palette)
addWall(-18, MID, -ROOM+0.25, 14, H, 0.1, new THREE.MeshStandardMaterial({ color: 0xc0202a, roughness: 0.6 }));
addWall( 18, MID, -ROOM+0.25, 14, H, 0.1, new THREE.MeshStandardMaterial({ color: 0xef402b, roughness: 0.6 }));
addWall(-18, MID,  ROOM-0.25, 14, H, 0.1, new THREE.MeshStandardMaterial({ color: 0xdd1367, roughness: 0.6 }));
addWall( 18, MID,  ROOM-0.25, 14, H, 0.1, new THREE.MeshStandardMaterial({ color: 0x02558b, roughness: 0.6 }));

// Lumières colorées d'ambiance par salle
function roomLight(x, z, color, intensity = 1.5) {
  const l = new THREE.PointLight(color, intensity, 22);
  l.position.set(x, 3.5, z);
  scene.add(l);
}
roomLight(-18, -18, 0xc0202a); // rouge ODD 4
roomLight( 18, -18, 0xef402b); // rouge-orange ODD 5
roomLight(-18,  18, 0xdd1367); // magenta ODD 10
roomLight( 18,  18, 0x02558b); // bleu ODD 16

// ═══════════════════════════════════════════════════════════
//  LUMIÈRES PROFESSIONNELLES ET ARTISTIQUES
// ═══════════════════════════════════════════════════════════

// Lumière ambiante premium (rendu galerie d'art)
scene.add(new THREE.AmbientLight(0xffffff, 2.8));

// Lumière directionnelle principale avec meilleure qualité
const skyLight = new THREE.DirectionalLight(0xffffff, 2.0);
skyLight.position.set(8, 12, 6);
skyLight.shadow.mapSize.set(2048, 2048);
skyLight.shadow.camera.far = 100;
scene.add(skyLight);

// Spots de plafond (lustres)
function ceilSpot(x, z) {
  const light = new THREE.SpotLight(0xffffff, 5, 25, Math.PI / 4, 0.3, 1);
  light.position.set(x, H - 0.3, z);
  light.target.position.set(x, 0, z);
  light.castShadow = true;
  light.shadow.mapSize.set(512, 512);
  scene.add(light); scene.add(light.target);

  // Lustre décoratif
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfffde0, emissive: 0xfffde0, emissiveIntensity: 3 })
  );
  bulb.position.set(x, H - 0.3, z); scene.add(bulb);
}

// Spots dans chaque salle
[[-18,-18],[18,-18],[-18,18],[18,18],
 [-18,0],[18,0],[0,-18],[0,18],[0,0]].forEach(([x,z]) => ceilSpot(x, z));

// ═══════════════════════════════════════════════════════════
//  DONNÉES DES ŒUVRES
// ═══════════════════════════════════════════════════════════

const artworks = [
  // ── ODD 4 — Éducation (salle haut-gauche)
  // Œuvre 1 : The Village School (fichier local ODD4.jpg)
  {
    id:"village-school",
    title:"The Village School",
    artist:"Jan Steen, 1670",
    odd:4, oddLabel:"ODD 4 – Éducation de qualité", oddColor:"#c0202a",
    image:"ODD4.jpg",
    desc:"Scène de classe animée où un maître peine à gérer des élèves dissipés. L'œuvre illustre le rôle central de l'école dans la communauté, tout en soulignant que l'accès au savoir reste inégal selon l'origine sociale.",
    descShort:"Œuvre 1 — Jan Steen (1670)\nScène de classe animée, accès inégal au savoir.",
    message:"L'éducation reflète le niveau d'égalité et de développement d'une société.",
    question:"Comment l'accès à l'éducation a-t-il changé depuis le XVIIe siècle ?",
    pos:[-ROOM+0.3, 3.2, -22], rot:[0, Math.PI/2, 0], size:[4.0, 3.0]
  },
  // Œuvre 2 : La Leçon d'écriture (fichier local odd4 (2).jpg)
  {
    id:"lecon-ecriture",
    title:"La Leçon d'écriture",
    artist:"Honoré Daumier, XIXe s.",
    odd:4, oddLabel:"ODD 4 – Éducation de qualité", oddColor:"#c0202a",
    image:"odd4b.jpg",
    desc:"Un maître guide ses élèves dans l'apprentissage de l'écriture. Ce geste simple mais puissant rappelle qu'au XIXe siècle, accéder au savoir était un privilège — et non un droit. Daumier nous invite à réfléchir sur l'éducation comme clé de l'émancipation sociale.",
    descShort:"Œuvre 2 — Daumier (XIXe s.)\nAccéder au savoir était un privilège, pas un droit.",
    message:"L'éducation est la clé de l'émancipation sociale.",
    question:"Qui avait accès à l'éducation dans le passé ? Qui en est exclu aujourd'hui ?",
    pos:[-ROOM+0.3, 3.2, -13], rot:[0, Math.PI/2, 0], size:[4.0, 3.0]
  },

  // ── ODD 5 — Égalité (salle haut-droite x≈18, z≈-18)
  // Œuvre 1 : Judith Beheading Holofernes — Artemisia Gentileschi
  {
    id:"judith",
    title:"Judith Beheading Holofernes",
    artist:"Artemisia Gentileschi, 1612–1613",
    odd:5, oddLabel:"ODD 5 – Égalité entre les sexes", oddColor:"#ef402b",
    image:"ODD51.jpg",
    desc:"Artemisia Gentileschi peint une femme puissante qui se défend contre l'oppression. Au XVIIe siècle, cette œuvre est un acte de résistance : une femme artiste représente une héroïne qui triomphe de la violence masculine.",
    descShort:"Œuvre 1 — Gentileschi (1612)\nFemme puissante qui se défend → lutte contre l'oppression.",
    message:"L'art peut être un acte de résistance contre l'oppression.",
    question:"Comment les femmes artistes ont-elles utilisé l'art pour s'exprimer et résister ?",
    pos:[14, 3.2, -ROOM+0.3], rot:[0, 0, 0], size:[4.0, 3.0]
  },
  // Œuvre 2 : Portrait de Michelle Obama — Amy Sherald
  {
    id:"michelle-obama",
    title:"Portrait de Michelle Obama",
    artist:"Amy Sherald, 2018",
    odd:5, oddLabel:"ODD 5 – Égalité entre les sexes", oddColor:"#ef402b",
    image:"odd52.jpg",
    desc:"Amy Sherald représente Michelle Obama avec dignité et modernité. Ce portrait symbolise la réussite féminine, l'empowerment et la place des femmes noires dans les sphères du pouvoir au XXIe siècle.",
    descShort:"Œuvre 2 — Amy Sherald (2018)\nFemme moderne, réussite, empowerment.",
    message:"La représentation des femmes dans l'art montre l'évolution de leur place dans la société.",
    question:"Quels droits les femmes ont-elles encore à conquérir aujourd'hui ?",
    pos:[22, 3.2, -ROOM+0.3], rot:[0, 0, 0], size:[4.0, 3.0]
  },

  // ── ODD 10 — Inégalités (salle bas-gauche x≈-18, z≈18)
  // Œuvre 1 : Banksy — Girl with Balloon
  {
    id:"banksy",
    title:"Sweep It Under The Carpet",
    artist:"Banksy, années 2000–2020",
    odd:10, oddLabel:"ODD 10 – Inégalités réduites", oddColor:"#dd1367",
    image:"odd10a.jpg",
    desc:"Banksy critique les inégalités sociales à travers ses graffitis engagés. Son œuvre parle de pauvreté, d'injustice et dénonce une société moderne encore profondément inégale.",
    descShort:"Œuvre 1 — Banksy (XXIe s.)\nCritique des inégalités sociales, pauvreté et injustice.",
    message:"La société moderne est encore marquée par les inégalités.",
    question:"Comment l'art de rue peut-il dénoncer les injustices sociales ?",
    pos:[-ROOM+0.3, 3.2, 15], rot:[0, Math.PI/2, 0], size:[4.0, 3.0]
  },
  // Œuvre 2 : Jean-François Millet — The Gleaners
  {
    id:"gleaners",
    title:"The Gleaners (Les Glaneuses)",
    artist:"Jean-François Millet, 1857",
    odd:10, oddLabel:"ODD 10 – Inégalités réduites", oddColor:"#dd1367",
    image:"odd101.jpg",
    desc:"Des femmes pauvres ramassent les restes de la récolte dans un champ, pendant que les riches possèdent les terres. Millet montre avec force les inégalités entre classes sociales au XIXe siècle.",
    descShort:"Œuvre 2 — Millet (1857)\nFemmes pauvres glanant les restes — les riches possèdent tout.",
    message:"Les inégalités économiques existent depuis des siècles et persistent aujourd'hui.",
    question:"Qu'est-ce qui a changé dans les inégalités entre riches et pauvres depuis 1857 ?",
    pos:[-ROOM+0.3, 3.2, 22], rot:[0, Math.PI/2, 0], size:[4.0, 3.0]
  },

  // ── ODD 16 — Paix (salle bas-droite x≈18, z≈18)
  // Œuvre 1 : Guernica — Pablo Picasso
  {
    id:"guernica",
    title:"Guernica",
    artist:"Pablo Picasso, 1937",
    odd:16, oddLabel:"ODD 16 – Paix, justice et institutions", oddColor:"#02558b",
    image:"guernica.jpg",
    videoLink: "guernica.mp4",
    desc:"Guernica dénonce le bombardement de la ville basque de Guernica en 1937. Picasso représente la souffrance des civils, la brutalité de la guerre et l'urgence de la paix. Une œuvre universelle contre toute forme de violence.",
    descShort:"Œuvre 1 — Picasso (1937)\nLa guerre détruit les vies et doit être évitée.",
    message:"La guerre détruit les vies et doit être évitée.",
    question:"Comment l'art peut-il contribuer à la paix dans le monde ?",
    pos:[25.5, 3.2, ROOM-7], rot:[0, 4.7, 0], size:[7.5, 3.0]
  },
  // Œuvre 2 : The Third of May 1808 — Francisco Goya
  {
    id:"third-of-may",
    title:"The Third of May 1808",
    artist:"Francisco Goya, 1814",
    odd:16, oddLabel:"ODD 16 – Paix, justice et institutions", oddColor:"#02558b",
    image:"odd162.jpg",
    desc:"Goya représente l'exécution de civils espagnols par les soldats napoléoniens. L'œuvre dénonce l'abus de pouvoir, la violence d'État et l'injustice. Un cri contre l'oppression qui résonne encore aujourd'hui.",
    descShort:"Œuvre 2 — Goya (1814)\nL'abus de pouvoir crée des injustices.",
    message:"L'abus de pouvoir crée des injustices que l'art doit dénoncer.",
    question:"Comment les institutions peuvent-elles protéger les citoyens contre l'abus de pouvoir ?",
    pos:[22, 3.2, ROOM-0.3], rot:[0, Math.PI, 0], size:[4.5, 3.0]
  }
];

// ── Panneaux muraux ODD : icône + phrase inspirante ───────────
const oddWallPanels = [];

oddWallPanels.forEach(({ file, color, phrase, author, pos, rot }) => {
  const normal = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(...rot));

  // ── Fond du panneau mural (toute la hauteur) ──
  const bgCanvas = document.createElement("canvas");
  bgCanvas.width = 512; bgCanvas.height = 900;
  const bgCtx = bgCanvas.getContext("2d");

  // Fond coloré dégradé
  const grad = bgCtx.createLinearGradient(0, 0, 0, 900);
  grad.addColorStop(0, color);
  grad.addColorStop(1, shadeColor(color, -40));
  bgCtx.fillStyle = grad;
  bgCtx.fillRect(0, 0, 512, 900);

  // Bande décorative dorée en haut
  bgCtx.fillStyle = "#f9ca24";
  bgCtx.fillRect(0, 0, 512, 8);
  bgCtx.fillRect(0, 892, 512, 8);

  // Ligne verticale décorative gauche
  bgCtx.fillStyle = "rgba(255,255,255,0.15)";
  bgCtx.fillRect(0, 0, 6, 900);
  bgCtx.fillRect(506, 0, 6, 900);

  // Phrase principale
  bgCtx.fillStyle = "#ffffff";
  bgCtx.font = "italic bold 42px Georgia, serif";
  bgCtx.textAlign = "center";
  const lines = phrase.split("\n");
  lines.forEach((line, i) => {
    bgCtx.fillText(line, 256, 560 + i * 58);
  });

  // Auteur
  bgCtx.fillStyle = "rgba(255,255,255,0.7)";
  bgCtx.font = "32px Georgia, serif";
  bgCtx.fillText(author, 256, 560 + lines.length * 58 + 30);

  // Ligne séparatrice
  bgCtx.strokeStyle = "rgba(255,255,255,0.3)";
  bgCtx.lineWidth = 1;
  bgCtx.beginPath();
  bgCtx.moveTo(80, 530); bgCtx.lineTo(432, 530);
  bgCtx.stroke();

  const bgTex = new THREE.CanvasTexture(bgCanvas);

  // Panneau fond
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 7),
    new THREE.MeshStandardMaterial({ map: bgTex, roughness: 0.7 })
  );
  const panelPos = new THREE.Vector3(...pos);
  panelPos.addScaledVector(normal, 0.05);
  panel.position.copy(panelPos);
  panel.rotation.set(...rot);
  scene.add(panel);

  // ── Icône ODD (carré en haut du panneau) ──
  const iconMat = new THREE.MeshBasicMaterial({ color: 0xdddddd });
  const icon = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    iconMat
  );
  const iconPos = new THREE.Vector3(...pos);
  iconPos.y += 1.5;
  iconPos.addScaledVector(normal, 0.12);
  icon.position.copy(iconPos);
  icon.rotation.set(...rot);
  scene.add(icon);

  loader.load(file, (iconTex) => {
    iconTex.colorSpace = THREE.SRGBColorSpace;
    iconMat.map = iconTex;
    iconMat.color.set(0xffffff);
    iconMat.needsUpdate = true;
  });

  // Cadre doré autour de l'icône
  const iconFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.45, 3.45, 0.06),
    goldMat
  );
  const framePos = new THREE.Vector3(...pos);
  framePos.y += 1.5;
  framePos.addScaledVector(normal, 0.04);
  iconFrame.position.copy(framePos);
  iconFrame.rotation.set(...rot);
  scene.add(iconFrame);

  // Spot dédié sur ce panneau
  const spotPos2 = new THREE.Vector3(...pos);
  spotPos2.y = H - 0.5;
  spotPos2.addScaledVector(normal, -2);
  const panelSpot = new THREE.SpotLight(0xffffff, 3, 12, Math.PI / 7, 0.5, 1.5);
  panelSpot.position.copy(spotPos2);
  panelSpot.target.position.set(...pos);
  scene.add(panelSpot); scene.add(panelSpot.target);
});

// Utilitaire : assombrir une couleur hex
function shadeColor(hex, amount) {
  const num = parseInt(hex.replace("#",""), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (num & 0xff) + amount));
  return `rgb(${r},${g},${b})`;
}

// ═══════════════════════════════════════════════════════════
//  TABLEAUX AVEC SPOTS DÉDIÉS
// ═══════════════════════════════════════════════════════════

const paintingMeshes = [];

artworks.forEach(art => {
  const [px, py, pz] = art.pos;
  const [rx, ry, rz] = art.rot;
  const [sw, sh] = art.size;
  const normal = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(rx, ry, rz));

  // ── Fin cadre blanc (juste un liseré fin) ──
  const frameMesh = new THREE.Mesh(
    new THREE.BoxGeometry(sw + 0.14, sh + 0.14, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })
  );
  frameMesh.position.set(px, py, pz);
  frameMesh.rotation.set(rx, ry, rz);
  scene.add(frameMesh);

  // ── Image directement sur le mur ──
  const paintMat = new THREE.MeshBasicMaterial({ color: 0xeeeeee });
  const painting = new THREE.Mesh(
    new THREE.PlaneGeometry(sw, sh),
    paintMat
  );
  painting.position.set(px, py, pz);
  painting.position.addScaledVector(normal, 0.06);
  painting.rotation.set(rx, ry, rz);
  scene.add(painting);
  paintingMeshes.push({ mesh: painting, data: art });

  // Charger la texture
  loader.load(
    art.image,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      paintMat.map = tex;
      paintMat.color.set(0xffffff);
      paintMat.needsUpdate = true;
    },
    undefined,
    () => {
      // fallback coloré si image échoue
      const fc = document.createElement("canvas");
      fc.width = 512; fc.height = 400;
      const fctx = fc.getContext("2d");
      fctx.fillStyle = art.oddColor; fctx.fillRect(0, 0, 512, 400);
      fctx.fillStyle = "#fff";
      fctx.font = "bold 32px Georgia"; fctx.textAlign = "center";
      fctx.fillText(art.title, 256, 180);
      fctx.font = "italic 24px Georgia";
      fctx.fillText(art.artist, 256, 230);
      paintMat.map = new THREE.CanvasTexture(fc);
      paintMat.color.set(0xffffff);
      paintMat.needsUpdate = true;
    }
  );

  // ── Spot dédié sur le tableau ──
  const spotPos = new THREE.Vector3(px, H - 0.5, pz).addScaledVector(normal, -1.5);
  const spot = new THREE.SpotLight(0xffffff, 6, 14, Math.PI / 7, 0.4, 1.5);
  spot.position.copy(spotPos);
  spot.target.position.set(px, py, pz);
  spot.castShadow = false;
  scene.add(spot); scene.add(spot.target);

  // Petite ampoule visible
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 6, 6),
    new THREE.MeshStandardMaterial({ emissive: 0xfff8e8, emissiveIntensity: 3 })
  );
  bulb.position.copy(spotPos); scene.add(bulb);

  // ── Étiquette sous le tableau (titre + description courte) ──
  const lc = document.createElement("canvas");
  lc.width = 640; lc.height = 180;
  const lctx = lc.getContext("2d");

  // Fond blanc avec ombre légère
  lctx.fillStyle = "rgba(255,255,255,0.98)"; lctx.fillRect(0, 0, 640, 180);
  // Barre couleur ODD en haut
  lctx.fillStyle = art.oddColor; lctx.fillRect(0, 0, 640, 7);

  // Titre
  lctx.fillStyle = "#111";
  lctx.font = "bold 30px Georgia, serif"; lctx.textAlign = "left";
  lctx.fillText(art.title, 20, 46);

  // Artiste en couleur ODD
  lctx.fillStyle = art.oddColor;
  lctx.font = "italic 22px Georgia, serif";
  lctx.fillText(art.artist, 20, 74);

  // Ligne séparatrice
  lctx.strokeStyle = "#eee"; lctx.lineWidth = 1;
  lctx.beginPath(); lctx.moveTo(20, 88); lctx.lineTo(620, 88); lctx.stroke();

  // Description courte (word-wrap, 2 lignes max)
  const shortDesc = art.descShort || art.desc;
lctx.fillStyle = "#111";
  lctx.font = "19px Inter, sans-serif";
  // Handle \n in descShort
  const descLines = shortDesc.split("\n");
  let dy = 112;
  for (const dline of descLines) {
    const words = dline.split(" ");
    let line = "";
    for (const word of words) {
      const test = line + word + " ";
      if (lctx.measureText(test).width > 600 && line !== "") {
        lctx.fillText(line.trim(), 20, dy); dy += 26; line = word + " ";
        if (dy > 168) { lctx.fillText("...", 20, dy); break; }
      } else { line = test; }
    }
    if (dy <= 168) { lctx.fillText(line.trim(), 20, dy); dy += 26; }
  }

  const ltex = new THREE.CanvasTexture(lc);
  const labelH = 0.9;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(sw + 0.4, labelH),
    new THREE.MeshBasicMaterial({ map: ltex, transparent: true })
  );
  const labelPos = new THREE.Vector3(px, py - sh / 2 - labelH / 2 - 0.12, pz).addScaledVector(normal, 0.12);
  label.position.copy(labelPos);
  label.rotation.set(rx, ry, rz);
  scene.add(label);
});

// ═══════════════════════════════════════════════════════════
//  ÉCRAN VIDÉO — Salle ODD 4 (mur intérieur)
// ═══════════════════════════════════════════════════════════

// Crée un élément <video> HTML caché, joue une vidéo YouTube via iframe dans une texture
// On utilise une texture canvas animée avec un message "▶ Vidéo" car WebGL ne peut pas
// lire directement YouTube — on ouvre la vidéo dans un overlay HTML au clic

const videoData = {
  title: "L'éducation pour tous — ODD 4",
  subtitle: "Objectif de Développement Durable n°4",
  videoFile: "odd4.mp4",
  desc: "Les 10 cibles de l'ODD 4 expliquées en animation par les Nations Unies — pour comprendre ce que signifie concrètement une éducation de qualité pour tous.",
  pos: [-18, 3.0, -12.3],
  rot: [0, 0, 0],
  size: [4.5, 3.0]
};

// ── PANNEAU 1 : Citations — mur du fond salle ODD 4 ───────────
(function buildQuotePanel() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 600;
  const ctx = c.getContext("2d");

  // Fond blanc pur
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1024, 600);

  // Barre rouge épaisse en haut et bas
  ctx.fillStyle = "#c0202a";
  ctx.fillRect(0, 0, 1024, 16);
  ctx.fillRect(0, 584, 1024, 16);

  // Citation 1 — rouge vif, grande taille
  ctx.fillStyle = "#c0202a";
  ctx.font = "italic bold 54px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("« L'éducation reflète le niveau", 512, 110);
  ctx.fillText("d'égalité et de développement", 512, 175);
  ctx.fillText("d'une société. »", 512, 240);

  // Ligne séparatrice visible
  ctx.strokeStyle = "#cccccc";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(80, 278); ctx.lineTo(944, 278); ctx.stroke();

  // Citation 2 — noir foncé, bien lisible
  ctx.fillStyle = "#1a1a1a";
  ctx.font = "italic 42px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("« Quand une école ouvre ses portes,", 512, 360);
  ctx.fillText("une prison ferme les siennes. »", 512, 415);

  // Auteur — rouge foncé
  ctx.fillStyle = "#c0202a";
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillText("— Victor Hugo", 512, 470);

  const tex = new THREE.CanvasTexture(c);
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 4.0),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  panel.position.set(-18, 3.8, -ROOM + 0.35);
  panel.rotation.set(0, 0, 0);
  scene.add(panel);

  const border = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 4.2, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xc0202a, roughness: 0.8 })
  );
  border.position.set(-18, 3.8, -ROOM + 0.28);
  scene.add(border);

  const sp = new THREE.SpotLight(0xffffff, 3, 12, Math.PI / 6, 0.3);
  sp.position.set(-18, H - 0.3, -ROOM + 5);
  sp.target.position.set(-18, 3.8, -ROOM + 0.35);
  scene.add(sp); scene.add(sp.target);
})();

// ── PANNEAU 2 : Statistiques — mur séparateur intérieur ───────
(function buildStatsPanel() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 900;
  const ctx = c.getContext("2d");

  // Fond blanc pur
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1024, 900);

  // Barre rouge épaisse en haut
  ctx.fillStyle = "#c0202a";
  ctx.fillRect(0, 0, 1024, 20);
  ctx.fillRect(0, 880, 1024, 20);

  // Titre CHIFFRES CLÉS — noir foncé, bien visible
  ctx.fillStyle = "#111111";
  ctx.font = "bold 52px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CHIFFRES CLÉS", 512, 90);

  // Ligne sous le titre
  ctx.fillStyle = "#c0202a";
  ctx.fillRect(312, 108, 400, 6);

  // Stat 1 — rouge
  drawStatCard(ctx, "300M", "enfants n'ont pas accès\nà une éducation de base", "UNESCO, 2023", 180, "#c0202a");

  // Stat 2 — bleu foncé
  drawStatCard(ctx, "+50%", "de revenus en plus pour chaque\nannée d'éducation supplémentaire", "Banque mondiale", 460, "#02558b");

  // Stat 3 — vert foncé
  drawStatCard(ctx, "2030", "Échéance ONU pour une éducation\néquitable et inclusive pour tous", "Objectifs ODD", 740, "#1a7a40");

  const tex = new THREE.CanvasTexture(c);
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 4.8),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  panel.position.set(-12.25, 3.5, -18);
  panel.rotation.set(0, -Math.PI / 2, 0);
  scene.add(panel);

  const border = new THREE.Mesh(
    new THREE.BoxGeometry(5.7, 5.0, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xc0202a, roughness: 0.8 })
  );
  border.position.set(-12.18, 3.5, -18);
  border.rotation.set(0, -Math.PI / 2, 0);
  scene.add(border);

  const sp2 = new THREE.SpotLight(0xffffff, 3, 12, Math.PI / 6, 0.3);
  sp2.position.set(-16, H - 0.3, -18);
  sp2.target.position.set(-12.25, 3.5, -18);
  scene.add(sp2); scene.add(sp2.target);
})();

function drawStatCard(ctx, number, text, source, y, color) {
  // Fond de la carte — blanc avec légère ombre
  ctx.fillStyle = "#f8f8f8";
  ctx.shadowColor = "rgba(0,0,0,0.12)";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.roundRect(50, y, 924, 200, 10);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Barre couleur à gauche
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(50, y, 12, 200, [10, 0, 0, 10]);
  ctx.fill();

  // Grand chiffre — couleur vive
  ctx.fillStyle = color;
  ctx.font = "bold 88px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(number, 90, y + 130);

  // Texte description — NOIR foncé
  ctx.fillStyle = "#111111";
  ctx.font = "bold 28px Arial, sans-serif";
  const lines = text.split("\n");
  lines.forEach((line, i) => ctx.fillText(line, 310, y + 70 + i * 44));

  // Source — gris foncé lisible
  ctx.fillStyle = "#555555";
  ctx.font = "italic 24px Arial, sans-serif";
  ctx.fillText("— " + source, 310, y + 165);
}

// ── Logo ODD 4 — dessiné sur canvas, à côté de la vidéo ───────
(function buildODD4LogoPanel() {
  const x = -13, y = 3.2, z = -12.3;

  // Dessiner le logo ODD 4 sur canvas (fallback garanti)
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const ctx = c.getContext("2d");

  // Fond rouge ODD 4
  ctx.fillStyle = "#c0202a";
  ctx.fillRect(0, 0, 512, 512);

  // Chiffre "4" grand blanc
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 220px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("4", 40, 220);

  // Texte "ÉDUCATION DE QUALITÉ"
  ctx.font = "bold 52px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("ÉDUCATION", 40, 310);
  ctx.fillText("DE QUALITÉ", 40, 375);

  // Icône livre (simple)
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 8;
  // Livre gauche
  ctx.beginPath();
  ctx.moveTo(280, 380); ctx.lineTo(280, 460);
  ctx.lineTo(380, 440); ctx.lineTo(380, 360);
  ctx.lineTo(280, 380);
  ctx.stroke();
  // Livre droite
  ctx.beginPath();
  ctx.moveTo(280, 380); ctx.lineTo(280, 460);
  ctx.lineTo(180, 440); ctx.lineTo(180, 360);
  ctx.lineTo(280, 380);
  ctx.stroke();
  // Crayon
  ctx.beginPath();
  ctx.moveTo(400, 340); ctx.lineTo(420, 460);
  ctx.lineWidth = 6; ctx.stroke();

  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });

  // Essayer de charger le vrai fichier par-dessus
  loader.load("ODD4.png", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    mat.map = t;
    mat.needsUpdate = true;
  });

  const logo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), mat);
  logo.position.set(x, y, z + 0.06);
  scene.add(logo);

  // Cadre doré
  const border = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 3.4, 0.04), goldMat
  );
  border.position.set(x, y, z);
  scene.add(border);

  // Spot
  const sp = new THREE.SpotLight(0xffffff, 3, 10, Math.PI / 6, 0.4);
  sp.position.set(x, H - 0.5, z - 3);
  sp.target.position.set(x, y, z);
  scene.add(sp); scene.add(sp.target);
})();

// ── Écran TV 3D ──
(function buildVideoScreen() {
  const { pos, rot, size, title, subtitle, desc } = videoData;
  const [px, py, pz] = pos;
  const [rx, ry, rz] = rot;
  const [sw, sh] = size;
  const normal = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(rx, ry, rz));

  // Écran (canvas animé)
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 900; screenCanvas.height = 600;
  const sctx = screenCanvas.getContext("2d");

  function drawScreen() {
    // Fond dégradé sombre
    const g = sctx.createLinearGradient(0, 0, 0, 600);
    g.addColorStop(0, "#0d1b2a"); g.addColorStop(1, "#1a3a6c");
    sctx.fillStyle = g; sctx.fillRect(0, 0, 900, 600);

    // Barre rouge ODD 4 en haut
    sctx.fillStyle = "#c0202a"; sctx.fillRect(0, 0, 900, 8);

    // Icône play centrale
    sctx.fillStyle = "rgba(255,255,255,0.15)";
    sctx.beginPath(); sctx.arc(450, 280, 70, 0, Math.PI * 2); sctx.fill();
    sctx.fillStyle = "#ffffff";
    sctx.beginPath(); sctx.moveTo(425, 248); sctx.lineTo(425, 312); sctx.lineTo(490, 280); sctx.closePath(); sctx.fill();

    // Titre
    sctx.fillStyle = "#ffffff";
    sctx.font = "bold 36px Georgia, serif"; sctx.textAlign = "center";
    sctx.fillText(title, 450, 420);

    sctx.fillStyle = "rgba(255,255,255,0.55)";
    sctx.font = "19px Inter, sans-serif";
    sctx.fillText("Les 10 cibles de l'ODD 4 — Nations Unies", 450, 460);

    // Hint clic
    sctx.fillStyle = "rgba(255,255,255,0.35)";
    sctx.font = "18px Inter, sans-serif";
    sctx.fillText("▶  Cliquez pour regarder la vidéo", 450, 540);
  }
  drawScreen();

  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.needsUpdate = true;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(sw, sh),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screen.position.set(px, py, pz);
  screen.position.addScaledVector(normal, 0.1);
  screen.rotation.set(rx, ry, rz);
  scene.add(screen);

  // Étiquette sous l'écran
  const lc2 = document.createElement("canvas");
  lc2.width = 900; lc2.height = 100;
  const lctx2 = lc2.getContext("2d");
  lctx2.fillStyle = "rgba(255,255,255,0.97)"; lctx2.fillRect(0, 0, 900, 100);
  lctx2.fillStyle = "#c0202a"; lctx2.fillRect(0, 0, 900, 5);
  lctx2.fillStyle = "#111"; lctx2.font = "bold 28px Georgia, serif"; lctx2.textAlign = "left";
  lctx2.fillText("🎬  " + title, 20, 42);
  lctx2.fillStyle = "#666"; lctx2.font = "22px Inter, sans-serif";
  lctx2.fillText(desc, 20, 76);
  const ltex2 = new THREE.CanvasTexture(lc2);
  const lbl2 = new THREE.Mesh(
    new THREE.PlaneGeometry(sw + 0.4, 0.65),
    new THREE.MeshBasicMaterial({ map: ltex2, transparent: true })
  );
  lbl2.position.set(px, py - sh / 2 - 0.45, pz);
  lbl2.position.addScaledVector(normal, 0.12);
  lbl2.rotation.set(rx, ry, rz);
  scene.add(lbl2);

  // Spot sur l'écran
  const vSpot = new THREE.SpotLight(0xffffff, 2, 10, Math.PI / 6, 0.4);
  vSpot.position.set(px, H - 0.5, pz - 3);
  vSpot.target.position.set(px, py, pz);
  scene.add(vSpot); scene.add(vSpot.target);

  // Raycaster clic → ouvre overlay vidéo
  paintingMeshes.push({ mesh: screen, data: {
    title, artist: "UNESCO / ODD 4",
    oddLabel: "ODD 4 – Éducation de qualité", oddColor: "#c0202a",
    image: "ODD4.png",
    desc,
    message: "L'éducation de qualité est un droit fondamental pour tous.",
    question: "Comment garantir l'accès à l'éducation pour chaque enfant dans le monde ?",
    isVideo: true, videoFile: videoData.videoFile
  }});
})();

// ── Overlay vidéo HTML ──
const videoOverlay = document.createElement("div");
videoOverlay.id = "video-overlay";
videoOverlay.innerHTML = `
  <div id="video-box">
    <button id="video-close">✕ Fermer</button>
    <video id="video-player" controls>
      <source id="video-src" src="" type="video/mp4"/>
      Votre navigateur ne supporte pas la lecture vidéo.
    </video>
    <div id="video-footer">
      <p id="video-caption"></p>
    </div>
  </div>`;
document.body.appendChild(videoOverlay);

const voStyle = document.createElement("style");
voStyle.textContent = `
  #video-overlay {
    display:none; position:fixed; inset:0; z-index:200;
    background:rgba(0,0,0,0.85); align-items:center; justify-content:center;
  }
  #video-overlay.open { display:flex; }
  #video-box {
    background:#111; border-radius:8px; overflow:hidden;
    width:min(860px,95vw); box-shadow:0 20px 80px rgba(0,0,0,0.8);
    position:relative;
  }
  #video-player { width:100%; aspect-ratio:16/9; display:block; background:#000; outline:none; }
  #video-footer { padding:10px 16px; background:#1a1a1a; }
  #video-caption { color:#aaa; font-size:0.78rem; font-style:italic; margin:0; }
  #video-close {
    position:absolute; top:10px; right:12px; z-index:10;
    background:#c0202a; color:#fff; border:none; border-radius:4px;
    padding:6px 14px; cursor:pointer; font-size:0.85rem;
  }
`;
document.head.appendChild(voStyle);

document.getElementById("video-close").addEventListener("click", () => {
  const vp = document.getElementById("video-player");
  vp.pause();
  vp.removeAttribute("src");
  document.getElementById("video-src").removeAttribute("src");
  vp.load();
  videoOverlay.classList.remove("open");
  renderer.domElement.requestPointerLock();
});

// ═══════════════════════════════════════════════════════════
//  SALLE ODD 5 — Égalité entre les sexes
//  (salle haut-droite : x≈18, z≈-18)
// ═══════════════════════════════════════════════════════════

// ── Logo ODD 5 ────────────────────────────────────────────────
(function buildODD5Logo() {
  const x = 13, y = 3.2, z = -12.3;
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#ef402b"; ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 220px Arial"; ctx.textAlign = "left";
  ctx.fillText("5", 40, 220);
  ctx.font = "bold 52px Arial";
  ctx.fillText("ÉGALITÉ ENTRE", 40, 310);
  ctx.fillText("LES SEXES", 40, 375);

  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
  loader.load("ODD5.png", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    mat.map = t; mat.needsUpdate = true;
  });

  const logo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), mat);
  logo.position.set(x, y, z + 0.06);
  logo.rotation.y = -Math.PI / 2;
  scene.add(logo);

  const border = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.4, 0.04), goldMat);
  border.position.set(x, y, z);
  border.rotation.y = -Math.PI / 2;
  scene.add(border);

  const sp = new THREE.SpotLight(0xffffff, 3, 10, Math.PI / 6, 0.4);
  sp.position.set(x + 3, H - 0.5, z);
  sp.target.position.set(x, y, z);
  scene.add(sp); scene.add(sp.target);
})();

// ── Flyer citations — mur orange droit (x = ROOM) ─────────────
(function buildODD5Flyer() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 900;
  const ctx = c.getContext("2d");

  // Fond blanc pur
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1024, 900);

  // Barre orange ODD 5 en haut
  ctx.fillStyle = "#ef402b";
  ctx.fillRect(0, 0, 1024, 18);
  ctx.fillRect(0, 882, 1024, 18);

  // Titre
  ctx.fillStyle = "#ef402b";
  ctx.font = "bold 40px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("VOIX DE FEMMES", 512, 72);
  ctx.fillStyle = "#ef402b";
  ctx.fillRect(312, 86, 400, 4);

  // ── Citation 1 ──
  // Fond carte
  ctx.fillStyle = "#fff5f5";
  ctx.beginPath();
  ctx.roundRect(50, 120, 924, 310, 12);
  ctx.fill();
  ctx.fillStyle = "#ef402b";
  ctx.fillRect(50, 120, 10, 310);

  // Nom
  ctx.fillStyle = "#ef402b";
  ctx.font = "bold 34px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("👩  Chimamanda Ngozi Adichie", 80, 175);

  // Citation
  ctx.fillStyle = "#111111";
  ctx.font = "italic bold 36px Georgia, serif";
  ctx.fillText("« Nous devrions tous être féministes. »", 80, 240);

  // Message
  ctx.fillStyle = "#555555";
  ctx.font = "28px Arial, sans-serif";
  ctx.fillText("✔  Message : égalité pour toute la société", 80, 300);

  // Ligne
  ctx.strokeStyle = "#ffcccc"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(80, 340); ctx.lineTo(944, 340); ctx.stroke();

  // ── Citation 2 ──
  ctx.fillStyle = "#fff5f5";
  ctx.beginPath();
  ctx.roundRect(50, 480, 924, 310, 12);
  ctx.fill();
  ctx.fillStyle = "#ef402b";
  ctx.fillRect(50, 480, 10, 310);

  // Nom
  ctx.fillStyle = "#ef402b";
  ctx.font = "bold 34px Arial, sans-serif";
  ctx.fillText("👩  Eleanor Roosevelt", 80, 535);

  // Citation (2 lignes)
  ctx.fillStyle = "#111111";
  ctx.font = "italic bold 34px Georgia, serif";
  ctx.fillText("« Personne ne peut vous faire sentir", 80, 600);
  ctx.fillText("inférieur sans votre consentement. »", 80, 645);

  // Message
  ctx.fillStyle = "#555555";
  ctx.font = "28px Arial, sans-serif";
  ctx.fillText("✔  Message : respect et dignité des femmes", 80, 710);

  const tex = new THREE.CanvasTexture(c);
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 5.4),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  // Mur orange droit (x = ROOM), face à l'intérieur de la salle
  panel.position.set(ROOM - 0.35, 3.5, -18);
  panel.rotation.y = -Math.PI / 2;
  scene.add(panel);

  // Liseré orange
  const border = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 5.6, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xef402b, roughness: 0.8 })
  );
  border.position.set(ROOM - 0.27, 3.5, -18);
  border.rotation.y = -Math.PI / 2;
  scene.add(border);

  // Spot
  const sp = new THREE.SpotLight(0xffffff, 3, 14, Math.PI / 6, 0.3);
  sp.position.set(ROOM - 5, H - 0.3, -18);
  sp.target.position.set(ROOM - 0.3, 3.5, -18);
  scene.add(sp); scene.add(sp.target);
})();

// ── Vidéo ODD 5 ───────────────────────────────────────────────
(function buildODD5Video() {
  const px = 18, py = 3.0, pz = -12.3;
  const sw = 4.5, sh = 3.0;
  const normal = new THREE.Vector3(-1, 0, 0); // mur droit, face gauche

  // Boîtier TV
  const tvBody = new THREE.Mesh(
    new THREE.BoxGeometry(sw + 0.5, sh + 0.4, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x9C872C, roughness: 0.4, metalness: 0.6 })
  );
  tvBody.position.set(px, py, pz);
  tvBody.rotation.y = -Math.PI / 2;
  scene.add(tvBody);

  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(sw + 0.7, sh + 0.6, 0.12), goldMat
  );
  tvFrame.position.set(px - 0.02, py, pz);
  tvFrame.rotation.y = -Math.PI / 2;
  scene.add(tvFrame);

  // Écran canvas
  const sc = document.createElement("canvas");
  sc.width = 900; sc.height = 600;
  const sctx = sc.getContext("2d");
  const g = sctx.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, "#2a0a0a"); g.addColorStop(1, "#6a1a0a");
  sctx.fillStyle = g; sctx.fillRect(0, 0, 900, 600);
  sctx.fillStyle = "#ef402b"; sctx.fillRect(0, 0, 900, 8);
  sctx.fillStyle = "rgba(255,255,255,0.15)";
  sctx.beginPath(); sctx.arc(450, 260, 70, 0, Math.PI * 2); sctx.fill();
  sctx.fillStyle = "#fff";
  sctx.beginPath(); sctx.moveTo(425, 228); sctx.lineTo(425, 292); sctx.lineTo(490, 260); sctx.closePath(); sctx.fill();
  sctx.fillStyle = "#fff"; sctx.font = "bold 34px Georgia"; sctx.textAlign = "center";
  sctx.fillText("ODD 5 — Égalité entre les sexes", 450, 400);
  sctx.fillStyle = "rgba(255,255,255,0.5)"; sctx.font = "20px Inter";
  sctx.fillText("▶  Cliquez pour regarder la vidéo", 450, 540);

  const screenTex = new THREE.CanvasTexture(sc);
  screenTex.needsUpdate = true;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(sw, sh),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screen.position.set(px - 0.1, py, pz);
  screen.rotation.y = -Math.PI / 2;
  scene.add(screen);

  // Étiquette sous l'écran
  const lc = document.createElement("canvas");
  lc.width = 900; lc.height = 100;
  const lctx = lc.getContext("2d");
  lctx.fillStyle = "#fff"; lctx.fillRect(0, 0, 900, 100);
  lctx.fillStyle = "#ef402b"; lctx.fillRect(0, 0, 900, 5);
  lctx.fillStyle = "#111"; lctx.font = "bold 28px Georgia"; lctx.textAlign = "left";
  lctx.fillText("🎬  ODD 5 — Égalité entre les sexes", 20, 42);
  lctx.fillStyle = "#555"; lctx.font = "22px Inter";
  lctx.fillText("Vidéo des Nations Unies sur l'égalité femmes-hommes", 20, 76);
  const lbl = new THREE.Mesh(
    new THREE.PlaneGeometry(sw + 0.4, 0.65),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lc), transparent: true })
  );
  lbl.position.set(px - 0.12, py - sh / 2 - 0.45, pz);
  lbl.rotation.y = -Math.PI / 2;
  scene.add(lbl);

  // Spot
  const vSpot = new THREE.SpotLight(0xffffff, 2, 10, Math.PI / 6, 0.4);
  vSpot.position.set(px + 3, H - 0.5, pz);
  vSpot.target.position.set(px, py, pz);
  scene.add(vSpot); scene.add(vSpot.target);

  // Raycaster → ouvre vidéo locale ODD_5.mp4
  paintingMeshes.push({ mesh: screen, data: {
    title: "ODD 5 — Égalité entre les sexes",
    artist: "Nations Unies",
    oddLabel: "ODD 5 – Égalité entre les sexes", oddColor: "#ef402b",
    image: "ODD5.png",
    desc: "Vidéo des Nations Unies sur l'égalité femmes-hommes et l'autonomisation des femmes.",
    message: "L'égalité entre les sexes est un droit fondamental et une condition pour un monde juste.",
    question: "Quels obstacles les femmes rencontrent-elles encore aujourd'hui pour accéder à l'égalité ?",
    isVideo: true, videoFile: "ODD_5.mp4"
  }});
})();

// ═══════════════════════════════════════════════════════════
//  SALLE ODD 10 — Inégalités réduites
//  (salle bas-gauche : x≈-18, z≈18)
// ═══════════════════════════════════════════════════════════

// ── Logo ODD 10 ───────────────────────────────────────────────
(function buildODD10Logo() {
  const x = -13, y = 3.2, z = 12.3;
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#dd1367"; ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 160px Arial"; ctx.textAlign = "left";
  ctx.fillText("10", 40, 210);
  ctx.font = "bold 46px Arial";
  ctx.fillText("INÉGALITÉS", 40, 300);
  ctx.fillText("RÉDUITES", 40, 360);

  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
  loader.load("ODD10.jpg", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    mat.map = t; mat.needsUpdate = true;
  });

  const logo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), mat);
  logo.position.set(x, y, z + 0.06);
  logo.rotation.y = -Math.PI / 2;
  scene.add(logo);

  const border = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.4, 0.04), goldMat);
  border.position.set(x, y, z);
  border.rotation.y = -Math.PI / 2;
  scene.add(border);

  const sp = new THREE.SpotLight(0xffffff, 3, 10, Math.PI / 6, 0.4);
  sp.position.set(x + 3, H - 0.5, z);
  sp.target.position.set(x, y, z);
  scene.add(sp); scene.add(sp.target);
})();

// ── Vidéo ODD 10 — Les Misérables ────────────────────────────
(function buildODD10Video() {
  const px = -18, py = 3.0, pz = 12.3;
  const sw = 4.5, sh = 3.0;

  const tvBody = new THREE.Mesh(
    new THREE.BoxGeometry(sw + 0.5, sh + 0.4, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x9C872C , roughness: 0.4, metalness: 0.6 })
  );
  tvBody.position.set(px, py, pz);
  tvBody.rotation.y = Math.PI / 2;
  scene.add(tvBody);

  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(sw + 0.7, sh + 0.6, 0.12), goldMat
  );
  tvFrame.position.set(px + 0.02, py, pz);
  tvFrame.rotation.y = Math.PI / 2;
  scene.add(tvFrame);

  // Écran canvas
  const sc = document.createElement("canvas");
  sc.width = 900; sc.height = 600;
  const sctx = sc.getContext("2d");
  const g = sctx.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, "#1a0010"); g.addColorStop(1, "#5a0030");
  sctx.fillStyle = g; sctx.fillRect(0, 0, 900, 600);
  sctx.fillStyle = "#dd1367"; sctx.fillRect(0, 0, 900, 8);
  // Play button
  sctx.fillStyle = "rgba(255,255,255,0.15)";
  sctx.beginPath(); sctx.arc(450, 240, 70, 0, Math.PI * 2); sctx.fill();
  sctx.fillStyle = "#fff";
  sctx.beginPath(); sctx.moveTo(425, 208); sctx.lineTo(425, 272); sctx.lineTo(490, 240); sctx.closePath(); sctx.fill();
  // Titre
  sctx.fillStyle = "#fff"; sctx.font = "bold 32px Georgia"; sctx.textAlign = "center";
  sctx.fillText("Les Misérables — Victor Hugo", 450, 380);
  sctx.fillStyle = "rgba(255,255,255,0.6)"; sctx.font = "italic 24px Georgia";
  sctx.fillText("Résumé & analyse — ODD 10", 450, 420);
  sctx.fillStyle = "rgba(255,255,255,0.4)"; sctx.font = "20px Inter";
  sctx.fillText("▶  Cliquez pour regarder", 450, 540);

  const screenTex = new THREE.CanvasTexture(sc);
  screenTex.needsUpdate = true;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(sw, sh),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screen.position.set(px + 0.1, py, pz);
  screen.rotation.y = Math.PI / 2;
  scene.add(screen);

  // Étiquette
  const lc = document.createElement("canvas");
  lc.width = 900; lc.height = 100;
  const lctx = lc.getContext("2d");
  lctx.fillStyle = "#fff"; lctx.fillRect(0, 0, 900, 100);
  lctx.fillStyle = "#dd1367"; lctx.fillRect(0, 0, 900, 5);
  lctx.fillStyle = "#111"; lctx.font = "bold 28px Georgia"; lctx.textAlign = "left";
  lctx.fillText("🎬  Les Misérables — Victor Hugo", 20, 42);
  lctx.fillStyle = "#555"; lctx.font = "22px Inter";
  lctx.fillText("Résumé et analyse des inégalités sociales dans l'œuvre", 20, 76);
  const lbl = new THREE.Mesh(
    new THREE.PlaneGeometry(sw + 0.4, 0.65),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lc), transparent: true })
  );
  lbl.position.set(px + 0.12, py - sh / 2 - 0.45, pz);
  lbl.rotation.y = Math.PI / 2;
  scene.add(lbl);

  const vSpot = new THREE.SpotLight(0xffffff, 2, 10, Math.PI / 6, 0.4);
  vSpot.position.set(px - 3, H - 0.5, pz);
  vSpot.target.position.set(px, py, pz);
  scene.add(vSpot); scene.add(vSpot.target);

  paintingMeshes.push({ mesh: screen, data: {
    title: "Les Misérables — Victor Hugo",
    artist: "Résumé vidéo",
    oddLabel: "ODD 10 – Inégalités réduites", oddColor: "#dd1367",
    image: "ODD10.jpg",
    desc: "Résumé des Misérables de Victor Hugo et analyse des inégalités sociales.",
    message: "Les inégalités sociales détruisent des vies — Jean Valjean, Fantine, Cosette en sont les témoins.",
    question: "Qu'est-ce qui a changé depuis Victor Hugo ? Les inégalités ont-elles vraiment diminué ?",
    isVideo: true, videoFile: "Resume_les_Miserables_de_Victor_Hugo.mp4"
  }});
})();

// ── Panneau Les Misérables — mur du fond salle ODD 10 ─────────
(function buildMiserablesPanel() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 700;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 1024, 700);
  ctx.fillStyle = "#dd1367"; ctx.fillRect(0, 0, 1024, 18);
  ctx.fillRect(0, 682, 1024, 18);

  // Titre
  ctx.fillStyle = "#dd1367";
  ctx.font = "bold 48px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("Les Misérables — Victor Hugo", 512, 80);
  ctx.fillStyle = "#dd1367"; ctx.fillRect(212, 96, 600, 4);

  // 3 points
  const points = [
    { icon:"❌", text:"Jean Valjean est pauvre et rejeté par la société" },
    { icon:"❌", text:"Fantine souffre et meurt à cause de la pauvreté" },
    { icon:"❌", text:"Les riches vivent mieux que les pauvres" },
  ];

  points.forEach(({ icon, text }, i) => {
    const y = 200 + i * 150;
    // Carte
    ctx.fillStyle = "#fff5f8";
    ctx.beginPath(); ctx.roundRect(50, y, 924, 110, 10); ctx.fill();
    ctx.fillStyle = "#dd1367"; ctx.fillRect(50, y, 10, 110);
    // Icône
    ctx.font = "48px Arial"; ctx.textAlign = "left";
    ctx.fillText(icon, 80, y + 72);
    // Texte
    ctx.fillStyle = "#111111";
    ctx.font = "bold 30px Arial, sans-serif";
    ctx.fillText(text, 150, y + 72);
  });

  // Message final
  ctx.fillStyle = "#dd1367";
  ctx.font = "italic bold 32px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("« L'art dénonce les injustices que la société préfère ignorer. »", 512, 640);

  const tex = new THREE.CanvasTexture(c);
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 4.5),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  panel.position.set(-18, 3.8, ROOM - 0.35);
  panel.rotation.y = Math.PI;
  scene.add(panel);

  const border = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 4.7, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xdd1367, roughness: 0.8 })
  );
  border.position.set(-18, 3.8, ROOM - 0.28);
  border.rotation.y = Math.PI;
  scene.add(border);

  const sp = new THREE.SpotLight(0xffffff, 3, 12, Math.PI / 6, 0.3);
  sp.position.set(-18, H - 0.3, ROOM - 5);
  sp.target.position.set(-18, 3.8, ROOM - 0.35);
  scene.add(sp); scene.add(sp.target);
})();

// ═══════════════════════════════════════════════════════════
//  SALLE ODD 16 — Paix, justice et institutions
//  (salle bas-droite : x≈18, z≈18)
// ═══════════════════════════════════════════════════════════

// ── Logo ODD 16 ───────────────────────────────────────────────
(function buildODD16Logo() {
  const x = 13, y = 3.2, z = 12.3;
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#02558b"; ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 160px Arial"; ctx.textAlign = "left";
  ctx.fillText("16", 30, 210);
  ctx.font = "bold 40px Arial";
  ctx.fillText("PAIX, JUSTICE ET", 30, 295);
  ctx.fillText("INSTITUTIONS", 30, 348);
  ctx.fillText("EFFICACES", 30, 401);

  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
  loader.load("ODD16.png", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    mat.map = t; mat.needsUpdate = true;
  });

  const logo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), mat);
  logo.position.set(x, y, z + 0.06);
  logo.rotation.y = -Math.PI / 2;
  scene.add(logo);

  const border = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.4, 0.04), goldMat);
  border.position.set(x, y, z);
  border.rotation.y = -Math.PI / 2;
  scene.add(border);

  const sp = new THREE.SpotLight(0xffffff, 3, 10, Math.PI / 6, 0.4);
  sp.position.set(x + 3, H - 0.5, z);
  sp.target.position.set(x, y, z);
  scene.add(sp); scene.add(sp.target);
})();

// ── Mur vidéo réservé ODD 16 (écran vide prêt pour vidéo) ─────
(function buildODD16VideoWall() {
  const px = 18, py = 3.0, pz = 12.3;
  const sw = 4.5, sh = 3.0;

  // Cadre TV vide — prêt pour une vidéo future
  const tvBody = new THREE.Mesh(
    new THREE.BoxGeometry(sw + 0.5, sh + 0.4, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x9C872C, roughness: 0.4, metalness: 0.6 })
  );
  tvBody.position.set(px, py, pz);
  tvBody.rotation.y = -Math.PI / 2;
  scene.add(tvBody);

  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(sw + 0.7, sh + 0.6, 0.12), goldMat
  );
  tvFrame.position.set(px - 0.02, py, pz);
  tvFrame.rotation.y = -Math.PI / 2;
  scene.add(tvFrame);

  // Écran quiz ODD 16
  const sc = document.createElement("canvas");
  sc.width = 900; sc.height = 600;
  const sctx = sc.getContext("2d");
  const g = sctx.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, "#001a33"); g.addColorStop(1, "#003366");
  sctx.fillStyle = g; sctx.fillRect(0, 0, 900, 600);
  sctx.fillStyle = "#02558b"; sctx.fillRect(0, 0, 900, 8);
  // Play button
  sctx.fillStyle = "rgba(255,255,255,0.15)";
  sctx.beginPath(); sctx.arc(450, 240, 70, 0, Math.PI * 2); sctx.fill();
  sctx.fillStyle = "#fff";
  sctx.beginPath(); sctx.moveTo(425, 208); sctx.lineTo(425, 272); sctx.lineTo(490, 240); sctx.closePath(); sctx.fill();
  // Titre
  sctx.fillStyle = "#fff"; sctx.font = "bold 34px Georgia"; sctx.textAlign = "center";
  sctx.fillText("🎯  Quiz — ODD 16", 450, 380);
  sctx.fillStyle = "rgba(255,255,255,0.6)"; sctx.font = "italic 24px Georgia";
  sctx.fillText("Paix, Justice et Institutions", 450, 420);
  sctx.fillStyle = "rgba(255,255,255,0.4)"; sctx.font = "20px Inter";
  sctx.fillText("▶  Cliquez pour jouer", 450, 540);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(sw, sh),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc) })
  );
  screen.position.set(px - 0.1, py, pz);
  screen.rotation.y = -Math.PI / 2;
  scene.add(screen);

  // Étiquette
  const lc = document.createElement("canvas");
  lc.width = 900; lc.height = 100;
  const lctx = lc.getContext("2d");
  lctx.fillStyle = "#fff"; lctx.fillRect(0, 0, 900, 100);
  lctx.fillStyle = "#02558b"; lctx.fillRect(0, 0, 900, 5);
  lctx.fillStyle = "#111"; lctx.font = "bold 28px Georgia"; lctx.textAlign = "left";
  lctx.fillText("🎯  Quiz — ODD 16 : Paix, Justice et Institutions", 20, 42);
  lctx.fillStyle = "#555"; lctx.font = "22px Inter";
  lctx.fillText("Testez vos connaissances sur l'ODD 16", 20, 76);
  const lbl = new THREE.Mesh(
    new THREE.PlaneGeometry(sw + 0.4, 0.65),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lc), transparent: true })
  );
  lbl.position.set(px - 0.12, py - sh / 2 - 0.45, pz);
  lbl.rotation.y = -Math.PI / 2;
  scene.add(lbl);

  // Raycaster → ouvre odd16.mp4
  paintingMeshes.push({ mesh: screen, data: {
    title: "Quiz — ODD 16",
    artist: "Quiz interactif",
    oddLabel: "ODD 16 – Paix, justice et institutions", oddColor: "#02558b",
    image: "ODD16.png",
    desc: "Testez vos connaissances sur la paix, la justice et les institutions à travers ce quiz vidéo.",
    message: "La paix et la justice sont des piliers fondamentaux d'une société équitable.",
    question: "Quelles institutions garantissent la paix et la justice dans votre pays ?",
    isVideo: true, videoFile: "odd16.mp4"
  }});

  const sp = new THREE.SpotLight(0xffffff, 2, 10, Math.PI / 6, 0.4);
  sp.position.set(px + 3, H - 0.5, pz);
  sp.target.position.set(px, py, pz);
  scene.add(sp); scene.add(sp.target);
})();

// ═══════════════════════════════════════════════════════════
//  PERSONNAGE 3D
// ═══════════════════════════════════════════════════════════

const player = new THREE.Group();

// Jambes
[-0.18, 0.18].forEach(x => {
  const leg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.09, 0.8, 10),
    new THREE.MeshStandardMaterial({ color: 0x1a2a4a })
  );
  leg.position.set(x, 0.4, 0); player.add(leg);
});

// Corps
const torso = new THREE.Mesh(
  new THREE.BoxGeometry(0.55, 0.7, 0.28),
  new THREE.MeshStandardMaterial({ color: 0x2a5a9a })
);
torso.position.y = 1.15; player.add(torso);

// Bras
[-0.38, 0.38].forEach(x => {
  const arm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.06, 0.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x2a5a9a })
  );
  arm.position.set(x, 1.1, 0);
  arm.rotation.z = x > 0 ? 0.3 : -0.3;
  player.add(arm);
});

// Cou
const neck = new THREE.Mesh(
  new THREE.CylinderGeometry(0.1, 0.12, 0.2, 8),
  new THREE.MeshStandardMaterial({ color: 0xf0c8a0 })
);
neck.position.y = 1.6; player.add(neck);

// Tête
const headMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.28, 16, 16),
  new THREE.MeshStandardMaterial({ color: 0xf0c8a0 })
);
headMesh.position.y = 1.95; player.add(headMesh);

// Cheveux
const hair = new THREE.Mesh(
  new THREE.SphereGeometry(0.29, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: 0x3a2010 })
);
hair.position.y = 1.95; player.add(hair);

// Yeux
[-0.1, 0.1].forEach(x => {
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x111 })
  );
  eye.position.set(x, 1.98, 0.24); player.add(eye);
});

player.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
player.position.set(0, 0, 0);
scene.add(player);

// ═══════════════════════════════════════════════════════════
//  CONTRÔLES
// ═══════════════════════════════════════════════════════════

const keys = {};
document.addEventListener("keydown", e => { keys[e.key.toLowerCase()] = true; });
document.addEventListener("keyup",   e => { keys[e.key.toLowerCase()] = false; });

// Pointer lock
let locked = false;
const euler = new THREE.Euler(0, 0, 0, "YXZ");

renderer.domElement.addEventListener("click", () => {
  if (!locked) renderer.domElement.requestPointerLock();
});
document.addEventListener("pointerlockchange", () => {
  locked = document.pointerLockElement === renderer.domElement;
  document.getElementById("hint").style.opacity = locked ? "0" : "1";
});
document.addEventListener("mousemove", e => {
  if (!locked) return;
  euler.setFromQuaternion(camera.quaternion);
  euler.y -= e.movementX * 0.0018;
  euler.x -= e.movementY * 0.0018;
  euler.x = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, euler.x));
  camera.quaternion.setFromEuler(euler);
});

// ── Mouvement ─────────────────────────────────────────────
const SPEED = 0.22;
const BOUNDS = ROOM - 1.2;
const dir = new THREE.Vector3();
const right = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
let walkCycle = 0;

function movePlayer() {
  camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
  right.crossVectors(dir, UP).normalize();

  let moving = false;
  if (keys["z"] || keys["w"]) { camera.position.addScaledVector(dir,  SPEED); moving = true; }
  if (keys["s"])               { camera.position.addScaledVector(dir, -SPEED); moving = true; }
  if (keys["q"] || keys["a"]) { camera.position.addScaledVector(right, -SPEED); moving = true; }
  if (keys["d"])               { camera.position.addScaledVector(right,  SPEED); moving = true; }

  camera.position.x = Math.max(-BOUNDS, Math.min(BOUNDS, camera.position.x));
  camera.position.z = Math.max(-BOUNDS, Math.min(BOUNDS, camera.position.z));
  camera.position.y = 1.72;

  // Sync personnage
  player.position.set(camera.position.x, -2, camera.position.z);
  player.rotation.y = Math.atan2(dir.x, dir.z) + Math.PI;

  // Animation marche
  if (moving) {
    walkCycle += 0.22;
    player.children[0].rotation.x =  Math.sin(walkCycle) * 0.5;
    player.children[1].rotation.x = -Math.sin(walkCycle) * 0.5;
  }
}

// ── Raycaster (hover + clic) ──────────────────────────────
const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);
const crosshair = document.getElementById("crosshair");
let hoveredPainting = null;

function checkHover() {
  raycaster.setFromCamera(center, camera);
  const hits = raycaster.intersectObjects(paintingMeshes.map(p => p.mesh));
  if (hits.length > 0 && hits[0].distance < 8) {
    hoveredPainting = paintingMeshes.find(p => p.mesh === hits[0].object);
    crosshair.classList.add("hover");
  } else {
    hoveredPainting = null;
    crosshair.classList.remove("hover");
  }
}

// Clic = ouvrir panneau
renderer.domElement.addEventListener("click", () => {
  if (!locked) return;
  if (hoveredPainting) showPanel(hoveredPainting.data);
});

// ── Panneau info ──────────────────────────────────────────
const panel = document.getElementById("artwork-panel");
document.getElementById("panel-close").addEventListener("click", () => {
  panel.classList.remove("open");
});

function showPanel(art) {
  // Si c'est une vidéo → ouvrir l'overlay YouTube
  if (art.isVideo) {
    document.exitPointerLock();
    const vp = document.getElementById("video-player");
    const videoSrc = document.getElementById("video-src");
    
    // Arrêter la vidéo précédente
    vp.pause();
    
    // Définir la source et charger
    videoSrc.src = art.videoFile;
    vp.load();
    
    // Attendre que les métadonnées soient chargées avant de jouer
    vp.onloadedmetadata = function() {
      vp.play().catch(err => {
        console.warn("Impossible de jouer la vidéo (navigateur peut bloquer l'autoplay):", err);
      });
    };
    
    // Fallback: essayer de jouer après 500ms si loadedmetadata n'est pas déclenché
    const playTimeout = setTimeout(() => {
      vp.play().catch(err => {
        console.warn("Fallback play failed:", err);
      });
    }, 500);
    
    // Effacer le timeout si loadedmetadata est déclenché
    vp.onloadedmetadata = (function(original) {
      return function() {
        clearTimeout(playTimeout);
        if (original) original();
        vp.play().catch(err => {
          console.warn("Impossible de jouer la vidéo:", err);
        });
      };
    })(vp.onloadedmetadata);
    
    document.getElementById("video-caption").textContent = art.desc;
    videoOverlay.classList.add("open");
    return;
  }
  document.getElementById("panel-img").src = art.image;
  document.getElementById("panel-img").alt = art.title;
  document.getElementById("panel-badge").textContent = art.oddLabel;
  document.getElementById("panel-badge").style.background = art.oddColor;
  document.getElementById("panel-title").textContent = art.title;
  document.getElementById("panel-artist").textContent = art.artist;
  document.getElementById("panel-desc").textContent = art.desc;
  document.getElementById("panel-message").innerHTML = `💡 ${art.message}`;
  document.getElementById("panel-question").innerHTML = `❓ ${art.question}`;

  const oldBtn = document.getElementById("panel-video-btn");
  if (oldBtn) oldBtn.remove();

  // Add video button if this artwork has a linked video
  if (art.videoLink) {
    const btn = document.createElement("button");
    btn.id = "panel-video-btn";
    btn.textContent = "🎬 Regarder la vidéo — Guernica";
    btn.style.cssText = `
      display:block; margin-top:16px; width:100%;
      background:#02558b; color:#fff; border:none;
      padding:10px 18px; border-radius:6px;
      font-size:0.92rem; font-weight:600;
      cursor:pointer; text-align:left;
    `;
    btn.addEventListener("click", () => {
    panel.classList.remove("open");
    const vp = document.getElementById("video-player");
    vp.pause();
    document.getElementById("video-src").src = art.videoLink;
    vp.load();
    vp.addEventListener("canplay", () => vp.play().catch(() => {}), { once: true });
    document.getElementById("video-caption").textContent = art.desc;
    videoOverlay.classList.add("open");
  });
    document.getElementById("panel-body").appendChild(btn);
  }
  panel.classList.add("open");
}

// ── Minimap ───────────────────────────────────────────────
const mmDot = document.getElementById("mm-dot");
const hudRoom = document.getElementById("hud-room");

const roomNames = [
  { label:"📚 Éducation — ODD 4",   xMin:-ROOM, xMax:0, zMin:-ROOM, zMax:0 },
  { label:"♀ Égalité — ODD 5",      xMin:0, xMax:ROOM, zMin:-ROOM, zMax:0 },
  { label:"⚖ Inégalités — ODD 10",  xMin:-ROOM, xMax:0, zMin:0, zMax:ROOM },
  { label:"🕊 Paix & Justice — ODD 16", xMin:0, xMax:ROOM, zMin:0, zMax:ROOM },
];

function updateHUD() {
  const mx = ((camera.position.x + ROOM) / (ROOM * 2)) * 96 + 2;
  const my = ((camera.position.z + ROOM) / (ROOM * 2)) * 96 + 2;
  mmDot.style.left = mx + "px";
  mmDot.style.top  = my + "px";

  const room = roomNames.find(r =>
    camera.position.x >= r.xMin && camera.position.x < r.xMax &&
    camera.position.z >= r.zMin && camera.position.z < r.zMax
  );
  hudRoom.textContent = room ? room.label : "";
}

// ── Splash ────────────────────────────────────────────────
document.getElementById("enter-btn").addEventListener("click", () => {
  // GSAP : animation de sortie du splash
  gsap.to("#splash-inner", { opacity: 0, scale: 0.96, duration: 0.5, ease: "power2.in" });
  gsap.to("#splash-overlay", { opacity: 0, duration: 0.7, ease: "power2.in" });
  gsap.to("#splash-bg .bg-tile", { opacity: 0, stagger: 0.08, duration: 0.5 });
  gsap.to("#splash", {
    opacity: 0, duration: 0.8, delay: 0.4, ease: "power2.in",
    onComplete: () => { document.getElementById("splash").style.display = "none"; }
  });
  renderer.domElement.requestPointerLock();
});

// ── Boucle d'animation ────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  movePlayer();
  checkHover();
  updateHUD();

  renderer.render(scene, camera);
}
animate();

// ── Resize ────────────────────────────────────────────────
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
