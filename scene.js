import * as THREE from './three.module.js';

const INK = 0x1b1340;
const PAL = [0xffd23f, 0xff5d8f, 0x3ec7f5, 0xff8a3d, 0x7b5cff, 0x5ddb7a];

/* ---------- toon helpers ---------- */
const gradientMap = new THREE.DataTexture(new Uint8Array([70, 140, 210, 255]), 4, 1, THREE.RedFormat);
gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter;
gradientMap.needsUpdate = true;

const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

function mesh(geo, color, o = {}) {
  const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color, gradientMap }));
  const s = o.ol === undefined ? 1.06 : o.ol;
  if (s) {
    const ol = new THREE.Mesh(geo, inkMat);
    if (Array.isArray(s)) ol.scale.set(s[0], s[1], s[2]); else ol.scale.setScalar(s);
    m.add(ol);
  }
  if (o.p) m.position.set(o.p[0], o.p[1], o.p[2]);
  if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
  if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
  return m;
}

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* ---------- canvas textures ---------- */
function drawTenge(g, cx, cy, k, color) {
  g.strokeStyle = color; g.lineCap = 'round'; g.lineWidth = 20 * k;
  g.beginPath();
  g.moveTo(cx - 52 * k, cy - 42 * k); g.lineTo(cx + 52 * k, cy - 42 * k);
  g.moveTo(cx - 52 * k, cy - 8 * k); g.lineTo(cx + 52 * k, cy - 8 * k);
  g.moveTo(cx, cy - 42 * k); g.lineTo(cx, cy + 58 * k);
  g.stroke();
}

function coinTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = '#1b1340'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke();
  g.strokeStyle = '#ffb81f'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 98, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(80, 70, 30, 12, -0.7, 0, 7); g.fill();
  drawTenge(g, 128, 118, 1.1, '#1b1340');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function percentSprite(color) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = color; g.strokeStyle = '#1b1340'; g.lineWidth = 8;
  g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.strokeStyle = '#1b1340'; g.lineWidth = 7; g.font = '900 74px Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeText('%', 64, 70); g.fillText('%', 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: t }));
}

function flagTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#00afca'; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = '#ffd23f'; g.lineWidth = 6;
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    g.beginPath(); g.moveTo(128 + Math.cos(a) * 36, 80 + Math.sin(a) * 36);
    g.lineTo(128 + Math.cos(a) * 54, 80 + Math.sin(a) * 54); g.stroke();
  }
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(128, 80, 30, 0, 7); g.fill();
  g.fillRect(14, 20, 12, 120);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- props ---------- */
function tree(x, z, s = 1) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.28, 1, 8), 0x8a5a2b, { p: [0, 0.5, 0], ol: [1.25, 1.03, 1.25] }));
  g.add(mesh(new THREE.ConeGeometry(1.1, 1.8, 10), 0x2fb66b, { p: [0, 1.8, 0] }));
  g.add(mesh(new THREE.ConeGeometry(0.8, 1.5, 10), 0x45d17f, { p: [0, 2.7, 0] }));
  g.position.set(x, 0, z); g.scale.setScalar(s);
  return g;
}

function island(r) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r, r, 0.7, 40), 0x5ddb7a, { p: [0, -0.35, 0], ol: [1.03, 1.12, 1.03] }));
  g.add(mesh(new THREE.ConeGeometry(r * 0.98, r * 1.2, 32), 0x9b6a3c, { p: [0, -0.7 - r * 0.6, 0], r: [Math.PI, 0, 0], ol: 1.04 }));
  const flowerGeo = new THREE.SphereGeometry(0.13, 8, 6);
  for (let i = 0; i < 12; i++) {
    const a = rnd() * 6.28, d = r * (0.55 + rnd() * 0.4);
    const f = mesh(flowerGeo, PAL[(rnd() * 3 | 0)], { p: [Math.cos(a) * d, 0.12, Math.sin(a) * d], ol: 1.3 });
    g.add(f);
  }
  return g;
}

function cloud() {
  const g = new THREE.Group();
  [[0, 0, 0, 2], [1.9, -0.25, 0.2, 1.6], [-1.9, -0.3, 0.1, 1.5], [0.8, 0.9, 0, 1.5], [-0.9, 0.7, 0.1, 1.3]]
    .forEach(([x, y, z, r]) => g.add(mesh(new THREE.SphereGeometry(r, 16, 12), 0xffffff, { p: [x, y, z], ol: 1.07 })));
  g.scale.set(1, 0.8, 0.8);
  return g;
}

function coin(r, h, faceMat, both) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r, r, h, 40), 0xffb81f, { ol: [1.05, 1.3, 1.05] }));
  const geo = new THREE.CircleGeometry(r * 0.9, 40);
  const top = new THREE.Mesh(geo, faceMat);
  top.rotation.x = -Math.PI / 2; top.position.y = h / 2 + 0.012;
  g.add(top);
  if (both) {
    const bot = new THREE.Mesh(geo, faceMat);
    bot.rotation.set(Math.PI / 2, 0, Math.PI); bot.position.y = -h / 2 - 0.012;
    g.add(bot);
  }
  return g;
}

/* ---------- model 1: coins ---------- */
function buildCoins() {
  const group = new THREE.Group();
  const faceMat = new THREE.MeshBasicMaterial({ map: coinTexture() });
  group.add(island(5.6));
  group.add(tree(-4, -2.2, 1.1), tree(4.1, -1.5, 0.9), tree(3, -3.6, 0.8));

  const stack = (x, z, n, r) => {
    for (let i = 0; i < n; i++) {
      const c = coin(r, 0.4, faceMat, false);
      c.position.set(x + (i % 2) * 0.1 - 0.05, 0.2 + i * 0.42, z);
      c.rotation.y = i * 0.7;
      group.add(c);
    }
  };
  stack(-1.5, 0.5, 8, 1.5);
  stack(1.9, 1.5, 5, 1.3);
  stack(0.6, -1.8, 11, 1.2);

  const big = new THREE.Group();
  const bc = coin(1.9, 0.5, faceMat, true);
  bc.rotation.x = Math.PI / 2;
  big.add(bc);
  big.position.set(0.3, 6.4, 0.5);
  group.add(big);

  const orbit = [];
  for (let i = 0; i < 6; i++) {
    const c = coin(0.5, 0.14, faceMat, true);
    c.rotation.x = Math.PI / 2;
    const w = new THREE.Group(); w.add(c); group.add(w);
    orbit.push({ w, c, ph: i * Math.PI / 3, rad: 4 + (i % 2) * 0.8, y: 3 + (i % 3) * 1.8 });
  }

  return {
    group,
    update(t) {
      big.rotation.y = t * 1.6;
      big.position.y = 6.4 + Math.sin(t * 1.7) * 0.35;
      orbit.forEach(o => {
        const a = t * 0.7 + o.ph;
        o.w.position.set(Math.cos(a) * o.rad, o.y + Math.sin(t * 2 + o.ph) * 0.3, Math.sin(a) * o.rad);
        o.w.rotation.y = t * 3 + o.ph;
      });
    }
  };
}

/* ---------- model 2: bank ---------- */
function buildBank() {
  const group = new THREE.Group();
  group.add(island(7.2));
  group.add(tree(-6, 2, 1.2), tree(6.1, 2.5, 1.1), tree(-5.2, -3.5, 1));

  const b = new THREE.Group();
  b.add(mesh(new THREE.BoxGeometry(9.6, 0.45, 6.4), 0xfff0c9, { p: [0, 0.22, 0], ol: 1.03 }));
  b.add(mesh(new THREE.BoxGeometry(8.8, 0.45, 5.6), 0xfff0c9, { p: [0, 0.67, 0], ol: 1.03 }));
  b.add(mesh(new THREE.BoxGeometry(7.4, 4, 3.2), 0xffe2a8, { p: [0, 2.9, -0.4], ol: 1.03 }));
  b.add(mesh(new THREE.BoxGeometry(1.5, 2.4, 0.2), 0x7b5cff, { p: [0, 1.95, 1.25], ol: 1.1 }));
  for (let i = 0; i < 6; i++) {
    const x = -3.3 + i * 1.32;
    b.add(mesh(new THREE.CylinderGeometry(0.42, 0.46, 3.7, 16), 0xffffff, { p: [x, 2.9, 1.9], ol: [1.2, 1.01, 1.2] }));
    b.add(mesh(new THREE.BoxGeometry(1.1, 0.25, 1.1), 0xfff0c9, { p: [x, 4.85, 1.9], ol: 1.05 }));
  }
  b.add(mesh(new THREE.BoxGeometry(9, 0.8, 5), 0xffd23f, { p: [0, 5.3, 0.2], ol: 1.03 }));
  const ped = mesh(new THREE.CylinderGeometry(5, 5, 4.6, 3), 0x3ec7f5, { p: [0, 6.45, 0.2], r: [-Math.PI / 2, 0, 0], s: [1, 1, 0.3], ol: 1.03 });
  b.add(ped);

  const faceMat = new THREE.MeshBasicMaterial({ map: coinTexture() });
  const sign = coin(0.85, 0.25, faceMat, true);
  sign.rotation.x = Math.PI / 2; sign.position.set(0, 6.55, 2.6);
  b.add(sign);

  const pole = mesh(new THREE.CylinderGeometry(0.07, 0.07, 3, 8), 0x1b1340, { p: [0, 8.6, 0.2], ol: 0 });
  b.add(pole);
  const flagGeo = new THREE.PlaneGeometry(2.4, 1.5, 14, 6);
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ map: flagTexture(), side: THREE.DoubleSide }));
  flag.position.set(1.27, 9.4, 0.2);
  b.add(flag);
  const orig = Float32Array.from(flagGeo.attributes.position.array);

  b.scale.setScalar(0.85);
  group.add(b);

  const coins = [];
  for (let i = 0; i < 5; i++) {
    const c = coin(0.5, 0.14, faceMat, true);
    c.rotation.x = Math.PI / 2;
    const w = new THREE.Group(); w.add(c); group.add(w);
    coins.push({ w, ph: i * 1.3 });
  }

  return {
    group,
    update(t) {
      const pos = flagGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = orig[i * 3];
        const k = (x + 1.2) / 2.4;
        pos.setZ(i, Math.sin(x * 3 - t * 6) * 0.14 * k + orig[i * 3 + 2]);
        pos.setY(i, orig[i * 3 + 1] + Math.sin(x * 2 - t * 5) * 0.04 * k);
      }
      pos.needsUpdate = true;
      sign.rotation.z = Math.sin(t * 2) * 0.1;
      coins.forEach(o => {
        const a = t * 0.6 + o.ph;
        o.w.position.set(Math.cos(a) * 8.2, 2 + ((t * 0.8 + o.ph) % 6), Math.sin(a) * 3.5 + 1);
        o.w.rotation.y = t * 3 + o.ph;
      });
    }
  };
}

/* ---------- model 3: rocket ---------- */
function buildRocket() {
  const group = new THREE.Group();
  group.add(island(5.4));
  group.add(tree(-4.2, -2, 1), tree(4, -2.6, 1.1));

  [[1.6, 0x5ddb7a], [2.8, 0xffd23f], [4, 0xff8a3d]].forEach(([h, c], i) => {
    group.add(mesh(new THREE.BoxGeometry(1.1, h, 1.1), c, { p: [-3.4 + i * 1.35, h / 2, 2.4], ol: 1.05 }));
  });

  const rk = new THREE.Group();
  rk.add(mesh(new THREE.CapsuleGeometry(1.1, 2.6, 8, 24), 0xffffff, { ol: 1.05 }));
  rk.add(mesh(new THREE.ConeGeometry(1.1, 1.9, 24), 0xff5d8f, { p: [0, 3.05, 0], ol: 1.05 }));
  rk.add(mesh(new THREE.TorusGeometry(1.11, 0.13, 8, 32), 0xffd23f, { p: [0, -0.7, 0], r: [Math.PI / 2, 0, 0], ol: 1.12 }));
  rk.add(mesh(new THREE.SphereGeometry(0.55, 20, 16), 0x3ec7f5, { p: [0, 0.9, 0.78], s: [1, 1, 0.5], ol: 1.1 }));
  rk.add(mesh(new THREE.TorusGeometry(0.58, 0.11, 8, 24), 0xffd23f, { p: [0, 0.9, 0.95], ol: 1.15 }));
  for (let i = 0; i < 3; i++) {
    const piv = new THREE.Group(); piv.rotation.y = i * Math.PI * 2 / 3;
    piv.add(mesh(new THREE.BoxGeometry(0.28, 1.7, 1.5), 0xff5d8f, { p: [1.2, -1.9, 0], r: [0, 0, -0.35], ol: 1.1 }));
    rk.add(piv);
  }
  rk.add(mesh(new THREE.CylinderGeometry(0.55, 0.8, 0.5, 16), 0x4a3f86, { p: [0, -2.65, 0] }));
  const flame = new THREE.Group(); flame.position.y = -2.9;
  flame.add(mesh(new THREE.ConeGeometry(0.75, 2.6, 16), 0xff8a3d, { p: [0, -1.3, 0], r: [Math.PI, 0, 0], ol: 1.08 }));
  flame.add(mesh(new THREE.ConeGeometry(0.4, 1.6, 16), 0xffe14d, { p: [0, -0.8, 0], r: [Math.PI, 0, 0], ol: 0 }));
  rk.add(flame);

  const puffGeo = new THREE.SphereGeometry(0.6, 12, 10);
  const puffs = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
    rk.add(m); puffs.push(m);
  }
  rk.position.set(1, 6.6, 0);
  group.add(rk);

  const pcts = [0xff5d8f, 0x7b5cff, 0x3ec7f5, 0xff8a3d].map(c => { const s = percentSprite('#' + c.toString(16).padStart(6, '0')); s.scale.setScalar(1.9); group.add(s); return s; });

  return {
    group,
    update(t) {
      rk.position.y = 6.6 + Math.sin(t * 2) * 0.4;
      rk.rotation.z = -0.3 + Math.sin(t * 1.3) * 0.06;
      rk.rotation.y = Math.sin(t * 0.8) * 0.3;
      flame.scale.set(1 + Math.sin(t * 40) * 0.1, 1 + Math.sin(t * 33) * 0.22, 1);
      puffs.forEach((p, i) => {
        const k = (t * 0.55 + i / puffs.length) % 1;
        p.position.set(Math.sin(i * 2 + t) * 0.5 * k, -3.6 - k * 5, Math.cos(i * 3) * 0.4 * k);
        p.scale.setScalar(0.5 + k * 1.6);
        p.material.opacity = 1 - k;
      });
      pcts.forEach((s, i) => {
        const a = t * 0.8 + i * Math.PI / 2;
        s.position.set(1 + Math.cos(a) * 4.6, 5.8 + Math.sin(t * 1.4 + i) * 0.9, Math.sin(a) * 4.6);
      });
    }
  };
}

/* ---------- stage ---------- */
const CENTERS = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(40, 0, -14), new THREE.Vector3(-36, 0, -18)];
const LOOKY = [3.6, 3.8, 4.4];

export class Stage {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb7a8ff, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(6, 12, 9);
    this.scene.add(sun);

    this.models = [buildCoins(), buildBank(), buildRocket()];
    this.models.forEach((m, i) => { m.group.position.copy(CENTERS[i]); m.bounce = 0; this.scene.add(m.group); });

    this.clouds = [];
    for (let i = 0; i < 24; i++) {
      const c = cloud();
      c.position.set(-100 + rnd() * 200, -6 + rnd() * 30, -28 - rnd() * 34);
      c.scale.multiplyScalar(0.8 + rnd() * 1.3);
      c.userData.v = 0.4 + rnd() * 0.9;
      this.scene.add(c); this.clouds.push(c);
    }

    this.sparks = [];
    const octa = new THREE.OctahedronGeometry(0.28);
    for (let i = 0; i < 70; i++) {
      const m = new THREE.Mesh(octa, new THREE.MeshBasicMaterial({ color: PAL[i % PAL.length] }));
      const c = CENTERS[i % 3], a = rnd() * 6.28, d = 7 + rnd() * 9;
      m.position.set(c.x + Math.cos(a) * d, rnd() * 14, c.z + Math.sin(a) * d * 0.6);
      m.userData = { ph: rnd() * 6, y: m.position.y, s: 0.6 + rnd() };
      m.scale.setScalar(m.userData.s);
      this.scene.add(m); this.sparks.push(m);
    }

    this.cur = null; this.tw = null; this.lastM = -1; this.rollDir = 1;
    this.mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    window.addEventListener('pointermove', e => {
      this.mouse.x = e.clientX / window.innerWidth - 0.5;
      this.mouse.y = e.clientY / window.innerHeight - 0.5;
    });
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  resize() {
    this.w = window.innerWidth; this.h = window.innerHeight;
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    if (this.pose && !this.tw) this.cur = this.calc(this.pose);
  }

  calc(p) {
    const c = CENTERS[p.m];
    const look = new THREE.Vector3(c.x, LOOKY[p.m] + (p.ly || 0), c.z);
    const dir = new THREE.Vector3(Math.sin(p.a) * Math.cos(p.e), Math.sin(p.e), Math.cos(p.a) * Math.cos(p.e));
    let d = p.d, sx = p.x, sy = p.y;
    const asp = this.w / this.h;
    if (asp < 1.1) { // portrait: text on top, model below
      d = Math.max(d, 9 / (0.364 * asp));
      sy = -0.27;
      sx = 0;
    }
    return { pos: look.clone().add(dir.multiplyScalar(d)), look, sx, sy, fov: 40, roll: 0 };
  }

  setPose(p, instant) {
    this.pose = p;
    const to = this.calc(p);
    if (instant || !this.cur) {
      this.cur = to; this.tw = null; this.lastM = p.m;
      return;
    }
    const from = { pos: this.cur.pos.clone(), look: this.cur.look.clone(), sx: this.cur.sx, sy: this.cur.sy };
    const far = p.m !== this.lastM;
    this.rollDir *= -1;
    this.tw = {
      from, to, t0: performance.now(),
      dur: far ? 2200 : 1500,
      arc: far ? from.look.distanceTo(to.look) * 0.22 + 3 : 1.2,
      fovk: far ? 16 : 7,
      roll: (far ? 0.16 : 0.07) * this.rollDir
    };
    if (far) this.models[p.m].bounce = 1;
    this.lastM = p.m;
  }

  start() {
    this.last = performance.now() / 1000;
    const loop = now => {
      requestAnimationFrame(loop);
      const t = now / 1000, dt = Math.min(0.05, t - this.last);
      this.last = t;
      this.update(t, dt);
      this.renderer.render(this.scene, this.camera);
    };
    requestAnimationFrame(loop);
  }

  update(t, dt) {
    const cur = this.cur;
    if (!cur) return;
    if (this.tw) {
      const tw = this.tw;
      const k = Math.min(1, (performance.now() - tw.t0) / tw.dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      cur.pos.lerpVectors(tw.from.pos, tw.to.pos, e);
      cur.look.lerpVectors(tw.from.look, tw.to.look, e);
      cur.pos.y += Math.sin(Math.PI * k) * tw.arc;
      cur.sx = tw.from.sx + (tw.to.sx - tw.from.sx) * e;
      cur.sy = tw.from.sy + (tw.to.sy - tw.from.sy) * e;
      cur.fov = 40 + Math.sin(Math.PI * k) * tw.fovk;
      cur.roll = Math.sin(Math.PI * k) * tw.roll;
      if (k >= 1) {
        cur.pos.copy(tw.to.pos); cur.look.copy(tw.to.look);
        cur.fov = 40; cur.roll = 0; this.tw = null;
      }
    }

    const m = this.mouse;
    m.sx += (m.x - m.sx) * 0.05; m.sy += (m.y - m.sy) * 0.05;
    const cam = this.camera;
    cam.position.copy(cur.pos);
    cam.position.x += Math.sin(t * 0.35) * 0.45 + m.sx * 1.6;
    cam.position.y += Math.cos(t * 0.27) * 0.3 - m.sy * 1.0;
    cam.up.set(0, 1, 0);
    cam.lookAt(cur.look);
    if (cur.roll) cam.rotateZ(cur.roll);
    cam.fov = cur.fov;
    cam.setViewOffset(this.w, this.h, -cur.sx * this.w, cur.sy * this.h, this.w, this.h);

    this.models.forEach((md, i) => {
      md.update(t, dt);
      md.group.rotation.y = Math.sin(t * 0.3 + i) * 0.12;
      md.group.position.y = CENTERS[i].y + Math.sin(t * 0.9 + i * 2) * 0.25;
      md.bounce *= Math.exp(-dt * 2.2);
      md.group.scale.setScalar(1 + 0.12 * md.bounce * Math.sin(t * 13));
    });
    this.clouds.forEach(c => { c.position.x += dt * c.userData.v; if (c.position.x > 105) c.position.x = -105; });
    this.sparks.forEach(s => {
      const u = s.userData;
      s.position.y = u.y + Math.sin(t * 1.2 + u.ph) * 0.6;
      s.rotation.y = t * 1.5 + u.ph; s.rotation.x = t + u.ph;
      s.scale.setScalar(u.s * (0.8 + 0.3 * Math.sin(t * 3 + u.ph)));
    });
  }
}
