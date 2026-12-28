'use strict';
// ---- Title ---------------------------------------------------------------------------------
const hasProgress = () => S.totalApples > 0 || S.loop > 1 || S.vitamins > 0;
function drawTitle() {
  BTN = []; MIR = false; drawCover(bgKey()); T.dispTitle = 1;
  const mid = H / 2, ty = SAFE.t + Math.max(150, (H - 900) * 0.33);
  ctx.save(); ctx.translate(W / 2, mid + 20); // the hero scene
  if (!inGarden()) { ctx.save(); ctx.rotate(wave(1.1, 0.008)); pic('tree', -235, -270, 470, 529); ctx.restore(); }
  else picC('booth-busy', 0, 60, 400, 400);
  picC('carus-basket', 210, 200 - Math.abs(wave(2, 7)), 230, 230);
  const pts = []; for (let i = 0; i < 9; i++) pts.push([30 - i * 32, 236 + wave(2.6, 13, -i * 0.6)]);
  ctx.save(); ctx.translate(-10, 60); ctx.scale(1.35, 1.35); ctx.translate(-20, -90); drawSera({ pts, jumps: new Set() }, wave(2.6, 0.12), 0, { skin: S.equip.skin, hat: S.equip.hat, happyT: (T.t % 5) > 4.2 ? 1 : 0 }); ctx.restore();
  ctx.restore();
  // the name
  const nm = (s, y, size, rot, c) => { ctx.save(); ctx.translate(W / 2, y); ctx.rotate(rot); ctx.font = `bold ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 30; ctx.strokeStyle = C.ink; ctx.strokeText(s, 0, 7); ctx.lineWidth = 18; ctx.strokeStyle = C.paper; ctx.strokeText(s, 0, 0); ctx.fillStyle = c; ctx.fillText(s, 0, 0); ctx.restore(); };
  nm("Sera's", ty - 62 + wave(1.8, 3), 104, -0.045, C.pink); nm('Orchard', ty + 44 + wave(1.8, 3, 0.6), 140, -0.02, '#7f9d5e');
  MIR = isRtl();
  const by = H - SAFE.b - 318;
  button('start', 0, SAFE.t + 100, W, H - 100 - SAFE.t - 150 - SAFE.b, startGame);
  bigButton('play', hasProgress() ? L('Continue') : L('Play'), 130, by, W - 260, 112, C.pink, startGame, { size: 46 });
  if (hasProgress()) fitText(isEndlessLoop() ? L('Loop {n}', { n: S.loop }) : L('Loop {n} of {m}', { n: S.loop, m: maxLoops() }), W / 2, by + 146, 26, W - 200, C.ink, 'center', 'bold', C.paper);
  roundButton('title-mute', muted ? 'mute' : 'speaker', 66, SAFE.t + 62, 34, () => { toggleMute(); if (!muted) sfx.tap(); });
  roundButton('title-settings', 'gear', W - 66, SAFE.t + 62, 34, () => { sfx.tap(); scene = 'settings'; });
  text(L('Characters by {name}', { name: '@rine._.ishere' }), W / 2, H - SAFE.b - 58, 26, C.ink, 'center', 'bold', C.paper);
  if (!isPortalMode()) button('artist', 130, H - SAFE.b - 100, W - 260, 84, () => window.open('https://www.instagram.com/rine._.ishere/', '_blank', 'noopener'), { up: true });
  if (storageBlocked && !storageBannerDismissed) { panel(60, by - 74, W - 120, 54, 20, '#fff4d6', C.goldDark, 3); fitText(L('This browser is blocking saves'), W / 2, by - 47, 22, W - 160, C.ink); }
  MIR = false;
}

// ---- Events: daily, endless, zen, missions -------------------------------------------------
const MISSION_ICON = { tap: 'hand', eat: 'apple', buy: 'leaf', bite: 'apple', combo: 'star', run: 'swipe', frenzy: 'sparkle', clear: 'shield' };
function drawEvents() {
  let y = pageBegin(L('Events'), 'calendar'); const sp = Math.max(0, Math.min(84, (pageBottom() - y - 830) / 5)), modes = OPEN.modes();
  seedChip(W - 44, pageTop() + 52);
  const today = todayKey(), dBest = (S.dailyBest && S.dailyBest[today]) || 0;
  const tiles = [['daily-run', 'calendar', L('Daily'), dBest > 0 ? L('Today: {n}', { n: dBest }) : L('+15 seeds'), '#fff4d6', C.goldDark, startDailyRun],
    ['endless-run', 'infinity', L('Endless'), S.endlessBest ? L('Best: {n}', { n: S.endlessBest }) : L('How far?'), '#fde9f2', C.pinkDark, startEndlessRun],
    ['zen-run', 'lotus', L('Zen'), L('No crashing'), '#e6f4fc', '#3f78b8', startZenRun]];
  const tw = (W - 60 - 20) / 3, th = 196 + sp;
  tiles.forEach(([id, ic, name, sub, f, col, go], i) => {
    const x = 30 + i * (tw + 10), on = press && press.id === id;
    panel(x, y + 6, tw, th - 6, 28, modes ? col : C.grey, C.ink, 3, false); panel(x, y + (on ? 4 : 0), tw, th - 8, 28, modes ? f : '#efe9dc', C.ink, 3, false);
    ctx.save(); if (!modes) ctx.globalAlpha = 0.45; iconAt(modes ? ic : 'lock', x + tw / 2, y + th * 0.33, 78); ctx.restore();
    fitText(name, x + tw / 2, y + th * 0.64, 32, tw - 20, C.ink); fitText(modes ? sub : L('After check-up 1'), x + tw / 2, y + th * 0.82, 21, tw - 20, C.soft, 'center', 'normal');
    button(id, x, y, tw, th, () => { if (!modes) return void sfx.no(); sfx.tap(); go(); });
  });
  y += th + 36 + sp;
  text(L('Missions'), 40, y, 32, C.pinkDark, 'left'); y += 30;
  const mh = 116 + sp * 0.8;
  ensureMissions().forEach((m, i) => {
    const my = y + i * (mh + 12), done = m.prog >= m.target;
    panel(30, my, W - 60, mh, 26, done ? '#fff4d6' : C.paper, done ? C.goldDark : C.ink, 3, false);
    iconAt(MISSION_ICON[m.type] || 'target', 82, my + mh / 2, 56);
    fitText(L((MISSION_POOL.find(q => q.id === m.id) || m).label), 126, my + mh * 0.32, 26, done ? 330 : 430, C.ink, 'left');
    panel(126, my + mh * 0.56, done ? 330 : 400, 28, 14, C.cream, null, 0, false); bar(126, my + mh * 0.56, done ? 330 : 400, 28, 14, m.prog / Math.max(1, m.target), done ? C.gold : C.green);
    if (done) bigButton('claim-m-' + i, L('Claim'), W - 216, my + mh / 2 - 42, 170, 84, C.green, () => claimMission(i), { size: 28 });
    else { text(`${Math.floor(m.prog)}/${m.target}`, W - 48, my + mh * 0.32, 24, C.soft, 'right'); fitText('+6 [[seed]]', W - 48, my + mh * 0.56 + 15, 23, 90, C.greenDark, 'right'); }
  });
  y += 3 * (mh + 12) + 14 + sp * 0.6;
  const bh = Math.min(118, pageBottom() - y - 18);
  bigButton('album', `${L('Visitors')}  ${albumCount()}/${VISITORS.length}`, 30, y, 366, bh, '#8ec3ea', () => { albumPick = null; sfx.tap(); scene = 'album'; }, { icon: 'book', size: 29 });
  bigButton('to-map', L('Map'), 410, y, W - 440, bh, C.green, () => { sfx.tap(); scene = 'roadmap'; }, { icon: 'map', size: 29 });
  drawTabBar('events'); drawToast(tabTop() - 90);
}

// ---- Settings ------------------------------------------------------------------------------
const LANG_NAME = { en: 'English', ar: 'العربية', es: 'Español', pt: 'Português', fr: 'Français', tr: 'Türkçe' };
const CREDITS_URL = 'https://www.instagram.com/rine._.ishere/';
function setLang(l) { S.lang = l; TXT.clear(); FIT.clear(); WRAP.clear(); applyLangDom(); patchSave({ lang: l }); sfx.tap(); }
const keepSettings = () => patchSave({ music: S.music, sfx: S.sfx, haptics: S.haptics, reduce: S.reduce, analytics: S.analytics, ctrl: S.ctrl, uid: S.uid });
function slider(id, ic, name, y, v, set) {
  iconAt(ic, 66, y + 34, 40); fitText(name, 104, y + 35, 27, 180, C.ink, 'left');
  const x = 300, w = 360; panel(x, y + 24, w, 22, 11, C.cream, C.ink, 2.5, false); bar(x + 2, y + 26, w - 4, 18, 9, v, C.pink);
  const kx = x + 16 + (w - 32) * v; panel(kx - 20, y + 15, 40, 40, 20, C.paper, C.ink, 3.5);
  button(id, x - 24, y - 4, w + 48, 78, () => { sliderAt = set; slideTo(ptr[0]); return false; });
}
let sliderAt = null;
function slideTo(x) { if (!sliderAt) return; if (isRtl()) x = W - x; sliderAt(Math.round(Math.max(0, Math.min(1, (x - 316) / 328)) * 20) / 20); }
function toggleRow(id, ic, name, y, on, fn) {
  iconAt(ic, 66, y + 34, 40); fitText(name, 104, y + 35, 27, 430, C.ink, 'left');
  panel(560, y + 12, 100, 46, 23, on ? C.green : C.grey, C.ink, 3, false); panel(on ? 612 : 566, y + 16, 40, 38, 19, C.paper, C.ink, 3, false);
  button(id, 40, y - 2, W - 80, 74, () => { fn(); sfx.tap(); keepSettings(); });
}
function drawSettings() {
  let y = pageBegin(L('Settings'), 'gear', TEL.sessionStarted ? null : () => { sfx.tap(); keepSettings(); scene = 'title'; }) + 2;
  const room = pageBottom() - y - 16, k = Math.min(1.5, (room - 110) / 860), row = 72 * k; // rows breathe on taller phones
  slider('sl-music', 'note', L('Music'), y, S.music, v => { S.music = v; if (muted && v > 0) toggleMute(); }); y += row;
  slider('sl-sfx', 'speaker', L('Sounds'), y, S.sfx, v => { if (v !== S.sfx) { setSfxVol(v); if (muted && v > 0) toggleMute(); sfx.seed(); } }); y += row;
  toggleRow('st-haptic', 'buzz', L('Vibration'), y, S.haptics, () => { S.haptics = !S.haptics; buzz('medium'); }); y += row;
  toggleRow('st-still', 'leaf', L('Less motion'), y, S.reduce, () => { S.reduce = !S.reduce; }); y += row;
  toggleRow('st-stats', 'chart', L('Share anonymous play stats'), y, S.analytics, () => { S.analytics = !S.analytics; if (!S.analytics) S.uid = makeAnonId(); }); y += row + 8 * k;
  text(L('Steering'), 48, y + 12, 25, C.pinkDark, 'left'); y += 34;
  CTRL_PICK.forEach(([id, ic, name], i) => { const w = (W - 80) / 3, x = 30 + i * (w + 10), on = S.ctrl === id; panel(x, y, w, 78 * k, 24, on ? C.green : C.paper, C.ink, on ? 4 : 2.5, false); iconAt(ic, x + 38, y + 39 * k, 38, on ? C.paper : null); fitText(L(name), x + 64, y + 40 * k, 24, w - 74, on ? C.paper : C.ink, 'left', 'bold', on ? C.ink : null); button('ctrl-' + id, x, y - 4, w, 78 * k + 8, () => { S.ctrl = id; swipes.clear(); sfx.tap(); keepSettings(); }); });
  y += 78 * k + 18 * k;
  text(L('Language'), 48, y + 12, 25, C.pinkDark, 'left'); y += 34;
  LANGS.forEach((l, i) => { const w = (W - 80) / 3, x = 30 + (i % 3) * (w + 10), ly = y + Math.floor(i / 3) * (68 * k + 8), on = curLang() === l; panel(x, ly, w, 66 * k, 22, on ? C.green : C.paper, C.ink, on ? 4 : 2.5, false); fitText(LANG_NAME[l], x + w / 2, ly + 34 * k, 24, w - 20, on ? C.paper : C.ink, 'center', 'bold', on ? C.ink : null); button('lang-' + l, x, ly - 3, w, 66 * k + 6, () => setLang(l)); });
  y += 2 * (68 * k + 8) + 16 * k;
  const bw = (W - 70) / 2, bh = 78 * k, g = 10;
  const club = !isPortalMode();
  bigButton('to-save', L('Save backup'), 30, y, club ? bw : W - 60, bh, C.gold, () => { T.saveMsg = ''; sfx.tap(); scene = 'saveModal'; }, { icon: 'save', size: 26 });
  if (club) bigButton('club', L('MediqClub card'), 40 + bw, y, bw, bh, C.pink, () => openKeyboard(isClub() ? 'name' : 'code'), { icon: 'card', size: 26 });
  y += bh + g;
  bigButton('to-reset', L('Start over'), 30, y, bw, bh, C.cream, () => { sfx.tap(); scene = 'confirmReset'; }, { icon: 'restart', size: 26 });
  bigButton('privacy', L('Privacy'), 40 + bw, y, bw, bh, C.cream, () => { keepSettings(); if (isNative() || isStandalonePWA() || isInIframe()) location.href = 'privacy.html?lang=' + curLang(); else window.open('privacy.html?lang=' + curLang(), '_blank', 'noopener'); }, { up: true, icon: 'lock', size: 26 });
  y += bh + 26 * k;
  fitText(L('Characters by {name}', { name: '@rine._.ishere' }) + `  ·  v${tune.telemetry_version}`, W / 2, y, 21, W - 100, C.soft, 'center', 'normal');
  drawTabBar('settings');
}

// ---- Style ---------------------------------------------------------------------------------
const pageOf = { skin: 0, hat: 0, trail: 0, decor: 0 };
function drawCosmeticIcon(cat, it, cx, cy, s) {
  if (cat === 'skin') { const X = mx(cx), g = ctx.createLinearGradient(X - s / 2, cy - s / 2, X + s / 2, cy + s / 2);
    if (it.rainbow) { g.addColorStop(0, '#f4a7c4'); g.addColorStop(0.5, '#f8d078'); g.addColorStop(1, '#8ec3ea'); } else { g.addColorStop(0, `rgb(${it.body0})`); g.addColorStop(1, `rgb(${it.body1})`); }
    ctx.fillStyle = g; ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(X, cy, s * 0.46, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = it.belly; ctx.beginPath(); ctx.ellipse(X, cy, s * 0.16, s * 0.3, 0.5, 0, 7); ctx.fill(); return; }
  if (cat === 'hat' && it.id !== 'none') { // the real hat, turned to face up
    ctx.save(); ctx.translate(mx(cx), cy); ctx.rotate(-Math.PI / 2); const o = HAT_AT[it.id] || [150, 97, 1], k = s / 100 * o[2]; ctx.scale(k, k); ctx.translate(-o[0], -o[1]); drawSeraHat(it.id, 0, false, false); ctx.restore(); return; }
  if (cat === 'trail' && it.id !== 'none') { const list = [[-0.26, 0.16, 1.5], [0.05, -0.2, 2], [0.3, 0.14, 1.3]].map(([a, b, k], i) => ({ x: mx(cx) + a * s, y: cy + b * s, life: 1, r: 7 * k * s / 80, c: it.colors[i % it.colors.length], shape: it.shape, rot: i })); drawTrailMotes(list); return; }
  const DI = { lights: 'sparkle', butterflies: 'leaf', flowers: 'lotus', lanterns: 'house', fireflies: 'star', rainbowArch: 'globe' };
  if (cat === 'decor') return drawDecorIcon(it.id, mx(cx), cy, s);
  iconAt(cat === 'hat' ? 'lotus' : 'close', cx, cy, s * 0.7, cat === 'hat' ? null : C.soft);
}
const HAT_AT = { sprout: [172, 97, 1], beret: [172, 95, 1], mirror: [136, 97, 0.8], shades: [104, 97, 0.9], crown: [170, 97, 1.1], wizard: [184, 97, 0.9], straw: [166, 97, 0.75], scarf: [186, 97, 0.72], halo: [150, 97, 0.7], laurel: [150, 97, 0.7] };
function drawDecorIcon(id, x, y, s) {
  const k = s / 80; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (id === 'lights') { ctx.beginPath(); ctx.moveTo(-36, -16); ctx.quadraticCurveTo(0, 14, 36, -16); ctx.stroke(); ['#ffe082', '#f7b7d2', '#a8e6cf'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-22 + i * 22, 8 + (i === 1 ? 6 : 0), 9, 0, 7); ctx.fill(); ctx.stroke(); }); }
  else if (id === 'butterflies') { ctx.rotate(0.3); ctx.fillStyle = '#f4a7c4'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 16, -8, 16, 13, d * -0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(d * 12, 13, 11, 9, d * 0.4, 0, 7); ctx.fill(); ctx.stroke(); } ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 1, 4, 19, 0, 0, 7); ctx.fill(); }
  else if (id === 'flowers') [[-20, '#f4a7c4'], [20, '#c7a4e8'], [0, '#f3c64d']].forEach(([fx, c]) => { const fy = fx ? 0 : -14; ctx.strokeStyle = '#5f7d41'; ctx.beginPath(); ctx.moveTo(fx, 32); ctx.lineTo(fx, fy); ctx.stroke(); ctx.strokeStyle = C.ink; ctx.fillStyle = c; for (let p = 0; p < 5; p++) { const a = p * 1.2566; ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 7, 0, 7); ctx.fill(); ctx.stroke(); } ctx.fillStyle = '#fff4c2'; ctx.beginPath(); ctx.arc(fx, fy, 6, 0, 7); ctx.fill(); });
  else if (id === 'lanterns') { ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(0, -22); ctx.stroke(); ctx.fillStyle = '#f8b96a'; ctx.beginPath(); ctx.ellipse(0, 4, 23, 26, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff0b3'; ctx.beginPath(); ctx.ellipse(0, 4, 10, 17, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.ink; ctx.fillRect(-11, -25, 22, 6); ctx.fillRect(-9, 28, 18, 6); }
  else if (id === 'fireflies') [[-18, 12, 9], [14, -14, 11], [20, 20, 7]].forEach(([a, b, r]) => { ctx.fillStyle = 'rgba(243,198,77,0.35)'; ctx.beginPath(); ctx.arc(a, b, r * 1.9, 0, 7); ctx.fill(); ctx.fillStyle = '#fff3a8'; ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); ctx.stroke(); });
  else { ctx.lineWidth = 7; ['#f4a7c4', '#f8cc7a', '#a8d88d', '#8ec3ea'].forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 20, 36 - i * 7, Math.PI, 0); ctx.stroke(); }); }
  ctx.restore();
}
function drawWardrobe() {
  let y = pageBegin(L('Style'), 'hanger'); seedChip(W - 44, pageTop() + 52);
  const cat = WSHOP.tab, pv = WSHOP.preview, pvH = Math.round(210 + Math.min(90, Math.max(0, H - BASE_H - SAFE.t) * 0.4)), pvY = y - 6;
  panel(30, pvY, W - 60, pvH, 28, '#dfead0', C.ink, 3, false);
  noMirror(() => { ctx.save(); roundRect(33, pvY + 3, W - 66, pvH - 6, 25); ctx.clip();
    for (let gy = 0; gy * 56 < pvH; gy++) for (let gx = 0; gx < 12; gx++) if ((gx + gy) % 2) { ctx.fillStyle = '#e9f1dc'; ctx.fillRect(30 + gx * 56, pvY + gy * 56, 56, 56); }
    const pick = c => (pv && pv.cat === c ? pv.id : S.equip[c]), pts = [], sc = 1.5; ctx.translate(W / 2, pvY + pvH / 2); ctx.scale(sc, sc);
    for (let i = 0; i < 7; i++) pts.push([118 - i * 40, wave(3.4, 13, -i * 0.65)]);
    if (WSHOP.trail.length) drawTrailMotes(WSHOP.trail);
    drawSera({ pts, jumps: new Set() }, wave(3.4, 0.12), WSHOP.happyT > 0.7 ? 0.12 : 0, { skin: pick('skin'), hat: pick('hat'), happyT: WSHOP.happyT });
    if (pv && pv.cat === 'decor') { ctx.globalAlpha = 0.95; drawDecorIcon(pv.id, 176, 0, 84); }
    drawShards(WSHOP.burst); ctx.restore(); });
  if (WSHOP.msgT > 0) { const w = Math.min(W - 100, textWidth(WSHOP.msg, 24) + 50); panel((W - w) / 2, pvY + 12, w, 48, 24, C.ink, null, 0, false); fitText(WSHOP.msg, W / 2, pvY + 37, 24, w - 30, C.paper); }
  y = pvY + pvH + 14;
  const tabs = [['skin', L('Colors')], ['hat', L('Hats')], ['trail', L('Trails')], ['decor', L('Orchard')]], tw = (W - 60 - 24) / 4;
  tabs.forEach(([id, name], i) => { const x = 30 + i * (tw + 8), on = cat === id, buy = COSMETICS[id].some(it => it.cost > 0 && !isOwnedCosmetic(id, it.id) && (S.seeds || 0) >= it.cost);
    panel(x, y, tw, 58, 29, on ? C.pink : C.cream, C.ink, 3, false); fitText(name, x + tw / 2, y + 30, 25, tw - 20, on ? C.paper : C.ink, 'center', 'bold', on ? C.ink : null);
    if (buy && !on) { ctx.fillStyle = C.red; ctx.strokeStyle = C.paper; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx(x + tw - 10), y + 5, 9, 0, 7); ctx.fill(); ctx.stroke(); }
    button('wtab-' + id, x, y - 8, tw, 74, () => { WSHOP.tab = id; WSHOP.preview = null; sfx.tap(); }); });
  y += 72;
  const footH = 104, room = pageBottom() - y - footH - 18, gap = 10, all = COSMETICS[cat], rowsFit = Math.max(2, Math.min(4, Math.floor((room - 0) / 146))), per = rowsFit * 3, pages = Math.ceil(all.length / per);
  const pagerH = pages > 1 ? 74 : 0, rows2 = Math.max(2, Math.min(4, Math.floor((room - pagerH) / 142))), per2 = rows2 * 3, pages2 = Math.ceil(all.length / per2), pg = Math.min(pageOf[cat], pages2 - 1);
  const cw = (W - 60 - gap * 2) / 3, chh = Math.min(204, (room - (pages2 > 1 ? 74 : 0) - gap * (rows2 - 1)) / rows2);
  all.slice(pg * per2, pg * per2 + per2).forEach((it, i) => {
    const x = 30 + (i % 3) * (cw + gap), cy = y + Math.floor(i / 3) * (chh + gap), own = isOwnedCosmetic(cat, it.id), eq = cat === 'decor' ? !!S.decor[it.id] : S.equip[cat] === it.id, sel = pv && pv.cat === cat && pv.id === it.id, can = !own && !it.goal && (S.seeds || 0) >= it.cost;
    panel(x, cy, cw, chh, 24, eq ? '#e3efd0' : sel ? '#fde9f2' : C.paper, eq ? C.greenDark : sel ? C.pinkDark : own || can ? C.ink : C.grey, eq || sel ? 4.5 : 2.5, false);
    const s = Math.min(82, chh * 0.46); drawCosmeticIcon(cat, it, x + cw / 2, cy + chh * 0.31, s);
    fitText(L(it.name), x + cw / 2, cy + chh * 0.645, 22, cw - 18, C.ink);
    const by = cy + chh * 0.84;
    if (eq) { iconAt('check', x + cw / 2, by, 28, C.greenDark); }
    else if (own) fitText(cat === 'decor' ? L('Put up') : L('Wear'), x + cw / 2, by, 21, cw - 20, C.soft);
    else if (it.goal) { panel(x + 22, by - 9, cw - 44, 18, 9, C.cream, null, 0, false); bar(x + 22, by - 9, cw - 44, 18, 9, GOALS[it.goal].now() / it.at, C.gold); }
    else fitText(`${it.cost} [[seed]]`, x + cw / 2, by, 23, cw - 20, can ? C.greenDark : C.soft);
    button('witem-' + it.id, x, cy, cw, chh, () => { if (own) return void buyOrEquipCosmetic(cat, it.id); WSHOP.preview = Object.assign({ cat }, it); WSHOP.happyT = 0.45; sfx.tap(); });
  });
  if (pages2 > 1) { const py = y + rows2 * (chh + gap) + 28; roundButton('wprev', 'prev', W / 2 - 110, py, 28, () => { pageOf[cat] = (pg + pages2 - 1) % pages2; sfx.tap(); }, C.cream); roundButton('wnext', 'next', W / 2 + 110, py, 28, () => { pageOf[cat] = (pg + 1) % pages2; sfx.tap(); }, C.cream); text(`${pg + 1} / ${pages2}`, W / 2, py, 26, C.soft); }
  const fy = pageBottom() - footH - 6;
  if (pv && !isOwnedCosmetic(pv.cat, pv.id)) {
    if (pv.goal) { panel(30, fy, W - 60, 92, 26, '#fff4d6', C.goldDark, 3, false); fitText(GOALS[pv.goal].txt(pv.at), W / 2, fy + 32, 27, W - 100, C.ink); fitText(`${Math.min(pv.at, GOALS[pv.goal].now())} / ${pv.at}`, W / 2, fy + 66, 23, W - 100, C.goldDark); }
    else { const lack = pv.cost - (S.seeds || 0); bigButton('w-buy', lack > 0 ? L('Need {n} more seeds', { n: lack }) : L('Get it for {n}', { n: pv.cost }) + ' [[seed]]', 30, fy, W - 60, 94, lack > 0 ? C.cream : C.gold, () => buyOrEquipCosmetic(pv.cat, pv.id), { size: 31 }); }
  } else bigButton('w-blessing', S.freeGolden ? L('Your next run is golden!') : L('Golden run (x5) for {n}', { n: GOLDEN_BLESSING_COST }) + ' [[seed]]', 30, fy, W - 60, 94, S.freeGolden ? C.cream : (S.seeds || 0) >= GOLDEN_BLESSING_COST ? C.gold : C.cream, buyGoldenBlessing, { size: 29 });
  drawTabBar('wardrobe');
}

// ---- Share picture -------------------------------------------------------------------------
function makeShareCard() { // 1080x1350: Sera in her outfit with the score
  const cv = document.createElement('canvas'), w = cv.width = 1080, h = cv.height = 1350, keep = ctx, keepPX = PX, keepM = MIR; ctx = cv.getContext('2d'); PX = 1; MIR = false;
  try {
    const im = IMG[bgKey()]; if (ready(im)) ctx.drawImage(im, 0, 60, im.naturalWidth, im.naturalWidth * 1.25, 0, 0, w, h);
    ctx.fillStyle = 'rgba(243,233,210,0.35)'; ctx.fillRect(0, 0, w, h);
    panel(70, 70, w - 140, h - 140, 70, C.paper, C.ink, 9);
    rawText("Sera's Orchard", w / 2, 178, 78, '#7f9d5e', 'center', 'bold', null);
    ctx.save(); ctx.beginPath(); roundRect(130, 260, w - 260, 480, 50); ctx.clip(); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { ctx.fillStyle = (x + y) % 2 ? '#e6efd2' : '#f8f2de'; ctx.fillRect(130 + x * 96, 260 + y * 96, 96, 96); }
    ctx.translate(w / 2, 500); ctx.scale(2.6, 2.6); const pts = []; for (let i = 0; i < 9; i++) pts.push([110 - i * 34, Math.sin(-i * 0.7) * 34]);
    drawSera({ pts, jumps: new Set() }, -0.1, 0, { skin: S.equip.skin, hat: S.equip.hat, happyT: 1 }); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; roundRect(130, 260, w - 260, 480, 50); ctx.stroke();
    const mode = R.isDaily ? `${L('Daily')} · ${R.dailySeedKey}` : R.isEndless ? L('Endless') : L('Loop {n}', { n: S.loop });
    rawText(mode, w / 2, 810, 46, C.soft, 'center', 'bold', null);
    rawText(String(R.apples), w / 2, 945, 210, C.pink, 'center', 'bold', C.ink);
    rawText(L('snacks in one run'), w / 2, 1080, 56, C.ink, 'center', 'bold', null);
    if (R.tier) { MW = w; picC('token-' + R.tier, 890, 930, 200, 200); MW = W; }
    rawText(R.newBest ? L('A new best!') : L('Can you beat Sera?'), w / 2, 1180, 48, C.goldDark, 'center', 'bold', null);
  } finally { ctx = keep; PX = keepPX; MIR = keepM; }
  return cv;
}
function showPicture(src) { // the picture itself, to press and hold or right-click; a touch outside it closes
  const o = document.createElement('div'), im = new Image(); o.style.cssText = 'position:fixed;inset:0;z-index:40;background:rgba(90,53,39,.7);display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box';
  im.src = src; im.alt = TITLE; im.style.cssText = 'max-width:100%;max-height:100%;border:4px solid #5a3527;border-radius:24px;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto;touch-action:auto'; o.append(im); document.body.append(o);
  o.addEventListener('click', e => { if (e.target === o) o.remove(); });
}
async function shareCurrentRun() {
  if (!R) return; sfx.buy(); track('run_shared', { is_daily: !!R.isDaily, apples: R.apples, tier: R.tier || 'none' });
  try {
    const blob = await new Promise(ok => makeShareCard().toBlob(ok, 'image/png')), file = new File([blob], 'seras-orchard.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: buildRunShareText() }).catch(() => {}); return; }
    if (isInIframe() || isNative()) { showPicture(makeShareCard().toDataURL('image/png')); return; } // these frames block downloads
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'seras-orchard.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); T.shareToast = 2;
  } catch (e) { copyText(buildRunShareText()); T.shareToast = 2; }
}
