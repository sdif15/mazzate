/* Tiene tutto il gioco nel telefono: dopo la prima apertura si gioca senza internet (l'online no, ovviamente).
   Quando cambi un file, aumenta VERSIONE: i telefoni si aggiornano da soli alla riapertura. */
const VERSIONE = 'mazzate-1.9.1b';
const FILE = ['./', 'index.html', 'manifest.webmanifest', 'css/stile.css', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'font/slab.woff2', 'font/barlow600.woff2', 'font/barlow800.woff2', 'lib/three.module.min.js', 'lib/three.core.min.js', 'img/gruppo.webp', 'img/gruppo-v.webp', 'img/volti.webp', 'img/negozio.webp',
  ...['cortile', 'piazza', 'casale', 'chiesa', 'montegrappa', 'palestra'].map(a => `img/ar_${a}.webp`),
  ...['accessori', 'anim', 'app', 'arene', 'clip', 'comandi', 'corpo', 'effetti', 'figura', 'forma', 'furie', 'gente', 'ia', 'materiali', 'mosse', 'negozio', 'online', 'operaio', 'personaggi', 'pezzi', 'posa', 'progressi', 'pubblico', 'regia', 'rete', 'ritmo', 'salone', 'scene', 'scuola', 'sim', 'snello', 'stoffa', 'storia', 'suono', 'testa', 'testi', 'torneo', 'viso'].map(f => `js/${f}.js`)];
addEventListener('install', e => e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mazzate-') && n !== VERSIONE).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.apk')) return; e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
