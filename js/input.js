'use strict';
// ---- Input --------------------------------------------------------------------------------
// Keys by position (event.code). Touch and mouse through pointer events: the tree and the golden
// apple answer on finger-down (instant), buttons on finger-up over the same button, and in a run a
// swipe turns Sera the moment the finger has moved swipe_px, chaining turns without lifting.
const down = new Set(), hit = new Set();
const pressed = code => hit.has(code);
addEventListener('keydown', e => {
  const ae = typeof document !== 'undefined' && document.activeElement;
  if (ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT')) {
    if (e.key === 'Escape') closeSaveDom();
    return;
  }
  startAudio();
  if (scene === 'name') { if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); kbType(e.key, false); } return; }
  const kLow = (e.key || '').toLowerCase();
  const dir = KEYMAP[e.code] || KEYMAP_KEY[kLow];
  if (dir && scene === 'run') {
    e.preventDefault();
    if (!e.repeat) queueTurn(dir);
    return;
  }
  if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
addEventListener('blur', () => { down.clear(); if (scene === 'run' && !CHECKED) { scene = 'pause'; PORTAL.gameplayStop(); } });
let ptr = [0, 0];         // where the finger last was, in logical pixels
let BTN = [];            // buttons drawn this frame: {id, x, y, w, h, fn, up, repeat}
let pressBtn = null;     // a finger-up button (a link) the finger went down on
let press = null;        // the button being pressed: its look, and repeating while held
let shownScene = null, shownAt = 0; // when the current screen first showed (a fresh card ignores a finger already there)
const swipes = new Map(); // pointerId -> {x, y, last}
function button(id, x, y, w, h, fn, opt = {}) {
  if (MIR) x = MW - x - w;
  BTN.push({ id, x, y: y + CARD_Y, w, h, fn, up: !!opt.up, repeat: !!opt.repeat });
}
// buttons answer the moment the finger touches them, like the tree; a link waits for the finger to lift
function pressDown(e, x, y) {
  const b = btnAt(x, y); if (!b) return false;
  if (b.up) { pressBtn = b.id; return true; }
  if (clock.now() - shownAt < tune.button_guard) return true;
  press = { id: b.id, pointerId: e.pointerId, x: b.x, y: b.y, w: b.w, h: b.h, life: 0.15, held: true, repeat: b.repeat, wait: tune.hold_delay };
  if (b.fn() === false) press.repeat = false;
  return true;
}
function pressStep(dt) { // a held buy button buys again and again; it stops when a buy fails
  if (!press) return;
  press.life -= dt;
  if (press.held && press.repeat) {
    press.wait -= dt;
    if (press.wait <= 0) { const b = BTN.find(q => q.id === press.id); if (!b || b.fn() === false) press.repeat = false; press.wait = tune.hold_every; press.life = 0.15; }
  }
  if (!press.held && press.life <= 0) press = null;
}
function btnAt(x, y) { for (let i = BTN.length - 1; i >= 0; i--) { const b = BTN[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; } return null; }
canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  try { window.focus(); canvas.focus({ preventScroll: true }); } catch (err) {}
  startAudio(); touched = true;
  const [x, y] = toLogical(e); ptr = [x, y];
  if (scene === 'run') {
    if (pressDown(e, x, y)) return;
    if (S.ctrl === 'arrows') {
      const d = arrowAt(x, y);
      if (d) { queueTurn(d); ctrlFx(d); return; }
      // Hybrid fallback: swiping anywhere above the arrow pads still steers smoothly
      swipes.set(e.pointerId, { x: e.clientX, y: e.clientY, last: null }); return;
    }
    if (S.ctrl === 'sides') { if (y > R.by - 40) { const d = turnFrom(x < W / 2 ? -1 : 1); if (d) { queueTurn(d); ctrlFx(x < W / 2 ? 'ccw' : 'cw'); } } return; }
    swipes.set(e.pointerId, { x: e.clientX, y: e.clientY, last: null }); return;
  }
  if (scenes[scene].down && scenes[scene].down(x, y)) return; // the tree, the golden apple
  const hitBtn = pressDown(e, x, y);
  if (!hitBtn && scene === 'play' && S.taps === 0 && TEL.misclicks < 5) {
    TEL.misclicks++;
    const zone = y < runBtnY() - 480 ? 'hud' : y > shopTop() ? 'shop' : y > runBtnY() ? 'run_btn' : 'background';
    track('misclick_before_first_tap', { zone });
  }
});
canvas.addEventListener('pointermove', e => {
  if (scene !== 'run') {
    if (sliderAt) { slideTo(toLogical(e)[0]); return; }
    // Cancel hold-to-repeat if the finger slides off the held buy button
    if (press && press.held && press.pointerId === e.pointerId) {
      const [x, y] = toLogical(e);
      if (x < press.x || x > press.x + press.w || y < press.y || y > press.y + press.h) { press.held = false; press.repeat = false; }
    }
    return;
  }
  const sw = swipes.get(e.pointerId); if (!sw) return;
  e.preventDefault();
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y, th = tune.swipe_px;
  const ax = Math.abs(dx), ay = Math.abs(dy), maxD = Math.max(ax, ay), minD = Math.min(ax, ay);
  if (maxD < th) return;
  // Diagonal swipe axis-dominance filter (1.35x) so ambiguous ~45deg glass swipes never trigger fatal wall turns
  const dom = tune.swipe_axis_ratio || 1.35;
  if (maxD < th * 2.5 && minD > 0 && maxD < minD * dom) return;
  const d = ax > ay ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  if (d !== sw.last) { queueTurn(d); sw.last = d; }
  sw.x = e.clientX; sw.y = e.clientY; // measure the next turn from here: one slide can carry several
});
function endPointer(e) {
  if (sliderAt) { sliderAt = null; keepSettings(); }
  startAudio(); // iPhones count finger-up as the gesture that may start sound
  const [x, y] = toLogical(e);
  const sw = swipes.get(e.pointerId);
  swipes.delete(e.pointerId);
  if (scene === 'run' && R && R.waitingInput && sw && sw.last === null && y > R.by - 40 && clock.now() - shownAt >= tune.button_guard) {
    queueTurn(R.dir);
  }
  const b = btnAt(x, y);
  if (b && b.up && pressBtn === b.id) b.fn(); // links open on finger-up (phones only allow that)
  pressBtn = null;
  if (press && press.pointerId === e.pointerId) press.held = false;
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', e => { swipes.delete(e.pointerId); pressBtn = null; if (press && press.pointerId === e.pointerId) press.held = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('touchmove', e => {
  if (e.target && typeof e.target.closest === 'function' && e.target.closest('textarea, input, .side-panel, #save-dom')) return;
  e.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());
