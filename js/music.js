'use strict';
// ---- Music ---------------------------------------------------------------------------------
// A small score played live by the Web Audio synth: no files to download, and the arrangement can
// follow the game. Each world has its own key, chords and tune. Layers join as a run goes well.
const NOTE = (() => { const m = {}, n = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']; for (let o = 1; o < 8; o++) n.forEach((k, i) => { m[k + o] = 440 * Math.pow(2, (o * 12 + i - 57) / 12); }); return m; })();
const SONGS = {
  orchard: { bpm: 92, // C major, a skipping tune
    chords: [['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['C4', 'E4', 'G4'], ['E3', 'G3', 'B3'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']],
    bass: ['C2', 'A2', 'F2', 'G2', 'C2', 'E2', 'F2', 'G2'],
    tune: ['E5 . G5 . C6 . G5 E5', '. A5 . G5 E5 . . .', 'F5 . A5 . C6 . A5 F5', '. G5 . E5 D5 . . .', 'E5 . G5 . C6 . E6 D6', 'C6 . B5 . G5 . . .', 'A5 . C6 A5 G5 . F5 E5', 'D5 . . . . . . .'] },
  clinic: { bpm: 84, // F major sevenths, calm and curious
    chords: [['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'A3', 'C4'], ['Bb3', 'D4', 'F4'], ['C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['A3', 'C4', 'E4'], ['Bb3', 'D4', 'F4'], ['C4', 'E4', 'Bb4']],
    bass: ['F2', 'D2', 'Bb2', 'C2', 'F2', 'A2', 'Bb2', 'C2'],
    tune: ['A5 . . C6 . . A5 .', 'F5 . . . . D5 F5 .', 'D5 . . F5 . . Bb5 .', 'A5 G5 . . . . . .', 'A5 . . C6 . . E6 .', 'C6 . . . . A5 G5 .', 'F5 . G5 . Bb5 . A5 .', 'G5 . . . . . . .'] },
  garden: { bpm: 98, // D major, bright
    chords: [['D4', 'Gb4', 'A4'], ['A3', 'Db4', 'E4'], ['B3', 'D4', 'Gb4'], ['G3', 'B3', 'D4'], ['D4', 'Gb4', 'A4'], ['Gb3', 'A3', 'Db4'], ['G3', 'B3', 'D4'], ['A3', 'Db4', 'E4']],
    bass: ['D2', 'A2', 'B2', 'G2', 'D2', 'Gb2', 'G2', 'A2'],
    tune: ['D5 . Gb5 A5 . D6 . A5', '. Db6 . A5 E5 . . .', 'D6 . B5 . Gb5 . B5 .', 'A5 . G5 . D5 . . .', 'Gb5 . A5 D6 . Gb6 . E6', 'D6 . Db6 . A5 . . .', 'B5 . D6 . B5 A5 G5 .', 'A5 . . . E5 . . .'] },
  zen: { bpm: 58, sparse: true,
    chords: [['D3', 'A3', 'E4', 'Gb4'], ['G3', 'D4', 'A4', 'B4'], ['B3', 'Gb4', 'A4'], ['A3', 'E4', 'B4']],
    bass: ['D2', 'G2', 'B2', 'A2'],
    tune: ['A5 . . . . . . .', '. . B5 . . . A5 .', 'Gb5 . . . . . . .', '. . E5 . . . . .'] },
};
for (const k in SONGS) SONGS[k].tune = SONGS[k].tune.map(b => b.split(' '));
const MUSIC = { step: 0, next: 0, song: null, mood: 0, gain: null, wet: null };
function musicSong() {
  if (scene === 'run' || scene === 'pause' || scene === 'harvest') {
    if (R && R.isZen) return 'zen';
    if (R && R.isEndless) return ['orchard', 'clinic', 'garden', 'garden'][endlessStage(R.wave)];
  }
  return inGarden() ? 'garden' : inClinic() ? 'clinic' : 'orchard';
}
// 0 title and pages, 1 orchard, 2 a run, 3 five snacks in, 4 ten snacks in, 5 golden or twenty
function musicMood() {
  if (scene === 'play') return 1;
  if (scene !== 'run' || !R || R.waitingInput || R.dead) return 0;
  if (R.isZen) return 1;
  return R.golden || R.apples >= 20 ? 5 : R.apples >= 10 ? 4 : R.apples >= 5 ? 3 : 2;
}
function mVoice(freq, t, dur, type, vol, cut, attack = 0.005) {
  const ac = audio.ac, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
  o.type = type; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = cut;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(f).connect(g); g.connect(MUSIC.gain); if (MUSIC.wet) g.connect(MUSIC.wet);
  o.start(t); o.stop(t + dur + 0.02);
}
function mNoise(t, dur, vol, freq) {
  const ac = audio.ac, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = crunchBuf; f.type = 'highpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(MUSIC.gain); s.start(t); s.stop(t + dur);
}
function musicSetup() { // called once, when the sound engine starts
  const ac = audio.ac;
  MUSIC.gain = ac.createGain(); MUSIC.gain.gain.value = 0; MUSIC.gain.connect(audio.out);
  const d = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(), wet = ac.createGain(); // a soft echo gives the plucks some air
  d.delayTime.value = 0.32; fb.gain.value = 0.32; lp.type = 'lowpass'; lp.frequency.value = 2200; wet.gain.value = 0.22;
  wet.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(MUSIC.gain); MUSIC.wet = wet;
}
function musicStep(song, step, t, spb, mood) { // one eighth note
  const bar = Math.floor(step / 8) % song.chords.length, i = step % 8, ch = song.chords[bar], beat = spb / 2;
  if (i === 0) {
    ch.forEach((n, k) => mVoice(NOTE[n], t, spb * 4.3, 'triangle', song.sparse ? 0.05 : 0.032, 900 + k * 120, song.sparse ? 0.9 : 0.25));
    if (song.sparse) mVoice(NOTE[song.bass[bar]], t, spb * 4, 'sine', 0.12, 400, 0.5);
  }
  const n = song.tune[bar][i];
  if (n && n !== '.' && (mood !== 2 || bar % 2 === 0 || song.sparse)) {
    mVoice(NOTE[n], t, song.sparse ? 2.6 : 0.62, 'triangle', mood >= 2 ? 0.075 : 0.09, 2600);
    mVoice(NOTE[n] * 2, t, 0.3, 'sine', 0.02, 5000);
  }
  if (song.sparse) return;
  if (mood >= 1 && i % 2 === 1) mVoice(NOTE[ch[(i >> 1) % ch.length]] * 2, t, 0.28, 'triangle', 0.028, 1800); // off-beat plucks
  if (mood >= 2 && (i === 0 || i === 3 || i === 4 || i === 6)) mVoice(NOTE[song.bass[bar]] * (i === 3 || i === 6 ? 2 : 1), t, 0.3, 'triangle', 0.15, 520); // walking bass
  if (mood >= 2) mNoise(t, i % 2 ? 0.05 : 0.025, i % 2 ? 0.07 : 0.035, 6500); // shaker
  if (mood >= 3) for (const q of [0, 1]) mVoice(NOTE[ch[(i * 2 + q) % ch.length]] * (mood >= 5 ? 4 : 2), t + q * beat / 2, 0.16, 'triangle', 0.03, 3200); // running arpeggio
  if (mood >= 4 && i % 4 === 0) { const o = audio.ac.createOscillator(), g = audio.ac.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g).connect(MUSIC.gain); o.start(t); o.stop(t + 0.18); }
  if (mood >= 4 && i % 4 === 2) mNoise(t, 0.08, 0.16, 2200);
}
let musicVol = 0;
function musicTick() { // called every frame; schedules a little ahead of the clock
  if (!audio || !MUSIC.gain || audio.ac.state !== 'running') return;
  const ac = audio.ac, now = ac.currentTime, duck = scene === 'pause' ? 0.35 : scene === 'run' && R && R.dead ? 0.3 : 1;
  const want = (S.music || 0) * 0.9 * duck;
  if (Math.abs(want - musicVol) > 0.01) { musicVol = want; MUSIC.gain.gain.setTargetAtTime(want, now, 0.15); }
  if (!S.music || muted) { MUSIC.next = 0; return; }
  const name = musicSong(), song = SONGS[name], spb = 60 / song.bpm;
  if (MUSIC.song !== name) { MUSIC.song = name; MUSIC.step = 0; MUSIC.next = now + 0.25; }
  if (MUSIC.next < now - 0.3 || !MUSIC.next) MUSIC.next = now + 0.08;
  while (MUSIC.next < now + 0.2) {
    musicStep(song, MUSIC.step, MUSIC.next, spb, musicMood());
    MUSIC.step++; MUSIC.next += spb / 2;
  }
}
