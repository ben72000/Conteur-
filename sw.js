// Fait fonctionner l'application sans connexion. Change VERSION à chaque mise à jour du code.
const VERSION = 'conteur-1';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'js/app.js', 'js/base.js', 'js/lecteur.js', 'js/livre/zip.js', 'js/livre/epub.js', 'js/livre/demo.js', 'js/analyse/dialogues.js', 'js/voix/appareil.js', 'js/voix/azure.js', 'js/voix/distribution.js', 'js/ui/outils.js', 'js/ui/reglages.js', 'js/ui/voix.js', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('conteur-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
