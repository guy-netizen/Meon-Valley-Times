// Offline support for the prototype.
// Pages, manifest and icons: network first (so updates show straight away), cache as fallback.
// Data (.json): network first too, so map and placement updates show straight away.
// Other same-origin files: cache first.
const CACHE = 'mvt-v26';
const SHELL = ['./', 'index.html', 'assets/css/styles.css?v=26', 'assets/js/data.js?v=26', 'assets/js/ads.js?v=26', 'assets/js/app.js?v=26', 'assets/img/logo.png', 'assets/img/logo-white.png', 'assets/img/hills.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const fresh = req => fetch(req.mode === 'navigate' ? req : new Request(req, { cache: 'no-cache' })).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; }).catch(() => caches.match(req));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate' || /manifest|icon|favicon|\.js$|\.css$|\.json$/.test(url.pathname)) { e.respondWith(fresh(req)); return; }
  e.respondWith(caches.match(req).then(r => r || fresh(req)));
});
