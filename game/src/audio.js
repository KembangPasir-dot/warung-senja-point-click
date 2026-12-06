// Warung Senja — sound: every sound synthesized live with Web Audio. No audio files.
let ctx = null;
let enabled = true;
let cricketTimer = null;

function audioCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setSoundEnabled(on) { enabled = on; }
export function soundEnabled() { return enabled; }

function tone(freq, dur, type, gainVal, when = 0, slideTo = null) {
  if (!enabled) return;
  const ac = audioCtx();
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gainVal, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Soft plucked note, like a petik gitar kecil.
export function pluck(note = 440) {
  tone(note, 0.5, 'triangle', 0.12);
  tone(note * 2, 0.25, 'sine', 0.05);
}

export function clickBlip() { tone(660, 0.08, 'sine', 0.06); }

export function chime() {
  [523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.6, 'sine', 0.1, i * 0.09));
}

// Kettle whistle: rising sine sweep, twice.
export function kettleWhistle() {
  tone(1400, 0.7, 'sine', 0.09, 0, 2600);
  tone(1500, 0.7, 'sine', 0.08, 0.75, 2800);
}

// Pouring: filtered noise burst.
export function pourSound() {
  if (!enabled) return;
  const ac = audioCtx();
  const dur = 1.1;
  const buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900, ac.currentTime);
  filter.frequency.exponentialRampToValueAtTime(300, ac.currentTime + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.12, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

// Grinding: short rough bursts.
export function grindSound() {
  for (let i = 0; i < 5; i++) {
    tone(180 + Math.random() * 60, 0.09, 'sawtooth', 0.05, i * 0.14);
  }
}

// Match strike + lantern whoosh.
export function lanternSound() {
  tone(3000, 0.06, 'sawtooth', 0.04);
  tone(220, 0.5, 'sine', 0.1, 0.08, 440);
  chime();
}

export function catMeow() {
  tone(700, 0.25, 'sine', 0.07, 0, 950);
  tone(950, 0.3, 'sine', 0.06, 0.22, 620);
}

// Night crickets: a tiny chirp every ~1.4s while the game runs.
export function startCrickets() {
  if (cricketTimer) return;
  const chirp = () => {
    if (!enabled) return;
    for (let i = 0; i < 3; i++) tone(4200 + Math.random() * 300, 0.05, 'sine', 0.02, i * 0.09);
  };
  cricketTimer = setInterval(chirp, 1400);
}

export function stopCrickets() {
  if (cricketTimer) { clearInterval(cricketTimer); cricketTimer = null; }
}
