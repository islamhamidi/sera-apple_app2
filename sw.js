// Sera's Orchard: cache-first service worker. For a release, change VERSION here and every ?v= in index.html together.
const VERSION = 'v2.0.0', Q = '?v=40';
const CACHE = 'seras-orchard-' + VERSION;
const SCRIPTS = ['core', 'portal', 'i18n', 'lang', 'save', 'telemetry', 'audio', 'music', 'input', 'economy', 'orchard', 'run', 'run-draw', 'ui', 'visitors', 'orchard-draw', 'cards', 'pages', 'scenes', 'main'];
const FONTS = ['latin-500', 'latin-700', 'latin-ext-500', 'latin-ext-700', 'arabic-500', 'arabic-700'];
const ASSETS = ['./index.html', './privacy.html', './config.js' + Q, './assets/art.js?v=20', './manifest.json', './favicon.png', './icon-192.png', './icon-512.png',
  ...SCRIPTS.map(s => `./js/${s}.js${Q}`), ...FONTS.map(f => `./assets/fonts/baloo-${f}.woff2`)];

// If one file cannot be fetched the install fails, and the version already on the phone keeps working.
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('seras-orchard-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    const page = url.pathname.endsWith('/privacy.html') ? './privacy.html' : './index.html';
    e.respondWith(caches.match(page).then(hit => hit || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res && res.status === 200 && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); }
    return res;
  })));
});
