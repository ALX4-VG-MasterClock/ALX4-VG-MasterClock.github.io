/* Service worker — fonctionnement hors ligne de l'atelier (PWA).
 * © 2026 Alexandre Vautour Gagnon — Tous droits réservés.
 * Stratégie : le noyau de l'atelier (Sceller, Vérifier, Dépose ton empreinte)
 * est mis en cache à l'installation ; le reste passe en réseau d'abord,
 * avec repli sur le cache. Aucune donnée personnelle n'est conservée :
 * seuls les fichiers publics du site sont mis en cache. */
const CACHE = 'sophia-atelier-v1';
const NOYAU = [
  '/',
  '/index.html',
  '/sceller.html',
  '/verifier.html',
  '/depose-empreinte.html',
  '/manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(NOYAU)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((cles) => Promise.all(cles.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copie = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copie));
        return r;
      })
      .catch(() => caches.match(e.request))
  );
});
