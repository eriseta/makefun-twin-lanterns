// Tiny WebAudio chimes, created on first user gesture. No audio files.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) ctx = new AudioCtor();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = "sine", gainValue = 0.12) {
  const audio = ensureContext();
  if (!audio || muted) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const t = audio.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function playFound(combo = 1) {
  const base = 660 + Math.min(combo, 6) * 55;
  tone(base, 0, 0.18);
  tone(base * 1.5, 0.07, 0.24);
}

export function playWrong() {
  tone(180, 0, 0.2, "triangle", 0.1);
  tone(140, 0.08, 0.24, "triangle", 0.09);
}

export function playHint() {
  tone(880, 0, 0.16);
  tone(1174, 0.1, 0.2);
}

export function playClear() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.11, 0.34));
}

export function playTick() {
  tone(990, 0, 0.07, "sine", 0.05);
}
