import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { EVENTS } from './data.js';
import { buildObject, buildEarth, buildStarfield, glow, ringTexture } from './objects.js';
import { setSound, soundOn, chime } from './audio.js';

const $ = (id) => document.getElementById(id);
const N = EVENTS.length;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- renderer ----------
const canvas = $('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('fallback').classList.remove('hidden');
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x02030a);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 1200);
camera.position.set(0, 7, 20);

const controls = new OrbitControls(camera, canvas);
controls.enableZoom = false;   // the wheel travels through time instead
controls.enablePan = false;
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.6;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.45;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.55, 0.55);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloom.resolution.set(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------- light ----------
scene.add(new THREE.AmbientLight(0x8090c0, 0.4));
const sunLight = new THREE.DirectionalLight(0xffffff, 0.9); sunLight.position.set(5, 3, 4); scene.add(sunLight);
scene.add(new THREE.PointLight(0xfff4e0, 1.1, 0, 0)); // at the origin, so everything is lit from the Earth side

// ---------- the sky, Earth, and the discoveries ----------
const stars = buildStarfield(N); scene.add(stars.points);
const earth = buildEarth(); scene.add(earth.group);

const radiusFor = (d) => 6 + (Math.log10(d) - 8) * 2.2;

const items = EVENTS.map((ev, i) => {
  const built = buildObject(ev);
  const r = radiusFor(ev.d);
  const az = i * 2.39996 + 0.6, el = Math.sin(i * 1.37) * 0.45;
  const pos = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).multiplyScalar(r);
  built.group.position.copy(pos);
  built.group.visible = false;
  scene.add(built.group);
  const el_ = document.createElement('button');
  el_.className = 'label'; el_.textContent = ev.short; el_.addEventListener('click', () => visit(i));
  $('labels').appendChild(el_);
  return { ev, i, ...built, pos, r, ap: 0, shown: false, label: el_ };
});

// faint rings at a few famous distances
const rings = [
  { d: 9.46e15, text: '1 light-year' },
  { d: 9.46e20, text: 'The Milky Way' },
  { d: 1.3e26, text: 'Edge of the visible universe' },
].map(({ d, text }) => {
  const r = radiusFor(d);
  const pts = []; for (let i = 0; i <= 128; i++) { const a = (i / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x6f86d8, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(line);
  const label = document.createElement('div'); label.className = 'label ringlabel'; label.textContent = text; $('labels').appendChild(label);
  return { r, line, label, pos: new THREE.Vector3(r, 0, 0) };
});
const earthLabel = document.createElement('div'); earthLabel.className = 'label earthlabel on'; earthLabel.textContent = 'Earth'; $('labels').appendChild(earthLabel);

// the thread of discovery: a glowing line that links the discoveries in the order they happened
const SEG = 16;
const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), ...items.map((it) => it.pos)], false, 'centripetal');
const curvePts = curve.getPoints(N * SEG);
const threadGeo = new THREE.BufferGeometry().setFromPoints(curvePts);
const thread = new THREE.Line(threadGeo, new THREE.LineBasicMaterial({ color: 0x7fb8ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
thread.frustumCulled = false;
scene.add(thread);

// expanding pulse rings when a discovery appears
const pulses = [];
function pulseAt(pos) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTexture(), color: 0xaee4ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
  s.position.copy(pos); s.scale.setScalar(1); scene.add(s); pulses.push({ s, t: 0 });
}

// ---------- state ----------
let s = -0.6;        // the time position we are drawing (eased)
let sT = 0;          // where time is heading
let userFocus = null;
let lastScrub = -10;
let playing = false, holdTimer = 0;
let manualWide = false;
let shownFocus = -2, cardFocus = -1;
let T = 0;
let started = false;
let transT = 0, lastMode = 'wide', viewShift = 0;
let frontier = 9, newest = new THREE.Vector3();

const slider = $('slider');
const ticks = $('ticks');
items.forEach((it) => {
  const t = document.createElement('div'); t.className = 'tick';
  t.style.left = `calc(11px + (100% - 22px) * ${it.i / (N - 1)})`; ticks.appendChild(t); it.tick = t;
});

function scrubTo(v) { sT = clamp(v, 0, N - 1); lastScrub = T; userFocus = null; manualWide = false; }
let dragging = false;
slider.addEventListener('pointerdown', () => { dragging = true; });
window.addEventListener('pointerup', () => { dragging = false; });
slider.addEventListener('input', () => { stopPlay(); scrubTo((slider.value / 1000) * (N - 1)); });

window.addEventListener('wheel', (e) => {
  if (!started || e.target.closest('#card')) return;
  e.preventDefault(); stopPlay();
  scrubTo(sT + clamp(e.deltaY, -120, 120) * 0.004);
}, { passive: false });

window.addEventListener('keydown', (e) => {
  if (!started) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); stopPlay(); scrubTo(Math.floor(sT + 0.001) + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); stopPlay(); scrubTo(Math.ceil(sT - 0.001) - 1); }
  else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
  else if (e.key === 'Escape') closeCard();
});

function visit(i) {
  if (!started || items[i].ap < 0.5) return;
  stopPlay(); userFocus = i; manualWide = false;
}

// tap an object itself (not only its label)
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
  let best = null, bd = 46;
  for (const it of items) {
    if (it.ap < 0.5) continue;
    const v = it.pos.clone().project(camera); if (v.z > 1) continue;
    const d = Math.hypot((v.x * 0.5 + 0.5) * innerWidth - e.clientX, (-v.y * 0.5 + 0.5) * innerHeight - e.clientY);
    if (d < bd) { bd = d; best = it.i; }
  }
  if (best !== null) visit(best);
});

function closeCard() { manualWide = true; userFocus = null; }
$('card-close').addEventListener('click', closeCard);

function togglePlay() {
  if (playing) return stopPlay();
  if (sT >= N - 1 - 0.01) sT = 0;
  playing = true; holdTimer = 5.5; $('play').classList.add('playing'); $('play').innerHTML = '&#10074;&#10074;'; manualWide = false; userFocus = null;
}
function stopPlay() { playing = false; $('play').classList.remove('playing'); $('play').innerHTML = '&#9654;'; }
$('play').addEventListener('click', () => { if (started) togglePlay(); });

$('sound').addEventListener('click', () => {
  setSound(!soundOn());
  $('sound').textContent = soundOn() ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', soundOn());
});

$('enter').addEventListener('click', () => {
  setSound(true); $('sound').textContent = 'Sound on'; $('sound').setAttribute('aria-pressed', 'true');
  $('intro').classList.add('gone');
  started = true; sT = 0;
  setTimeout(() => { $('hint').style.transition = 'opacity 2s'; $('hint').style.opacity = 0.0; }, 26000);
});

// ---------- UI text ----------
function yearText(y) { return y < 0 ? `${Math.round(-y)}<small>BCE</small>` : `${Math.floor(y)}`; }
function yearAt(v) {
  const x = clamp(v, 0, N - 1), i = Math.min(N - 2, Math.floor(x)), f = x - i;
  return EVENTS[i].year + (EVENTS[i + 1].year - EVENTS[i].year) * f;
}
const c0 = $('card');
let expanded = false;
function setExpanded(on) {
  expanded = on;
  $('card-more').classList.toggle('hidden', !on);
  $('card-toggle').textContent = on ? 'Show less' : 'Read more';
  $('card-toggle').setAttribute('aria-expanded', on);
}
$('card-toggle').addEventListener('click', () => setExpanded(!expanded));
function showCard(i) {
  const ev = EVENTS[i];
  $('card-when').textContent = ev.yearLabel; $('card-title').textContent = ev.title;
  $('card-dist').textContent = ev.dist + ' from Earth'; $('card-blurb').textContent = ev.blurb;
  $('card-story').textContent = ev.story; $('card-extra').textContent = ev.more;
  setExpanded(false); c0.scrollTop = 0;
  const c = $('card'); c.classList.remove('hidden'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
}

// ---------- the loop ----------
const clock = new THREE.Clock();
const tmp = new THREE.Vector3(), want = new THREE.Vector3(), off = new THREE.Vector3(), dirWant = new THREE.Vector3(), tgt = new THREE.Vector3();
const easeOutBack = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  T += dt;

  // time easing + the autoplay tour
  const moving = Math.abs(sT - s) > 0.03 || T - lastScrub < 0.9;
  if (playing) {
    if (moving) holdTimer = 5.5;
    else if (!expanded) { holdTimer -= dt; if (holdTimer <= 0) { if (sT >= N - 1 - 0.01) stopPlay(); else { sT = Math.floor(sT + 0.001) + 1; holdTimer = 5.5; } } }
  }
  s += (sT - s) * (1 - Math.exp(-dt * (T - lastScrub < 0.9 ? 6 : 2.6)));
  if (Math.abs(sT - s) < 0.002) s = sT;
  if (started && !dragging) { slider.value = clamp(s, 0, N - 1) / (N - 1) * 1000; }
  slider.style.setProperty('--p', (clamp(s, 0, N - 1) / (N - 1) * 100) + '%');

  // reveal / hide discoveries
  let maxI = -1, rMax = 6;
  for (const it of items) {
    const on = s >= it.i - 0.0001;
    if (on && !it.shown) { it.shown = true; if (started) { chime(it.i); pulseAt(it.pos); } }
    if (!on && it.shown) it.shown = false;
    it.ap += ((on ? 1 : 0) - it.ap) * (1 - Math.exp(-dt * (on ? 2.8 : 6)));
    if (it.ap < 0.003) it.ap = 0;
    it.group.visible = it.ap > 0.01;
    if (it.group.visible) {
      it.group.scale.setScalar(Math.max(0.001, easeOutBack(clamp(it.ap, 0, 1))));
      it.update(T, dt);
    }
    if (on && it.ev.d > (maxI >= 0 ? EVENTS[maxI].d : 0)) maxI = it.i;
    if (it.ap > 0.4) rMax = Math.max(rMax, it.r + 3);
    it.tick.classList.toggle('on', on);
  }
  earth.update(T);
  frontier += (rMax - frontier) * (1 - Math.exp(-dt * 2));

  // the sky fills in
  stars.mat.uniforms.uS.value = s + 0.8; stars.mat.uniforms.uT.value = T;
  stars.points.rotation.y = T * 0.004;
  const p = clamp(s + 1, 0, N); threadGeo.setDrawRange(0, Math.floor(p * SEG) + 1);
  const cur = s < -0.01 ? -1 : clamp(Math.floor(s + 0.02), 0, N - 1);
  if (cur >= 0) newest.lerp(items[cur].pos, 1 - Math.exp(-dt * 2));

  for (let k = pulses.length - 1; k >= 0; k--) {
    const pu = pulses[k]; pu.t += dt;
    const u = pu.t / 1.8; pu.s.scale.setScalar(1 + u * 16); pu.s.material.opacity = 0.9 * (1 - u);
    if (u >= 1) { scene.remove(pu.s); pu.s.material.dispose(); pulses.splice(k, 1); }
  }

  // which discovery is in focus, and how the camera looks at it
  let focus = -1;
  if (!moving) focus = userFocus ?? cur;
  const mode = (focus >= 0 && !manualWide) ? 'close' : 'wide';
  if (mode !== lastMode || focus !== shownFocus) { transT = 2.4; lastMode = mode; }

  if (mode === 'close') { const it = items[focus]; tgt.copy(it.pos); }
  else tgt.copy(newest).multiplyScalar(0.3);
  const dist = mode === 'close' ? items[focus].viewDist : Math.max(17, frontier * 1.6);

  off.copy(camera.position).sub(controls.target);
  let len = off.length() || 1; off.divideScalar(len);
  if (transT > 0 && mode === 'close') {
    dirWant.copy(items[focus].pos).normalize().negate().add(tmp.set(0, 0.28, 0)).normalize();
    off.lerp(dirWant, 1 - Math.exp(-dt * 1.6)).normalize();
  }
  if (transT > 0) transT -= dt;
  const k = 1 - Math.exp(-dt * 2.4);
  controls.target.lerp(tgt, k);
  len += (dist - len) * k;
  camera.position.copy(controls.target).addScaledVector(off, len);
  controls.update();

  // the info card
  const wantCard = mode === 'close' && focus >= 0;
  if (wantCard) { if (cardFocus !== focus) { showCard(focus); cardFocus = focus; } }
  else if (cardFocus !== -1) { $('card').classList.add('hidden'); cardFocus = -1; }
  shownFocus = focus;
  // slide the picture to the right of the card so the object is not hidden behind it
  viewShift += (((wantCard && innerWidth > 760) ? 0.13 : 0) - viewShift) * (1 - Math.exp(-dt * 4));
  if (viewShift > 0.002) camera.setViewOffset(innerWidth, innerHeight, -viewShift * innerWidth, 0, innerWidth, innerHeight); else camera.clearViewOffset();

  // text readouts
  $('year').innerHTML = s < -0.01 ? '&nbsp;' : yearText(yearAt(s));
  $('reach').textContent = maxI >= 0 ? EVENTS[maxI].dist : 'Earth';
  $('count').textContent = `${items.filter((it) => it.shown).length} / ${N}`;

  // labels follow their objects
  const W = innerWidth, H = innerHeight;
  const place = (el, pos, on, dy) => {
    tmp.copy(pos).project(camera);
    const vis = on && tmp.z < 1 && Math.abs(tmp.x) < 1.15 && Math.abs(tmp.y) < 1.15;
    el.classList.toggle('on', vis);
    if (vis) el.style.transform = `translate(${((tmp.x * 0.5 + 0.5) * W).toFixed(1)}px, ${((-tmp.y * 0.5 + 0.5) * H + dy).toFixed(1)}px) translate(-50%, 0)`;
  };
  for (const it of items) {
    place(it.label, it.pos, it.ap > 0.7, 20);
    it.label.classList.toggle('cur', it.i === focus && mode === 'close');
    if (it.i === focus && mode === 'close') it.label.classList.remove('on'); // the card already names it
  }
  for (const r of rings) place(r.label, r.pos, frontier + 8 > r.r, 0);
  place(earthLabel, tmp.set(0, -1.6, 0).clone(), mode === 'wide', 4);

  composer.render();
  requestAnimationFrame(frame);
}

resize();
requestAnimationFrame(frame);

// small hook so the page can be driven from a test script
window.__cosmic = {
  enter: () => $('enter').click(),
  goTo: (i) => { sT = i; s = i; lastScrub = -10; },
  state: () => ({ s, sT, shown: items.filter((x) => x.shown).length, card: !$('card').classList.contains('hidden'), title: $('card-title').textContent }),
};
