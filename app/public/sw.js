// Minimale service worker: nodig om de omgeving als app te kunnen installeren.
// We bewaren niets offline, zodat leden altijd de nieuwste gegevens zien.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
