/* Service worker: tampilan dibuka dari cache, data donasi SELALU dari server.
   Naikkan nomor VERSI setiap kali mengunggah file baru. */
const VERSI = 'donasi-v6';
const KERANGKA = ['./', './index.html', './admin.html', './config.js', './manifest.webmanifest', './icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI)
    .then(c => c.addAll(KERANGKA.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith('donasi-') && x !== VERSI).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                       /* kiriman data ke Apps Script: jangan disentuh */
  const font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !font) return;    /* flyer dan lainnya: langsung ke jaringan */
  e.respondWith(caches.open(VERSI).then(async c => {
    const ada = await c.match(r, { ignoreSearch: !font });
    const baru = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; });
    if (ada) { e.waitUntil(baru.catch(() => {})); return ada; }
    return baru;
  }));
});
