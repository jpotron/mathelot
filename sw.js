// Jeu disponible hors ligne. Changer JEU à chaque mise à jour.
const JEU = 'mathelot-3';
const FICHIERS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/base.js', 'js/creatures.js', 'js/dessins.js', 'js/jeu.js', 'js/moteur.js', 'js/outils.js', 'js/q-calcul.js', 'js/q-cp-monde.js', 'js/q-cp-nombres.js', 'js/q-formes.js', 'js/q-fractions.js', 'js/q-logique.js', 'js/q-mesures.js', 'js/q-nombres.js', 'js/q-poses.js', 'js/q-problemes.js', 'js/q-tresor.js', 'js/questions.js', 'js/sauvegarde.js', 'js/sons.js', 'icones/icone-192.png', 'icones/icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(JEU).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mathelot-') && x !== JEU).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Le réseau d'abord (toujours la dernière version), la copie si le téléphone est hors ligne ou si le réseau traine.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(JEU), copie = async () => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? await c.match('./') : null);
    const reseau = fetch(e.request).then(r => { if (r.status === 200) e.waitUntil(c.put(e.request, r.clone())); return r; });
    const lent = new Promise(f => setTimeout(f, 2500)).then(copie).then(r => r || reseau);
    try { return await Promise.race([reseau, lent]); } catch { return await copie() || Response.error(); }
  })());
});
