// Synthesized WebAudio: engine hum, countdown beeps, item jingles, fanfare and a
// cheerful background loop. No audio files. Everything starts on first user gesture.

let ac = null, master = null, engineOsc = null, engineOsc2 = null, engineGain = null;
let muted = false, musicTimer = null, musicStep = 0;

export function audioInit() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
  } catch { return; }
  master = ac.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ac.destination);
  // engine: two detuned saws through a lowpass, pitch follows speed
  engineOsc = ac.createOscillator(); engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 55;
  engineOsc2 = ac.createOscillator(); engineOsc2.type = 'square'; engineOsc2.frequency.value = 28;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 2;
  engineGain = ac.createGain(); engineGain.gain.value = 0;
  engineOsc.connect(lp); engineOsc2.connect(lp); lp.connect(engineGain); engineGain.connect(master);
  engineOsc.start(); engineOsc2.start();
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.9;
  return muted;
}
export function isMuted() { return muted; }

export function engineSound(speedRatio, racing) {
  if (!ac || !engineOsc) return;
  const t = ac.currentTime;
  const f = 52 + speedRatio * 175;
  engineOsc.frequency.setTargetAtTime(f, t, 0.05);
  engineOsc2.frequency.setTargetAtTime(f * 0.5 + 3, t, 0.05);
  engineGain.gain.setTargetAtTime(racing ? 0.045 + speedRatio * 0.05 : 0, t, 0.09);
}

function tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.12, freq = 900, when = 0) {
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, (dur * ac.sampleRate) | 0);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 0.8;
  const g = ac.createGain(); g.gain.value = vol;
  src.connect(bp); bp.connect(g); g.connect(master);
  src.start(t0);
}

export const sfx = {
  beep(final) { tone(final ? 880 : 440, final ? 0.55 : 0.22, 'square', 0.13); },
  pickup() { [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.14, 'triangle', 0.15, i * 0.06)); },
  rouletteTick() { tone(1200, 0.05, 'square', 0.05); },
  boost() { noise(0.55, 0.16, 1600); tone(220, 0.5, 'sawtooth', 0.07, 0, 720); },
  shield() { tone(520, 0.35, 'sine', 0.14, 0, 980); tone(1040, 0.3, 'sine', 0.08, 0.08); },
  soap() { tone(700, 0.3, 'sine', 0.12, 0, 240); noise(0.25, 0.07, 2400); },
  spin() { tone(900, 0.65, 'triangle', 0.15, 0, 180); noise(0.5, 0.1, 700); },
  bump() { noise(0.16, 0.18, 300); tone(90, 0.18, 'sine', 0.2); },
  drift() { noise(0.22, 0.05, 2600); },
  lap() { [784, 988, 1175].forEach((f, i) => tone(f, 0.2, 'triangle', 0.15, i * 0.09)); },
  fanfare() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.34, 'square', 0.11, i * 0.16));
    [262, 330, 392, 523].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, i * 0.16 + 0.02));
    noise(1.4, 0.05, 3200, 0.1); // crowd cheer wash
  },
  click() { tone(740, 0.07, 'triangle', 0.1); },
};

// Cheerful I–V–vi–IV loop with a bouncy arpeggio, scheduled a step at a time.
const CHORDS = [[262, 330, 392], [196, 247, 294], [220, 262, 330], [175, 220, 262]];
const ARP = [0, 1, 2, 1, 0, 1, 2, 1];
export function musicStart() {
  if (!ac || musicTimer) return;
  musicStep = 0;
  musicTimer = setInterval(() => {
    if (!ac || muted) return;
    const bar = (musicStep / 8) | 0;
    const chord = CHORDS[bar % 4];
    const idx = ARP[musicStep % 8];
    tone(chord[idx] * 2, 0.19, 'triangle', 0.055);
    if (musicStep % 8 === 0) tone(chord[0] / 2, 0.85, 'sine', 0.11);
    if (musicStep % 2 === 0) noise(0.04, 0.018, 6000);
    musicStep++;
  }, 196);
}
export function musicStop() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
