// Generated sound: a slow ambient pad plus a soft bell for every discovery. No audio files.

let ctx = null, master = null, enabled = false;
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; // major pentatonic, climbing as the story goes on

function start() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);

  // pad: a few detuned sines through a slowly moving low-pass filter
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = 3;
  const padGain = ctx.createGain(); padGain.gain.value = 0.08;
  lp.connect(padGain); padGain.connect(master);
  [55, 82.41, 110.3, 164.8, 220.6].forEach((f, i) => {
    const o = ctx.createOscillator(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f;
    const g = ctx.createGain(); g.gain.value = 0.5 / (i + 1);
    o.connect(g); g.connect(lp); o.start();
  });
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.06;
  const lfoG = ctx.createGain(); lfoG.gain.value = 280;
  lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();

  // a long, soft echo for the bells
  const delay = ctx.createDelay(1.5); delay.delayTime.value = 0.42;
  const fb = ctx.createGain(); fb.gain.value = 0.45;
  delay.connect(fb); fb.connect(delay); delay.connect(master);
  ctx.bell = { delay };
}

export function setSound(on) {
  enabled = on;
  if (on) start();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.linearRampToValueAtTime(on ? 0.9 : 0, ctx.currentTime + 1.2);
}

export const soundOn = () => enabled;

export function chime(index) {
  if (!enabled || !ctx) return;
  const t0 = ctx.currentTime;
  const f = 261.63 * Math.pow(2, SCALE[index % SCALE.length] / 12) * (index >= SCALE.length ? 2 : 1);
  [[1, 0.22], [2.01, 0.08], [3.98, 0.03]].forEach(([mul, vol]) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * mul;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + 3.2 / mul);
    o.connect(g); g.connect(master); g.connect(ctx.bell.delay);
    o.start(t0); o.stop(t0 + 3.5);
  });
}
