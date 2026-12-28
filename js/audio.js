'use strict';
// ---- Audio and buzz -----------------------------------------------------------------------
let audio = null, muted = !!S.muted, crunchBuf = null;
function startAudio() {
  if (!audio) {
    try {
      const ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)();
      const out = ac.createGain(), fx = ac.createGain(); out.gain.value = muted ? 0 : tune.volume;
      if (ac.createDynamicsCompressor) { const lim = ac.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 6; out.connect(lim); lim.connect(ac.destination); } // big moments never clip
      else out.connect(ac.destination);
      fx.gain.value = S.sfx; fx.connect(out); audio = { ac, out, fx };
      // Pre-bake one shared crunch noise buffer so tapping/biting allocates zero buffers on the main thread
      const n = Math.floor(ac.sampleRate * 0.08), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (fxr() * 2 - 1) * Math.pow(1 - i / n, 2) * (i % 7 < 3 ? 1 : 0.4);
      crunchBuf = buf; musicSetup();
    } catch (e) { return; }
  }
  if (!muted && audio.ac.state === 'suspended') audio.ac.resume();
}
function setMuted(m, persist = true) {
  muted = !!m; S.muted = muted;
  if (audio) {
    audio.out.gain.value = muted ? 0 : tune.volume;
    if (muted && audio.ac.state === 'running') { try { audio.ac.suspend(); } catch (e) {} }
    else if (!muted && audio.ac.state === 'suspended') { try { audio.ac.resume(); } catch (e) {} }
  }
  if (persist) save(false);
}
function setSfxVol(v) { S.sfx = v; if (audio) audio.fx.gain.value = v; }
function toggleMute() { setMuted(!muted, false); if (!muted) startAudio(); patchSave({ muted }); }
addEventListener('tune', () => setMuted(muted, false));
function tone(freq, dur, type = 'triangle', vol = 0.2, slide = 0, delay = 0) {
  if (!audio || muted) return;
  const t = audio.ac.currentTime + delay, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audio.fx); o.start(t); o.stop(t + dur);
}
function crunch(pitch = 1) {
  if (!audio || muted || !crunchBuf) return;
  const ac = audio.ac, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = crunchBuf; f.type = 'bandpass'; f.frequency.value = 2400 * pitch; f.Q.value = 0.9; g.gain.value = 0.8;
  src.connect(f).connect(g).connect(audio.fx); src.start();
}
let lastTapSound = 0;
// Warm C-major pentatonic staircase (Peggle/Balatro harmonic escalation — zero BGM fatigue!)
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51, 1567.98, 1760.00];
const sfx = {
  tap() { const t = clock.now(); if (t - lastTapSound < 0.045) return; lastTapSound = t; tone(620 + fxr() * 320, 0.07, 'triangle', 0.13, 180); },
  turn(dir) {
    if (dir === 'up') tone(260, 0.048, 'triangle', 0.10, 80);
    else if (dir === 'right') tone(220, 0.048, 'triangle', 0.10, 50);
    else if (dir === 'left') tone(200, 0.048, 'triangle', 0.10, 45);
    else tone(230, 0.048, 'triangle', 0.10, -55);
  },
  portal() { tone(520, 0.09, 'sine', 0.14, 280); tone(780, 0.12, 'triangle', 0.12, 320, 0.04); },
  hop() { tone(420, 0.055, 'sine', 0.08, 120); },
  seed() { tone(1046, 0.08, 'sine', 0.13, 120); tone(1396, 0.12, 'triangle', 0.12, 160, 0.045); },
  equip() { [659, 880, 1175, 1568].forEach((f, i) => tone(f, 0.14, 'triangle', 0.14, 0, i * 0.045)); },
  buy() { tone(784, 0.1, 'triangle', 0.18); tone(1175, 0.16, 'triangle', 0.16, 0, 0.07); },
  no() { tone(220, 0.12, 'square', 0.08, -40); },
  bite(n) { crunch((1 + n * 0.1) * (getSkinDef().voice || 1)); if (getSkinDef().chime) tone(getSkinDef().chime * (1 + n * 0.12), 0.09, 'sine', 0.09, 60); }, // each skin chews in its own way
  count(i) { const f = PENTATONIC[i % 5] * Math.pow(2, Math.min(2, Math.floor(i / 5))); tone(f, 0.12, 'triangle', 0.15); tone(f * 2, 0.08, 'sine', 0.05); },
  slam() { this.thump(); [523, 784, 1046, 1568].forEach((f, i) => tone(f, 0.5, 'triangle', 0.15, 0, i * 0.025)); },
  incoming() { tone(660, 0.12, 'sine', 0.12); tone(880, 0.16, 'sine', 0.12, 0, 0.14); },
  thump() { tone(115, 0.14, 'sine', 0.28, -72); tone(86, 0.11, 'triangle', 0.16, -42); },
  apple(comboIdx = 0, resolveBig = false) {
    const idx = Math.max(0, Math.min(PENTATONIC.length - 1, (comboIdx || 0)));
    const f = PENTATONIC[idx];
    if (resolveBig) {
      this.thump();
      [f, f * 1.25, f * 1.5, f * 2].forEach((n, i) => tone(n, 0.17, 'triangle', 0.16, 0, i * 0.045));
    } else {
      tone(f, 0.11, 'triangle', 0.15, 0, 0);
      tone(f * 1.25, 0.13, 'triangle', 0.14, 0, 0.045);
      tone(f * 1.5, 0.15, 'sine', 0.11, 0, 0.09);
    }
  },
  cascade(step = 0) { const f = PENTATONIC[Math.min(PENTATONIC.length - 1, step * 2 + 1)]; tone(f, 0.14, 'triangle', 0.15); },
  crash() { tone(140, 0.16, 'sine', 0.22, -85); tone(320, 0.22, 'triangle', 0.13, -190, 0.02); },
  water() { [880, 740, 988].forEach((f, i) => tone(f, 0.16, 'sine', 0.12, 0, i * 0.1)); },
  golden() { [988, 1319, 1568, 1976].forEach((f, i) => tone(f, 0.14, 'sine', 0.15, 0, i * 0.05)); },
  helper() { [523, 659, 784].forEach((f, i) => tone(f, 0.1, 'square', 0.08, 0, i * 0.06)); },
  ready() { tone(660, 0.1, 'triangle', 0.14); tone(990, 0.18, 'triangle', 0.14, 0, 0.1); },
  award() { [784, 988, 1175, 1568, 1319, 1568].forEach((f, i) => tone(f, 0.2, 'triangle', 0.15, 0, i * 0.08)); },
  checkup() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', 0.16, 0, i * 0.1)); },
};
// ---- Haptics: one layer. light = a touch, medium = something landed, heavy = a crash, success = a win.
let touched = false; // phones allow a buzz only after a real touch
const HAPTIC = { light: 8, medium: 22, heavy: 55, success: [18, 40, 28] };
function buzz(kind = 'light') {
  if (!touched || !S.haptics || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  if (typeof kind === 'number') kind = kind <= 10 ? 'light' : kind < 40 ? 'medium' : kind >= 55 ? 'heavy' : 'success';
  try {
    const nat = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics; // the App Store build
    if (nat) { if (kind === 'success') nat.notification({ type: 'SUCCESS' }); else nat.impact({ style: kind.toUpperCase() }); return; }
    if (navigator.vibrate) navigator.vibrate(HAPTIC[kind]);
  } catch (e) { /* no buzz */ }
}
function buzz(ms) { if (!touched || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return; try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* no buzz */ } }
