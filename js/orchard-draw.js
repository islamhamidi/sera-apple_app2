'use strict';
// ---- Orchard drawing ----------------------------------------------------------------------
// the clinic's left window (the teddy), where it hides, and where the crow leaves the stethoscope
const TEDDY_WIN = [80, 330], TEDDY_SPOTS = [[600, 440], [668, 520], [44, 470], [688, 335]], TEDDY_SPOTS_GARDEN = [[220, 265], [505, 265], [48, 295], [672, 295]], STETHO_AT = [430, 330]; // STETHO_AT follows the tree (layout)
function heartPos(g) { // the heart flies from the teddy's window to where it lands
  if (!(g.fly > 0)) return [g.x, g.y];
  const p = 1 - g.fly / tune.teddy_throw;
  return [TEDDY_WIN[0] + (g.x - TEDDY_WIN[0]) * p, TEDDY_WIN[1] + (g.y - TEDDY_WIN[1]) * p - Math.sin(p * Math.PI) * 70];
}
function drawCrew(b) {
  const t = b.t, cr = tune.crew_crow;
  if (t < cr + 0.8) { // the crow brings the stethoscope, leaves it in the tree/awning, and flies off
    let x, y;
    if (t < cr) { const p = t / cr; x = -120 + p * (STETHO_AT[0] + 120); y = 190 + p * (STETHO_AT[1] - 250) - Math.sin(p * Math.PI) * 40; }
    else { const p = (t - cr) / 0.8; x = STETHO_AT[0] + p * 420; y = STETHO_AT[1] - 60 - p * 260; }
    if (t < cr) picC('stethoscope', x + 30, y + 55, 80, 80, Math.sin(T.t * 8) * 0.2);
    picC('crow', x, y + Math.sin(T.t * 18) * 5, 130, 130);
  }
  if (t >= cr) picC('stethoscope', STETHO_AT[0] + Math.sin(T.t * 30) * 3, STETHO_AT[1], 80, 80, 0.3);
  const n = crewArrived(b), g = inGarden();
  // Staggered 2-row cluster (depth-sorted back-to-front) with soft ground shadows instead of a flat robotic row
  const slots = g
    ? [[-56, -22, 0.72, -1], [56, -20, 0.72, 1], [-88, 12, 0.80, -1], [0, 18, 0.83, 0], [88, 12, 0.80, 1]]
    : [[-92, -14, 0.90, -1], [92, -14, 0.90, 1], [-126, 10, 0.98, -1], [0, 16, 1.02, 0], [126, 10, 0.98, 1]];
  const cx = g ? 364 : TREE.x + TREE.w / 2, cy = g ? 604 : TREE.y + TREE.h - 68;
  const order = [];
  for (let k = 0; k < n; k++) order.push(k);
  order.sort((a, c) => slots[a][1] - slots[c][1]);
  for (const k of order) {
    const [ox, oy, sc, side] = slots[k];
    const age = t - cr - k * tune.crew_arrive, ent = Math.max(0, 1 - age / 0.35), ease = ent * ent;
    const sz = Math.round(112 * sc * (0.96 + (k % 3) * 0.04));
    const hop = Math.abs(Math.sin(T.t * (7.5 + (k % 3) * 1.1) + k * 1.7)) * (g ? 7 : 9);
    const px = cx + ox + side * ease * 90 + Math.sin(T.t * 11 + k * 2.1) * 2.5;
    const py = cy + oy + ease * 55;
    ctx.save(); ctx.globalAlpha = Math.min(1, 1 - ease * 0.85);
    ctx.fillStyle = 'rgba(75,52,35,0.22)';
    ctx.beginPath(); ctx.ellipse(px, py + sz * 0.43, sz * 0.30, sz * 0.10, 0, 0, Math.PI * 2); ctx.fill();
    picC('back-' + b.who[k], px, py - hop, sz, sz, Math.sin(T.t * 9 + k * 1.9) * 0.06);
    ctx.restore();
  }
}
// Stage 3 Ribbon Booth interactive layer: aligns cleanly below the background booth's awning (zero double roof)
function drawGardenBooth(sq) {
  const cx = 363.5, baseY = 581, active = S.helpers.booth > 0, busy = bs_booth();
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(1 + sq * 1.25, 1 - sq * 1.25);
  if (busy) ctx.rotate(Math.sin(T.t * 12) * 0.014);
  if (T.shake > 0) {
    ctx.fillStyle = 'rgba(255,244,210,0.28)';
    roundRect(-114, -196, 228, 102, 16); ctx.fill();
  }
  if (active) {
    const im = IMG[busy ? 'booth-busy' : 'booth'];
    if (ready(im)) {
      // Crop below the sprite's awning (sy=93..268) and map posts (61..238) onto bg posts (249..478, y=385..581)
      ctx.drawImage(im, 0, 93, 300, 175, -193.5, -196, 388, 196);
    }
  } else {
    // Before Ribbon Booth is bought, Sera leans cheerfully behind the wooden counter
    ctx.save();
    ctx.beginPath(); ctx.rect(-108, -196, 216, 98); ctx.clip();
    const bob = Math.sin(T.t * 3.5) * 3.5 + (T.shake > 0 ? -6 : 0);
    // cute sage-green coiled neck resting behind the counter edge
    ctx.fillStyle = '#9db57f'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(0, -94 + bob * 0.4, 44, 34, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f3e9d2';
    ctx.beginPath(); ctx.ellipse(0, -94 + bob * 0.4, 22, 24, 0, Math.PI, 0); ctx.fill();
    picC('sera-face', 0, -132 + bob, 118, 118, Math.sin(T.t * 2.4) * 0.05);
    ctx.restore();
  }
  ctx.restore();
}
// Stage 3 Awareness Walk: lively mascot parade (Snacklets + full-body Teddy) with waving pink/blue awareness flags
function drawWalk(b) {
  const p = 1 - b.left / b.total;
  const leadX = -90 + p * (W + 460);
  const baseY = 632;
  const marchers = [
    { k: 'snacklet', alt: 0, sz: 90, flag: '#f3a4c8', dx: 0, dy: 0 },
    { k: 'teddy-basket', alt: 0, sz: 96, flag: '#8ec3ea', dx: -94, dy: 2 },
    { k: 'snacklet', alt: 1, sz: 90, flag: '#f3a4c8', dx: -186, dy: -2 },
    { k: 'snacklet', alt: 0, sz: 86, flag: '#8ec3ea', dx: -272, dy: 3 },
  ];
  for (let i = marchers.length - 1; i >= 0; i--) {
    const m = marchers[i], mx = leadX + m.dx, my = baseY + m.dy;
    if (mx < -100 || mx > W + 100) continue;
    const phase = T.t * 9.5 + i * 1.45;
    const hop = Math.abs(Math.sin(phase)) * 10;
    const tilt = Math.sin(phase) * 0.08;
    // soft ground shadow
    ctx.fillStyle = 'rgba(75,52,35,0.22)';
    ctx.beginPath(); ctx.ellipse(mx, my + m.sz * 0.40, m.sz * 0.34, m.sz * 0.10, 0, 0, Math.PI * 2); ctx.fill();
    // waving awareness pennant flag behind/beside each marcher
    ctx.save();
    ctx.translate(mx + 22, my - hop - 6);
    ctx.rotate(0.14 + Math.sin(phase + 0.5) * 0.10);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -34); ctx.stroke();
    const wave = Math.sin(T.t * 14 + i * 2) * 3.5;
    ctx.fillStyle = m.flag;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.quadraticCurveTo(16, -38 + wave, 34, -30 - wave);
    ctx.lineTo(25, -22);
    ctx.lineTo(34, -14 + wave);
    ctx.quadraticCurveTo(16, -18 - wave, 0, -14);
    ctx.closePath();
    ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
    // character sprite
    picC(m.k, mx, my - hop, m.sz, m.sz, tilt, m.alt);
  }
}
function crewDone(b) { // the stethoscope falls out of the tree: APS-scaled shower + primes Snack #1 of the next run as Double Dose
  const layers = b ? b.layers : 1;
  const v = Math.max(tune.crew_bonus_taps * tapValue(), tune.crew_bonus_secs * liveAps()) * layers;
  gain(v); S.pool += v; S.crewPrime = true;
  T.stetho = { y: STETHO_AT[1], vy: -250, life: 1.4 };
  T.pops.push({ x: STETHO_AT[0], y: STETHO_AT[1] - 40, s: 'Got it! +' + fmt(v) + ' · #1 Primed!', life: 1.8, c: C.pinkDark, size: 36 });
  for (let i = 0; i < 12; i++) T.fly.push({ sx: STETHO_AT[0] + (fxr() - 0.5) * 160, sy: 560, x: 0, y: 0, t: -fxr() * 0.4, dur: 0.6 + fxr() * 0.3, k: fxr() });
  sfx.golden(); events.push({ type: 'crewDone' });
}
function findTeddy() { // free overstacking burst (+level credit) of every helper + cleanses Cell Fatigue
  S.teddyFound = S.loop; const [x, y] = T.teddy.spot; T.teddy = null;
  for (const h of HELPERS) if (!h.team && h.loop <= S.loop) helperBought(h, true);
  if (T.fatigue > 0) cleanseFatigue(x, y);
  T.pops.push({ x: Math.min(W - 200, Math.max(200, x)), y: y - 60, s: 'Teddy found! Overstack surge!', life: 2, c: C.pinkDark, size: 32 });
  sfx.award(); buzz(40); events.push({ type: 'teddy' });
}
// ---- Permanent Orchard Decorations (unlocked with Golden Seeds; toggled freely in Wardrobe!) ----
function drawOrchardDecorBack() {
  if (!S.decor) return;
  // 1) Pastel Storybook Rainbow arching softly behind the tree/booth
  if (S.decor.rainbowArch) {
    ctx.save(); ctx.globalAlpha = 0.34;
    const cols = ['#f4a7c4', '#f8cc7a', '#a8d88d', '#8ec3ea', '#c7a4e8'];
    cols.forEach((col, idx) => {
      ctx.strokeStyle = col; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(W / 2, 560, 290 - idx * 14, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    });
    ctx.restore();
  }
  // 2) Warm Twinkling Fairy Lights draped across the upper orchard sky
  if (S.decor.lights) {
    ctx.save();
    ctx.strokeStyle = 'rgba(90,53,39,0.55)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(20, 256); ctx.quadraticCurveTo(W / 2, 312, W - 20, 256); ctx.stroke();
    const bulbCols = ['#ffe082', '#f7b7d2', '#a8e6cf', '#ffe082', '#9fd5f2'];
    for (let i = 1; i <= 9; i++) {
      const u = i / 10, x = 20 + u * (W - 40);
      const y = (1 - u) * (1 - u) * 256 + 2 * (1 - u) * u * 312 + u * u * 256;
      const glow = 0.55 + 0.45 * Math.sin(T.t * 4.5 + i * 1.1);
      const col = bulbCols[i % bulbCols.length];
      ctx.fillStyle = col; ctx.globalAlpha = 0.28 * glow;
      ctx.beginPath(); ctx.arc(x, y + 6, 16 + glow * 4, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x, y + 6, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}
function drawOrchardDecorFront() {
  if (!S.decor) return;
  // 3) Cozy Paper Lanterns swaying gently on left & right of the canopy
  if (S.decor.lanterns) {
    for (const [lx, ph] of [[78, 0], [W - 78, 1.8]]) {
      const sw = Math.sin(T.t * 2.2 + ph) * 0.08;
      ctx.save(); ctx.translate(lx, 280); ctx.rotate(sw);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 48); ctx.stroke();
      ctx.fillStyle = 'rgba(255,210,110,0.28)';
      ctx.beginPath(); ctx.arc(0, 72, 38 + Math.sin(T.t * 5 + ph) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8b96a'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 72, 20, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff0b3';
      ctx.beginPath(); ctx.ellipse(0, 72, 9, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a3527'; ctx.fillRect(-10, 46, 20, 6); ctx.fillRect(-8, 93, 16, 5);
      ctx.restore();
    }
  }
  // 4) Blooming Flower Bed along the foreground garden border
  if (S.decor.flowers) {
    const spots = [[44, 652, '#f4a7c4'], [84, 660, '#f3c64d'], [128, 655, '#c7a4e8'], [592, 655, '#8ec3ea'], [636, 660, '#f4a7c4'], [676, 652, '#f3c64d']];
    ctx.save();
    for (let i = 0; i < spots.length; i++) {
      const [fx, fy, col] = spots[i], bob = Math.sin(T.t * 2.8 + i) * 2.5;
      ctx.strokeStyle = '#5f7d41'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(fx, fy + 16); ctx.lineTo(fx + bob * 0.5, fy); ctx.stroke();
      ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
      for (let p = 0; p < 5; p++) {
        const a = p * Math.PI * 2 / 5 + T.t * 0.2;
        ctx.beginPath(); ctx.arc(fx + bob * 0.5 + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#fff4c2'; ctx.beginPath(); ctx.arc(fx + bob * 0.5, fy, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // 5) Pastel Butterflies fluttering gracefully around the tree/booth
  if (S.decor.butterflies) {
    const bfs = [['#f4a7c4', 0, 0.85, 220, 420], ['#8ec3ea', 2.2, 0.72, 500, 390], ['#f8d078', 4.1, 0.95, 360, 340]];
    for (const [col, ph, spd, cx, cy] of bfs) {
      const t = T.t * spd + ph;
      const bx = cx + Math.sin(t * 1.3) * 95, by = cy + Math.sin(t * 2.6) * 38;
      const flap = 0.35 + 0.65 * Math.abs(Math.sin(T.t * 11 + ph));
      ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.cos(t * 1.3) * 0.25);
      ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(-7 * flap, -3, 8 * flap, 6, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(7 * flap, -3, 8 * flap, 6, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 2, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // 6) Magical Golden Fireflies drifting across the orchard
  if (S.decor.fireflies) {
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const fx = 60 + ((i * 73 + Math.sin(T.t * 0.7 + i * 2.1) * 65) % (W - 120));
      const fy = 285 + ((i * 59 + Math.cos(T.t * 0.9 + i * 1.7) * 45) % 340);
      const glow = 0.3 + 0.7 * Math.abs(Math.sin(T.t * 2.6 + i * 1.3));
      ctx.globalAlpha = 0.28 * glow; ctx.fillStyle = '#ffe082';
      ctx.beginPath(); ctx.arc(fx, fy, 12, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9 * glow; ctx.fillStyle = '#fff9d6';
      ctx.beginPath(); ctx.arc(fx, fy, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
function drawOrchard() {
  BTN = [];
  ctx.save(); if (T.quake > 0) { const m = T.quake * 22; ctx.translate(Math.sin(T.t * 80) * m, Math.cos(T.t * 67) * m * 0.6); }
  pic(bgKey(), 0, 0, W, H);
  if (!ready(IMG[bgKey()])) clear('#cfe0b1');
  drawOrchardDecorBack();
  if (T.wave > 0) picC('teddy-wave', TEDDY_WIN[0], TEDDY_WIN[1], 124, 124, Math.sin(T.t * 10) * 0.04);
  if (T.teddy) { const td = T.teddy, rise = Math.min(1, td.age / 0.3); ctx.save(); ctx.globalAlpha = Math.min(1, td.life / 0.4); picC('teddy-peek', td.spot[0], td.spot[1] + (1 - rise) * 30 + Math.sin(T.t * 4) * 3, 110, 110); ctx.restore(); }
  // Tap Hype ring around the tree/booth when actively tapping
  if (T.hype > 0) {
    const hcx = TREE.x + TREE.w / 2, hcy = inGarden() ? 470 : TREE.y + TREE.h * 0.56, hr = inGarden() ? 158 : 210;
    ctx.save(); ctx.strokeStyle = 'rgba(243,198,77,0.75)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(hcx, hcy, hr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (T.hype / tune.tap_hype_time)); ctx.stroke(); ctx.restore();
  }
  // tree (Stages 1-2) or centered interactive Ribbon Booth (Stage 3)
  const sq = T.squash > 0 ? Math.sin(T.squash / 0.12 * Math.PI) * 0.04 : 0;
  if (inGarden()) {
    drawGardenBooth(sq);
  } else {
    ctx.save(); ctx.translate(TREE.x + TREE.w / 2, TREE.y + TREE.h); ctx.scale(1 + sq, 1 - sq);
    pic(T.shake > 0 ? 'tree-shake' : 'tree', -TREE.w / 2, -TREE.h, TREE.w, TREE.h); ctx.restore();
  }
  // Cell Fatigue cleanse bar above the booth (shifted slightly below top sky pills)
  if (T.fatigue > 0 && scene === 'play') {
    panel(120, 252, W - 240, 56, 18, '#fce4ec', C.redDark, 3);
    const pr = T.fatigueTaps / tune.fatigue_taps;
    if (pr > 0) { ctx.save(); roundRect(123, 255, (W - 246) * pr, 50, 15); ctx.fillStyle = 'rgba(157,181,127,0.55)'; ctx.fill(); ctx.restore(); }
    fitLiveText(`Cell Fatigue (-35%) · Tap booth ${tune.fatigue_taps - T.fatigueTaps}x or pop ribbon! (${T.fatigue.toFixed(0)}s)`, W / 2, 280, 19, W - 260, C.redDark);
  }
  // helpers at work
  const bs = T.bursts;
  if (bs.carus) { const g = inGarden(); picC('carus-basket', g ? 175 : 600, (g ? 555 : 560) - Math.abs(Math.sin(T.t * 9)) * 18, g ? 156 : 190, g ? 156 : 190, Math.sin(T.t * 9) * 0.06); }
  if (bs.snacklet) { // one snacklet per layer, round the tree/booth (in the garden a rose, a moustache, a rose)
    const n = bs.snacklet.layers, k = TREE.w / 416, cx = TREE.x + TREE.w / 2, cy = TREE.y + (inGarden() ? 165 : 204 * k), z = 140 * Math.max(0.75, k);
    for (let i = 0; i < n; i++) { const a = T.t * 5 + i * Math.PI * 2 / n; picC('snacklet-spin', cx + Math.cos(a) * 200 * k, cy + Math.sin(a) * 150 * k, z, z, 0, i); }
  }
  if (bs.crew) drawCrew(bs.crew);
  if (bs.cart) { const p = 1 - bs.cart.left / bs.cart.total, x = -120 + p * (W + 240); picC('apple-cart', x, 636 + Math.abs(Math.sin(T.t * 14)) * -6, 160, 160); }
  if (bs.walk) drawWalk(bs.walk);
  if (T.stetho) picC('stethoscope', STETHO_AT[0], T.stetho.y, 80, 80, T.stetho.y * 0.02);
  // Sera at the tree's foot in Stages 1-2 (in Stage 3 she staffs the center booth)
  if (!inGarden()) picC('sera-face', 112, 612, 120, 120, Math.sin(T.t * 2) * 0.05);
  // Pulsing "Tap Me!" ring + bouncing hand directly on the tree until tap #1 (fixes session_start -> first_tap drop!)
  if (S.taps === 0 && scene === 'play') {
    const tcx = TREE.x + TREE.w / 2, tcy = inGarden() ? 450 : TREE.y + TREE.h * 0.44;
    const p1 = (T.t * 1.1) % 1, p2 = (T.t * 1.1 + 0.5) % 1;
    ctx.save();
    for (const pr of [p1, p2]) {
      ctx.globalAlpha = (1 - pr) * 0.72;
      ctx.strokeStyle = C.gold; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(tcx, tcy, 36 + pr * 84, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    const bob = Math.sin(T.t * 7) * 9;
    panel(tcx - 98, tcy + 28 + bob, 196, 52, 22, C.paper, C.goldDark, 4);
    fitText('👆 ' + t('tapMe'), tcx, tcy + 54 + bob, 26, 178, C.ink);
  } else if (S.taps < 6 && scene === 'play') {
    if (inGarden()) { panel(W / 2 - 120, 588, 240, 56, 20, C.paper); fitText(t('tapBooth'), W / 2, 616, 26, 212, C.ink); }
    else { panel(30, 500, 230, 60, 20, C.paper); fitText(t('tapTree'), 145, 530, 26, 204, C.ink); }
  }
  // golden apple / blue heart / Stage 3 intertwined heart
  if (T.golden) { const g = T.golden, a = Math.min(1, g.life / 0.6), [gx, gy0] = heartPos(g), gy = gy0 + (g.fly > 0 ? 0 : Math.sin(T.t * 5) * 8);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g.gardenHeart ? 'rgba(222,139,181,0.42)' : g.heart ? 'rgba(140,190,240,0.4)' : 'rgba(243,198,77,0.35)'; ctx.beginPath(); ctx.arc(gx, gy, 64 + Math.sin(T.t * 8) * 6, 0, Math.PI * 2); ctx.fill();
    picC(g.gardenHeart ? 'united' : g.heart ? 'blue-heart' : 'golden-apple', gx, gy, g.heart ? 116 : 104, g.heart ? 116 : 104, Math.sin(T.t * 3) * 0.15); ctx.restore(); }
  // ribbon pops in the bushes (pink left, blue right), and the United Stand
  for (const p of T.rib) { const [x, y] = p.spot, rise = Math.min(1, p.age / 0.25), pink = p.side === 'pink';
    ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 0.5); ctx.fillStyle = pink ? 'rgba(222,139,181,0.4)' : 'rgba(140,190,240,0.45)';
    ctx.beginPath(); ctx.arc(x, y, 54 + Math.sin(T.t * 8) * 5, 0, Math.PI * 2); ctx.fill();
    picC(pink ? 'pop-rose' : 'pop-stache', x, y + (1 - rise) * 30 + Math.sin(T.t * 4 + x) * 5, 104 * rise, 104 * rise, Math.sin(T.t * 3 + x) * 0.12); ctx.restore(); }
  if (T.unitedShow > 0) { const k = Math.min(1, (1.6 - T.unitedShow) / 0.2); ctx.save(); ctx.globalAlpha = Math.min(1, T.unitedShow / 0.4); picC('united', W / 2, 420, 260 * k, 260 * k, Math.sin(T.t * 4) * 0.08); ctx.restore(); }
  // leaves, pops, and foreground unlocked Orchard Decorations
  drawOrchardDecorFront();
  drawShards(T.parts);
  // HUD: back arrow + basket + apples + token + vitamins + mute toggle (clean non-overlapping top nav bar)
  const wob = T.basketWobble > 0 ? Math.sin(T.basketWobble * 40) * 0.08 * T.basketWobble / 0.3 : 0;
  panel(16, 14, W - 32, 124, 24, C.paper);
  drawNavIcon('back', 46, 76, 21);
  button('nav-back', 16, 36, 54, 80, () => { save(); sfx.tap(); PORTAL.gameplayStop(); scene = 'title'; });
  drawNavIcon(muted ? 'sound-off' : 'sound-on', 674, 76, 21);
  button('nav-mute', 648, 36, 56, 80, () => { toggleMute(); if (!muted) sfx.tap(); });
  const hasTok = !!S.bestTier, hasVit = S.vitamins > 0;
  const textMaxW = hasTok ? 225 : (hasVit ? 310 : 475);
  fitLiveText(fmt(T.disp), 158, 56, 52, textMaxW, C.ink, 'left');
  const tags = [
    T.frenzy > 0 ? (inGarden() ? 'HEART x' + tune.frenzy_mult : inClinic() ? 'CARE x' + tune.frenzy_mult : 'FRENZY x' + tune.frenzy_mult) : '',
    T.united > 0 ? 'UNITED x' + fmtX(unitedTapMult()) : '',
    T.pink > 0 ? 'PINK x' + fmtX(tune.pink_tap_mult) : '',
    T.blue > 0 ? 'BLUE x' + fmtX(tune.blue_helper_mult) : '',
    T.hype > 0 ? 'HYPE' : '',
    T.recovery > 0 ? 'SURGE' : '',
  ].filter(Boolean).slice(0, 2).join(' · ');
  const showRate = T.rate > 0 ? T.rate : T.peakRate;
  fitLiveText(`+${fmt(tapValue())}/tap · +${fmt(showRate)}/s${tags ? ' · ' + tags : ''}`, 158, 108, 18, textMaxW + 10, tags ? C.goldDark : C.soft, 'left');
  if (S.bestTier) {
    if (S.streakTier) {
      const sCol = S.streakTier === 'diamond' ? 'rgba(95,159,201,0.38)' : S.streakTier === 'gold' ? 'rgba(243,198,77,0.45)' : 'rgba(138,155,176,0.38)';
      ctx.save(); ctx.fillStyle = sCol; ctx.beginPath(); ctx.arc(432, 74, 42 + Math.sin(T.t * 6) * 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    picC('token-' + (S.streakTier || S.bestTier), 432, 74, 78, 78, Math.sin(T.t * (S.streakTier ? 5 : 2)) * 0.06);
    if (S.streakTier) liveText('x' + fmtX(streakHelperMult()), 432, 118, 15, C.goldDark, 'center', 'bold', C.paper);
  }
  if (S.vitamins > 0) { panel(482, 34, 160, 84, 20, '#fde9f2', C.ink, 2.5, false); picC('vitamin', 514, 76, 40, 40, -0.3); fitText('x' + fmtX(mult()), 586, 62, 28, 96, C.pinkDark); fitText(fmt(S.vitamins) + ' vit.', 586, 98, 16, 96, C.soft); }
  // loop progress bar + compact Stage Roadmap pill (continues into Endless Loops ∞ past Loop 24!)
  const goal = loopGoal(), p = Math.min(1, S.loopApples / goal), rdy = checkupReady(), cap = maxLoops(), tr = trialInfo(), inEnd = isEndlessLoop();
  const by = 148, mapW = 112, barW = W - 32 - mapW - 8;
  if (rdy) {
    ctx.save(); ctx.strokeStyle = `rgba(243,198,77,${0.45 + Math.sin(T.t * 7) * 0.35})`; ctx.lineWidth = 8;
    roundRect(14, by - 2, barW + 4, 56, 20); ctx.stroke(); ctx.restore();
  }
  panel(16, by, barW, 52, 18, rdy ? '#fde9f2' : inEnd ? '#fff4d6' : C.paper, rdy ? C.pinkDark : inEnd ? C.goldDark : C.ink, rdy || inEnd ? 4 : 3);
  ctx.save(); roundRect(20, by + 4, (barW - 8) * p, 44, 15);
  ctx.fillStyle = rdy ? `rgba(222,139,181,${0.55 + Math.sin(T.t * 6) * 0.25})` : inEnd ? 'rgba(243,198,77,0.48)' : 'rgba(157,181,127,0.6)'; ctx.fill(); ctx.restore();
  const label = rdy ? (S.loop === cap ? `Loop ${cap} done! Unlock Endless ∞!` : `Check-up ready! (+${fmt(vitaminsNow())} vit.)`)
    : inEnd ? `♾️ ${tr ? tr.name : `Endless Loop ${S.loop}`} · ${fmt(goal)} (${Math.floor(p * 100)}%)`
    : `${tr ? tr.name : `Loop ${S.loop}/${cap}`} · ${fmt(goal)} (${Math.floor(p * 100)}%)`;
  fitLiveText(label, 16 + barW / 2, by + 27, 20, barW - 24, C.ink);
  if (rdy) button('checkup', 16, by, barW, 52, () => { PORTAL.gameplayStop(); scene = 'checkup'; });
  // Compact 3-Stage Roadmap Pill (Orchard -> Clinic -> Garden)
  const mx = 16 + barW + 8;
  panel(mx, by, mapW, 52, 18, C.cream, C.ink, 3);
  const stCur = inGarden() ? 3 : inClinic() ? 2 : 1;
  for (let i = 1; i <= 3; i++) {
    ctx.fillStyle = i < stCur ? C.green : i === stCur ? C.pink : C.grey;
    ctx.beginPath(); ctx.arc(mx + mapW / 2 + (i - 2) * 18, by + 16, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
  }
  fitText(t('map'), mx + mapW / 2, by + 37, 16, mapW - 14, C.ink);
  button('roadmap', mx, by, mapW, 52, () => { sfx.tap(); scene = 'roadmap'; });
  // Compact Sky-Corner Pills: 4 evenly spaced pills (Missions, Wardrobe Style, Endless, Daily)
  if (scene === 'play') {
    const mReady = readyMissionsCount(), canStyle = canAffordAnyCosmetic();
    panel(16, 208, 166, 40, 16, mReady > 0 ? C.gold : 'rgba(255,250,240,0.92)', mReady > 0 ? C.pinkDark : C.ink, 2.5);
    fitLiveText(mReady > 0 ? `${t('missions')} · ${mReady}!` : `${t('missions')} (3)`, 99, 228, 16, 152, mReady > 0 ? C.ink : C.soft);
    button('missions', 16, 208, 166, 40, () => { sfx.tap(); scene = 'missions'; });
    panel(190, 208, 166, 40, 16, canStyle ? '#fff4d6' : 'rgba(255,250,240,0.92)', canStyle ? C.goldDark : C.greenDark, canStyle ? 3 : 2.5);
    fitLiveText(`👗 ${S.seeds || 0} 🌱`, 273, 228, 17, 152, canStyle ? C.goldDark : C.greenDark);
    if (canStyle) { ctx.fillStyle = C.pinkDark; ctx.strokeStyle = C.paper; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(348, 214, 7 + Math.sin(T.t * 8) * 1.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    button('wardrobe', 190, 208, 166, 40, () => { WSHOP.preview = null; WSHOP.msg = ''; sfx.tap(); scene = 'wardrobe'; });
    const eBest = S.endlessBest || 0;
    panel(364, 208, 166, 40, 16, '#fde9f2', C.pinkDark, 2.5);
    fitLiveText(eBest > 0 ? `♾️ ${t('endlessRun')} · ${eBest}` : `♾️ ${t('endlessRun')}`, 447, 228, 16, 152, C.pinkDark);
    button('endless-run', 364, 208, 166, 40, () => { sfx.tap(); startEndlessRun(); });
    const dDone = S.dailyPlayed === todayKey(), dBest = (S.dailyBest && S.dailyBest[todayKey()]) || 0;
    panel(538, 208, 166, 40, 16, dDone ? '#eef6e3' : 'rgba(255,250,240,0.92)', dDone ? C.greenDark : C.ink, 2.5);
    fitLiveText(dBest > 0 ? `${t('dailyRun')} · ${dBest}🍎` : `📅 ${t('dailyRun')}`, 621, 228, 16, 152, dDone ? C.greenDark : C.pinkDark);
    button('daily-run', 538, 208, 166, 40, () => { sfx.tap(); startDailyRun(); });
    if (storageBlocked && !storageBannerDismissed) {
      const sby = T.fatigue > 0 ? 314 : 254;
      panel(16, sby, W - 32, 36, 12, '#fff4d6', C.goldDark, 2);
      fitText('Saves paused in iframe · tap to dismiss', W / 2, sby + 18, 16, W - 60, C.ink);
      button('dismiss-storage', 16, sby, W - 32, 36, () => { storageBannerDismissed = true; });
    }
  }
  // flying apples arc up the left side directly into the basket (drawn under the basket rim so HUD numbers stay crisp)
  for (const f of T.fly) { if (f.t < 0) continue; picC('apple', f.x, f.y, 32, 32, f.t * 8); }
  picC('basket', 110, 76, 86, 86, wob);
  // Snack Run button with the appetite meter + S5 Hungry Sera overfill + Dual-Loop Bridge Callout + Gift Golden badge
  const need = appetiteNeed(), full = S.appetite >= need, ry = 668, overSteps = overfillSteps();
  const pulse = full ? 1 + Math.sin(T.t * 7) * 0.025 : 1;
  const chargeMult = S.charged > 0 ? Math.pow(unitedRunMult(), S.charged) : 1;
  const bankPool = runPool() * chargeMult;
  const runTags = S.firstRun ? (full ? t('bridgeCallout') : '5 taps to your first Snack Run!') : [
    S.freeGolden ? '✨ FREE GOLDEN' : '',
    `Bonus ${fmt(bankPool)}`,
    overSteps > 0 ? `Combo +${overSteps}` : '',
    S.charged > 0 ? `United x${fmtX(chargeMult)}${S.charged > 1 ? ` (${S.charged})` : ''}` : '',
    T.pink > 0 ? `Pink x${fmtX(tune.pink_run_mult)}` : '',
    T.blue > 0 ? 'Blue 2x' : '',
    S.crewPrime ? '#1 Dose' : '',
    S.stacheSurge ? '2x Clear' : '',
  ].filter(Boolean).slice(0, 4).join(' · ');
  ctx.save(); ctx.translate(W / 2, ry + 52); ctx.scale(pulse, pulse);
  panel(-300, -52, 600, 104, 28, full ? C.gold : C.paper, S.freeGolden || S.charged > 0 || overSteps > 0 ? C.pinkDark : C.ink, 4);
  if (!full) { ctx.save(); roundRect(-296, -48, 592 * Math.min(1, S.appetite / need), 96, 25); ctx.fillStyle = 'rgba(222,139,181,0.55)'; ctx.fill(); ctx.restore(); }
  else if (S.appetite > need) {
    // S5 Hungry Sera overfill bar along bottom edge of Snack Run button
    const ovFrac = Math.min(1, (S.appetite - need) / Math.max(1, appetiteCap() - need));
    ctx.save(); roundRect(-294, 34, 588 * ovFrac, 14, 7); ctx.fillStyle = 'rgba(192,103,154,0.75)'; ctx.fill(); ctx.restore();
  }
  picC('sera-face', -230, 0, 82, 82, full ? Math.sin(T.t * 10) * 0.12 : 0);
  fitText(full ? (overSteps > 0 ? `${t('snackRunGo')} (+${overSteps})` : t('snackRunGo')) : t('snackRun'), 30, full ? -12 : -16, full ? 40 : 34, 430, full ? C.paper : C.ink, 'center', 'bold', full ? C.ink : null);
  if (!full) fitLiveText(`${Math.max(1, need - Math.floor(S.appetite))} appetite left · ${runTags}`, 30, 24, 19, 430, C.soft, 'center', 'normal');
  else fitLiveText(runTags, 30, 22, 18, 430, S.freeGolden || S.charged > 0 || overSteps > 0 ? C.pinkDark : C.ink, 'center', 'bold');
  ctx.restore();
  button('run', 60, ry, 600, 104, () => { if (S.appetite >= appetiteNeed()) startRun(); else { sfx.no(); T.toast = { s: inGarden() ? 'Tap the booth to fill her appetite' : 'Tap the tree to fill her appetite', life: 1.4 }; } });
  drawShop();
  // floating pops on top (uncached liveText prevents TXT canvas churn)
  for (const p of T.pops) { ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 0.4); liveText(p.s, p.x, p.y, p.size, p.c, 'center', 'bold', C.paper); ctx.restore(); }
  if (T.toast) { ctx.save(); ctx.globalAlpha = Math.min(1, T.toast.life / 0.3); panel(110, 590, W - 220, 64, 20, C.paper); fitText(T.toast.s, W / 2, 622, 24, W - 250, C.ink); ctx.restore(); }
  if (T.banner) { const bn = T.banner, k = Math.min(1, (2 - bn.life) / 0.15); ctx.save(); ctx.globalAlpha = Math.min(1, bn.life / 0.4); ctx.translate(W / 2, 290); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
    panel(-300, -46, 600, 92, 28, C.paper, bn.c, 5); fitText(bn.s, 0, 0, 36, 560, bn.c, 'center', 'bold', C.ink); ctx.restore(); }
  ctx.restore();
}
// the shop's tabs: Upgrades and Helpers, and from the clinic on, Clinic for its upgrades
const shopTabs = () => [['up', t('tabUp')], ...(S.loop >= CL(0) ? [['clinic', t('tabClinic')]] : []), ...(S.loop >= GA(0) ? [['garden', t('tabGarden')]] : []), ['help', t('tabHelp')]];
const tabRows = id => (id === 'up' ? UPGRADES : id === 'clinic' ? CLINIC_UPS : id === 'garden' ? GARDEN_UPS : HELPERS);
function drawShop() {
  const top = 784;
  panel(12, top, W - 24, H - top - 12, 26, 'rgba(255,250,240,0.96)');
  // tabs (slightly wider spacing; on Helpers tab from loop 12+, Team Call takes the Buy-mode slot so rows stay chunky)
  const tabs = shopTabs(), tabGap = 6;
  if (!tabs.some(t => t[0] === T.tab)) T.tab = 'up';
  const teamItem = HELPERS.find(h => h.team);
  const teamInHeader = T.tab === 'help' && teamItem && teamItem.loop <= S.loop;
  const showRight = teamInHeader || T.tab !== 'help'; // hide unused Buy x1 toggle on Helpers tab before Team Call unlocks
  const rightW = showRight ? 128 : 0;
  const tw = Math.floor((W - 56 - rightW - (tabs.length - (showRight ? 0 : 1)) * tabGap) / tabs.length);
  if (teamInHeader) {
    const busy = !teamList().length, price = helpPrice(teamItem), can = !busy && S.apples >= price;
    const pr = can ? 1 : Math.min(1, S.apples / Math.max(1, price)), fl = T.flash.team > 0 ? T.flash.team / 0.35 : 0;
    const rx = W - 28 - rightW, ry = top + 12;
    panel(rx, ry, rightW, 56, 16, fl > 0 ? `rgba(243,198,77,${0.4 + fl * 0.5})` : can ? C.green : C.cream, C.ink, 3, false);
    if (!can && !busy) { ctx.save(); roundRect(rx + 3, ry + 3, (rightW - 6) * pr, 50, 13); ctx.fillStyle = 'rgba(157,181,127,0.45)'; ctx.fill(); ctx.restore(); }
    fitText('Team Call', rx + rightW / 2, ry + 17, 16, rightW - 14, can ? C.paper : C.ink, 'center', 'bold', can ? C.ink : null);
    fitText(busy ? 'all busy' : fmt(price), rx + rightW / 2, ry + 41, 19, rightW - 14, can ? C.paper : C.ink, 'center', 'bold', can ? C.ink : null);
    button('buy-team', rx, top + 8, rightW, 64, () => buyHelper(teamItem), { repeat: true });
  } else if (showRight) {
    const rx = W - 28 - rightW;
    panel(rx, top + 12, rightW, 56, 16, S.buyMode === 1 ? C.cream : C.gold, C.ink, 3, false);
    text(S.buyMode === 1 ? 'Buy x1' : S.buyMode === 10 ? 'Buy x10' : 'Buy Max', rx + rightW / 2, top + 40, 21, C.ink);
    button('buy-mode', rx, top + 8, rightW, 64, () => { S.buyMode = S.buyMode === 1 ? 10 : S.buyMode === 10 ? 0 : 1; sfx.tap(); save(); });
  }
  tabs.forEach(([id, name], i) => {
    const x = 28 + i * (tw + tabGap), on = T.tab === id;
    panel(x, top + 12, tw, 56, 16, on ? C.green : C.cream, C.ink, 3, false);
    fitText(name, x + tw / 2, top + 40, 24, tw - 18, on ? C.paper : C.ink, 'center', 'bold', on ? C.ink : null);
    const any = id === 'help' ? HELPERS.some(h => h.loop <= S.loop && !(h.team ? !teamList().length : stackFull(h)) && S.apples >= helpPrice(h)) : tabRows(id).some(u => u.loop <= S.loop && S.up[u.id] < u.max() && S.apples >= upPrice(u));
    if (any && !on) {
      const dotR = 8.5 + Math.sin(T.t * 6 + i) * 1.4;
      ctx.save(); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x + tw - 8, top + 14, dotR + 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.pink; ctx.beginPath(); ctx.arc(x + tw - 8, top + 14, dotR - 1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
    }
    button('tab-' + id, x, top + 8, tw, 64, () => { T.tab = id; sfx.tap(); });
  });
  // rows stay spacious (up to 6 helpers when Team Call moves to the header)
  const rows = tabRows(T.tab).filter(it => !(teamInHeader && it.team));
  const shown = rows.filter(it => it.loop <= S.loop + 1).length;
  const rh = Math.min(76, Math.floor((H - top - 94) / Math.max(1, shown))), k = rh / 74, fs = z => Math.max(15, Math.round(z * k));
  let y = top + 78, idx = 0;
  for (const it of rows) {
    if (it.loop > S.loop + 1) continue;
    idx++;
    const locked = it.loop > S.loop, isUp = T.tab !== 'help';
    const lvl = isUp ? S.up[it.id] : S.helpers[it.id], maxed = isUp && lvl >= it.max();
    const price = isUp ? upPrice(it) : helpPrice(it), wb = !isUp && !it.team && T.bursts[it.id];
    const burst = !isUp && (it.team ? (teamList().length ? null : { team: true }) : stackFull(it) ? wb : null); // busy only at a full stack
    const can = !locked && !maxed && !burst && S.apples >= price;
    const fl = T.flash[it.id] > 0 ? T.flash[it.id] / 0.35 : 0;
    const cardH = rh - 7;
    panel(24, y, W - 48, cardH, 18, fl > 0 ? `rgba(243,198,77,${0.3 + fl * 0.5})` : locked ? '#ece6d8' : C.paper, locked ? C.grey : C.ink, 2.5, false);
    ctx.save(); if (locked) ctx.globalAlpha = 0.4; picC(it.icon, 64, y + cardH / 2, 56 * Math.min(1, k), 56 * Math.min(1, k)); ctx.restore();
    if (locked) {
      text(it.name, 104, y + cardH * 0.34, fs(24), C.soft, 'left');
      text(`Unlocks after check-up ${it.loop - 1}`, 104, y + cardH * 0.70, fs(18), C.soft, 'left', 'normal');
    } else {
      const nb = isUp ? bulkCount(it) : 0;
      fitText(it.name + (isUp && lvl > 0 ? `  Lv ${lvl}` : '') + (isUp && nb > 1 && !maxed ? ` -> ${lvl + nb}` : '') + (!isUp && !it.team && lvl > 0 ? `  Lv ${helperLevel(it) + 1}` : ''), 104, y + cardH * (wb ? 0.28 : 0.34), fs(23), 360, C.ink, 'left');
      const hp = !isUp && !it.team ? helperPower(it) : 1, toLv = !isUp && !it.team ? tune.helper_level_every - lvl % tune.helper_level_every : 0;
      const perk = { snacklet: '2x appetite', carus: '1.5x pool', cart: '+0.5s buffs', crew: 'primes #1', booth: 'catches pops', walk: 'overstacks + Sweep' }[it.id] || '';
      const apsDelta = !isUp && !it.team ? (it.id === 'crew' ? tune.crew_rate : it.rate()) * hp * tapValue() : 0;
      const eff = isUp ? (maxed ? 'Maxed!' : it.effect()) : burst && burst.team ? 'Everyone is busy' : wb ? `Working x${wb.layers}${wb.layers > tune.helper_max_stack ? ' (OVER!)' : stackFull(it) ? ' (max)' : ' · stack'} · ${wb.left.toFixed(1)}s`
        : it.team ? `+1 layer on every helper, -${pct(tune.team_discount)}%` : `+${fmt(apsDelta)}/s · ${perk} · x${fmtX(levelMult())} in ${toLv}`;
      (wb || !isUp ? fitLiveText : fitText)(eff, 104, y + cardH * (wb ? 0.61 : 0.70), fs(17), 360, wb ? C.pinkDark : C.soft, 'left', 'normal');
      if (wb) { const burst = wb; ctx.fillStyle = 'rgba(222,139,181,0.65)'; roundRect(104, y + cardH - 11, 360 * burst.left / burst.total, 5, 2.5); ctx.fill(); }
    }
    // price button
    const bx = W - 220, bw = 184, bh = Math.round(cardH * 0.78);
    if (!locked && !maxed) {
      const pr = can ? 1 : Math.min(1, S.apples / price);
      const glow = can ? 1 + Math.sin(T.t * 6 + idx) * 0.03 : 1;
      ctx.save(); ctx.translate(bx + bw / 2, y + cardH / 2); ctx.scale(glow, glow);
      panel(-bw / 2, -bh / 2, bw, bh, 15, can ? C.green : C.cream, C.ink, 3, false);
      if (!can && !burst) { ctx.save(); roundRect(-bw / 2 + 3, -bh / 2 + 3, (bw - 6) * pr, bh - 6, 12); ctx.fillStyle = 'rgba(157,181,127,0.45)'; ctx.fill(); ctx.restore(); }
      picC('apple', -bw / 2 + 26, 0, Math.round(32 * Math.min(1, k)), Math.round(32 * Math.min(1, k)));
      fitText(burst ? 'busy' : fmt(price), 14, 1, fs(27), bw - 62, can ? C.paper : C.ink, 'center', 'bold', can ? C.ink : null);
      ctx.restore();
      button('buy-' + it.id, 24, y, W - 48, cardH, () => (isUp ? buyUpgrade(it) : buyHelper(it)), { repeat: true });
    }
    y += rh;
  }
}
