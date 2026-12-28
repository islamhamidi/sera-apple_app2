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
  T.pops.push({ x: STETHO_AT[0], y: STETHO_AT[1] - 40, s: '+' + fmt(v), life: 1.8, c: C.pinkDark, size: 36 });
  for (let i = 0; i < 12; i++) T.fly.push({ sx: STETHO_AT[0] + (fxr() - 0.5) * 160, sy: 560, x: 0, y: 0, t: -fxr() * 0.4, dur: 0.6 + fxr() * 0.3, k: fxr() });
  sfx.golden(); events.push({ type: 'crewDone' });
}
function findTeddy() { // free overstacking burst (+level credit) of every helper + cleanses Cell Fatigue
  S.teddyFound = S.loop; const [x, y] = T.teddy.spot; T.teddy = null;
  for (const h of HELPERS) if (!h.team && h.loop <= S.loop) helperBought(h, true);
  if (T.fatigue > 0) cleanseFatigue(x, y);
  T.pops.push({ x: Math.min(W - 200, Math.max(200, x)), y: y - 60, s: L('You found Teddy!'), life: 2, c: C.pinkDark, size: 32 });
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
// ---- Where things sit. The shop and the run button hang from the bottom, the scene fills what is left.
const tabTop = () => H - TAB_H - SAFE.b;
const shopTop = () => tabTop() - (OPEN.shop() ? Math.round(410 + (H - BASE_H) * 0.3) : Math.round(250 + (H - BASE_H) * 0.12));
const runBtnY = () => shopTop() - 122;
const worldY = () => runBtnY() - 664; // the orchard scene is drawn for a run button at 664
function drawWorld() {
  const dy = worldY(), im = IMG[bgKey()];
  ctx.save(); ctx.translate(0, dy);
  if (T.quake > 0 && !still()) { const m = T.quake * 22; ctx.translate(Math.sin(T.t * 80) * m, Math.cos(T.t * 67) * m * 0.6); }
  if (ready(im)) { // the sky's top row and the lawn's bottom row stretch to cover taller phones
    if (dy > 0) ctx.drawImage(im, 0, 0, im.naturalWidth, 2, -20, -dy - 20, W + 40, dy + 22);
    ctx.drawImage(im, 0, im.naturalHeight - 2, im.naturalWidth, 2, -20, BASE_H - 2, W + 40, H);
    ctx.drawImage(im, 0, 0, W, BASE_H);
  } else { ctx.fillStyle = '#cfe0b1'; ctx.fillRect(0, -dy, W, H); }
  drawOrchardDecorBack();
  if (T.wave > 0) picC('teddy-wave', TEDDY_WIN[0], TEDDY_WIN[1], 124, 124, Math.sin(T.t * 10) * 0.04);
  if (T.teddy) { const td = T.teddy, rise = Math.min(1, td.age / 0.3); ctx.save(); ctx.globalAlpha = Math.min(1, td.life / 0.4); picC('teddy-peek', td.spot[0], td.spot[1] + (1 - rise) * 30 + Math.sin(T.t * 4) * 3, 110, 110); ctx.restore(); }
  if (T.hype > 0) { // tapping keeps helpers quick: the ring shows for how long
    const hcx = TREE.x + TREE.w / 2, hcy = inGarden() ? 470 : TREE.y + TREE.h * 0.56, hr = inGarden() ? 158 : 210;
    ctx.save(); ctx.strokeStyle = 'rgba(243,198,77,0.6)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(hcx, hcy, hr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (T.hype / tune.tap_hype_time)); ctx.stroke(); ctx.restore();
  }
  const sq = (T.squash > 0 ? Math.sin(T.squash / 0.12 * Math.PI) * 0.04 : 0) + wave(1.6, 0.004);
  if (inGarden()) drawGardenBooth(sq);
  else { ctx.save(); ctx.translate(TREE.x + TREE.w / 2, TREE.y + TREE.h); ctx.rotate(wave(1.1, 0.006)); ctx.scale(1 + sq, 1 - sq); pic(T.shake > 0 ? 'tree-shake' : 'tree', -TREE.w / 2, -TREE.h, TREE.w, TREE.h); ctx.restore(); }
  drawVisitor();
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
  if (S.taps === 0 && scene === 'play') { // the first tap: rings and a hand
    const tcx = TREE.x + TREE.w / 2, tcy = inGarden() ? 450 : TREE.y + TREE.h * 0.4;
    for (const pr of [(T.t * 0.9) % 1, (T.t * 0.9 + 0.5) % 1]) { ctx.save(); ctx.globalAlpha = (1 - pr) * 0.8; ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(tcx, tcy, 30 + pr * 90, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    icon('hand', tcx + 14, tcy + 34 + wave(6, 10), 92);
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
  for (const f of T.fly) { if (f.t < 0) continue; picC('apple', f.x, f.y, 34, 34, f.t * 8); }
  for (const p of T.pops) { ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 0.4); liveText(p.s, p.x, p.y, p.size, p.c, 'center', 'bold', C.paper); ctx.restore(); }
  ctx.restore();
}
const BUFFS = () => [
  T.fatigue > 0 ? ['cell', L('Tired helpers: tap {n}x', { n: tune.fatigue_taps - T.fatigueTaps }), '#fce4ec', C.redDark] : null,
  T.frenzy > 0 ? ['star', `x${tune.frenzy_mult} · ${Math.ceil(T.frenzy)}s`, '#fff4d6', C.goldDark] : null,
  T.united > 0 ? ['heart', `x${fmtX(unitedTapMult())} · ${Math.ceil(T.united)}s`, '#fde9f2', C.pinkDark] : null,
  T.pink > 0 ? ['heart', L('Taps x{x}', { x: fmtX(tune.pink_tap_mult) }), '#fde9f2', C.pinkDark] : null,
  T.blue > 0 ? ['shield', L('Helpers x{x}', { x: fmtX(tune.blue_helper_mult) }), '#e6f4fc', '#3f78b8'] : null,
].filter(Boolean);
function drawHud() {
  const y = SAFE.t + 12; MIR = isRtl();
  panel(16, y, W - 32, 92, 28, C.paper);
  const wob = T.basketWobble > 0 && !still() ? Math.sin(T.basketWobble * 40) * 0.08 * T.basketWobble / 0.3 : 0;
  picC('basket', 72, y + 45, 86, 86, wob);
  const hasVit = S.vitamins > 0, tok = S.streakTier || S.bestTier, maxW = 540 - (hasVit ? 160 : 0) - (tok ? 80 : 0);
  fitLiveText(fmt(T.disp), 126, y + 37, 50, maxW, C.ink, 'left');
  const rate = T.rate > 0 ? T.rate : T.peakRate;
  fitLiveText(rate > 0 ? L('{a} a tap · {b} a second', { a: fmt(tapValue()), b: fmt(rate) }) : L('{a} a tap', { a: fmt(tapValue()) }), 126, y + 72, 22, maxW, C.soft, 'left', 'normal');
  if (tok) {
    const cx = hasVit ? 500 : 652;
    if (S.streakTier) { ctx.fillStyle = 'rgba(243,198,77,0.4)'; ctx.beginPath(); ctx.arc(mx(cx), y + 46, 38 + wave(6, 3), 0, Math.PI * 2); ctx.fill(); }
    picC('token-' + tok, cx, y + 46, 70, 70);
  }
  if (hasVit) { panel(546, y + 14, 146, 64, 22, '#fde9f2', C.pinkDark, 2.5, false); picC('vitamin', 574, y + 46, 40, 40, -0.3); fitText('x' + fmtX(mult()), 642, y + 47, 28, 84, C.pinkDark); }
  // this loop's goal; it turns into the check-up button when full
  const goal = loopGoal(), p = Math.min(1, S.loopApples / goal), rdy = checkupReady(), by = y + 102, tr = trialInfo();
  if (rdy) bigButton('checkup', S.loop === maxLoops() ? L('The last check-up!') : L('Check-up time! +{n} vitamins', { n: fmt(vitaminsNow()) }), 16, by, W - 32, 78, C.pink, () => { PORTAL.gameplayStop(); scene = 'checkup'; }, { size: 30 });
  else {
    panel(16, by, W - 32, 54, 27, C.paper); bar(20, by + 4, W - 40, 46, 23, Math.max(p, 0.012), isEndlessLoop() ? 'rgba(243,198,77,0.6)' : 'rgba(157,181,127,0.65)');
    fitLiveText(tr ? L(tr.name) : isEndlessLoop() ? L('Loop {n}', { n: S.loop }) : L('Loop {n} of {m}', { n: S.loop, m: maxLoops() }), 44, by + 28, 23, 320, C.ink, 'left');
    fitLiveText(`${fmt(S.loopApples)} / ${fmt(goal)}`, W - 44, by + 28, 21, 280, C.soft, 'right');
    button('roadmap', 16, by - 6, W - 32, 76, () => { sfx.tap(); scene = 'roadmap'; });
  }
  let cx = 24; for (const [ic, s, f, col] of BUFFS().slice(0, 3)) {
    const w = Math.min(330, textWidth(s, 21) + 66), cy = by + (rdy ? 92 : 68); panel(cx, cy, w, 44, 22, f, col, 2.5, false); if (ic === 'cell') drawCellIcon(mx(cx + 26), cy + 22, 34, 34); else iconAt(ic, cx + 26, cy + 22, 28); fitLiveText(s, cx + 46, cy + 23, 21, w - 60, col, 'left'); cx += w + 8;
  }
  if (storageBlocked && !storageBannerDismissed && scene === 'play') {
    panel(16, by + 70, W - 32, 56, 18, '#fff4d6', C.goldDark, 2.5); fitText(L('This browser is blocking saves'), W / 2, by + 98, 22, W - 60, C.ink);
    button('dismiss-storage', 16, by + 70, W - 32, 56, () => { storageBannerDismissed = true; });
  }
  MIR = false;
}
function drawRunButton() {
  const need = appetiteNeed(), full = S.appetite >= need, y = runBtnY(), over = overfillSteps(), k = full ? 1 + wave(6, 0.018) : 1;
  const golden = S.freeGolden, charge = S.charged > 0 ? Math.pow(unitedRunMult(), S.charged) : 1; MIR = isRtl();
  const on = press && press.id === 'run' && press.held;
  local(W / 2, y + 54 + (on ? 4 : 0), k, () => {
    const fill = full ? C.gold : C.paper;
    panel(-310, -46, 620, 102, 34, full ? '#c8901e' : C.cream, C.ink, 4, !on);
    panel(-310, -54, 620, 102, 34, fill, C.ink, 4, false);
    if (!full) bar(-305, -49, 610, 92, 29, S.appetite / need, 'rgba(222,139,181,0.6)');
    else if (over > 0) bar(-305, -49, 610, 92, 29, (S.appetite - need) / Math.max(1, appetiteCap() - need), 'rgba(222,139,181,0.45)');
    picC('sera-face', -244, -2, 92, 92, full ? wave(9, 0.1) : 0);
    fitText(full ? L('Snack Run!') : L('Feed Sera'), 34, -16, full ? 44 : 36, 440, full ? C.paper : C.ink, 'center', 'bold', full ? C.ink : null);
    const left = Math.max(1, Math.ceil((need - S.appetite) / manualAppetiteGain()));
    const sub = !full ? L(left === 1 ? 'One more tap' : '{n} more taps', { n: fmt(left) })
      : golden ? L('A golden run is waiting') : charge > 1 ? L('Ribbon power x{x}', { x: fmtX(charge) }) : over > 0 ? L('Extra hungry: combo +{n}', { n: over }) : S.runs === 0 ? L('Guide her to every bite') : L('{n} apples in the pot', { n: fmt(runPool() * charge) });
    fitLiveText(sub, 34, 24, 22, 440, full ? C.ink : C.soft, 'center', full ? 'bold' : 'normal');
  });
  button('run', 50, y - 4, 620, 116, () => { if (S.appetite >= appetiteNeed()) startRun(); else { sfx.no(); T.toast = { s: inGarden() ? L('Tap the booth to feed her') : L('Tap the tree to feed her'), life: 1.4 }; } });
  MIR = false;
}
function drawOrchard() {
  BTN = []; MIR = false;
  drawWorld(); drawHud(); drawRunButton();
  if (OPEN.shop()) drawShop(); else drawWelcome();
  drawTabBar('play');
  drawToast(runBtnY() - 84);
  if (T.banner) { const bn = T.banner, k = still() ? 1 : 0.8 + 0.2 * easeOutBack(Math.min(1, (2 - Math.min(2, bn.life)) / 0.22)); ctx.save(); ctx.globalAlpha = Math.min(1, bn.life / 0.4);
    local(W / 2, SAFE.t + 250, k, () => { panel(-300, -48, 600, 96, 34, C.paper, bn.c, 5); fitText(bn.s, 0, 1, 36, 550, bn.c); }); ctx.restore(); }
}
function drawWelcome() { // before the first run there is no shop, only what to do
  const y = shopTop(), h = tabTop() - y - 10, cy = y + h / 2; MIR = isRtl();
  panel(14, y, W - 28, h, 32, 'rgba(255,250,240,0.96)');
  picC(S.appetite >= appetiteNeed() ? 'snacklet-spin' : 'snacklet', 140, cy, 200, 200, wave(2, 0.05));
  const lines = S.appetite >= appetiteNeed() ? [L('She is ready!'), L('Press the gold button'), L('to start your first run.')] : [L('Sera is hungry.'), L('Tap the tree to shake'), L('some apples loose.')];
  fitText(lines[0], 268, cy - 52, 42, 410, C.pinkDark, 'left');
  fitText(lines[1], 268, cy + 4, 30, 410, C.ink, 'left', 'normal'); fitText(lines[2], 268, cy + 44, 30, 410, C.ink, 'left', 'normal');
  MIR = false;
}
// the shop's tabs: Upgrades and Helpers, and from the clinic on, Clinic for its upgrades
const shopTabs = () => [['up', L('Upgrades')], ...(S.loop >= CL(1) ? [['clinic', L('Clinic')]] : []), ...(S.loop >= GA(0) ? [['garden', L('Garden')]] : []), ['help', L('Helpers')]];
const tabRows = id => (id === 'up' ? UPGRADES : id === 'clinic' ? CLINIC_UPS : id === 'garden' ? GARDEN_UPS : HELPERS);
const canBuy = it => it.loop <= S.loop && (it.rate || it.team ? !(it.team ? !teamList().length : stackFull(it)) && S.apples >= helpPrice(it) : S.up[it.id] < it.max() && S.apples >= upPrice(it));
function drawShop() {
  const top = shopTop(), h = tabTop() - top - 10; MIR = isRtl();
  panel(14, top, W - 28, h, 32, 'rgba(255,250,240,0.97)');
  const tabs = shopTabs(); if (!tabs.some(x => x[0] === T.tab)) T.tab = 'up';
  const team = HELPERS.find(x => x.team), right = T.tab === 'help' ? (team.loop <= S.loop ? 'team' : '') : 'mode', rw = right ? 140 : 0, tw = (W - 52 - rw - (tabs.length - 1) * 6 - (right ? 8 : 0)) / tabs.length;
  tabs.forEach(([id, name], i) => {
    const x = 26 + i * (tw + 6), on = T.tab === id;
    panel(x, top + 12, tw, 58, 29, on ? C.green : C.cream, C.ink, 3, false);
    fitText(name, x + tw / 2, top + 42, 25, tw - 20, on ? C.paper : C.ink, 'center', 'bold', on ? C.ink : null);
    if (!on && tabRows(id).some(canBuy)) { ctx.fillStyle = C.red; ctx.strokeStyle = C.paper; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx(x + tw - 10), top + 16, 9, 0, 7); ctx.fill(); ctx.stroke(); }
    button('shop-' + id, x, top, tw, 80, () => { T.tab = id; sfx.tap(); });
  });
  const rx = W - 26 - rw;
  if (right === 'mode') { panel(rx, top + 12, rw, 58, 29, S.buyMode === 1 ? C.paper : C.gold, C.ink, 3, false); fitText(S.buyMode === 1 ? L('Buy 1') : S.buyMode === 10 ? L('Buy 10') : L('Buy max'), rx + rw / 2, top + 42, 23, rw - 18, C.ink); button('buy-mode', rx, top, rw, 80, () => { S.buyMode = S.buyMode === 1 ? 10 : S.buyMode === 10 ? 0 : 1; sfx.tap(); save(); }); }
  if (right === 'team') { const busy = !teamList().length, price = helpPrice(team), can = !busy && S.apples >= price; panel(rx, top + 12, rw, 58, 22, can ? C.gold : C.cream, C.ink, 3, false); fitText(L('Call all'), rx + rw / 2, top + 28, 20, rw - 16, C.ink); fitText(busy ? L('busy') : fmt(price), rx + rw / 2, top + 54, 20, rw - 16, C.soft); button('buy-team', rx, top, rw, 80, () => buyHelper(team), { repeat: true }); }
  // two columns of cards; the whole card is the buy button
  const rows = tabRows(T.tab).filter(it => !it.team && it.loop <= S.loop + 1), nr = Math.max(2, Math.ceil(rows.length / 2)), gap = 10, y0 = top + 82;
  const cw = (W - 52 - gap) / 2, ch = Math.min(150, (h - 82 - 12 - gap * (nr - 1)) / nr);
  rows.forEach((it, i) => drawShopCard(it, 26 + (i % 2) * (cw + gap), y0 + Math.floor(i / 2) * (ch + gap), cw, ch));
  MIR = false;
}
function drawShopCard(it, x, y, w, h) {
  const locked = it.loop > S.loop, isUp = T.tab !== 'help', lvl = isUp ? S.up[it.id] : S.helpers[it.id], maxed = isUp && lvl >= it.max();
  const wb = !isUp && T.bursts[it.id], fullStack = !isUp && stackFull(it), price = isUp ? upPrice(it) : helpPrice(it), can = !locked && canBuy(it), id = 'buy-' + it.id;
  const on = press && press.id === id && (press.held || press.life > 0) && can, dy = on ? 4 : 0, fl = Math.min(1, (T.flash[it.id] || 0) / 0.35);
  if (can) panel(x, y + 6, w, h - 6, 24, '#86a068', C.ink, 3, false);
  panel(x, y + dy, w, h - (can ? 6 : 0), 24, locked ? '#efe9dc' : can ? '#e3efd0' : C.paper, locked ? C.grey : C.ink, 3, false);
  if (!can && !locked && !maxed && !fullStack) bar(x + 2, y + 2, w - 4, h - 4, 22, S.apples / price, 'rgba(157,181,127,0.22)');
  if (fl > 0) { ctx.save(); ctx.globalAlpha = fl * 0.6; panel(x, y + dy, w, h - 6, 24, C.gold, null, 0, false); ctx.restore(); }
  const cy = y + dy + (h - (can ? 6 : 0)) / 2, tx = x + 88, mw = w - 100, is = Math.min(72, h * 0.72);
  ctx.save(); if (locked) ctx.globalAlpha = 0.35; picC(it.icon, x + 46, cy, is * (1 + fl * 0.15), is * (1 + fl * 0.15)); ctx.restore();
  if (locked) { fitText(L(it.name), tx, cy - 14, 23, mw, C.soft, 'left'); fitText(L('After check-up {n}', { n: it.loop - 1 }), tx, cy + 16, 18, mw, C.soft, 'left', 'normal'); return; }
  const g = Math.min(31, h * 0.3), badge = isUp ? (lvl > 0 ? String(lvl) : '') : lvl > 0 ? String(helperLevel(it) + 1) : '';
  fitText(L(it.name), tx, cy - g, 23, mw - (badge ? 44 : 0), C.ink, 'left');
  if (badge) { const bw = Math.max(34, 18 + badge.length * 12); panel(x + w - bw - 10, cy - g - 15, bw, 29, 14, C.cream, null, 0, false); fitText(badge, x + w - bw / 2 - 10, cy - g + 1, 19, bw - 8, C.soft); }
  const eff = isUp ? it.effect() : wb ? L('Working x{n}', { n: wb.layers }) : L('+{n} a second', { n: fmt((it.id === 'crew' ? tune.crew_rate : it.rate()) * helperPower(it) * tapValue()) });
  (isUp ? fitText : fitLiveText)(eff, tx, cy, 18, mw, wb ? C.pinkDark : C.soft, 'left', 'normal');
  if (maxed) { iconAt('check', tx + 12, cy + g, 24, C.greenDark); fitText(L('Complete'), tx + 30, cy + g, 21, mw - 30, C.greenDark, 'left'); return; }
  if (fullStack) { panel(tx, cy + g - 8, mw, 16, 8, C.cream, null, 0, false); bar(tx, cy + g - 8, mw, 16, 8, wb.left / wb.total, C.pink); }
  else {
    picC('apple', tx + 13, cy + g, 28, 28); fitText(fmt(price), tx + 32, cy + g + 1, 26, mw - 90, can ? C.greenDark : C.soft, 'left');
    const nb = isUp ? bulkCount(it) : 0; if (nb > 1) fitText('+' + nb, x + w - 14, cy + g + 1, 21, 70, C.goldDark, 'right');
    else if (wb) bar(x + w - 74, cy + g - 5, 60, 10, 5, wb.left / wb.total, C.pink);
  }
  button(id, x, y, w, h, () => (isUp ? buyUpgrade(it) : buyHelper(it)), { repeat: true });
}
