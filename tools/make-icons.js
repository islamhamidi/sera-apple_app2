// Draws the app icons and the launch picture from the game's own art. node tools/make-icons.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), serve = require('../tests/serve');
const root = path.join(__dirname, '..'), IOS = path.join(root, 'ios/App/App/Assets.xcassets');
(async () => {
  const srv = await serve(), b = await chromium.launch(), p = await b.newPage({ serviceWorkers: 'block' });
  await p.goto(srv.url); await p.waitForFunction(() => typeof IMG !== 'undefined' && ready(IMG['sera-face']) && ready(IMG.apple));
  const make = (size, kind) => p.evaluate(([n, kind]) => {
    const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { alpha: kind === 'round' }); g.imageSmoothingQuality = 'high'; const u = n / 1024;
    if (kind === 'splash') { g.fillStyle = '#cfe0b1'; g.fillRect(0, 0, n, n); const s = n * 0.16; g.drawImage(IMG['sera-face'], (n - s) / 2, (n - s) / 2, s, s); return c.toDataURL('image/png'); }
    if (kind === 'round') { g.beginPath(); g.roundRect(0, 0, n, n, n * 0.22); g.clip(); }
    const bg = g.createRadialGradient(n / 2, n * 0.46, 0, n / 2, n * 0.46, n * 0.75); bg.addColorStop(0, '#fff3d6'); bg.addColorStop(0.55, '#f7c3d9'); bg.addColorStop(1, '#e58ab8'); g.fillStyle = bg; g.fillRect(0, 0, n, n);
    g.save(); g.translate(n / 2, n * 0.5); g.fillStyle = 'rgba(255, 250, 240, 0.38)'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-95 * u, -900 * u); g.lineTo(95 * u, -900 * u); g.fill(); } g.restore();
    const im = IMG['sera-face'], t = document.createElement('canvas'); t.width = im.naturalWidth; t.height = im.naturalHeight; const tg = t.getContext('2d'); tg.drawImage(im, 0, 0);
    const d = tg.getImageData(0, 0, t.width, t.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) if (d[(y * t.width + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = 800 * u, h = w * (y1 - y0) / (x1 - x0), x = (n - w) / 2, y = n * 0.515 - h / 2;
    g.shadowColor = 'rgba(90, 53, 39, 0.35)'; g.shadowOffsetY = 18 * u; g.shadowBlur = 26 * u; g.drawImage(im, x0, y0, x1 - x0, y1 - y0, x, y, w, h);
    return c.toDataURL('image/png');
  }, [size, kind]);
  const put = async (file, size, kind) => { if (fs.existsSync(path.dirname(file))) fs.writeFileSync(file, Buffer.from((await make(size, kind)).split(',')[1], 'base64')); };
  await put(path.join(root, 'icon-512.png'), 512, 'full'); await put(path.join(root, 'icon-192.png'), 192, 'full'); await put(path.join(root, 'favicon.png'), 96, 'round');
  await put(path.join(IOS, 'AppIcon.appiconset/AppIcon-512@2x.png'), 1024, 'full');
  for (const s of ['', '-1', '-2']) await put(path.join(IOS, `Splash.imageset/splash-2732x2732${s}.png`), 2732, 'splash');
  await b.close(); srv.close();
})();
