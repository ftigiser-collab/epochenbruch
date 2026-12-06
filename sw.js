/* Epochenbruch Service Worker – HTML network-first, Rest cache-first. VERSION bei jedem Update hochzählen. */
const VERSION = 'eb-v11';
const V = '11';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'].concat(['css/style.css', 'js/fx.js', 'js/figures.js', 'js/figures2.js', 'js/figures3.js', 'js/figures4.js', 'js/figures5.js', 'js/figures6.js', 'js/data.js', 'js/data_classes.js', 'js/data_special.js', 'js/core.js', 'js/meta.js', 'js/battle.js', 'js/battle2.js', 'js/finishers.js', 'js/finishers2.js', 'js/screens.js', 'js/data_extra.js', 'js/stage5.js', 'js/ui2.js', 'js/data_more.js', 'js/stage6.js', 'js/data_wasteland.js', 'js/figures7.js', 'js/cardfx.js', 'js/stage7.js', 'js/audio.js'].map(u => u + '?v=' + V));
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isHTML) {
    e.respondWith(fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return res; })));
  }
});
