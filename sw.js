/* =====================================================================
   Drill — mode hors-ligne (service worker)
   ---------------------------------------------------------------------
   En ligne : chaque fichier de l'appli est revérifié auprès du serveur
   (donc toujours la dernière version publiée), puis gardé en réserve.
   Réseau absent ou trop lent à l'ouverture : la page ET tous ses
   fichiers viennent de la réserve, pour ne jamais mélanger deux
   versions de Drill (cause de plantages au lancement).
   Les appels à l'IA (Assistant, scanner, RCP) ne passent jamais ici.
   ===================================================================== */
const RESERVE = 'drill-hors-ligne-v1';
const POLICES = 'drill-polices-v1';
const DELAI_PAGE = 2000;   // ouverture : au-delà, la réserve sert la page sans attendre le réseau
const DELAI = 4000;        // fichiers d'une page venue du réseau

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

// Requête au serveur, toujours revérifiée (le cache HTTP de GitHub Pages garde sinon
// jusqu'à 10 minutes une ancienne version de certains fichiers et pas des autres)
async function auServeur(req) {
  if (req.mode === 'navigate') {
    const r = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });
    return r.redirected ? Response.redirect(r.url, 302) : r;
  }
  return fetch(req, { cache: 'no-cache' });
}
const garderEnReserve = (c, cle, r) => { if (r && r.ok && r.type === 'basic') return c.put(cle, r.clone()).catch(() => {}); };

// Pages ouvertes depuis la réserve : leurs fichiers viennent aussi de la réserve
const DEPUIS_RESERVE = new Set();

// Réserve mise à jour d'un bloc : tous les fichiers essentiels, ou rien
let rafraichissement = null;
function rafraichirTout() {
  if (rafraichissement) return rafraichissement;
  rafraichissement = (async () => {
    const reponses = await Promise.all(ESSENTIEL.map(u => fetch(u, { cache: 'no-cache' })));
    if (reponses.some(r => !r.ok)) return;
    const c = await caches.open(RESERVE);
    await Promise.all(reponses.map((r, i) => c.put(ESSENTIEL[i], r)));
  })().catch(() => {}).finally(() => { rafraichissement = null; });
  return rafraichissement;
}

// Ouverture d'une page : réseau d'abord (délai court), réserve sinon
async function page(e) {
  const req = e.request, c = await caches.open(RESERVE);
  const cle = new URL('./', self.location).href;
  const enReserve = () => c.match(req, { ignoreSearch: true }).then(r => r || c.match(cle));
  const depuisReserve = r => { if (e.resultingClientId) DEPUIS_RESERVE.add(e.resultingClientId); return r; };
  if (self.navigator && self.navigator.onLine === false) {
    const r = await enReserve(); if (r) return depuisReserve(r);
  }
  const reseau = auServeur(req);
  let minuteur, servie = false;
  const delai = new Promise(ok => { minuteur = setTimeout(ok, DELAI_PAGE); });
  try {
    const r = await Promise.race([reseau, delai]);
    if (r) {
      clearTimeout(minuteur); servie = true;
      if (new URL(req.url).pathname === new URL(cle).pathname) garderEnReserve(c, cle, r);
      return r;
    }
  } catch (err) { clearTimeout(minuteur); }
  const r = await enReserve();
  if (r) {
    // le réseau finit par répondre : toute la réserve passe à la nouvelle version, d'un bloc, pour la prochaine ouverture
    e.waitUntil(reseau.then(n => { if (!servie && n && n.ok) return rafraichirTout(); }).catch(() => {}));
    return depuisReserve(r);
  }
  return reseau;
}

// Fichiers d'une page : réseau d'abord (avec délai maximal), réserve sinon
async function fichier(e) {
  const req = e.request, c = await caches.open(RESERVE);
  if (DEPUIS_RESERVE.has(e.clientId)) {
    const r = await c.match(req, { ignoreSearch: true });
    if (r) return r;
  }
  const reseau = auServeur(req).then(r => { garderEnReserve(c, req, r); return r; });
  let minuteur;
  const delai = new Promise(ok => { minuteur = setTimeout(ok, DELAI); });
  try {
    const r = await Promise.race([reseau, delai]);
    if (r) { clearTimeout(minuteur); return r; }
  } catch (err) { clearTimeout(minuteur); }
  // réseau lent ou absent : la réserve, sinon on attend quand même le réseau
  const enReserve = await c.match(req, { ignoreSearch: true });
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
  if (req.mode === 'navigate') { e.respondWith(page(e)); return; }
  e.respondWith(fichier(e));
});
