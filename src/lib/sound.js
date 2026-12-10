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
