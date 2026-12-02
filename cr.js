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
const crAujourdhui = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };
const nouveauCR = () => ({
  i: 0, sens: 1, courant: 0, ajout: false, fini: false, q: '',
  actes: [],
  anesth: { aucune: false, tech: [], produit: (() => { try { return localStorage.getItem('drill.cr.produit') || ''; } catch (e) { return ''; } })(), autre: '', carpules: 1 },
  presc: { fait: null, lignes: [], libres: [], source: '' },
  suites: { questionnaire: true, consentement: true, oral: true, ecrit: false, incident: false, incidentTxt: '', rdv: [], rdvLibre: '', remarques: '' },
  contexte: '', date: crAujourdhui(), favId: null, ouverts: [],
});
let CRS = nouveauCR();
const crActeNouveau = id => ({ id, dents: [], champs: {}, opts: {}, temp: !!(CRD.acte(id) || {}).temp });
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
  s.o = id => {
    if (id in a.opts) return !!a.opts[id];
    const op = def.options.find(x => x.id === id); if (!op) return false;
    return typeof op.defaut === 'function' ? !!op.defaut(s) : !!op.defaut;
  };
  return s;
}
const crMotif = a => { const def = CRD.acte(a.id); if (!def) return null; return typeof def.motif === 'function' ? def.motif(crS(a)) : def.motif; };
const CR_SANS_CONSEIL = ['bilan', 'urgence', 'radio', 'controle_postop', 'scellement'];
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
    return def.champs.every(ch => !ch.requis || (ch.si && !ch.si(s)) || (Array.isArray(s.c(ch.id)) ? s.c(ch.id).length : String(s.c(ch.id) || '').trim()));
  }
  if (e === 'anesth') {
    const A = CRS.anesth;
    if (A.aucune) return true;
    if (!A.tech.length) return false;
    if (A.tech.every(t => t === 'topique')) return true;
    return !!A.produit && (A.produit !== 'autre' || A.autre.trim()) && A.carpules >= 1;
  }
  if (e === 'presc') return CRS.presc.fait !== null;
  return true;
}

/* ---------- Prescription : propositions cohérentes avec Prescri'Dent ---------- */
function crPropositions() {
  const vues = new Map();
  CRS.actes.forEach(a => {
    const m = crMotif(a), def = CRD.acte(a.id); if (!m || !RECO.MOTIF[m]) return;
    const rep = { motif: m, profil: 'adulte', allergies: ['aucune'], atcd: ['aucun'], ttt: ['aucun'], extension: def.extension || (RECO.AVEC_EXTENSION.includes(m) ? ['aucun'] : []), gravite: ['aucun'], implant: ['aucun'] };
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
  if (A.aucune) return 'Sans anesthésie.';
  const T = A.tech.filter(t => t !== 'topique').map(t => (CRD.TECHNIQUES.find(x => x.v === t) || {}).txt).filter(Boolean);
  const topique = A.tech.includes('topique');
  if (!T.length) return topique ? 'Anesthésie topique de contact.' : '';
  const p = CRD.PRODUITS.find(x => x.v === A.produit), libre = A.autre.trim();
  const prod = A.produit === 'autre' ? (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(libre) ? libre.charAt(0).toLowerCase() + libre.slice(1) : libre) : (p ? p.txt : '');
  const n = Number(A.carpules) || 1;
  return `Anesthésie ${CRD.liste(T)}${topique ? ', précédée d’une anesthésie topique' : ''} : ${n} carpule${n > 1 ? 's' : ''}${prod ? ` ${/^[aeéiouyh]/i.test(prod) ? 'd’' : 'de '}${prod}` : ''}, injection lente après test d’aspiration.`;
}
function crModele() {
  const B = [], S = CRS.suites;
  B.push({ t: 'titre', x: `Compte rendu de séance du ${CRS.date}` });
  if (CRS.contexte.trim()) B.push({ t: 'p', x: `Contexte médical : ${crPhrase(CRS.contexte).replace(/^./, c => c.toLowerCase())}` });
  const pre = [S.questionnaire && 'Questionnaire médical et traitements vérifiés.', S.consentement && 'Patient informé de l’acte, de ses alternatives et de ses risques ; consentement recueilli.'].filter(Boolean);
  if (pre.length) B.push({ t: 'p', x: pre.join(' ') });
  const an = crAnesthTxt(); if (an) B.push({ t: 'p', x: an });
  CRS.actes.forEach(a => {
    const def = CRD.acte(a.id); if (!def) return;
    const s = crS(a);
    B.push({ t: 'h', x: crMaj(def.titre(s).replace(/\s+/g, ' ').trim()) });
    const d = def.diag && def.diag(s); if (d) B.push({ t: 'p', x: `Diagnostic : ${d}.` });
    def.etapes(s).filter(Boolean).forEach(x => B.push({ t: 'li', x }));
  });
  if (CRS.actes.some(a => (CRD.acte(a.id) || {}).anesth !== false || /chir|endo/.test(CRD.typeConseil(a.id)))) B.push({ t: 'p', x: S.incident && S.incidentTxt.trim() ? `Incident per-opératoire : ${crPhrase(S.incidentTxt).replace(/^./, c => c.toLowerCase())}` : 'Pas d’incident per-opératoire.' });
  if (CRS.presc.fait === false) B.push({ t: 'p', x: 'Pas de prescription.' });
  else if (CRS.presc.fait) {
    const L = crLignesOn(), libres = CRS.presc.libres.filter(x => x.trim());
    if (L.length || libres.length) B.push({ t: 'ordo', lignes: L, libres });
    else B.push({ t: 'p', x: 'Pas de prescription.' });
  }
  const types = [...new Set(CRS.actes.filter(a => a.id && !CR_SANS_CONSEIL.includes(a.id)).map(a => CRD.typeConseil(a.id)))];
  if ((S.oral || S.ecrit) && types.length) B.push({ t: 'p', x: `Conseils post-opératoires ${S.oral && S.ecrit ? 'donnés oralement et remis par écrit' : S.oral ? 'donnés oralement' : 'remis par écrit'} : ${types.map(t => CRD.CONSEILS[t]).join(' ; ')}.` });
  const rdv = [...S.rdv, S.rdvLibre.trim()].filter(Boolean);
  if (rdv.length) B.push({ t: 'p', x: `Prochain rendez-vous : ${rdv.map(r => /^[A-Z]{2}/.test(r) ? r : r.charAt(0).toLowerCase() + r.slice(1)).join(', ')}.` });
  if (S.remarques.trim()) B.push({ t: 'p', x: `Remarques : ${crPhrase(S.remarques).replace(/^./, c => c.toLowerCase())}` });
  return B;
}
function crTexte() {
  const out = [];
  crModele().forEach(b => {
    if (b.t === 'titre') out.push(b.x.toUpperCase(), '');
    else if (b.t === 'h') out.push('', b.x);
    else if (b.t === 'li') out.push('- ' + b.x);
    else if (b.t === 'ordo') {
      out.push('', 'Prescription remise au patient :');
      const t = b.lignes.length ? texteOrdo(b.lignes) : '';
      if (t) out.push(t);
      b.libres.forEach((x, k) => out.push(`${(b.lignes.length ? blocsOrdo(b.lignes).length : 0) + k + 1}/ ${crPhrase(x)}`));
      out.push('');
    } else { if (out.length && /^- /.test(out[out.length - 1])) out.push(''); out.push(b.x); }
  });
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
function crHTML() {
  let h = '', liste = [];
  const vider = () => { if (liste.length) { h += `<ul class="cr-etapes">${liste.join('')}</ul>`; liste = []; } };
  crModele().forEach(b => {
    if (b.t === 'li') { liste.push(`<li data-l="${esc(b.x)}">${esc(b.x)}</li>`); return; }
    vider();
    if (b.t === 'titre') h += `<p class="cr-titre" data-l="${esc(b.x)}">${esc(b.x)}</p>`;
    else if (b.t === 'h') h += `<p class="cr-h" data-l="${esc(b.x)}">${esc(b.x)}</p>`;
    else if (b.t === 'ordo') {
      const n0 = b.lignes.length ? blocsOrdo(b.lignes).length : 0;
      h += `<div class="cr-ordo" data-l="ordo:${esc(b.lignes.map(l => l.med).join('|') + b.libres.join('|'))}"><p class="cr-h2">Prescription remise au patient</p>${b.lignes.length ? htmlOrdo(b.lignes) : ''}${b.libres.map((x, k) => `<div class="ol"><b>${n0 + k + 1}/ ${esc(crPhrase(x))}</b></div>`).join('')}</div>`;
    } else h += `<p data-l="${esc(b.x)}">${esc(b.x)}</p>`;
  });
  vider();
  return h;
}

/* ---------- Composants ---------- */
const CR_ARC = { perm: [['1', [18, 17, 16, 15, 14, 13, 12, 11]], ['2', [21, 22, 23, 24, 25, 26, 27, 28]], ['4', [48, 47, 46, 45, 44, 43, 42, 41]], ['3', [31, 32, 33, 34, 35, 36, 37, 38]]],
  temp: [['5', [55, 54, 53, 52, 51]], ['6', [61, 62, 63, 64, 65]], ['8', [85, 84, 83, 82, 81]], ['7', [71, 72, 73, 74, 75]]] };
function crDentsHTML(a, k) {
  const def = CRD.acte(a.id), arc = a.temp ? CR_ARC.temp : CR_ARC.perm;
  const lignes = arc.map(([q, D], i) => `${i === 2 ? '<div class="cr-occl" aria-hidden="true"></div>' : ''}<div class="cr-q${a.temp ? ' t' : ''}"><span class="cr-qn">${q}</span>${D.map(d => `<button class="cr-d" data-dent="${d}" data-a="${k}" aria-pressed="${a.dents.includes(d)}">${d}</button>`).join('')}</div>`).join('');
  return `<div class="cr-dents">
    <div class="cr-dents-tete"><span class="groupe" style="margin:0">${def.dents === 'une' ? 'Dent' : 'Dents'}${def.dentsOptionnelles ? ' (facultatif)' : ''}</span>
      <div class="seg cr-seg-mini">${[['0', 'Permanentes'], ['1', 'Temporaires']].map(([v, t]) => `<button data-temp="${v}" data-a="${k}" aria-pressed="${String(+a.temp) === v}">${t}</button>`).join('')}</div></div>
    ${def.raccourci && !a.temp ? `<button class="chip-pres cr-racc" data-raccourci data-a="${k}">${esc(def.raccourci[1])}</button>` : ''}
    <div class="cr-arcades">${lignes}</div>
  </div>`;
}
function crChampHTML(a, ch, k) {
  const s = crS(a); if (ch.si && !ch.si(s)) return '';
  const v = s.c(ch.id);
  if (ch.type === 'un' || ch.type === 'multi') return `<div class="cr-champ"><p class="groupe">${esc(ch.t)}</p>${ch.aide ? `<p class="sous" style="font-size:.8rem;margin:-4px 0 6px">${esc(ch.aide)}</p>` : ''}<div class="mx-sugg">${ch.options.map(([o, t]) => `<button class="chip-pres" data-champ="${ch.id}" data-type="${ch.type}" data-v="${esc(o)}" data-a="${k}" aria-pressed="${ch.type === 'multi' ? (v || []).includes(o) : v === o}">${esc(t)}</button>`).join('')}</div></div>`;
  if (ch.type === 'nombre') return `<div class="cr-champ cr-ligne"><span class="groupe" style="margin:0">${esc(ch.t)}</span><div class="stepper"><button data-nbch="${ch.id}" data-d="-1" data-a="${k}" aria-label="Moins">−</button><input class="nb" type="text" inputmode="numeric" data-champ="${ch.id}" data-type="nombre" data-a="${k}" value="${esc(v ?? '')}" placeholder="–" aria-label="${esc(ch.t)}"><button data-nbch="${ch.id}" data-d="1" data-a="${k}" aria-label="Plus">+</button></div></div>`;
  return `<div class="cr-champ champ" style="margin-top:12px"><label>${esc(ch.t)}</label><input type="text" class="cr-in" data-champ="${ch.id}" data-type="texte" data-a="${k}" value="${esc(v ?? '')}" placeholder="${esc(ch.ph || '')}" autocomplete="off"></div>`;
}
function crOptionsHTML(a, k, chips) {
  const def = CRD.acte(a.id), s = crS(a);
  if (chips) return `<div class="mx-sugg">${def.options.map(o => `<button class="chip-pres cr-opt-chip" data-opt="${o.id}" data-a="${k}" aria-pressed="${s.o(o.id)}">${s.o(o.id) ? ICO_COCHE : ''}${esc(o.t)}</button>`).join('')}</div>`;
  return def.options.map(o => {
    const sous = s.o(o.id) ? def.champs.filter(ch => ch.apres === o.id).map(ch => crChampHTML(a, ch, k)).join('') : '';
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
function crPrescHTML(compact) {
  const P0 = CRS.presc;
  const lignes = P0.lignes.map((l, i) => `<button class="opt multi${compact ? ' cr-compact' : ''}" data-pl="${i}" aria-pressed="${!!l.on}"><span class="coche"></span><span><b>${esc(l.med)}</b><small>${esc(l.pos)}${l.qsp ? ` · ${esc(l.qsp)}` : ''}</small></span></button>`).join('');
  return `${compact ? '' : `<div class="cr-oui-non">${[['0', 'Pas de prescription'], ['1', 'Prescription remise']].map(([v, t]) => `<button class="opt" data-pfait="${v}" aria-pressed="${P0.fait === !!+v && P0.fait !== null}"><span class="coche"></span><span><b>${t}</b></span></button>`).join('')}</div>`}
    <div class="cr-presc"${P0.fait ? '' : ' hidden'}>
      ${P0.source === 'prescri' ? '<p class="cr-note">Ordonnance reprise de Prescri’Dent, adaptée au patient.</p>' : P0.lignes.length ? '<p class="cr-note">Propositions pour un adulte sans allergie ni antécédent, d’après la HAS. Pour adapter au patient, passe par Prescri’Dent.</p>' : '<p class="cr-note">Pas de prescription habituelle pour cet acte : ajoute une ligne ou passe par Prescri’Dent.</p>'}
      <div class="cr-lignes">${lignes}</div>
      ${P0.libres.map((x, i) => `<div class="cr-libre"><span>${esc(x)}</span><button class="vidal" data-libre-x="${i}" aria-label="Retirer">Retirer</button></div>`).join('')}
      <div class="cr-ajout"><input type="text" class="cr-in" id="crLibre" placeholder="Autre ligne (ex. Brosse à dents chirurgicale 7/100)" autocomplete="off"><button class="mini" id="crLibreOk">Ajouter</button></div>
      <button class="lien-scan" data-cr-prescri>${ICO.prescri || ''}Adapter au patient avec Prescri’Dent</button>
    </div>`;
}
function crSuitesHTML(compact) {
  const S = CRS.suites, a0 = CRS.actes[0];
  const rdvs = [...new Set(CRS.actes.flatMap(a => CRD.RDV[a.id] || []))];
  const bascule = (k, t) => `<button class="opt multi${compact ? ' cr-compact' : ''}" data-suite="${k}" aria-pressed="${!!S[k]}"><span class="coche"></span><span><b>${t}</b></span></button>`;
  return `${compact ? '' : `<p class="groupe">Avant l’acte</p>${bascule('questionnaire', 'Questionnaire médical vérifié')}${bascule('consentement', 'Patient informé, consentement recueilli')}`}
    <p class="groupe">Conseils post-opératoires</p>${bascule('oral', 'Donnés oralement')}${bascule('ecrit', 'Remis par écrit')}
    <p class="groupe">Incident per-opératoire</p>
    <div class="seg" data-incident>${[['0', 'Aucun'], ['1', 'Oui']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${String(+S.incident) === v}">${t}</button>`).join('')}</div>
    ${S.incident ? `<div class="champ"><input type="text" class="cr-in" data-suite-txt="incidentTxt" value="${esc(S.incidentTxt)}" placeholder="ex. fracture d’une racine palatine, retirée" autocomplete="off"></div>` : ''}
    <p class="groupe">Prochain rendez-vous</p>
    ${rdvs.length ? `<div class="mx-sugg">${rdvs.map(r => `<button class="chip-pres" data-rdv="${esc(r)}" aria-pressed="${S.rdv.includes(r)}">${esc(r)}</button>`).join('')}</div>` : ''}
    <div class="champ"><input type="text" class="cr-in" data-suite-txt="rdvLibre" value="${esc(S.rdvLibre)}" placeholder="Autre (ex. dans 15 jours)" autocomplete="off"></div>
    ${compact ? '' : `<p class="groupe">Contexte médical</p><div class="champ" style="margin-top:0"><input type="text" class="cr-in" data-contexte value="${esc(CRS.contexte)}" placeholder="ex. patient sous AOD, diabétique équilibré" autocomplete="off"></div>
    <p class="groupe">Date de la séance</p><div class="champ" style="margin-top:0"><input type="text" class="cr-in" data-date value="${esc(CRS.date)}" inputmode="numeric" placeholder="JJ/MM/AAAA" autocomplete="off"></div>`}
    <p class="groupe">Remarques</p>
    <div class="champ" style="margin-top:0"><textarea class="cr-in cr-zone" data-suite-txt="remarques" rows="3" placeholder="Tout ce que tu veux ajouter">${esc(S.remarques)}</textarea></div>`;
}

/* ---------- Comptes rendus types ---------- */
const CR_FAV_CLE = 'drill.crtypes.v1';
function lireCRTypes() { try { return JSON.parse(localStorage.getItem(CR_FAV_CLE)) || []; } catch (e) { return []; } }
function ecrireCRTypes(L) { try { localStorage.setItem(CR_FAV_CLE, JSON.stringify(L)); return true; } catch (e) { toast('Enregistrement impossible sur cet appareil'); return false; } }
const crInstantane = () => JSON.parse(JSON.stringify({ actes: CRS.actes, anesth: CRS.anesth, presc: CRS.presc, suites: { ...CRS.suites, incident: false, incidentTxt: '', remarques: CRS.suites.remarques } }));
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
    <div class="favs-tete"><b>${ICO_ETOILE} Mes comptes rendus types</b></div>
    <div class="favs-chips">${L.map(f => `<button class="fav-chip" data-crtype="${f.id}">${esc(f.nom)}</button>`).join('') || '<span class="sous" style="font-size:.84rem">Enregistre un compte rendu terminé pour le retrouver ici et le modifier en un geste.</span>'}</div>
  </div>`;
}

/* ---------- Questionnaire ---------- */
let crSortie = null;
function vCR() {
  const L = crEtapes();
  if (CRS.i >= L.length) { CRS.fini = true; CRS.ajout = false; return crResultat(); }
  crQuestion(false);
}
function crQuestion(calme) {
  crSortie = null;
  const L = crEtapes(), e = L[CRS.i], a = CRS.actes[CRS.courant], def = a && CRD.acte(a.id);
  const [titre, aide] = CR_TITRES[e];
  let corps = '';
  if (e === 'acte') {
    const q = normQ(CRS.q || ''), mots = q.split(/\s+/).filter(Boolean);
    const ok = d => !mots.length || mots.every(w => normQ(d.t + ' ' + d.g + ' ' + (d.mots || '')).includes(w));
    corps = `${CRS.ajout ? '' : crBandeauTypes()}
      <div class="recherche q-rech">${ICO.loupe}<input id="crQ" type="search" placeholder="Rechercher un acte (ex. endo, avulsion, composite)" value="${esc(CRS.q || '')}" autocomplete="off"></div>
      <div class="choix">${CRD.GROUPES.map(g => { const it = CRD.ACTES.filter(d => d.g === g && ok(d)); return it.length ? `<div class="grp"><p class="groupe">${g}</p>${it.map(d => `<button class="opt" data-acte-id="${d.id}" aria-pressed="${!!a && a.id === d.id}"><span class="coche"></span><span><b>${esc(d.t)}</b></span></button>`).join('')}</div>` : ''; }).join('') || '<p class="sous" style="margin-top:12px">Aucun acte trouvé. Essaie un autre mot.</p>'}</div>`;
  } else if (e === 'details') {
    corps = `<p class="cr-acte-nom">${esc(def.t)}</p>${def.dents === 'une' || def.dents === 'plusieurs' ? crDentsHTML(a, CRS.courant) : ''}${def.champs.filter(ch => !ch.apres).map(ch => crChampHTML(a, ch, CRS.courant)).join('')}`;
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
    <section class="question">
      <h2>${e === 'details' ? esc(def.dents === 'une' ? 'Dent et détails' : def.dents === 'plusieurs' ? 'Dents et détails' : 'Détails') : titre}</h2>${aide ? `<p class="sous">${aide}</p>` : ''}
      ${corps}
    </section>
  </div>
  <div class="barre-action"><div class="in"><button class="btn" id="crSuiv">${dernier ? (CRS.ajout ? 'Ajouter au compte rendu' : 'Voir le compte rendu') : 'Continuer'}</button></div></div>`;
  $('#crSuiv').disabled = !crValide(e);
  animerProgression(L.length, CRS.i);
  if (calme) window.scrollTo(0, y);
  else anime($('.question', app), { opacity: [0, 1], x: [CRS.sens > 0 ? 28 : -28, 0] }, RESSORT);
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
  crBrancherCommun(zone, () => { $('#crSuiv').disabled = !crValide(e); }, (el) => crRafraichir(e, el));
  zone.querySelectorAll('[data-crtype]').forEach(b => b.onclick = () => crOuvrirType(b.dataset.crtype));
  zone.querySelectorAll('[data-acte-id]').forEach(b => b.onclick = () => {
    const id = b.dataset.acteId, a = CRS.actes[CRS.courant];
    if (!a) CRS.actes[CRS.courant] = crActeNouveau(id);
    else if (a.id !== id) CRS.actes[CRS.courant] = crActeNouveau(id);
    // anesthésie rare pour cet acte (détartrage, pose de couronne…) : « Sans anesthésie » présélectionné, tant que rien n'a été choisi
    const defA = CRD.acte(id);
    if (!CRS.ajout && !CRS.anesth.tech.length) CRS.anesth.aucune = defA.anesth === 'facultative';
    zone.querySelectorAll('[data-acte-id]').forEach(x => x.setAttribute('aria-pressed', x === b));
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
    else if (d.temp != null) { const a = acte(t); a.temp = d.temp === '1'; a.dents = []; }
    else if (d.raccourci != null) { const a = acte(t), def = CRD.acte(a.id); const tous = def.raccourci[0]; a.dents = tous.every(x => a.dents.includes(x)) ? [] : [...tous]; }
    else if (d.champ && d.v != null) { const a = acte(t), s = crS(a); if (d.type === 'multi') { const v = s.c(d.champ) || []; a.champs[d.champ] = v.includes(d.v) ? v.filter(x => x !== d.v) : [...v, d.v]; } else a.champs[d.champ] = d.v; }
    else if (d.nbch) { const a = acte(t), def = CRD.acte(a.id), ch = def.champs.find(c => c.id === d.nbch); const v = (Number(crS(a).c(d.nbch)) || 0) + Number(d.d); a.champs[d.nbch] = Math.max(ch.min || 0, Math.min(ch.max || 99, v)) || ''; }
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
    if (d.champ) { const a = acte(t); if (d.type === 'nombre') { const v = t.value.replace(/[^\d]/g, ''); if (v !== t.value) t.value = v; a.champs[d.champ] = v; } else a.champs[d.champ] = t.value; }
    else if (d.carpules != null) { const v = t.value.replace(/[^\d]/g, ''); if (v !== t.value) t.value = v; CRS.anesth.carpules = Math.min(12, Number(v) || 0); }
    else if (d.autre != null) CRS.anesth.autre = t.value;
    else if (d.suiteTxt) CRS.suites[d.suiteTxt] = t.value;
    else if (d.contexte != null) CRS.contexte = t.value;
    else if (d.date != null) CRS.date = t.value;
    else return;
    apresSaisie();
  });
  zone.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'crLibre') { ev.preventDefault(); $('#crLibreOk') && $('#crLibreOk').click(); } });
}

/* ---------- Résultat : compte rendu prêt à copier, modification rapide ---------- */
function crResultat() {
  if (CRS.presc.fait) crMajPropositions();
  const types = lireCRTypes(), type = CRS.favId && types.find(f => f.id === CRS.favId);
  const ouvert = k => CRS.ouverts.includes(k) ? ' open' : '';
  const blocs = CRS.actes.map((a, k) => {
    const def = CRD.acte(a.id), s = crS(a);
    return `<details class="pr cr-rapide" data-ouv="a${k}"${ouvert('a' + k)}><summary><span>${esc(crMaj(def.titre(s).replace(/\s+/g, ' ').trim()))}</span></summary><div class="cr-rapide-in">
      ${def.dents === 'une' || def.dents === 'plusieurs' ? crDentsHTML(a, k) : ''}
      ${def.champs.map(ch => crChampHTML(a, ch, k)).join('')}
      ${def.options.length ? `<p class="groupe">Gestes</p>${crOptionsHTML(a, k, true)}` : ''}
      ${CRS.actes.length > 1 ? `<button class="vidal retirer" data-retirer-acte="${k}" style="margin-top:12px">Retirer cet acte du compte rendu</button>` : ''}
    </div></details>`;
  }).join('');
  app.innerHTML = `<div class="vue v-cr-res${CRS._calme ? ' calme' : ''}">
    <header class="top"><button class="retour" id="crPrec">${ICO.retour}Retour</button><button class="retour" id="crRaz" style="padding-left:12px">Nouveau compte rendu</button></header>
    <section class="accroche" style="padding:4px 0 8px">
      <p class="has-sur">${type ? `${ICO_ETOILE} Compte rendu type · ${esc(type.nom)}` : 'Compte rendu'}</p>
      <h2 style="margin-top:4px">${CRS.actes.length > 1 ? `${CRS.actes.length} actes` : esc(crMaj((CRD.acte(CRS.actes[0].id) || {}).t || ''))}</h2>
    </section>
    <div class="cr-texte" id="crApercu">${crHTML()}</div>
    ${cadreHTML('Modifier rapidement', `<p class="sous" style="font-size:.86rem;margin-top:10px">Chaque changement met à jour le compte rendu ci-dessus.</p>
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
      ${CRS.presc.source === 'prescri' ? '' : '<button class="btn sec" data-cr-prescri>Faire l’ordonnance avec Prescri’Dent</button>'}
      ${type ? '<button class="vidal retirer" id="crTypeSuppr">Supprimer ce compte rendu type</button>' : ''}
    </div>
    <p class="demo">Relis toujours le compte rendu avant de l’enregistrer dans le dossier du patient. Il reste sur ton téléphone : n’y écris pas le nom du patient.</p>
    <div style="height:110px"></div>
  </div>
  <div class="barre-action"><div class="in"><button class="btn" id="crCopier">Copier le compte rendu</button></div></div>`;
  if (!CRS._calme) {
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
  z.querySelectorAll('[data-l]').forEach(x => { if (!avant.has(x.dataset.l)) anime(x, { backgroundColor: ['rgba(14,147,132,.22)', 'rgba(14,147,132,0)'] }, { duration: 1.1, ease: 'easeOut' }); });
}
function crRedessinResultat(el) {
  CRS.ouverts = [...app.querySelectorAll('details[data-ouv][open]')].map(d => d.dataset.ouv);
  const y0 = el && el.isConnected ? el.getBoundingClientRect().top : null;
  const cle = el ? [...el.attributes].filter(x => x.name.startsWith('data-')).map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('') : '';
  const avant = new Set([...app.querySelectorAll('#crApercu [data-l]')].map(x => x.dataset.l));
  CRS._calme = true; crResultat();
  app.querySelectorAll('#crApercu [data-l]').forEach(x => { if (!avant.has(x.dataset.l)) anime(x, { backgroundColor: ['rgba(14,147,132,.22)', 'rgba(14,147,132,0)'] }, { duration: 1.1, ease: 'easeOut' }); });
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
    b.textContent = 'Copié ✓'; anime(b, { scale: [.95, 1.03, 1] }, { duration: .35 }); setTimeout(() => { if (b.isConnected) b.textContent = 'Copier le compte rendu'; }, 1800);
  };
  $('#crAjoutActe').onclick = () => { CRS.actes.push({ id: null, dents: [], champs: {}, opts: {}, temp: false }); CRS.courant = CRS.actes.length - 1; CRS.ajout = true; CRS.i = 0; CRS.sens = 1; CRS.q = ''; vCR(); window.scrollTo(0, 0); };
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
}

/* ---------- Liens avec Prescri'Dent ---------- */
const CR_DEPUIS_MOTIF = {
  avulsion: ['avulsion'], avulsion_incluse: ['avulsion_incluse'], implant: ['implant'], greffe_osseuse: ['implant', { opts: { rog: true } }],
  chir_paro: ['chir_paro'], detartrage: ['detartrage'], endo: ['endo', { champs: { diag: 'necrose' } }], endo_vitale: ['endo', { champs: { diag: 'pulpite' } }],
  endo_temp: ['pulpo_temp'], chir_periapicale: ['chir_periapicale'], biopsie_mou: ['biopsie'], biopsie_os: ['biopsie'], abces: ['incision'], abces_paro: ['incision'],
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
/* Depuis la fin de Prescri'Dent : nouveau compte rendu prérempli, ou retour vers le compte rendu en cours */
function crDepuisPrescri(lignes) {
  const r = P.rep, presc = { fait: lignes.length ? true : false, lignes: lignes.map(l => ({ ...l, on: true })), libres: [], source: lignes.length ? 'prescri' : '' };
  if (P.retourCR) {
    P.retourCR = false;
    CRS.presc = { ...presc, libres: CRS.presc.libres || [] };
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
  if (a.id === 'avulsion' && s.c('type') !== 'temp') { C.cat = 'Chirurgie'; C.nAv = Math.max(1, s.n); C.avQual = s.o('separation') ? 'separation' : s.o('alveolectomie') ? 'alveo' : 'simple'; }
  else if (a.id === 'avulsion_incluse' && s.c('situation') !== 'arcade') { C.cat = 'Chirurgie'; C.nM3 = Math.max(1, Math.min(4, s.n)); C.arcM3 = [1, 2].includes(Math.floor(d / 10)) ? 'max' : 'mand'; }
  else if (a.id === 'composite') { C.cat = 'Soins'; C.faces = Math.max(1, Math.min(3, (s.c('faces') || []).length)); C.sect = u && u <= 3 ? 'ic' : 'pm'; }
  else if (a.id === 'endo' || a.id === 'retraitement') { C.cat = 'Endodontie'; C.dent = u <= 3 ? 'ic' : u === 4 && [1, 2].includes(Math.floor(d / 10)) ? 'pm1' : u <= 5 ? 'pm' : 'm'; C.vital = s.c('diag') === 'pulpite' ? 'v' : 'n'; }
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
