/* =====================================================================
   Drill — mode hors-ligne (service worker)
   ---------------------------------------------------------------------
   En ligne : chaque fichier de l'appli est demandé au serveur (donc
   toujours la dernière version publiée), puis gardé en réserve.
   Hors ligne, ou réseau trop lent : la réserve prend le relais.
   Les appels à l'IA (Assistant, scanner, RCP) ne passent jamais ici.
   ===================================================================== */
const RESERVE = 'drill-hors-ligne-v1';
const POLICES = 'drill-polices-v1';
const DELAI = 4000;   // au-delà, on sert la réserve sans attendre le réseau

// Indispensable au premier lancement hors ligne
const ESSENTIEL = [
  './', 'index.html', 'manifest.webmanifest',
  'recos.js', 'medicaments.js', 'topiques.js', 'medicodex.js', 'has.js', 'cr-actes.js', 'cr.js', 'lexique.js', 'dictee.js', 'lecteur-pdf.js',
  'vendor/motion.js', 'ccam-dentaire.json', 'bdpm.json',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png',
];
// Utile mais plus lourd : mis en réserve sans bloquer l'installation
const BONUS = [
  'vendor/pdfjs/pdf.min.js', 'vendor/pdfjs/pdf.worker.min.js',
  'docs/has-2026-antibiotiques-fiche-synthese.pdf', 'docs/has-2026-antibiotiques-recommandations.pdf',
  'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(RESERVE);
    await c.addAll(ESSENTIEL.map(u => new Request(u, { cache: 'reload' })));
    // le reste en arrière-plan : un échec ici n'empêche pas le mode hors-ligne
    Promise.all(BONUS.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const garder = new Set([RESERVE, POLICES]);
    for (const k of await caches.keys()) if (!garder.has(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Réseau d'abord (avec délai maximal), réserve sinon
async function reseauPuisReserve(req, cle) {
  const c = await caches.open(RESERVE);
  const reseau = fetch(req).then(r => {
    if (r && r.ok && r.type === 'basic') c.put(cle || req, r.clone()).catch(() => {});
    return r;
  });
  let minuteur;
  const delai = new Promise(ok => { minuteur = setTimeout(ok, DELAI); });
  try {
    const r = await Promise.race([reseau, delai]);
    if (r) { clearTimeout(minuteur); return r; }
  } catch (err) { clearTimeout(minuteur); }
  // réseau lent ou absent : la réserve, sinon on attend quand même le réseau
  const enReserve = await c.match(cle || req, { ignoreSearch: true });
  if (enReserve) { reseau.catch(() => {}); return enReserve; }
  return reseau;
}

// Polices Google : réserve d'abord (elles ne changent pas), mise à jour discrète
async function polices(req) {
  const c = await caches.open(POLICES);
  const enReserve = await c.match(req);
  const reseau = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()).catch(() => {}); return r; });
  if (enReserve) { reseau.catch(() => {}); return enReserve; }
  return reseau;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // IA, envois : jamais interceptés
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { e.respondWith(polices(req)); return; }
  if (url.origin !== self.location.origin) return;
  if (req.headers.has('range')) return;                   // lecture partielle d'un PDF : laissée au navigateur
  if (req.mode === 'navigate') { e.respondWith(reseauPuisReserve(req, new URL('./', self.location).href)); return; }
  e.respondWith(reseauPuisReserve(req));
});
