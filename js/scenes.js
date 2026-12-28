'use strict';
// ---- Scenes -----------------------------------------------------------------------------
let scene;
function startGame() { // drops straight into the orchard with zero onboarding friction!
  if (!S.name) S.name = 'Player';
  enterOrchard();
}
function enterOrchard() {
  hit.clear();
  ensureMissions();
  // Zero-shame Daily Golden Run gift (Finch-style: rewards returning on a new day, never punishes missed days!)
  const day = todayKey();
  if (S.lastGiftDay && S.lastGiftDay !== day && (S.totalApples > 0 || S.runs > 0)) {
    S.lastGiftDay = day; S.dailyVisits = (S.dailyVisits || 0) + 1; S.freeGolden = true;
    T.banner = { s: L('Welcome back! Your next run is golden'), life: 2.6, c: C.goldDark };
    track('daily_gift_granted', { daily_visits: S.dailyVisits });
  } else if (!S.lastGiftDay) {
    S.lastGiftDay = day; S.dailyVisits = 1;
  }
  const away = Math.min(tune.away_cap, (Date.now() - S.lastSeen) / 1000);
  T.awaySec = away;
  const awayPerSec = Math.max(tune.away_rate * baseTap(), (S.savedPeakRate || 0) * tune.away_aps_share);
  T.awayGift = !CHECKED && S.totalApples > 0 && away >= tune.away_min ? Math.floor(away * awayPerSec) : 0;
  scene = T.awayGift > 0 ? 'away' : 'play';
  if (scene === 'play') PORTAL.gameplayStart();
  if (!TEL.sessionStarted) {
    TEL.sessionStarted = true; TEL.sessionStartAt = Date.now(); TEL.sessionEndSent = false;
    track('session_start', { is_returning: loadedExistingSave, away_gift_shown: T.awayGift > 0 });
  }
  if (S.runs >= 3 && !S.visitor && (away > 900 || !S.visitAt && !albumCount())) S.visitAt = 6; // someone came by while you were gone
  checkGoals();
  sfx.ready();
}
function orchardUpdate(dt) {
  const inPlay = scene === 'play';
  T.t += dt; T.shake = Math.max(0, T.shake - dt); T.squash = Math.max(0, T.squash - dt);
  T.basketWobble = Math.max(0, T.basketWobble - dt);
  T.shareToast = Math.max(0, (T.shareToast || 0) - dt);
  for (const k in T.flash) T.flash[k] = Math.max(0, T.flash[k] - dt);
  if (T.disp > S.apples) T.disp = S.apples;
  T.disp += (S.apples - T.disp) * Math.min(1, dt * 10); if (Math.abs(S.apples - T.disp) < 0.5) T.disp = S.apples;
  // Orchard buffs & timers only tick down while actively in the orchard (never wasted mid-run or on cards!)
  if (inPlay) {
    T.frenzy = Math.max(0, T.frenzy - dt);
    T.hype = Math.max(0, T.hype - dt);
    T.fatigue = Math.max(0, T.fatigue - dt);
    if (T.fatigue <= 0) T.fatigueTaps = 0;
    T.recovery = Math.max(0, T.recovery - dt);
  }
  const helperSpeed = (T.blue > 0 ? tune.blue_helper_mult : 1) * (T.hype > 0 ? tune.tap_hype_speed : 1) * (T.fatigue > 0 ? tune.fatigue_mult : 1) * (T.recovery > 0 ? tune.recovery_mult : 1) * streakHelperMult();
  // S1-A: Helper burst timers freeze cleanly while offscreen (during runs/cards), so charged helpers await you on return!
  if (inPlay) {
    for (const h of HELPERS) {
      const b = T.bursts[h.id]; if (!b) continue;
      b.left -= dt; b.t += dt;
      const rawRate = h.rate(b) * b.layers * helperSpeed * dt;
      b.acc += rawRate * helperPower(h);
      const appMult = h.id === 'snacklet' ? tune.snacklet_appetite_mult * (tokenRank() >= 3 ? 1.2 : 1) : 1;
      b.baseAcc = (b.baseAcc || 0) + rawRate * appMult;
      if (h.id === 'walk') { b.call = (b.call || 0) + dt; if (b.call >= tune.walk_call_every) { b.call = 0; walkCall(); } }
      const nTaps = Math.floor(b.acc);
      const appAdd = Math.floor(b.baseAcc || 0);
      if (appAdd >= 1) b.baseAcc -= appAdd;
      if (nTaps >= 1) { b.acc -= nTaps; autoTapBatch(nTaps, appAdd, h.id === 'carus' ? tune.carus_pool_mult : 1); }
      else if (appAdd >= 1 && S.appetite < appetiteCap()) {
        S.appetite = Math.min(appetiteCap(), S.appetite + appAdd);
        if (S.appetite >= appetiteNeed() && !T.readyPinged) { T.readyPinged = true; sfx.ready(); buzz(30); }
      }
      if (b.left <= 0) { delete T.bursts[h.id]; if (h.id === 'crew') crewDone(b); }
    }
  }
  S.loopTime += dt; T.wave = Math.max(0, T.wave - dt); T.quake = Math.max(0, T.quake - dt);
  if (T.banner) { T.banner.life -= dt; if (T.banner.life <= 0) T.banner = null; }
  // Instant + EMA APS tracking & 15s orchard-only Peak-Hold Bank (only updates in orchard so T.rate never drops to 0/s during runs!)
  if (inPlay) {
    T.rateT += dt;
    if (T.rateT >= 0.25) {
      const inst = T.rateAcc / T.rateT;
      T.rate = T.rate === 0 ? inst : T.rate * 0.5 + inst * 0.5;
      const best = Math.max(inst, T.rate);
      if (best >= T.peakRate) { T.peakRate = best; T.peakHold = tune.peak_hold_secs; }
      T.rateAcc = 0; T.rateT = 0;
    }
    if (T.peakRate > 0) {
      if (T.peakHold > 0) T.peakHold -= dt;
      else T.peakRate = Math.max(T.rate, T.peakRate * Math.exp(-tune.peak_decay_rate * dt));
    }
  }
  if (T.stetho) { const st = T.stetho; st.vy += 1400 * dt; st.y += st.vy * dt; if (st.y > 640) { st.y = 640; st.vy *= -0.4; } st.life -= dt; if (st.life <= 0) T.stetho = null; }
  // Find the Teddy: hides once a loop (timer pauses offscreen; Garden spots stay clear of ribbon bushes)
  if (teddyOn() && S.teddyFound !== S.loop) {
    if (!S.teddyAt) S.teddyAt = tune.teddy_after_min + rng() * (tune.teddy_after_max - tune.teddy_after_min);
    if (T.teddy && inPlay) { T.teddy.age += dt; T.teddy.life -= dt; if (T.teddy.life <= 0) { T.teddy = null; S.teddyAt = S.loopTime + tune.teddy_retry; } }
    else if (!T.teddy && inPlay && S.loopTime >= S.teddyAt) {
      const spots = inGarden() ? TEDDY_SPOTS_GARDEN : TEDDY_SPOTS;
      T.teddy = { spot: spots[Math.floor(fxr() * spots.length)], life: tune.teddy_stay, age: 0 };
    }
  }
  // Golden apple / Blue Heart (Clinic) / Intertwined Heart (Garden) - paused offscreen!
  if (T.golden && inPlay) { if (T.golden.fly > 0) T.golden.fly -= dt; else T.golden.life -= dt; if (T.golden.life <= 0) T.golden = null; }
  else if (!T.golden && inPlay) { T.goldenIn -= dt; if (T.goldenIn <= 0) {
    T.golden = { x: 110 + rng() * (W - 220), y: 250 + rng() * 330, life: tune.golden_stay * streakStayMult() };
    T.goldenIn = (tune.golden_every_min + rng() * (tune.golden_every_max - tune.golden_every_min)) * heartWait(); sfx.golden();
    if (inClinic()) { T.golden.heart = true; T.golden.fly = tune.teddy_throw; T.wave = tune.teddy_throw + 0.8; }
    else if (inGarden()) { T.golden.heart = true; T.golden.gardenHeart = true; }
  } }
  ribbonUpdate(dt); visitorUpdate(dt);
  // fliers and pops
  for (const f of T.fly) {
    f.t += dt; if (f.t < 0) continue;
    const p = Math.min(1, f.t / f.dur), e = 1 - Math.pow(1 - p, 2);
    const ctrlX = Math.min(f.sx, 140) - 20 + (f.k - 0.5) * 40, ctrlY = Math.min(f.sy, 260) - f.k * 60;
    f.x = (1 - e) * (1 - e) * f.sx + 2 * (1 - e) * e * ctrlX + e * e * BASKET[0];
    f.y = (1 - e) * (1 - e) * f.sy + 2 * (1 - e) * e * ctrlY + e * e * BASKET[1];
    if (p >= 1) { f.done = true; T.basketWobble = 0.3; }
  }
  T.fly = T.fly.filter(f => !f.done).slice(-60);
  for (const p of T.pops) { p.life -= dt; p.y -= 50 * dt; }
  T.pops = T.pops.filter(p => p.life > 0).slice(-18);
  T.parts = updateShards(T.parts, dt).slice(-80);
  if (T.toast) { T.toast.life -= dt; if (T.toast.life <= 0) T.toast = null; }
}
// ---- The garden's ribbon pops: pink in the left bushes, blue in the right (clear of the center booth)
const POP_SPOTS = { pink: [[78, 395], [150, 480], [74, 535], [148, 365]], blue: [[644, 560], [595, 425], [648, 485], [568, 515]] };
const bs_booth = () => !!T.bursts.booth;
function resetRibbons() { T.rib = []; T.pink = 0; T.blue = 0; T.united = 0; T.unitedShow = 0; T.popIn = tune.pop_first; T.lastPink = T.lastBlue = -99; }
function ribbonUpdate(dt) {
  if (scene !== 'play') return; // freeze ribbon buffs, spawns, and Booth auto-catch offscreen!
  T.pink = Math.max(0, T.pink - dt); T.blue = Math.max(0, T.blue - dt); T.united = Math.max(0, T.united - dt); T.unitedShow = Math.max(0, T.unitedShow - dt);
  for (const p of T.rib) { p.age += dt; p.life -= dt; if (p.life <= 0 && !p.done && bs_booth()) popRibbon(p, true); } // the booth catches what you miss
  T.rib = T.rib.filter(p => p.life > 0 && !p.done);
  if (!inGarden()) return;
  T.popIn -= dt; if (T.popIn > 0) return;
  T.popIn = tune.pop_every_min + rng() * (tune.pop_every_max - tune.pop_every_min);
  const sides = rng() < tune.pop_pair_chance ? ['pink', 'blue'] : [rng() < 0.5 ? 'pink' : 'blue'];
  for (const sd of sides) if (!T.rib.some(p => p.side === sd)) { const sp = POP_SPOTS[sd]; T.rib.push({ side: sd, spot: sp[Math.floor(fxr() * sp.length)], life: tune.pop_stay * streakStayMult(), age: 0 }); }
  // S8: Line up the luck! When a pink+blue pair spawns and a Heart is due soon, nudge it within 1.8s for a reactable mega-combo!
  if (sides.length === 2 && !T.golden && T.goldenIn <= 12) T.goldenIn = Math.min(T.goldenIn, 1.8);
  sfx.golden();
}
function popRibbon(p, auto = false) {
  p.done = true; const pink = p.side === 'pink', [x, y] = p.spot;
  const share = auto ? tune.booth_auto_share : 1; // manual pops = 100%, booth auto-catch = 75%
  if (T.fatigue > 0) cleanseFatigue(x, y); // popping any ribbon immediately cleanses Cell Fatigue!
  if (pink) {
    T.pink = Math.max(T.pink, tune.pink_time * share);
    S.appetite = Math.min(appetiteCap(), S.appetite + Math.ceil(appetiteNeed() * tune.pink_appetite * share));
    if (S.appetite >= appetiteNeed() && !T.readyPinged) { T.readyPinged = true; sfx.ready(); }
    if (!auto) T.lastPink = T.t; // S4: only manual pops count toward United Stand!
  } else {
    T.blue = Math.max(T.blue, tune.blue_time * share);
    if (!auto) T.lastBlue = T.t; // S4: only manual pops count toward United Stand!
    if (S.up.stache > 0) S.stacheSurge = true; // Stache Power: Blue Ribbon grants 2x cell clear radius on next run!
  }
  T.pops.push({ x: Math.min(W - 150, Math.max(150, x)), y: y - 60, s: pink ? L('Taps x{x}', { x: fmtX(tune.pink_tap_mult) }) : L('Helpers x{x}', { x: fmtX(tune.blue_helper_mult) }), life: 1.5, c: pink ? C.pinkDark : '#3f78b8', size: 30 });
  for (let i = 0; i < 10; i++) leaf(x, y);
  sfx.golden(); if (!auto) { buzz(25); missionProgress('frenzy', 1); }
  events.push({ type: 'ribbon', side: p.side, auto });
  if (!auto && Math.abs(T.lastPink - T.lastBlue) <= tune.united_window) unitedStand();
}
function unitedStand() { // pink and blue together: stacks multiplicatively with Frenzy, APS-scaled shower, and stackable next-run charge
  T.lastPink = T.lastBlue = -99;
  const k = unitedPower();
  const v = Math.max(tune.united_taps * tapValue(), tune.united_shower_secs * liveAps()) * k;
  T.united = Math.max(T.united, tune.united_time * k); T.unitedShow = 1.6;
  earnSeeds(5, 'united_stand', W / 2, 410);
  gain(v); S.pool += v;
  const cap = unitedStackCap();
  S.charged = Math.min(cap, (S.charged || 0) + 1);
  const chargeX = Math.pow(unitedRunMult(), S.charged);
  celebrate(L('Together! Your next run x{x}', { x: fmtX(chargeX) }), C.pinkDark);
  for (let i = 0; i < 24; i++) T.fly.push({ sx: W / 2 + (fxr() - 0.5) * 300, sy: 420 + (fxr() - 0.5) * 200, x: 0, y: 0, t: -fxr() * 0.5, dur: 0.6 + fxr() * 0.3, k: fxr() });
  events.push({ type: 'united', charged: S.charged });
}
function walkCall() { // S6: Awareness Walk targets the STRONGEST eligible helper (overstacks up to 5/6 + grants helper level credit!)
  const maxOver = tune.overstack_max + (streakRank() >= 3 ? 1 : 0);
  const list = HELPERS.filter(h => !h.team && h.id !== 'walk' && h.loop <= S.loop && (!(T.bursts[h.id]) || T.bursts[h.id].layers < maxOver));
  if (!list.length) return;
  list.sort((a, b) => (burstTaps(b) * helperPower(b)) - (burstTaps(a) * helperPower(a)));
  const h = list[0];
  helperBought(h, true);
  T.pops.push({ x: W / 2, y: 540, s: `+ ${L(h.name)}`, life: 1.4, c: '#3f78b8', size: 28 });
}
let saveTimer = 0;
function tabPageUpdate(dt, back) { if (TEL.sessionStarted) orchardUpdate(dt); else T.t += dt; if (pressed('Escape')) scene = back || (TEL.sessionStarted ? 'play' : 'title'); }
const scenes = {
  title: {
    update(dt) { T.t += dt; T.clubMsg = Math.max(0, T.clubMsg - dt); if (pressed('Space') || pressed('Enter')) startGame(); },
    draw: drawTitle,
  },
  confirmReset: {
    update(dt) { T.t += dt; if (pressed('Escape')) scene = 'settings'; },
    draw: drawConfirmReset,
  },
  name: {
    down(x, y) { // keys answer on finger-down, like the tree
      y -= Math.round((H - BASE_H) / 2);
      const key = K.keys.find(k => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h); if (!key) return false;
      K.flash = key.k; K.flashT = 0.12; sfx.tap(); buzz(8); kbType(key.k, true); return true;
    },
    update(dt) { T.t += dt; K.shake = Math.max(0, K.shake - dt); K.flashT = Math.max(0, K.flashT - dt); },
    draw: drawName,
  },
  play: {
    down(sx, sy) {
      const x = sx, y = sy - worldY(); // the scene is drawn worldY lower on tall phones
      if (sy > runBtnY() - 4 || sy < SAFE.t + 180) return false;
      if (T.golden) { const [gx, gy] = heartPos(T.golden); if (Math.hypot(x - gx, y - gy) < 75) {
        const heart = T.golden.heart; T.frenzy = frenzyTime(); T.golden = null; sfx.golden(); buzz(40);
        earnSeeds(2, heart ? 'blue_heart' : 'golden_apple', x, y - 64);
        missionProgress('frenzy', 1);
        T.pops.push({ x, y: y - 30, s: L('Everything x{x}!', { x: tune.frenzy_mult }), life: 1.6, c: heart ? '#3f78b8' : C.goldDark, size: 44 });
        events.push({ type: 'golden' }); return true;
      } }
      for (const p of T.rib) if (Math.hypot(x - p.spot[0], y - p.spot[1]) < 70) { popRibbon(p); return true; }
      if (T.teddy && Math.hypot(x - T.teddy.spot[0], y - T.teddy.spot[1]) < 75) { findTeddy(); return true; }
      if (visitorHit(x, y)) { greetVisitor(); return true; }
      // Let overlapping HUD pills (Missions, Daily, Dismiss Storage) take priority over the tree hitbox!
      if (btnAt(sx, sy)) return false;
      if (x >= TREE.x && x <= TREE.x + TREE.w && y >= TREE.y + 20 && y <= TREE.y + TREE.h) { tapTree(x, y); return true; }
      return false;
    },
    update(dt) {
      if (inGarden() && !S.weedSeen) { scene = 'weeds'; return; } // saves already in the garden meet the weeds comic too
      orchardUpdate(dt);
      if (pressed('Space')) { const [x, y] = canopyPoint(); tapTree(x, y); }
      if (pressed('KeyR') || pressed('Enter')) { if (S.appetite >= appetiteNeed()) startRun(); }
      if (pressed('KeyC') && checkupReady()) { PORTAL.gameplayStop(); scene = 'checkup'; }
      if (pressed('Tab') || pressed('KeyH')) { const ts = shopTabs().map(t => t[0]); T.tab = ts[(ts.indexOf(T.tab) + 1) % ts.length]; }
      for (let i = 1; i <= 7; i++) if (pressed('Digit' + i)) {
        const list = tabRows(T.tab).filter(x => x.loop <= S.loop);
        const it = list[i - 1]; if (it) T.tab === 'help' ? buyHelper(it) : buyUpgrade(it);
      }
      if (pressed('KeyT')) { const tm = HELPERS.find(h => h.team); if (tm && tm.loop <= S.loop) buyHelper(tm); }
      if (checkupReady() && !T.checkupPinged) { T.checkupPinged = true; sfx.ready(); updateTabTitle(); }
      if (!checkupReady()) T.checkupPinged = false;
      if (document.visibilityState === 'hidden') updateTabTitle();
      saveTimer += dt; if (saveTimer > 5) { saveTimer = 0; save(); }
    },
    draw: drawOrchard,
  },
  run: {
    update(dt) {
      if (pressed('KeyP') || pressed('Escape')) { scene = 'pause'; PORTAL.gameplayStop(); return; }
      orchardUpdate(dt); // helper bursts finish while you run
      R.t += dt;
      for (const k in KEYMAP) if (pressed(k)) queueTurn(KEYMAP[k]);
      R.parts = updateShards(R.parts, dt);
      if (R.trails) {
        R.trails = updateTrailMotes(R.trails, dt);
        if (!R.waitingInput && !R.dead && R.body.length >= 2 && S.equip && S.equip.trail && S.equip.trail !== 'none') {
          R.trailT = (R.trailT || 0) + dt;
          if (R.trailT >= 0.065) {
            R.trailT = 0;
            const tail = R.body[R.body.length - 1];
            spawnTrailMote(R.trails, rcx(tail[0]), rcy(tail[1]), S.equip.trail);
          }
        }
      }
      for (const p of R.pops) { p.life -= dt; p.y -= 40 * dt; } R.pops = R.pops.filter(p => p.life > 0);
      for (const r of R.rings) r.life -= dt; R.rings = R.rings.filter(r => r.life > 0);
      if (R.banner) { R.banner.life -= dt; if (R.banner.life <= 0) R.banner = null; }
      if (R.reveal) { R.reveal.life -= dt; if (R.reveal.life <= 0) R.reveal = null; }
      for (const g of R.gone) g.life -= dt; R.gone = R.gone.filter(g => g.life > 0);
      for (const bl of R.blooms) bl.life -= dt; R.blooms = R.blooms.filter(bl => bl.life > 0);
      for (const sw of R.sweeps) sw.life -= dt; R.sweeps = R.sweeps.filter(sw => sw.life > 0);
      if (R.apple && R.apple.rush && R.apple.rush.left > 0) R.apple.rush.left = Math.max(0, R.apple.rush.left - dt);
      R.ctrlFxT = Math.max(0, (R.ctrlFxT || 0) - dt);
      R.shake = Math.max(0, R.shake - dt); R.chomp = Math.max(0, R.chomp - dt); R.happyT = Math.max(0, (R.happyT || 0) - dt);
      if (R.gulps && R.gulps.length) {
        for (const gl of R.gulps) { gl.pos += dt * 11; gl.life -= dt; }
        R.gulps = R.gulps.filter(gl => gl.life > 0);
      }
      // 40ms Hitstop on 3x3 Jackpot finishes & Ribbon Shield Cluster Shatters (particles keep animating!)
      if (R.hitstop > 0) { R.hitstop = Math.max(0, R.hitstop - dt); return; }
      if (R.revive > 0) {
        if (pressed('Space') || pressed('Enter')) { R.revive = 0; revive(); return; }
        R.revive -= dt; if (R.revive <= 0) revive(); return;
      }
      if (R.adReviveOffer) {
        if (pressed('Escape')) { R.adReviveOffer = false; endRun(); }
        return;
      }
      if (R.dead > 0) {
        R.dead += dt;
        if (R.dead >= tune.crash_delay) {
          if (R.lives > 0) { R.lives--; R.revive = tune.revive_time; sfx.water(); }
          else if (!R.isDaily && !R.adReviveUsed && PORTAL.hasRewardedAd()) { R.adReviveOffer = true; PORTAL.gameplayStop(); }
          else endRun();
        }
        return;
      }
      const target = angleOf(R.queue.length && (R.ready > 0 || R.waitingInput) ? R.queue[0] : R.dir);
      let da = target - R.headAngle; da = Math.atan2(Math.sin(da), Math.cos(da)); R.headAngle += da * Math.min(1, 22 * dt);
      if (R.waitingInput) {
        if (pressed('Space') || pressed('Enter')) queueTurn(R.dir);
        return;
      }
      if (R.ready > 0) { R.ready -= dt; return; }
      // Wall (110ms) & Self-Tail (55ms) Coyote Time: brief micro-mercy pause so a late perpendicular turn saves Sera!
      if (R.coyote > 0) {
        if (R.queue.length > 0) {
          R.coyote = 0; R.moveT = 0; moveSnake(); return;
        }
        R.coyote -= dt;
        if (R.coyote <= 0) { R.coyote = 0; moveSnake(); }
        return;
      }
      // S1-A: R.pool grows live every second of active Snake play (x2 faster if Blue Ribbon crossed into the run!)
      if (R.holdRate > 0) R.pool += R.holdRate * tune.run_hold_rate * (R.blueActive ? 2 : 1) * dt;
      // Stage 3 & Endless Garden-wave Rogue Cell timers: telegraphing, spreading (Loop 14+), Wilt Haze (Loop 15+), and Surge Waves (Loop 18+)
      if (R.isEndless && endlessStage(R.wave) >= 2) {
        for (const w of R.weeds) if (!w.mature) { w.tele -= dt; if (w.tele <= 0) w.mature = true; }
      }
      if (inGarden() && !R.isDaily && !R.isEndless) {
        for (const w of R.weeds) if (!w.mature) { w.tele -= dt; if (w.tele <= 0) w.mature = true; }
        const matures = R.weeds.filter(w => w.mature);
        if (S.loop >= GA(1) && matures.length) {
          const treatCol = R.apple.food === 'treat-pink' ? 'pink' : R.apple.food === 'treat-blue' ? 'blue' : null;
          const hasMismatch = S.loop >= GA(4) && treatCol && matures.some(w => w.color && w.color !== treatCol);
          const spreadEvery = (S.loop === 21 ? 4.5 : tune.weed_spread_every) * (hasMismatch ? 0.77 : 1);
          R.spreadT += dt;
          if (R.spreadT >= spreadEvery) { R.spreadT = 0; const w = matures[Math.floor(rng() * matures.length)]; if (sproutCell(w)) w.big = true; }
        }
        if (S.loop >= GA(2) && matures.length >= tune.cell_haze_at && !R.goldenImmunity) {
          R.hazeDrop = Math.min(10, (R.hazeDrop || 0) + tune.cell_haze_rate * dt);
        }
        if (R.surgeT > 0) {
          R.surgeT -= dt;
          if (R.surgeT <= 0) { R.surgeT = 0; R.surgeSurvived++; runPop(W / 2, R.by + 110, L('Made it!'), C.goldDark, 30); }
        }
      }
      if (R.twistSoon) { R.twistSoon.left -= dt; if (R.twistSoon.left <= 0) startTwist(); }
      if (R.twist) {
        R.twist.left -= dt;
        if (R.twist.left <= 0) clearTwist();
      }
      // Winged Fever QTE: snack sprouts wings and hops 1 safe tile away every 2.2s!
      if (hasMut('winged') && R.apple && !R.apple.eaten.some(Boolean)) {
        R.hopT = (R.hopT || 0) + dt;
        if (R.hopT >= 2.2) { R.hopT = 0; hopWingedApple(); }
      }
      R.moveT += dt;
      const interval = 1 / runSpeed();
      if (R.moveT >= interval) { R.moveT -= interval; moveSnake(); }
    },
    draw: drawRun,
  },
  pause: {
    update(dt) { T.t += dt; if (pressed('KeyP') || pressed('Escape') || pressed('Space')) { scene = 'run'; PORTAL.gameplayStart(); } },
    draw() {
      drawRun(); BTN = []; dim(0.75); const ad = PORTAL.hasRewardedAd() && !R.isDaily && !R.adReviveUsed;
      panel(70, 270, W - 140, 720, 44, C.paper, C.ink, 4);
      fitText(L('Paused'), W / 2, 336, 56, W - 240, C.pinkDark);
      bigButton('resume', L('Keep going'), 120, 392, W - 240, 104, C.green, () => { scene = 'run'; PORTAL.gameplayStart(); }, { size: 40 });
      text(L('Steering'), W / 2, 530, 26, C.soft);
      CTRL_PICK.forEach(([id, ic, name], i) => { const w = 176, x = 86 + i * (w + 10), on = S.ctrl === id; panel(x, 556, w, 120, 26, on ? C.green : C.cream, C.ink, on ? 4 : 2.5, false); iconAt(ic, x + w / 2, 598, 48, on ? C.paper : null); fitText(L(name), x + w / 2, 648, 23, w - 16, on ? C.paper : C.ink, 'center', 'bold', on ? C.ink : null); button('ctrl-' + id, x, 552, w, 128, () => { S.ctrl = id; swipes.clear(); sfx.tap(); save(); }); });
      const mute = (id, ic, on, x, fn) => bigButton(id, on ? L('On') : L('Off'), x, 700, 230, 88, on ? C.gold : C.cream, () => { fn(); sfx.tap(); keepSettings(); }, { icon: ic, size: 28 });
      mute('pause-music', 'note', S.music > 0 && !muted, 120, () => { if (muted) { toggleMute(); S.music = S.music || 0.7; } else S.music = S.music > 0 ? 0 : 0.7; });
      mute('pause-sfx', 'speaker', S.sfx > 0 && !muted, 370, () => { if (muted) { toggleMute(); setSfxVol(S.sfx || 0.9); } else setSfxVol(S.sfx > 0 ? 0 : 0.9); });
      if (ad) bigButton('pause-ad-revive', '+1 (Ad)', 120, 806, 230, 88, C.pink, () => PORTAL.requestReward('free_revive', () => { R.adReviveUsed = true; R.lives++; scene = 'run'; PORTAL.gameplayStart(); }));
      bigButton('end-run', R.isZen ? L('Finish') : L('Finish and keep the harvest'), ad ? 370 : 120, 820, ad ? 230 : W - 240, 92, C.cream, () => { R.cause = ''; R.manualEnd = true; endRun(); }, { size: 28 });
      fitText(L('Your harvest is safe either way'), W / 2, 946, 22, W - 200, C.soft, 'center', 'normal');
    },
  },
  harvest: {
    update(dt) {
      orchardUpdate(dt); R.t += dt; R.parts = updateShards(R.parts, dt); harvestStep(dt);
      if (pressed('Space') || pressed('Enter')) { if (T.harvestAnim < T.hp.dur) skipHarvest(); else toOrchard(); }
    },
    draw: drawHarvest,
  },
  claim: {
    update(dt) { orchardUpdate(dt); R.t += dt; if (pressed('Space') || pressed('Enter')) { scene = 'harvest'; planHarvest(); } },
    draw: drawClaim,
  },
  checkup: {
    update(dt) { orchardUpdate(dt); if (pressed('Enter') || pressed('Space')) doCheckup(); if (pressed('Escape')) { scene = 'play'; PORTAL.gameplayStart(); } },
    draw: drawCheckup,
  },
  unlock: {
    update(dt) { orchardUpdate(dt); if (pressed('Enter') || pressed('Space')) afterUnlock(); },
    draw: drawUnlock,
  },
  weeds: {
    update(dt) { orchardUpdate(dt); if (pressed('Enter') || pressed('Space')) weedsOk(); },
    draw: drawWeeds,
  },
  away: {
    update(dt) { orchardUpdate(dt); if (pressed('Enter') || pressed('Space')) collectAway(); },
    draw: drawAway,
  },
  roadmap: {
    update(dt) { orchardUpdate(dt); if (pressed('Escape') || pressed('Space') || pressed('Enter')) scene = 'play'; },
    draw: drawRoadmap,
  },
  events: { update(dt) { tabPageUpdate(dt); }, draw: drawEvents },
  album: { update(dt) { tabPageUpdate(dt, 'events'); }, draw: drawAlbum },
  settings: { update(dt) { tabPageUpdate(dt); }, draw: drawSettings },
  visitor: { update(dt) { orchardUpdate(dt); if (pressed('Escape') || pressed('Space') || pressed('Enter')) { scene = 'play'; PORTAL.gameplayStart(); } }, draw: drawVisitorCard },
  a2hs: {
    update(dt) { orchardUpdate(dt); if (pressed('Escape')) { scene = 'play'; PORTAL.gameplayStart(); } },
    draw: drawA2HS,
  },
  saveModal: {
    update(dt) { T.t += dt; if (pressed('Escape')) { closeSaveDom(); scene = 'settings'; } },
    draw: drawSaveModal,
  },
  wardrobe: {
    update(dt) {
      if (TEL.sessionStarted) orchardUpdate(dt); else T.t += dt;
      WSHOP.happyT = Math.max(0, WSHOP.happyT - dt);
      WSHOP.msgT = Math.max(0, WSHOP.msgT - dt);
      WSHOP.burst = updateShards(WSHOP.burst, dt);
      WSHOP.trail = updateTrailMotes(WSHOP.trail, dt);
      const pvTrail = (WSHOP.preview && WSHOP.preview.cat === 'trail') ? WSHOP.preview.id : (S.equip && S.equip.trail);
      if (pvTrail && pvTrail !== 'none' && Math.floor(T.t * 14) !== Math.floor((T.t - dt) * 14)) {
        spawnTrailMote(WSHOP.trail, -118, Math.sin(T.t * 3.4 - 3.25) * 14, pvTrail);
      }
      if (pressed('Escape')) { WSHOP.preview = null; scene = TEL.sessionStarted ? 'play' : 'title'; }
    },
    draw: drawWardrobe,
  },
};
