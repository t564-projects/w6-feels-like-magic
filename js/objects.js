import * as THREE from 'three';

// ---------- small canvas texture helpers (everything is drawn in code, no image files) ----------

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const cache = {};
function cached(key, make) { return cache[key] || (cache[key] = make()); }

export const glowTex = () => cached('glow', () => canvasTex(128, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.15, 'rgba(255,255,255,0.55)');
  r.addColorStop(0.4, 'rgba(255,255,255,0.12)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
}));

const spikeTex = (n) => cached('spike' + n, () => canvasTex(256, 256, (g, w, h) => {
  g.translate(w / 2, h / 2);
  for (let i = 0; i < n; i++) {
    g.save();
    g.rotate((i * Math.PI) / n + (n === 6 ? Math.PI / 2 : 0));
    const l = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    l.addColorStop(0, 'rgba(255,255,255,0)');
    l.addColorStop(0.5, 'rgba(255,255,255,0.9)');
    l.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = l;
    g.fillRect(-w / 2, -1.5, w, 3);
    g.restore();
  }
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 40);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(-w / 2, -h / 2, w, h);
}));

const ringTexture = () => cached('ring', () => canvasTex(128, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, w * 0.36, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,0)');
  r.addColorStop(0.55, 'rgba(255,255,255,1)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
}));

// a flat disc that is bright and orange near the hole, fading outward (for accretion discs)
const discTex = () => cached('disc', () => canvasTex(256, 256, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0.0, 'rgba(255,255,255,0)');
  r.addColorStop(0.3, 'rgba(255,255,255,1)');
  r.addColorStop(0.45, 'rgba(255,255,255,0.7)');
  r.addColorStop(0.75, 'rgba(255,255,255,0.15)');
  r.addColorStop(1.0, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 90; i++) { // streaks so the disc looks like it is swirling
    g.strokeStyle = `rgba(0,0,0,${0.08 + Math.random() * 0.12})`;
    g.lineWidth = 0.6 + Math.random() * 1.2;
    g.beginPath();
    g.arc(w / 2, h / 2, 30 + Math.random() * 98, Math.random() * 6.28, Math.random() * 6.28);
    g.stroke();
  }
}));

function bandTexture(colors, seed = 1) {
  return canvasTex(256, 128, (g, w, h) => {
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let y = 0;
    while (y < h) {
      const bh = 3 + rnd() * 12;
      g.fillStyle = colors[Math.floor(rnd() * colors.length)];
      g.fillRect(0, y, w, bh);
      y += bh;
    }
    for (let i = 0; i < 60; i++) { // swirls
      g.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.06})`;
      g.beginPath();
      g.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 22, 1 + rnd() * 3, 0, 0, 6.28);
      g.fill();
    }
  });
}

function noiseTexture(base, spots, count, seed = 3, rMax = 14) {
  return canvasTex(256, 128, (g, w, h) => {
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      const x = rnd() * w, y = rnd() * h, r = 1 + rnd() * rMax;
      g.fillStyle = spots[Math.floor(rnd() * spots.length)];
      g.beginPath(); g.arc(x, y, r, 0, 6.28); g.fill();
      if (x < rMax) { g.beginPath(); g.arc(x + w, y, r, 0, 6.28); g.fill(); }
    }
  });
}

function glow(color, size, opacity = 1) {
  const m = new THREE.SpriteMaterial({
    map: glowTex(), color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const s = new THREE.Sprite(m);
  s.scale.setScalar(size);
  return s;
}

function spikes(color, size, n = 4, opacity = 0.9) {
  const m = new THREE.SpriteMaterial({
    map: spikeTex(n), color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const s = new THREE.Sprite(m);
  s.scale.setScalar(size);
  return s;
}

const add = THREE.AdditiveBlending;

function sphere(r, mat, seg = 48) { return new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2 | 0), mat); }
const lambert = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });

function orbitLine(radius, color = 0xffffff, opacity = 0.18) {
  const pts = [];
  for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius)); }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: add, depthWrite: false }));
}

function beamGeometry(radius, length) {
  const g = new THREE.ConeGeometry(radius, length, 24, 1, true);
  g.rotateX(Math.PI); g.translate(0, length / 2, 0); // apex at origin, opening upward
  return g;
}
const beamMat = (color, opacity) => new THREE.MeshBasicMaterial({
  color, transparent: true, opacity, blending: add, depthWrite: false, side: THREE.DoubleSide,
});

// ---------- every builder returns { group, update(time, dt), viewDist } ----------

function planetLike({ r, map, color, ring, moons = [], tilt = 0, glowColor, viewDist }) {
  const group = new THREE.Group();
  const body = sphere(r, lambert(map ? { map } : { color }));
  body.rotation.z = tilt;
  group.add(body);
  if (glowColor) group.add(glow(glowColor, r * 4.2, 0.45));
  if (ring) {
    const rm = new THREE.Mesh(new THREE.RingGeometry(r * ring.inner, r * ring.outer, 128),
      new THREE.MeshBasicMaterial({
        map: ring.tex, color: ring.color ?? 0xffffff, transparent: true, side: THREE.DoubleSide,
        opacity: ring.opacity ?? 0.85, depthWrite: false,
      }));
    rm.rotation.x = -Math.PI / 2 + (ring.tilt ?? 0.45);
    group.add(rm);
  }
  const moonMeshes = moons.map((m) => {
    const mesh = sphere(m.r, lambert({ color: m.c, emissive: m.c, emissiveIntensity: 0.25 }), 16);
    group.add(mesh);
    if (m.trail !== false) group.add(orbitLine(m.a, 0xffffff, 0.12));
    return { mesh, ...m };
  });
  return {
    group, viewDist: viewDist ?? r * 6,
    update(t) {
      body.rotation.y = t * 0.15;
      for (const m of moonMeshes) {
        const a = t * m.s + m.p;
        m.mesh.position.set(Math.cos(a) * m.a, Math.sin(a * 0.5) * 0.05, Math.sin(a) * m.a);
      }
    },
  };
}

function ringStripes(colors) {
  return canvasTex(256, 256, (g, w, h) => {
    const cx = w / 2;
    for (let i = 0; i < 90; i++) {
      const rad = (i / 90) * cx;
      g.strokeStyle = colors[i % colors.length].replace('A', (0.25 + ((i * 37) % 60) / 100).toFixed(2));
      g.lineWidth = cx / 90 + 0.6;
      g.beginPath(); g.arc(cx, cx, rad, 0, 6.28); g.stroke();
    }
  });
}

const builders = {
  cluster() {
    const group = new THREE.Group();
    const n = 46, pts = [];
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 3.6, (Math.random() - 0.5) * 2);
      pts.push(p); pos.set([p.x, p.y, p.z], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    group.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.28, map: glowTex(), color: 0xfff1d0, transparent: true, blending: add, depthWrite: false })));
    // constellation lines between near neighbours
    const seg = [];
    for (let i = 0; i < n; i++) {
      const near = pts.map((p, j) => [p.distanceTo(pts[i]), j]).filter(([d, j]) => j > i && d < 1.7).sort((a, b) => a[0] - b[0]).slice(0, 1);
      for (const [, j] of near) seg.push(pts[i], pts[j]);
    }
    group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg),
      new THREE.LineBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.45, blending: add, depthWrite: false })));
    return { group, viewDist: 8, update(t) { group.rotation.y = Math.sin(t * 0.2) * 0.3; } };
  },

  supernova() {
    const group = new THREE.Group();
    const n = 1600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const palette = [new THREE.Color(0x4fd8ff), new THREE.Color(0xff6a4a), new THREE.Color(0xffd27a), new THREE.Color(0xc77dff)];
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(1.1 + Math.random() * 1.4);
      v.y *= 0.75;
      // wispy filaments
      v.x += Math.sin(v.y * 5) * 0.12; v.z += Math.cos(v.x * 4) * 0.12;
      pos.set([v.x, v.y, v.z], i * 3);
      const c = palette[Math.floor(Math.random() * palette.length)];
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const shell = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, map: glowTex(), transparent: true, blending: add, depthWrite: false, opacity: 0.9 }));
    group.add(shell);
    const core = glow(0xbfe8ff, 1.6, 1); group.add(core);
    group.add(glow(0xff7a4a, 5.5, 0.18));
    return {
      group, viewDist: 8,
      update(t) { shell.rotation.y = t * 0.08; const p = 1 + Math.sin(t * 1.6) * 0.04; shell.scale.setScalar(p); core.scale.setScalar(1.5 + Math.sin(t * 9) * 0.35); },
    };
  },

  sun() {
    const group = new THREE.Group();
    group.add(sphere(0.9, new THREE.MeshBasicMaterial({ color: 0xffd66b })));
    group.add(glow(0xffb347, 5.2, 0.9));
    group.add(glow(0xff8a3a, 9, 0.25));
    const planets = [
      { a: 1.8, r: 0.1, c: 0xb0a090, s: 1.6 }, { a: 2.5, r: 0.17, c: 0xe8c07a, s: 1.1 },
      { a: 3.3, r: 0.18, c: 0x4a8ad8, s: 0.8 }, { a: 4.2, r: 0.14, c: 0xd9603c, s: 0.55 },
    ].map((p, i) => { const m = sphere(p.r, new THREE.MeshBasicMaterial({ color: p.c }), 16); group.add(m); group.add(orbitLine(p.a, 0xffffff, 0.16)); return { ...p, m, ph: i * 1.7 }; });
    return { group, viewDist: 9, update(t) { for (const p of planets) { const a = t * p.s * 0.6 + p.ph; p.m.position.set(Math.cos(a) * p.a, 0, Math.sin(a) * p.a); } } };
  },

  jupiter() {
    return planetLike({
      r: 1.15, map: bandTexture(['#d8b48a', '#b9835a', '#efe0c4', '#a2623f', '#e6cfa8'], 7), glowColor: 0xffd7a0, viewDist: 8,
      moons: [
        { a: 1.9, r: 0.09, c: 0xffe27a, s: 2.6, p: 0 }, { a: 2.5, r: 0.08, c: 0xe8f2ff, s: 1.7, p: 2 },
        { a: 3.2, r: 0.12, c: 0xc8c0b0, s: 1.1, p: 4 }, { a: 4.0, r: 0.11, c: 0x8a7a6a, s: 0.7, p: 1 },
      ],
    });
  },

  saturn() {
    return planetLike({
      r: 0.95, map: bandTexture(['#e8d6a0', '#d9bf84', '#f2e6c0', '#c8a96a'], 11), glowColor: 0xffe8b0, viewDist: 8.5,
      ring: { inner: 1.35, outer: 2.5, tex: ringStripes(['rgba(235,215,170,A)', 'rgba(200,175,130,A)', 'rgba(250,235,200,A)']), opacity: 0.9, tilt: 0.42 },
      moons: [{ a: 3.4, r: 0.13, c: 0xe8a050, s: 0.6, p: 1 }],
    });
  },

  uranus() {
    return planetLike({
      r: 0.85, color: 0x9fe6ee, glowColor: 0x9fe6ee, tilt: 1.7, viewDist: 7,
      ring: { inner: 1.4, outer: 1.75, tex: ringStripes(['rgba(200,235,240,A)']), opacity: 0.55, tilt: 0.1 },
      moons: [{ a: 2.3, r: 0.07, c: 0xcfd6d9, s: 1.2, p: 2 }],
    });
  },

  neptune() {
    return planetLike({
      r: 0.85, map: bandTexture(['#2c55c8', '#3a6ae0', '#24449c', '#5586f0'], 5), glowColor: 0x5a7aff, viewDist: 7,
      moons: [{ a: 2.0, r: 0.08, c: 0xe8d8e0, s: 1.4, p: 0 }],
    });
  },

  pluto() {
    const map = canvasTex(256, 128, (g, w, h) => {
      g.fillStyle = '#b89a82'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(90,60,50,${Math.random() * 0.25})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 9, 0, 6.28); g.fill(); }
      // Pluto's famous heart
      g.fillStyle = 'rgba(250,240,230,0.92)';
      g.beginPath(); const x = 130, y = 62;
      g.moveTo(x, y + 22); g.bezierCurveTo(x - 38, y - 4, x - 18, y - 36, x, y - 12); g.bezierCurveTo(x + 18, y - 36, x + 38, y - 4, x, y + 22); g.fill();
    });
    const p = planetLike({ r: 0.6, map, glowColor: 0xe8d0c0, viewDist: 5, moons: [{ a: 1.2, r: 0.28, c: 0x9a8a80, s: 0.9, p: 0, trail: false }] });
    const orig = p.update;
    p.update = (t) => { orig(t); p.group.children[0].rotation.y = 4.2 + Math.sin(t * 0.1) * 0.2; };
    return p;
  },

  mars() {
    const group = new THREE.Group();
    const map = noiseTexture('#b5532e', ['#8c3a20', '#d98a5a', '#a0472a', '#f0d8c8'], 160, 9, 10);
    const body = sphere(0.9, lambert({ map })); group.add(body);
    group.add(glow(0xff7a4a, 4, 0.3));
    // two rover beacons on the surface
    const markers = [[0.5, 0.35], [-0.9, -0.2]].map(([az, el]) => {
      const m = new THREE.Group();
      const p = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).multiplyScalar(0.93);
      m.position.copy(p); m.add(glow(0x9fe8ff, 0.5, 1)); body.add(m); return m;
    });
    return { group, viewDist: 5.5, update(t) { body.rotation.y = t * 0.12; markers.forEach((m, i) => m.children[0].scale.setScalar(0.45 + Math.sin(t * 3 + i * 2) * 0.12)); } };
  },

  moon() {
    const group = new THREE.Group();
    const map = noiseTexture('#6e6e72', ['#55555a', '#8a8a90', '#48484d', '#606066'], 260, 4, 9);
    const body = sphere(0.9, lambert({ map })); group.add(body);
    group.add(glow(0xcfe0ff, 3.4, 0.1));
    // a tiny flag and a glowing landing spot
    const flag = new THREE.Group();
    flag.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })));
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshBasicMaterial({ color: 0xff5a5a, side: THREE.DoubleSide }));
    cloth.position.set(0.11, 0.09, 0); flag.add(cloth);
    const beacon = glow(0xffffff, 0.35, 0.9); beacon.position.set(0, 0.16, 0); flag.add(beacon);
    flag.position.set(0, 0.9, 0);
    body.add(flag);
    return { group, viewDist: 5, update(t) { body.rotation.y = t * 0.05; } };
  },

  probe() {
    const group = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: 0xd9b45a, metalness: 0.9, roughness: 0.3, emissive: 0x3a2a08 });
    const craft = new THREE.Group();
    craft.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 10), gold));
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 10, 0, Math.PI * 2, 0, Math.PI / 3), new THREE.MeshStandardMaterial({ color: 0xf0f0f0, side: THREE.DoubleSide, roughness: 0.5 }));
    dish.position.y = 0.16; craft.add(dish);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 6), gold); boom.rotation.z = Math.PI / 2; boom.position.set(0.7, -0.05, 0); craft.add(boom);
    craft.add(glow(0xffe6a0, 1.1, 0.5));
    craft.rotation.x = 0.4; group.add(craft);
    // light trail showing the way it came
    const trail = new THREE.Mesh(beamGeometry(0.05, 7), beamMat(0xffd27a, 0.28));
    trail.rotation.z = Math.PI / 2; trail.position.x = -0.5; group.add(trail);
    return { group, viewDist: 4.5, update(t) { craft.rotation.y = t * 0.4; craft.position.y = Math.sin(t * 0.7) * 0.06; } };
  },

  star({ color = 0xfff0c0 } = {}) {
    const group = new THREE.Group();
    group.add(sphere(0.35, new THREE.MeshBasicMaterial({ color: 0xffffff })));
    group.add(glow(color, 4.2, 0.8)); const sp = spikes(color, 6, 4); group.add(sp);
    return { group, viewDist: 6, update(t) { sp.material.rotation = t * 0.1; } };
  },

  galaxy() {
    const group = new THREE.Group();
    const n = 4200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const inner = new THREE.Color(0xffe2a8), outer = new THREE.Color(0x6aa8ff), pink = new THREE.Color(0xff8ad8);
    for (let i = 0; i < n; i++) {
      const r = Math.pow(Math.random(), 0.7) * 3.6;
      const arm = (i % 2) * Math.PI;
      const ang = arm + r * 1.35 + (Math.random() - 0.5) * (0.5 + 0.35 * r / 3.6 * 3);
      const bulge = Math.random() < 0.25;
      const rr = bulge ? Math.random() * 0.9 : r;
      const aa = bulge ? Math.random() * 6.28 : ang;
      pos.set([Math.cos(aa) * rr, (Math.random() - 0.5) * (bulge ? 0.7 : 0.12), Math.sin(aa) * rr], i * 3);
      const c = new THREE.Color().copy(inner).lerp(Math.random() < 0.12 ? pink : outer, Math.min(1, rr / 3.2));
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.085, vertexColors: true, map: glowTex(), transparent: true, blending: add, depthWrite: false }));
    const wrap = new THREE.Group(); wrap.add(pts); wrap.add(glow(0xffe2b0, 2.4, 0.8)); wrap.rotation.set(0.9, 0, 0.35);
    group.add(wrap);
    return { group, viewDist: 10, update(t) { pts.rotation.y = t * 0.12; } };
  },

  expansion({ accel = false } = {}) {
    const group = new THREE.Group();
    const n = 520, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(0.4 + Math.pow(Math.random(), 0.6) * 3.2);
      pos.set([v.x, v.y, v.z], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size: 0.18, map: glowTex(), color: 0xffffff, transparent: true, blending: add, depthWrite: false });
    const pts = new THREE.Points(g, mat); group.add(pts);
    group.add(glow(0xffffff, 0.8, 0.8)); // "us", at the centre
    const cool = new THREE.Color(0x9fd0ff), warm = new THREE.Color(0xff6a4a);
    return {
      group, viewDist: 11,
      update(t) {
        const ph = (t * (accel ? 0.16 : 0.12)) % 1;
        const e = accel ? ph * ph * 1.9 : ph * 1.3; // Hubble's law: everything scales together
        pts.scale.setScalar(0.55 + e);
        mat.color.copy(cool).lerp(warm, Math.min(1, ph * 1.1));
        mat.opacity = Math.min(1, Math.sin(ph * Math.PI) * 2.2);
      },
    };
  },

  quasar() {
    const group = new THREE.Group();
    group.add(glow(0xbfe0ff, 4.2, 1)); group.add(glow(0xffffff, 1.6, 1)); group.add(spikes(0xbfe0ff, 5.5, 4, 0.7));
    const jetUp = new THREE.Mesh(beamGeometry(0.3, 5.5), beamMat(0x7fb6ff, 0.14));
    const jetDn = jetUp.clone(); jetDn.rotation.z = Math.PI;
    const tilt = new THREE.Group(); tilt.add(jetUp, jetDn); tilt.rotation.z = 0.55; group.add(tilt);
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.4, 1.8, 64), new THREE.MeshBasicMaterial({ map: discTex(), color: 0x9fd0ff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, blending: add, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2 + 0.55; group.add(disc);
    return { group, viewDist: 9, update(t) { disc.rotation.z = t * 0.5; tilt.rotation.y = t * 0.2; } };
  },

  cmb() {
    const group = new THREE.Group();
    const map = canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = '#c24a22'; g.fillRect(0, 0, w, h);
      const cols = ['#ff9a3c', '#3a58c8', '#7a3ab8', '#ffd06a', '#2a3a9a', '#e0502a'];
      for (let i = 0; i < 900; i++) { g.fillStyle = cols[i % cols.length] + '66'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 14, 0, 6.28); g.fill(); }
    });
    const orb = sphere(2.3, new THREE.MeshBasicMaterial({ map })); group.add(orb);
    group.add(glow(0xff9a5a, 9, 0.35));
    return { group, viewDist: 9, update(t) { orb.rotation.y = t * 0.06; } };
  },

  pulsar() {
    const group = new THREE.Group();
    group.add(sphere(0.3, new THREE.MeshBasicMaterial({ color: 0xe0f4ff }), 24));
    group.add(glow(0x8fd8ff, 3, 0.8));
    const rot = new THREE.Group(), tilt = new THREE.Group();
    const a = new THREE.Mesh(beamGeometry(0.75, 4.2), beamMat(0x7fd8ff, 0.16)); const b = a.clone(); b.rotation.z = Math.PI;
    rot.add(a, b); tilt.add(rot); tilt.rotation.z = 0.7; group.add(tilt);
    const flash = glow(0xffffff, 1, 0); group.add(flash);
    return { group, viewDist: 8, update(t) { rot.rotation.y = t * 6; flash.material.opacity = Math.max(0, Math.sin(t * 12) * 0.5) * 0.6; } };
  },

  blackhole({ hot = 0xff8a3a, jet = false, companion = false } = {}) {
    const group = new THREE.Group();
    group.add(sphere(0.62, new THREE.MeshBasicMaterial({ color: 0x000000 }), 32));
    const tilt = new THREE.Group(); tilt.rotation.x = 1.15; tilt.rotation.z = 0.2;
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.7, 2.7, 128), new THREE.MeshBasicMaterial({ map: discTex(), color: hot, transparent: true, side: THREE.DoubleSide, blending: add, depthWrite: false, opacity: 0.42 }));
    disc.rotation.x = -Math.PI / 2; tilt.add(disc);
    const disc2 = disc.clone(); disc2.scale.setScalar(0.55); disc2.material = disc.material.clone(); disc2.material.color.set(0xffffff); disc2.material.opacity = 0.22; tilt.add(disc2);
    group.add(tilt);
    // light bent around the hole: a glowing ring that always faces you
    const lens = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTexture(), color: hot, transparent: true, blending: add, depthWrite: false, opacity: 0.4 }));
    lens.scale.setScalar(2.6); group.add(lens);
    group.add(glow(hot, 6, 0.12));
    if (jet) { const j = new THREE.Mesh(beamGeometry(0.22, 6.5), beamMat(0x8fc4ff, 0.1)); const k = j.clone(); k.rotation.z = Math.PI; const jt = new THREE.Group(); jt.add(j, k); jt.rotation.z = 0.9; group.add(jt); }
    let comp;
    if (companion) { comp = new THREE.Group(); comp.add(sphere(0.45, new THREE.MeshBasicMaterial({ color: 0xbfdcff }), 20)); comp.add(glow(0x9fc8ff, 2.2, 0.8)); group.add(comp); }
    return {
      group, viewDist: 11,
      update(t) {
        disc.rotation.z = t * 0.6; disc2.rotation.z = -t * 0.9;
        if (comp) comp.position.set(Math.cos(t * 0.5) * 4, Math.sin(t * 0.5) * 0.4, Math.sin(t * 0.5) * 4);
      },
    };
  },

  waves() {
    const group = new THREE.Group();
    const a = sphere(0.3, new THREE.MeshBasicMaterial({ color: 0x000000 }), 20), b = sphere(0.26, new THREE.MeshBasicMaterial({ color: 0x000000 }), 20);
    group.add(a, b, glow(0xffffff, 1.4, 0.8));
    const rings = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 96), new THREE.MeshBasicMaterial({ color: 0xa8d4ff, transparent: true, side: THREE.DoubleSide, blending: add, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; group.add(m); rings.push(m);
    }
    return {
      group, viewDist: 9,
      update(t) {
        const ang = t * 5;
        a.position.set(Math.cos(ang) * 0.38, 0, Math.sin(ang) * 0.38); b.position.set(-Math.cos(ang) * 0.45, 0, -Math.sin(ang) * 0.45);
        rings.forEach((m, i) => { const ph = (t * 0.28 + i / rings.length) % 1; m.scale.setScalar(0.6 + ph * 6); m.material.opacity = (1 - ph) * 0.7; });
        group.rotation.x = 0.35;
      },
    };
  },

  exoplanet({ star = 0xffe9a8, starSize = 0.7, planets = [] } = {}) {
    const group = new THREE.Group();
    group.add(sphere(starSize * 0.55, new THREE.MeshBasicMaterial({ color: star }), 24));
    group.add(glow(star, starSize * 7, 0.7));
    const items = planets.map((p, i) => {
      const m = sphere(p.r, lambert({ color: p.c, emissive: p.c, emissiveIntensity: 0.35 }), 16);
      group.add(m); group.add(orbitLine(p.a, 0xffffff, 0.14));
      return { ...p, m, ph: i * 1.3 };
    });
    group.rotation.x = 0.5;
    const span = Math.max(...planets.map((p) => p.a), 1.5);
    return { group, viewDist: 3 + span * 1.9, update(t) { for (const p of items) { const a = t * p.s * 0.8 + p.ph; p.m.position.set(Math.cos(a) * p.a, 0, Math.sin(a) * p.a); } } };
  },

  kepler() {
    const group = new THREE.Group();
    const systems = [];
    for (let i = 0; i < 28; i++) {
      const s = new THREE.Group();
      s.position.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 4.5, (Math.random() - 0.5) * 4);
      const col = [0xfff0c0, 0xffd08a, 0xbfe0ff, 0xffb08a][i % 4];
      s.add(glow(col, 0.7 + Math.random() * 0.5, 0.9));
      const n = 1 + Math.floor(Math.random() * 3);
      for (let k = 0; k < n; k++) {
        const dot = sphere(0.045, new THREE.MeshBasicMaterial({ color: 0x9fe8ff }), 6); s.add(dot);
        systems.push({ dot, a: 0.35 + k * 0.28, sp: 1 + Math.random() * 2.5, ph: Math.random() * 6.28, par: s });
      }
      group.add(s);
    }
    return {
      group, viewDist: 11,
      update(t) { for (const o of systems) { const a = t * o.sp + o.ph; o.dot.position.set(Math.cos(a) * o.a, Math.sin(a) * o.a * 0.3, Math.sin(a) * o.a); } group.rotation.y = t * 0.05; },
    };
  },

  deepfield({ count = 60, arcs = false, jwst = false } = {}) {
    const group = new THREE.Group();
    const cols = [0xffe0b0, 0x9fc4ff, 0xffa0a0, 0xe0c0ff, 0xfff4d0];
    for (let i = 0; i < count; i++) {
      const s = glow(cols[i % cols.length], 0.18 + Math.pow(Math.random(), 2.5) * 1.1, 0.95);
      s.position.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5.5, (Math.random() - 0.5) * 4);
      s.material.rotation = Math.random() * 3; group.add(s);
    }
    if (arcs) {
      // gravitational lensing: background galaxies smeared into arcs around the cluster
      for (let k = 0; k < 6; k++) {
        const R = 1.2 + k * 0.45, a0 = Math.random() * 6.28, span = 0.5 + Math.random() * 0.7;
        const pts = []; for (let i = 0; i <= 30; i++) { const a = a0 + (i / 30) * span; pts.push(new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R * 0.8, 0)); }
        group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: k % 2 ? 0xffb070 : 0x9fc8ff, transparent: true, opacity: 0.85, blending: add, depthWrite: false })));
      }
      group.add(glow(0xffe8c0, 2.4, 0.5));
    }
    if (jwst) { const s = spikes(0xffffff, 3.4, 6, 0.9); s.position.set(-3.2, 1.8, 1.5); group.add(s); }
    return { group, viewDist: 12, update(t) { group.rotation.y = Math.sin(t * 0.15) * 0.18; } };
  },

  atmosphere() {
    const group = new THREE.Group();
    const star = glow(0xfff0c0, 7, 0.85); star.position.set(-4, 0.4, -3); group.add(star);
    const planet = sphere(0.9, lambert({ map: bandTexture(['#7a98b8', '#6a88aa', '#8aa8c8', '#5a7898'], 13), emissive: 0x1a2a40, emissiveIntensity: 0.4 }));
    group.add(planet);
    const halo = glow(0xff9a5a, 3.4, 0.55); group.add(halo);
    // the spectrum "fingerprint": a bump marks carbon dioxide
    const spec = canvasTex(256, 128, (g, w, h) => {
      g.fillStyle = 'rgba(10,20,40,0.55)'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1;
      for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, (h * i) / 4); g.lineTo(w, (h * i) / 4); g.stroke(); }
      const grad = g.createLinearGradient(0, 0, w, 0);
      ['#ff5a5a', '#ffb05a', '#ffee5a', '#5aff9a', '#5ab0ff', '#9a7aff'].forEach((c, i, a) => grad.addColorStop(i / (a.length - 1), c));
      g.strokeStyle = grad; g.lineWidth = 3; g.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const bump = Math.exp(-Math.pow((x - 170) / 12, 2)) * 46; // CO2
        const y = h * 0.7 - 10 * Math.sin(x / 38) - bump + Math.sin(x * 1.7) * 1.3;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
      g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText('CO₂', 158, 22);
    });
    const panel = new THREE.Sprite(new THREE.SpriteMaterial({ map: spec, transparent: true, depthWrite: false }));
    panel.scale.set(3.6, 1.8, 1); panel.position.set(0, 2.1, 0); group.add(panel);
    return { group, viewDist: 8, update(t) { planet.rotation.y = t * 0.2; halo.material.opacity = 0.5 + Math.sin(t * 1.4) * 0.1; } };
  },
};

export function buildObject(ev) {
  return builders[ev.kind](ev.opts || {});
}

// ---------- the Earth, at the centre of everything ----------

export function buildEarth() {
  const group = new THREE.Group();
  const map = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#1b4f9c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f8a4a';
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * w, y = h * (0.15 + Math.random() * 0.7), r = 4 + Math.random() * 26;
      g.beginPath(); g.ellipse(x, y, r, r * 0.6, Math.random() * 3, 0, 6.28); g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 60; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 30, 2 + Math.random() * 4, 0, 0, 6.28); g.fill(); }
    g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
  });
  const body = sphere(1, lambert({ map, roughness: 0.7 })); group.add(body);
  const atmos = new THREE.Mesh(new THREE.SphereGeometry(1.16, 48, 32), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, blending: add, depthWrite: false,
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying vec3 vN; void main(){ float i = pow(0.72 - dot(vN, vec3(0,0,1.0)), 3.0); gl_FragColor = vec4(0.35,0.65,1.0,1.0)*i*1.6; }',
  }));
  group.add(atmos);
  return { group, update(t) { body.rotation.y = t * 0.25; } };
}

// ---------- the sky of background stars: they fade in as the timeline reaches their "birth" ----------

export function buildStarfield(eventCount) {
  const n = 7000;
  const pos = new Float32Array(n * 3), birth = new Float32Array(n), size = new Float32Array(n), col = new Float32Array(n * 3), phase = new Float32Array(n);
  const tints = [new THREE.Color(0xffffff), new THREE.Color(0xbfd8ff), new THREE.Color(0xffe2bd), new THREE.Color(0xffc6a0)];
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(110 + Math.random() * 70);
    // a faint Milky-Way band: pull some stars toward a tilted plane
    if (Math.random() < 0.45) { const k = 0.18 + Math.random() * 0.2; v.y *= k; v.x += v.z * 0.35; }
    pos.set([v.x, v.y, v.z], i * 3);
    // the first ~900 stars are the naked-eye ones; the rest need telescopes
    birth[i] = i < 900 ? 0 : Math.pow(Math.random(), 1.5) * (eventCount - 1);
    size[i] = i < 900 ? 1.6 + Math.random() * 2.2 : 0.8 + Math.random() * 1.6;
    const c = tints[Math.floor(Math.random() * tints.length)];
    col.set([c.r, c.g, c.b], i * 3);
    phase[i] = Math.random() * 6.28;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('birth', new THREE.BufferAttribute(birth, 1));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('phase', new THREE.BufferAttribute(phase, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: add,
    uniforms: { uS: { value: 0 }, uT: { value: 0 }, uPx: { value: window.devicePixelRatio } },
    vertexShader: `
      attribute float birth; attribute float size; attribute vec3 color; attribute float phase;
      uniform float uS; uniform float uT; uniform float uPx;
      varying vec3 vC; varying float vA;
      void main(){
        float on = smoothstep(birth, birth + 0.7, uS);
        float tw = 0.75 + 0.25 * sin(uT * 1.6 + phase * 3.0);
        vA = on * tw; vC = color;
        gl_PointSize = size * uPx * (0.6 + on * 0.6) * (1.0 + 0.9 * (1.0 - smoothstep(0.0, 0.8, uS - birth)) * on);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vC; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vC, a * a * vA);
      }`,
  });
  const points = new THREE.Points(g, mat);
  points.frustumCulled = false;
  return { points, mat };
}

export { glow, orbitLine, ringTexture };
