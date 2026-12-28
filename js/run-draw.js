'use strict';
// ---- Run drawing --------------------------------------------------------------------------
const AP = 2.9;
function appleCanvas(eaten, food = 'apple') {
  const key = food + ':' + eaten.map(Number).join('');
  if (appleCache.has(key)) return appleCache.get(key);
  const n = Math.round(Math.sqrt(eaten.length)), Rz = 2, cs = CELL * Rz;
  const size = Math.round(AP * (n / 2) * cs), oc = document.createElement('canvas');
  oc.width = oc.height = size; const g = oc.getContext('2d');
  const im = IMG[food] || IMG.apple, f = food === 'apple' || food === 'golden-apple' ? 1 : tune.patient_scale;
  if (ready(im)) g.drawImage(im, size * (1 - f) / 2, size * (1 - f) / 2, size * f, size * f);
  else { g.fillStyle = C.red; g.beginPath(); g.arc(size / 2, size / 2, size * 0.33, 0, 7); g.fill(); }
  const c0 = size / 2, c1 = size / 2 + size * 0.02, ox = c0 - n / 2 * cs, oy = c1 - n / 2 * cs, far = size * 2;
  const at = (i, j) => i >= 0 && j >= 0 && i < n && j < n && eaten[j * n + i];
  const bitePath = grow => {
    const p = new Path2D(), ins = cs * 0.087 - grow, r = cs * 0.145 + grow, ov = cs * 0.06;
    const teethV = (x, ya, yb) => { for (let k = 0; k <= 4; k++) { const yy = ya + (yb - ya) * k / 4; p.moveTo(x + r, yy); p.arc(x, yy, r, 0, Math.PI * 2); } };
    const teethH = (y, xa, xb) => { for (let k = 0; k <= 4; k++) { const xx = xa + (xb - xa) * k / 4; p.moveTo(xx + r, y); p.arc(xx, y, r, 0, Math.PI * 2); } };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (!eaten[j * n + i]) continue;
      const L = ox + i * cs, Rr = L + cs, Tp = oy + j * cs, B = Tp + cs;
      const x0 = i === 0 ? -far : at(i - 1, j) ? L - ov : L + ins, x1 = i === n - 1 ? far : at(i + 1, j) ? Rr + ov : Rr - ins;
      const y0 = j === 0 ? -far : at(i, j - 1) ? Tp - ov : Tp + ins, y1 = j === n - 1 ? far : at(i, j + 1) ? B + ov : B - ins;
      p.rect(x0, y0, x1 - x0, y1 - y0);
      const ya = j === 0 ? Tp - cs * 0.3 : Tp, yb = j === n - 1 ? B + cs * 0.3 : B, xa = i === 0 ? L - cs * 0.3 : L, xb = i === n - 1 ? Rr + cs * 0.3 : Rr;
      if (i > 0 && !at(i - 1, j)) teethV(x0, ya, yb);
      if (i < n - 1 && !at(i + 1, j)) teethV(x1, ya, yb);
      if (j > 0 && !at(i, j - 1)) teethH(y0, xa, xb);
      if (j < n - 1 && !at(i, j + 1)) teethH(y1, xa, xb);
    }
    return p;
  };
  if (eaten.some(Boolean)) {
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = C.fleshEdge; g.fill(bitePath(cs * 0.1)); g.fillStyle = C.flesh; g.fill(bitePath(cs * 0.064)); g.restore();
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(bitePath(0)); g.restore();
  }
  appleCache.set(key, oc);
  if (appleCache.size > 24) appleCache.delete(appleCache.keys().next().value);
  return oc;
}
function drawAppleAt(x, y, eaten, scale = 1, food = 'apple') {
  const k = Math.sqrt(eaten.length) / 2, s = AP * CELL * scale * k;
  ctx.fillStyle = 'rgba(90,53,39,0.16)';
  ctx.beginPath(); ctx.ellipse(x, y + CELL * 0.95 * scale * k, CELL * 0.85 * scale * k, CELL * 0.22 * scale * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(appleCanvas(eaten, food), x - s / 2, y - s / 2 - CELL * 0.12 * scale * k, s, s);
}
const HEAD = { sx: 38, sy: 286, sw: 226, sh: 192, cx: 128, cy: 97, h: 178 };
// Cached clean base head canvas + per-skin live pixel-exact recolor cache (keeps pink flowers, brows & dark ink 100% intact!)
let SERA_HEAD_BASE = null;
const SERA_HEAD_SKINS = new Map();
function getSeraHeadBase(skinId = (S && S.equip && S.equip.skin) || 'meadow') {
  if (!SERA_HEAD_BASE) {
    if (!ready(IMG['sera-top'])) return null;
    try {
      const oc = document.createElement('canvas');
      oc.width = HEAD.sw; oc.height = HEAD.sh;
      const g = oc.getContext('2d');
      g.drawImage(IMG['sera-top'], HEAD.sx, HEAD.sy, HEAD.sw, HEAD.sh, 0, 0, HEAD.sw, HEAD.sh);
      g.clearRect(0, 72, 39, 50);
      g.fillStyle = '#9eb882';
      for (const [ey, tipY] of [[61, 45], [134, 150]]) {
        g.beginPath(); g.ellipse(110, ey, 20, 19.5, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(121, tipY, 10, 8, 0, 0, Math.PI * 2); g.fill();
      }
      SERA_HEAD_BASE = oc;
    } catch (e) { return null; }
  }
  if (!skinId || skinId === 'meadow') return SERA_HEAD_BASE;
  if (SERA_HEAD_SKINS.has(skinId)) return SERA_HEAD_SKINS.get(skinId);
  const sd = getSkinDef(skinId);
  try {
    const oc = document.createElement('canvas');
    oc.width = HEAD.sw; oc.height = HEAD.sh;
    const g = oc.getContext('2d');
    g.drawImage(SERA_HEAD_BASE, 0, 0);
    const idata = g.getImageData(0, 0, HEAD.sw, HEAD.sh);
    const d = idata.data, [tr, tg, tb] = sd.head;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gr = d[i + 1], b = d[i + 2], a = d[i + 3];
      // Match strictly Sera's sage-green skin pixels (leaving pink flowers, cream brows & dark brown ink untouched!)
      if (a > 120 && gr > r + 6 && gr > b + 12) {
        const lum = gr / 184;
        d[i] = Math.min(255, Math.round(tr * lum));
        d[i + 1] = Math.min(255, Math.round(tg * lum));
        d[i + 2] = Math.min(255, Math.round(tb * lum));
      }
    }
    g.putImageData(idata, 0, 0);
    SERA_HEAD_SKINS.set(skinId, oc);
    return oc;
  } catch (e) { return SERA_HEAD_BASE; }
}
function drawSeraHat(hatId, animT, dead, happy) {
  if (!hatId || hatId === 'none') return;
  ctx.save();
  ctx.strokeStyle = '#4b2c15'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (hatId === 'sprout') {
    const wag = Math.sin(animT * 5.2) * 0.14;
    ctx.translate(158, 97); ctx.rotate(wag);
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(10, 0, 22, 0); ctx.stroke();
    ctx.fillStyle = '#8ec957'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(22, -16, 12, 19, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a9db70';
    ctx.beginPath(); ctx.ellipse(24, 15, 11, 17, 0.48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (hatId === 'beret') {
    ctx.translate(172, 95); ctx.rotate(0.18);
    ctx.fillStyle = '#c94f6d'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 28, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#df6f8b';
    ctx.beginPath(); ctx.ellipse(-7, -8, 13, 18, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(35, -4); ctx.stroke();
  } else if (hatId === 'mirror') {
    // Carus's clinical headband + shiny reflective silver mirror perched above Sera's eyes!
    ctx.strokeStyle = '#e8eff4'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(136, 46); ctx.quadraticCurveTo(148, 97, 136, 148); ctx.stroke();
    ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(132, 46); ctx.quadraticCurveTo(144, 97, 132, 148); ctx.stroke();
    ctx.translate(128, 97);
    ctx.fillStyle = '#d8ebf5'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-7, -8); ctx.lineTo(4, 3); ctx.stroke();
    ctx.fillStyle = '#4b2c15'; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
  } else if (hatId === 'shades') {
    // Stylish sunlit sunglasses — slide slightly forward on crash/happy so her expressions still peek!
    const slip = dead ? -10 : happy ? -6 : 0;
    ctx.translate(104 + slip, 97);
    ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke();
    for (const sy of [-36, 36]) {
      ctx.save(); ctx.translate(0, sy);
      ctx.fillStyle = 'rgba(54,32,22,0.88)'; ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 4;
      roundRect(-13, -18, 26, 36, 9); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,244,214,0.75)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(6, 2); ctx.stroke();
      ctx.restore();
    }
  } else if (hatId === 'crown') {
    ctx.translate(166, 97);
    ctx.fillStyle = '#f3c64d'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-14, -26); ctx.lineTo(18, -32); ctx.lineTo(6, -12);
    ctx.lineTo(24, 0); ctx.lineTo(6, 12); ctx.lineTo(18, 32);
    ctx.lineTo(-14, 26); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Ruby jewel center + golden pearls
    ctx.fillStyle = '#e04f7b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(2, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff4c2';
    for (const [px, py] of [[18, -32], [24, 0], [18, 32]]) { ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  } else if (hatId === 'wizard') {
    ctx.translate(172, 97);
    ctx.fillStyle = '#7355a6'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(-6, 0, 22, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8b6bc2';
    ctx.beginPath(); ctx.moveTo(-8, -26); ctx.quadraticCurveTo(22, -16, 46, -8); ctx.quadraticCurveTo(20, 14, -8, 26); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Golden band + tiny stars
    ctx.strokeStyle = '#f3c64d'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-6, -24); ctx.quadraticCurveTo(1, 0, -6, 24); ctx.stroke();
    ctx.fillStyle = '#fff4c2';
    for (const [sx, sy] of [[14, -8], [26, 2], [8, 12]]) { ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI * 2); ctx.fill(); }
  }
  else if (hatId === 'straw') {
    ctx.translate(166, 97); ctx.fillStyle = '#ecc877'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 36, 54, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,104,42,0.45)'; ctx.lineWidth = 2.5; for (const q of [0.62, 0.82]) { ctx.beginPath(); ctx.ellipse(0, 0, 36 * q, 54 * q, 0, 0, 7); ctx.stroke(); }
    ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 4; ctx.fillStyle = '#c94f6d'; ctx.beginPath(); ctx.ellipse(3, 0, 20, 29, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6dc98'; ctx.beginPath(); ctx.ellipse(6, 0, 15, 22, 0, 0, 7); ctx.fill(); ctx.stroke();
  } else if (hatId === 'scarf') {
    ctx.translate(190, 97); ctx.lineWidth = 4.5;
    ctx.fillStyle = '#c0506a'; ctx.save(); ctx.translate(14, 34); ctx.rotate(0.5 + Math.sin(animT * 3) * 0.08); roundRect(-10, 0, 21, 44, 6); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffe3ea'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-7, 14); ctx.lineTo(8, 14); ctx.moveTo(-7, 30); ctx.lineTo(8, 30); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 4.5; ctx.fillStyle = '#d9657f'; roundRect(-14, -50, 28, 100, 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffe3ea'; ctx.lineWidth = 6; for (const q of [-30, -10, 10, 30]) { ctx.beginPath(); ctx.moveTo(-9, q); ctx.lineTo(9, q); ctx.stroke(); }
  } else if (hatId === 'halo') {
    ctx.translate(150, 97); ctx.lineWidth = 9; ctx.strokeStyle = '#6f8f4e'; ctx.beginPath(); ctx.ellipse(0, 0, 28, 42, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#4b2c15';
    ['#f7b7d2', '#fff4c2', '#c7a4e8', '#f7b7d2', '#fff4c2', '#c7a4e8', '#f7b7d2', '#fff4c2'].forEach((c, i) => { const a = i * Math.PI / 4 + 0.2, px = Math.cos(a) * 28, py = Math.sin(a) * 42; ctx.fillStyle = c; ctx.lineWidth = 2.6; ctx.beginPath(); for (let p = 0; p < 5; p++) { const b = p * 1.2566 + i; ctx.moveTo(px + Math.cos(b) * 7 + 6, py + Math.sin(b) * 7); ctx.arc(px + Math.cos(b) * 7, py + Math.sin(b) * 7, 6, 0, 7); } ctx.stroke(); ctx.fill(); ctx.fillStyle = '#f3c64d'; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, 7); ctx.fill(); });
  } else if (hatId === 'laurel') {
    ctx.translate(150, 97); ctx.lineWidth = 3;
    for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const a = d * (0.35 + i * 0.4), px = Math.cos(a) * 32, py = Math.sin(a) * 46; ctx.save(); ctx.translate(px, py); ctx.rotate(a + d * 1.9); ctx.fillStyle = i % 2 ? '#e2b13c' : '#f3c64d'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
}
function spawnTrailMote(list, x, y, trailId) {
  const td = getTrailDef(trailId);
  if (!td || td.id === 'none' || !td.colors) return;
  const col = td.colors[Math.floor(fxr() * td.colors.length)];
  list.push({ x: x + (fxr() - 0.5) * 14, y: y + (fxr() - 0.5) * 14, vx: (fxr() - 0.5) * 28, vy: -12 - fxr() * 20, life: 0.65, total: 0.65, r: 5 + fxr() * 4, c: col, shape: td.shape, rot: fxr() * 6 });
  if (list.length > 36) list.shift();
}
function updateTrailMotes(list, dt) {
  for (const m of list) { m.life -= dt; m.x += m.vx * dt; m.y += m.vy * dt; m.rot += dt * 3; }
  return list.filter(m => m.life > 0);
}
function drawTrailMotes(list) {
  for (const m of list) {
    const a = Math.min(1, m.life / 0.35);
    ctx.save(); ctx.globalAlpha = a * 0.85; ctx.translate(m.x, m.y); ctx.rotate(m.rot);
    ctx.fillStyle = m.c; ctx.strokeStyle = 'rgba(75,44,21,0.55)'; ctx.lineWidth = 1.4;
    if (m.shape === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4, r = i % 2 === 0 ? m.r * 1.15 : m.r * 0.45; if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r); else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (m.shape === 'heart') {
      const r = m.r * 0.85;
      ctx.beginPath(); ctx.moveTo(0, r * 0.85); ctx.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.8, -r * 1.2, 0, -r * 0.35); ctx.bezierCurveTo(r * 0.8, -r * 1.2, r * 1.4, -r * 0.1, 0, r * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (m.shape === 'bubble') {
      ctx.globalAlpha *= 0.8; ctx.beginPath(); ctx.arc(0, 0, m.r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-m.r * 0.35, -m.r * 0.35, m.r * 0.25, 0, 7); ctx.fill();
    } else if (m.shape === 'note') {
      ctx.rotate(-m.rot + Math.sin(m.rot) * 0.3); const r = m.r; ctx.beginPath(); ctx.ellipse(-r * 0.4, r * 0.8, r * 0.6, r * 0.45, -0.3, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = m.c; ctx.lineWidth = r * 0.3; ctx.beginPath(); ctx.moveTo(r * 0.1, r * 0.7); ctx.lineTo(r * 0.1, -r); ctx.lineTo(r * 0.9, -r * 0.6); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(0, 0, m.r * 1.1, m.r * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}
// #1 Google Snake Corner-Pinned Interpolation: middle joints stay pinned on tile centers (zero diagonal corner cutting!)
// Returns { pts, jumps } where jumps marks wrap/portal discontinuities so Borderless/Portals never streak across the board!
function snakePoints() {
  const n = R.body.length;
  if (n < 2) return { pts: R.body.map(c => [rcx(c[0]), rcy(c[1])]), jumps: new Set() };
  const sp = runSpeed();
  const frozen = R.dead > 0 || R.waitingInput || R.ready > 0 || R.revive > 0 || R.coyote > 0;
  const f = frozen ? 1 : Math.min(1, Math.max(0, R.moveT * sp + ALPHA * STEP * sp));
  const p0 = R.prev[0] || R.body[0], b0 = R.body[0];
  const headJump = Math.abs(b0[0] - p0[0]) > 1 || Math.abs(b0[1] - p0[1]) > 1;
  const pts = [], grid = [];
  // Head glides smoothly from prev[0] -> body[0] (or snaps cleanly on wrap/portal jump)
  if (headJump || frozen) { pts.push([rcx(b0[0]), rcy(b0[1])]); grid.push(b0); }
  else { pts.push([rcx(p0[0] + (b0[0] - p0[0]) * f), rcy(p0[1] + (b0[1] - p0[1]) * f)]); grid.push(b0); }
  // Interior joints pinned squarely at tile centers!
  for (let i = 1; i < n; i++) { pts.push([rcx(R.body[i][0]), rcy(R.body[i][1])]); grid.push(R.body[i]); }
  // Trailing tail glides smoothly from prev[last] -> body[last] on non-growth ticks (held stationary on growth ticks!)
  if (!frozen && !R.grewThisTick && f < 0.999) {
    const pLast = R.prev[R.prev.length - 1], bLast = R.body[n - 1];
    if (pLast && (pLast[0] !== bLast[0] || pLast[1] !== bLast[1]) && Math.abs(bLast[0] - pLast[0]) <= 1 && Math.abs(bLast[1] - pLast[1]) <= 1) {
      pts.push([rcx(pLast[0] + (bLast[0] - pLast[0]) * f), rcy(pLast[1] + (bLast[1] - pLast[1]) * f)]);
      grid.push(pLast);
    }
  }
  const jumps = new Set();
  for (let i = 1; i < grid.length; i++) {
    if (Math.abs(grid[i][0] - grid[i - 1][0]) > 1 || Math.abs(grid[i][1] - grid[i - 1][1]) > 1) jumps.add(i);
  }
  return { pts, jumps };
}
// Color helper for head-to-tail subtle shade gradient across all 7 Wardrobe Skins (including live Pastel Rainbow!)
function seraGreenAt(t, skinDef = getSkinDef()) {
  if (skinDef.rainbow) {
    const hue = ((t * 210 - ((R ? R.t : T.t) || 0) * 140) % 360 + 360) % 360;
    return `hsl(${Math.round(hue)}, 72%, 72%)`;
  }
  const [r0, g0, b0] = skinDef.body0, [r1, g1, b1] = skinDef.body1;
  return `rgb(${Math.round(r0 + (r1 - r0) * t)},${Math.round(g0 + (g1 - g0) * t)},${Math.round(b0 + (b1 - b0) * t)})`;
}
function drawSera(data, headAngle, chomp = 0, cosOpt = null) {
  const pts = data.pts || data, jumps = data.jumps || new Set();
  if (pts.length < 2) return;
  const skinDef = getSkinDef((cosOpt && cosOpt.skin) || (S.equip && S.equip.skin) || 'meadow');
  const hatId = (cosOpt && cosOpt.hat !== undefined) ? cosOpt.hat : ((S.equip && S.equip.hat) || 'none');
  const n = pts.length, wMax = CELL * 0.72, cheeseOn = !cosOpt && hasMut('cheese'), dead = !cosOpt && R && R.dead > 0;
  // Silky smooth continuous tail taper (zero abrupt joint pinches!) + traveling Swallow Gulp Bulge (#3)!
  const widthAt = i => {
    const t = i / Math.max(1, n - 1);
    let w = wMax * (1 - 0.36 * Math.pow(t, 2.2));
    if (!cosOpt && R && R.gulps && R.gulps.length) {
      for (const gl of R.gulps) {
        const d = Math.abs(i - gl.pos);
        if (d < 1.3) w += wMax * 0.18 * Math.cos((d / 1.3) * Math.PI * 0.5) * Math.min(1, gl.life / 0.25);
      }
    }
    return w;
  };
  const segSkippable = i => cheeseOn && i >= 2 && i < n - 1 && i % 2 === 0;
  // Sub-stepped smooth tube stroke: eliminates discrete width cliffs at joints while respecting Borderless/Portal jumps & Cheese gaps!
  const strokeBody = (wAdd, wScale, ox = 0, oy = 0, gradMode = false) => {
    for (let i = n - 1; i >= 1; i--) {
      if (jumps.has(i)) continue;
      if (segSkippable(i)) continue;
      const w0 = widthAt(i), w1 = widthAt(i - 1);
      const x0 = pts[i][0] + ox, y0 = pts[i][1] + oy, x1 = pts[i - 1][0] + ox, y1 = pts[i - 1][1] + oy;
      if (Math.abs(w0 - w1) > 1.2) {
        const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
        if (gradMode) ctx.strokeStyle = seraGreenAt(i / Math.max(1, n - 1), skinDef);
        ctx.lineWidth = (w0 * 0.75 + w1 * 0.25) * wScale + wAdd;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.stroke();
        if (gradMode) ctx.strokeStyle = seraGreenAt((i - 0.5) / Math.max(1, n - 1), skinDef);
        ctx.lineWidth = (w0 * 0.25 + w1 * 0.75) * wScale + wAdd;
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(x1, y1); ctx.stroke();
      } else {
        ctx.lineWidth = (w0 + w1) * 0.5 * wScale + wAdd;
        if (gradMode) ctx.strokeStyle = seraGreenAt((i - 0.5) / Math.max(1, n - 1), skinDef);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }
  };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Contact shadow
  ctx.strokeStyle = 'rgba(90,53,39,0.16)'; strokeBody(0, 1, 3, 5);
  // Tail rattle
  const [tx, ty] = pts[n - 1], [ux, uy] = pts[n - 2];
  if (!jumps.has(n - 1)) {
    let ta = Math.atan2(ty - uy, tx - ux); if (tx === ux && ty === uy) ta = Math.atan2(pts[0][1] - ty, pts[0][0] - tx) + Math.PI;
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(ta); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink;
    const rw = widthAt(n - 1);
    [[rw * 0.25, rw * 0.62], [rw * 0.75, rw * 0.5], [rw * 1.15, rw * 0.38], [rw * 1.45, rw * 0.24]].forEach(([x, r]) => { ctx.fillStyle = C.cream; ctx.beginPath(); ctx.ellipse(x, 0, r * 0.62, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    ctx.restore();
  }
  // Cheese pass-through gap halos (so players immediately see which segments they can weave through!)
  if (cheeseOn) {
    ctx.save();
    for (let i = 2; i < n - 1; i += 2) {
      if (jumps.has(i)) continue;
      const mx = (pts[i][0] + pts[i - 1][0]) * 0.5, my = (pts[i][1] + pts[i - 1][1]) * 0.5;
      ctx.strokeStyle = 'rgba(243,198,77,0.7)'; ctx.lineWidth = 2.5; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(mx, my, widthAt(i) * 0.36, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.setLineDash([]); ctx.restore();
  }
  // Ink outline -> head-to-tail skin-shaded body -> belly highlight -> subtle scales
  ctx.strokeStyle = C.ink; strokeBody(6, 1);
  strokeBody(0, 1, 0, 0, true);
  ctx.strokeStyle = skinDef.belly; strokeBody(0, 0.28);
  ctx.fillStyle = skinDef.dot;
  for (let i = 2; i < n - 1; i += 2) { if (segSkippable(i)) continue; const [x, y] = pts[i]; ctx.beginPath(); ctx.arc(x, y, widthAt(i) * 0.09, 0, Math.PI * 2); ctx.fill(); }
  // Head with all 6 Google Snake micro-expressions + equipped Skin & Hat!
  const animT = cosOpt ? T.t : R.t;
  const recoil = dead ? Math.sin(Math.min(1, R.dead / 0.24) * Math.PI * 0.85) * CELL * 0.24 : 0;
  const hx = pts[0][0] - Math.cos(headAngle) * recoil;
  const hy = pts[0][1] - Math.sin(headAngle) * recoil;
  // Find nearest snack for real-time eye tracking + proximity anticipation!
  let nearDist = Infinity, targetX = hx + Math.cos(headAngle) * CELL * 4, targetY = hy + Math.sin(headAngle) * CELL * 4;
  if (cosOpt) {
    targetX = hx + Math.cos(headAngle + Math.sin(animT * 1.4) * 0.55) * CELL * 3;
    targetY = hy + Math.sin(headAngle + Math.sin(animT * 1.4) * 0.55) * CELL * 3;
  } else {
    const foods = R.portalApple ? [R.apple, R.portalApple] : [R.apple];
    for (const fa of foods) {
      if (!fa) continue;
      const fx = R.bx + (fa.x + fa.n / 2) * CELL, fy = R.by + (fa.y + fa.n / 2) * CELL;
      const d = Math.hypot(fx - hx, fy - hy);
      if (d < nearDist) { nearDist = d; targetX = fx; targetY = fy; }
    }
  }
  const nearAmt = (!dead && !cosOpt && nearDist < CELL * 3.0) ? Math.max(0, Math.min(1, 1 - (nearDist - CELL * 1.1) / (CELL * 1.9))) : 0;
  const happy = !dead && (cosOpt ? (cosOpt.happyT > 0) : ((R.happyT || 0) > 0));
  const panic = !dead && !cosOpt && R.coyote > 0;
  // Organic blinking (~120ms every 3.4s when calm)
  const bPhase = animT % 3.4;
  const blinkAmt = (!dead && !happy && !panic && nearAmt < 0.45 && bPhase > 3.26) ? Math.sin(((bPhase - 3.26) / 0.14) * Math.PI) : 0;
  // Forked tongue flick: subtle periodic flick in IDLE_READY / Wardrobe preview, eager flick when approaching a snack!
  const idleFlick = (cosOpt || R.waitingInput) && ((animT % 2.9) < 0.24);
  const nearFlick = !dead && !cosOpt && !R.waitingInput && !happy && nearDist <= CELL * 2.8 && ((animT % 0.56) < 0.36);
  const tongueAmt = idleFlick ? Math.sin(((animT % 2.9) / 0.24) * Math.PI) : nearFlick ? (0.65 + 0.35 * nearAmt) : 0;
  const breath = (cosOpt || R.waitingInput) ? 1 + Math.sin(animT * 4.2) * 0.035 : 1;
  const bulge = (1 + (chomp > 0 ? Math.sin((chomp / 0.2) * Math.PI) * 0.16 : 0)) * breath;
  const k = (CELL * 1.5 / HEAD.h) * bulge;
  const relAngle = Math.atan2(targetY - hy, targetX - hx) - (headAngle + Math.PI);
  const headBase = getSeraHeadBase(skinDef.id);
  ctx.save();
  ctx.translate(hx, hy); ctx.rotate(headAngle + Math.PI);
  if (dead) ctx.scale(0.92, 1.08); // playful comical bonk squish!
  // Work directly in 226x192 crop coordinates scaled by k so every line matches @rine._.ishere's exact ink weight!
  ctx.save();
  ctx.scale(k, k);
  ctx.translate(-HEAD.cx, -HEAD.cy);
  // 1) Animated crimson forked tongue (drawn cleanly UNDER the snout border at x=41 so zero seam & zero double-tongue!)
  if (tongueAmt > 0.05 && !dead) {
    const tLen = (32 + nearAmt * 12) * tongueAmt;
    const wig = Math.sin(animT * 36) * 5.5;
    ctx.save();
    ctx.fillStyle = '#9f4b46'; ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 4.5; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(43, 91);
    ctx.quadraticCurveTo(41 - tLen * 0.5, 92 + wig * 0.3, 41 - tLen, 85 + wig);
    ctx.lineTo(41 - tLen * 0.72, 97 + wig * 0.5);
    ctx.lineTo(41 - tLen, 109 + wig);
    ctx.quadraticCurveTo(41 - tLen * 0.5, 102 + wig * 0.3, 43, 103);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // 2) Draw clean base head (@rine._.ishere's exact silhouette, pink flowers, cream brows, nostrils)
  if (headBase) ctx.drawImage(headBase, 0, 0);
  else if (ready(IMG['sera-top'])) ctx.drawImage(IMG['sera-top'], HEAD.sx, HEAD.sy, HEAD.sw, HEAD.sh, 0, 0, HEAD.sw, HEAD.sh);
  // 3) Rosy storybook cheek blushes cleanly nested inside her cheeks (softly warming near snacks, bright on Happy Chomp!)
  const blushAlpha = happy ? 0.78 : nearAmt > 0.25 ? nearAmt * 0.48 : 0;
  if (blushAlpha > 0.02 && !dead) {
    ctx.save(); ctx.globalAlpha = blushAlpha; ctx.fillStyle = '#df8b82';
    ctx.beginPath(); ctx.ellipse(90, 56, 6.2, 10.5, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(90, 139, 6.2, 10.5, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // 4) Live Animated Eyes (exact positions: top (110, 61), bottom (110, 134))
  if (headBase) {
    for (const side of [-1, 1]) {
      const ex = 110, ey = side < 0 ? 61 : 134;
      ctx.save(); ctx.translate(ex, ey);
      if (dead) {
        // Comical bonk X-eyes inside pale cream sockets!
        ctx.fillStyle = '#f9efc8'; ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(0, 0, 16, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 5.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(7, 7); ctx.moveTo(7, -7); ctx.lineTo(-7, 7); ctx.stroke();
      } else if (happy) {
        // Joyful storybook happy ^ ^ crescent arcs with seamlessly joined outer lash flick!
        ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(4, 0, 13, Math.PI * 0.68, Math.PI * 1.32);
        ctx.stroke();
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(-2.5, side * 11.2); ctx.lineTo(2.5, side * 16.5); ctx.stroke();
      } else if (blinkAmt > 0.72) {
        // Closed relaxed blink lid
        ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(3, -13); ctx.quadraticCurveTo(9, 0, 3, 13); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4, side * 11.5); ctx.lineTo(11, side * 16.5); ctx.stroke();
      } else {
        // Target-tracking warm amber eyes (widens eagerly with double sparkle near snacks; shrinks pupil in coyote panic!)
        const eyeScale = (1 + nearAmt * 0.13 + (panic ? 0.12 : 0));
        const openX = Math.max(0.22, 1 - blinkAmt * 0.85);
        ctx.scale(openX * eyeScale, eyeScale);
        // Sclera
        ctx.fillStyle = '#f9efc8';
        ctx.beginPath(); ctx.ellipse(0, 0, 16.5, 16, 0, 0, Math.PI * 2); ctx.fill();
        // Clipped moving iris + pupil + sparkle catchlights
        ctx.save();
        ctx.beginPath(); ctx.ellipse(0, 0, 15.5, 15, 0, 0, Math.PI * 2); ctx.clip();
        const travel = panic ? 2.5 : 5.4;
        const px = Math.cos(relAngle) * travel;
        const py = Math.sin(relAngle) * travel;
        const irScale = panic ? 0.62 : (1 + nearAmt * 0.08);
        ctx.fillStyle = '#f1a552'; ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.ellipse(px, py, 10 * irScale, 9.2 * irScale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3b1f12';
        ctx.beginPath(); ctx.arc(px * 1.08, py * 1.08, 4.4 * irScale, 0, Math.PI * 2); ctx.fill();
        // Crisp white catchlight dot (+ second excited sparkle dot when right next to a snack!)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(px - 3.2, py - 3.2, nearAmt > 0.3 ? 3.2 : 2.3, 0, Math.PI * 2); ctx.fill();
        if (nearAmt > 0.45 && !panic) {
          ctx.beginPath(); ctx.arc(px + 3.4, py + 2.8, 1.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        // Signature curved upper-back dark eyelid + lash flick (faithful to @rine._.ishere's drawing!)
        ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(-2, 0, 17, -Math.PI * 0.36, Math.PI * 0.36); ctx.stroke();
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(7, side * 12); ctx.lineTo(15, side * 17); ctx.stroke();
      }
      ctx.restore();
    }
    // Comical light-blue cartoon sweat drop angled naturally beside Sera's temple during Crash or Coyote-Panic!
    if (dead || panic) {
      ctx.save(); ctx.translate(108, 22); ctx.rotate(-0.65);
      ctx.fillStyle = '#8ec3ea'; ctx.strokeStyle = '#4b2c15'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(8.5, 2, 0, 9); ctx.quadraticCurveTo(-8.5, 2, 0, -11); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  // 5) Draw equipped Head Accessory (Sprout, Beret, Doctor Mirror, Shades, Royal Crown, Wizard Hat!)
  drawSeraHat(hatId, animT, dead, happy);
  ctx.restore();
  ctx.restore();
  // Comical orbiting golden dizzy stars above Sera's head on crash!
  if (dead) {
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const ang = R.t * 8 + s * (Math.PI * 2 / 3);
      const sx = hx + Math.cos(ang) * CELL * 0.58;
      const sy = hy - CELL * 0.56 + Math.sin(ang) * CELL * 0.18;
      ctx.fillStyle = C.gold; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let p = 0; p < 8; p++) {
        const a = p * Math.PI / 4, r = p % 2 === 0 ? 8 : 3.5;
        if (p === 0) ctx.moveTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
        else ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
function heart(x, y, r) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, r * 0.95);
  ctx.bezierCurveTo(-r * 1.6, -r * 0.1, -r * 0.9, -r * 1.35, 0, -r * 0.45);
  ctx.bezierCurveTo(r * 0.9, -r * 1.35, r * 1.6, -r * 0.1, 0, r * 0.95); ctx.closePath();
  ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.paper; ctx.fillRect(-r * 0.12, -r * 0.5, r * 0.24, r * 0.8); ctx.fillRect(-r * 0.4, -r * 0.22, r * 0.8, r * 0.24);
  ctx.restore();
}
// Dual-channel colorblind emblem: crisp Heart for Pink, crisp 4-Point Star for Blue (100% readable in grayscale/CVD)
function drawPolarityEmblem(x, y, color, r = 9) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (color === 'pink') {
    ctx.moveTo(0, r * 0.85);
    ctx.bezierCurveTo(-r * 1.4, -r * 0.05, -r * 0.8, -r * 1.2, 0, -r * 0.35);
    ctx.bezierCurveTo(r * 0.8, -r * 1.2, r * 1.4, -r * 0.05, 0, r * 0.85);
  } else {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2, rad = i % 2 === 0 ? r * 1.05 : r * 0.42;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function drawCell(w) { // Storybook-styled Rogue Cell (telegraphing, veiled, armored, dual-polarity + CVD shapes)
  const cx = rcx(w.x), cy = rcy(w.y);
  ctx.save(); ctx.translate(cx, cy);
  if (!w.mature) {
    // Telegraphing early spot (safe; Early Screening makes it bright & clearable!)
    const p = 0.5 + 0.5 * Math.sin(R.t * 10);
    ctx.strokeStyle = S.up.screen > 0 ? C.pinkDark : '#7a3e6b';
    ctx.lineWidth = 3.5; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(0, 0, CELL * (0.36 + p * 0.08), 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = S.up.screen > 0 ? 'rgba(222,139,181,0.35)' : 'rgba(90,40,85,0.28)';
    ctx.beginPath(); ctx.arc(0, 0, CELL * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); return;
  }
  if (w.veiled) ctx.globalAlpha = 0.28 + Math.sin(R.t * 5 + w.x) * 0.08;
  const pulse = 1 + Math.sin(R.t * 5 + w.x * 1.3 + w.y) * 0.06;
  ctx.scale(pulse, pulse);
  // Dual-Polarity outer halo (Pink Rose vs Blue Stache)
  if (w.color) {
    ctx.fillStyle = w.color === 'pink' ? 'rgba(222,139,181,0.48)' : 'rgba(95,159,201,0.48)';
    ctx.beginPath(); ctx.arc(0, 0, CELL * 0.52, 0, Math.PI * 2); ctx.fill();
  }
  // Spiky cell silhouette
  const spikes = w.maxHp > 1 ? 10 : 8, rOut = CELL * (w.maxHp > 1 ? 0.46 : 0.42), rIn = CELL * 0.29;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes + R.t * (w.maxHp > 1 ? 0.5 : 0.3);
    const r = i % 2 === 0 ? rOut : rIn;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = w.hp > 1 ? '#3a1d3d' : (w.color === 'pink' ? '#8c2d5c' : w.color === 'blue' ? '#2c4c7a' : '#5e2b54');
  ctx.fill();
  ctx.lineWidth = w.hp > 1 ? 4 : 3; ctx.strokeStyle = w.hp > 1 ? '#f3c64d' : C.ink; ctx.stroke();
  // Core & dual-channel colorblind shape emblem (Heart for pink, Star for blue)
  if (w.color) {
    drawPolarityEmblem(0, 0, w.color, 9.5);
  } else {
    ctx.fillStyle = '#c0679a';
    ctx.beginPath(); ctx.arc(-4, -4, CELL * 0.12, 0, Math.PI * 2); ctx.fill();
  }
  if (w.maxHp > 1 && w.hp === 1) {
    ctx.strokeStyle = C.paper; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(0, 2); ctx.lineTo(10, -4); ctx.stroke();
  }
  ctx.restore();
}
function drawRun() {
  BTN = []; MIR = false; // the board is never mirrored
  const stage = R.isZen ? 0 : R.isEndless ? endlessStage(R.wave) : 0;
  const runBg = R.isDaily || R.isZen ? 'orchard-bg' : R.isEndless ? ['orchard-bg', 'clinic-bg', 'garden-bg-2', 'garden-bg-3'][stage] : bgKey();
  if (ready(IMG[runBg])) layer('runbg-' + runBg, 0, 0, W, H, () => drawCover(runBg, 0.5)); else clear('#cfe0b1');
  ctx.save();
  if (R.shake > 0 && !still()) { const m = R.shake * 20; ctx.translate(Math.sin(R.t * 90) * m, Math.cos(R.t * 77) * m * 0.6); }
  const bw = R.cols * CELL, bh = R.rows * CELL;
  const boardTheme = R.isDaily || R.isZen ? 'classic' : R.isEndless ? (['classic', 'clinic', 'garden', 'gardenGold'][endlessStage(R.wave)]) : (inGarden() ? (S.loop >= GA(4) ? 'gardenGold' : 'garden') : inClinic() ? 'clinic' : 'classic');
  layer(`board-${boardTheme}-${R.cols}x${R.rows}-${R.by}`, R.bx - 12, R.by - 12, bw + 28, bh + 30, () => {
    const isG = boardTheme === 'garden' || boardTheme === 'gardenGold', isGold = boardTheme === 'gardenGold', isC = boardTheme === 'clinic';
    panel(R.bx - 12, R.by - 12, bw + 24, bh + 24, 22, isGold ? '#ebd28a' : isG ? '#d7be9b' : isC ? '#c4dce8' : '#cfe0b1', C.ink, 4);
    if (isG) {
      // Subtle pink-left / blue-right awareness trim along top outer frame edge
      ctx.save(); ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(222,139,181,0.65)'; ctx.beginPath(); ctx.moveTo(R.bx + 12, R.by - 6); ctx.lineTo(R.bx + bw / 2 - 4, R.by - 6); ctx.stroke();
      ctx.strokeStyle = 'rgba(126,182,217,0.7)'; ctx.beginPath(); ctx.moveTo(R.bx + bw / 2 + 4, R.by - 6); ctx.lineTo(R.bx + bw - 12, R.by - 6); ctx.stroke();
      ctx.restore();
    } else if (isC) {
      // Soft clinic ceramic highlight along top outer frame edge
      ctx.save(); ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,250,240,0.75)'; ctx.beginPath(); ctx.moveTo(R.bx + 14, R.by - 6); ctx.lineTo(R.bx + bw - 14, R.by - 6); ctx.stroke();
      ctx.restore();
    }
    ctx.save(); roundRect(R.bx, R.by, bw, bh, 10); ctx.clip();
    const pathL = Math.floor(R.cols / 3), pathR = R.cols - pathL;
    for (let y = 0; y < R.rows; y++) for (let x = 0; x < R.cols; x++) {
      const alt = (x + y) % 2;
      if (isC) ctx.fillStyle = alt ? '#e4eff5' : '#faf6ee'; // cozy warm ivory & dusty powder-blue clinic tile
      else if (!isG) ctx.fillStyle = alt ? '#e6efd2' : '#f8f2de';
      else if (x < pathL) ctx.fillStyle = isGold ? (alt ? '#ecead7' : '#f7eef0') : (alt ? '#e8ecd5' : '#f5eceb'); // blush-left bushes
      else if (x >= pathR) ctx.fillStyle = isGold ? (alt ? '#e5eedc' : '#ecf3f8') : (alt ? '#e5edd8' : '#ebf1f6'); // blue-right bushes
      else ctx.fillStyle = isGold ? (alt ? '#ede2cb' : '#f7eedb') : (alt ? '#ebe0c9' : '#f5ebd8'); // sunlit central awareness walkway
      ctx.fillRect(R.bx + x * CELL, R.by + y * CELL, CELL, CELL);
    }
    if (isC) {
      // Whisper-faint ceramic tile seams
      ctx.strokeStyle = 'rgba(90,53,39,0.055)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 1; x < R.cols; x++) { ctx.moveTo(R.bx + x * CELL, R.by); ctx.lineTo(R.bx + x * CELL, R.by + bh); }
      for (let y = 1; y < R.rows; y++) { ctx.moveTo(R.bx, R.by + y * CELL); ctx.lineTo(R.bx + bw, R.by + y * CELL); }
      ctx.stroke();
    } else if (isG) {
      // Whisper-soft walkway curb lines separating the central stone path from left/right bushes
      ctx.strokeStyle = 'rgba(138,108,78,0.22)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(R.bx + pathL * CELL, R.by); ctx.lineTo(R.bx + pathL * CELL, R.by + bh);
      ctx.moveTo(R.bx + pathR * CELL, R.by); ctx.lineTo(R.bx + pathR * CELL, R.by + bh);
      ctx.stroke();
    }
    ctx.restore();
  });
  // Wilt Haze soft purple border pulse when 3+ mature cells erode combo
  const matureCount = R.weeds.filter(w => w.mature).length;
  if (inGarden() && S.loop >= GA(2) && matureCount >= tune.cell_haze_at && !R.goldenImmunity) {
    ctx.save(); ctx.strokeStyle = `rgba(122,46,107,${0.32 + Math.sin(R.t * 6) * 0.14})`; ctx.lineWidth = 10;
    roundRect(R.bx - 4, R.by - 4, bw + 8, bh + 8, 14); ctx.stroke(); ctx.restore();
  }
  // Healing Bloom tiles (Loop 16+ Blooming Orchard)
  for (const bl of R.blooms) {
    ctx.save(); ctx.globalAlpha = Math.min(0.55, bl.life / 1.5 * 0.55);
    ctx.fillStyle = '#f8c8dc'; roundRect(R.bx + bl.x * CELL + 4, R.by + bl.y * CELL + 4, CELL - 8, CELL - 8, 12); ctx.fill(); ctx.restore();
  }
  // Parade Sweep ribbon waves (Loop 18 Awareness Walk)
  for (const sw of R.sweeps) {
    const p = 1 - sw.life / sw.total;
    ctx.save(); ctx.globalAlpha = Math.min(0.7, sw.life / 0.35);
    ctx.fillStyle = 'rgba(222,139,181,0.32)'; ctx.fillRect(R.bx, R.by + sw.y * CELL, bw * p, sw.h * CELL);
    picC('walk-icon', R.bx + bw * p, R.by + (sw.y + sw.h / 2) * CELL, 86, 86); ctx.restore();
  }
  // Borderless wrap indicator along outer frame (players immediately see walls wrap!)
  if (hasMut('borderless')) {
    ctx.save(); ctx.strokeStyle = `rgba(79,179,217,${0.5 + Math.sin(R.t * 4) * 0.2})`; ctx.lineWidth = 5; ctx.setLineDash([14, 12]);
    ctx.lineDashOffset = -R.t * 28;
    roundRect(R.bx - 3, R.by - 3, bw + 6, bh + 6, 13); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  // 1-Tile Wall Danger Edge Pulse (suppressed in Borderless wrap mode!)
  if (!hasMut('borderless') && !R.dead && !R.waitingInput && R.ready <= 0 && R.revive <= 0 && R.body.length) {
    const hd = R.queue.length ? R.queue[0] : R.dir, [ddx, ddy] = DIRS[hd], [hhx, hhy] = R.body[0];
    const wnx = hhx + ddx, wny = hhy + ddy;
    if (wnx < 0 || wny < 0 || wnx >= R.cols || wny >= R.rows) {
      const aPulse = 0.55 + Math.sin(R.t * 28) * 0.25;
      ctx.save(); ctx.strokeStyle = `rgba(235, 110, 66, ${aPulse})`; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath();
      if (wnx < 0) { ctx.moveTo(R.bx - 3, R.by + 10); ctx.lineTo(R.bx - 3, R.by + bh - 10); }
      else if (wnx >= R.cols) { ctx.moveTo(R.bx + bw + 3, R.by + 10); ctx.lineTo(R.bx + bw + 3, R.by + bh - 10); }
      else if (wny < 0) { ctx.moveTo(R.bx + 10, R.by - 3); ctx.lineTo(R.bx + bw - 10, R.by - 3); }
      else { ctx.moveTo(R.bx + 10, R.by + bh + 3); ctx.lineTo(R.bx + bw - 10, R.by + bh + 3); }
      ctx.stroke(); ctx.restore();
    }
  }
  // Forming Rogue Cells, flowers where one cleared, and Early Screening's next spot (mature hazards draw ABOVE confetti!)
  for (const w of R.weeds) if (!w.mature) drawCell(w);
  for (const g of R.gone) { ctx.save(); ctx.globalAlpha = Math.min(1, g.life / 0.4); picC('weed-gone', g.x, g.y - 8, CELL * 1.6, CELL * 1.6); ctx.restore(); }
  if (R.next && !R.dead) { const [sx, sy, sn] = R.next; ctx.save(); ctx.globalAlpha = 0.42 + Math.sin(R.t * 4) * 0.15; ctx.setLineDash([10, 8]); ctx.lineWidth = 4; ctx.strokeStyle = sn > 2 ? C.goldDark : C.pinkDark; roundRect(R.bx + sx * CELL + 6, R.by + sy * CELL + 6, CELL * sn - 12, CELL * sn - 12, 18); ctx.stroke(); ctx.restore(); }
  // apple / patient / treat (+ paired Portal snack & Winged flutter visual signifiers!)
  const drawTargetFood = (target, isPortalB = false) => {
    if (!target) return;
    const tn = target.n, tx = R.bx + (target.x + tn / 2) * CELL, ty = R.by + (target.y + tn / 2) * CELL;
    const age = R.t - target.born, popIn = Math.min(1, age / 0.25);
    const sc = popIn < 1 ? 0.4 + 0.6 * Math.sin(popIn * Math.PI / 2) * 1.08 : 1 + Math.sin(R.t * (tn > 2 ? 5 : 3)) * (tn > 2 ? 0.03 : 0.015);
    const dm = !isPortalB ? doseMult(R.apples + 1) : 1;
    // Swirling Portal ring underneath linked snacks!
    if (hasMut('portal')) {
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(R.t * (isPortalB ? -3.2 : 3.2));
      ctx.strokeStyle = isPortalB ? '#4fb3d9' : '#a864d4'; ctx.lineWidth = 5.5; ctx.setLineDash([12, 8]);
      ctx.beginPath(); ctx.arc(0, 0, CELL * tn * 0.56, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.22; ctx.fillStyle = isPortalB ? '#4fb3d9' : '#a864d4';
      ctx.beginPath(); ctx.arc(0, 0, CELL * tn * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.setLineDash([]); ctx.restore();
    }
    if (tn > 2 || dm > 1 || (R.golden && inGarden())) {
      ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(R.t * 4) * 0.15;
      ctx.fillStyle = (tn > 2 || R.golden) ? C.gold : C.pink;
      ctx.beginPath(); ctx.arc(tx, ty, CELL * tn * 0.64, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // Ripe Rush / Urgent Triage countdown ring
    if (target.rush && target.rush.left > 0) {
      ctx.save(); ctx.strokeStyle = target.rush.type === 'ripe' ? C.goldDark : '#3f78b8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(tx, ty, CELL * tn * 0.58, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (target.rush.left / target.rush.total)); ctx.stroke(); ctx.restore();
    }
    // Winged Snacks animated fluttering wings (rapid flutter telegraph 0.55s before hopping!)
    if (hasMut('winged') && !isPortalB && !target.eaten.some(Boolean)) {
      const warn = (R.hopT || 0) > 1.65;
      const flap = Math.sin(R.t * (warn ? 34 : 11)) * (warn ? 0.45 : 0.22);
      ctx.save();
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(tx + side * CELL * 0.72, ty - CELL * 0.14); ctx.rotate(side * (-0.35 + flap));
        ctx.fillStyle = warn ? '#fff4d6' : '#ffffff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(side * 12, 0, 16, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    drawAppleAt(tx, ty, target.eaten, sc, target.food);
    // Dual-channel colorblind shape badge on Stage 3 Pink/Blue treats
    if (target.food === 'treat-pink' || target.food === 'treat-blue') {
      drawPolarityEmblem(tx + CELL * tn * 0.36, ty - CELL * tn * 0.36, target.food === 'treat-pink' ? 'pink' : 'blue', 10);
    }
    if (dm > 1) text('x' + fmtX(dm), tx + CELL * tn * 0.5, ty - CELL * tn * 0.55, 30, C.pinkDark, 'center', 'bold', C.paper);
  };
  drawTargetFood(R.apple, false);
  if (R.portalApple) drawTargetFood(R.portalApple, true);
  if (R.reveal) { const rv = R.reveal, k = Math.min(1, (1.3 - rv.life) / 0.25); ctx.save(); ctx.globalAlpha = Math.min(1, rv.life / 0.4); picC(rv.food, rv.x, rv.y - (1.3 - rv.life) * 60, 150 * k, 150 * k); ctx.restore(); }
  if (R.trails && R.trails.length) drawTrailMotes(R.trails);
  drawSera(snakePoints(), R.headAngle, R.chomp);
  for (const r of R.rings) { const t = 1 - r.life / 0.6; ctx.strokeStyle = `rgba(222,139,181,${1 - t})`; ctx.lineWidth = 6 * (1 - t) + 1; ctx.beginPath(); ctx.arc(r.x, r.y, 20 + t * 90, 0, Math.PI * 2); ctx.stroke(); }
  drawShards(R.parts);
  // Mature Rogue Cells always render ABOVE bloom/confetti bursts so late-game hazards stay 100% readable!
  for (const w of R.weeds) if (w.mature) drawCell(w);
  for (const p of R.pops) { ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 0.4); const px = Math.min(R.bx + bw - 95, Math.max(R.bx + 95, p.x)); liveText(p.s, px, p.y, p.size, p.c, 'center', 'bold', C.paper); ctx.restore(); }
  ctx.restore();
  drawRunHud(bw, bh);
  if (R.adReviveOffer) {
    dim(0.8);
    panel(80, 350, W - 160, 540, 44, C.paper, C.ink, 4);
    picC('carus-water', W / 2, 470, 180, 180);
    fitText(L('Carry on with this run?'), W / 2, 600, 40, W - 210, C.pinkDark);
    bigButton('crash-ad-revive', '+1 (Ad)', 120, 646, W - 240, 98, C.gold, () => {
      PORTAL.requestReward('free_revive', () => { R.adReviveUsed = true; R.adReviveOffer = false; R.revive = tune.revive_time; sfx.water(); PORTAL.gameplayStart(); });
    });
    bigButton('crash-ad-skip', L('Finish'), 160, 762, W - 320, 84, C.cream, () => { R.adReviveOffer = false; endRun(); }, { size: 28 });
    cardOut();
  }
  if (R.revive > 0) {
    dim(0.6);
    panel(80, 330, W - 160, 560, 44, C.paper, C.ink, 4);
    if (ready(IMG['carus-water'])) { const h = 340, w = h * 1740 / 1820; ctx.drawImage(IMG['carus-water'], 60, 60, 1740, 1820, W / 2 - w / 2, 360, w, h); }
    fitText(L('Carus to the rescue!'), W / 2, 760, 44, W - 210, C.pinkDark);
    fitText(L('One life used. Tap to go on.'), W / 2, 818, 26, W - 210, C.ink, 'center', 'normal');
    cardOut();
    button('skip-revive', 0, 0, W, H, () => { R.revive = 0; revive(); });
  }
}
// The top of the screen during a run: score and lives in one panel, then a single lane where news and
// twists appear. Nothing is ever drawn over the board.
function drawRunHud(bw, bh) {
  const y = SAFE.t + 8, h = 84, food = R.isZen || R.isDaily ? 'apple' : R.isEndless ? ['apple', 'patient-kid-tee', 'treat-pink', 'treat-pink'][endlessStage(R.wave)] : inGarden() ? 'treat-pink' : inClinic() ? 'patient-kid-tee' : 'apple';
  panel(16, y, W - 32, h, 28, C.paper);
  picC(food, 66, y + 42, 66, 66); const eat = R.happyT > 0 && !still() ? 1 + R.happyT * 0.35 : 1;
  local(104, y + 44, eat, () => liveText(String(R.apples), 0, 0, 58, C.ink, 'left')); // the number that matters
  const nx = 122 + String(R.apples).length * 34, toBest = R.startBest - R.apples, combo = comboMult(R.apples + 1);
  let top, sub, c = C.soft;
  if (R.isZen) { top = L('Zen'); sub = L('{n} snacks so far', { n: S.zenSnacks || 0 }); }
  else if (R.isDaily) { top = L('Daily'); sub = L('Best: {n}', { n: Math.max(R.startBest, R.apples) }); c = C.goldDark; }
  else if (R.isEndless) { top = L('Wave {n}', { n: R.wave }); sub = L('Best: {n}', { n: Math.max(R.startBest, R.apples) }); }
  else { top = '+' + fmt(R.harvest); sub = L('Combo x{x}', { x: fmtX(combo) }); }
  if (!R.isZen && R.newBestShown) { sub = L('A new best!'); c = C.goldDark; }
  else if (!R.isZen && R.startBest >= 3 && toBest >= 1 && toBest <= 3) { sub = L('{n} to your best', { n: toBest }); c = C.goldDark; }
  if (R.surgeT > 0) { sub = L('Surge! {n}s', { n: Math.ceil(R.surgeT) }); c = C.redDark; }
  const icons = [...Array(R.lives).fill('life'), ...Array(Math.min(3, R.shields)).fill('shield')], rx = W - 122 - icons.length * 36, mw = rx - nx - 6;
  fitLiveText(top, nx, y + 28, 32, mw, C.ink, 'left'); fitLiveText(sub, nx, y + 61, 23, mw, c, 'left');
  icons.forEach((k, i) => { const ix = W - 122 - i * 36; if (k === 'life') heart(ix, y + 42, 14); else picC('united', ix, y + 42, 38, 38); });
  roundButton('pause', 'pause', W - 62, y + h / 2, 32, () => { scene = 'pause'; PORTAL.gameplayStop(); }, C.cream);
  // the lane
  const ly = R.by - 58, lh = 40, tw = R.twist && R.twist.left > 0 ? R.twist : null, soon = R.twistSoon;
  const row = (s, col, fill, ic) => { const w = Math.min(bw, textWidth(s, 26) + (ic ? 92 : 56)); panel((W - w) / 2, ly, w, lh, 20, fill, col, 3, false); if (ic) icon(ic, (W - w) / 2 + 28, ly + lh / 2, 30); fitLiveText(s, W / 2 + (ic ? 18 : 0), ly + lh / 2 + 1, 26, w - (ic ? 76 : 30), col); };
  if (tw) {
    const ending = tw.left <= 2, col = ending ? C.redDark : tw.col, sp = L(tw.cleared ? 'Done! Keep eating' : tw.hint);
    panel(R.bx, ly, bw, lh, 20, C.paper, col, 3, false); bar(R.bx + 3, ly + 3, bw - 6, lh - 6, 17, tw.left / tw.total, tw.cleared ? 'rgba(134,160,104,0.45)' : 'rgba(243,198,77,0.5)');
    icon(tw.icon, R.bx + 28, ly + lh / 2, 30); fitText(sp, R.bx + 54, ly + lh / 2 + 1, 25, bw - 150, C.ink, 'left'); fitText('x' + fmtX(tw.mult), R.bx + bw - 20, ly + lh / 2 + 1, 27, 80, col, 'right');
  } else if (soon) row(L('Get ready: {name}', { name: L(soon.def.name) }), soon.def.col, '#fff4d6', soon.def.icon);
  else if (R.banner) { ctx.save(); ctx.globalAlpha = Math.min(1, R.banner.life / 0.4); row(R.banner.s, R.banner.c, C.paper); ctx.restore(); }
  else if (R.goldenImmunity || R.golden) row(L('Golden run'), C.goldDark, '#fff4d6');
  if (!R.dead && R.revive <= 0) drawControls();
  if (R.waitingInput && !R.dead && R.revive <= 0) { // she waits for the first move
    const [hx, hyCell] = R.body[0], hpx = rcx(hx), hpy = rcy(hyCell), off = CELL * 1.2 + wave(5, 5);
    const chev = (cx, cy, rot) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.fillStyle = C.pinkDark; ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(16, 10); ctx.lineTo(-16, 10); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); };
    chev(hpx, hpy - off, 0); chev(hpx - off, hpy, -Math.PI / 2); chev(hpx + off, hpy, Math.PI / 2);
    const cue = telPlatform() === 'desktop' ? t('desktopSteer') : { swipe: t('swipeSteer'), arrows: t('arrowsSteer'), sides: t('sidesSteer') }[S.ctrl];
    const by = R.by + bh * 0.42, w = Math.min(W - 90, textWidth(cue, 34) + 80); panel((W - w) / 2, by, w, 78, 39, C.paper, C.pinkDark, 4); fitText(cue, W / 2, by + 40, 34, w - 50, C.ink);
    if (S.ctrl === 'swipe' && telPlatform() !== 'desktop' && S.runs <= 3) icon('hand', W / 2 + wave(2.4, 90), by + 136, 84);
  } else if (R.ready > 0 && !R.dead && R.revive <= 0) text(L('Go!'), W / 2, R.by + bh / 2, 110, C.pink, 'center', 'bold', C.ink);
}
function drawShards(list) {
  for (const p of list) {
    ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 0.3); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.c; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.6); ctx.lineTo(p.r, -p.r * 0.8); ctx.lineTo(p.r * 0.6, p.r); ctx.lineTo(-p.r * 0.8, p.r * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
function updateShards(list, dt) {
  for (const p of list) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.vx *= 0.98; p.rot += dt * 8; }
  return list.filter(p => p.life > 0);
}
