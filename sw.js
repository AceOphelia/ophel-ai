// ophel.ai service worker: uygulamanın kendisini önbelleğe alır, böylece
// internet yokken de açılır (koç cevapları için internet gerekir).
const VERSION = 'ophel-v20';
const SHELL = [
  './',
  './index.html',
  './config.js',
  './soru-bankasi.js',
  './bahce.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './img/ophelia-2.jpg'
];
const CDN = ['https://cdnjs.cloudflare.com', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return; // yapay zeka istekleri (POST) asla önbelleğe alınmaz
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (!same && !CDN.includes(url.origin)) return;

  // Sayfa: önce ağ (güncel sürüm), olmazsa önbellek
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(r => { caches.open(VERSION).then(c => c.put('./index.html', r.clone())); return r; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Diğer dosyalar: önbellekten hemen ver, arkada güncelle
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(same ? new Request(req, { cache: 'no-cache' }) : req)
        .then(r => { if (r.ok || r.type === 'opaque') caches.open(VERSION).then(c => c.put(req, r.clone())); return r; })
        .catch(() => hit);
      return hit || net;
    })
  );
});

// Bildirime dokununca uygulamayı öne getir
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) if ('focus' in c) return c.focus();
      return self.clients.openWindow('./#oda');
    })
  );
});
