// Service worker básico: guarda en caché lo que se visita para poder abrir la app sin conexión.
// Los mapas (teselas de OpenStreetMap) sí necesitan conexión.
const CACHE = 'connectart-v0.2.0';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('connectart-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Red primero (contenido actualizado) con caché como respaldo sin conexión
  e.respondWith(fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })
    .catch(() => caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match(new URL('./inicio/', self.registration.scope).href) : undefined))));
});
