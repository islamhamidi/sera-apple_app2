'use strict';
// ---- The run (the snake) ----------------------------------------------------------------------
const CELL = 56;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
const KEYMAP_KEY = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
const angleOf = d => Math.atan2(DIRS[d][1], DIRS[d][0]);
let R = null, savedDailySeed = null;
function startRun() {
  const cols = tune.run_cols, rows = tune.run_rows;
  const bx = (W - cols * CELL) / 2, by = 150;
  const hc = Math.floor(cols / 2) - 1, hr = rows - 5;
  const body = []; for (let i = 0; i < tune.start_length; i++) body.push([hc, hr + i]);
  const usedGiftGolden = !!S.freeGolden;
  if (usedGiftGolden) S.freeGolden = false;
  const golden = usedGiftGolden || (!S.firstRun && S.runs >= 2 && rng() < goldenChance()) || (S.loop === 24 && S.loopRuns === 0);
  const charges = S.charged || 0;
  S.charged = 0;
  const chargeMult = charges > 0 ? Math.pow(unitedRunMult(), charges) : 1;
  const shields = charges > 0 && S.up.together > 0 ? Math.min(3, Math.ceil(S.up.together * 0.75)) : (S.up.mastery > 0 ? 1 : 0);
  const crewPrime = !!S.crewPrime; S.crewPrime = false;
  const stacheSurge = !!S.stacheSurge; S.stacheSurge = false;
  const pinkActive = T.pink > 0, blueActive = T.blue > 0; // S3: active ribbons cross into the run
  const startCombo = overfillSteps(); // S5: Hungry Sera appetite overfill charges starting combo
  const holdRate = Math.max(baseTap() * 4, liveAps()) * chargeMult; // S1-A: pool grows live during runs!
  const firstFood = pickFood(2, golden);
  const wasFirstRun = !!S.firstRun;
  R = { cols, rows, bx, by, body, prev: body.map(p => p.slice()), dir: 'up', queue: [], grow: 0, moveT: 0, grewThisTick: false,
    ready: 0, waitingInput: true, headAngle: angleOf('up'), chomp: 0, happyT: 0, gulps: [], apples: 0, bites: 0, harvest: 0, baseHarvest: 0, lives: S.up.life,
    shields, goldenImmunity: golden && S.up.stache > 0, crewPrime, stacheSurge, pinkActive, blueActive, holdRate, wallGrace: Math.max(S.up.slow, wasFirstRun ? 1 : 0),
    coyote: 0, coyoteUsed: false, hitstop: 0, startBest: S.bestRun || 0, newBestShown: false, newBest: false,
    isDaily: false, isEndless: false, wave: 1, dailySeedKey: '', partialJackpot: 0, biteLog: [], adReviveUsed: false,
    twist: null, lastTwistId: '', twistsCleared: 0, portalApple: null, hopT: 0, seedsEarned: 0, trails: [], trailT: 0,
    dead: 0, cause: '', manualEnd: false, wasFirstRun, cellHit: false, parts: [], pops: [], rings: [], blooms: [], sweeps: [], shake: 0, tier: null, revive: 0, t: 0, banner: null,
    weeds: [], gone: [], spreadT: 0, next: null, hazeDrop: 0, bonusCombo: startCombo, surgeT: 0, surgeSurvived: 0, clears: 0, triageRebate: 0,
    apple: { x: hc, y: hr - 7, n: 2, eaten: [false, false, false, false], born: 0, food: firstFood, wasPreviewed: false, rush: null }, golden, charges };
  // Combined banner so Golden Run never suppresses United Stand, Ribbon, or Overcharge badges!
  const bParts = [];
  if (golden) bParts.push(`${R.goldenImmunity ? 'GOLDEN IMMUNITY' : usedGiftGolden ? 'GIFT GOLDEN RUN' : 'GOLDEN RUN'} x${tune.golden_run_mult}`);
  if (charges > 0) bParts.push(`UNITED x${fmtX(chargeMult)}${shields > 0 ? ` · ${shields} Shield${shields > 1 ? 's' : ''}` : ''}`);
  if (pinkActive) bParts.push(`PINK x${fmtX(tune.pink_run_mult)}`);
  if (blueActive) bParts.push('BLUE 2x POOL');
  if (startCombo > 0) bParts.push(`OVERCHARGE +${startCombo}`);
  if (bParts.length) R.banner = { s: bParts.join(' + '), life: 2.6, c: golden ? C.goldDark : C.pinkDark };
  R.pool = runPool() * chargeMult; S.pool = 0; if (!S.firstRun) S.loopRuns++;
  // Early Screening: initialize preview right on treat #1 (never null!)
  if (S.up.screen > 0) pickNextPreview();
  S.appetite = 0; S.firstRun = false; T.readyPinged = false; S.runs++; TEL.sessionRuns++;
  swipes.clear(); scene = 'run'; sfx.ready(); PORTAL.gameplayStart(); events.push({ type: 'run', golden, charges, shields });
  track('run_start', { is_first_run: wasFirstRun, is_golden: golden, ctrl: S.ctrl, overfill_steps: startCombo, charges });
}
function startDailyRun() {
  const key = todayKey();
  savedDailySeed = seed;
  seed = dailySeedNum(key);
  const cols = tune.run_cols, rows = tune.run_rows;
  const bx = (W - cols * CELL) / 2, by = 150;
  const hc = Math.floor(cols / 2) - 1, hr = rows - 5;
  const body = []; for (let i = 0; i < tune.start_length; i++) body.push([hc, hr + i]);
  R = { cols, rows, bx, by, body, prev: body.map(p => p.slice()), dir: 'up', queue: [], grow: 0, moveT: 0, grewThisTick: false,
    ready: 0, waitingInput: true, headAngle: angleOf('up'), chomp: 0, happyT: 0, gulps: [], apples: 0, bites: 0, harvest: 0, baseHarvest: 0, lives: 0,
    shields: 0, goldenImmunity: false, crewPrime: false, stacheSurge: false, pinkActive: false, blueActive: false, holdRate: 0, wallGrace: 0,
    coyote: 0, coyoteUsed: false, hitstop: 0, startBest: (S.dailyBest && S.dailyBest[key]) || 0, newBestShown: false, newBest: false,
    isDaily: true, isEndless: false, wave: 1, dailySeedKey: key, partialJackpot: 0, biteLog: [], adReviveUsed: false,
    twist: null, lastTwistId: '', twistsCleared: 0, portalApple: null, hopT: 0, seedsEarned: 0, trails: [], trailT: 0,
    dead: 0, cause: '', manualEnd: false, wasFirstRun: false, cellHit: false, parts: [], pops: [], rings: [], blooms: [], sweeps: [], shake: 0, tier: null, revive: 0, t: 0,
    banner: { s: `DAILY ORCHARD · ${key}`, life: 2.4, c: C.goldDark },
    weeds: [], gone: [], spreadT: 0, next: null, hazeDrop: 0, bonusCombo: 0, surgeT: 0, surgeSurvived: 0, clears: 0, triageRebate: 0,
    apple: { x: hc, y: hr - 7, n: 2, eaten: [false, false, false, false], born: 0, food: 'apple', wasPreviewed: false, rush: null }, golden: false, charges: 0 };
  R.pool = Math.max(runPool(), baseTap() * tune.run_floor_taps);
  swipes.clear(); scene = 'run'; sfx.ready(); PORTAL.gameplayStart(); events.push({ type: 'dailyRun', key });
  track('daily_run_start', { daily_key: key });
}
const endlessStage = (wave = (R && R.wave) || 1) => (wave - 1) % 4; // 0: Orchard, 1: Clinic, 2: Garden, 3: Golden Garden
const endlessWorldName = (wave = (R && R.wave) || 1) => ['Orchard', 'Clinic', 'Garden', 'Golden Garden'][endlessStage(wave)];
// Google Snake Quick-Time Twist Events (10s timed wild bursts inside Classic & Endless runs!)
const TWIST_QTES = [
  { id: 'borderless', icon: '🌀', name: 'Borderless Rush', muts: ['borderless'], dur: 10, mult: 1.5, comboAdd: 1, col: '#3f8fb8', hint: 'Walls wrap! Eat 1 snack' },
  { id: 'cheese', icon: '🧀', name: 'Cheese Weave', muts: ['cheese'], dur: 10, mult: 1.5, comboAdd: 1, col: '#c98e1e', hint: 'Pass tail gaps! Eat 1 snack' },
  { id: 'winged', icon: '🪽', name: 'Winged Fever', muts: ['winged'], dur: 10, mult: 2.0, comboAdd: 1, col: '#c0679a', hint: 'Catch the hopping snack!' },
  { id: 'portal', icon: '🟣', name: 'Portal Blitz', muts: ['portal'], dur: 10, mult: 1.75, comboAdd: 1, col: '#8a4bc4', hint: 'Eat either to Portal Zip!' },
  { id: 'blender', icon: '🌪️', name: 'Blender Frenzy', muts: ['borderless', 'cheese'], dur: 10, mult: 2.5, comboAdd: 2, col: '#c84b6b', hint: '2 Twists at once! Eat 1!' },
];
const BLENDER_PAIRS = [['borderless', 'cheese'], ['borderless', 'portal'], ['cheese', 'winged']];
const hasMut = m => !!(R && R.twist && R.twist.left > 0 && R.twist.muts.includes(m));
function triggerTwistQTE(forceId = null) {
  if (!R || R.isDaily || R.dead) return null;
  let def = forceId ? TWIST_QTES.find(q => q.id === forceId) : null;
  if (!def) {
    const canBlender = R.apples >= 12 || S.loop >= 3 || (R.isEndless && R.wave >= 2);
    const pool = TWIST_QTES.filter(q => (q.id !== 'blender' || canBlender) && q.id !== R.lastTwistId);
    const list = pool.length ? pool : TWIST_QTES;
    def = list[Math.floor(rng() * list.length)];
  }
  const muts = def.id === 'blender' ? BLENDER_PAIRS[Math.floor(rng() * BLENDER_PAIRS.length)].slice() : def.muts.slice();
  const pairLabel = def.id === 'blender' ? muts.map(m => m[0].toUpperCase() + m.slice(1)).join(' + ') : '';
  R.twist = { id: def.id, icon: def.icon, name: def.name, muts, left: def.dur, total: def.dur, mult: def.mult, comboAdd: def.comboAdd, col: def.col, hint: pairLabel ? `${pairLabel}! Eat 1!` : def.hint, cleared: false };
  R.lastTwistId = def.id;
  R.hopT = 0;
  if (muts.includes('portal') && !R.portalApple) spawnPortalPair();
  R.banner = { s: `${def.icon} ${def.name.toUpperCase()}! ${def.dur}s · x${fmtX(def.mult)}`, life: 2.3, c: def.col };
  runBurst(W / 2, R.by + 90, 26, [def.col, C.gold, C.paper, C.pink], 280);
  sfx.golden(); buzz(24);
  events.push({ type: 'twistStart', id: def.id, muts });
  track('twist_qte_start', { twist_id: def.id, apples: R.apples, is_endless: !!R.isEndless });
  return R.twist;
}
function clearTwistQTE() {
  if (!R || !R.twist) return;
  if (R.portalApple) {
    // Safety: if Sera already started eating the paired portal snack, promote it to R.apple so no partial bites vanish!
    if (R.portalApple.eaten && R.portalApple.eaten.some(Boolean)) {
      R.apple = R.portalApple;
    } else {
      runBurst(R.bx + (R.portalApple.x + 1) * CELL, R.by + (R.portalApple.y + 1) * CELL, 14, ['#a864d4', '#4fb3d9', C.paper], 160);
    }
    R.portalApple = null;
  }
  R.twist = null;
  R.hopT = 0;
}
function startEndlessRun() {
  const cols = tune.run_cols, rows = tune.run_rows;
  const bx = (W - cols * CELL) / 2, by = 150;
  const hc = Math.floor(cols / 2) - 1, hr = rows - 5;
  const body = []; for (let i = 0; i < tune.start_length; i++) body.push([hc, hr + i]);
  R = { cols, rows, bx, by, body, prev: body.map(p => p.slice()), dir: 'up', queue: [], grow: 0, moveT: 0, grewThisTick: false,
    ready: 0, waitingInput: true, headAngle: angleOf('up'), chomp: 0, happyT: 0, gulps: [], apples: 0, bites: 0, harvest: 0, baseHarvest: 0, lives: 0,
    shields: 0, goldenImmunity: false, crewPrime: false, stacheSurge: false, pinkActive: false, blueActive: false, holdRate: 0, wallGrace: 1,
    coyote: 0, coyoteUsed: false, hitstop: 0, startBest: S.endlessBest || 0, newBestShown: false, newBest: false,
    isDaily: false, isEndless: true, wave: 1, dailySeedKey: '', partialJackpot: 0, biteLog: [], adReviveUsed: false,
    twist: null, lastTwistId: '', twistsCleared: 0, portalApple: null, hopT: 0, seedsEarned: 0, trails: [], trailT: 0,
    dead: 0, cause: '', manualEnd: false, wasFirstRun: false, cellHit: false, parts: [], pops: [], rings: [], blooms: [], sweeps: [], shake: 0, tier: null, revive: 0, t: 0,
    banner: { s: '♾️ ENDLESS WAVE 1 · ORCHARD', life: 2.4, c: C.pinkDark },
    weeds: [], gone: [], spreadT: 0, next: null, hazeDrop: 0, bonusCombo: 0, surgeT: 0, surgeSurvived: 0, clears: 0, triageRebate: 0,
    apple: { x: hc, y: hr - 7, n: 2, eaten: [false, false, false, false], born: 0, food: 'apple', wasPreviewed: false, rush: null }, golden: false, charges: 0 };
  R.pool = Math.max(runPool(), baseTap() * tune.run_floor_taps);
  swipes.clear(); scene = 'run'; sfx.ready(); PORTAL.gameplayStart(); events.push({ type: 'endlessRun' });
  track('endless_run_start', { prev_best: S.endlessBest || 0, loop: S.loop });
}
// Steady Pace lowers how much faster Sera gets per apple; Daily & Endless use fair arcade speed scaling
const speedGain = (lv = S.up.slow) => (R && R.isEndless ? tune.speed_per_apple * 0.7 : Math.max(0, tune.speed_per_apple - (R && R.isDaily ? 0 : lv * tune.slow_per_level)));
const runSpeed = () => {
  const cap = R && R.isEndless ? Math.min(15, tune.max_speed + Math.floor(((R.wave || 1) - 1) / 4) * 0.75) : tune.max_speed;
  return Math.min(cap, tune.start_speed + speedGain() * R.apples);
};
const rcx = c => R.bx + (c + 0.5) * CELL, rcy = r => R.by + (r + 0.5) * CELL;
function queueTurn(d) {
  if (!R || R.dead) return;
  // Google Snake IDLE_READY: first valid directional input immediately launches the run!
  if (R.waitingInput) {
    const [ox, oy] = DIRS[R.dir], [nx, ny] = DIRS[d];
    if (ox === -nx && oy === -ny) return; // never launch backwards into starting neck
    R.waitingInput = false;
    if (d !== R.dir) R.queue.push(d);
    R.moveT = 1 / runSpeed(); // instant responsive first tile step!
    return;
  }
  // Let a quick directional input after the first 0.25s trim post-revive wait cleanly
  if (R.ready > 0 && R.ready < tune.revive_safe - 0.15) R.ready = 0;
  if (R.queue.length >= 2) {
    // Allow a rapid corrective 3rd swipe to replace the 2nd buffered turn instead of being dropped
    const prev = R.queue[0], [px, py] = DIRS[prev], [nx, ny] = DIRS[d];
    if (d !== prev && !(px === -nx && py === -ny)) R.queue[1] = d;
    return;
  }
  const last = R.queue.length ? R.queue[R.queue.length - 1] : R.dir;
  const [lx, ly] = DIRS[last], [nx, ny] = DIRS[d];
  if (d === last || (lx === -nx && ly === -ny)) return;
  R.queue.push(d);
}
// ---- Touch control modes: swipe, arrows (two thumb pads), sides (tap left/right half to turn)
const CTRL = ['arrows', 'sides', 'swipe'], CTRL_NAME = { arrows: 'Arrows', sides: 'Tap sides', swipe: 'Swipe' };
const ROT = ['up', 'right', 'down', 'left'];
function turnFrom(s) { if (!R || R.dead) return null; const last = R.queue.length ? R.queue[R.queue.length - 1] : R.dir; return ROT[(ROT.indexOf(last) + s + 4) % 4]; }
// pad centres: left/right for the left thumb, up/down for the right thumb (bottom corners)
const PADS = { left: [95, 1150], right: [255, 1150], up: [625, 990], down: [625, 1150] };
function arrowAt(x, y) { // generous zones: the whole bottom-left / bottom-right area
  if (y < 860) return null;
  if (x < W / 2) return x < 175 ? 'left' : 'right';
  return y < 1070 ? 'up' : 'down';
}
function ctrlFx(k) { if (R) { R.ctrlFx = k; R.ctrlFxT = 0.15; } buzz(8); }
let ARROW_IMG = null; // drawn once, then only blitted each frame
function arrowSprite() {
  if (ARROW_IMG) return ARROW_IMG;
  const c = document.createElement('canvas'); c.width = c.height = 140; const g = c.getContext('2d');
  g.fillStyle = '#fffaf0'; g.strokeStyle = '#4a3428'; g.lineWidth = 5;
  g.beginPath(); g.arc(70, 70, 64, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#4a3428'; g.beginPath(); g.moveTo(70, 32); g.lineTo(106, 84); g.lineTo(34, 84); g.closePath(); g.fill();
  return ARROW_IMG = c;
}
function drawControls() {
  if (S.ctrl === 'arrows') {
    const img = arrowSprite();
    for (const d in PADS) {
      const [cx, cy] = PADS[d], on = R.ctrlFx === d && R.ctrlFxT > 0;
      ctx.save(); ctx.globalAlpha = on ? 0.8 : 0.32; ctx.translate(cx, cy); ctx.rotate(angleOf(d) + Math.PI / 2);
      const s = on ? 0.92 : 1; ctx.drawImage(img, -70 * s, -70 * s, 140 * s, 140 * s); ctx.restore();
    }
  } else if (S.ctrl === 'sides') {
    for (const k of ['ccw', 'cw']) {
      const on = R.ctrlFx === k && R.ctrlFxT > 0;
      if (on) { ctx.fillStyle = 'rgba(222,139,181,0.18)'; ctx.fillRect(k === 'ccw' ? 0 : W / 2, 130, W / 2, H - 130); }
      ctx.save(); ctx.globalAlpha = on ? 0.85 : 0.4; ctx.strokeStyle = C.ink; ctx.lineWidth = 11; ctx.lineCap = 'round';
      const cx = k === 'ccw' ? 90 : W - 90, cy = 1180, dir = k === 'ccw' ? -1 : 1;
      ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.lineWidth = 11;
      ctx.beginPath(); ctx.arc(cx, cy, 34, -Math.PI / 2 - dir * 0.3, Math.PI * (dir > 0 ? 1 : 0), dir < 0); ctx.stroke();
      ctx.translate(cx + dir * 34 * Math.sin(0.3), cy - 34 * Math.cos(0.3)); ctx.fillStyle = C.ink;
      ctx.beginPath(); ctx.moveTo(dir * 16, 0); ctx.lineTo(-dir * 6, -14); ctx.lineTo(-dir * 6, 14); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
}
// what Sera eats: apples in the orchard, patients in the clinic, macarons/muffins in the garden (Stage 3 Golden keeps treat art + golden aura!)
function pickFood(n, golden = R && R.golden) {
  if (R && R.isDaily) return 'apple';
  if (R && R.isEndless) {
    const st = endlessStage(R.wave);
    if (st >= 2) return fxr() < 0.5 ? 'treat-pink' : 'treat-blue';
    if (st === 1) return n > 2 ? 'mystery' : 'patient-' + PATIENTS[Math.floor(fxr() * PATIENTS.length)];
    return n > 2 ? 'golden-apple' : 'apple';
  }
  if (inGarden()) return fxr() < 0.5 ? 'treat-pink' : 'treat-blue';
  if (golden) return inClinic() ? 'mystery' : 'golden-apple';
  if (!inClinic()) return 'apple'; if (n > 2 && mysteryOn()) return 'mystery'; return 'patient-' + PATIENTS[Math.floor(fxr() * PATIENTS.length)];
}
const matureCellAt = (x, y) => R.weeds.find(w => w.x === x && w.y === y && w.mature);
const anyCellAt = (x, y) => R.weeds.find(w => w.x === x && w.y === y);
const weedAt = (x, y) => !!matureCellAt(x, y);
const bloomNear = (x, y) => R.blooms && R.blooms.some(b => Math.abs(b.x - x) + Math.abs(b.y - y) <= 1);
function occupied(x, y) { return R.body.some(p => p[0] === x && p[1] === y) || !!anyCellAt(x, y); }
function spotFree(x, y, n) {
  if (x < 0 || y < 0 || x > R.cols - n || y > R.rows - n) return false;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (occupied(x + i, y + j)) return false;
  return true;
}
function pickNextPreview() {
  const nextN = foodSize(R.apples + 2), a = R.apple, fr = [];
  for (let y = 0; y <= R.rows - nextN; y++) for (let x = 0; x <= R.cols - nextN; x++) {
    if (!spotFree(x, y, nextN)) continue;
    if (a && x < a.x + a.n && x + nextN > a.x && y < a.y + a.n && y + nextN > a.y) continue;
    fr.push([x, y, nextN]);
  }
  R.next = fr.length ? fr[Math.floor(rng() * fr.length)] : null;
}
function spawnApple(n = 2) {
  const spots = [], [hx, hy] = R.body[0];
  for (let y = 0; y <= R.rows - n; y++) for (let x = 0; x <= R.cols - n; x++) {
    if (!spotFree(x, y, n)) continue;
    if (Math.abs(hx - x - (n - 1) / 2) + Math.abs(hy - y - (n - 1) / 2) < n + 1) continue;
    spots.push([x, y]);
  }
  if (R.apples <= tune.no_corner_until) { // early apples never in a corner (near two walls at once)
    const m = tune.corner_margin;
    const away = spots.filter(([x, y]) => !((x < m || x + n > R.cols - m) && (y < m || y + n > R.rows - m)));
    if (away.length) spots.splice(0, spots.length, ...away);
  }
  const isDaily = !!(R && (R.isDaily || R.isEndless));
  // E3 Crowded Board: from treat #20 onward (Loop 5+), spawn in the farther half of the board from Sera's head (with fallback)
  if (!isDaily && S.loop >= tune.late_from_loop && R.apples >= 19) {
    const minDist = Math.floor((R.cols + R.rows) * 0.4);
    const far = spots.filter(([x, y]) => Math.abs(hx - (x + (n - 1) / 2)) + Math.abs(hy - (y + (n - 1) / 2)) >= minDist);
    if (far.length) spots.splice(0, spots.length, ...far);
  }
  // Early Screening fix: use R.next whenever strictly free (never teleport away just because Sera finished nearby!)
  const usePreview = !isDaily && R.next && R.next[2] === n && spotFree(R.next[0], R.next[1], n);
  if (!usePreview && !spots.length) return n > 2 ? spawnApple(2) : false;
  const [x, y] = usePreview ? [R.next[0], R.next[1]] : spots[Math.floor(rng() * spots.length)];
  const nextIdx = R.apples + 1;
  let rush = null;
  if (!isDaily && !inClinic() && !inGarden() && S.loop >= tune.ripe_from_loop && nextIdx % tune.ripe_every === 0) rush = { type: 'ripe', left: tune.ripe_time, total: tune.ripe_time };
  else if (!isDaily && inClinic() && S.loop >= tune.triage_from_loop && nextIdx % tune.triage_every === 0) rush = { type: 'triage', left: tune.triage_time, total: tune.triage_time };
  R.apple = { x, y, n, eaten: new Array(n * n).fill(false), born: R.t, food: pickFood(n), wasPreviewed: !!usePreview, rush };
  R.next = null;
  if (!isDaily && S.up.screen > 0) pickNextPreview();
  if (n > 2) runPop(R.bx + (x + n / 2) * CELL, R.by + y * CELL - 10, R.apple.food === 'mystery' ? 'A mystery patient!' : inGarden() ? 'Grand Treat! x3' : `A big ${snackWord(1)}!`, C.goldDark, 30);
  if (hasMut('portal')) spawnPortalPair();
  else R.portalApple = null;
  R.hopT = 0;
  return true;
}
function spawnPortalPair() {
  if (!R || !R.apple) return;
  const n = 2, a = R.apple, [hx, hy] = R.body[0], spots = [];
  for (let y = 0; y <= R.rows - n; y++) for (let x = 0; x <= R.cols - n; x++) {
    if (!spotFree(x, y, n)) continue;
    if (x < a.x + a.n + 1 && x + n + 1 > a.x && y < a.y + a.n + 1 && y + n + 1 > a.y) continue;
    if (Math.abs(hx - x - 0.5) + Math.abs(hy - y - 0.5) < 4) continue;
    spots.push([x, y]);
  }
  if (!spots.length) { R.portalApple = null; return; }
  const [px, py] = spots[Math.floor(rng() * spots.length)];
  R.portalApple = { x: px, y: py, n, eaten: [false, false, false, false], born: R.t, food: pickFood(n), wasPreviewed: false, rush: null };
}
function hopWingedApple() {
  if (!R || !R.apple || R.dead || R.waitingInput) return;
  const a = R.apple;
  if (a.eaten.some(Boolean)) return; // never hop unfairly mid-chomp!
  const [hx, hy] = R.body[0], dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const cands = [];
  for (const [dx, dy] of dirs) {
    const nx = a.x + dx, ny = a.y + dy;
    if (!spotFree(nx, ny, a.n)) continue;
    if (R.portalApple && nx < R.portalApple.x + R.portalApple.n && nx + a.n > R.portalApple.x && ny < R.portalApple.y + R.portalApple.n && ny + a.n > R.portalApple.y) continue;
    const dist = Math.abs(hx - (nx + (a.n - 1) / 2)) + Math.abs(hy - (ny + (a.n - 1) / 2));
    if (dist < 2) continue;
    cands.push([nx, ny, dist]);
  }
  if (!cands.length) return;
  cands.sort((u, v) => v[2] - u[2]);
  const pick = cands[Math.floor(rng() * Math.min(2, cands.length))];
  a.x = pick[0]; a.y = pick[1]; a.born = R.t;
  sfx.hop();
  runBurst(R.bx + (a.x + a.n / 2) * CELL, R.by + (a.y + a.n / 2) * CELL, 8, [C.paper, C.gold, '#f3a4c8'], 130);
}
function runPop(x, y, s, c, size = 28) { R.pops.push({ x, y, s, c, size, life: 0.9 }); }
function runBurst(x, y, n, colors, spd = 220) {
  for (let i = 0; i < n; i++) {
    const a = fxr() * Math.PI * 2, v = spd * (0.4 + fxr() * 0.8);
    R.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: 0.5 + fxr() * 0.4, r: 3 + fxr() * 4, c: colors[Math.floor(fxr() * colors.length)], rot: fxr() * 6 });
  }
}
function trySteadyGrace(hx, hy) {
  if (!(R.wallGrace > 0)) return false;
  const perp = (R.dir === 'up' || R.dir === 'down') ? ['left', 'right'] : ['up', 'down'];
  let best = null, bestOpen = 0;
  for (const d of perp) {
    const [dx, dy] = DIRS[d], tx = hx + dx, ty = hy + dy;
    if (tx < 0 || ty < 0 || tx >= R.cols || ty >= R.rows || weedAt(tx, ty)) continue;
    if (R.body.some((p, i) => p[0] === tx && p[1] === ty && !(R.grow === 0 && i === R.body.length - 1))) continue;
    let n = 0, cx = tx, cy = ty;
    while (cx >= 0 && cy >= 0 && cx < R.cols && cy < R.rows && !weedAt(cx, cy) && n < 6) { n++; cx += dx; cy += dy; }
    if (n > bestOpen) { bestOpen = n; best = d; }
  }
  if (!best) return false;
  R.wallGrace--; R.dir = best; R.queue = [];
  runPop(rcx(hx), rcy(hy) - 34, 'Steady Save!', C.greenDark, 26); sfx.tap();
  return true;
}
function moveSnake() {
  const prevDir = R.dir;
  while (R.queue.length) {
    const d = R.queue.shift(), [ox, oy] = DIRS[R.dir], [nx, ny] = DIRS[d];
    if (d !== R.dir && !(ox === -nx && oy === -ny)) { R.dir = d; break; }
  }
  if (R.dir !== prevDir) sfx.turn(R.dir);
  let [dx, dy] = DIRS[R.dir], [hx, hy] = R.body[0], nx = hx + dx, ny = hy + dy;
  if (nx < 0 || ny < 0 || nx >= R.cols || ny >= R.rows) {
    if (hasMut('borderless')) {
      nx = (nx + R.cols) % R.cols;
      ny = (ny + R.rows) % R.rows;
    } else {
      // Wall Coyote Time (110ms): brief pause at wall contact so a late perpendicular turn saves Sera!
      if (!R.coyoteUsed && (tune.wall_coyote || 0) > 0) {
        R.coyote = tune.wall_coyote; R.coyoteUsed = true;
        return;
      }
      if (trySteadyGrace(hx, hy)) { R.coyoteUsed = false; [dx, dy] = DIRS[R.dir]; nx = hx + dx; ny = hy + dy; }
      else return crash(inGarden() && !R.isDaily && !R.isEndless ? (S.loop >= GA(4) ? 'the golden hedge' : 'the garden hedge') : inClinic() && !R.isDaily && !R.isEndless ? 'the clinic wall' : 'the garden wall');
    }
  }
  // Check Rogue Cell collision: Ribbon Shield & Golden Immunity smash clusters; Early Screening safely clears forming spots!
  const hitCell = anyCellAt(nx, ny);
  if (hitCell) {
    if (!hitCell.mature) {
      if (S.up.screen > 0) damageCell(hitCell, 2, 'Early Clear!', 1.2);
    } else if (R.goldenImmunity) {
      damageCell(hitCell, 9, 'Golden Clear!', 1.5);
    } else if (R.shields > 0) {
      R.shields--;
      const adj = R.weeds.filter(w => w !== hitCell && Math.abs(w.x - hitCell.x) + Math.abs(w.y - hitCell.y) <= 1);
      damageCell(hitCell, 9, 'Shield Smash!', 1.5);
      for (const aCell of adj) damageCell(aCell, 9, 'Cluster Shatter!', 1.2);
      R.shake = 0.22; R.hitstop = 0.04; sfx.thump(); sfx.award(); buzz(35);
    } else {
      R.cellHit = true;
      return crash('a rogue cell');
    }
  }
  const tailMoves = R.grow === 0, cheeseOn = hasMut('cheese');
  const hitsTail = R.body.some((p, i) => {
    if (p[0] !== nx || p[1] !== ny) return false;
    if (tailMoves && i === R.body.length - 1) return false;
    if (cheeseOn && i >= 2 && i % 2 === 0) return false; // Google Snake Cheese mode: alternating pass-through tail gaps!
    return true;
  });
  if (hitsTail) {
    // Google Snake Micro-Mercy (55ms): brief pause before self-tail collision so split-second escape turns save Sera!
    if (!R.coyoteUsed && (tune.tail_coyote || 0) > 0) {
      R.coyote = tune.tail_coyote; R.coyoteUsed = true;
      return;
    }
    return crash('her own tail');
  }
  R.coyoteUsed = false;
  R.prev = R.body.map(p => p.slice());
  R.grewThisTick = R.grow > 0;
  R.body.unshift([nx, ny]);
  if (R.grow > 0) R.grow--; else R.body.pop();
  // Reveal veiled cells within 3 Manhattan tiles of Sera's head
  for (const w of R.weeds) if (w.veiled && Math.abs(w.x - nx) + Math.abs(w.y - ny) <= 3) w.veiled = false;
  const targets = R.portalApple ? [R.apple, R.portalApple] : [R.apple];
  let a = null, other = null;
  for (const cand of targets) {
    if (!cand) continue;
    const cx = nx - cand.x, cy = ny - cand.y;
    if (cx >= 0 && cx < cand.n && cy >= 0 && cy < cand.n && !cand.eaten[cy * cand.n + cx]) {
      a = cand; other = cand === R.apple ? R.portalApple : R.apple; break;
    }
  }
  if (a) {
    const an = a.n, qx = nx - a.x, qy = ny - a.y;
    a.eaten[qy * an + qx] = true; R.bites++;
    const n = a.eaten.filter(Boolean).length;
    const v = foodBite(R.apples + 1);
    R.harvest += v; R.baseHarvest = (R.baseHarvest || 0) + biteValue(); R.grow += 1; R.chomp = 0.2;
    if (R.gulps) { R.gulps.push({ pos: 0, life: 0.36 }); if (R.gulps.length > 4) R.gulps.shift(); }
    missionProgress('bite', 1);
    runBurst(rcx(nx), rcy(ny), 12, inGarden() && !R.isDaily ? ['#f3a4c8', '#8ec3ea', C.cream, C.gold] : inClinic() && !R.isDaily ? ['#7eb6d9', C.pink, C.cream, C.gold] : [C.red, C.redDark, C.flesh, C.fleshEdge], 200);
    runPop(rcx(nx), rcy(ny) - 26, (R.isDaily || R.isEndless) ? 'Crunch!' : '+' + fmt(Math.max(1, v)), C.ink);
    sfx.bite(n); buzz(8); events.push({ type: 'bite', n });
    if (n === an * an) {
      R.apples++;
      let bonus = foodBonus(R.apples, an);
      R.baseHarvest = (R.baseHarvest || 0) + appleValue(an);
      const dose = doseMult(R.apples) > 1;
      const ax = R.bx + (a.x + an / 2) * CELL, ay = R.by + (a.y + an / 2) * CELL;
      // Ripe Rush (Stage 1 L4+) & Urgent Triage (Stage 2 L8+) timed bonuses
      let rushLabel = '';
      if (a.rush && a.rush.left > 0) {
        if (a.rush.type === 'ripe') {
          bonus *= (1 + tune.ripe_bonus); R.bonusCombo++; rushLabel = 'Ripe Rush! ';
        } else if (a.rush.type === 'triage') {
          bonus *= (1 + tune.triage_bonus); R.triageRebate = Math.min(0.45, (R.triageRebate || 0) + tune.triage_rebate); rushLabel = 'Triage Bonus! ';
        }
      }
      R.harvest += bonus;
      if (R.biteLog) R.biteLog.push(an > 2 ? '⭐' : R.golden ? '🌟' : (inGarden() && !R.isDaily ? (a.food === 'treat-pink' ? '🌸' : '💙') : '🍎'));
      if (an > 2) R.hitstop = 0.04; // 40ms hitstop on 3x3 Jackpot completion!
      R.happyT = Math.max(R.happyT || 0, an > 2 ? 0.55 : 0.36); // joyful ^ ^ eyes + rosy blush!
      let justBeatBest = false;
      if (R.startBest > 0 && R.apples > R.startBest && !R.newBestShown) {
        R.newBestShown = true; R.newBest = true; justBeatBest = true;
        R.banner = { s: `${t('newBest')} ${R.apples} ${snackWord(R.apples)}!`, life: 2.2, c: C.goldDark };
        runBurst(W / 2, R.by + 80, 36, [C.gold, C.pink, C.green, C.paper], 360);
        earnSeeds(5, 'new_best', W / 2, R.by + 120);
        PORTAL.happytime();
      }
      runBurst(ax, ay, an > 2 ? 50 : 26, inGarden() && !R.isDaily ? ['#f3a4c8', '#8ec3ea', C.pink, C.gold, C.paper] : inClinic() && !R.isDaily ? ['#7eb6d9', C.pink, C.cream, C.gold, C.paper] : [C.red, C.flesh, C.pink, C.green, C.gold], an > 2 ? 400 : 300);
      R.rings.push({ x: ax, y: ay, life: 0.6 });
      const mys = a.food === 'mystery';
      const popLabel = rushLabel ? `${rushLabel}+` : mys ? 'Mystery patient! +' : (an > 2 && inGarden() && !R.isDaily) ? 'Grand Treat! +' : dose ? 'Double Dose! +' : 'Yum! +';
      runPop(ax, ay - 50, popLabel + fmt(bonus), mys || an > 2 || rushLabel ? C.goldDark : C.pinkDark, an > 2 ? 40 : 32);
      if (mys) R.reveal = { food: 'patient-' + PATIENTS[Math.floor(fxr() * PATIENTS.length)], x: ax, y: ay, life: 1.3 };
      sfx.apple(R.apples - 1, an > 2 || justBeatBest); events.push({ type: 'apple', apples: R.apples });
      earnSeeds(an > 2 ? 3 : 1, an > 2 ? 'jackpot' : 'snack', ax, ay - 86);
      missionProgress('eat', 1);
      missionProgress('combo', R.apples, 'max');
      if (!R.isDaily && !R.isEndless) {
        if (R.apples === tune.award_silver_at) { R.tier = 'silver'; R.banner = { s: 'Silver token! (+10% Harvest)', life: 2.2, c: '#8a9bb0' }; sfx.award(); NGIO.unlockMedal('silver'); PORTAL.happytime(); }
        if (R.apples === tune.award_gold_at) { R.tier = 'gold'; R.banner = { s: 'Gold token! (+15% Vitamins)', life: 2.2, c: C.goldDark }; sfx.award(); NGIO.unlockMedal('gold'); PORTAL.happytime(); }
        if (R.apples === tune.award_diamond_at) { R.tier = 'diamond'; R.banner = { s: 'Diamond token! (+10% Combo)', life: 2.6, c: '#5f9fc9' }; sfx.award(); NGIO.unlockMedal('diamond'); PORTAL.happytime(); }
        if (R.tier && TIER_RANK[R.tier] > TIER_RANK[S.bestTier || 'none']) {
          S.bestTier = R.tier;
          earnSeeds(R.tier === 'diamond' ? 60 : R.tier === 'gold' ? 30 : 15, 'trophy_' + R.tier, W / 2, R.by + 160);
          save();
        }
      }
      // Quick-Time Twist Event Completion Bonus (Classic + Endless!): finish a snack inside the 10s QTE window!
      if (R.twist && R.twist.left > 0 && !R.twist.cleared) {
        R.twist.cleared = true;
        R.twistsCleared = (R.twistsCleared || 0) + 1;
        R.bonusCombo += (R.twist.comboAdd || 1);
        const qteBonus = Math.floor(bonus * 0.4);
        R.harvest += qteBonus;
        R.happyT = Math.max(R.happyT || 0, 0.52);
        const qteSeeds = R.twist.id === 'blender' ? 10 : 5;
        earnSeeds(qteSeeds, 'qte_' + R.twist.id, W / 2, R.by + 160);
        runPop(W / 2, R.by + 120, `${R.twist.icon} QTE CLEAR! +${R.twist.comboAdd} Combo · +${qteSeeds}🌱`, R.twist.col, 30);
        runBurst(ax, ay, 28, [R.twist.col, C.gold, C.pink, C.paper], 340);
        sfx.award(); buzz(28);
        events.push({ type: 'twistClear', id: R.twist.id });
        track('twist_qte_cleared', { twist_id: R.twist.id, apples: R.apples, is_endless: !!R.isEndless });
      }
      // Portal Blitz QTE: zip Sera smoothly out of the paired portal snack (works in Classic & Endless!)
      if (hasMut('portal') && other) {
        const ex = other.x, ey = other.y;
        R.body[0] = [ex, ey];
        R.prev[0] = [ex, ey];
        // Ensure portal exit direction never launches straight into an immediate wall
        const [fdx, fdy] = DIRS[R.dir];
        if (!hasMut('borderless') && (ex + fdx < 0 || ey + fdy < 0 || ex + fdx >= R.cols || ey + fdy >= R.rows)) {
          let bestD = R.dir, bestOpen = -1;
          for (const d in DIRS) {
            const [ddx, ddy] = DIRS[d];
            let open = 0, tx = ex + ddx, ty = ey + ddy;
            while (tx >= 0 && ty >= 0 && tx < R.cols && ty < R.rows && open < 6) { open++; tx += ddx; ty += ddy; }
            if (open > bestOpen) { bestOpen = open; bestD = d; }
          }
          R.dir = bestD; R.headAngle = angleOf(bestD); R.queue = [];
        }
        const oxPx = R.bx + (ex + 1) * CELL, oyPx = R.by + (ey + 1) * CELL;
        R.rings.push({ x: oxPx, y: oyPx, life: 0.6 });
        runBurst(oxPx, oyPx, 24, ['#a864d4', '#4fb3d9', C.paper, C.gold], 280);
        runPop(oxPx, oyPx - 46, 'Portal Zip!', '#8a4bc4', 32);
        sfx.portal();
        R.portalApple = null;
      }
      // Endless Arcade Wave Progression (every 10 snacks = Wave Clear + world rotation + Shield!)
      if (R.isEndless) {
        if (endlessStage(R.wave) >= 2) {
          const treatColor = a.food === 'treat-pink' ? 'pink' : a.food === 'treat-blue' ? 'blue' : null;
          clearCellsNear(a.x + an / 2, a.y + an / 2, treatColor);
        }
        if (R.apples > 0 && R.apples % 10 === 0) {
          R.wave++;
          R.weeds = [];
          const gotShield = R.shields < 2;
          if (gotShield) R.shields++;
          R.banner = { s: `♾️ WAVE ${R.wave} · ${endlessWorldName(R.wave).toUpperCase()}${gotShield ? ' (+1 Shield!)' : ''} · +8🌱`, life: 2.5, c: C.goldDark };
          earnSeeds(8, 'endless_wave', W / 2, R.by + 150);
          runBurst(W / 2, R.by + 110, 42, [C.gold, C.pink, '#7eb6d9', C.green, C.paper], 360);
          sfx.award(); buzz(30); PORTAL.happytime();
        }
      }
      // Stage 3 Rogue Cell counterplay & escalations
      if (inGarden() && !R.isDaily && !R.isEndless) {
        const treatColor = a.food === 'treat-pink' ? 'pink' : a.food === 'treat-blue' ? 'blue' : null;
        // 1) Proximity Bloom Clear (4 tiles, or 8 tiles with Stache Surge!)
        clearCellsNear(a.x + an / 2, a.y + an / 2, treatColor);
        // 2) Early Screening fast-reach Early Detection clear (within 4.5s of spawn -> vaporizes 2-3 cells anywhere!)
        if (S.up.screen > 0 && a.wasPreviewed && (R.t - a.born) <= tune.screen_fast_secs && R.weeds.length) {
          const nClear = S.up.screen >= 3 ? 3 : 2;
          for (let k = 0; k < nClear && R.weeds.length; k++) {
            const target = R.weeds.find(w => w.mature) || R.weeds[0];
            if (target) damageCell(target, R.goldenImmunity ? 9 : 1, 'Early Detection!', 2.0);
          }
        }
        // 3) Awareness Walk Parade Sweep every 5 treats (once Walk has been bought this loop)
        if (S.helpers.walk > 0 && R.apples % 5 === 0) paradeSweep(ny);
        // 4) United Mastery (Loop 20) auto-recharges 1 Ribbon Shield every 10 treats!
        if (S.up.mastery > 0 && R.apples % 10 === 0 && R.shields < 3) {
          R.shields++; R.banner = { s: `Mastery Shield +1! (${R.shields}/3)`, life: 1.8, c: C.pinkDark }; sfx.golden();
        }
      }
      if (!spawnApple(foodSize(R.apples + 1))) endRun();
      else {
        // Trigger a 10s Google-Snake Quick-Time Twist Event every 4 snacks in Classic & Endless runs!
        if (!R.isDaily && !R.twist && !(R.surgeT > 0) && R.apples >= 4 && R.apples % 4 === 0) {
          triggerTwistQTE();
        }
        if (R.isEndless && endlessStage(R.wave) >= 2 && R.weeds.length < Math.min(5, R.wave)) {
          if (R.apples % 2 === 0) sproutCell();
        }
        else if (inGarden() && !R.isDaily && !R.isEndless && R.apples >= tune.weed_after) {
          sproutCell();
          // Loop 18+ Surge Waves: every 5th treat (every 4th in Loop 23 Trial III) past treat #5
          const surgeEvery = S.loop === 23 ? 4 : 5;
          if (S.loop >= GA(5) && R.apples > 5 && R.apples % surgeEvery === 0) {
            R.surgeT = 5;
            R.banner = { s: `SURGE WAVE! x${S.loop === 23 ? '2.5' : '2'} Payout (5s)`, life: 2.2, c: C.redDark };
            if (S.loop >= GA(6)) { sproutCell(null, 'pink', 2); sproutCell(null, 'blue', 2); }
            else { sproutCell(); sproutCell(); }
          }
        }
      }
    }
  }
}
// ---- Stage 3 Rogue Cells (Staggered Loop 13-20 Escalation + Mastery Trials)
const cellCap = () => (S.loop >= GA(1) ? tune.cell_max_spread : tune.weed_max);
function sproutCell(near = null, forceColor = null, forceHp = null) {
  if (R.weeds.length >= cellCap()) return false;
  const [hx, hy] = R.body[0], a = R.apple, q = R.next;
  const ok = (x, y) => x >= 0 && y >= 0 && x < R.cols && y < R.rows && !R.body.some(p => p[0] === x && p[1] === y) && !anyCellAt(x, y)
    && !bloomNear(x, y) && Math.abs(x - hx) + Math.abs(y - hy) > 3
    && !(x >= a.x - 1 && x <= a.x + a.n && y >= a.y - 1 && y <= a.y + a.n)
    && !(q && x >= q[0] && x < q[0] + q[2] && y >= q[1] && y < q[1] + q[2]);
  const cells = [];
  if (near) { for (const d in DIRS) { const x = near.x + DIRS[d][0], y = near.y + DIRS[d][1]; if (ok(x, y)) cells.push([x, y]); } }
  else for (let y = 0; y < R.rows; y++) for (let x = 0; x < R.cols; x++) if (ok(x, y)) cells.push([x, y]);
  if (!cells.length) return false;
  const [x, y] = cells[Math.floor(rng() * cells.length)];
  const baseTele = S.loop >= GA(6) ? tune.cell_telegraph_late : tune.cell_telegraph;
  const tele = baseTele + (S.up.screen > 0 ? 1.5 : 0); // Early Screening exposes forming cells 1.5s earlier!
  const armored = forceHp ? forceHp : (S.loop === 22 ? 2 : (S.loop >= GA(3) && rng() < 0.35 ? 2 : 1));
  const color = forceColor || (S.loop >= GA(4) ? (rng() < 0.5 ? 'pink' : 'blue') : (near && near.color ? near.color : null));
  const veiled = S.loop >= GA(2) && S.up.screen === 0; // Early Screening sees through veils immediately!
  R.weeds.push({ x, y, born: R.t, tele, mature: false, hp: armored, maxHp: armored, color, veiled, big: !!near });
  if (!R.weedTold) { R.weedTold = true; R.banner = { s: 'Rogue Cell forming! Clear or steer around it', life: 2.4, c: C.redDark }; }
  events.push({ type: 'cell', x, y, hp: armored, color });
  return true;
}
function damageCell(cell, dmg = 1, label = 'Flowers!', bonusMult = 1, isChain = false) {
  const idx = R.weeds.indexOf(cell);
  if (idx === -1) return false;
  cell.veiled = false;
  cell.hp -= dmg;
  if (cell.hp > 0) {
    runPop(Math.min(W - 130, Math.max(130, rcx(cell.x))), rcy(cell.y) - 34, 'Cracked!', C.goldDark, 24);
    runBurst(rcx(cell.x), rcy(cell.y), 10, [C.gold, C.cream, C.ink], 180);
    return false;
  }
  R.weeds.splice(idx, 1);
  R.clears++; S.loopClears = (S.loopClears || 0) + 1;
  missionProgress('clear', 1);
  const critM = isChain ? (S.loop === 22 ? 3.0 : 2.0) : 1;
  const v = foodBonus(Math.max(1, R.apples)) * tune.weed_bonus * bonusMult * critM;
  R.harvest += v;
  R.gone.push({ x: rcx(cell.x), y: rcy(cell.y), life: 1.2 });
  runPop(Math.min(W - 130, Math.max(130, rcx(cell.x))), rcy(cell.y) - 40, `${label} +${fmt(v)}`, isChain ? C.goldDark : C.pinkDark, isChain ? 30 : 26);
  events.push({ type: 'cellGone', chain: isChain });
  // Loop 16+ Blooming Orchard: Healing Bloom Tile + Clear Wilt Haze + Chain Bloom!
  if (S.up.blooming > 0) {
    R.blooms.push({ x: cell.x, y: cell.y, life: tune.bloom_tile_time });
    R.hazeDrop = 0;
    if (!isChain) {
      const adj = R.weeds.filter(w => Math.abs(w.x - cell.x) + Math.abs(w.y - cell.y) <= 1);
      for (const aCell of adj) {
        damageCell(aCell, R.goldenImmunity ? 9 : 1, 'Chain Bloom!', 1.25, true);
        if (S.up.mastery > 0) R.bonusCombo++;
      }
    }
  }
  return true;
}
function clearCellsNear(axCell, ayCell, treatColor) {
  if (!R.weeds.length) return;
  const dmg = R.goldenImmunity ? 9 : 1;
  const rad = tune.cell_clear_dist * (R.stacheSurge ? 2 : 1);
  // Dual-Polarity (Loop 17+): matching treat color clears 2 matching cells anywhere!
  if (S.loop >= GA(4) && treatColor) {
    const matches = R.weeds.filter(w => w.color === treatColor).slice(0, 2);
    for (const m of matches) damageCell(m, dmg, treatColor === 'pink' ? 'Rose Clear!' : 'Stache Clear!', 1.25);
  }
  // Proximity Bloom Clear: clears nearest cell (or 2 cells if Pink Ribbon crossed into the run via S3!) within rad Manhattan tiles
  const nNear = R.pinkActive ? 2 : 1;
  for (let k = 0; k < nNear && R.weeds.length; k++) {
    let best = null, bd = Infinity;
    for (const w of R.weeds) {
      const d = Math.abs(w.x + 0.5 - axCell) + Math.abs(w.y + 0.5 - ayCell);
      if (d <= rad && d < bd) { bd = d; best = w; }
    }
    if (best) damageCell(best, dmg, R.pinkActive ? 'Pink Bloom!' : 'Bloom!', 1.0);
    else break;
  }
}
function paradeSweep(row) { // Loop 18 Awareness Walk: horizontal sweep clearing cells in row +/- 1
  const r0 = Math.max(0, row - 1), r1 = Math.min(R.rows - 1, row + 1);
  R.sweeps.push({ y: r0, h: r1 - r0 + 1, life: 0.7, total: 0.7 });
  const hits = R.weeds.filter(w => w.y >= r0 && w.y <= r1);
  for (const w of hits) damageCell(w, R.goldenImmunity ? 9 : 1, 'Parade Sweep!', 1.3);
  R.banner = { s: `Parade Sweep!${hits.length ? ` ${hits.length} cleared!` : ''}`, life: 1.6, c: '#3f78b8' };
  sfx.golden();
}
function crash(cause) {
  R.dead = 0.0001; R.cause = cause; R.shake = 0.3; sfx.crash(); buzz(60);
  const [hx, hy] = R.body[0]; runBurst(rcx(hx), rcy(hy), 16, [C.green, C.pink, C.cream], 240);
  events.push({ type: 'crash', cause });
}
function revive() {
  const [hx, hy] = R.body[0];
  // E2 Revive Clear: Carus pulls adjacent Rogue Cells away around Sera's head so reviving never traps her!
  const nearby = R.weeds.filter(w => Math.abs(w.x - hx) + Math.abs(w.y - hy) <= 2);
  for (const w of nearby) damageCell(w, 9, 'Carus Clear!', 0.5);
  const blocked = (x, y) => x < 0 || y < 0 || x >= R.cols || y >= R.rows || weedAt(x, y) || R.body.slice(0, -1).some(p => p[0] === x && p[1] === y);
  let bestDir = null, bestRun = 0;
  for (const d in DIRS) { let n = 0, x = hx, y = hy; while (true) { x += DIRS[d][0]; y += DIRS[d][1]; if (blocked(x, y)) break; n++; } if (n > bestRun) { bestRun = n; bestDir = d; } }
  if (!bestDir) { endRun(); return; }
  R.dir = bestDir; R.headAngle = angleOf(bestDir); R.queue = []; R.dead = 0; R.moveT = 0; R.cellHit = false;
  R.prev = R.body.map(p => p.slice()); R.ready = tune.revive_safe;
  runPop(rcx(hx), rcy(hy) - 30, nearby.length ? 'Carus cleared the way!' : 'Back on track!', C.greenDark, 28);
}
function buildRunShareText() {
  if (!R) return '';
  const grid = (R.biteLog && R.biteLog.length ? R.biteLog.slice(0, 20) : ['🐍']).join('');
  const badge = R.tier === 'diamond' ? '💎 Diamond' : R.tier === 'gold' ? '🥇 Gold' : R.tier === 'silver' ? '🥈 Silver' : '🐍';
  if (R.isDaily) {
    return `${grid}\n📅 Sera's Orchard Daily (${R.dailySeedKey})\n${R.apples} apples · ${R.bites} bites · Best: ${S.dailyBest[R.dailySeedKey] || R.apples}`;
  }
  if (R.isEndless) {
    return `${grid}\n♾️ Sera's Orchard Endless · Wave ${R.wave || 1}\n${R.apples} snacks · ${R.bites} bites · Best: ${S.endlessBest || R.apples}`;
  }
  return `${grid}\n🐍 Sera's Orchard · Loop ${S.loop}\n${R.apples} ${snackWord(R.apples)} · +${fmt(R.harvest)} · ${badge}`;
}
function endRun() {
  PORTAL.gameplayStop();
  if (R.isEndless) {
    const prevE = S.endlessBest || 0;
    const isNewBest = R.apples > prevE;
    if (isNewBest) { S.endlessBest = R.apples; R.newBest = true; }
    if ((R.wave || 1) > (S.endlessBestWave || 1)) S.endlessBestWave = R.wave || 1;
    const key = todayKey();
    const firstToday = S.endlessPlayedDay !== key && R.apples >= 5;
    if (firstToday || (isNewBest && R.apples >= 3)) {
      if (firstToday) S.endlessPlayedDay = key;
      const eBonus = Math.floor(runPool() * 0.35 + R.apples * baseTap() * 6);
      R.harvest = eBonus;
      gain(eBonus);
    } else {
      R.harvest = 0;
    }
    missionProgress('run', 1);
    T.harvestAnim = 0; T.harvestStep = 0;
    scene = 'harvest'; T.overT = 0;
    if (TEL.sessionStarted) save();
    else patchSave({ endlessBest: S.endlessBest, endlessBestWave: S.endlessBestWave, endlessPlayedDay: S.endlessPlayedDay, seeds: S.seeds, totalSeeds: S.totalSeeds, apples: S.apples, loopApples: S.loopApples, totalApples: S.totalApples });
    track('endless_run_end', { apples: R.apples, wave: R.wave || 1, twists_cleared: R.twistsCleared || 0, new_best: !!R.newBest, reason: R.manualEnd ? 'manual' : R.cellHit ? 'cell' : R.cause.includes('tail') ? 'tail' : 'wall' });
    return;
  }
  if (R.isDaily) {
    if (savedDailySeed !== null) { seed = savedDailySeed; savedDailySeed = null; }
    if (!S.dailyBest) S.dailyBest = {};
    const prevD = S.dailyBest[R.dailySeedKey] || 0;
    if (R.apples > prevD) { S.dailyBest[R.dailySeedKey] = R.apples; R.newBest = true; }
    if (S.dailyPlayed !== R.dailySeedKey && R.apples > 0) {
      S.dailyPlayed = R.dailySeedKey;
      const dailyBonus = Math.floor(runPool() * 0.5 + R.harvest * 0.25);
      R.harvest = dailyBonus;
      gain(dailyBonus);
      earnSeeds(15, 'daily_first', W / 2, 420);
    } else {
      R.harvest = 0; // Never display fake unbanked harvest on repeat daily runs or 0-apple runs
    }
    T.harvestAnim = 0; T.harvestStep = 0;
    scene = 'harvest'; T.overT = 0;
    // Preserve uncollected away gift if Daily Run was launched straight from Title!
    if (TEL.sessionStarted) save();
    else patchSave({ dailyBest: S.dailyBest, dailyPlayed: S.dailyPlayed, seeds: S.seeds, totalSeeds: S.totalSeeds, apples: S.apples, loopApples: S.loopApples, totalApples: S.totalApples });
    track('daily_run_end', { daily_key: R.dailySeedKey, apples: R.apples, new_best: !!R.newBest });
    return;
  }
  // Partial-bite credit on Giant 3x3 Jackpot if Sera already chewed 2+ bites before crashing
  if (R.apple && R.apple.n > 2) {
    const chewed = R.apple.eaten.filter(Boolean).length;
    if (chewed >= 2 && chewed < R.apple.n * R.apple.n) {
      const partial = Math.floor(foodBonus(R.apples + 1, R.apple.n) * (chewed / (R.apple.n * R.apple.n)) * 0.5);
      R.partialJackpot = partial; R.harvest += partial;
    }
  }
  const prevBest = S.bestRun;
  S.bestRun = Math.max(S.bestRun, R.apples); S.loopSnacks = (S.loopSnacks || 0) + R.apples; T.claimShown = false;
  if (R.apples > prevBest && R.apples > 0) { R.newBest = true; NGIO.postScore(S.bestRun); }
  S.streakTier = R.tier || null; // S2: last run's token buffs the orchard until the next run!
  // Unused Extra Life bonus on 10+ snack runs (+20% harvest per unused life)
  R.lifeBonus = R.apples >= 10 && R.lives > 0 ? R.lives * tune.unused_life_bonus : 0;
  if (R.lifeBonus > 0) R.harvest *= (1 + R.lifeBonus);
  // Deep Run Appetite Rebate (+15% per 5 snacks + Urgent Triage rebates; 20+ snacks or 100%+ combined rebate grants a full instant Run Again!)
  const rawRebate = Math.floor(R.apples / tune.rebate_every) * tune.rebate_share + (R.triageRebate || 0);
  const fullRefill = R.apples >= tune.award_gold_at || rawRebate >= 1;
  const rebate = fullRefill ? 1 : Math.min(tune.rebate_cap, rawRebate);
  R.rebatePct = Math.round(rebate * 100);
  if (rebate > 0) S.appetite = Math.min(appetiteNeed(), Math.floor(appetiteNeed() * rebate));
  // Cell Fatigue debuff in garden if run ended by touching a mature Rogue Cell (unless Golden Immunity)
  if (R.cellHit && inGarden() && !R.goldenImmunity) { T.fatigue = tune.fatigue_time; T.fatigueTaps = 0; }
  gain(R.harvest); // banked now: closing the app on the harvest card loses nothing
  missionProgress('run', 1);
  T.harvestAnim = 0; T.harvestStep = 0;
  scene = R.tier ? 'claim' : 'harvest'; T.overT = 0;
  if (R.tier) sfx.award();
  save(); events.push({ type: 'runEnd', apples: R.apples, harvest: R.harvest, clears: R.clears, fatigue: !!R.cellHit });
  const reason = R.manualEnd ? 'manual' : R.cellHit ? 'cell' : (R.cause || '').includes('tail') ? 'tail' : R.cause ? 'wall' : 'other';
  track('run_end', { is_first_run: !!R.wasFirstRun, apples: R.apples, tier: R.tier || 'none', clears: R.clears, reason, dur_sec: Math.round(R.t), new_best: R.apples > prevBest && R.apples > 0 });
}
function collectHarvest() { // the harvest was banked at endRun; this is the fly-in
  T.disp = Math.max(0, S.apples - R.harvest);
  for (let i = 0; i < Math.min(40, 8 + R.apples * 3); i++) T.fly.push({ sx: W / 2 + (fxr() - 0.5) * 200, sy: 640 + (fxr() - 0.5) * 120, x: 0, y: 0, t: -fxr() * 0.5, dur: 0.6 + fxr() * 0.3, k: fxr() });
  T.pops.push({ x: W / 2, y: 600, s: '+' + fmt(R.harvest), life: 1.4, c: C.pinkDark, size: 52 });
  sfx.apple(); buzz(25); scene = 'play'; PORTAL.gameplayStart(); save();
}
