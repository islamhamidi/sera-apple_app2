'use strict';
// ---- Orchard state (not saved) --------------------------------------------------------------
let T;
function resetOrchardFx() {
  T = { t: 0, disp: S.apples, parts: [], pops: [], fly: [], shake: 0, squash: 0, bursts: {}, flash: {}, tab: 'up',
    golden: null, goldenIn: tune.golden_first, frenzy: 0, basketWobble: 0, readyPinged: false, toast: null, checkupPinged: false,
    teddy: null, stetho: null, wave: 0, clubMsg: 0, banner: null, quake: 0, rate: 0, rateAcc: 0, rateT: 0, peakRate: 0, peakHold: 0,
    hype: 0, fatigue: 0, fatigueTaps: 0, recovery: 0, harvestAnim: 1.2, harvestStep: 3, shareToast: 0, saveMsg: '',
    rib: [], popIn: tune.pop_first, pink: 0, blue: 0, united: 0, unitedShow: 0, lastPink: -99, lastBlue: -99 };
}
function cleanseFatigue(x = W / 2, y = 460) {
  if (!(T && T.fatigue > 0)) return;
  T.fatigue = 0; T.fatigueTaps = 0; T.recovery = tune.recovery_time;
  T.pops.push({ x, y: y - 40, s: L('All better!'), life: 1.6, c: C.greenDark, size: 34 });
  for (let i = 0; i < 14; i++) leaf(x, y);
  sfx.golden(); buzz(30); events.push({ type: 'cleanse' });
}
const BASKET = [110, 76];
const TREE = { x: 152, y: 196, w: 416, h: 468 };
// in the garden the centered Ribbon Booth is the hero tap surface (the painted tree stays scenic)
const TREE_ORCHARD = { ...TREE }, TREE_GARDEN = { x: 215, y: 270, w: 296, h: 320 };
function layout() {
  BASKET[0] = isRtl() ? W - 72 : 72; BASKET[1] = SAFE.t + 57 - worldY();
  if (R) R.by = runTop();
  Object.assign(TREE, inGarden() ? TREE_GARDEN : TREE_ORCHARD);
  STETHO_AT[0] = TREE.x + TREE.w * (inGarden() ? 0.68 : 0.668);
  STETHO_AT[1] = TREE.y + TREE.h * (inGarden() ? 0.27 : 0.286); // the crow leaves the stethoscope in the leaves / awning
}
function tapTree(x, y, auto = false) {
  if (!auto) {
    TEL.sessionTaps++;
    if (!S.firstTapSent) { S.firstTapSent = true; track('first_tap', { sec_since_boot: Math.round((Date.now() - TEL.bootAt) / 1000) }); }
    missionProgress('tap', 1);
    T.hype = tune.tap_hype_time; // 4s Tap Hype Ring: 2x helper speed & +50% crit
    if (T.fatigue > 0) {
      T.fatigueTaps++;
      if (T.fatigueTaps >= tune.fatigue_taps) cleanseFatigue(x, y);
    }
  }
  const crit = rng() < critChance(), v = tapValue() * (crit ? tune.crit_mult : 1);
  gain(v); S.pool += v; S.taps++; T.rateAcc += v;
  const cx = Math.min(W - (crit ? 155 : 90), Math.max(crit ? 155 : 90, x));
  if (crit) {
    if (!auto || T.pops.filter(p => p.crit).length < 2) T.pops.push({ x: cx, y: y - 40, s: L('Crunch!') + ' +' + fmt(v), life: 1.05, c: C.redDark, size: 42, crit: true });
    if (!auto) { sfx.thump(); sfx.golden(); buzz(25); T.quake = Math.max(T.quake, 0.14); }
  }
  if (scene === 'play' && S.appetite < appetiteCap()) {
    const appAdd = auto ? 1 : manualAppetiteGain();
    S.appetite = Math.min(appetiteCap(), S.appetite + appAdd);
    if (S.appetite >= appetiteNeed() && !T.readyPinged) { T.readyPinged = true; sfx.ready(); buzz(30); }
  }
  T.shake = 0.09; T.squash = 0.12;
  if (!auto || fxr() < 0.45) T.fly.push({ sx: x, sy: y, x, y, t: 0, dur: 0.45 + fxr() * 0.2, k: fxr() });
  const popCap = auto ? 9 : 16;
  if (!crit && T.pops.length < popCap && (!auto || fxr() < 0.28)) T.pops.push({ x: Math.min(W - 90, Math.max(90, x + (fxr() - 0.5) * 70)), y: y - 20 - fxr() * 24, s: '+' + fmt(v), life: 0.68, c: T.frenzy > 0 || T.united > 0 ? C.goldDark : C.ink, size: Math.round((T.frenzy > 0 || T.united > 0 ? 34 : 26) + Math.min(12, Math.log10(Math.max(1, v)) * 1.3)) });
  if (!auto) { sfx.tap(); for (let i = 0; i < 4; i++) leaf(x, y); }
  events.push({ type: 'tap', auto });
}
function autoTapBatch(n, appBase = 0, poolMult = 1) { // O(1) batched helper auto-taps: unmultiplied appBase feeds appetite only in orchard
  if (n <= 0) return;
  const cc = critChance(), base = tapValue();
  let crits = 0, total = 0;
  if (n <= 8) {
    for (let i = 0; i < n; i++) { const c = rng() < cc; if (c) crits++; total += base * (c ? tune.crit_mult : 1); }
  } else {
    const c = rng() < Math.min(0.95, 1 - Math.pow(1 - cc, n));
    if (c) crits = 1;
    total = n * base * (1 + cc * (tune.crit_mult - 1));
  }
  gain(total); S.pool += total * poolMult; S.taps += n; T.rateAcc += total;
  if (scene === 'play' && appBase > 0 && S.appetite < appetiteCap()) {
    S.appetite = Math.min(appetiteCap(), S.appetite + appBase);
    if (S.appetite >= appetiteNeed() && !T.readyPinged) { T.readyPinged = true; sfx.ready(); buzz(30); }
  }
  T.shake = 0.09; T.squash = 0.12;
  const [x, y] = canopyPoint();
  const fliers = n === 1 ? (fxr() < 0.45 ? 1 : 0) : Math.min(2, n);
  for (let i = 0; i < fliers; i++) {
    const [fx, fy] = i === 0 ? [x, y] : canopyPoint();
    T.fly.push({ sx: fx, sy: fy, x: fx, y: fy, t: 0, dur: 0.45 + fxr() * 0.2, k: fxr() });
  }
  if (crits > 0 && T.pops.filter(p => p.crit).length < 2) {
    const cx = Math.min(W - 155, Math.max(155, x));
    T.pops.push({ x: cx, y: y - 40, s: L('Crunch!') + ' +' + fmt(base * tune.crit_mult), life: 1.05, c: C.redDark, size: 42, crit: true });
  } else if (T.pops.length < 9 && fxr() < (n > 1 ? 0.55 : 0.28)) {
    const show = n > 1 ? total : base;
    T.pops.push({ x: Math.min(W - 90, Math.max(90, x + (fxr() - 0.5) * 70)), y: y - 20 - fxr() * 24, s: '+' + fmt(show), life: 0.68, c: T.frenzy > 0 || T.united > 0 ? C.goldDark : C.ink, size: Math.round((T.frenzy > 0 || T.united > 0 ? 34 : 26) + Math.min(12, Math.log10(Math.max(1, show)) * 1.3)) });
  }
  events.push({ type: 'tap', auto: true });
}
function leaf(x, y) {
  const a = fxr() * Math.PI * 2, v = 120 + fxr() * 160;
  T.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.5 + fxr() * 0.3, r: 4 + fxr() * 4, c: fxr() < 0.6 ? C.green : C.pink, rot: fxr() * 6 });
}
function canopyPoint() { // somewhere in the tree's leaves
  const a = fxr() * Math.PI * 2, r = Math.sqrt(fxr()), k = TREE.w / 416;
  return [TREE.x + TREE.w / 2 + Math.cos(a) * r * 170 * k, TREE.y + 190 * k + Math.sin(a) * r * 130 * k];
}
