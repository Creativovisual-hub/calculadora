/* Service worker mínimo: solo para la prueba de notificaciones push (no guarda caché) */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { cuerpo: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Caja Los Andes', {
    body: d.cuerpo || '',
    icon: '/icon-192.png',
    badge: '/favicon-48.png',
    image: d.imagen,
    tag: d.id || 'beneficio',
    data: { url: d.id ? `/?abrir=${d.id}` : '/' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil((async () => {
    const abiertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of abiertas) {
      c.postMessage({ tipo: 'abrir', url });
      return c.focus();
    }
    return self.clients.openWindow(url);
  })());
});
