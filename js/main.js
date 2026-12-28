'use strict';
// ---- Loop: fixed step, frame time clamped + 60Hz render cap on 120Hz phones -----------
function step() {
  layout();
  if (pressed('KeyM')) { toggleMute(); hit.delete('KeyM'); }
  scenes[scene].update(STEP); hit.clear(); pressStep(STEP);
  if (events.length > 600) events.splice(0, events.length - 300);
}
let last, acc = 0, ALPHA = 1, lastRenderMs = 0;
function tick() {
  const now = clock.now();
  acc += Math.min(now - last, 0.25); last = now;
  while (acc >= STEP) { step(); acc -= STEP; }
  ALPHA = acc / STEP;
  drawFrame();
}
function drawFrame() {
  frameNo++; layout();
  if (scene !== shownScene) { shownScene = scene; shownAt = clock.now(); press = null; } // a press belongs to the screen it was made on
  MIR = false; CARD = 0; CARD_Y = 0;
  if (!ready(IMG[bgKey()])) clear('#cfe0b1'); // the canvas is opaque: never show an unpainted frame
  scenes[scene].draw(); cardOut();
}
function frame(ts) {
  // 120Hz mobile flagship render cap: skip redundant draws < 15ms apart to halve GPU/battery heat!
  const nowMs = typeof ts === 'number' ? ts : performance.now();
  if (lastRenderMs && nowMs - lastRenderMs < 15) { requestAnimationFrame(frame); return; }
  lastRenderMs = nowMs;
  tick(); musicTick();
  requestAnimationFrame(frame);
}
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }

// a new game every launch; ?seed=5 or the test clock make it repeatable
seed = params.has('seed') ? Number(params.get('seed')) | 0 : CHECKED ? CONFIG.seed : (Date.now() ^ (performance.now() * 4096)) | 0;
migrateSave();
ensureMissions();
resetOrchardFx();
scene = 'title';
last = clock.now(); applyLangDom();
{ const src = window.ART && ART['orchard-bg'], bd = document.getElementById('backdrop'); if (src && bd) bd.style.backgroundImage = `url(${src})`; }
const loaderEl = document.getElementById('loader');
if (loaderEl) { loaderEl.style.opacity = '0'; setTimeout(() => { if (loaderEl.parentNode) loaderEl.parentNode.removeChild(loaderEl); }, 260); }
track('game_boot', { is_returning: loadedExistingSave, has_progress: S.totalApples > 0 || S.loop > 1 || S.vitamins > 0, storage_blocked: storageBlocked, pwa_standalone: isStandalonePWA() });
if (params.get('club') === '1' && !isPortalMode()) track('club_unlocked', { via: 'url' });
// the game's own lettering; everything drawn before it arrived is drawn again
if (document.fonts && document.fonts.load) Promise.all([500, 700].flatMap(w => ['Aa', 'ا', 'ğ'].map(c => document.fonts.load(`${w} 24px "Baloo Bhaijaan 2"`, c)))).then(() => { TXT.clear(); FIT.clear(); LAYER.clear(); WRAP.clear(); SEEN.clear(); }).catch(() => {});
nativeRestore();
requestAnimationFrame(frame); setInterval(timer, 50);
