// Service worker de Equipo DXD: recibe notificaciones push y abre la sección correcta al tocarlas.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'Equipo DXD', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Equipo DXD', {
    body: d.body || '', tag: d.tag, image: d.image, icon: 'icon-192.png', badge: 'icon-192.png', lang: 'es',
    data: { url: d.url || '#/anuncios' }
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const destino = new URL(self.registration.scope + (e.notification.data && e.notification.data.url || ''), self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) { if (w.url.startsWith(self.registration.scope)) { await w.focus(); return w.navigate(destino).catch(() => {}); } }
    return self.clients.openWindow(destino);
  })());
});
