'use strict';
// ---- Desktop Side-Panel Live Sync (only touches DOM every 0.5s when panels exist) ----
let lastSideSync = 0;
function syncSidePanels() {
  try {
    const prog = document.getElementById('side-progress');
    if (!prog) return;
    const st1 = document.getElementById('sp-st1'), st2 = document.getElementById('sp-st2'), st3 = document.getElementById('sp-st3');
    const s1 = !inClinic() && !inGarden(), s2 = inClinic(), s3 = inGarden();
    if (st1) st1.className = 'side-stage ' + (s1 ? 'active' : 'done');
    if (st2) st2.className = 'side-stage ' + (s2 ? 'active' : s3 ? 'done' : '');
    if (st3) st3.className = 'side-stage ' + (s3 ? 'active' : '');
    const mReady = readyMissionsCount();
    const dBest = (S.dailyBest && S.dailyBest[todayKey()]) || 0;
    const eBest = S.endlessBest || 0;
    prog.textContent = `${isEndlessLoop() ? `Endless ∞ (L${S.loop})` : `Loop ${S.loop}/${maxLoops()}`} · Best: ${S.bestRun} · 🌱 ${S.seeds || 0} · Endless: ${eBest}`;
  } catch (e) {}
}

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
  if (now - lastSideSync >= 0.5) { lastSideSync = now; syncSidePanels(); }
}
function drawFrame() {
  frameNo++; layout();
  if (scene !== shownScene) { shownScene = scene; shownAt = clock.now(); press = null; } // a press belongs to the screen it was made on
  if (!ready(IMG[bgKey()])) clear('#cfe0b1'); // the canvas is opaque: never show an unpainted frame
  scenes[scene].draw(); drawPress();
}
function frame(ts) {
  // 120Hz mobile flagship render cap: skip redundant draws < 15ms apart to halve GPU/battery heat!
  const nowMs = typeof ts === 'number' ? ts : performance.now();
  if (lastRenderMs && nowMs - lastRenderMs < 15) { requestAnimationFrame(frame); return; }
  lastRenderMs = nowMs;
  tick();
  requestAnimationFrame(frame);
}
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }

seed = CONFIG.seed;
ensureMissions();
resetOrchardFx();
scene = 'title';
last = clock.now();
syncSidePanels();
const loaderEl = document.getElementById('loader');
if (loaderEl) { loaderEl.style.opacity = '0'; setTimeout(() => { if (loaderEl.parentNode) loaderEl.parentNode.removeChild(loaderEl); }, 260); }
track('game_boot', { is_returning: loadedExistingSave, has_progress: S.totalApples > 0 || S.loop > 1 || S.vitamins > 0, storage_blocked: storageBlocked, pwa_standalone: isStandalonePWA() });
if (params.get('club') === '1' && !isPortalMode()) track('club_unlocked', { via: 'url' });
requestAnimationFrame(frame); setInterval(timer, 50);
