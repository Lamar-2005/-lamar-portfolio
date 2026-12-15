/**
 * Tiny TV sound engine. Every sound is generated live with the Web Audio API
 * (no audio files): a knob click, bursts of static, and a low hum for "no signal".
 *
 * Browsers only allow sound after the visitor's first click or key press,
 * so nothing plays until then. The on/off choice is remembered.
 */
const KEY = 'lamar-sound';
let ctx = null;
let master = null;
let noiseBuffer = null;
let hum = null;
let enabled = true;
const listeners = new Set();

try {
  enabled = localStorage.getItem(KEY) !== 'off';
} catch (e) {
  enabled = true;
}

function setup() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = enabled ? 1 : 0;
  master.connect(ctx.destination);
  // two seconds of white noise, reused by every static sound
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return ctx;
}

function ready() {
  return ctx && ctx.state === 'running' && enabled;
}

// Unlock audio on the first real interaction.
if (typeof window !== 'undefined') {
  const unlock = () => {
    const c = setup();
    if (c && c.state === 'suspended') c.resume();
    listeners.forEach((fn) => fn());
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock);
}

function noise({ duration = 0.2, volume = 0.18, freq = 2400, q = 0.7, at = 0 }) {
  const start = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  src.connect(filter).connect(gain).connect(master);
  src.start(start, Math.random());
  src.stop(start + duration + 0.05);
}

function blip({ freq = 1800, duration = 0.03, volume = 0.12, type = 'square', at = 0 }) {
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.4, start + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

let lastSwitch = 0;

/** The click of a channel knob plus a short burst of static. */
export function playChannelSwitch() {
  if (!ready()) return;
  const now = performance.now();
  if (now - lastSwitch < 90) return; // don't stack when skimming quickly
  lastSwitch = now;
  blip({ freq: 2200, duration: 0.025, volume: 0.1 });
  blip({ freq: 900, duration: 0.04, volume: 0.06, type: 'triangle', at: 0.02 });
  noise({ duration: 0.22, volume: 0.12, freq: 3000, at: 0.03 });
}

/** A louder crackle, for clicking the 404 screen. */
export function playStaticBurst() {
  if (!ready()) return;
  noise({ duration: 0.45, volume: 0.22, freq: 1800, q: 0.4 });
  noise({ duration: 0.3, volume: 0.1, freq: 5200, q: 1.2, at: 0.05 });
}

/** The quiet hiss + hum of a TV with no signal. Returns a stop function. */
export function startNoSignalHum() {
  const begin = () => {
    if (!ready() || hum) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.8);
    g.connect(master);

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    const hiss = ctx.createGain();
    hiss.gain.value = 0.035;
    src.connect(lp).connect(hiss).connect(g);
    src.start();

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 50;
    const tone = ctx.createGain();
    tone.gain.value = 0.03;
    osc.connect(tone).connect(g);
    osc.start();

    hum = { g, stop: () => { src.stop(); osc.stop(); } };
  };
  begin();
  listeners.add(begin);
  return () => {
    listeners.delete(begin);
    if (!hum) return;
    const h = hum;
    hum = null;
    h.g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
    setTimeout(h.stop, 350);
  };
}

let lastKey = 0;

/** One typewriter key strike. Throttled so fast typing sounds like typing, not a buzz. */
export function playTypeKey() {
  if (!ready()) return;
  const now = performance.now();
  if (now - lastKey < 55) return;
  lastKey = now;
  const pitch = 0.85 + Math.random() * 0.3;
  noise({ duration: 0.035, volume: 0.16, freq: 3800 * pitch, q: 1.6 });
  blip({ freq: 320 * pitch, duration: 0.03, volume: 0.07, type: 'triangle' });
}

/** The little bell at the end of a typed line. */
export function playTypeBell() {
  if (!ready()) return;
  blip({ freq: 2093, duration: 0.6, volume: 0.07, type: 'sine' });
  blip({ freq: 4186, duration: 0.35, volume: 0.02, type: 'sine', at: 0.005 });
}

/** The projector's clack on each number of the countdown leader. */
export function playLeaderTick() {
  if (!ready()) return;
  noise({ duration: 0.05, volume: 0.2, freq: 1400, q: 2 });
  blip({ freq: 140, duration: 0.06, volume: 0.12, type: 'square' });
}

/** The classic 1 kHz leader beep. */
export function playLeaderBeep() {
  if (!ready()) return;
  const start = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 1000;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(0.12, start + 0.01);
  g.gain.setValueAtTime(0.12, start + 0.16);
  g.gain.linearRampToValueAtTime(0, start + 0.19);
  osc.connect(g).connect(master);
  osc.start(start);
  osc.stop(start + 0.22);
}

/** A projector running: a soft rhythmic whirr. Returns a stop function. */
export function startProjector() {
  if (!ready()) return () => {};
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.15);
  g.connect(master);
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 700;
  bp.Q.value = 0.8;
  // the shutter: the whirr pulses 24 times a second, like film frames
  const flutter = ctx.createGain();
  flutter.gain.value = 0.6;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 24;
  const depth = ctx.createGain();
  depth.gain.value = 0.4;
  lfo.connect(depth).connect(flutter.gain);
  src.connect(bp).connect(flutter).connect(g);
  src.start();
  lfo.start();
  return () => {
    const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0, t + 0.25);
    setTimeout(() => {
      src.stop();
      lfo.stop();
    }, 300);
  };
}

/** Reel changeover: the shutter clunks and the second projector's lamp strikes. */
export function playChangeover() {
  if (!ready()) return;
  blip({ freq: 110, duration: 0.12, volume: 0.16, type: 'square' });
  noise({ duration: 0.06, volume: 0.18, freq: 900, q: 1.2 });
  noise({ duration: 0.45, volume: 0.07, freq: 3200, q: 0.5, at: 0.05 });
}

/** A slide projector advancing: a mechanical clack and a short whirr. */
export function playSlideClick() {
  if (!ready()) return;
  noise({ duration: 0.04, volume: 0.22, freq: 1600, q: 2.5 });
  blip({ freq: 90, duration: 0.08, volume: 0.14, type: 'square' });
  noise({ duration: 0.18, volume: 0.05, freq: 700, q: 0.8, at: 0.05 });
}

export function isSoundOn() {
  return enabled;
}

export function setSoundOn(on) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch (e) {
    /* private mode: just don't remember */
  }
  if (master) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
  listeners.forEach((fn) => fn());
}

/** The clapperboard snapping shut: a sharp wooden crack with a low knock under it. */
export function playClap() {
  if (!ready()) return;
  noise({ duration: 0.05, volume: 0.32, freq: 3200, q: 0.6 });
  noise({ duration: 0.09, volume: 0.18, freq: 1200, q: 1.4, at: 0.004 });
  blip({ freq: 140, duration: 0.08, volume: 0.18, type: 'sine' });
}

/** Heavy velvet curtains drawing apart: a long soft swish that rises and falls. */
export function playCurtain(duration = 2.2) {
  if (!ready()) return;
  const start = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, start);
  filter.frequency.linearRampToValueAtTime(1400, start + duration * 0.4);
  filter.frequency.linearRampToValueAtTime(500, start + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.22, start + duration * 0.3);
  gain.gain.linearRampToValueAtTime(0, start + duration);
  src.connect(filter).connect(gain).connect(master);
  src.start(start);
  src.stop(start + duration + 0.1);
  // the rings sliding along the rail
  for (let i = 0; i < 6; i += 1) blip({ freq: 2600 + Math.random() * 900, duration: 0.03, volume: 0.025, type: 'triangle', at: 0.2 + i * 0.22 });
}

/** A padded cinema door: the push bar clacks, the hinge sighs, the door thuds shut behind you. */
export function playDoor() {
  if (!ready()) return;
  blip({ freq: 900, duration: 0.03, volume: 0.12, type: 'square' });
  noise({ duration: 0.5, volume: 0.08, freq: 500, q: 2, at: 0.05 });
  blip({ freq: 110, duration: 0.18, volume: 0.2, type: 'sine', at: 0.9 });
  noise({ duration: 0.12, volume: 0.1, freq: 300, q: 1, at: 0.9 });
}

/** The lobby's room tone: a low, warm murmur, very quiet. Returns a stop function. */
export function startLobbyHum() {
  if (!ready()) return () => {};
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 1.2);
  g.connect(master);
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 320;
  src.connect(lp).connect(g);
  src.start();
  return () => {
    const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0, t + 0.4);
    setTimeout(() => src.stop(), 450);
  };
}
