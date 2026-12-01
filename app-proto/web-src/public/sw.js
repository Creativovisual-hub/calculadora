/* La prueba de notificaciones se quitó: este service worker se da de baja solo */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.registration.unregister()));
