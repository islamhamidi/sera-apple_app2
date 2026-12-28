// Plays the real game on a phone-sized screen with real touches, the real clock and real saves.
// npm test
const { chromium } = require('playwright'), serve = require('./serve');
let bad = 0;
const { AsyncLocalStorage } = require('async_hooks'), group = new AsyncLocalStorage(); // the groups run side by side; each keeps its own lines together
const check = (name, ok, more = '') => { group.getStore().push((ok ? 'ok    ' : 'FAIL  ') + name + (ok ? '' : '  ' + JSON.stringify(more))); if (!ok) bad++; };
const KEY = 'seras-orchard-beta1-v1';

async function phone(b, url, { save, sw = 'block', ...opt } = {}) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, serviceWorkers: sw, ...opt }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  if (save) await p.addInitScript(([k, v]) => { if (!sessionStorage.seeded) { localStorage.setItem(k, v); sessionStorage.seeded = 1; } }, [KEY, typeof save === 'string' ? save : JSON.stringify(save)]);
  await p.goto(url); await p.waitForFunction(() => typeof BTN !== 'undefined' && BTN.length > 0); await p.waitForTimeout(400);
  const at = async (x, y) => p.evaluate(([x, y]) => { const r = document.getElementById('game').getBoundingClientRect(), k = r.width / W; return [r.left + x * k, r.top + y * k]; }, [x, y]);
  const g = {
    p, c, errs, at, get: f => p.evaluate(f),
    touch: async (x, y) => p.touchscreen.tap(...await at(x, y)),
    tap: async id => { await p.waitForFunction(id => BTN.some(q => q.id === id), id, { timeout: 5000 }); await p.waitForTimeout(260); const q = await p.evaluate(id => { const q = BTN.find(q => q.id === id); return [q.x + q.w / 2, q.y + q.h / 2]; }, id); await g.touch(...q); await p.waitForTimeout(320); },
    swipe: async (dx, dy) => { const cdp = g.cdp = g.cdp || await c.newCDPSession(p), [x, y] = [196, 600]; const s = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }); await s('touchStart', [{ x, y }]); for (let i = 1; i <= 3; i++) await s('touchMove', [{ x: x + dx * i * 20, y: y + dy * i * 20 }]); await s('touchEnd', []); },
  };
  return g;
}

const tests = {
  async 'first minutes'(b, url) {
    const g = await phone(b, url);
    await g.tap(await g.get(() => BTN.find(q => /play|start/.test(q.id)).id));
    check('first launch shows only what a new player needs', await g.get(() => scene === 'play' && !OPEN.shop()), await g.get(() => scene));
    const [tx, ty] = await g.get(() => [360, worldY() + 420]);
    for (let i = 0; i < 6; i++) { await g.touch(tx, ty); await g.p.waitForTimeout(90); }
    check('six touches fill the appetite', await g.get(() => S.taps >= 5 && S.appetite >= appetiteNeed()), await g.get(() => [S.taps, S.appetite]));
    await g.tap(await g.get(() => BTN.find(q => /run|feed/.test(q.id)).id));
    check('the run opens', await g.get(() => scene === 'run'), await g.get(() => scene));
    await g.p.waitForTimeout(600); await g.swipe(1, 0); await g.p.waitForTimeout(500);
    const d1 = await g.get(() => R.dir); await g.swipe(0, -1); await g.p.waitForTimeout(350); const d2 = await g.get(() => R.dir);
    check('a swipe turns Sera', d1 === 'right' && d2 === 'up', [d1, d2]);
    await g.p.waitForFunction(() => scene === 'harvest', null, { timeout: 25000 }).catch(() => {});
    check('the run ends on the harvest card', await g.get(() => scene === 'harvest'), await g.get(() => scene));
    await g.p.waitForTimeout(2500); await g.tap('collect').catch(() => {});
    check('collecting returns to the orchard', await g.get(() => scene === 'play' && S.runs === 1), await g.get(() => [scene, S.runs, BTN.map(q => q.id)]));
    check('no errors', !g.errs.length, g.errs);
  },
  async 'settings and saves'(b, url) {
    const g = await phone(b, url, { save: mid });
    await g.tap(await g.get(() => BTN.find(q => /play|start/.test(q.id)).id));
    if (await g.get(() => scene === 'away')) await g.tap(await g.get(() => BTN[BTN.length - 1].id));
    await g.tap('tab-settings');
    const h0 = await g.get(() => S.haptics), r0 = await g.get(() => S.reduce);
    await g.tap('st-haptic'); await g.tap('st-still');
    check('switches change', await g.get(() => [S.haptics, S.reduce].join()) === [!h0, !r0].join());
    const sl = await g.get(() => { const q = BTN.find(q => q.id === 'sl-music'); return [q.x + q.w * 0.3, q.y + q.h / 2]; }); await g.touch(...sl); await g.p.waitForTimeout(200);
    check('the music slider moves', await g.get(() => S.music) < 0.65, await g.get(() => S.music));
    await g.tap('lang-ar'); check('language switches', await g.get(() => L('Play')) === 'العب');
    await g.tap('tab-play').catch(() => g.tap('tab-orchard'));
    const before = await g.get(() => { save(true); return [S.haptics, S.reduce, S.lang, S.loop, S.vitamins, S.seeds, S.album.sami ? 1 : 0].join(); });
    await g.p.reload(); await g.p.waitForTimeout(900);
    check('everything survives a reload', await g.get(() => [S.haptics, S.reduce, S.lang, S.loop, S.vitamins, S.seeds, S.album.sami ? 1 : 0].join()) === before, before);
    const code = await g.get(() => exportSaveString()), other = await phone(b, url);
    const r = await other.p.evaluate(c => { const o = importSaveString(c); return [o.ok, S.loop, S.vitamins]; }, code);
    check('a save code moves to another phone', r[0] !== false && r[1] === mid.loop && r[2] === mid.vitamins, r);
    check('a bad code is refused', await other.p.evaluate(() => { const l = S.loop; const o = importSaveString('SO1:rubbish'); return !o.ok && S.loop === l; }));
    check('no errors', !g.errs.length && !other.errs.length, [...g.errs, ...other.errs]);
  },
  async 'old and broken saves'(b, url) {
    const old = JSON.parse(JSON.stringify(mid)); delete old.era; delete old.album; delete old.music; old.loop = 9;
    const g = await phone(b, url, { save: old });
    const r = await g.get(() => [S.era, S.loop, S.loopApples / loopGoal(), S.album && typeof S.album, Number.isFinite(S.music)]);
    check('a 1.5 save opens with its progress', r[0] === 2 && r[1] === 9 && r[2] >= 0 && r[3] === 'object' && r[4], r);
    const v = await g.get(() => { save(true); return S.vitamins; }); await g.p.reload(); await g.p.waitForTimeout(800);
    check('it is converted once only', await g.get(() => S.vitamins) === v, v);
    for (const s of ['{"loop":', 'null', '{}']) { const q = await phone(b, url, { save: s }); check('opens with the broken save ' + s, !q.errs.length && await q.get(() => S.loop === 1 && scene === 'title'), q.errs); await q.c.close(); }
    check('no errors', !g.errs.length, g.errs);
  },
  async 'offline and update'(b, url) {
    const g = await phone(b, url, { sw: 'allow' });
    await g.p.evaluate(() => navigator.serviceWorker.ready); await g.p.waitForFunction(async () => (await caches.keys()).length === 1 && navigator.serviceWorker.controller);
    const missing = await g.p.evaluate(async () => { const out = []; for (const e of performance.getEntriesByType('resource')) if (e.name.startsWith(location.origin) && !e.name.includes('sw.js') && !await caches.match(e.name)) out.push(e.name); return out; });
    check('every file the game loads is kept for offline play', !missing.length, missing);
    await g.c.setOffline(true); await g.p.reload(); await g.p.waitForTimeout(900);
    check('it starts in airplane mode', await g.get(() => scene === 'title' && BTN.length > 0 && document.fonts.check('700 24px "Baloo Bhaijaan 2"')));
    await g.p.goto(url + 'privacy.html?lang=en'); check('the privacy page opens in airplane mode', await g.p.title().then(t => t.startsWith('Privacy')));
    await g.c.setOffline(false); check('no errors', !g.errs.length, g.errs);
  },
  async 'App Store build'(b, url) { // a stand-in for the iOS shell and its storage
    const c = await b.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(m => { window.__buzz = []; const kept = { v: m }; window.__kept = kept; window.Capacitor = { isNativePlatform: () => true, Plugins: { Preferences: { get: async () => ({ value: kept.v }), set: async o => { kept.v = o.value; } }, Haptics: { impact: o => __buzz.push(o.style), notification: o => __buzz.push(o.type) } } }; }, JSON.stringify({ ...mid, saveRev: 7 }));
    await p.goto(url); await p.waitForTimeout(900);
    check('progress comes back after iOS clears the web storage', await p.evaluate(() => S.loop === 4 && S.vitamins === 400));
    check('no website worker is installed', await p.evaluate(async () => !(await navigator.serviceWorker.getRegistration())));
    await p.touchscreen.tap(196, 400); check('native vibration is used, and the switch turns it off', await p.evaluate(() => { S.haptics = true; __buzz.length = 0; buzz('success'); const on = __buzz.join(); S.haptics = false; buzz('heavy'); return on === 'SUCCESS' && __buzz.length === 1; }));
    check('it never asks to be added to the home screen', await p.evaluate(() => { startGame(); S.loop = 2; S.a2hsShown = false; S.weedSeen = true; afterUnlock(); return scene === 'play'; }));
    check('saves reach native storage', await p.evaluate(() => { save(true); return JSON.parse(__kept.v).saveRev > 7; }));
    check('no errors', !errs.length, errs);
  },
  async 'every kind of run'(b, url) {
    const c = await b.newContext({ viewport: { width: 393, height: 852 }, serviceWorkers: 'block' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { let t = 0; window.__adv = d => { t += d; }; window.GAME_CLOCK = { now: () => t }; }); await p.goto(url); await p.waitForTimeout(700);
    for (const [kind, reduce] of [['Run', false], ['DailyRun', false], ['EndlessRun', false], ['ZenRun', false], ['EndlessRun', true]]) {
      const r = await p.evaluate(([kind, reduce, m]) => {
        S = Object.assign(freshSave(), JSON.parse(JSON.stringify(m))); S.reduce = reduce; S.loop = 15; startGame(); scene = 'play';
        const go = n => { for (let i = 0; i < n; i++) { __adv(1 / 60); step(); if (i % 20 === 0) drawFrame(); } };
        ({ Run: startRun, DailyRun: startDailyRun, EndlessRun: startEndlessRun, ZenRun: startZenRun })[kind](); const opened = scene;
        const dirs = ['right', 'up', 'left', 'down']; for (let i = 0; i < 400 && scene === 'run'; i++) { queueTurn(dirs[i % 4]); go(i % 7 === 0 ? 40 : 20); if (i % 5 === 0 && R.apple && !R.dead) for (const w of ['wide', 'ghost', 'portal', 'magnet']) if (typeof TWISTS !== 'undefined' && TWISTS.some(t => t.id === w)) { startTwist(w); break; } }
        if (scene === 'run') { endRun(); go(200); } go(300); return [opened, scene, S.zenSnacks >= 0];
      }, [kind, reduce, mid]);
      check(`${kind}${reduce ? ' with less motion' : ''} plays to its end card`, r[0] === 'run' && r[1] !== 'run', r);
    }
    check('no errors', !errs.length, errs);
  },
};
const mid = { era: 2, apples: 5e6, loopApples: 2e6, totalApples: 9e9, vitamins: 400, loop: 4, up: { bites: 20, juicy: 3 }, helpers: { snacklet: 4 }, firstRun: false, taps: 900, runs: 14, bestRun: 9, seeds: 55, totalSeeds: 90, lastSeen: Date.now(), seenLoop: 4, a2hsShown: true, album: { sami: 1 }, lang: 'en' };

// Only localhost can be reached, so test play never lands in the game's real statistics.
(async () => {
  const srv = await serve(), b = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost'] }), only = process.argv[2];
  await Promise.all(Object.entries(tests).filter(([name]) => !only || name.includes(only)).map(([name, t]) => group.run([], async () => {
    try { await t(b, srv.url); } catch (e) { check('ran to the end', false, e.message.split('\n')[0]); }
    console.log(['\n' + name, ...group.getStore()].join('\n'));
  })));
  await b.close(); srv.close(); console.log(bad ? `\n${bad} failed` : '\nall passed'); process.exitCode = bad ? 1 : 0;
})();
