// Prend toujours la dernière version en ligne, et la copie gardée quand il n'y a pas de connexion.
const CACHE = 'conteur-2';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(['./', 'manifest.webmanifest', 'icone-180.png', 'icone-512.png', 'pdf-lecteur.js', 'pdf-moteur.js'].map(f => c.add(new Request(f, { cache: 'reload' })))))); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  const vieux = (await caches.keys()).filter(k => k.startsWith('conteur-') && k !== CACHE);
  await Promise.all(vieux.map(k => caches.delete(k)));
  await self.clients.claim();
  if (vieux.length) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const reseau = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    const garde = () => c.match(e.request, { ignoreSearch: true });
    try { return await Promise.race([reseau, new Promise((_, ko) => setTimeout(ko, 4000))]); }
    catch { return await garde() || await reseau.catch(async () => (e.request.mode === 'navigate' && await c.match('./')) || Response.error()); }
  })());
});
