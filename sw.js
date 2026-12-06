// Offline shell for the prototype: cache-first for app files, network-first for everything else.
const CACHE = 'mvt-v3';
const SHELL = ['./', 'index.html', 'assets/css/styles.css', 'assets/js/data.js', 'assets/js/app.js', 'assets/img/logo.png', 'assets/img/logo-white.png', 'assets/img/hills.png', 'assets/img/icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })));
  }
});
