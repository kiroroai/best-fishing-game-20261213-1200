// Synthesized harbour sounds. No files, no network: a few oscillators
// and filtered noise, started on the first click or key press.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.08, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function splashNoise(dur, gain) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { tone(500, 0.22, "sine", 0.05, 1100); },
  plop() { splashNoise(0.18, 0.16); tone(220, 0.14, "sine", 0.06, 90); },
  bite() { tone(880, 0.09, "square", 0.045); setTimeout(() => tone(1174, 0.12, "square", 0.045), 90); },
  hook() { tone(660, 0.16, "triangle", 0.09, 990); splashNoise(0.25, 0.2); },
  reel() { tone(1400 + Math.random() * 300, 0.03, "square", 0.009); },
  snap() { tone(1800, 0.2, "sawtooth", 0.07, 200); },
  landed() { tone(523, 0.14, "triangle", 0.09); setTimeout(() => tone(659, 0.14, "triangle", 0.09), 110); setTimeout(() => tone(784, 0.24, "triangle", 0.1), 220); },
  coin() { tone(1568, 0.08, "square", 0.035); setTimeout(() => tone(2093, 0.16, "square", 0.035), 70); },
  buy() { tone(784, 0.1, "triangle", 0.08); setTimeout(() => tone(1046, 0.18, "triangle", 0.08), 90); },
  denied() { tone(196, 0.18, "square", 0.05, 147); },
  sleep() { tone(392, 0.4, "sine", 0.06, 262); },
};
