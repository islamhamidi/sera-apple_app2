'use strict';
// ---- Cards -----------------------------------------------------------------------------------
function sunrays(cx, cy, r, c, a = 0.18) { ctx.save(); ctx.translate(mx(cx), cy); ctx.rotate(still() ? 0 : T.t * 0.35); ctx.fillStyle = c; ctx.globalAlpha = a; for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-r * 0.12, -r); ctx.lineTo(r * 0.12, -r); ctx.closePath(); ctx.fill(); } ctx.restore(); }
function doFullReset() {
  track('game_reset', { from_loop: S.loop, total_runs: S.runs });
  if (!CHECKED) {
    try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(LEGACY_SAVE_KEY); } catch (e) {}
  }
  const keepMuted = muted, keepClub = !!S.club, keepUid = S.uid, keepFirst = S.firstSeen, keepSrc = S.src, keepLang = S.lang, keepSet = {}; for (const k of ['music', 'sfx', 'haptics', 'reduce', 'analytics', 'ctrl']) keepSet[k] = S[k];
  S = freshSave(); S.muted = keepMuted; S.club = keepClub; S.uid = keepUid; S.firstSeen = keepFirst; S.src = keepSrc; S.lang = keepLang; Object.assign(S, keepSet);
  knownSaveRev = 0;
  resetOrchardFx(); R = null;
  sfx.checkup(); buzz(40); events.push({ type: 'fullReset' });
  scene = 'title';
}
function drawConfirmReset() {
  BTN = []; drawSettings(); BTN = []; dim(0.8);
  panel(66, 380, W - 132, 480, 40, C.paper, C.ink, 4);
  iconAt('restart', W / 2, 460, 72);
  fitText(L('Start over?'), W / 2, 548, 44, W - 180, C.redDark);
  paragraph(L('Your orchard, upgrades, outfits and album go back to the very beginning. This cannot be undone.'), W / 2, 604, 26, W - 200, 36, C.ink);
  bigButton('reset-yes', L('Start over'), 96, 738, 254, 92, C.red, doFullReset, { size: 28 });
  bigButton('reset-no', L('Keep my orchard'), 366, 738, 258, 92, C.green, () => { sfx.tap(); scene = 'settings'; }, { size: 28 });
}

// ---- Harvest: the run is counted out loud ----------------------------------------------------
// snacks drop into the basket one by one, the combo multiplies them, specials land, then the total
function planHarvest() {
  const n = Math.min(R.apples, 14), specs = [];
  if (R.golden) specs.push([L('Golden run'), 'x' + tune.golden_run_mult, C.goldDark]);
  if (R.charges > 0) specs.push([L('Ribbon power'), 'x' + fmtX(Math.pow(unitedRunMult(), R.charges)), C.pinkDark]);
  if (R.twistsCleared > 0) specs.push([L(R.twistsCleared === 1 ? '1 twist' : '{n} twists', { n: R.twistsCleared }), '+' + R.twistsCleared, '#8a4bc4']);
  if (R.lifeBonus > 0) specs.push([L('Unused life'), `+${pct(R.lifeBonus)}%`, C.redDark]);
  if (R.pinkActive) specs.push([L('Pink ribbon'), 'x' + fmtX(tune.pink_run_mult), C.pinkDark]);
  const step = n > 8 ? 0.075 : 0.11, tc = 0.25 + n * step, ts = tc + (R.apples > 1 ? 0.45 : 0), list = specs.slice(0, 3), tt = ts + list.length * 0.32 + 0.25;
  const paid = R.harvest > 0; T.hp = { n, step, tc, ts, tt: paid ? tt : tc, dur: (paid ? tt : tc) + 0.55, specs: list, paid, fx: [] }; T.harvestAnim = still() ? T.hp.dur : 0; T.hk = 0;
}
function harvestStep(dt) {
  if (!T.hp) planHarvest(); const p = T.hp, a = T.harvestAnim; if (a >= p.dur) { p.fx = updateShards(p.fx, dt); return; }
  const b = T.harvestAnim = Math.min(p.dur, a + dt), hit = t => a < t && b >= t;
  for (let i = 0; i < p.n; i++) if (hit(0.25 + i * p.step)) { sfx.count(i); buzz('light'); }
  if (p.paid && R.apples > 1 && hit(p.tc)) { sfx.thump(); sfx.cascade(2); buzz('medium'); }
  p.specs.forEach((_, i) => { if (hit(p.ts + i * 0.32)) { sfx.thump(); sfx.cascade(3 + i); buzz('medium'); } });
  if (hit(p.tt)) { sfx.slam(); buzz('success'); const big = R.newBest || R.apples >= 10; if (!still()) for (let i = 0; i < (big ? 60 : 26); i++) { const an = fxr() * 6.28, v = 160 + fxr() * (big ? 520 : 300); p.fx.push({ x: W / 2, y: 640, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 160, life: 0.8 + fxr() * 0.6, r: 5 + fxr() * 6, c: [C.gold, C.pink, C.green, '#8ec3ea', C.red][i % 5], rot: fxr() * 6 }); } }
  p.fx = updateShards(p.fx, dt);
}
function skipHarvest() { T.harvestAnim = T.hp.dur; sfx.slam(); }
const pop01 = (a, t0, d = 0.22) => (a < t0 ? 0 : still() ? 1 : easeOutBack(Math.min(1, (a - t0) / d)));
const TIER_COL = { silver: '#8a9bb0', gold: C.goldDark, diamond: '#5f9fc9' };
const toOrchard = () => { if (R.isDaily || R.isEndless || R.isZen) { if (!TEL.sessionStarted) enterOrchard(); else { scene = 'play'; PORTAL.gameplayStart(); } } else collectHarvest(); checkGoals(); };
function drawHarvest() {
  BTN = []; drawRun(); BTN = []; dim(0.8); if (!T.hp) planHarvest();
  const p = T.hp, a = T.harvestAnim, done = a >= p.dur, land = pop01(a, p.tt);
  panel(44, 170, W - 88, 900, 44, C.paper, C.ink, 4);
  if (land > 0) { ctx.save(); roundRect(47, 173, W - 94, 894, 42); ctx.clip(); sunrays(W / 2, 640, 620, R.newBest ? C.gold : C.green, 0.13); ctx.restore(); }
  const why = R.isZen ? L('Zen') : R.manualEnd ? L('A good place to stop') : R.cause ? L('Sera bumped ' + R.cause) : L('Sera is full!');
  fitText(R.isDaily ? `${L('Daily')} · ${R.dailySeedKey}` : R.isEndless ? `${L('Endless')} · ${L('wave {n}', { n: R.wave })}` : why, W / 2, 222, 27, W - 160, C.soft, 'center', 'normal');
  fitText(R.newBest && land > 0 ? L('A new best!') : R.isZen ? L('A calm little walk') : L('Harvest'), W / 2, 282, 60, W - 150, R.newBest && land > 0 ? C.goldDark : C.pinkDark);
  // the basket fills
  const got = Math.max(0, Math.min(p.n, Math.floor((a - 0.25) / p.step) + 1)), shownN = got >= p.n ? R.apples : got, last = 0.25 + (got - 1) * p.step, bump = got > 0 && !still() ? Math.max(0, 1 - (a - last) / 0.12) : 0;
  const ic = R.isDaily ? 'apple' : R.isEndless ? 'apple' : inGarden() ? 'treat-pink' : inClinic() ? 'patient-kid-tee' : 'apple';
  local(W / 2, 430, 1 + bump * 0.1, () => picC('basket', 0, 0, 220, 220));
  for (let i = 0; i < p.n; i++) { const t = (a - 0.25 - (i - 1) * p.step) / p.step; if (t > 0 && t < 1) picC(ic, W / 2 + (i % 2 ? 60 : -60) * (1 - t), 270 + t * t * 120, 62, 62, t * 4); }
  local(W / 2 + 126, 378, 1 + bump * 0.35, () => { panel(-48, -32, 96, 64, 32, C.pink, C.ink, 3.5); text(String(shownN), 0, 1, 38, C.paper, 'center', 'bold', C.ink); });
  // multipliers land one after another
  const chips = []; if (p.paid && R.apples > 1) chips.push([L('Combo'), 'x' + fmtX(comboMult(R.apples)), C.pinkDark, p.tc]); p.specs.forEach((sp, i) => chips.push([...sp, p.ts + i * 0.32]));
  const cw = Math.min(200, (W - 150) / Math.max(1, chips.length) - 10); chips.forEach(([nm, v, c, t0], i) => { const k = pop01(a, t0); if (k > 0) local(W / 2 + (i - (chips.length - 1) / 2) * (cw + 10), 570, k, () => { panel(-cw / 2, -34, cw, 68, 24, C.cream, c, 3.5, false); fitText(nm, 0, -14, 19, cw - 20, C.soft, 'center', 'normal'); fitText(v, 0, 13, 29, cw - 20, c); }); });
  // the total
  const run = p.paid ? (a < p.tc ? R.baseHarvest * shownN / Math.max(1, R.apples) * 0.6 : a < p.tt ? R.baseHarvest + (R.harvest - R.baseHarvest) * 0.35 * (a - p.tc) / Math.max(0.1, p.tt - p.tc) : R.harvest) : 0;
  local(W / 2, 672, land > 0 ? 0.75 + land * 0.25 : 0.75, () => fitLiveText(p.paid ? '+' + fmt(Math.min(run, R.harvest)) : `${shownN}`, 0, 0, 92, W - 160, land > 0 ? '#7f9d5e' : C.soft, 'center', 'bold', land > 0 ? C.ink : null));
  if (land > 0) {
    const best = R.isDaily ? S.dailyBest[R.dailySeedKey] || R.apples : R.isEndless ? S.endlessBest || R.apples : S.bestRun, left = best - R.apples;
    if (R.isZen) fitText(L('{n} snacks eaten in Zen so far', { n: S.zenSnacks || 0 }), W / 2, 746, 26, W - 150, C.ink);
    else fitText(R.newBest ? L('{n} snacks, further than ever', { n: R.apples }) : left > 0 && left <= 5 ? L('Only {n} away from your best', { n: left }) : L('Your best is {n}', { n: best }), W / 2, 746, 26, W - 150, C.ink);
    const sub = R.cellHit && inGarden() && !R.goldenImmunity ? L('Tap the booth 8 times to cheer everyone up') : [R.seedsEarned > 0 ? `+${R.seedsEarned} [[seed]]` : '', R.rebatePct > 0 ? L('Sera is already {n}% hungry again', { n: R.rebatePct }) : ''].filter(Boolean).join('   ');
    if (sub) fitText(sub, W / 2, 786, 24, W - 150, C.greenDark);
  }
  drawShards(p.fx);
  if (!done) { button('skip-cascade', 0, 0, W, H, skipHarvest); return; }
  const again = R.isDaily || R.isEndless || R.isZen || S.appetite >= appetiteNeed();
  if (again) {
    bigButton('run-again', L('Again!'), 80, 836, 272, 100, C.gold, () => { if (R.isDaily) startDailyRun(); else if (R.isEndless) startEndlessRun(); else if (R.isZen) startZenRun(); else { collectHarvest(); startRun(); } }, { size: 36 });
    bigButton('collect', L('Orchard'), 368, 836, 272, 100, C.green, toOrchard, { size: 36 });
  } else bigButton('collect', L('Collect'), 130, 836, W - 260, 100, C.green, toOrchard, { size: 42 });
  bigButton('share-run', T.shareToast > 0 ? L('Saved') : L('Share picture'), 180, 956, W - 360, 84, C.cream, shareCurrentRun, { icon: T.shareToast > 0 ? 'check' : 'share', size: 27 });
}
function drawClaim() {
  BTN = []; drawRun(); BTN = []; dim(0.85);
  const [name, perk] = { silver: ['Silver trophy', 'Every harvest +10%, forever'], gold: ['Gold trophy', 'Every check-up +15% vitamins, forever'], diamond: ['Diamond trophy', 'Every combo +10%, forever'] }[R.tier], col = TIER_COL[R.tier], club = isClub();
  panel(44, club ? 110 : 200, W - 88, club ? 1060 : 840, 44, C.paper, col, 6); const cy = club ? 330 : 440;
  sunrays(W / 2, cy, 250, col, 0.22); picC('token-' + R.tier, W / 2, cy, 300 + wave(3, 6), 300 + wave(3, 6));
  fitText(L(name), W / 2, club ? 508 : 640, 56, W - 160, col, 'center', 'bold'); fitText(L('{n} snacks in one run', { n: R.apples }), W / 2, club ? 562 : 704, 30, W - 160, C.ink);
  fitText(L(perk), W / 2, club ? 602 : 752, 26, W - 160, C.soft, 'center', 'normal');
  if (club) { drawQR(`${S.name || 'Player'} | ${R.apples} apples | MediqClub`, W / 2 - 130, 640, 260); fitText(S.name || 'Player', W / 2, 930, 30, W - 160, C.ink); paragraph(L('Show this screen to a MediqClub member to claim your club token.'), W / 2, 972, 24, W - 200, 32, C.ink); }
  bigButton('claim-ok', L('Wonderful'), 150, club ? 1056 : 850, W - 300, 100, C.green, () => { scene = 'harvest'; planHarvest(); });
}

// ---- Check-up ------------------------------------------------------------------------------
function drawCheckup() {
  BTN = []; drawOrchard(); BTN = []; dim(0.82);
  panel(36, 120, W - 72, 1040, 44, C.paper, C.ink, 4);
  fitText(L("Carus's check-up"), W / 2, 178, 48, W - 160, C.pinkDark);
  if (ready(IMG.checkup)) { ctx.save(); roundRect(64, 220, W - 128, 345, 28); ctx.clip(); ctx.drawImage(IMG.checkup, 64, 220, W - 128, 345); ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; roundRect(64, 220, W - 128, 345, 28); ctx.stroke(); }
  const v = vitaminsNow(), m2 = (1 + (S.vitamins + v) * tune.vitamin_bonus) * charmMult();
  panel(64, 586, W - 128, 130, 30, '#fde9f2', C.pinkDark, 3, false); picC('vitamin', 134, 651, 96, 96, -0.3 + wave(3, 0.06));
  fitText(L('+{n} vitamins', { n: fmt(v) }), 196, 630, 42, 420, C.pinkDark, 'left'); fitText(L('Everything grows x{x} from now on', { x: fmtX(m2) }), 196, 676, 25, 420, C.ink, 'left', 'normal');
  paragraph(keepShare() > 0.001 ? L('The orchard starts fresh. You keep your vitamins, outfits, album and {n}% of Bigger Bites.', { n: pct(keepShare()) }) : L('The orchard starts fresh. You keep your vitamins, outfits and album.'), W / 2, 756, 24, W - 170, 32, C.soft);
  const nxt = S.loop + 1, news = newIn(nxt).slice(0, 5), tr = trialInfo(nxt);
  if (S.loop === maxLoops()) paragraph(L('This is the last loop. After it, the orchard goes on for as long as you like.'), W / 2, 880, 28, W - 170, 38, C.ink);
  else if (tr) { fitText(L(tr.name), W / 2, 870, 34, W - 170, C.pinkDark); paragraph(L(tr.desc), W / 2, 916, 25, W - 170, 34, C.ink); }
  else if (news.length) { fitText(nxt === CL(0) ? L('Next: the clinic opens') : nxt === GA(0) ? L('Next: the garden opens') : L('New next loop'), W / 2, 848, 28, W - 170, C.ink); const sp = Math.min(150, (W - 140) / news.length); news.forEach((x, i) => { const cx = W / 2 + (i - (news.length - 1) / 2) * sp; picC(x.icon, cx, 912, 78, 78); fitText(L(x.name), cx, 968, 20, sp - 10, C.ink); }); }
  else fitText(L('Next: loop {n}, with a bigger goal', { n: nxt }), W / 2, 890, 29, W - 170, C.ink);
  bigButton('not-yet', L('Not yet'), 66, 1024, 214, 104, C.cream, () => { sfx.tap(); scene = 'play'; PORTAL.gameplayStart(); }, { size: 30 });
  bigButton('do-checkup', L('Check-up!'), 294, 1024, 360, 104, C.pink, doCheckup, { size: 42 });
}
function doCheckup() {
  const fromLoop = S.loop, prevLoopSec = Math.round(S.loopTime || 0), prevLoopRuns = S.loopRuns || 0;
  const v = vitaminsNow(), cap = maxLoops(), finishedCampaign = S.loop === cap;
  S.vitamins += v;
  const excess = S.loop >= tune.late_from_loop ? Math.max(0, S.loopApples - loopGoal(S.loop)) : 0; // S1-C: overshoot carries from Loop 5+
  S.loop++;
  if (finishedCampaign) { S.endlessUnlocked = true; S.done = false; }
  T.justFinishedCampaign = finishedCampaign;
  const keep = Math.floor(S.up.bites * keepShare()); // #9 a head start: the next loop opens with these levels
  const carry = Math.floor(Math.min(excess, loopGoal(S.loop) * tune.overshoot_cap));
  let carryUnits = 0;
  while (carry >= Math.pow(1000, carryUnits + 1)) carryUnits++; // Prevents stacked audio blast on tap #1 of new loop!
  S.apples = 0; S.loopApples = carry; S.up = freshSave().up; S.helpers = freshSave().helpers; S.appetite = tune.appetite_taps; S.pool = 0; S.loopRuns = 0; S.loopSnacks = 0; S.loopClears = 0;
  S.up.bites = keep; S.loopTime = 0; S.teddyAt = 0; S.unitSeen = carryUnits; S.charged = 0; S.streakTier = null; S.crewPrime = false; S.stacheSurge = false; T.keptBites = keep; T.carryApples = carry;
  T.bursts = {}; T.disp = 0; T.frenzy = 0; T.readyPinged = true; T.teddy = null; T.golden = null;
  T.rate = 0; T.rateAcc = 0; T.rateT = 0; T.peakRate = 0; T.peakHold = 0; T.hype = 0; T.fatigue = 0; T.fatigueTaps = 0; T.recovery = 0; resetRibbons();
  // Prestige-Loop Starter Automation (Loop 3+): auto-fire a free starter Snacklet burst & preserve S.buyMode!
  if (S.loop >= 3) startBurst(HELPERS[0]);
  if (finishedCampaign) {
    sfx.award(); buzz(80); events.push({ type: 'complete', loop: S.loop, vitamins: S.vitamins });
    track('stage_unlocked', { milestone: 'finale' });
    NGIO.unlockMedal('finale');
  } else {
    sfx.checkup(); buzz(60); events.push({ type: 'checkup', loop: S.loop, vitamins: S.vitamins });
  }
  const checkSeeds = isEndlessLoop() ? 20 : 12;
  earnSeeds(checkSeeds, 'checkup', W / 2, 460);
  T.lastCheckSeeds = checkSeeds;
  PORTAL.happytime();
  track('checkup_complete', { from_loop: fromLoop, to_loop: S.loop, loop_sec: prevLoopSec, loop_runs: prevLoopRuns, vitamins_gained: v, finished: finishedCampaign, endless: isEndlessLoop() });
  if (S.loop === 2) NGIO.unlockMedal('loop2');
  if (S.loop === CL(0)) { track('stage_unlocked', { milestone: 'clinic' }); NGIO.unlockMedal('clinic'); }
  else if (S.loop === GA(0)) { track('stage_unlocked', { milestone: 'garden' }); NGIO.unlockMedal('garden'); }
  scene = 'unlock'; T.overT = 0; checkGoals(); T.banner = null; save();
}
function drawUnlock() {
  BTN = []; drawOrchard(); BTN = []; dim(0.85);
  const news = newIn(S.loop).slice(0, 5), end = !!T.justFinishedCampaign, tr = trialInfo();
  panel(50, 200, W - 100, 860, 44, C.paper, C.ink, 4); sunrays(W / 2, 430, 240, end ? C.gold : C.pink, 0.2);
  fitText(end ? L('You finished the story!') : tr ? L(tr.name) : S.loop === CL(0) ? L('The clinic is open!') : S.loop === GA(0) ? L('The garden is open!') : L('Loop {n}', { n: S.loop }), W / 2, 282, 58, W - 150, C.pinkDark);
  picC(end || tr ? 'united' : 'vitamin', W / 2, 430, 170, 170, wave(3, 0.14));
  fitText(L('Everything x{x}', { x: fmtX(mult()) }), W / 2, 566, 46, W - 150, '#7f9d5e', 'center', 'bold', C.ink);
  if (T.lastCheckSeeds) fitText(`+${T.lastCheckSeeds} [[seed]]`, W / 2, 616, 28, W - 150, C.greenDark);
  if (end) { picC('booth-busy', W / 2, 730, 180, 180); paragraph(L('Thank you for playing. The orchard goes on for as long as you like.'), W / 2, 852, 28, W - 190, 38, C.ink); }
  else if (tr) { picC('booth-busy', W / 2, 740, 170, 170); paragraph(L(tr.desc), W / 2, 862, 27, W - 170, 36, C.ink); }
  else if (news.length) { fitText(L('New in your orchard'), W / 2, 676, 29, W - 160, C.ink); const sp = Math.min(190, (W - 130) / news.length); news.forEach((x, i) => { const cx = W / 2 + (i - (news.length - 1) / 2) * sp; picC(x.icon, cx, 772 - Math.abs(wave(3, 7, i)), 118, 118); fitText(L(x.name), cx, 860, 24, sp - 12, C.ink); }); }
  else { picC('snacklet-spin', W / 2, 740, 190, 190); fitText(L('A bigger goal, and more vitamins at the end'), W / 2, 868, 27, W - 170, C.ink); }
  bigButton('unlock-ok', L("Let's grow!"), 140, 928, W - 280, 104, C.green, afterUnlock, { size: 40 });
}
// the first time in the garden, the Rogue Cells are introduced; after Loop 1 Check-up, offer deferred PWA Add-to-Home-Screen once!
function afterUnlock() {
  if (inGarden() && !S.weedSeen) { scene = 'weeds'; return; }
  if (S.loop === 2 && !S.a2hsShown && !isStandalonePWA() && !isNative() && !isPortalMode() && !CHECKED) {
    S.a2hsShown = true; save(); scene = 'a2hs'; return;
  }
  scene = 'play'; PORTAL.gameplayStart();
}
function drawWeeds() {
  BTN = []; drawOrchard(); BTN = []; dim(0.85);
  panel(40, 190, W - 80, 890, 44, C.paper, C.ink, 4);
  fitText(L('Rogue cells'), W / 2, 256, 54, W - 160, C.redDark);
  const rows = [['forming', L('A dashed ring means a cell is on its way.')], ['cell', L('Bumping into a grown cell ends the run.')], ['weed-gone', L('Eat a treat close by and the cell turns into flowers.')], ['united', L('Pop a pink and a blue ribbon together for a shield.')]];
  rows.forEach(([k, s2], i) => { const y = 320 + i * 148; panel(70, y, W - 140, 134, 28, '#f7f0e2', null, 0, false);
    if (k === 'forming') { ctx.save(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(mx(142), y + 67, 40, 0, 7); ctx.stroke(); ctx.restore(); } else if (k === 'cell') drawCellIcon(mx(142), y + 67, 104, 104, false); else picC(k, 142, y + 67, 108, 108);
    const lines = textWidth(s2, 27, 'normal') > 400 ? 2 : 1; paragraph(s2, 216, y + (lines > 1 ? 50 : 68), 27, 410, 36, C.ink, 'left'); });
  bigButton('weeds-ok', L('Got it'), 160, 940, W - 320, 104, C.green, weedsOk, { size: 40 });
}
function weedsOk() { S.weedSeen = true; save(); scene = 'play'; PORTAL.gameplayStart(); }
function collectAway() {
  const gift = T.awayGift, awayMin = Math.round((T.awaySec || 0) / 60);
  if (gift > 0) {
    T.awayGift = 0;
    gain(gift);
    for (let i = 0; i < 20; i++) T.fly.push({ sx: W / 2 + (fxr() - 0.5) * 200, sy: 600, x: 0, y: 0, t: -fxr() * 0.4, dur: 0.6 + fxr() * 0.3, k: fxr() });
    sfx.apple(); buzz(20);
    track('away_gift_collected', { away_min: awayMin, gift_amount: gift });
  }
  scene = 'play';
  PORTAL.gameplayStart();
  save(true);
}
const AWAY_STORIES = ['Sera napped in the shade while the Snacklets filled baskets.', 'Carus left fresh apples by the gate for you.', 'A warm breeze shook a few apples loose.', 'Your helpers kept the orchard busy while you rested.'];
function drawAway() {
  BTN = []; drawOrchard(); BTN = []; dim(0.8); const ad = PORTAL.hasRewardedAd();
  panel(60, 250, W - 120, ad ? 780 : 700, 44, C.paper, C.ink, 4);
  fitText(L('Welcome back'), W / 2, 322, 50, W - 180, C.pinkDark); paragraph(L(AWAY_STORIES[(S.dailyVisits + S.loop) % 4]), W / 2, 376, 26, W - 200, 35, C.ink);
  picC(inGarden() ? 'booth' : inClinic() ? 'teddy-basket' : 'basket', W / 2, 560, 230, 230, wave(2, 0.03));
  fitText('+' + fmt(T.awayGift), W / 2, 740, 84, W - 190, '#7f9d5e', 'center', 'bold', C.ink);
  if (ad) bigButton('away-ad2x', '2x (Ad)', 130, 812, W - 260, 84, C.gold, () => PORTAL.requestReward('away_2x', () => { T.awayGift *= 2; collectAway(); }));
  bigButton('away-ok', L('Collect'), 150, ad ? 914 : 818, W - 300, 100, C.green, collectAway, { size: 40 });
}
function drawRoadmap() {
  BTN = []; drawOrchard(); BTN = []; dim(0.84);
  panel(40, 130, W - 80, 1020, 44, C.paper, C.ink, 4);
  fitText(L('Your journey'), W / 2, 194, 50, W - 160, C.pinkDark);
  const st = [["Sera's Orchard", 1, CL(0) - 1, 'orchard-bg', 'Shake the tree, meet the Snacklets, help Sera eat.'], ["Carus's Clinic", CL(0), GA(0) - 1, 'clinic-bg', 'Grumpy patients, a hidden teddy and a kind doctor.'], ['Awareness Garden', GA(0), maxLoops(), 'garden-bg-3', 'Pink and blue ribbons, and cells that need catching early.']];
  st.forEach(([name, a, b, bg, d], i) => {
    const y = 244 + i * 254, op = S.loop >= a, here = op && S.loop <= b, f = Math.max(0, Math.min(1, (S.loop - a + Math.min(1, S.loopApples / loopGoal())) / (b - a + 1)));
    panel(66, y, W - 132, 238, 32, here ? '#fde9f2' : op ? '#eaf2dd' : '#efe9dc', here ? C.pinkDark : op ? C.greenDark : C.grey, here ? 5 : 3, false);
    const x0 = mx(84) - (MIR ? 170 : 0); ctx.save(); roundRect(x0, y + 18, 170, 202, 24); ctx.clip(); if (!op) ctx.globalAlpha = 0.35; if (ready(IMG[bg])) ctx.drawImage(IMG[bg], 0, 0, 720, 856, x0, y + 18, 170, 202); ctx.restore(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; roundRect(x0, y + 18, 170, 202, 24); ctx.stroke();
    if (!op) iconAt('lock', 169, y + 119, 72);
    fitText(L(name), 276, y + 48, 33, 350, op ? C.ink : C.soft, 'left'); paragraph(L(d), 276, y + 92, 22, 350, 30, C.soft, 'left');
    panel(276, y + 186, 350, 32, 16, C.cream, C.ink, 2.5, false); bar(278, y + 188, 346, 28, 14, f, here ? C.pink : C.green); fitText(op && !here ? L('Complete') : L('Loops {a} to {b}', { a, b }), 451, y + 203, 20, 330, C.ink);
  });
  bigButton('roadmap-ok', L('Back'), 190, 1024, W - 380, 96, C.green, () => { sfx.tap(); scene = 'play'; }, { size: 36 });
}
function drawA2HS() {
  BTN = []; drawOrchard(); BTN = []; dim(0.85);
  panel(60, 270, W - 120, 740, 44, C.paper, C.ink, 4); picC('golden-apple', W / 2, 380, 170, 170, wave(3, 0.08));
  fitText(L('Keep Sera close'), W / 2, 506, 46, W - 180, C.pinkDark); paragraph(L('Add the game to your home screen. It opens faster and works offline, and your next run is golden.'), W / 2, 560, 27, W - 200, 37, C.ink);
  if (isIOS()) fitText(L('Tap Share, then "Add to Home Screen"'), W / 2, 716, 25, W - 180, C.goldDark);
  bigButton('a2hs-yes', L('Add it'), 120, 768, W - 240, 100, C.green, () => {
    S.freeGolden = true; save(true); track('a2hs_accepted', { ios: isIOS(), native_prompt: !!deferredInstallPrompt });
    if (deferredInstallPrompt && typeof deferredInstallPrompt.prompt === 'function') { try { deferredInstallPrompt.prompt(); deferredInstallPrompt = null; } catch (e) {} }
    T.banner = { s: L('Your next run is golden!'), life: 2.2, c: C.goldDark }; sfx.award(); scene = 'play'; PORTAL.gameplayStart(); });
  bigButton('a2hs-no', L('Maybe later'), 170, 888, W - 340, 84, C.cream, () => { track('a2hs_dismissed'); sfx.tap(); scene = 'play'; PORTAL.gameplayStart(); }, { size: 28 });
}
// ---- Cross-Device Save Export / Import Modal (iframe-safe inline DOM dialog, zero window.prompt dependency!) ----
let saveDomMode = 'import';
function openSaveDom(mode) {
  saveDomMode = mode;
  try {
    const ov = document.getElementById('save-dom');
    const ti = document.getElementById('save-dom-title');
    const ds = document.getElementById('save-dom-desc');
    const ta = document.getElementById('save-dom-input');
    const ok = document.getElementById('save-dom-ok');
    if (ov && ta && ok) {
      if (mode === 'export') {
        const code = exportSaveString();
        if (ti) ti.textContent = L('Your save code');
        if (ds) ds.textContent = L('Copied. Keep it somewhere safe.');
        ta.value = code; ta.readOnly = true;
        ok.textContent = L('Copy again');
      } else {
        if (ti) ti.textContent = L('Restore a save');
        if (ds) ds.textContent = L('Paste your save code here. It replaces the game on this phone.');
        ta.value = ''; ta.readOnly = false;
        ok.textContent = L('Restore');
      }
      ov.classList.add('open');
      setTimeout(() => { try { ta.focus(); if (mode === 'export') ta.select(); } catch (e) {} }, 30);
      return true;
    }
  } catch (e) {}
  return false;
}
function closeSaveDom() {
  try { const ov = document.getElementById('save-dom'); if (ov) ov.classList.remove('open'); } catch (e) {}
}
try {
  const okBtn = document.getElementById('save-dom-ok');
  const clBtn = document.getElementById('save-dom-close');
  const taEl = document.getElementById('save-dom-input');
  if (okBtn && taEl) okBtn.addEventListener('click', () => {
    if (saveDomMode === 'export') {
      copyText(taEl.value); T.saveMsg = L('Save code copied'); sfx.buy();
    } else {
      const res = importSaveString(taEl.value);
      T.saveMsg = res.msg;
      if (res.ok) { sfx.award(); closeSaveDom(); } else sfx.no();
    }
  });
  if (clBtn) clBtn.addEventListener('click', () => { closeSaveDom(); sfx.tap(); });
} catch (e) {}
function drawSaveModal() {
  BTN = []; drawSettings(); BTN = []; dim(0.84);
  panel(54, 300, W - 108, 660, 44, C.paper, C.ink, 4); iconAt('save', W / 2, 376, 74);
  fitText(L('Save backup'), W / 2, 458, 46, W - 180, C.pinkDark); paragraph(L('Copy a code to keep your orchard safe or move it to another phone.'), W / 2, 508, 26, W - 190, 36, C.ink);
  bigButton('save-export', L('Copy save code'), 120, 588, W - 240, 98, C.green, () => { const code = exportSaveString(); if (code) { copyText(code); T.saveMsg = L('Save code copied'); sfx.buy(); openSaveDom('export'); } });
  bigButton('save-import', L('Restore a save'), 120, 700, W - 240, 98, C.gold, () => openSaveDom('import'));
  if (T.saveMsg) fitText(T.saveMsg, W / 2, 822, 24, W - 180, C.greenDark);
  bigButton('save-close', L('Back'), 200, 850, W - 400, 84, C.cream, () => { closeSaveDom(); sfx.tap(); scene = 'settings'; }, { size: 30 });
}
// ---- MediqClub code & optional member name keyboard (includes digits 0-9) ----
let K = null; // {mode: 'name' | 'code', text, msg, shake, keys, flash}
const KB_ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
function openKeyboard(mode) { K = { mode, text: mode === 'name' && S.name !== 'Player' ? S.name : '', msg: '', shake: 0, keys: [], flash: null, flashT: 0 }; scene = 'name'; hit.clear(); down.clear(); sfx.tap(); }
function kbType(k, onScreen) {
  if (k === 'Enter') return kbDone();
  if (k === 'Escape') return kbCancel();
  if (k === 'Backspace') { K.text = K.text.slice(0, -1); K.msg = ''; return; }
  if (k.length !== 1 || K.text.length >= (K.mode === 'name' ? 16 : 14)) return;
  if (k === ' ' && (!K.text || K.text.endsWith(' '))) return;
  if (onScreen) k = K.mode === 'code' || !K.text || K.text.endsWith(' ') ? k.toUpperCase() : k.toLowerCase();
  K.text += k; K.msg = '';
}
function kbDone() {
  if (K.mode === 'name') { S.name = K.text.trim() || 'Player'; patchSave({ name: S.name }); events.push({ type: 'name', name: S.name }); scene = TEL.sessionStarted ? 'settings' : 'title'; return; }
  if (K.text.trim().toUpperCase() === CLUB_CODE) {
    S.club = true; patchSave({ club: true }); sfx.award(); T.clubMsg = 4; events.push({ type: 'club' });
    track('club_unlocked', { via: 'code' });
    if (!S.name || S.name === 'Player') openKeyboard('name');
    else scene = TEL.sessionStarted ? 'settings' : 'title';
  } else { K.msg = L('That code is not right'); K.shake = 0.4; sfx.no(); buzz(30); }
}
function kbCancel() { scene = TEL.sessionStarted ? 'settings' : 'title'; }
function drawName() {
  BTN = []; drawBackdrop(0.2); dim(0.45); const code = K.mode === 'code';
  panel(40, 100, W - 80, 370, 44, C.paper, C.ink, 4);
  fitText(code ? L('MediqClub code') : L("What's your name?"), W / 2, 166, 46, W - 160, C.pinkDark); fitText(code ? L('Members can show a token card after a great run') : L('It appears on your club token card'), W / 2, 220, 25, W - 160, C.soft, 'center', 'normal');
  const sx = K.shake > 0 ? Math.sin(K.shake * 60) * 10 : 0;
  noMirror(() => { panel(80 + sx, 262, W - 160, 96, 28, '#ffffff', C.ink, 3, false); fitText(K.text + (Math.floor(T.t * 2) % 2 ? '|' : ' '), W / 2 + sx, 311, 44, W - 200, K.text ? C.ink : C.grey);
    if (K.msg) fitText(K.msg, W / 2, 412, 26, W - 160, C.redDark);
    K.keys = []; const kw = 60, kh = 82, gap = 7, top = 500;
    KB_ROWS.forEach((row, r) => { let x = (W - (row.length * kw + (row.length - 1) * gap)) / 2; for (const ch of row) { K.keys.push({ k: ch, label: ch, x, y: top + r * (kh + gap), w: kw, h: kh }); x += kw + gap; } });
    const by = top + 4 * (kh + gap); K.keys.push({ k: 'Backspace', label: L('Delete'), x: 40, y: by, w: 170, h: kh }, { k: ' ', label: '—', x: 220, y: by, w: 270, h: kh }, { k: 'Enter', label: 'OK', x: 500, y: by, w: 180, h: kh });
    for (const q of K.keys) { const on = K.flash === q.k && K.flashT > 0, ok = q.k === 'Enter'; panel(q.x, q.y + (on ? 3 : 0), q.w, q.h, 16, on ? C.pink : ok ? C.green : C.cream, C.ink, 3, !on); fitText(q.label, q.x + q.w / 2, q.y + q.h / 2 + (on ? 3 : 0), 32, q.w - 14, ok ? C.paper : C.ink, 'center', 'bold', ok ? C.ink : null); }
    bigButton('kb-cancel', L('Back'), W / 2 - 130, by + kh + 30, 260, 84, C.cream, kbCancel, { size: 30 }); });
}
// A small QR encoder: byte mode, error correction L, versions 1 to 5 (up to 106 bytes), mask 0.
function qrMatrix(textIn) {
  const bytes = Array.from(new TextEncoder().encode(textIn)).slice(0, 106);
  const DATA = [19, 34, 55, 80, 108], ECC = [7, 10, 15, 20, 26];
  let v = 1; while (4 + 8 + bytes.length * 8 > DATA[v - 1] * 8) v++;
  const nd = DATA[v - 1], ne = ECC[v - 1], size = 17 + 4 * v;
  const bits = []; const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8));
  put(0, Math.min(4, nd * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let pad = 0xEC; data.length < nd; pad ^= 0xEC ^ 0x11) data.push(pad);
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const div = new Array(ne - 1).fill(0); div.push(1); let root = 1;
  for (let i = 0; i < ne; i++) { for (let j = 0; j < div.length; j++) { div[j] = mul(div[j], root); if (j + 1 < div.length) div[j] ^= div[j + 1]; } root = mul(root, 2); }
  const rem = div.map(() => 0);
  for (const b of data) { const f = b ^ rem.shift(); rem.push(0); div.forEach((c, i) => { rem[i] ^= mul(c, f); }); }
  const all = data.concat(rem);
  const m = [], fn = []; for (let y = 0; y < size; y++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
  const set = (x, y, d) => { m[y][x] = d; fn[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [fx, fy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const x = fx + dx, y = fy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
    if (x >= 0 && y >= 0 && x < size && y < size) set(x, y, d !== 2 && d !== 4);
  }
  if (v > 1) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(size - 7 + dx, size - 7 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  let r = 1 << 3; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
  const fb = ((1 << 3) << 10 | r) ^ 0x5412, bit = i => ((fb >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) set(8, i, bit(i));
  set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
  set(8, size - 8, true);
  let k = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
      if (fn[y][x]) continue;
      const d = k < all.length * 8 ? ((all[k >>> 3] >>> (7 - (k & 7))) & 1) === 1 : false; k++;
      m[y][x] = d !== ((x + y) % 2 === 0);
    }
  }
  return m;
}
const qrCache = {};
function drawQR(textIn, x, y, s) {
  const m = qrCache[textIn] || (qrCache[textIn] = qrMatrix(textIn)), n = m.length, q = s / (n + 8);
  ctx.fillStyle = '#ffffff'; roundRect(x, y, s, s, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = '#000000';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) ctx.fillRect(x + (c + 4) * q, y + (r + 4) * q, q + 0.3, q + 0.3);
}
