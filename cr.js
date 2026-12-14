/* =====================================================================
   Drill — Comptes rendus
   ---------------------------------------------------------------------
   Questionnaire (acte, dents et détails, anesthésie, gestes réalisés,
   prescription, suites), puis compte rendu prêt à copier, modifiable
   en un geste (dent, anesthésie, gestes…). Comptes rendus types
   enregistrés sur le téléphone. Liens avec Prescri'Dent (ordonnance
   dans les deux sens), le Codage express et l'assistant.
   Chargé après le script principal : il en utilise app, $, esc,
   aller, anime, toast, copierTexte, progressionHTML, RECO, P…
   Le catalogue des actes est dans cr-actes.js (window.CRD).
   ===================================================================== */
const nouveauCR = () => ({
  i: 0, sens: 1, courant: 0, ajout: false, fini: false, q: '',
  actes: [],
  anesth: { aucune: false, tech: [], produit: (() => { try { return localStorage.getItem('drill.cr.produit') || ''; } catch (e) { return ''; } })(), autre: '', carpules: 1 },
  presc: { fait: null, lignes: [], libres: [], source: '' },
  patient: { profil: null, age: '', poids: '' },   // profil null : déduit des actes (dent temporaire, pédodontie → enfant)
  suites: { consentement: true, oral: true, ecrit: true, incident: false, incidentTxt: '', rdv: [], rdvLibre: '', remarques: '' },
  contexte: '', favId: null, ouverts: [],
});
let CRS = nouveauCR();
const crActeNouveau = id => ({ id, dents: [], champs: {}, opts: {}, parDent: {}, optDents: {}, temp: !!(CRD.acte(id) || {}).temp });
const crMaj = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const crPhrase = t => { t = String(t || '').trim(); return t ? crMaj(t) + (/[.!?]$/.test(t) ? '' : '.') : ''; };
const ICO_CR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5M8.5 12.5h7M8.5 16h5"/></svg>';

/* ---------- Lecture d'un acte : s.o(geste), s.c(champ), s.dt (dents) ---------- */
function crS(a) {
  const def = CRD.acte(a.id) || { options: [], champs: [] };
  const dents = [...a.dents].sort((x, y) => x - y);
  const s = { dents, n: dents.length, dt: CRD.liste(dents.map(String)) };
  s.c = id => {
    if (a.champs[id] != null && !(Array.isArray(a.champs[id]) && !a.champs[id].length && !(def.champs.find(c => c.id === id) || {}).requis)) return a.champs[id];
    const ch = def.champs.find(c => c.id === id); if (!ch || ch.defaut == null) return a.champs[id] ?? null;
    return Array.isArray(ch.defaut) ? [...ch.defaut] : ch.defaut;
  };
  // valeur d'un champ propre à une dent (faces, matériau, type, nombre de canaux…)
  const propre = (x, id) => { const pd = a.parDent && a.parDent[x]; return pd && Object.prototype.hasOwnProperty.call(pd, id) ? pd : null; };
  s.pd = (d, id) => {
    let p = propre(d, id); if (p) return p[id];
    const d0 = dents[0], ch = (def.parDent || []).find(c => c.id === id);
    if ((d === d0 || d0 == null) && a.champs[id] != null) return a.champs[id];   // ancien format, une seule dent
    // chaque dent a son propre choix ; seul l'ancien format (un choix pour tout l'acte) vaut pour toutes les dents
    if (ch && ch.type === 'un' && d0 != null && d !== d0 && a.champs[id] != null) return a.champs[id];
    if (!ch || ch.defaut == null) return null;
    const v = typeof ch.defaut === 'function' ? ch.defaut(s, d) : ch.defaut;
    return Array.isArray(v) ? [...v] : v;
  };
  s.temp = dents.length ? dents.some(d => d >= 50) : !!a.temp;
  s.o = id => {
    const op = def.options.find(x => x.id === id);
    if (op && op.si && !op.si(s)) return false;   // geste proposé seulement dans certains cas (coiffage après une pulpotomie)
    if (id in a.opts) return !!a.opts[id];
    if (!op) return false;
    return typeof op.defaut === 'function' ? !!op.defaut(s) : !!op.defaut;
  };
  // dents concernées par un geste (coiffage, dépose…) : à choisir parmi les dents de l'acte
  s.odCand = id => { const op = def.options.find(x => x.id === id); return op && typeof op.dents === 'function' ? op.dents(s) : dents; };
  s.od = (id, pourTexte) => {
    const op = def.options.find(x => x.id === id) || {}, cand = s.odCand(id);
    if (cand.length <= 1) return cand;
    const v = a.optDents && a.optDents[id];
    if (Array.isArray(v)) return cand.filter(d => v.includes(d));
    const parDefaut = op.dentsDefaut ? op.dentsDefaut(s).filter(d => cand.includes(d)) : [];
    return pourTexte && parDefaut.length === dents.length ? [] : parDefaut;   // toutes les dents par défaut : inutile de les citer
  };
  return s;
}
const crMotif = a => { const def = CRD.acte(a.id); if (!def) return null; return typeof def.motif === 'function' ? def.motif(crS(a)) : def.motif; };
const CR_SANS_CONSEIL = ['bilan', 'urgence', 'radio', 'controle_postop', 'scellement', 'fluoration'];
const crAvecAnesth = () => CRS.actes.some(a => (CRD.acte(a.id) || {}).anesth !== false);

/* ---------- Étapes du questionnaire ---------- */
function crEtapes() {
  const a = CRS.actes[CRS.courant], def = a && CRD.acte(a.id);
  if (CRS.ajout) return ['acte', 'details', ...(def && def.options.length ? ['gestes'] : [])];
  const L = ['acte', 'details'];
  if (!def || def.anesth !== false) L.push('anesth');
  if (!def || def.options.length) L.push('gestes');
  L.push('presc', 'suites');
  return L;
}
const CR_TITRES = {
  acte: ['Quel acte as-tu réalisé ?', 'Une seule réponse. Tu pourras ajouter d’autres actes de la séance à la fin.'],
  details: ['Dent et détails', ''],
  anesth: ['Anesthésie', 'Technique, produit et nombre de carpules.'],
  gestes: ['Gestes réalisés', 'Les étapes obligatoires sont déjà dans le compte rendu : coche ce que tu as fait en plus.'],
  presc: ['Prescription', 'Propositions adaptées à l’acte : coche ce que tu as prescrit.'],
  suites: ['Suites et remarques', 'Tout est facultatif.'],
};
function crValide(e) {
  const a = CRS.actes[CRS.courant], def = a && CRD.acte(a.id);
  if (e === 'acte') return !!def;
  if (e === 'details') {
    if (!def) return false;
    const s = crS(a);
    if ((def.dents === 'une' || def.dents === 'plusieurs') && !def.dentsOptionnelles && !a.dents.length) return false;
    if (def.parDent && !s.dents.every(d => def.parDent.every(ch => !ch.requis || (ch.si && !ch.si(s, d)) || [].concat(s.pd(d, ch.id) || []).length))) return false;
    return def.champs.every(ch => !ch.requis || (ch.si && !ch.si(s)) || (Array.isArray(s.c(ch.id)) ? s.c(ch.id).length : String(s.c(ch.id) || '').trim()));
  }
  if (e === 'anesth') {
    const A = CRS.anesth;
    if (A.aucune) return true;
    if (!A.tech.length) return false;
    if (A.tech.every(t => t === 'topique')) return true;
    return !!A.produit && (A.produit !== 'autre' || A.autre.trim()) && A.carpules >= 1;
  }
  if (e === 'presc') return CRS.presc.fait !== null && (!CRS.presc.fait || CRS.presc.source === 'prescri' || crProfil() !== 'enfant' || (crAge() != null && crPoids() > 0));
  return true;
}

/* ---------- Prescription : propositions cohérentes avec Prescri'Dent ---------- */
const crProfilAuto = () => CRS.actes.some(a => a.id && (crS(a).temp || (CRD.acte(a.id) || {}).g === 'Pédodontie')) ? 'enfant' : 'adulte';
const crProfil = () => (CRS.patient && CRS.patient.profil) || crProfilAuto();
const crAge = () => { const v = String((CRS.patient || {}).age || '').trim(); return v === '' ? null : Number(v); };
const crPoids = () => Number(String((CRS.patient || {}).poids || '').replace(',', '.')) || 0;
function crPropositions() {
  const vues = new Map(), enfant = crProfil() === 'enfant';
  const pat = enfant ? { profil: 'enfant', ...(crAge() != null ? { age: String(crAge()) } : {}), ...(crPoids() ? { poids: String(crPoids()) } : {}) } : { profil: 'adulte' };
  CRS.actes.forEach(a => {
    const m = crMotif(a), def = CRD.acte(a.id); if (!m || !RECO.MOTIF[m]) return;
    const rep = { motif: m, ...pat, allergies: ['aucune'], atcd: ['aucun'], ttt: ['aucun'], extension: (typeof def.extension === 'function' ? def.extension(crS(a)) : def.extension) || (RECO.AVEC_EXTENSION.includes(m) ? ['aucun'] : []), gravite: ['aucun'], implant: ['aucun'] };
    let O; try { O = RECO.decider(rep); } catch (e) { return; }
    O.lignes.forEach(l => { if (!vues.has(l.med)) vues.set(l.med, { ...l, on: !l.decoche }); });
  });
  return [...vues.values()];
}
function crMajPropositions() {
  if (CRS.presc.source === 'prescri') return;
  const avant = new Map(CRS.presc.lignes.map(l => [l.med, l.on]));
  CRS.presc.lignes = crPropositions().map(l => avant.has(l.med) ? { ...l, on: avant.get(l.med) } : l);
}
const crLignesOn = () => CRS.presc.lignes.filter(l => l.on);

/* ---------- Texte du compte rendu ---------- */
function crAnesthTxt() {
  if (!crAvecAnesth()) return '';
  const A = CRS.anesth;
  if (A.aucune) return '';
  const T = A.tech.filter(t => t !== 'topique').map(t => (CRD.TECHNIQUES.find(x => x.v === t) || {}).txt).filter(Boolean);
  const topique = A.tech.includes('topique');
  if (!T.length) return topique ? 'Anesthésie topique de contact.' : '';
  const p = CRD.PRODUITS.find(x => x.v === A.produit), libre = A.autre.trim();
  const prod = A.produit === 'autre' ? (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(libre) ? libre.charAt(0).toLowerCase() + libre.slice(1) : libre) : (p ? p.txt : '');
  const n = Number(A.carpules) || 1;
  return `Anesthésie ${CRD.liste(T)}${topique ? ', précédée d’une anesthésie topique' : ''} : ${n} carpule${n > 1 ? 's' : ''}${prod ? ` ${/^[aeéiouyh]/i.test(prod) ? 'd’' : 'de '}${prod}` : ''}, injection lente après test d’aspiration.`;
}
/* Prescription en une phrase : noms des médicaments ; dose et durée pour un antibiotique */
const crNomCourt = m => {
  const t = String(m || '').split(/[(,]/)[0].replace(/\s\d.*$/, '').trim();
  return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;
};
const crSansNotes = t => String(t || '').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim();
function crPrescPhrases() {
  const P0 = CRS.presc;
  if (P0.fait === false) return [];
  if (!P0.fait) return [];
  const L = typeof trierLignes === 'function' ? trierLignes(crLignesOn()) : crLignesOn();
  const libres = P0.libres.map(x => String(x).trim()).filter(Boolean).map(x => /^[A-ZÀ-Ý][a-zà-ÿ]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x).map(x => x.replace(/\.$/, ''));
  const proph = [], abx = [], autres = [];
  L.forEach(l => {
    const nom = crNomCourt(l.med), pos = crSansNotes(l.pos), qsp = crSansNotes(l.qsp);
    const duree = qsp ? (/^\d/.test(qsp) ? ` pendant ${qsp}` : `, ${qsp.charAt(0).toLowerCase() + qsp.slice(1)}`) : '';
    if (/^Antibioprophylaxie/i.test(l.cat || '')) proph.push({ cat: l.cat, x: `${nom}${pos ? ' ' + pos : ''}${/dose unique/i.test(qsp) ? '' : duree}` });
    else if (/antibio/i.test(l.cat || '') || /antibio/i.test(l.classe || '')) abx.push(`${nom}${pos ? ' ' + pos : ''}${duree}`);
    else if (!autres.includes(nom)) autres.push(nom);
  });
  const items = [...abx, ...autres, ...libres], out = [];
  if (!items.length && !proph.length) return [];
  if (items.length) proph.forEach(p => out.push(`${p.cat} : ${p.x}.`));
  else items.push(...proph.map(p => `${p.cat.toLowerCase()} par ${p.x}`));
  out.push(`Prescription remise au patient : ${items.join(', ')}.`);
  return out;
}
function crModele() {
  const B = [], S = CRS.suites;
  if (CRS.contexte.trim()) B.push({ t: 'p', x: `Contexte médical : ${crPhrase(CRS.contexte).replace(/^./, c => c.toLowerCase())}` });
  if (S.consentement) B.push({ t: 'p', x: 'Patient informé de l’acte, de ses alternatives et de ses risques ; consentement recueilli.' });
  const an = crAnesthTxt(); let anPlacee = false;
  CRS.actes.forEach(a => {
    const def = CRD.acte(a.id); if (!def) return;
    const s = crS(a);
    B.push({ t: 'h', x: crMaj(def.titre(s).replace(/\s+/g, ' ').trim()) });
    const d = def.diag && def.diag(s); if (d) B.push({ t: 'p', x: `Diagnostic : ${d}.` });
    // l'anesthésie fait partie du protocole : première étape du premier acte qui en demande une
    if (an && !anPlacee && def.anesth !== false) { B.push({ t: 'li', x: an }); anPlacee = true; }
    def.etapes(s).filter(Boolean).forEach(x => B.push({ t: 'li', x }));
  });
  // incident : écrit seulement s'il y en a eu un
  if (S.incident && S.incidentTxt.trim()) B.push({ t: 'p', x: `Incident per-opératoire : ${crPhrase(S.incidentTxt).replace(/^./, c => c.toLowerCase())}` });
  crPrescPhrases().forEach(x => B.push({ t: 'p', x }));
  const types = CRS.actes.filter(a => a.id && !CR_SANS_CONSEIL.includes(a.id));
  if ((S.oral || S.ecrit) && types.length) B.push({ t: 'p', x: `Conseils post-opératoires ${S.oral && S.ecrit ? 'donnés oralement et remis par écrit' : S.oral ? 'donnés oralement' : 'remis par écrit'}.` });
  const rdv = [...S.rdv, S.rdvLibre.trim()].filter(Boolean);
  if (rdv.length) B.push({ t: 'p', x: `Prochain rendez-vous : ${rdv.map(r => /^[A-Z]{2}/.test(r) ? r : r.charAt(0).toLowerCase() + r.slice(1)).join(', ')}.` });
  if (S.remarques.trim()) B.push({ t: 'p', x: `Remarques : ${crPhrase(S.remarques).replace(/^./, c => c.toLowerCase())}` });
  return B;
}
function crTexte() {
  const out = [];
  crModele().forEach(b => {
    if (b.t === 'h') out.push('', b.x);
    else if (b.t === 'li') out.push('- ' + b.x);
    else { if (out.length && /^- /.test(out[out.length - 1])) out.push(''); out.push(b.x); }
  });
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
/* L'ordonnance complète (posologies), à copier à part */
function crTexteOrdo() {
  const L = crLignesOn(), libres = CRS.presc.libres.filter(x => x.trim());
  const t = L.length ? texteOrdo(L) : '', n0 = L.length ? blocsOrdo(L).length : 0;
  return [t, ...libres.map((x, k) => `${n0 + k + 1}/ ${crPhrase(x)}`)].filter(Boolean).join('\n\n');
}
function crHTML() {
  let h = '', liste = [];
  const vider = () => { if (liste.length) { h += `<ul class="cr-etapes">${liste.join('')}</ul>`; liste = []; } };
  crModele().forEach(b => {
    if (b.t === 'li') { liste.push(`<li data-l="${esc(b.x)}">${esc(b.x)}</li>`); return; }
    vider();
    if (b.t === 'h') h += `<p class="cr-h" data-l="${esc(b.x)}">${esc(b.x)}</p>`;
    else h += `<p data-l="${esc(b.x)}">${esc(b.x)}</p>`;
  });
  vider();
  return h;
}

/* ---------- Composants ---------- */
const CR_ARC = { perm: [['1', [11, 12, 13, 14, 15, 16, 17, 18]], ['2', [21, 22, 23, 24, 25, 26, 27, 28]], ['3', [31, 32, 33, 34, 35, 36, 37, 38]], ['4', [41, 42, 43, 44, 45, 46, 47, 48]]],
  temp: [['5', [51, 52, 53, 54, 55]], ['6', [61, 62, 63, 64, 65]], ['7', [71, 72, 73, 74, 75]], ['8', [81, 82, 83, 84, 85]]] };
/* Numéro de dent valide (FDI) : 11 à 48 pour les permanentes, 51 à 85 pour les temporaires */
const crDentOK = d => { const q = Math.floor(d / 10), u = d % 10; return (q >= 1 && q <= 4 && u >= 1 && u <= 8) || (q >= 5 && q <= 8 && u >= 1 && u <= 5); };
/* « 11, 12 18 » ou « 111218 » → [11, 12, 18] ; le dernier chiffre seul est ignoré tant que la saisie n'est pas finie */
function crLireDents(txt, fini) {
  txt = String(txt || '');
  const morceaux = txt.split(/[^\d]+/).filter(Boolean), ok = [], faux = [];
  morceaux.forEach((m, i) => {
    if (m.length % 2) {
      if (i === morceaux.length - 1 && /\d$/.test(txt) && !fini) m = m.slice(0, -1);
      else { faux.push(m); return; }
    }
    for (let k = 0; k < m.length; k += 2) { const d = Number(m.slice(k, k + 2)); if (crDentOK(d)) { if (!ok.includes(d)) ok.push(d); } else faux.push(m.slice(k, k + 2)); }
  });
  return { ok, faux };
}
const crDentsVal = a => [...a.dents].sort((x, y) => x - y).join(', ');
function crArcadesHTML(a, k) {
  const arc = a.temp ? CR_ARC.temp : CR_ARC.perm;
  return arc.map(([q, D], i) => `${i === 2 ? '<div class="cr-occl" aria-hidden="true"></div>' : ''}<div class="cr-q${a.temp ? ' t' : ''}"><span class="cr-qn">${q}</span>${D.map(d => `<button class="cr-d" data-dent="${d}" data-a="${k}" aria-pressed="${a.dents.includes(d)}">${d}</button>`).join('')}</div>`).join('');
}
function crDentsHTML(a, k) {
  const def = CRD.acte(a.id);
  return `<div class="cr-dents">
    <div class="cr-dents-tete"><span class="groupe" style="margin:0">${def.dents === 'une' ? 'Dent' : 'Dents'}${def.dentsOptionnelles ? ' (facultatif)' : ''}</span>
      <div class="seg cr-seg-mini">${[['0', 'Permanentes'], ['1', 'Temporaires']].map(([v, t]) => `<button data-temp="${v}" data-a="${k}" aria-pressed="${String(+a.temp) === v}">${t}</button>`).join('')}</div></div>
    <div class="cr-saisie"><input type="text" class="cr-in" inputmode="decimal" enterkeyhint="done" data-dents-saisie data-a="${k}" value="${esc(crDentsVal(a))}" placeholder="${def.dents === 'une' ? 'Tape le numéro (ex. 36)' : 'Tape les numéros (ex. 11, 12, 18)'}" autocomplete="off" aria-label="Numéro${def.dents === 'une' ? '' : 's'} de dent"></div>
    <p class="cr-dmsg" data-dmsg="${k}" role="status" hidden></p>
    ${def.raccourci ? `<button class="chip-pres cr-racc" data-raccourci data-a="${k}">${esc(def.raccourci[1])}</button>` : ''}
    <div class="cr-arcades" data-a="${k}">${crArcadesHTML(a, k)}</div>
  </div>`;
}
/* Ce qui dépend des dents choisies (faces et matériau de chaque dent, champs de l'acte) : redessiné pendant la saisie */
function crDentBlocHTML(a, d, k) {
  const def = CRD.acte(a.id), s = crS(a);
  const champs = def.parDent.filter(ch => !ch.si || ch.si(s, d)); if (!champs.length) return '';
  const vide = ch => ![].concat(s.pd(d, ch.id) ?? []).filter(x => String(x).trim()).length;
  const manque = champs.some(ch => ch.requis && vide(ch));
  return `<div class="cr-pd${manque ? ' manque' : ''}"><span class="cr-pd-n">${d}</span><div class="cr-pd-c">${champs.map(ch => {
    const v = s.pd(d, ch.id), t = `<span class="cr-pd-t">${esc(ch.t)}${ch.requis && vide(ch) ? ' <em>à préciser</em>' : ''}</span>`;
    if (ch.type === 'texte') return `<label class="cr-pd-l">${t}<input type="text" class="cr-in cr-pd-in" data-pd-in="${d}" data-champ="${ch.id}" data-a="${k}" value="${esc(v ?? '')}" placeholder="${esc(ch.ph || '')}"${ch.num ? ' inputmode="numeric"' : ''} autocomplete="off"></label>`;
    return `<div class="cr-pd-l">${t}<div class="mx-sugg">${ch.options.map(([o, t]) => `<button class="chip-pres" data-pd="${d}" data-champ="${ch.id}" data-type="${ch.type}" data-v="${esc(o)}" data-a="${k}" aria-pressed="${ch.type === 'multi' ? (v || []).includes(o) : v === o}">${esc(t)}</button>`).join('')}</div></div>`;
  }).join('')}</div></div>`;
}
function crSousDentsHTML(a, k, rapide) {
  const def = CRD.acte(a.id), s = crS(a), champs = def.champs.filter(ch => rapide || !ch.apres);
  // champs de l'acte marqués « avant » (séance…), puis le détail de chaque dent, puis les autres champs
  let h = champs.filter(ch => ch.avant).map(ch => crChampHTML(a, ch, k)).join('');
  if (def.parDent) {
    const blocs = s.dents.map(d => crDentBlocHTML(a, d, k)).join('');
    h += s.n ? (blocs ? `${def.aideParDent ? `<p class="sous cr-pd-aide">${esc(def.aideParDent)}</p>` : ''}${blocs}` : '')
      : `<p class="sous cr-pd-aide">${esc(def.aideSansDent || 'Choisis les dents : tu préciseras ensuite les détails de chacune.')}</p>`;
  }
  return h + champs.filter(ch => !ch.avant).map(ch => crChampHTML(a, ch, k)).join('');
}
function crDetailsHTML(a, k, rapide) {
  const def = CRD.acte(a.id);
  return `${def.dents === 'une' || def.dents === 'plusieurs' ? crDentsHTML(a, k) : ''}<div data-sous-dents="${k}" data-rapide="${rapide ? 1 : 0}">${crSousDentsHTML(a, k, rapide)}</div>`;
}
/* Saisie des numéros : sélection, arcade et détails mis à jour sans quitter le champ */
function crSaisieDents(zone, t, fini) {
  const k = Number(t.dataset.a), a = CRS.actes[k], def = a && CRD.acte(a.id); if (!def) return;
  const { ok, faux } = crLireDents(t.value, fini);
  let dents = ok, msg = '';
  if (def.dents === 'une' && ok.length > 1) { dents = ok.slice(0, 1); msg = `Une seule dent pour cet acte : la ${dents[0]} est retenue.`; }
  if (faux.length) msg = `${CRD.liste(faux)} : ${faux.length > 1 ? 'ces numéros n’existent pas' : 'ce numéro n’existe pas'}. Permanentes de 11 à 48, temporaires de 51 à 85.`;
  t.classList.toggle('faux', !!faux.length);
  // fin de saisie (le champ perd le focus) : bordure rouge seulement. Ni message ni redessin, qui décaleraient
  // le schéma sous le doigt : le toucher sur une dent serait perdu ou tomberait sur la voisine.
  if (fini) return;
  const m = zone.querySelector(`[data-dmsg="${k}"]`); if (m) { m.textContent = msg; m.hidden = !msg; }
  a.dents = dents;
  if (dents.length && dents.every(x => x >= 50)) a.temp = true; else if (dents.length && dents.every(x => x < 50)) a.temp = false;
  const arc = zone.querySelector(`.cr-arcades[data-a="${k}"]`); if (arc) arc.innerHTML = crArcadesHTML(a, k);
  zone.querySelectorAll(`[data-temp][data-a="${k}"]`).forEach(b => b.setAttribute('aria-pressed', String(String(+a.temp) === b.dataset.temp)));
  const sd = zone.querySelector(`[data-sous-dents="${k}"]`); if (sd) sd.innerHTML = crSousDentsHTML(a, k, sd.dataset.rapide === '1');
}
function crChampHTML(a, ch, k) {
  const s = crS(a); if (ch.si && !ch.si(s)) return '';
  const v = s.c(ch.id);
  const options = typeof ch.options === 'function' ? ch.options(s) : ch.options;   // choix qui dépendent d'une autre réponse
  if (ch.type === 'un' || ch.type === 'multi') return `<div class="cr-champ"><p class="groupe">${esc(ch.t)}</p>${ch.aide ? `<p class="sous" style="font-size:.8rem;margin:-4px 0 6px">${esc(ch.aide)}</p>` : ''}<div class="mx-sugg">${options.map(([o, t]) => `<button class="chip-pres" data-champ="${ch.id}" data-type="${ch.type}" data-v="${esc(o)}" data-a="${k}" aria-pressed="${ch.type === 'multi' ? (v || []).includes(o) : v === o}">${esc(t)}</button>`).join('')}</div></div>`;
  if (ch.type === 'nombre') return `<div class="cr-champ cr-ligne"><span class="groupe" style="margin:0">${esc(ch.t)}</span><div class="stepper"><button data-nbch="${ch.id}" data-d="-1" data-a="${k}" aria-label="Moins">−</button><input class="nb" type="text" inputmode="numeric" data-champ="${ch.id}" data-type="nombre" data-a="${k}" value="${esc(v ?? '')}" placeholder="–" aria-label="${esc(ch.t)}"><button data-nbch="${ch.id}" data-d="1" data-a="${k}" aria-label="Plus">+</button></div></div>`;
  return `<div class="cr-champ champ" style="margin-top:12px"><label>${esc(ch.t)}</label><input type="text" class="cr-in" data-champ="${ch.id}" data-type="texte" data-a="${k}" value="${esc(v ?? '')}" placeholder="${esc(ch.ph || '')}" autocomplete="off"></div>`;
}
/* Dents concernées par un geste coché (coiffage, dépose…) : parmi les dents déjà choisies, s'il y en a plusieurs */
function crOdHTML(a, k, o, s, chips) {
  if (!o.dents || !s.o(o.id)) return '';
  const cand = s.odCand(o.id); if (cand.length < 2) return '';
  const sel = s.od(o.id);
  return `<div class="cr-od"><span class="cr-pd-t">${chips ? esc(o.t) : 'Dents concernées'}</span><div class="mx-sugg">${cand.map(d => `<button class="chip-pres" data-od="${o.id}" data-v="${d}" data-a="${k}" aria-pressed="${sel.includes(d)}">${d}</button>`).join('')}</div></div>`;
}
function crOptionsHTML(a, k, chips) {
  const def = CRD.acte(a.id), s = crS(a), opts = def.options.filter(o => !o.si || o.si(s));
  if (chips) return `<div class="mx-sugg">${opts.map(o => `<button class="chip-pres cr-opt-chip" data-opt="${o.id}" data-a="${k}" aria-pressed="${s.o(o.id)}">${s.o(o.id) ? ICO_COCHE : ''}${esc(o.t)}</button>`).join('')}</div>${opts.map(o => crOdHTML(a, k, o, s, true)).join('')}`;
  return opts.map(o => {
    const sous = s.o(o.id) ? crOdHTML(a, k, o, s, false) + def.champs.filter(ch => ch.apres === o.id).map(ch => crChampHTML(a, ch, k)).join('') : '';
    return `<button class="opt multi" data-opt="${o.id}" data-a="${k}" aria-pressed="${s.o(o.id)}"><span class="coche"></span><span><b>${esc(o.t)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ''}</span></button>${sous ? `<div class="cr-sous">${sous}</div>` : ''}`;
  }).join('');
}
function crAnesthHTML(compact) {
  const A = CRS.anesth, topSeul = A.tech.length && A.tech.every(t => t === 'topique');
  return `<button class="opt ${compact ? 'cr-compact' : ''}" data-aucune aria-pressed="${A.aucune}"><span class="coche"></span><span><b>Sans anesthésie</b></span></button>
    <div class="cr-anesth"${A.aucune ? ' hidden' : ''}>
      <p class="groupe">Technique${compact ? '' : ' (plusieurs possibles)'}</p>
      <div class="mx-sugg">${CRD.TECHNIQUES.map(t => `<button class="chip-pres" data-tech="${t.v}" aria-pressed="${A.tech.includes(t.v)}" title="${esc(t.d)}">${esc(t.t)}</button>`).join('')}</div>
      <div${topSeul ? ' hidden' : ''}>
        <p class="groupe">Produit</p>
        <div class="cr-produits">${CRD.PRODUITS.map(p => `<button class="chip-pres" data-produit="${p.v}" aria-pressed="${A.produit === p.v}">${esc(p.t)}</button>`).join('')}</div>
        ${A.produit === 'autre' ? `<div class="champ"><input type="text" class="cr-in" data-autre value="${esc(A.autre)}" placeholder="Produit et concentration" autocomplete="off"></div>` : ''}
        <div class="cr-ligne" style="margin-top:14px"><span class="groupe" style="margin:0">Carpules</span><div class="stepper"><button data-carp="-1" aria-label="Moins">−</button><input class="nb" type="text" inputmode="numeric" data-carpules value="${A.carpules}" aria-label="Nombre de carpules"><button data-carp="1" aria-label="Plus">+</button></div></div>
      </div>
    </div>`;
}
const crLignesHTML = compact => CRS.presc.lignes.map((l, i) => `<button class="opt multi${compact ? ' cr-compact' : ''}" data-pl="${i}" aria-pressed="${!!l.on}"><span class="coche"></span><span><b>${esc(l.med)}</b><small>${esc(l.pos)}${l.qsp ? ` · ${esc(l.qsp)}` : ''}</small></span></button>`).join('');
function crPrescNote() {
  const P0 = CRS.presc;
  if (P0.source === 'prescri') return 'Ordonnance reprise de Prescri’Dent, adaptée au patient.';
  if (!P0.lignes.length) return 'Pas de prescription habituelle pour cet acte : ajoute une ligne ou passe par Prescri’Dent.';
  if (crProfil() !== 'enfant') return 'Propositions pour un adulte sans allergie ni antécédent, d’après la HAS. Pour adapter au patient, passe par Prescri’Dent.';
  const age = crAge(), kg = crPoids();
  return kg && age != null ? `Doses calculées pour un enfant de ${age} an${age > 1 ? 's' : ''} et ${String(kg).replace('.', ',')} kg, sans allergie ni antécédent, d’après la HAS. Pour adapter au patient, passe par Prescri’Dent.`
    : 'Indique l’âge et le poids : les doses se calculent au poids.';
}
function crPatientHTML() {
  if (CRS.presc.source === 'prescri') return '';
  const pr = crProfil(), A = CRS.patient || {};
  return `<div class="cr-patient"><p class="groupe">Patient</p>
    <div class="seg" data-profil-seg>${[['adulte', 'Adulte'], ['enfant', 'Enfant']].map(([v, t]) => `<button data-profil="${v}" aria-pressed="${pr === v}">${t}</button>`).join('')}</div>
    ${pr === 'enfant' ? `<div class="cr-enfant">
      <label class="cr-mesure"><span>Âge</span><input class="cr-in" type="text" inputmode="numeric" data-pat="age" value="${esc(A.age || '')}" placeholder="–" autocomplete="off"><small>ans</small></label>
      <label class="cr-mesure"><span>Poids</span><input class="cr-in" type="text" inputmode="decimal" data-pat="poids" value="${esc(A.poids || '')}" placeholder="–" autocomplete="off"><small>kg</small></label>
    </div>` : ''}</div>`;
}
function crPrescHTML(compact) {
  const P0 = CRS.presc;
  return `${compact ? '' : `<div class="cr-oui-non">${[['0', 'Pas de prescription'], ['1', 'Prescription remise']].map(([v, t]) => `<button class="opt" data-pfait="${v}" aria-pressed="${P0.fait === !!+v && P0.fait !== null}"><span class="coche"></span><span><b>${t}</b></span></button>`).join('')}</div>`}
    <div class="cr-presc"${P0.fait ? '' : ' hidden'}>
      ${crPatientHTML()}
      <p class="cr-note">${crPrescNote()}</p>
      <div class="cr-lignes" data-compact="${compact ? 1 : 0}">${crLignesHTML(compact)}</div>
      ${P0.libres.map((x, i) => `<div class="cr-libre"><span>${esc(x)}</span><button class="vidal" data-libre-x="${i}" aria-label="Retirer">Retirer</button></div>`).join('')}
      <div class="cr-ajout"><input type="text" class="cr-in" id="crLibre" placeholder="Autre ligne (ex. Brosse à dents chirurgicale 7/100)" autocomplete="off"><button class="mini" id="crLibreOk">Ajouter</button></div>
      <button class="lien-scan" data-cr-prescri>${ICO.prescri || ''}Adapter au patient avec Prescri’Dent</button>
    </div>`;
}
function crSuitesHTML(compact) {
  const S = CRS.suites, a0 = CRS.actes[0];
  const rdvs = [...new Set(CRS.actes.flatMap(a => CRD.RDV[a.id] || []))];
  const bascule = (k, t) => `<button class="opt multi${compact ? ' cr-compact' : ''}" data-suite="${k}" aria-pressed="${!!S[k]}"><span class="coche"></span><span><b>${t}</b></span></button>`;
  return `${compact ? '' : `<p class="groupe">Avant l’acte</p>${bascule('consentement', 'Patient informé, consentement recueilli')}`}
    <p class="groupe">Conseils post-opératoires</p>${bascule('oral', 'Donnés oralement')}${bascule('ecrit', 'Remis par écrit')}
    <p class="groupe">Incident per-opératoire</p>
    <div class="seg" data-incident>${[['0', 'Aucun'], ['1', 'Oui']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${String(+S.incident) === v}">${t}</button>`).join('')}</div>
    ${S.incident ? `<div class="champ"><input type="text" class="cr-in" data-suite-txt="incidentTxt" value="${esc(S.incidentTxt)}" placeholder="ex. fracture d’une racine palatine, retirée" autocomplete="off"></div>` : ''}
    <p class="groupe">Prochain rendez-vous</p>
    ${rdvs.length ? `<div class="mx-sugg">${rdvs.map(r => `<button class="chip-pres" data-rdv="${esc(r)}" aria-pressed="${S.rdv.includes(r)}">${esc(r)}</button>`).join('')}</div>` : ''}
    <div class="champ"><input type="text" class="cr-in" data-suite-txt="rdvLibre" value="${esc(S.rdvLibre)}" placeholder="Autre (ex. dans 15 jours)" autocomplete="off"></div>
    ${compact ? '' : `<p class="groupe">Contexte médical</p><div class="champ" style="margin-top:0"><input type="text" class="cr-in" data-contexte value="${esc(CRS.contexte)}" placeholder="ex. patient sous AOD, diabétique équilibré" autocomplete="off"></div>`}
    <p class="groupe">Remarques</p>
    <div class="champ" style="margin-top:0"><textarea class="cr-in cr-zone" data-suite-txt="remarques" rows="3" placeholder="Tout ce que tu veux ajouter">${esc(S.remarques)}</textarea></div>`;
}

/* ---------- Comptes rendus types ---------- */
const CR_FAV_CLE = 'drill.crtypes.v1';
function lireCRTypes() { try { return JSON.parse(localStorage.getItem(CR_FAV_CLE)) || []; } catch (e) { return []; } }
function ecrireCRTypes(L) { try { localStorage.setItem(CR_FAV_CLE, JSON.stringify(L)); return true; } catch (e) { toast('Enregistrement impossible sur cet appareil'); return false; } }
const crInstantane = () => JSON.parse(JSON.stringify({ actes: CRS.actes, anesth: CRS.anesth, presc: CRS.presc, patient: CRS.patient, suites: { ...CRS.suites, incident: false, incidentTxt: '', remarques: CRS.suites.remarques } }));
function crOuvrirType(id) {
  const f = lireCRTypes().find(x => x.id === id); if (!f) return;
  CRS = { ...nouveauCR(), ...JSON.parse(JSON.stringify(f.data)), favId: f.id, fini: true };
  CRS.i = crEtapes().length;
  vCR();
  toast(`« ${f.nom} » : change la dent ou l’anesthésie, puis copie`);
}
function crBandeauTypes() {
  const L = lireCRTypes();
  return `<div class="favs cr-favs">
    <div class="favs-tete"><b>${ICO_ETOILE} Mes comptes rendus types</b>${L.length ? '<button class="lien" data-crtypes-tout>Tout voir</button>' : ''}</div>
    <div class="favs-chips">${L.map(f => `<button class="fav-chip" data-crtype="${f.id}">${esc(f.nom)}</button>`).join('') || '<span class="sous" style="font-size:.84rem">Enregistre un compte rendu terminé pour le retrouver ici et le modifier en un geste.</span>'}</div>
  </div>`;
}

/* Liste : ouvrir, supprimer, en créer un */
const ICO_POUBELLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
function crResumeType(f) {
  const A = (f.data && f.data.actes) || [];
  const t = A.map(a => { const d = CRD.acte(a.id); if (!d) return ''; const n = (a.dents || []).length; return `${d.t}${n ? ` (${[...a.dents].sort((x, y) => x - y).join(', ')})` : ''}`; }).filter(Boolean);
  return t.join(' + ') || 'Compte rendu';
}
function vCRTypes(depuis) {
  if (depuis) vCRTypes.depuis = depuis;
  const L = lireCRTypes();
  app.innerHTML = `<div class="vue v-crtypes">
    <header class="top"><button class="retour" id="crtRet">${ICO.retour}${vCRTypes.depuis === 'cr' ? 'Compte rendu' : 'Accueil'}</button></header>
    <h2 style="margin-top:6px">Mes comptes rendus types</h2>
    <p class="sous" style="margin-top:4px">Ouvre-en un, change la dent ou l’anesthésie, puis copie. Ils restent sur ton téléphone ou ton ordinateur.</p>
    <div class="lignes crt-liste" style="margin-top:14px">${L.map(f => `<div class="crt" data-crt="${f.id}"><button class="fav-carte" data-crtype="${f.id}"><b>${esc(f.nom)}</b><small>${esc(crResumeType(f))}</small><span class="fl">${ICO.fleche}</span></button><button class="crt-suppr" data-crt-suppr="${f.id}" aria-label="Supprimer « ${esc(f.nom)} »">${ICO_POUBELLE}</button></div>`).join('')
      || `<div class="vide"><p><b>Aucun compte rendu type.</b></p><p class="sous">Rédige un compte rendu, puis touche « ${ICO_ETOILE} Enregistrer comme compte rendu type » : tu le retrouveras ici, prêt à adapter.</p></div>`}</div>
    <div style="height:90px"></div>
  </div>
  <div class="barre-action"><div class="in"><button class="btn" id="crtNouv">＋ Nouveau compte rendu</button></div></div>`;
  $('#crtRet').onclick = () => vCRTypes.depuis === 'cr' ? vCR() : aller('accueil');
  $('#crtNouv').onclick = () => { CRS = nouveauCR(); vCR(); window.scrollTo(0, 0); };
  app.querySelectorAll('[data-crtype]').forEach(b => b.onclick = () => crOuvrirType(b.dataset.crtype));
  app.querySelectorAll('[data-crt-suppr]').forEach(b => b.onclick = () => {
    if (!b.dataset.ok) { b.dataset.ok = '1'; b.classList.add('ok'); b.textContent = 'Supprimer ?'; anime(b, { scale: [.9, 1] }, { type: 'spring', bounce: .5, visualDuration: .25 }); setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.classList.remove('ok'); b.innerHTML = ICO_POUBELLE; } }, 3500); return; }
    const id = b.dataset.crtSuppr, f = lireCRTypes().find(x => x.id === id);
    if (!ecrireCRTypes(lireCRTypes().filter(x => x.id !== id))) return;
    if (CRS.favId === id) CRS.favId = null;
    toast(`« ${f ? f.nom : 'Compte rendu type'} » supprimé`);
    const ligne = b.closest('.crt'), fin = () => vCRTypes();
    const an = anime(ligne, { opacity: 0, height: [ligne.offsetHeight + 'px', '0px'], marginTop: '0px' }, { duration: .24, ease: [.4, 0, 1, 1] });
    if (an) an.finished.then(fin, fin); else fin();
  });
  anime(app.querySelectorAll('.crt'), { opacity: [0, 1], y: [8, 0] }, { duration: .3, delay: MOTION ? MOTION.stagger(.04) : 0, ease: [.22, 1, .36, 1] });
  window.scrollTo(0, 0);
}
function ouvrirCRTypes() { aller('cr'); vCRTypes('accueil'); }

/* ---------- Questionnaire ---------- */
let crSortie = null;
function vCR() {
  const L = crEtapes();
  if (CRS.i >= L.length) { CRS.fini = true; CRS.ajout = false; return crResultat(); }
  crQuestion(false);
}
/* Grand écran : le compte rendu s'écrit à droite pendant le questionnaire */
function crLatHTML() {
  let h = '';
  // un acte sans dent laisserait des trous dans le texte (« avulsion de la ») : il attend qu'une dent soit choisie
  const pret = a => { const d = a && a.id && CRD.acte(a.id); return !!d && (d.dents === 'aucune' || d.dents === 'zone' || (a.dents || []).length > 0); };
  const tous = CRS.actes, prets = tous.filter(pret);
  if (prets.length) { CRS.actes = prets; try { h = crHTML(); } catch (e) { h = ''; } finally { CRS.actes = tous; } }
  if (h) return h;
  return `<p class="cr-lat-vide">${tous.some(a => a && a.id) ? 'Choisis la dent : le' : 'Le'} compte rendu s’écrira ici au fil de tes réponses.</p>`;
}
function crMajLat() {
  const z = document.getElementById('crLat'); if (!z) return;
  const avant = new Set([...z.querySelectorAll('[data-l]')].map(x => x.dataset.l));
  z.innerHTML = crLatHTML();
  if (avant.size) z.querySelectorAll('[data-l]').forEach(x => { if (!avant.has(x.dataset.l)) anime(x, { backgroundColor: ['rgba(28,111,216,.2)', 'rgba(28,111,216,0)'] }, { duration: 1.1, ease: 'easeOut' }); });
}
function crQuestion(calme) {
  crSortie = null;
  const latAvant = new Set([...app.querySelectorAll('#crLat [data-l]')].map(x => x.dataset.l));
  const L = crEtapes(), e = L[CRS.i], a = CRS.actes[CRS.courant], def = a && CRD.acte(a.id);
  const [titre, aide] = CR_TITRES[e];
  let corps = '';
  if (e === 'acte') {
    const q = normQ(CRS.q || ''), mots = q.split(/\s+/).filter(Boolean);
    const ok = d => !mots.length || mots.every(w => normQ(d.t + ' ' + d.g + ' ' + (d.mots || '')).includes(w));
    corps = `${CRS.ajout || typeof dicteeOuvrir !== 'function' ? '' : `<button class="outil dic-entree" id="crDicter"><span class="ico">${ICO_MICRO}</span><span><h3>Dicter le compte rendu</h3><p>Dis l’acte, les dents, l’anesthésie : le reste se remplit</p></span><span class="fl">${ICO.fleche}</span></button>`}${CRS.ajout ? '' : crBandeauTypes()}
      <div class="recherche q-rech">${ICO.loupe}<input id="crQ" type="search" placeholder="Rechercher un acte (ex. endo, avulsion, composite)" value="${esc(CRS.q || '')}" autocomplete="off"></div>
      <div class="choix">${CRD.GROUPES.map(g => { const it = CRD.ACTES.filter(d => d.g === g && ok(d)); return it.length ? `<div class="grp"><p class="groupe">${g}</p>${it.map(d => `<button class="opt" data-acte-id="${d.id}" aria-pressed="${!!a && a.id === d.id}"><span class="coche"></span><span><b>${esc(d.t)}</b></span></button>`).join('')}</div>` : ''; }).join('') || '<p class="sous" style="margin-top:12px">Aucun acte trouvé. Essaie un autre mot.</p>'}</div>`;
  } else if (e === 'details') {
    corps = `<p class="cr-acte-nom">${esc(def.t)}</p>${crDetailsHTML(a, CRS.courant, false)}`;
  } else if (e === 'anesth') corps = crAnesthHTML(false);
  else if (e === 'gestes') corps = `<div class="choix">${crOptionsHTML(a, CRS.courant, false)}</div>`;
  else if (e === 'presc') { crMajPropositions(); corps = crPrescHTML(false); }
  else if (e === 'suites') corps = crSuitesHTML(false);
  const dernier = CRS.i === L.length - 1;
  const y = window.scrollY;
  app.innerHTML = `<div class="vue-q v-cr">
    <header class="top">
      ${CRS.i > 0 || CRS.ajout || CRS.fini ? `<button class="retour" id="crPrec">${ICO.retour}Retour</button>` : `<div class="logo">${logo}Compte rendu</div>`}
      <button class="retour" id="crRaz" style="padding-left:12px">${CRS.ajout ? 'Annuler l’ajout' : 'Recommencer'}</button>
    </header>
    ${progressionHTML(L.length, CRS.i)}
    <p class="etape-n">${CRS.ajout ? 'Acte supplémentaire · ' : ''}Étape ${CRS.i + 1} sur ${L.length}</p>
    <div class="cr-cols"><section class="question">
      <h2>${e === 'details' ? esc(def.dents === 'une' ? 'Dent et détails' : def.dents === 'plusieurs' ? 'Dents et détails' : 'Détails') : titre}</h2>${aide ? `<p class="sous">${aide}</p>` : ''}
      ${corps}
    </section>${GRAND() ? `<aside class="cr-lat" aria-label="Aperçu du compte rendu"><p class="cr-lat-t">Aperçu du compte rendu</p><div class="cr-texte" id="crLat">${crLatHTML()}</div></aside>` : ''}</div>
  </div>
  <div class="barre-action"><div class="in"><button class="btn" id="crSuiv">${dernier ? (CRS.ajout ? 'Ajouter au compte rendu' : 'Voir le compte rendu') : 'Continuer'}</button></div></div>`;
  $('#crSuiv').disabled = !crValide(e);
  animerProgression(L.length, CRS.i);
  if (calme) window.scrollTo(0, y);
  else anime($('.question', app), { opacity: [0, 1], x: [CRS.sens > 0 ? 28 : -28, 0] }, RESSORT);
  if (latAvant.size) app.querySelectorAll('#crLat [data-l]').forEach(x => { if (!latAvant.has(x.dataset.l)) anime(x, { backgroundColor: ['rgba(28,111,216,.2)', 'rgba(28,111,216,0)'] }, { duration: 1.1, ease: 'easeOut' }); });
  crBrancherQuestion(e);
}
function crRafraichir(e, el) {   // redessin sur place, sans animation d'entrée
  crQuestion(true);
  if (el && el.dataset) { const sel = [...el.attributes].filter(x => x.name.startsWith('data-')).map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join(''); const n = sel && app.querySelector(sel); if (n) anime(n, { scale: [.94, 1] }, { type: 'spring', bounce: .5, visualDuration: .25 }); }
}
function crSuivant() {
  const L = crEtapes(), e = L[CRS.i];
  if (!crValide(e) || crSortie) return;
  const q = app.querySelector('.question');
  const go = () => { CRS.sens = 1; CRS.i++; vCR(); window.scrollTo(0, 0); };
  const an = anime(q, { opacity: 0, x: -24 }, { duration: .18, ease: 'easeIn' });
  if (!an) return go();
  crSortie = an; an.finished.then(() => { if (crSortie !== an) return; crSortie = null; if (q.isConnected) go(); }, () => {});
}
function crBrancherQuestion(e) {
  const zone = app.querySelector('.question');
  $('#crSuiv').onclick = crSuivant;
  $('#crPrec') && ($('#crPrec').onclick = () => {
    if (CRS.i === 0) {
      if (CRS.ajout) { CRS.actes.splice(CRS.courant, 1); CRS.courant = 0; CRS.ajout = false; CRS.i = crEtapes().length; return vCR(); }
      if (CRS.fini) { CRS.i = crEtapes().length; return vCR(); }
      return;
    }
    CRS.sens = -1; CRS.i--; vCR(); window.scrollTo(0, 0);
  });
  $('#crRaz').onclick = () => {
    if (CRS.ajout) { CRS.actes.splice(CRS.courant, 1); CRS.courant = 0; CRS.ajout = false; CRS.i = crEtapes().length; return vCR(); }
    const b = $('#crRaz');
    if (!b.dataset.ok && (CRS.actes.length || CRS.fini)) { b.dataset.ok = '1'; b.textContent = 'Toucher encore pour effacer'; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Recommencer'; } }, 3500); return; }
    CRS = nouveauCR(); vCR();
  };
  const qi = $('#crQ'); if (qi) qi.oninput = () => { CRS.q = qi.value; const p = qi.selectionStart; crQuestion(true); const n = $('#crQ'); n.focus(); n.setSelectionRange(p, p); };
  crBrancherCommun(zone, () => { $('#crSuiv').disabled = !crValide(e); crMajLat(); }, (el) => crRafraichir(e, el));
  zone.querySelectorAll('[data-crtype]').forEach(b => b.onclick = () => crOuvrirType(b.dataset.crtype));
  zone.querySelectorAll('[data-crtypes-tout]').forEach(b => b.onclick = () => vCRTypes('cr'));
  zone.querySelectorAll('[data-acte-id]').forEach(b => b.onclick = () => {
    const id = b.dataset.acteId, a = CRS.actes[CRS.courant];
    if (!a) CRS.actes[CRS.courant] = crActeNouveau(id);
    else if (a.id !== id) CRS.actes[CRS.courant] = crActeNouveau(id);
    // anesthésie rare pour cet acte (détartrage, pose de couronne…) : « Sans anesthésie » présélectionné, tant que rien n'a été choisi
    const defA = CRD.acte(id);
    if (!CRS.ajout && !CRS.anesth.tech.length) CRS.anesth.aucune = defA.anesth === 'facultative';
    zone.querySelectorAll('[data-acte-id]').forEach(x => x.setAttribute('aria-pressed', x === b));
    crMajLat();
    anime(b, { scale: [.97, 1] }, { type: 'spring', bounce: .4, visualDuration: .25 });
    $('#crSuiv').disabled = false;
    clearTimeout(crBrancherQuestion.t); crBrancherQuestion.t = setTimeout(crSuivant, 420);
  });
}

/* Contrôles partagés par le questionnaire et la modification rapide */
function crBrancherCommun(zone, apresSaisie, redessiner) {
  const acte = el => CRS.actes[+el.dataset.a];
  zone.addEventListener('click', ev => {
    const t = ev.target.closest('button'); if (!t || !zone.contains(t)) return;
    const d = t.dataset;
    if (d.dent) { const a = acte(t), def = CRD.acte(a.id), n = +d.dent; a.dents = a.dents.includes(n) ? a.dents.filter(x => x !== n) : def.dents === 'une' ? [n] : [...a.dents, n]; }
    else if (d.temp != null) { const a = acte(t); a.temp = d.temp === '1'; if (CRD.acte(a.id).dents === 'une') a.dents = a.dents.filter(x => (x >= 50) === a.temp); }
    else if (d.pd && d.champ && d.v != null) {   // faces ou matériau d'une dent
      const a = acte(t), def = CRD.acte(a.id), s = crS(a), n = d.pd;
      a.parDent = a.parDent || {}; const cur = a.parDent[n] = a.parDent[n] || {};
      if (!def.parDent.some(ch => ch.id === d.champ)) return;
      if (!(d.champ in cur)) cur[d.champ] = s.pd(+n, d.champ);
      if (d.type === 'multi') { const v = cur[d.champ] || []; cur[d.champ] = v.includes(d.v) ? v.filter(x => x !== d.v) : [...v, d.v]; } else cur[d.champ] = d.v;
    }
    else if (d.profil) { CRS.patient = { ...(CRS.patient || {}), profil: d.profil }; crMajPropositions(); }
    else if (d.raccourci != null) { const a = acte(t), def = CRD.acte(a.id); const tous = def.raccourci[0]; a.dents = tous.every(x => a.dents.includes(x)) ? [] : [...tous]; }
    else if (d.champ && d.v != null) {
      const a = acte(t), s = crS(a); if (d.type === 'multi') { const v = s.c(d.champ) || []; a.champs[d.champ] = v.includes(d.v) ? v.filter(x => x !== d.v) : [...v, d.v]; } else a.champs[d.champ] = d.v;
      // un choix qui n'est plus proposé (essayage du châssis d'une prothèse devenue complète) revient à la valeur par défaut
      CRD.acte(a.id).champs.forEach(ch => { if (typeof ch.options === 'function' && a.champs[ch.id] != null && !ch.options(crS(a)).some(([o]) => o === a.champs[ch.id])) delete a.champs[ch.id]; });
    }
    else if (d.nbch) { const a = acte(t), def = CRD.acte(a.id), ch = def.champs.find(c => c.id === d.nbch); const v = (Number(crS(a).c(d.nbch)) || 0) + Number(d.d); a.champs[d.nbch] = Math.max(ch.min || 0, Math.min(ch.max || 99, v)) || ''; }
    else if (d.od) { const a = acte(t), n = +d.v, cur = crS(a).od(d.od); a.optDents = { ...(a.optDents || {}), [d.od]: cur.includes(n) ? cur.filter(x => x !== n) : [...cur, n] }; }
    else if (d.opt) { const a = acte(t); a.opts[d.opt] = !crS(a).o(d.opt); }
    else if (d.aucune != null) { CRS.anesth.aucune = !CRS.anesth.aucune; }
    else if (d.tech) { const A = CRS.anesth; A.tech = A.tech.includes(d.tech) ? A.tech.filter(x => x !== d.tech) : [...A.tech, d.tech]; if (A.tech.length) A.aucune = false; }
    else if (d.produit) { CRS.anesth.produit = d.produit; try { localStorage.setItem('drill.cr.produit', d.produit); } catch (e) {} }
    else if (d.carp) { CRS.anesth.carpules = Math.max(1, Math.min(12, (Number(CRS.anesth.carpules) || 1) + Number(d.carp))); }
    else if (d.pfait != null) { CRS.presc.fait = d.pfait === '1'; if (CRS.presc.fait) crMajPropositions(); }
    else if (d.pl != null) { const l = CRS.presc.lignes[+d.pl]; if (l) l.on = !l.on; }
    else if (d.libreX != null) { CRS.presc.libres.splice(+d.libreX, 1); }
    else if (t.id === 'crLibreOk') { const i = $('#crLibre'); if (!i.value.trim()) return; CRS.presc.libres.push(i.value.trim()); }
    else if (d.crPrescri != null) { crVersPrescri(); return; }
    else if (d.suite) { CRS.suites[d.suite] = !CRS.suites[d.suite]; }
    else if (t.parentElement && t.parentElement.dataset.incident != null) { CRS.suites.incident = d.v === '1'; }
    else if (d.rdv) { const S = CRS.suites; S.rdv = S.rdv.includes(d.rdv) ? S.rdv.filter(x => x !== d.rdv) : [...S.rdv, d.rdv]; }
    else return;
    if (navigator.vibrate) try { navigator.vibrate(5); } catch (e) {}
    redessiner(t);
  });
  zone.addEventListener('input', ev => {
    const t = ev.target, d = t.dataset;
    if (d.dentsSaisie != null) crSaisieDents(zone, t, false);
    else if (d.pat) {   // âge et poids de l'enfant : doses recalculées sur place
      const v = d.pat === 'age' ? t.value.replace(/[^\d]/g, '').slice(0, 2) : t.value.replace(/[^\d.,]/g, '').slice(0, 5);
      if (v !== t.value) t.value = v;
      CRS.patient = { ...(CRS.patient || {}), profil: 'enfant', [d.pat]: v };
      crMajPropositions();
      zone.querySelectorAll('.cr-lignes').forEach(z => { z.innerHTML = crLignesHTML(z.dataset.compact === '1'); });
      zone.querySelectorAll('.cr-note').forEach(n => { n.textContent = crPrescNote(); });
    }
    else if (d.pdIn != null) {   // saisie propre à une dent (longueurs de travail, implant)
      const a = acte(t); let v = t.value;
      if (t.inputMode === 'numeric') { v = v.replace(/[^\d]/g, '').slice(0, 3); if (v !== t.value) t.value = v; }
      a.parDent = a.parDent || {}; (a.parDent[d.pdIn] = a.parDent[d.pdIn] || {})[d.champ] = v;
    }
    else if (d.champ) { const a = acte(t); if (d.type === 'nombre') { const v = t.value.replace(/[^\d]/g, ''); if (v !== t.value) t.value = v; a.champs[d.champ] = v; } else a.champs[d.champ] = t.value; }
    else if (d.carpules != null) { const v = t.value.replace(/[^\d]/g, ''); if (v !== t.value) t.value = v; CRS.anesth.carpules = Math.min(12, Number(v) || 0); }
    else if (d.autre != null) CRS.anesth.autre = t.value;
    else if (d.suiteTxt) CRS.suites[d.suiteTxt] = t.value;
    else if (d.contexte != null) CRS.contexte = t.value;
    else return;
    apresSaisie();
  });
  zone.addEventListener('change', ev => { if (ev.target.dataset.dentsSaisie != null) crSaisieDents(zone, ev.target, true); });
  zone.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' && ev.target.id === 'crLibre') { ev.preventDefault(); $('#crLibreOk') && $('#crLibreOk').click(); }
    else if (ev.key === 'Enter' && (ev.target.dataset.dentsSaisie != null || ev.target.dataset.pat)) { ev.preventDefault(); ev.target.blur(); }
  });
}

/* ---------- Résultat : compte rendu prêt à copier, modification rapide ---------- */
function crResultat() {
  if (CRS.presc.fait) crMajPropositions();
  const types = lireCRTypes(), type = CRS.favId && types.find(f => f.id === CRS.favId);
  const ouvert = k => CRS.ouverts.includes(k) ? ' open' : '';
  const blocs = CRS.actes.map((a, k) => {
    const def = CRD.acte(a.id), s = crS(a);
    return `<details class="pr cr-rapide" data-ouv="a${k}"${ouvert('a' + k)}><summary><span>${esc(crMaj(def.titre(s).replace(/\s+/g, ' ').trim()))}</span></summary><div class="cr-rapide-in">
      ${crDetailsHTML(a, k, true)}
      ${def.options.length ? `<p class="groupe">Gestes</p>${crOptionsHTML(a, k, true)}` : ''}
      ${CRS.actes.length > 1 ? `<button class="vidal retirer" data-retirer-acte="${k}" style="margin-top:12px">Retirer cet acte du compte rendu</button>` : ''}
    </div></details>`;
  }).join('');
  const G = GRAND();
  app.innerHTML = `<div class="vue v-cr-res${CRS._calme ? ' calme' : ''}">
    <header class="top"><button class="retour" id="crPrec">${ICO.retour}Retour</button><button class="retour" id="crRaz" style="padding-left:12px">Nouveau compte rendu</button></header>
    <section class="accroche" style="padding:4px 0 8px">
      <p class="has-sur">${type ? `${ICO_ETOILE} Compte rendu type · ${esc(type.nom)}` : 'Compte rendu'}</p>
      <h2 style="margin-top:4px">${CRS.actes.length > 1 ? `${CRS.actes.length} actes` : esc(crMaj((CRD.acte(CRS.actes[0].id) || {}).t || ''))}</h2>
    </section>
    ${G ? '<div class="cr-res-cols"><div class="cr-res-d">' : ''}<div class="cr-texte" id="crApercu">${crHTML()}</div>${G ? '<button class="btn cr-copier-g" id="crCopier">Copier le compte rendu</button></div><div class="cr-res-g">' : ''}
    ${cadreHTML('Modifier rapidement', `<p class="sous" style="font-size:.86rem;margin-top:10px">Chaque changement met à jour le compte rendu ${G ? 'à droite' : 'ci-dessus'}.</p>
      ${blocs}
      ${crAvecAnesth() ? `<details class="pr cr-rapide" data-ouv="anesth"${ouvert('anesth')}><summary><span>Anesthésie</span></summary><div class="cr-rapide-in">${crAnesthHTML(true)}</div></details>` : ''}
      <details class="pr cr-rapide" data-ouv="presc"${ouvert('presc')}><summary><span>Prescription</span></summary><div class="cr-rapide-in">
        <div class="seg" data-pfait-seg>${[['0', 'Aucune'], ['1', 'Remise']].map(([v, t]) => `<button data-pfait="${v}" aria-pressed="${CRS.presc.fait === !!+v}">${t}</button>`).join('')}</div>
        ${crPrescHTML(true)}</div></details>
      <details class="pr cr-rapide" data-ouv="suites"${ouvert('suites')}><summary><span>Suites et remarques</span></summary><div class="cr-rapide-in">${crSuitesHTML(true)}</div></details>`)}
    <div class="cr-actions">
      <button class="btn sec" id="crAjoutActe">＋ Ajouter un acte à la séance</button>
      <button class="btn sec" id="crType">${ICO_ETOILE} ${type ? `Mettre à jour « ${esc(type.nom)} »` : 'Enregistrer comme compte rendu type'}</button>
      ${type ? '<button class="btn sec" id="crTypeNouveau">Enregistrer sous un autre nom</button>' : ''}
      <div id="crTypeForm"></div>
      <button class="btn sec" id="crCodes">Trouver les codes CCAM</button>
      ${CRS.presc.fait && crTexteOrdo() ? '<button class="btn sec" id="crCopierOrdo">Copier l’ordonnance complète</button>' : ''}
      ${CRS.presc.source === 'prescri' ? '' : '<button class="btn sec" data-cr-prescri>Faire l’ordonnance avec Prescri’Dent</button>'}
      ${type ? '<button class="vidal retirer" id="crTypeSuppr">Supprimer ce compte rendu type</button>' : ''}
    </div>
    <p class="demo">Relis toujours le compte rendu avant de l’enregistrer dans le dossier du patient. Il reste sur ton téléphone ou ton ordinateur : n’y écris pas le nom du patient.</p>
    ${G ? '</div></div>' : '<div style="height:110px"></div>'}
  </div>
  ${G ? '' : '<div class="barre-action"><div class="in"><button class="btn" id="crCopier">Copier le compte rendu</button></div></div>'}`;
  // en arrivant par un onglet ou une carte (transition d'écran), le compte rendu est déjà là : pas d'impression rejouée
  if (!CRS._calme && !(typeof enTransition === 'function' && enTransition())) {
    // la feuille sort comme d'une imprimante, puis la dent Drill la signe (coin haut droit)
    if (MOTION && !sansMouvement.matches) $('#crApercu').classList.add('imprime');
    const items = [...app.querySelectorAll('#crApercu > *, #crApercu li')].slice(0, 18);
    anime(items, { opacity: [0, 1], y: [8, 0] }, { duration: .4, delay: MOTION ? MOTION.stagger(.025) : 0, ease: [.22, 1, .36, 1] });
  }
  CRS._calme = false;
  crBrancherResultat();
}
function crMajApercu() {   // nouveau texte : les lignes qui changent s'allument brièvement
  const z = $('#crApercu'); if (!z) return;
  const avant = new Set([...z.querySelectorAll('[data-l]')].map(x => x.dataset.l));
  z.innerHTML = crHTML();
  z.querySelectorAll('[data-l]').forEach(x => { if (!avant.has(x.dataset.l)) anime(x, { backgroundColor: ['rgba(28,111,216,.2)', 'rgba(28,111,216,0)'] }, { duration: 1.1, ease: 'easeOut' }); });
}
function crRedessinResultat(el) {
  CRS.ouverts = [...app.querySelectorAll('details[data-ouv][open]')].map(d => d.dataset.ouv);
  const y0 = el && el.isConnected ? el.getBoundingClientRect().top : null;
  const cle = el ? [...el.attributes].filter(x => x.name.startsWith('data-')).map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('') : '';
  const avant = new Set([...app.querySelectorAll('#crApercu [data-l]')].map(x => x.dataset.l));
  CRS._calme = true; crResultat();
  app.querySelectorAll('#crApercu [data-l]').forEach(x => { if (!avant.has(x.dataset.l)) anime(x, { backgroundColor: ['rgba(28,111,216,.2)', 'rgba(28,111,216,0)'] }, { duration: 1.1, ease: 'easeOut' }); });
  if (y0 != null && cle) { const n = app.querySelector(cle); if (n) { window.scrollBy(0, n.getBoundingClientRect().top - y0); anime(n, { scale: [.94, 1] }, { type: 'spring', bounce: .5, visualDuration: .25 }); } }
}
function crBrancherResultat() {
  const zone = app.querySelector('.v-cr-res');
  crBrancherCommun(zone, crMajApercu, crRedessinResultat);
  zone.querySelectorAll('details[data-ouv]').forEach(d => d.addEventListener('toggle', () => { CRS.ouverts = [...zone.querySelectorAll('details[data-ouv][open]')].map(x => x.dataset.ouv); }));
  zone.querySelectorAll('[data-retirer-acte]').forEach(b => b.onclick = () => { CRS.actes.splice(+b.dataset.retirerActe, 1); crMajPropositions(); crRedessinResultat(); });
  $('#crPrec').onclick = () => { CRS.i = crEtapes().length - 1; CRS.sens = -1; vCR(); window.scrollTo(0, 0); };
  $('#crRaz').onclick = () => { const b = $('#crRaz'); if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Toucher encore pour effacer'; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Nouveau compte rendu'; } }, 3500); return; } CRS = nouveauCR(); vCR(); window.scrollTo(0, 0); };
  $('#crCopier').onclick = async () => {
    const ok = await copierTexte(crTexte()), b = $('#crCopier');
    if (!ok) return toast('Copie impossible sur ce navigateur');
    toast('Compte rendu copié : colle-le dans le dossier du patient');
    // le bouton devient une coche qui se trace, un reflet traverse la feuille copiée
    const f = $('#crApercu'); if (f) { f.classList.remove('copie'); void f.offsetWidth; f.classList.add('copie'); }
    b.classList.add('copie-ok'); b.innerHTML = `<span class="ok-ico">${ICO_COCHE}</span>Copié`;
    anime(b, { scale: [.96, 1] }, { type: 'spring', bounce: .45, visualDuration: .3 });
    clearTimeout(b._t); b._t = setTimeout(() => { if (b.isConnected) { b.classList.remove('copie-ok'); b.textContent = 'Copier le compte rendu'; } }, 2000);
  };
  $('#crAjoutActe').onclick = () => { CRS.actes.push({ id: null, dents: [], champs: {}, opts: {}, parDent: {}, optDents: {}, temp: false }); CRS.courant = CRS.actes.length - 1; CRS.ajout = true; CRS.i = 0; CRS.sens = 1; CRS.q = ''; vCR(); window.scrollTo(0, 0); };
  const formType = (nouveau) => {
    const f = $('#crTypeForm'), def = CRD.acte(CRS.actes[0].id);
    f.innerHTML = `<div class="cr-type-form"><label for="crTypeNom">Nom du compte rendu type</label><input id="crTypeNom" class="cr-in" type="text" value="${esc(nouveau ? '' : def ? def.t : '')}" placeholder="ex. Avulsion simple, Endo molaire" autocomplete="off"><button class="btn" id="crTypeOk">Enregistrer</button></div>`;
    anime(f.firstChild, { opacity: [0, 1], y: [-6, 0] }, RESSORT);
    const i = $('#crTypeNom'); i.focus(); i.select();
    const ok = () => {
      const nom = i.value.trim(); if (!nom) { i.focus(); return; }
      const L = lireCRTypes(), id = 'crt' + Date.now();
      L.unshift({ id, nom, data: crInstantane() });
      if (!ecrireCRTypes(L)) return;
      CRS.favId = id; toast(`Compte rendu type « ${nom} » enregistré`);
      crRedessinResultat(); const s = $('#crType svg'); if (s) anime(s, { scale: [.3, 1.35, 1], rotate: [-30, 0] }, { duration: .5 });
    };
    $('#crTypeOk').onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') ok(); };
  };
  $('#crType').onclick = () => {
    if (CRS.favId) {
      const L = lireCRTypes(), f = L.find(x => x.id === CRS.favId);
      if (f) { f.data = crInstantane(); if (ecrireCRTypes(L)) { toast(`« ${f.nom} » mis à jour`); const s = $('#crType svg'); if (s) anime(s, { scale: [.3, 1.35, 1] }, { duration: .45 }); } return; }
    }
    formType(false);
  };
  $('#crTypeNouveau') && ($('#crTypeNouveau').onclick = () => formType(true));
  const sup = $('#crTypeSuppr');
  if (sup) sup.onclick = () => {
    if (!sup.dataset.ok) { sup.dataset.ok = '1'; sup.textContent = 'Toucher encore pour confirmer la suppression'; setTimeout(() => { if (sup.isConnected) { delete sup.dataset.ok; sup.textContent = 'Supprimer ce compte rendu type'; } }, 4000); return; }
    ecrireCRTypes(lireCRTypes().filter(x => x.id !== CRS.favId)); CRS.favId = null; toast('Compte rendu type supprimé'); crRedessinResultat();
  };
  $('#crCodes').onclick = crVersCodage;
  const co = $('#crCopierOrdo');
  if (co) co.onclick = () => copierTexte(crTexteOrdo()).then(ok => toast(ok ? 'Ordonnance copiée, avec les posologies' : 'Copie impossible sur ce navigateur'));
}

/* ---------- Liens avec Prescri'Dent ---------- */
const CR_DEPUIS_MOTIF = {
  avulsion: ['avulsion'], avulsion_incluse: ['avulsion_incluse'], implant: ['implant'], greffe_osseuse: ['implant', { opts: { rog: true } }],
  chir_paro: ['chir_paro'], detartrage: ['detartrage'], endo: ['endo', { champs: { diag: 'necrose' } }], endo_vitale: ['endo', { champs: { diag: 'pulpite' } }],
  endo_temp: ['pulpo_temp'], chir_periapicale: ['chir_periapicale'], biopsie_mou: ['biopsie'], biopsie_os: ['biopsie'], abces: ['incision'], abces_paro: ['incision'], cellulite: ['cellulite'], pericoronarite: ['pericoronarite'],
  alveolite_seche: ['alveolite', { champs: { type: 'seche' } }], alveolite_suppuree: ['alveolite', { champs: { type: 'suppuree' } }], pulpite: ['pulpo_urg'],
  trauma_luxation: ['trauma', { champs: { type: 'luxation' } }], trauma_expulsion: ['trauma', { champs: { type: 'expulsion' } }], trauma_fracture: ['trauma', { champs: { type: 'fracture' } }],
};
function crActeDepuisMotif(m) {
  const x = CR_DEPUIS_MOTIF[m]; if (!x) return null;
  const a = crActeNouveau(x[0]);
  if (x[1]) { Object.assign(a.champs, x[1].champs || {}); Object.assign(a.opts, x[1].opts || {}); }
  return a;
}
function crContexteRep(r) {
  const p = [], lab = (L, v) => { const o = RECO.option(L, v); return o ? o.t : ''; };
  if (r.profil === 'enfant') p.push(`enfant${r.age ? ` de ${r.age} ans` : ''}${r.poids ? ` (${r.poids} kg)` : ''}`);
  else if (r.profil === 'enceinte') p.push('patiente enceinte'); else if (r.profil === 'allaite') p.push('patiente qui allaite');
  const al = (r.allergies || []).filter(v => v !== 'aucune').map(v => lab(RECO.ALLERGIES, v)).filter(Boolean);
  if (al.length) p.push('allergie : ' + al.join(', '));
  const at = (r.atcd || []).filter(v => v !== 'aucun').map(v => lab(RECO.ATCD, v)).filter(Boolean);
  if (at.length) p.push('antécédents : ' + at.join(', '));
  const tt = (r.ttt || []).filter(v => v !== 'aucun').map(v => lab(RECO.TTT, v)).filter(Boolean);
  if (tt.length) p.push('traitements : ' + tt.join(', '));
  return p.join(' ; ');
}
const crPatientRep = r => r.profil === 'enfant' ? { profil: 'enfant', age: r.age != null ? String(r.age) : '', poids: r.poids != null ? String(r.poids) : '' } : { profil: 'adulte', age: '', poids: '' };
/* Depuis la fin de Prescri'Dent : nouveau compte rendu prérempli, ou retour vers le compte rendu en cours */
function crDepuisPrescri(lignes) {
  const r = P.rep, presc = { fait: lignes.length ? true : false, lignes: lignes.map(l => ({ ...l, on: true })), libres: [], source: lignes.length ? 'prescri' : '' };
  if (P.retourCR) {
    P.retourCR = false;
    CRS.presc = { ...presc, libres: CRS.presc.libres || [] };
    CRS.patient = crPatientRep(r);
    const ctx = crContexteRep(r); if (ctx) CRS.contexte = ctx;
    if (!CRS.fini) CRS.i = crEtapes().indexOf('presc');
    aller('cr');
    toast('Ordonnance ajoutée au compte rendu');
    return;
  }
  CRS = nouveauCR();
  const a = crActeDepuisMotif(r.motif);
  if (a) { CRS.actes = [a]; CRS.i = 1; } else CRS.i = 0;
  CRS.presc = presc;
  CRS.contexte = crContexteRep(r);
  CRS.patient = crPatientRep(r);
  aller('cr');
  toast(a ? 'Compte rendu prérempli : précise la dent et les gestes' : 'Choisis l’acte réalisé');
}
/* Depuis le compte rendu : faire l'ordonnance avec Prescri'Dent, puis revenir */
function crVersPrescri() {
  const m = CRS.actes.map(crMotif).find(Boolean);
  P = nouveauP();
  if (m && RECO.MOTIF[m]) { P.rep.motif = m; P.i = 1; }
  P.retourCR = true;
  if (!CRS.fini) CRS.i = Math.max(0, crEtapes().indexOf('presc'));
  aller('prescri');
  toast('Réponds aux questions : l’ordonnance reviendra dans le compte rendu');
}
/* Codage express réglé sur les actes du compte rendu */
function crVersCodage() {
  const a = CRS.actes[0], def = a && CRD.acte(a.id); if (!def) return aller('code');
  const s = crS(a), d = s.dents[0] || 0, u = d % 10;
  C.q = '';
  if (a.id === 'avulsion' && s.dents.length && s.dents.every(x => x >= 50)) C.q = 'dent temporaire';
  else if (a.id === 'avulsion') { C.cat = 'Chirurgie'; C.nAv = Math.max(1, s.n); C.avQual = s.o('separation') ? 'separation' : s.o('alveolectomie') ? 'alveo' : 'simple'; }
  else if (a.id === 'avulsion_incluse' && s.dents.some(x => s.pd(x, 'situation') !== 'arcade')) { const H = s.dents.filter(x => s.pd(x, 'situation') !== 'arcade'); C.cat = 'Chirurgie'; C.nM3 = Math.max(1, Math.min(4, H.length)); C.arcM3 = [1, 2].includes(Math.floor(H[0] / 10)) ? 'max' : 'mand'; }
  else if (a.id === 'composite') { C.cat = 'Soins'; C.faces = Math.max(1, Math.min(3, (s.pd(d, 'faces') || []).length)); C.sect = u && u <= 3 ? 'ic' : 'pm'; }
  else if (a.id === 'endo' || a.id === 'retraitement') { C.cat = 'Endodontie'; C.dent = u <= 3 ? 'ic' : u === 4 && [1, 2].includes(Math.floor(d / 10)) ? 'pm1' : u <= 5 ? 'pm' : 'm'; C.vital = s.pd(d, 'diag') === 'pulpite' ? 'v' : 'n'; }
  else if (a.id === 'radio') C.cat = 'Radiologie';
  else if (a.id === 'detartrage' || a.id === 'surfacage') C.cat = 'Parodontologie';
  else C.q = def.coder || '';
  aller('code');
}
/* Depuis l'assistant : « j'ai extrait la 36 » → compte rendu prérempli */
function crDepuisTexte(texte) {
  CRS = nouveauCR();
  let a = null;
  try { a = crActeDepuisMotif(RECO.analyserQuestion(texte).motif); } catch (e) {}
  if (!a && /composite|obturation|carie|restaur/.test(normQ(texte))) a = crActeNouveau('composite');
  if (a) {
    try { const A = analyser(texte), def = CRD.acte(a.id); if (A.dents && A.dents.length && (def.dents === 'une' || def.dents === 'plusieurs')) a.dents = def.dents === 'une' ? [A.dents[0]] : [...new Set(A.dents)]; } catch (e) {}
    CRS.actes = [a]; CRS.i = 1;
  }
  aller('cr');
}
function ouvrirCR() { if (CRS.fini || CRS.actes.length) { vue === 'cr' ? vCR() : aller('cr'); } else { CRS = nouveauCR(); aller('cr'); } }
