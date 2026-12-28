'use strict';
// Sera's Orchard: tap the tree, run the snake for a harvest, buy upgrades and helper bursts,
// and take Carus's check-up for vitamins. Portrait, phone first.

const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value });
const STEP = 1 / 60;
const W = 720, H = 1280;        // logical size, portrait
const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const TITLE = 'Sera\'s Orchard';
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
const CHECKED = !!window.GAME_CLOCK; // headless test clock only; no public URL test flags
let seed;
function rng() { // mulberry32; every gameplay random call reads this, never Math.random
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
let fxSeed = 7; // cosmetic randomness, kept apart from gameplay
function fxr() { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; }
const events = [];

// ---- Palette ------------------------------------------------------------------------------
const C = {
  ink: '#5a3527', soft: '#7a5546', green: '#9db57f', greenLight: '#b8cd98', greenDark: '#86a068',
  cream: '#f4e6b8', paper: '#fffaf0', pink: '#de8bb5', pinkDark: '#c0679a', red: '#b9524c', redDark: '#8f3a36',
  gold: '#f3c64d', goldDark: '#c8901e', flesh: '#f6e7b9', fleshEdge: '#e9cf8e', grey: '#cfc6b4',
};

// ---- Screen ---------------------------------------------------------------------------
const canvas = document.getElementById('game');
let ctx = canvas.getContext('2d', { alpha: false }); // opaque: cheaper for the phone to put on screen (let: layers draw into their own)
const TXT = new Map(), SPR = new Map(), LAYER = new Map(), SEEN = new Map(), FIT = new Map(); // draw caches, below
let VIEW = { s: 1, left: 0, top: 0 }, PX = 1; // PX: device pixels per logical pixel
function fit() {
  // phones with 3x screens draw at most max_pixel_ratio: 2x looks the same at arm's length and draws half the pixels
  const k = Math.min(innerWidth / W, innerHeight / H), r = k * Math.min(devicePixelRatio || 1, tune.max_pixel_ratio);
  PX = r; TXT.clear(); SPR.clear(); LAYER.clear(); SEEN.clear();
  canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
  canvas.style.width = Math.round(W * k) + 'px'; canvas.style.height = Math.round(H * k) + 'px';
  canvas.style.marginTop = Math.max(0, Math.floor((innerHeight - H * k) / 2)) + 'px';
  ctx.setTransform(r, 0, 0, r, 0, 0); ctx.imageSmoothingEnabled = true;
  VIEW.s = k;
  const b = canvas.getBoundingClientRect(); VIEW.left = b.left; VIEW.top = b.top;
  // Toggle desktop side-panels only when there is generous margin on both sides of the canvas
  try {
    const showSides = innerWidth >= 920 && innerHeight >= 540 && ((innerWidth - W * k) / 2) >= 242;
    const sl = document.getElementById('side-left'), sr = document.getElementById('side-right');
    if (sl && sl.classList) sl.classList.toggle('visible', showSides);
    if (sr && sr.classList) sr.classList.toggle('visible', showSides);
  } catch (e) {}
}
addEventListener('resize', fit); addEventListener('scroll', fit, { passive: true }); fit();
function toLogical(e) { return [(e.clientX - VIEW.left) / VIEW.s, (e.clientY - VIEW.top) / VIEW.s]; }
function clear(c) { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); }
// ---- Draw caches: phones are slow at drawing outlined text and at shrinking big pictures every frame,
// so anything drawn the same way two frames running is drawn once into a small canvas and reused.
const appleCache = new Map(); // here, not in run-draw.js: pictures can finish loading between two script files
let frameNo = 0;
function cacheGet(map, key, limit, make) { // a least-recently-used cache; a key is only built once it repeats
  let e = map.get(key);
  if (e) { map.delete(key); map.set(key, e); return e; }
  if (SEEN.get(key) !== frameNo - 1 && SEEN.get(key) !== frameNo) { SEEN.set(key, frameNo); if (SEEN.size > 2000) SEEN.clear(); return null; }
  e = make(); map.set(key, e); if (map.size > limit) map.delete(map.keys().next().value);
  return e;
}
const hasRtl = s => /[\u0600-\u06FF]/.test(s);
function rawText(s, x, y, size, c, align, weight, outline) {
  s = String(s);
  const rtl = hasRtl(s);
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (outline) { ctx.lineWidth = Math.max(4, size / 6); ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = c; ctx.fillText(s, x, y);
  ctx.direction = 'ltr';
}
function text(s, x, y, size, c, align = 'center', weight = 'bold', outline = null) {
  s = String(s);
  const rtl = hasRtl(s);
  const e = cacheGet(TXT, s + '|' + size + '|' + c + '|' + weight + '|' + outline + '|' + (rtl ? 'r' : 'l'), 500, () => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    const tw = ctx.measureText(s).width, pad = Math.ceil((outline ? Math.max(4, size / 6) : 0) / 2 + 2);
    const w = Math.ceil(tw + pad * 2), h = Math.ceil(size * 1.5 + pad * 2);
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * PX)); cv.height = Math.max(1, Math.ceil(h * PX));
    const g = cv.getContext('2d'); g.scale(PX, PX); g.direction = rtl ? 'rtl' : 'ltr'; g.font = ctx.font; g.textAlign = rtl ? 'right' : 'left'; g.textBaseline = 'middle';
    const gx = rtl ? w - pad : pad;
    if (outline) { g.lineWidth = Math.max(4, size / 6); g.strokeStyle = outline; g.lineJoin = 'round'; g.strokeText(s, gx, h / 2); }
    g.fillStyle = c; g.fillText(s, gx, h / 2);
    return { cv, w, h, tw, pad };
  });
  if (!e) return rawText(s, x, y, size, c, align, weight, outline);
  const left = align === 'center' ? x - e.tw / 2 : align === 'right' ? x - e.tw : x;
  ctx.drawImage(e.cv, left - e.pad, y - e.h / 2, e.w, e.h);
}
function fitSize(s, size, maxW, weight) {
  const key = s + '|' + size + '|' + maxW + '|' + weight;
  let fs = FIT.get(key);
  if (fs === undefined) {
    fs = size; ctx.font = `${weight} ${fs}px ${FONT}`;
    while (fs > 12 && ctx.measureText(s).width > maxW) { fs -= 1; ctx.font = `${weight} ${fs}px ${FONT}`; }
    FIT.set(key, fs); if (FIT.size > 1000) FIT.delete(FIT.keys().next().value);
  }
  return fs;
}
function fitText(s, x, y, size, maxW, c, align = 'center', weight = 'bold', outline = null) { // shrinks to fit maxW
  s = String(s); text(s, x, y, fitSize(s, size, maxW, weight), c, align, weight, outline);
}
// Uncached text for live-changing numbers/timers/pops so TXT never allocates offscreen canvases every few frames
function liveText(s, x, y, size, c, align = 'center', weight = 'bold', outline = null) { rawText(String(s), x, y, size, c, align, weight, outline); }
function fitLiveText(s, x, y, size, maxW, c, align = 'center', weight = 'bold', outline = null) {
  s = String(s); rawText(s, x, y, fitSize(s, size, maxW, weight), c, align, weight, outline);
}
// a picture shrunk once to the size it is drawn at (big pictures drawn small, every frame, are slow on phones)
function sprite(k, w, h) {
  const im = IMG[k]; if (!ready(im) || w * h > 360 * 360) return im;
  const rw = Math.max(1, Math.round(w * PX)), rh = Math.max(1, Math.round(h * PX));
  if (rw >= im.naturalWidth) return im;
  return cacheGet(SPR, k + '|' + rw + '|' + rh, 400, () => {
    const cv = document.createElement('canvas'); cv.width = rw; cv.height = rh;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, rw, rh); return cv;
  }) || im;
}
// a part of the screen that never changes during a scene, drawn once (the run's backdrop and board)
function layer(key, x, y, w, h, draw) {
  let cv = LAYER.get(key);
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = Math.ceil(w * PX); cv.height = Math.ceil(h * PX);
    const g = cv.getContext('2d'), keep = ctx; // the usual helpers draw into the layer while ctx points at it
    g.scale(PX, PX); g.translate(-x, -y);
    ctx = g; try { draw(); } finally { ctx = keep; }
    LAYER.set(key, cv); if (LAYER.size > 8) LAYER.delete(LAYER.keys().next().value);
  }
  ctx.drawImage(cv, x, y, w, h);
}
function roundRect(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(x, y, w, h, r, fill, stroke = C.ink, lw = 3, shadow = true) {
  if (shadow) { ctx.fillStyle = 'rgba(90,53,39,0.18)'; roundRect(x + 3, y + 5, w, h, r); ctx.fill(); }
  ctx.fillStyle = fill; roundRect(x, y, w, h, r); ctx.fill();
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}

// ---- Art: the person's pictures, embedded in assets/art.js ---------------------------------
const IMG = {};
for (const k in (window.ART || {})) { const im = new Image(); im.onload = () => appleCache.clear(); im.src = window.ART[k]; IMG[k] = im; }
const ready = im => im && im.complete && im.naturalWidth > 0;
const SKIN = { snacklet: 'snacklet-diamond', 'snacklet-spin': 'snacklet-spin-diamond' };
// the diamond token turns the snacklets diamond; in the garden half wear a rose, half a moustache (alt picks which)
function skin(k, alt = 0) {
  if (!k.startsWith('snacklet')) return k;
  if (S.bestTier === 'diamond' && SKIN[k]) k = SKIN[k];
  const g = inGarden() ? k + (alt % 2 ? '-stache' : '-rose') : k;
  return IMG[g] ? g : k;
}
function pic(k, x, y, w, h, alt = 0) { k = skin(k, alt); if (ready(IMG[k])) ctx.drawImage(sprite(k, w, h), x, y, w, h); }
// clean storybook icon for Awareness Walk (matches Sera's Snacklets + pink/blue awareness flags, zero cropped edges)
function drawWalkIcon(cx, cy, w, h, rot = 0) {
  ctx.save(); ctx.translate(cx, cy); if (rot) ctx.rotate(rot);
  const s = Math.min(w, h) / 64; ctx.scale(s, s);
  const flag = (fx, fy, dir, col) => {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(dir * 0.22);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -18); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(0, -18); ctx.quadraticCurveTo(dir * 10, -21, dir * 19, -15);
    ctx.lineTo(dir * 14, -10); ctx.lineTo(dir * 19, -5);
    ctx.quadraticCurveTo(dir * 10, -8, 0, -5); ctx.closePath();
    ctx.fill(); ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
  };
  flag(-15, -6, -1, '#f3a4c8');
  flag(15, -6, 1, '#8ec3ea');
  const k1 = skin('snacklet', 0), k2 = skin('snacklet', 1);
  if (ready(IMG[k1])) ctx.drawImage(sprite(k1, 40, 40), -30, -14, 38, 38);
  if (ready(IMG[k2])) ctx.drawImage(sprite(k2, 40, 40), -8, -14, 38, 38);
  ctx.restore();
}
function drawCellIcon(cx, cy, w, h, armored = false) {
  ctx.save(); ctx.translate(cx, cy);
  const rOut = Math.min(w, h) * 0.42, rIn = rOut * 0.65, spikes = armored ? 10 : 8;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes;
    const r = i % 2 === 0 ? rOut : rIn;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = armored ? '#3a1d3d' : '#5e2b54'; ctx.fill();
  ctx.lineWidth = armored ? 3.5 : 2.8; ctx.strokeStyle = armored ? C.gold : C.ink; ctx.stroke();
  ctx.fillStyle = '#c0679a'; ctx.beginPath(); ctx.arc(-rOut * 0.16, -rOut * 0.16, rOut * 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function picC(k, cx, cy, w, h, rot = 0, alt = 0) {
  if (k === 'walk-icon') { drawWalkIcon(cx, cy, w, h, rot); return; }
  if (k === 'cell-icon' || k === 'cell-armor') { drawCellIcon(cx, cy, w, h, k === 'cell-armor'); return; }
  k = skin(k, alt); if (!ready(IMG[k])) return; const im = sprite(k, w, h);
  if (!rot) { ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h); return; }
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
}

// ---- Numbers ------------------------------------------------------------------------------
const UNITS = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
for (const a of 'abcdefghijklmnopqrstuvwxyz') for (const b of 'abcdefghijklmnopqrstuvwxyz') UNITS.push(a + b); // loops never end: aa, ab ...
const fmtX = m => (m < 10 ? String(+m.toFixed(2)) : fmt(m)); // a multiplier: x1.5, x12, x1.2K
function fmt(n) {
  n = Math.floor(n + 1e-6);
  if (n < 1000) return String(n);
  let i = -1; while (n >= 1000 && i < UNITS.length - 1) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + UNITS[i];
}
