/* =====================================================================
   Drill — Visionneuse PDF intégrée (PDF.js, vendor/pdfjs)
   Dans l'app installée sur l'écran d'accueil, un PDF de l'app s'ouvrait
   dans la même fenêtre, sans barre de navigation : impossible d'en sortir.
   Ici le document s'affiche par-dessus l'app, avec une croix, le numéro
   de page et le zoom. Seules les pages proches de l'écran sont dessinées.
   ===================================================================== */
const LPDF = { doc: null, el: null, zoom: 1, ratio: 1.414, obs: null, jeton: 0, charge: null };
const LPDF_ZOOMS = [1, 1.5, 2, 3];
function chargerPDFjs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (LPDF.charge) return LPDF.charge;
  LPDF.charge = new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = 'vendor/pdfjs/pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js'; ok(window.pdfjsLib); };
    s.onerror = () => { LPDF.charge = null; ko(new Error('PDF.js indisponible')); };
    document.head.appendChild(s);
  });
  return LPDF.charge;
}
const ICO_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

async function ouvrirPDF(url, titre, page) {
  if (LPDF.el) fermerPDF(true);
  const jeton = ++LPDF.jeton;
  LPDF.zoom = 1;
  const el = document.createElement('div');
  el.className = 'lpdf'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', titre);
  el.innerHTML = `<header class="lpdf-tete">
      <button class="lpdf-x" aria-label="Fermer le document">${ICO_X}</button>
      <div class="lpdf-titre"><b>${esc(titre)}</b><small id="lpdfPage">Ouverture…</small></div>
      <div class="lpdf-zoom"><button data-z="-1" aria-label="Dézoomer">−</button><button data-z="1" aria-label="Zoomer">+</button></div>
    </header>
    <div class="lpdf-corps"><div class="lpdf-pages"><p class="lpdf-attente"><span class="roue sombre"></span>Ouverture du document…</p></div></div>`;
  document.body.appendChild(el);
  LPDF.el = el;
  document.documentElement.classList.add('lpdf-ouvert');
  anime(el, { transform: ['translateY(100%)', 'translateY(0%)'] }, { type: 'spring', bounce: 0, visualDuration: .38 });
  try { history.pushState({ lpdf: 1 }, ''); } catch (e) {}
  el.querySelector('.lpdf-x').onclick = () => fermerPDF();
  el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => zoomerPDF(Number(b.dataset.z)));
  const corps = el.querySelector('.lpdf-corps');
  corps.addEventListener('scroll', () => majPagePDF(), { passive: true });
  // double-tap : zoom avant / retour
  let dernier = 0;
  corps.addEventListener('touchend', ev => { const t = Date.now(); if (t - dernier < 300) { ev.preventDefault(); zoomerPDF(LPDF.zoom > 1 ? -9 : 1); dernier = 0; } else dernier = t; });
  try {
    const lib = await chargerPDFjs();
    const doc = await lib.getDocument({ url, disableRange: true, disableStream: true }).promise;
    if (jeton !== LPDF.jeton) { doc.destroy(); return; }
    LPDF.doc = doc;
    const p1 = await doc.getPage(1), v = p1.getViewport({ scale: 1 });
    LPDF.ratio = v.height / v.width;
    construirePagesPDF();
    if (page > 1) requestAnimationFrame(() => { const c = el.querySelector(`.lpdf-page[data-p="${page}"]`); if (c) corps.scrollTop = c.offsetTop - 8; majPagePDF(); });
    majPagePDF();
  } catch (e) {
    if (jeton !== LPDF.jeton) return;
    el.querySelector('.lpdf-pages').innerHTML = `<div class="lpdf-attente"><p><b>Document indisponible</b></p><p class="sous">Vérifie ta connexion, puis réessaie.</p><button class="btn sec" id="lpdfRe" style="margin-top:12px">Réessayer</button></div>`;
    el.querySelector('#lpdfRe').onclick = () => ouvrirPDF(url, titre, page);
    el.querySelector('#lpdfPage').textContent = '';
  }
}
function construirePagesPDF() {
  const el = LPDF.el, doc = LPDF.doc; if (!el || !doc) return;
  const zone = el.querySelector('.lpdf-pages'), corps = el.querySelector('.lpdf-corps');
  const larg = Math.round((corps.clientWidth - 24) * LPDF.zoom);
  zone.style.width = (larg + 24) + 'px';
  zone.innerHTML = Array.from({ length: doc.numPages }, (_, i) => `<div class="lpdf-page" data-p="${i + 1}" style="width:${larg}px;height:${Math.round(larg * LPDF.ratio)}px"><span class="lpdf-num">${i + 1}</span></div>`).join('');
  if (LPDF.obs) LPDF.obs.disconnect();
  LPDF.obs = new IntersectionObserver(entrees => entrees.forEach(en => {
    const d = en.target;
    if (en.isIntersecting) dessinerPagePDF(d);
    else { const c = d.querySelector('canvas'); if (c) { c.width = 0; c.height = 0; c.remove(); delete d.dataset.rendu; } }   // libère la mémoire loin de l'écran
  }), { root: corps, rootMargin: '120% 0px' });
  zone.querySelectorAll('.lpdf-page').forEach(d => LPDF.obs.observe(d));
}
async function dessinerPagePDF(d) {
  if (d.dataset.rendu) return;
  d.dataset.rendu = '1';
  const doc = LPDF.doc, n = Number(d.dataset.p), z = LPDF.zoom;
  try {
    const page = await doc.getPage(n);
    if (!d.isConnected || z !== LPDF.zoom) return;
    const larg = d.clientWidth, v0 = page.getViewport({ scale: 1 });
    const dpr = Math.min(window.devicePixelRatio || 1, z > 1.5 ? 2 : 2.5);
    const v = page.getViewport({ scale: larg / v0.width * dpr });
    d.style.height = Math.round(larg * v0.height / v0.width) + 'px';
    const c = document.createElement('canvas');
    c.width = Math.floor(v.width); c.height = Math.floor(v.height);
    await page.render({ canvasContext: c.getContext('2d', { alpha: false }), viewport: v }).promise;
    if (!d.isConnected || !d.dataset.rendu) return;
    d.appendChild(c);
    anime(c, { opacity: [0, 1] }, { duration: .2 });
  } catch (e) { delete d.dataset.rendu; }
}
function majPagePDF() {
  const el = LPDF.el, doc = LPDF.doc; if (!el) return;
  const out = el.querySelector('#lpdfPage'); if (!doc) return;
  const corps = el.querySelector('.lpdf-corps'), y = corps.scrollTop + corps.clientHeight * .35;
  let n = 1; el.querySelectorAll('.lpdf-page').forEach(d => { if (d.offsetTop <= y) n = Number(d.dataset.p); });
  out.textContent = `Page ${n} sur ${doc.numPages}${LPDF.zoom > 1 ? ` · zoom ×${String(LPDF.zoom).replace('.', ',')}` : ''}`;
}
function zoomerPDF(sens) {
  if (!LPDF.doc) return;
  const i = LPDF_ZOOMS.indexOf(LPDF.zoom), j = sens === -9 ? 0 : Math.max(0, Math.min(LPDF_ZOOMS.length - 1, i + sens));
  if (j === i) return;
  const corps = LPDF.el.querySelector('.lpdf-corps'), part = corps.scrollTop / Math.max(1, corps.scrollHeight);
  LPDF.zoom = LPDF_ZOOMS[j];
  construirePagesPDF();
  corps.scrollTop = part * corps.scrollHeight;
  corps.scrollLeft = (corps.scrollWidth - corps.clientWidth) / 2;
  majPagePDF();
}
function fermerPDF(sansHistorique) {
  const el = LPDF.el; if (!el) return;
  LPDF.el = null; LPDF.jeton++;
  if (LPDF.obs) { LPDF.obs.disconnect(); LPDF.obs = null; }
  if (LPDF.doc) { try { LPDF.doc.destroy(); } catch (e) {} LPDF.doc = null; }
  document.documentElement.classList.remove('lpdf-ouvert');
  const fin = () => el.remove();
  const a = anime(el, { transform: ['translateY(0%)', 'translateY(100%)'] }, { duration: .28, ease: [.4, 0, 1, 1] });
  if (a) a.finished.then(fin, fin); else fin();
  if (!sansHistorique && history.state && history.state.lpdf) { try { history.back(); } catch (e) {} }
}
window.addEventListener('popstate', () => { if (LPDF.el) fermerPDF(true); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && LPDF.el) fermerPDF(); });
/* Tout lien vers un PDF de l'app s'ouvre dans la visionneuse */
document.addEventListener('click', ev => {
  const a = ev.target.closest('a[href]'); if (!a) return;
  let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { return; }
  if (u.origin !== location.origin || !/\.pdf$/i.test(u.pathname)) return;
  ev.preventDefault(); ev.stopPropagation();
  ouvrirPDF(u.href, a.dataset.titre || a.textContent.replace(/[↗]/g, '').trim() || 'Document', Number(a.dataset.page) || Number((u.hash.match(/page=(\d+)/) || [])[1]) || 1);
}, true);
