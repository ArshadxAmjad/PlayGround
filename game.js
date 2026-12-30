import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101a26);
scene.fog = new THREE.FogExp2(0x111a24, 0.021);
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 180);
camera.position.set(0, 8.7, 21.8);
camera.lookAt(0, 2.5, 0);

scene.add(new THREE.HemisphereLight(0xb4e3ff, 0x25202b, 1.8));
const keyLight = new THREE.DirectionalLight(0xffe1ca, 3.5);
keyLight.position.set(-5, 12, 8); keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024); keyLight.shadow.camera.left = -16; keyLight.shadow.camera.right = 16; keyLight.shadow.camera.top = 15; keyLight.shadow.camera.bottom = -8;
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x4abaff, 3.2); rimLight.position.set(4, 7, -8); scene.add(rimLight);
const redLight = new THREE.PointLight(0xff3e34, 15, 22); redLight.position.set(7, 4, 1); scene.add(redLight);
const blueLight = new THREE.PointLight(0x2fbfff, 12, 18); blueLight.position.set(-8, 5, 3); scene.add(blueLight);

const mat = (color, metalness = 0, roughness = .55, emissive = 0x000000, intensity = 0) => new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity: intensity });
const materials = {
  asphalt: mat(0x202b33, .35, .83), lane: mat(0x77828a, .35, .65), dark: mat(0x121923, .74, .33), silver: mat(0xc6d3d7, .82, .23), steel: mat(0x586873, .83, .26), black: mat(0x202b34, .78, .32), blue: mat(0x31d5ff, .32, .2, 0x169dff, 2.2), purple: mat(0x965bdf, .55, .28, 0x5e2cac, .5), eye: mat(0xffffff, .12, .12, 0xd9faff, 4), green: mat(0x82ff3d, .1, .25, 0x68ff2e, 3), monster: mat(0x311d37, .3, .62), monsterLight: mat(0x8f3b61, .2, .42, 0x762047, .55), monsterEye: mat(0xffcf5a, .15, .18, 0xff7b24, 3), glass: mat(0x122c3b, .55, .2, 0x103145, .8), rubble: mat(0x535b5d, .4, .9)
};
function mesh(geometry, material, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function box(parent, material, size, pos, bevel = false) {
  const g = bevel ? new THREE.CylinderGeometry(size[0] * .75, size[0], size[1], 6, 1) : new THREE.BoxGeometry(...size);
  const m = mesh(g, material, parent, ...pos); if (!bevel) m.rotation.z = 0; return m;
}
function sphere(parent, material, scale, pos, segments = 14) {
  const m = mesh(new THREE.SphereGeometry(1, segments, Math.max(8, segments - 4)), material, parent, ...pos); m.scale.set(...scale); return m;
}
function cylinder(parent, material, top, bottom, height, pos, sides = 8) {
  return mesh(new THREE.CylinderGeometry(top, bottom, height, sides), material, parent, ...pos);
}

// Rain-darkened avenue and its severe, layered city skyline.
const ground = mesh(new THREE.PlaneGeometry(100, 100), materials.asphalt, scene, 0, -.12, -4); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
const stage = new THREE.Group(); scene.add(stage);
const road = mesh(new THREE.PlaneGeometry(30, 22), materials.asphalt, stage, 0, -.08, 1); road.rotation.x = -Math.PI / 2;
for (let x = -14; x <= 14; x += 2) {
  const stripe = mesh(new THREE.BoxGeometry(.035, .012, 20), mat(x % 4 === 0 ? 0x36434a : 0x29343b, .2, .9), stage, x, -.055, 1); stripe.receiveShadow = true;
}
for (let z = -8; z < 11; z += 4) for (let side of [-1, 1]) {
  const curb = mesh(new THREE.BoxGeometry(1.5, .13, .075), mat(0xe6a44c, .1, .8, 0x69330a, .18), stage, side * 12, -.01, z); curb.rotation.y = Math.PI / 2;
}
const city = new THREE.Group(); scene.add(city);
let seed = 73; const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
for (let row = 0; row < 3; row++) for (let i = 0; i < 15; i++) {
  const side = i % 2 ? 1 : -1, depth = -9 - row * 8 - rand() * 4, x = side * (12 + row * 6 + rand() * 4);
  const w = 2.5 + rand() * 4, h = 6 + rand() * 13 + row * 2, d = 3 + rand() * 4;
  const building = new THREE.Group(); building.position.set(x, 0, depth); city.add(building);
  const body = mesh(new THREE.BoxGeometry(w, h, d), mat([0x283644, 0x34404a, 0x242d38, 0x3d4346][i % 4], .52, .62), building, 0, h / 2, 0);
  body.castShadow = true;
  const roof = mesh(new THREE.BoxGeometry(w * 1.08, .22, d * 1.08), mat(0x647078, .55, .4), building, 0, h + .1, 0);
  const floorCount = Math.floor(h / 1.7);
  for (let f = 0; f < floorCount; f++) {
    const y = 1 + f * 1.7;
    for (let col = 0; col < Math.max(1, Math.floor(w / .8)); col++) {
      if (rand() > .19) {
        const win = mesh(new THREE.BoxGeometry(.34, .64, .035), rand() > .82 ? mat(0xffc36d, .08, .25, 0xff8b27, .65) : materials.glass, building, -w / 2 + .5 + col * .78, y, d / 2 + .02);
        win.castShadow = false;
      }
    }
  }
  if (i % 4 === 0 && row < 2) {
    const sign = mesh(new THREE.BoxGeometry(w * .62, .65, .11), mat(i % 2 ? 0x1a9bb3 : 0xd7463c, .2, .3, i % 2 ? 0x1a9bb3 : 0xb52a20, 1.1), building, 0, h * .57, d / 2 + .1);
    sign.castShadow = false;
  }
}
// Cranes, aerial bridges, streetlights and smoke add a readable city silhouette.
for (const s of [-1, 1]) {
  const pole = cylinder(stage, materials.dark, .1, .16, 5.8, [s * 10.5, 2.8, -2], 7); pole.rotation.z = s * -.08;
  const lamp = mesh(new THREE.BoxGeometry(1.4, .13, .18), mat(0x7ab9c9, .35, .2, 0x43bde8, 1.8), stage, s * 10.1, 5.5, -2);
  const streetLight = new THREE.PointLight(0x7bcfff, 3, 9); streetLight.position.set(s * 10.1, 5.1, -1); scene.add(streetLight);
}
const bridge = mesh(new THREE.BoxGeometry(16, .38, 1.2), mat(0x384957, .74, .35), scene, 0, 9, -13); bridge.castShadow = true;
for (let x = -7; x <= 7; x += 2) cylinder(scene, materials.dark, .09, .09, 3, [x, 7.4, -13], 6);
const smoke = [];
for (let i = 0; i < 9; i++) { const s = sphere(scene, mat(0x59606a, 0, 1), [.55 + rand(), .8 + rand(), .55 + rand()], [(rand() - .5) * 18, 2 + rand() * 2, -7 - rand() * 11], 9); smoke.push(s); }

function makeHero() {
  const root = new THREE.Group(); scene.add(root); root.position.set(-3.5, 0, .4);
  const body = new THREE.Group(); root.add(body);
  const torso = new THREE.Group(); body.add(torso); torso.position.y = 2.65;
  const chest = mesh(new THREE.CylinderGeometry(.68, .82, 1.45, 6, 1), materials.silver, torso, 0, 0, 0); chest.rotation.z = Math.PI;
  sphere(torso, materials.dark, [.76, .32, .49], [0, .61, 0]);
  // Sculpted chest plates and luminous diamond core.
  const pectoralL = mesh(new THREE.BoxGeometry(.51, .43, .19), materials.steel, torso, -.29, .25, .43); pectoralL.rotation.z = -.12;
  const pectoralR = mesh(new THREE.BoxGeometry(.51, .43, .19), materials.steel, torso, .29, .25, .43); pectoralR.rotation.z = .12;
  const chestCore = mesh(new THREE.OctahedronGeometry(.28, 0), materials.blue, torso, 0, .17, .61); chestCore.scale.set(.78, 1.25, .48);
  const coreRing = mesh(new THREE.TorusGeometry(.31, .035, 6, 4), materials.silver, torso, 0, .17, .58); coreRing.rotation.z = Math.PI / 4;
  const abdomen = cylinder(torso, materials.dark, .44, .55, .88, [0, -.92, 0], 6);
  for (let y = -.7; y > -1.25; y -= .22) mesh(new THREE.BoxGeometry(.66, .07, .51), materials.steel, torso, 0, y, .04);
  const neck = cylinder(torso, materials.dark, .25, .3, .3, [0, .78, 0], 6);
  const head = new THREE.Group(); torso.add(head); head.position.set(0, 1.15, .01);
  const helmet = mesh(new THREE.SphereGeometry(.46, 7, 6), materials.silver, head, 0, 0, 0); helmet.scale.set(.9, 1.03, .8);
  const face = mesh(new THREE.BoxGeometry(.51, .33, .25), materials.dark, head, 0, -.12, .28);
  for (const side of [-1, 1]) {
    const eye = mesh(new THREE.BoxGeometry(.17, .055, .045), materials.eye, head, side * .14, -.08, .418); eye.rotation.z = side * -.12;
    const crest = mesh(new THREE.ConeGeometry(.18, .65, 4), materials.silver, head, side * .26, .48, -.01); crest.rotation.z = side * -.22; crest.rotation.x = -.12;
    const cheek = mesh(new THREE.BoxGeometry(.16, .27, .12), materials.steel, head, side * .32, -.22, .23); cheek.rotation.z = side * -.25;
  }
  // V crest center blade.
  const crestMid = mesh(new THREE.ConeGeometry(.17, .62, 4), materials.silver, head, 0, .47, .05); crestMid.rotation.x = -.25;
  const limbs = {};
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group(); torso.add(shoulder); shoulder.position.set(side * .78, .49, 0); limbs[side < 0 ? 'leftArm' : 'rightArm'] = shoulder;
    sphere(shoulder, materials.dark, [.4, .39, .38], [0, 0, 0]);
    const pauldron = mesh(new THREE.SphereGeometry(.43, 7, 6), materials.purple, shoulder, side * .05, .08, .02); pauldron.scale.set(1.1, .67, .92);
    const upper = cylinder(shoulder, materials.silver, .25, .31, .74, [side * .04, -.5, .02], 7); upper.rotation.z = side * -.12;
    const elbow = sphere(shoulder, materials.dark, [.27, .25, .28], [side * .05, -.91, .05]);
    const forearm = cylinder(shoulder, materials.steel, .24, .34, .72, [side * .04, -1.28, .12], 6); forearm.rotation.z = side * .08;
    const fist = mesh(new THREE.BoxGeometry(.43, .39, .39), materials.silver, shoulder, side * .04, -1.72, .18);
    for (let k = 0; k < 3; k++) mesh(new THREE.BoxGeometry(.08, .24, .41), materials.dark, shoulder, -.14 + k * .14, -1.75, .2);
    const leg = new THREE.Group(); body.add(leg); leg.position.set(side * .43, 1.52, 0); limbs[side < 0 ? 'leftLeg' : 'rightLeg'] = leg;
    const thigh = cylinder(leg, materials.steel, .31, .39, .76, [0, -.39, 0], 7);
    sphere(leg, materials.dark, [.32, .28, .33], [0, -.8, .01]);
    const shin = cylinder(leg, materials.silver, .28, .31, .8, [0, -1.2, 0], 7);
    mesh(new THREE.BoxGeometry(.46, .36, .68), materials.dark, leg, 0, -1.64, .12);
    const boot = mesh(new THREE.BoxGeometry(.54, .32, .8), materials.dark, leg, 0, -1.69, .22);
    mesh(new THREE.BoxGeometry(.44, .1, .63), materials.steel, leg, 0, -1.53, .24);
  }
  // waist armor and back reactor fins
  const belt = mesh(new THREE.BoxGeometry(1.22, .27, .79), materials.dark, torso, 0, -1.43, .01);
  mesh(new THREE.BoxGeometry(.42, .18, .08), materials.blue, torso, 0, -1.42, .44);
  for (const s of [-1, 1]) { const fin = mesh(new THREE.BoxGeometry(.14, .75, .23), materials.steel, torso, s * .63, -.35, -.48); fin.rotation.z = s * -.16; }
  body.rotation.y = .5;
  return { root, body, torso, limbs, core: chestCore, health: 100, shield: 0, attack: 0, recoil: 0, active: true, shieldOn: false };
}

function makeMonster(kind = 0) {
  const root = new THREE.Group(); scene.add(root); root.position.set(3.7, 0, -.1);
  const body = new THREE.Group(); root.add(body);
  const torso = sphere(body, materials.monster, [1.02, 1.35, .67], [0, 2.12, 0], 12);
  const rib = sphere(body, materials.monsterLight, [.95, .29, .57], [0, 1.96, .08], 10);
  const belly = sphere(body, materials.monster, [.64, .66, .52], [0, 1.4, .11], 10);
  const head = new THREE.Group(); body.add(head); head.position.set(0, 3.2, .04);
  sphere(head, materials.monsterLight, [.76, .68, .64], [0, 0, 0], 10);
  const jaw = mesh(new THREE.ConeGeometry(.46, .55, 6), materials.monster, head, 0, -.39, .28); jaw.rotation.x = .35;
  for (const s of [-1, 1]) {
    const eye = sphere(head, materials.monsterEye, [.19, .105, .08], [s * .35, .05, .55], 10); eye.rotation.z = s * -.16;
    const horn = mesh(new THREE.ConeGeometry(.19, 1.0, 5), materials.monster, head, s * .5, .66, -.06); horn.rotation.z = -s * .48; horn.rotation.x = -.17;
    const tusk = mesh(new THREE.ConeGeometry(.09, .37, 5), materials.eye, head, s * .25, -.45, .57); tusk.rotation.x = Math.PI;
    const shoulder = new THREE.Group(); body.add(shoulder); shoulder.position.set(s * .91, 2.73, .04);
    sphere(shoulder, materials.monsterLight, [.48, .51, .46], [0, 0, 0], 9);
    cylinder(shoulder, materials.monster, .32, .42, 1.06, [s * .18, -.69, .04], 7).rotation.z = s * -.13;
    sphere(shoulder, materials.monster, [.36, .33, .36], [s * .24, -1.2, .06], 9);
    cylinder(shoulder, materials.monsterLight, .25, .39, 1.05, [s * .32, -1.68, .13], 7).rotation.z = s * -.24;
    const claw = mesh(new THREE.ConeGeometry(.29, .64, 5), materials.monster, shoulder, s * .34, -2.27, .34); claw.rotation.x = .3; claw.rotation.z = -s * .24;
    for (let k = 0; k < 3; k++) { const spike = mesh(new THREE.ConeGeometry(.13, .52, 5), materials.monsterLight, body, s * (1.01 + k * .05), 3.16 - k * .24, -.2); spike.rotation.z = s * -.8; }
    const leg = new THREE.Group(); body.add(leg); leg.position.set(s * .52, 1.14, -.01);
    sphere(leg, materials.monster, [.45, .66, .44], [0, -.2, 0], 9);
    cylinder(leg, materials.monsterLight, .34, .41, .79, [s * .08, -.81, .04], 7);
    mesh(new THREE.BoxGeometry(.66, .29, .86), materials.monster, leg, s * .08, -1.27, .22);
    for (let c = 0; c < 3; c++) { const toe = mesh(new THREE.ConeGeometry(.12, .38, 5), materials.monsterLight, leg, s * .08 + (c - 1) * .2, -1.31, .66); toe.rotation.x = -Math.PI / 2; }
  }
  for (let i = 0; i < 3; i++) { const spike = mesh(new THREE.ConeGeometry(.18, .65, 5), materials.monsterLight, body, 0, 3.09 - i * .43, -.64); spike.rotation.x = -Math.PI / 2; }
  // glowing toxic sacs
  for (let s of [-1, 1]) sphere(body, materials.monsterEye, [.16, .25, .08], [s * .59, 2.28, .56], 8);
  body.rotation.y = -.42;
  return { root, body, head, health: 100, maxHealth: 100, attack: 0, laser: 2.2, recoil: 0, active: true, kind };
}
const hero = makeHero(); let enemy = makeMonster();
const entities = [enemy];

// Combat FX are pooled lightweight geometries rather than screen-only effects.
const effects = new THREE.Group(); scene.add(effects);
const projectiles = [];
const particles = [];
const ringGeo = new THREE.TorusGeometry(1, .08, 6, 36);
function burst(x, y, z, color = 0x71eaff, count = 12, power = 1) {
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .95 });
  for (let i = 0; i < count; i++) {
    const m = mesh(new THREE.IcosahedronGeometry(.07 + Math.random() * .11, 0), material, effects, x, y, z);
    const v = new THREE.Vector3((Math.random() - .5) * power * 5, Math.random() * power * 4, (Math.random() - .5) * power * 3);
    particles.push({ mesh: m, velocity: v, life: .4 + Math.random() * .7, max: .8 });
  }
}
function shockwave(x, z, color = 0x7dff58, max = 12) {
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9 }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(x, .15, z); effects.add(ring);
  particles.push({ mesh: ring, velocity: new THREE.Vector3(0, 0, 0), life: .8, max: .8, ring: true, scaleTo: max });
}
function projectile(start, end, color, speed = 18, damage = 0) {
  const g = new THREE.Group(); effects.add(g);
  const orb = mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color }), g);
  const light = new THREE.PointLight(color, 4, 3); g.add(light);
  const beam = mesh(new THREE.CylinderGeometry(.055, .055, 1, 6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .7 }), g);
  g.position.copy(start); projectiles.push({ group: g, start: start.clone(), end: end.clone(), speed, damage, life: 2, beam });
}

const ui = {
  player: document.querySelector('#player-health'), playerText: document.querySelector('#player-health-text'), shield: document.querySelector('#shield-bar'), shieldText: document.querySelector('#shield-text'),
  enemy: document.querySelector('#enemy-health'), enemyText: document.querySelector('#enemy-health-text'), enemyName: document.querySelector('#enemy-name'), wave: document.querySelector('#wave-readout'), timer: document.querySelector('#timer'), alert: document.querySelector('#alert-text'), message: document.querySelector('#combat-message'), state: document.querySelector('#enemy-state'), city: document.querySelector('#city-status')
};
let gameState = 'intro', elapsed = 0, wave = 1, combo = 0, comboTimer = 0, cityDamage = 4, alertTimer = 0, enemyAttackClock = 1.8, shieldKey = false;
let cameraShake = 0, endTimer = 0, lastTime = performance.now();
const pressed = new Set(), justPressed = new Set();
function setMessage(text, color) { ui.message.textContent = text; ui.message.style.color = color || ''; }
function updateHud() {
  ui.player.style.width = `${Math.max(0, hero.health)}%`; ui.playerText.textContent = `${Math.ceil(hero.health)}%`;
  ui.shield.style.width = `${hero.shield}%`; ui.shieldText.textContent = `${Math.floor(hero.shield)}%`;
  ui.enemy.style.width = `${Math.max(0, enemy.health / enemy.maxHealth * 100)}%`; ui.enemyText.textContent = `${Math.ceil(enemy.health / enemy.maxHealth * 100)}%`;
  ui.wave.textContent = String(wave).padStart(2, '0'); ui.city.textContent = `CITY DAMAGE ${String(cityDamage).padStart(2, '0')}%`;
  const m = Math.floor(elapsed / 60).toString().padStart(2, '0'), s = Math.floor(elapsed % 60).toString().padStart(2, '0'); ui.timer.textContent = `${m}:${s}`;
}
function takeDamage(amount, source) {
  if (hero.shieldOn) {
    hero.shield = Math.min(100, hero.shield + amount * .8); setMessage('AEGIS // IMPACT ABSORBED', '#c8a4ff');
    burst(hero.root.position.x, 2.1, .55, 0x9f85ff, 12, .7); cameraShake = .12; return;
  }
  hero.health = Math.max(0, hero.health - amount); hero.recoil = .35; cityDamage = Math.min(99, cityDamage + 1);
  setMessage(source === 'laser' ? 'LASER IMPACT // ARMOR DAMAGED' : 'MELEE IMPACT // ARMOR DAMAGED', '#ff7968');
  document.querySelector('#game-shell').classList.add('hurt-flash'); setTimeout(() => document.querySelector('#game-shell').classList.remove('hurt-flash'), 320);
  cameraShake = .24; burst(hero.root.position.x, 2.2, .5, 0xff714d, 10, .65); updateHud();
  if (hero.health <= 0) finish(false);
}
function damageEnemy(amount, heavy = false) {
  enemy.health = Math.max(0, enemy.health - amount); enemy.recoil = heavy ? .7 : .35;
  enemy.root.position.x = Math.min(6.3, enemy.root.position.x + (heavy ? .55 : .22));
  burst(enemy.root.position.x - .45, 2.35, .5, heavy ? 0xff9a53 : 0x93ebff, heavy ? 18 : 9, heavy ? 1.1 : .7);
  combo++; comboTimer = 2.8; setMessage(`${String(combo).padStart(2, '0')} HIT // ${heavy ? 'CRITICAL' : 'DIRECT HIT'}`, heavy ? '#ffc87b' : '#8df4ff'); cameraShake = heavy ? .22 : .1;
  if (enemy.health <= 0) defeatEnemy(); updateHud();
}
function defeatEnemy() {
  enemy.active = false; enemy.root.visible = false; burst(enemy.root.position.x, 2.2, 0, 0xff843f, 38, 2.4); shockwave(enemy.root.position.x, 0, 0xff8c4d, 9); cityDamage = Math.max(0, cityDamage - 4);
  if (wave >= 3) { finish(true); return; }
  wave++; ui.alert.textContent = 'BREACH SIGNATURE MULTIPLYING'; ui.state.textContent = 'NEW CONTACT';
  setMessage('TARGET NEUTRALIZED // REINFORCEMENTS INBOUND', '#8dffb4');
  hero.health = Math.min(100, hero.health + 14); hero.shield = Math.min(100, hero.shield + 18);
  setTimeout(() => {
    if (gameState !== 'playing') return;
    enemy = makeMonster(wave - 1); enemy.maxHealth = 100 + (wave - 1) * 22; enemy.health = enemy.maxHealth;
    ui.enemyName.textContent = ['VOIDSTALKER', 'RIFTBRUTE', 'NIGHTMAW'][wave - 1]; ui.alert.textContent = 'HOSTILE DETECTED'; ui.state.textContent = 'AGGRESSIVE'; updateHud();
  }, 1700);
  updateHud();
}
function doAttack(type) {
  if (gameState !== 'playing' || hero.attack > 0) return;
  if (type === 'ultimate') {
    if (hero.shield < 100) { setMessage('OVERDRIVE OFFLINE // CHARGE AEGIS', '#bd9cff'); ui.alert.textContent = 'CHARGE AEGIS TO 100%'; return; }
    hero.shield = 0; hero.attack = 1.3; hero.body.userData.action = 'ultimate';
    document.querySelector('#game-shell').classList.add('ultimate');
    const flash = document.querySelector('.ultimate-flash'); flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    setMessage('AEGIS OVERDRIVE // PURGE THE BREACH', '#a6ff8a'); ui.alert.textContent = 'OVERDRIVE // MAXIMUM OUTPUT'; cameraShake = .6; shockwave(hero.root.position.x, 0, 0x74ff47, 16); burst(hero.root.position.x, 2.2, .5, 0x8aff50, 65, 3.8);
    if (Math.abs(enemy.root.position.x - hero.root.position.x) < 12) damageEnemy(enemy.health + 1, true);
    setTimeout(() => document.querySelector('#game-shell').classList.remove('ultimate'), 800); return;
  }
  hero.attack = type === 'kick' ? .68 : .48; hero.body.userData.action = type;
  const distance = enemy.root.position.x - hero.root.position.x;
  if (distance < 4.1 && distance > -1.2 && enemy.active) {
    damageEnemy(type === 'kick' ? 18 : 11, type === 'kick');
  } else { setMessage(type === 'kick' ? 'KICK // OUT OF RANGE' : 'PUNCH // OUT OF RANGE', '#bac9cd'); }
}
function startGame() {
  gameState = 'playing'; elapsed = 0; wave = 1; hero.health = 100; hero.shield = 0; cityDamage = 4; combo = 0; hero.root.position.x = -3.5;
  enemy.root.visible = false; enemy = makeMonster(0); enemy.health = enemy.maxHealth = 100; enemy.root.position.x = 3.7;
  ui.enemyName.textContent = 'VOIDSTALKER'; ui.alert.textContent = 'HOSTILE DETECTED'; ui.state.textContent = 'AGGRESSIVE';
  document.querySelector('#intro').classList.add('hidden'); document.querySelector('#result').classList.add('hidden'); updateHud(); setMessage('TARGET ACQUIRED', '#b9d8df');
}
function finish(win) {
  if (gameState !== 'playing') return; gameState = 'result';
  document.querySelector('#result-title').innerHTML = win ? 'SECTOR<br><em>SECURED</em>' : 'SIGNAL<br><em>LOST</em>';
  document.querySelector('#result-copy').textContent = win ? 'Three hostiles neutralized. New Hong Kong still stands.' : 'AEGIS unit disabled. The city needs you back.';
  document.querySelector('#result-time').textContent = ui.timer.textContent; document.querySelector('#result-integrity').textContent = `${100 - cityDamage}%`;
  document.querySelector('#result').classList.remove('hidden');
}
document.querySelector('#start-button').addEventListener('click', startGame);
document.querySelector('#restart-button').addEventListener('click', startGame);

function normalizeKey(key) { if (key === ' ' || key === 'Spacebar') return 'space'; return key.toLowerCase(); }
window.addEventListener('keydown', e => {
  const k = normalizeKey(e.key);
  if (['arrowleft', 'arrowright', ' ', 'arrowup', 'arrowdown'].includes(e.key.toLowerCase())) e.preventDefault();
  if (!pressed.has(k)) justPressed.add(k); pressed.add(k);
  if (gameState === 'intro' && (k === 'enter' || k === 'space')) startGame();
  if (gameState === 'result' && (k === 'enter' || k === 'space')) startGame();
});
window.addEventListener('keyup', e => pressed.delete(normalizeKey(e.key)));
window.addEventListener('blur', () => { pressed.clear(); });
for (const button of document.querySelectorAll('.touch-controls button')) {
  const key = button.dataset.key;
  button.addEventListener('pointerdown', e => { e.preventDefault(); button.setPointerCapture(e.pointerId); if (!pressed.has(key)) justPressed.add(key); pressed.add(key); });
  const release = e => { e.preventDefault(); pressed.delete(key); };
  button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
}

function update(dt, t) {
  if (gameState === 'playing') elapsed += dt;
  const moveLeft = pressed.has('a') || pressed.has('arrowleft'), moveRight = pressed.has('d') || pressed.has('arrowright');
  if (gameState === 'playing') {
    if (moveLeft) hero.root.position.x = Math.max(-8.5, hero.root.position.x - dt * 4.8);
    if (moveRight) hero.root.position.x = Math.min(1.6, hero.root.position.x + dt * 4.8);
    if (justPressed.has('space')) doAttack('punch');
    if (justPressed.has('k')) doAttack('kick');
    if (justPressed.has('e')) doAttack('ultimate');
    hero.shieldOn = pressed.has('shift');
    if (hero.shieldOn) {
      document.querySelector('#game-shell').classList.add('shield-active');
      if (hero.attack <= 0) hero.shield = Math.min(100, hero.shield + dt * 1.7);
    } else document.querySelector('#game-shell').classList.remove('shield-active');
    hero.attack = Math.max(0, hero.attack - dt); hero.recoil = Math.max(0, hero.recoil - dt);
    if (comboTimer > 0) comboTimer -= dt; else combo = 0;
    if (enemy.active && enemy.root.visible) {
      const gap = enemy.root.position.x - hero.root.position.x;
      enemy.attack = Math.max(0, enemy.attack - dt); enemy.laser -= dt; enemy.recoil = Math.max(0, enemy.recoil - dt);
      if (gap > 4.4) enemy.root.position.x -= dt * (wave === 1 ? .48 : .68);
      else if (gap < 2.2) enemy.root.position.x += dt * .35;
      if (enemy.laser <= 0 && gap > 3.1) {
        enemy.laser = 4.3 - wave * .35;
        projectile(new THREE.Vector3(enemy.root.position.x - .55, 2.5, .45), new THREE.Vector3(hero.root.position.x + .1, 1.75, .45), 0xff385e, 19, 14 + wave * 2);
        setMessage('INCOMING // SHIELD NOW', '#ff7281'); ui.alert.textContent = 'INCOMING ENERGY SIGNATURE';
        setTimeout(() => { if (gameState === 'playing') ui.alert.textContent = 'HOSTILE DETECTED'; }, 1100);
      }
      if (gap <= 2.9 && enemy.attack <= 0) {
        enemy.attack = 2.25 - Math.min(.5, wave * .12); enemy.body.userData.lunge = .38;
        setTimeout(() => { if (gameState === 'playing' && Math.abs(enemy.root.position.x - hero.root.position.x) < 3.5) takeDamage(10 + wave * 2, 'melee'); }, 260);
      }
    }
  }
  hero.body.position.y = Math.sin(t * 3.1) * .055;
  hero.body.rotation.z = 0;
  if (hero.body.userData.action && hero.attack > 0) {
    const action = hero.body.userData.action, p = 1 - hero.attack / (action === 'kick' ? .68 : action === 'punch' ? .48 : 1.3);
    if (action === 'punch') hero.limbs.rightArm.rotation.z = -Math.sin(p * Math.PI) * 1.55;
    if (action === 'kick') hero.limbs.rightLeg.rotation.z = -Math.sin(p * Math.PI) * 1.25;
    if (action === 'ultimate') hero.body.scale.setScalar(1 + Math.sin(p * Math.PI) * .08);
    if (hero.attack <= .05) { hero.body.userData.action = null; hero.body.scale.setScalar(1); }
  } else {
    hero.limbs.leftArm.rotation.z = Math.sin(t * 2) * .035; hero.limbs.rightArm.rotation.z = Math.cos(t * 2) * .035;
    hero.limbs.leftLeg.rotation.z = moveLeft || moveRight ? Math.sin(t * 9) * .24 : 0;
    hero.limbs.rightLeg.rotation.z = moveLeft || moveRight ? -Math.sin(t * 9) * .24 : 0;
    hero.limbs.rightArm.rotation.x = hero.shieldOn ? -.48 : 0;
  }
  enemy.body.position.y = Math.sin(t * 2.5 + 1) * .09;
  if (enemy.body.userData.lunge) { enemy.body.position.x = Math.sin(t * 16) * enemy.body.userData.lunge; enemy.body.userData.lunge = Math.max(0, enemy.body.userData.lunge - dt); }
  else enemy.body.position.x = 0;
  if (enemy.recoil > 0) enemy.body.rotation.z = -enemy.recoil * .42;
  else enemy.body.rotation.z = Math.sin(t * 1.6) * .025;
  hero.core.material.emissiveIntensity = hero.shield >= 100 ? 4.8 + Math.sin(t * 12) * 1.3 : hero.shieldOn ? 3 : 2.2;
  if (hero.shieldOn) {
    // A translucent curved shield shell around the mech, visible only while guarding.
    if (!hero.guard) { hero.guard = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x8bbdff, transparent: true, opacity: .12, side: THREE.DoubleSide, wireframe: true })); hero.guard.scale.set(1.3, 2.25, 1); hero.guard.position.set(0, 2.2, .5); hero.root.add(hero.guard); }
    hero.guard.visible = true; hero.guard.material.opacity = .11 + Math.sin(t * 9) * .035;
  } else if (hero.guard) hero.guard.visible = false;
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i], dir = p.end.clone().sub(p.start), len = dir.length(); dir.normalize(); p.group.position.addScaledVector(dir, dt * p.speed); p.life -= dt;
    p.beam.position.set(0, -.48, 0); p.beam.scale.y = len; p.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    if (p.group.position.distanceTo(p.end) < .45 || p.life <= 0) {
      if (p.damage) { if (hero.shieldOn) { hero.shield = Math.min(100, hero.shield + 35); setMessage('AEGIS // LASER ABSORBED +35%', '#caaaff'); burst(hero.root.position.x, 2.1, .5, 0xa895ff, 22, 1.1); cameraShake = .17; } else takeDamage(p.damage, 'laser'); }
      else if (enemy.active) damageEnemy(p.damage || 24, true);
      p.group.removeFromParent(); projectiles.splice(i, 1);
    }
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    if (p.ring) { const scale = (1 - p.life / p.max) * p.scaleTo; p.mesh.scale.set(scale, scale, scale); p.mesh.material.opacity = Math.max(0, p.life / p.max) * .8; }
    else { p.mesh.position.addScaledVector(p.velocity, dt); p.velocity.y -= dt * 4; p.mesh.material.opacity = Math.max(0, p.life / p.max); p.mesh.scale.multiplyScalar(.992); }
    if (p.life <= 0) { p.mesh.removeFromParent(); particles.splice(i, 1); }
  }
  smoke.forEach((s, i) => { s.position.y += dt * (.14 + (i % 3) * .04); s.scale.multiplyScalar(1.0005); if (s.position.y > 8) { s.position.y = 1.6; s.position.x = (rand() - .5) * 18; } });
  cameraShake = Math.max(0, cameraShake - dt * 1.5);
  camera.position.x = Math.sin(t * 42) * cameraShake * .14; camera.position.y = 8.7 + Math.sin(t * 37) * cameraShake * .1;
  camera.lookAt(0, 2.5, 0); updateHud(); justPressed.clear();
}
function animate(now) { requestAnimationFrame(animate); const dt = Math.min(.035, (now - lastTime) / 1000); lastTime = now; const t = now / 1000; update(dt, t); renderer.render(scene, camera); }
requestAnimationFrame(animate);
window.addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.position.z = innerWidth < 760 ? 25 : 21.8; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
