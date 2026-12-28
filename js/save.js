'use strict';
// ---- Deferred PWA Service Worker & A2HS Prompt ----
let deferredInstallPrompt = null;
const isNative = () => { try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) { return false; } }; // the App Store build
const isStandalonePWA = () => {
  try { return (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) || !!(navigator && navigator.standalone); }
  catch (e) { return false; }
};
const isIOS = () => { try { return /iPad|iPhone|iPod/.test((navigator && navigator.userAgent) || ''); } catch (e) { return false; } };
addEventListener('beforeinstallprompt', e => { try { e.preventDefault(); deferredInstallPrompt = e; } catch (err) {} });
if (!CHECKED && !isPortalMode() && !isNative() && typeof navigator !== 'undefined' && navigator.serviceWorker && typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '')) {
  try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch (e) {}
}
// ---- UTM Channel Attribution (?ref= / ?utm_source=, zero PII) ----
function detectSrc() {
  const q = (params.get('ref') || params.get('utm_source') || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  if (q) return q;
  try {
    const r = (document.referrer || '').toLowerCase();
    if (r.includes('reddit.')) return 'reddit';
    if (r.includes('tiktok.')) return 'tiktok';
    if (r.includes('itch.io') || r.includes('itch.zone')) return 'itch';
    if (r.includes('galaxy.click')) return 'galaxy';
    if (r.includes('incrementaldb.')) return 'incrementaldb';
    if (r.includes('newgrounds.')) return 'newgrounds';
    if (r.includes('instagram.')) return 'instagram';
    if (r.includes('youtube.') || r.includes('youtu.be')) return 'youtube';
  } catch (e) {}
  return 'direct';
}
const todayKey = () => { try { return new Date().toISOString().slice(0, 10); } catch (e) { return '2026-01-01'; } };
function dailySeedNum(key = todayKey()) {
  let h = 2166136261;
  const s = 'SERA_DAILY_' + key;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) || 1;
}
function makeAnonId() {
  try {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const b = new Uint8Array(9); crypto.getRandomValues(b);
      return 'so_' + Array.from(b, x => x.toString(36).padStart(2, '0')).join('').slice(0, 14);
    }
  } catch (e) {}
  return 'so_' + Date.now().toString(36) + Math.floor(Math.random() * 1e9).toString(36);
}
const prefersStill = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
function freshSave() {
  return { apples: 0, loopApples: 0, totalApples: 0, vitamins: 0, loop: 1,
    up: { bites: 0, juicy: 0, slow: 0, life: 0, help: 0, bigheart: 0, second: 0, sweet: 0, dose: 0, checkplus: 0, screen: 0, together: 0, blooming: 0, stache: 0, spread: 0, mastery: 0 },
    helpers: { snacklet: 0, carus: 0, cart: 0, crew: 0, booth: 0, walk: 0, team: 0 },
    appetite: 0, pool: 0, loopRuns: 0, loopSnacks: 0, loopClears: 0, firstRun: true, taps: 0, runs: 0, bestRun: 0, name: 'Player', ctrl: 'swipe', lastSeen: Date.now(), seenLoop: 1,
    club: false, bestTier: null, streakTier: null, loopTime: 0, teddyAt: 0, teddyFound: 0, buyMode: 1, unitSeen: 0, weedSeen: false, charged: 0, done: false,
    era: 2, savedPeakRate: 0, crewPrime: false, stacheSurge: false, muted: false, saveRev: 0,
    uid: makeAnonId(), firstSeen: Date.now(), firstTapSent: false, firstBuySent: false,
    src: detectSrc(), lang: detectLang(), a2hsShown: false,
    lastGiftDay: '', dailyVisits: 0, freeGolden: false,
    missions: null, missionsDone: 0, dailyBest: {}, dailyPlayed: '', ngMedals: {},
    endlessBest: 0, endlessBestWave: 1, endlessPlayedDay: '', endlessUnlocked: false,
    endlessMode: 'classic', endlessModeBest: {},
    seeds: 0, totalSeeds: 0,
    music: 0.7, sfx: 0.9, haptics: true, reduce: prefersStill(), analytics: true, // settings
    album: {}, visitor: null, visitAt: 0, albumClaimed: 0, zenSnacks: 0, twists: 0, // orchard visitors, and counters for goal rewards
    owned: { skin: ['meadow'], hat: ['none'], trail: ['none'], decor: [] },
    equip: { skin: 'meadow', hat: 'none', trail: 'none' },
    decor: { lights: false, butterflies: false, flowers: false, lanterns: false, fireflies: false, rainbowArch: false } };
}
let S = freshSave();
let knownSaveRev = 0;
let loadedExistingSave = false;
function applyLoadedSave(d) {
  if (!d) return;
  loadedExistingSave = true;
  const keepUid = d.uid || (S && S.uid) || makeAnonId();
  const keepFirst = d.firstSeen || d.lastSeen || (S && S.firstSeen) || Date.now();
  const keepSrc = d.src || (S && S.src) || detectSrc();
  S = Object.assign(freshSave(), d);
  S.era = d.era || 1;
  S.up = Object.assign(freshSave().up, d.up);
  S.helpers = Object.assign(freshSave().helpers, d.helpers);
  S.uid = keepUid;
  S.firstSeen = keepFirst;
  S.src = keepSrc;
  if (!S.lang || !I18N[S.lang]) S.lang = detectLang();
  if (!S.dailyBest || typeof S.dailyBest !== 'object') S.dailyBest = {};
  if (!S.endlessModeBest || typeof S.endlessModeBest !== 'object') S.endlessModeBest = {};
  if (!S.endlessMode) S.endlessMode = 'classic';
  if (!Number.isFinite(S.seeds) || S.seeds < 0) S.seeds = 0;
  if (!Number.isFinite(S.totalSeeds) || S.totalSeeds < S.seeds) S.totalSeeds = S.seeds;
  const defOwn = freshSave().owned;
  S.owned = Object.assign({}, defOwn, d.owned);
  for (const k of ['skin', 'hat', 'trail', 'decor']) if (!Array.isArray(S.owned[k])) S.owned[k] = defOwn[k].slice();
  if (!S.owned.skin.includes('meadow')) S.owned.skin.unshift('meadow');
  if (!S.owned.hat.includes('none')) S.owned.hat.unshift('none');
  if (!S.owned.trail.includes('none')) S.owned.trail.unshift('none');
  S.equip = Object.assign(freshSave().equip, d.equip);
  S.decor = Object.assign(freshSave().decor, d.decor);
  if (!S.ngMedals || typeof S.ngMedals !== 'object') S.ngMedals = {};
  if (!S.album || typeof S.album !== 'object') S.album = {};
  for (const k of ['music', 'sfx']) S[k] = Number.isFinite(S[k]) ? Math.max(0, Math.min(1, S[k])) : 0.8;
  if (!S.name) S.name = 'Player';
  if (S.charged === true) S.charged = 1; else if (!S.charged) S.charged = 0;
  if (S.done) { S.endlessUnlocked = true; S.done = false; if (S.loop <= (tune.max_loops || 24)) S.loop = (tune.max_loops || 24) + 1; }
  if (S.loop > (tune.max_loops || 24)) S.endlessUnlocked = true;
  migrateSave();
  knownSaveRev = S.saveRev || 0;
  applyLangDom();
}
if (!CHECKED) {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY);
    if (raw) applyLoadedSave(JSON.parse(raw));
  } catch (e) { /* a broken save starts fresh */ }
}
// Capture first-touch ?ref= if save existed before v1.1.0 without src
if (!S.src || S.src === 'direct') { const ds = detectSrc(); if (ds !== 'direct') S.src = ds; }
applyLangDom();
// v2 made the later loops longer. A v1 save is scaled by the same amount, so nobody loses ground.
function migrateSave() {
  if (S.era >= 2) return;
  const grew = l => (l < 5 ? 1 : Math.pow(tune.loop_goal_mult_late / 2.8, Math.min(l, 20) - 4) * Math.pow(tune.loop_goal_mult_end / 2.4, Math.max(0, l - 20)));
  const now = grew(S.loop), before = grew(S.loop - 1);
  for (const k of ['apples', 'loopApples', 'totalApples', 'pool', 'savedPeakRate']) S[k] = (S[k] || 0) * now;
  S.vitamins = Math.floor((S.vitamins || 0) * Math.sqrt(before)); S.era = 2;
}
// Base64 Save Export / Import (cross-device save safety)
function exportSaveString() {
  try {
    const json = JSON.stringify(S);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'SO1:' + btoa(bin);
  } catch (e) { return ''; }
}
function importSaveString(str) {
  try {
    const raw = String(str || '').trim();
    if (!raw.startsWith('SO1:')) return { ok: false, msg: L('That is not a save code') };
    const bin = atob(raw.slice(4));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = typeof TextDecoder !== 'undefined' ? new TextDecoder().decode(bytes) : bin;
    const d = JSON.parse(json);
    if (!d || typeof d !== 'object' || !Number.isFinite(d.loop) || !Number.isFinite(d.apples) || d.apples < 0) return { ok: false, msg: L('That save code is damaged') };
    d.loop = Math.max(1, Math.min(9999, Math.floor(d.loop)));
    applyLoadedSave(d);
    setMuted(!!S.muted, false);
    resetOrchardFx();
    ensureMissions();
    save(true);
    return { ok: true, msg: L('Welcome back to loop {n}', { n: S.loop }) };
  } catch (e) { return { ok: false, msg: L('That save code is damaged') }; }
}
function copyTextFallback(str) {
  try {
    const ta = document.createElement('textarea');
    ta.value = str; ta.style.position = 'fixed'; ta.style.opacity = '0';
    if (document.body && document.body.appendChild) {
      document.body.appendChild(ta); ta.select();
      const ok = !!(document.execCommand && document.execCommand('copy'));
      document.body.removeChild(ta);
      return ok;
    }
  } catch (e) {}
  return false;
}
function copyText(str) {
  try {
    if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      const p = navigator.clipboard.writeText(str);
      if (p && typeof p.catch === 'function') p.catch(() => copyTextFallback(str));
      return true;
    }
  } catch (e) {}
  return copyTextFallback(str);
}
// Dedicated Club Mode: entering code "mediqclub" (or ?club=1) activates MediqClub QR token claim cards
const CLUB_CODE = 'MEDIQCLUB';
if (params.get('club') === '1' && !isPortalMode()) S.club = true;
const isClub = () => !!S.club && !isPortalMode();
// The App Store build also keeps a copy in native storage, because iOS can clear a web view's localStorage
const nativeStore = () => { try { return isNative() ? Capacitor.Plugins.Preferences : null; } catch (e) { return null; } };
function nativeKeep(raw) { const p = nativeStore(); if (p) { try { p.set({ key: SAVE_KEY, value: raw }).catch(() => {}); } catch (e) {} } }
async function nativeRestore() { // at boot: the newer of the two copies wins
  const p = nativeStore(); if (!p) return;
  try { const { value } = await p.get({ key: SAVE_KEY }); const d = value && JSON.parse(value); if (d && (d.saveRev || 0) > knownSaveRev) { applyLoadedSave(d); setMuted(!!S.muted, false); ensureMissions(); resetOrchardFx(); } } catch (e) {}
}
function patchSave(fields) {
  if (CHECKED) return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      Object.assign(d, fields);
      d.saveRev = ++knownSaveRev; S.saveRev = knownSaveRev;
      localStorage.setItem(SAVE_KEY, JSON.stringify(d));
    } else {
      Object.assign(S, fields);
      save(true);
    }
  } catch (e) {}
}
function save(force = false) {
  if (CHECKED) return;
  // Never overwrite S.lastSeen or S.savedPeakRate while sitting on title/away before collecting an offline gift!
  if (!force && (scene === 'title' || scene === 'away' || (T && T.awayGift > 0))) return;
  try {
    // Guard against stale tabs clobbering newer progress written by another tab
    if (!force) {
      const prevRaw = localStorage.getItem(SAVE_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw);
        if (prev && (prev.saveRev || 0) > knownSaveRev) { applyLoadedSave(prev); return; }
      }
    }
    if (T && scene !== 'title' && scene !== 'away') {
      const curPeak = Math.max(T.rate || 0, T.peakRate || 0);
      if (curPeak > 0) S.savedPeakRate = curPeak;
    }
    S.muted = muted;
    S.lastSeen = Date.now();
    S.saveRev = ++knownSaveRev;
    const raw = JSON.stringify(S); localStorage.setItem(SAVE_KEY, raw); nativeKeep(raw);
  } catch (e) { /* private mode */ }
}
addEventListener('storage', e => {
  if (CHECKED || e.key !== SAVE_KEY || !e.newValue) return;
  try {
    const d = JSON.parse(e.newValue);
    if (d && (d.saveRev || 0) > knownSaveRev) { applyLoadedSave(d); setMuted(!!S.muted, false); }
  } catch (err) {}
});
