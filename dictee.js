/* =====================================================================
   Drill — Dictée du compte rendu
   ---------------------------------------------------------------------
   « Avulsion de la 36 sous tronculaire, articaïne, deux carpules,
   alvéolectomie, trois points résorbables, contrôle à J7 »
   → acte, dents, détails, anesthésie, gestes, prescription, suites.
   1. La reconnaissance vocale du navigateur écrit ce qui est dit
      (sinon : le micro du clavier dans la zone de texte).
   2. Une analyse sur l'appareil, instantanée, montre ce qui est compris
      pendant qu'on parle (elle marche aussi hors connexion).
   3. En ligne, l'IA du relais relit la dictée avec le catalogue des
      actes ; son résultat est vérifié champ par champ avant d'être pris.
   Chargé après cr.js (CRD, CRS, crActeNouveau, crEtapes, crValide…).
   ===================================================================== */
(function () {
  // minuscules sans accents ; virgules et points détachés des mots (sauf entre deux chiffres : 2,5 %)
  const nD = t => ' ' + String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2019`']/g, ' ').replace(/\u0153/g, 'oe').replace(/[\u00ab\u00bb"()]/g, ' ')
    .replace(/[,;:.]/g, (m, i, x) => /\d/.test(x[i - 1] || '') && /\d/.test(x[i + 1] || '') ? m : ' ' + m + ' ')
    .replace(/\s+/g, ' ').trim() + ' ';

  /* ---------- Nombres dits en toutes lettres ---------- */
  const UN = { zero: 0, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16 };
  const DIZ = { vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
  function chiffres(t) {
    const m = t.split(/(\s+|-)/);   // garde les séparateurs
    const mots = []; for (let i = 0; i < m.length; i++) if (m[i].trim() && m[i] !== '-') mots.push(m[i]);
    const out = [];
    for (let i = 0; i < mots.length; i++) {
      const w = mots[i];
      let v = null, j = i;
      if (w === 'quatre' && /^vingts?$/.test(mots[i + 1] || '')) { v = 80; j = i + 1; }
      else if (DIZ[w] != null) v = DIZ[w];
      if (v != null) {
        // « et un », « et onze », unité ou dizaine complémentaire (soixante-dix, quatre-vingt-cinq)
        if (mots[j + 1] === 'et' && /^(un|une|onze)$/.test(mots[j + 2] || '')) { v += mots[j + 2] === 'onze' ? 11 : 1; j += 2; }
        else if (UN[mots[j + 1]] != null && UN[mots[j + 1]] > 0 && (UN[mots[j + 1]] < 10 || v === 60 || v === 80)) { v += UN[mots[j + 1]]; j += 1; }
        out.push(String(v)); i = j; continue;
      }
      if (UN[w] != null) { out.push(String(UN[w])); continue; }
      if (/^(un|une)$/.test(w) && /^(carpules?|cartouches?|points?|canal|seance|fil|dent|demi)$/.test(mots[i + 1] || '')) { out.push('1'); continue; }
      out.push(w);
    }
    return ' ' + out.join(' ') + ' ';
  }

  /* ---------- Dents (numérotation FDI) ---------- */
  const FDI = new Set([11, 12, 13, 14, 15, 16, 17, 18, 21, 22, 23, 24, 25, 26, 27, 28, 31, 32, 33, 34, 35, 36, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48,
    51, 52, 53, 54, 55, 61, 62, 63, 64, 65, 71, 72, 73, 74, 75, 81, 82, 83, 84, 85]);
  const UNITE_APRES = /^\s*(mg|g\b|%|pour ?cent|kg|kilos?|ans?\b|mois|mm|ml|millilitres?|minutes?|min\b|carpules?|cartouches?|points?|fois|jours?|h\b|heures?|ppm|semaines?|newtons?|n\b|isq|ncm|degres?)/;
  function dents(t) {
    // « la 3 6 », « dent 3-6 » : chiffres dictés un par un
    t = t.replace(/\b(la|le|les|sur|dent|dents|et|de|des)\s+([1-8])\s*-?\s*([1-8])\b/g, (m, a, x, y) => `${a} ${x}${y}`);
    const res = [];
    const rx = /\b(\d{2})\b/g; let m;
    while ((m = rx.exec(t))) {
      const n = +m[1]; if (!FDI.has(n)) continue;
      const apres = t.slice(m.index + 2, m.index + 16), avant = t.slice(Math.max(0, m.index - 6), m.index);
      if (UNITE_APRES.test(apres) || /\/\s?$|\bj\s?$/.test(avant)) continue;
      if (/\b(dans|depuis|pendant|age de|pese)\s+$/.test(t.slice(Math.max(0, m.index - 14), m.index))) continue;
      if (!res.includes(n)) res.push(n);
    }
    if (!res.length && /(4|les|toutes les) dents de sagesse/.test(t)) res.push(18, 28, 38, 48);
    // « la dent de sagesse en bas à gauche » (côté du patient)
    if (!res.length && /sagesse/.test(t)) {
      const Q = [['haut', 'droite', 18], ['haut', 'gauche', 28], ['bas', 'gauche', 38], ['bas', 'droite', 48]];
      const syn = { haut: '(en haut|du haut|superieure?|maxillaire)', bas: '(en bas|du bas|inferieure?|mandibulaire)' };
      Q.forEach(([v, c, d]) => { if (new RegExp(syn[v] + ' (a )?' + c).test(t) && !res.includes(d)) res.push(d); });
      if (!res.length && /(2|deux) (dents de sagesse )?du bas|sagesse du bas|sagesses? inferieures/.test(t)) res.push(38, 48);
      if (!res.length && /(2|deux) (dents de sagesse )?du haut|sagesse du haut|sagesses? superieures/.test(t)) res.push(18, 28);
    }
    return res;
  }

  /* ---------- Actes : mots déclencheurs (du plus précis au plus général) ---------- */
  const ACTES = [
    ['retraitement', /\bretraitement|reprise (de |du )?(traitement|l endo|endo)|desobtur/],
    ['chir_periapicale', /resection apicale|apicectomie|chirurgie (endodontique|peri ?apicale|apicale)/],
    ['pulpo_urg', /pulpotomie|pulpite|pulpectomie (d urgence|partielle)|urgence pulpaire/],
    ['endo', /traitement (endodontique|canalaire|de canal|endo)|\bendo\b|endodont|biopulpectomie|necropulpectomie|pulpectomie|devitalis|depulp/],
    ['avulsion_incluse', /germectomie/],
    ['avulsion', /avulsion|extraction|\bextrait|extraire|avulse|arrache|enlev\w* (la |les |une |des |deux |2 )?(dent|racine|sagesse|\d{2})/],
    ['detartrage', /detartrage|\btartre/],
    ['surfacage', /surfacage|\bdsr\b|debridement/],
    ['scellement', /scellements? (de |des )?sillons|\bsillons\b|sealant/],
    ['fluoration', /fluoration|vernis fluore|application (de |d un )?(vernis )?fluor/],
    ['inlay', /\binlay|\bonlay|overlay/],
    ['cpp', /couronnes? (pedodontique|preformee|pediatrique)|\bcpp\b|technique de hall/],
    ['couronne_pose', /(pose|scellement|collage|assemblage) (de la |d une |de |des |du )?(couronne|bridge)/],
    ['couronne_prep', /(preparation|taille|empreinte)s? (de la |d une |pour (une |la )?|de |du )?(couronne|bridge)|couronne[^.;]{0,30}(preparee|empreinte)/],
    ['composite', /composite|\bcvi\b|amalgame|soins? de caries?|\bcaries?\b|obturation coronaire|restauration coronaire|restauration (mo|od|mod|o|v)\b/],
    ['cellulite', /cellulite/],
    ['incision', /incision|drainage|\babces\b/],
    ['pericoronarite', /pericoronarite|capuchon|operculite/],
    ['alveolite', /alveolite/],
    ['biopsie', /biopsie|exerese (d une |de la )?lesion/],
    ['frenectomie', /frenectomie|frenotomie|\bfrein\b/],
    ['controle_postop', /controle post ?op|depose (des |de )?(fils|sutures|points)|ablation des (fils|points)|retrait des (fils|points)/],
    ['trauma', /traumatisme|\btrauma\b|luxation|expulsion|expulsee|reimplant/],
    ['chir_paro', /chirurgie parodontale|greffe (gingivale|conjonctive|epitheliale)|elongation coronaire|lambeau d assainissement|regeneration parodontale/],
    ['degagement', /degagement|vis de cicatrisation|deuxieme temps implantaire/],
    ['implant', /pose (d un |d |de l |des )?implants?|\bimplants?\b(?! ?ai)/],
    ['amovible', /prothese (amovible|complete|partielle)|dentier|stellite|\bchassis|\bpap\b|\bpac\b/],
    ['bilan', /\bbilan|premiere consultation|consultation de controle|examen (clinique|bucco)/],
    ['urgence', /consultation d urgence|\burgence\b/],
    ['radio', /panoramique|\bcbct|cone beam|bitewing|radiographies? (seule|retro)|\bradios?\b/],
  ];

  /* ---------- Gestes : synonymes ---------- */
  const GESTES = {
    sutures: /sutur|\bpoints?\b|\bfils?\b(?! ?dentaire)|surjet/, lambeau: /lambeau/, alveolectomie: /alveolectomie|fraisage (de l )?os/, osteotomie: /osteotomie|alveolectomie|fraisage osseux/,
    separation: /separation|\bsepare|odontosection|section (des |de la )?racine|sectionn/, curetage: /curet/, regularisation: /regularis/,
    rincage: /chlorhexidine|rincage|eludril|paroex/, betadine: /betadine|povidone/, hemostatique: /hemostatique|surgicel|pangen|eponge|collagene|cellulose oxydee/,
    compression: /compression|compresse/, radio_post: /radio(graphie)?s? (post|de controle|finale|apres)|cliche (post|de controle)|radio de fin/,
    radio_pre: /radio(graphie)?s? (pre|initiale|de diagnostic|avant)/, radio_lt: /longueur de travail/, radio_cone: /maitre ?cone/,
    digue: /\bdigue/, matrice: /matrice|\bcoins?\b/, depose: /\bdepose|ancien(ne)? (restauration|amalgame|composite|couronne|obturation)/,
    coiffage_ind: /coiffage (pulpaire )?indirect|fond de cavite|biodentine|dycal|hydroxyde de calcium/, coiffage_dir: /coiffage (pulpaire )?direct|effraction pulpaire|exposition pulpaire/,
    coiffage: /coiffage/, hydroxyde: /hydroxyde|dycal/, rcpe: /\brcpe\b|reconstitution (coronaire )?pre ?endo/, microscope: /microscope|loupes?|aides? optiques?/,
    localisateur: /localisateur|apex ?locator|root ?zx/, activation: /activation|endoactivator|irrigation (activee|ultrasonore)/, edta: /\bedta/,
    occlusion: /occlusion/, imagerie: /panoramique|\bcbct|cone beam|imagerie|\bpano\b/, decharge: /decharge/, sac: /\bsac\b|enucleation/,
    anapath: /anapath|anatomo ?patho/, photo: /photo/, photos: /photo/, pano: /panoramique|\bpano\b/, retro: /retro ?alveolaire|\bretro\b/,
    bitewings: /bitewing|retro ?coronaire/, charting: /charting|sondage/, plan: /plan de traitement/, devis: /\bdevis/, hygiene: /hygiene|brossage/,
    ehb: /hygiene|brossage|\behb\b/, froid: /\bfroid|endo ?ice/, percussion: /percussion/, palpation: /palpation/, sondage: /sondage/, mobilite: /mobilite/,
    revelateur: /revelateur/, aero: /aeropolissage|air ?flow/, polissage: /polissage|\bpoli\b/, fluor: /fluor/, chx: /chlorhexidine/,
    prelevement: /prelevement/, drain: /\bdrain|lame/, trepanation: /trepanation|voie endodontique|ouverture (de la )?chambre/, incision: /incision/,
    avulsion: /avulsion|extraction/, nettoyage: /nettoyage/, irrigation: /irrigation|irrigue/, operculectomie: /operculectomie|decapuchonn/,
    antagoniste: /antagoniste|coronoplastie/, pansement: /pansement|alveogyl|meche/, contention: /contention|attelle/, protection: /protection dentinaire/,
    ultrasons: /ultrason|\binserts?\b/, curettes: /curettes?|gracey/, biomateriau: /biomateriau|membrane|bio ?oss/, guide: /guide chirurgical/,
    rog: /regeneration osseuse|\brog\b|biomateriau|bio ?oss|membrane/, isq: /\bisq\b|stabilite/, teinte: /teinte/, cordonnet: /cordonnet|fil de retraction|deflexion/,
    provisoire: /provisoire/, hall: /\bhall\b/, separateurs: /separateur/, taquets: /taquet/, solvant: /solvant|chloroforme|eucalyptol/,
    depose_tenon: /tenon|inlay ?core|faux moignon/, instrument: /instrument fractur|lime fractur|fracture d (un )?instrument/, consignes: /consignes?|conseils/,
    localisation: /localisation/, radio: /radio/,
  };
  const NEG = /(pas d[e ]?|pas de la |sans |aucun(e)? |ni |non )\s*([a-z]+ ){0,2}$/;
  // un geste dit, ou dit « pas de … »
  function geste(t, id, label) {
    let rx = GESTES[id];
    if (!rx) {   // repli : les mots importants de l'intitulé
      const mots = nD(label).split(' ').filter(w => w.length >= 6 && !/^(dentaire|dents?|pulpaire|apres|avant|chaque|surfaces?)$/.test(w)).slice(0, 2);
      if (!mots.length) return null;
      rx = new RegExp(mots.map(w => '(?=.*' + w.slice(0, 6) + ')').join(''));
      return rx.test(t) ? true : null;
    }
    const g = new RegExp(rx.source, 'g'); let m, vu = null;
    while ((m = g.exec(t))) { vu = !NEG.test(t.slice(Math.max(0, m.index - 22), m.index)); if (vu) return true; }
    return vu;
  }

  /* ---------- Champs : synonymes des réponses ---------- */
  const CHAMPS = {
    fil: [['non', /non resorbable|\bsoie\b|prolene|nylon|ethilon|polyamide|monofilament non/], ['resorbable', /resorbable|vicryl|monocryl/]],
    materiau: [['cvimar', /cvi ?mar|modifie par adjonction de resine/], ['cvi', /\bcvi\b|verre ionomere|ionomere|fuji|equia/], ['amalgame', /amalgame/], ['composite', /composite/],
      ['biodentine', /biodentine|silicate tricalcique/], ['mta', /\bmta\b/], ['zoe', /eugenol|\bzoe\b/], ['irm', /\birm\b/],
      ['ccm', /\bccm\b|ceramo ?metal/], ['zircone', /zircon/], ['disilicate', /disilicate|e ?max/], ['metal', /tout metal|metallique/], ['ceramique', /ceramique/]],
    adhesif: [['mr3', /(3|trois) temps|m r 3/], ['mr2', /(2|deux) temps|m r 2/], ['sam', /auto ?mordan|sam\b/], ['universel', /universel/]],
    seance: [['debut', /(premiere|1re|1ere) seance|hydroxyde de calcium|medication intra ?canalaire/], ['fin', /seance d obturation|fin de traitement|obturation (canalaire )?seule/], ['complete', /traitement complet|en une (seule )?seance|en 1 seance/],
      ['prep', /preparation|empreinte/], ['collage', /collage|assemblage/]],
    instrumentation: [['reciprocite', /reciproc|wave ?one/], ['manuelle', /manuel|limes? k/], ['rotation', /rotation|rotatif|protaper|niti/]],
    irrigation: [['naocl25', /2 ?[,.]? ?5 ?(%|pour ?cent)|2 virgule 5/], ['naocl5', /5 ?(%|pour ?cent)|5 ?[,.] ?25/], ['naocl3', /3 ?(%|pour ?cent)/]],
    obturation: [['vert', /compactage vertical|vertical a chaud|schilder|onde continue/], ['mono', /monocone|bioceramique/], ['thermo', /thermafil|tuteur|guttacore/], ['lat', /condensation laterale|laterale/]],
    restauration: [['rcr', /\brcr\b|inlay ?core|reconstitution corono/], ['provisoire', /provisoire|cavit\b|\birm\b/], ['cpp', /couronne preformee|\bcpp\b/], ['cvi', /\bcvi\b/], ['composite', /composite/], ['aucune', /pas de restauration/]],
    diag: [['pa', /parodontite apicale|lesion (peri ?)?apicale|granulome|kyste/], ['necrose', /necros|mortifi|necropulp/], ['pulpite', /pulpite|vivante|biopulpectomie/]],
    geste: [['partielle', /pulpotomie partielle/], ['pulpotomie', /pulpotomie/], ['pulpectomie', /pulpectomie/]],
    situation: [['semi', /semi ?inclus/], ['germe', /germe|germectomie/], ['arcade', /sur arcade|en bouche|erupt/], ['incluse', /inclus/]],
    stade: [['collectee', /collect|suppur|\bpus\b/], ['sereuse', /sereuse/]],
    gravite: [['oui', /signes? de gravite|trismus|dysphagie|fievre/]],
    type: [['seche', /seche/], ['suppuree', /suppur/], ['excisionnelle', /excision|exerese/], ['incisionnelle', /incisionnelle/],
      ['luxation', /luxation/], ['expulsion', /expuls/], ['fracture', /fracture/], ['assainissement', /assainissement/], ['elongation', /elongation/],
      ['greffe', /greffe/], ['regeneration', /regeneration/], ['inlay', /\binlay\b/], ['onlay', /\bonlay\b/], ['overlay', /overlay/],
      ['complete', /complete|dentier/], ['partielle', /partielle|stellite|chassis/]],
    voie: [['endo', /voie endo|trepanation/], ['muqueuse', /muqueuse|vestibulaire|intra ?buccale/]],
    frein: [['labial', /labial|levre/], ['lingual', /lingual|langue/]],
    cicatrisation: [['retard', /retard|mauvaise|alveolite/], ['bonne', /bonne cicatrisation|cicatrisation (normale|satisfaisante|bonne|correcte)|cicatrise bien/]],
    duree: [['4s', /(4|quatre) semaines|1 mois/], ['2s', /(2|deux) semaines|15 jours|14 jours/]],
    protocole: [['enfoui', /enfoui|vis de couverture|deux temps|2 temps/], ['transgingival', /trans ?gingival|vis de cicatrisation|un temps|1 temps/]],
    empreinte: [['optique', /optique|camera|numerique|intra ?orale/], ['silicone', /silicone|alginate|polyether|wash/]],
    assemblage: [['collage', /\bcoll/], ['scellement', /scell/]],
    arcade: [['bimax', /bimax|haut et (en )?bas|deux arcades|2 arcades/], ['max', /maxillaire|du haut/], ['mand', /mandibul|du bas/]],
    produit: [['gel', /\bgel\b|gouttiere/], ['vernis', /vernis/]],
    protection: [['cacao', /cacao/], ['vaseline', /vaseline/]],
    extension: [['oui', /extension|tumefaction|trismus/]],
    zone: [['Maxillaire', /maxillaire|\bhaut\b/], ['Mandibule', /mandibul|\bbas\b/], ['Secteur 1', /secteur 1/], ['Secteur 2', /secteur 2/], ['Secteur 3', /secteur 3/], ['Secteur 4', /secteur 4/]],
    types: [['retro', /retro ?alveolaire|\bretro\b/], ['bitewing', /bitewing|retro ?coronaire/], ['pano', /panoramique|\bpano\b/], ['cbct', /\bcbct|cone beam/], ['occlusal', /occlusal/]],
  };
  // une réponse d'un champ « un » / « multi » : synonymes, sinon son intitulé
  function valeurChamp(t, ch) {
    const opts = Array.isArray(ch.options) ? ch.options : null; if (!opts) return null;
    const valides = new Set(opts.map(o => o[0]));
    const syn = (CHAMPS[ch.id] || []).filter(([v]) => valides.has(v));
    if (ch.type === 'multi') {
      const r = syn.filter(([, rx]) => rx.test(t)).map(([v]) => v);
      return r.length ? r : null;
    }
    for (const [v, rx] of syn) if (rx.test(t)) return v;
    for (const [v, lab] of opts) { const l = nD(lab).trim(); if (l.length >= 5 && t.includes(' ' + l)) return v; }
    return null;
  }

  /* ---------- Faces d'une restauration ---------- */
  const FACES_MOTS = [['M', /\bmesi(al|ale|o)\b/g], ['O', /\bocclus(al|ale|o)\b/g], ['D', /\bdist(al|ale|o)\b/g], ['V', /\bvestibulaire\b/g], ['L', /\b(linguale?|palatine?)\b/g]];
  function faces(t) {
    const f = new Set();
    // lettres dictées une à une : « M O D » → « mod »
    for (let k = 0; k < 4; k++) t = t.replace(/\b([modvlp]) (?=[modvlp]\b)/g, '$1');
    // codes : « MOD », « MO », « OD », « V », « OP »
    const rx = /\b([modvlp]{1,5})\b/g; let m;
    while ((m = rx.exec(t))) {
      const c = m[1];
      if (c.length === 1 && !/(face|classe|en|faces|cavite)\s+$/.test(t.slice(Math.max(0, m.index - 8), m.index)) && !/^(o|v)$/.test(c)) continue;
      if (!/^(m?o?d?|v|l|p|o?p|m?o?d?v?l?p?)$/.test(c) || /^(de|le|la|mm|me|ml|lp|dl)$/.test(c)) continue;
      [...c].forEach(x => f.add(x === 'p' ? 'L' : x.toUpperCase()));
    }
    // les mots (« mésio-occlusale »), sauf ceux de l'anesthésie (« vestibulaire », « palatine »)
    FACES_MOTS.forEach(([k, r]) => { r.lastIndex = 0; let x; while ((x = r.exec(t))) if (!/(anesth\w*|infiltration|para apicale|complement|technique)\s+$/.test(t.slice(Math.max(0, x.index - 24), x.index))) { f.add(k); break; } });
    const ordre = ['M', 'O', 'D', 'V', 'L'];
    return ordre.filter(k => f.has(k));
  }

  /* ---------- Anesthésie ---------- */
  const TECH = [['spix', /tronculaire|spix|alveolaire inferieur|\bnai\b/], ['para', /para ?apical|infiltration|anesthesie vestibulaire|locale vestibulaire/],
    ['palatine', /palatin|anesthesie linguale|complement lingual/], ['mentonniere', /mentonni/], ['tuberositaire', /tuberositaire/],
    ['intraseptale', /intra ?septale/], ['il', /intra ?ligamentaire/], ['osteo', /intra ?osseuse|osteocentrale|quick ?sleeper|sleeper one/],
    ['pulpaire', /intra ?pulpaire/], ['topique', /topique|anesthesie de contact|anesthesie de surface|xylocaine (gel|spray)/]];
  function anesthesie(t) {
    const A = {};
    if (/sans anesthesie|pas d anesthesie|aucune anesthesie|pas eu besoin d anesthesie|sans anesthesier/.test(t)) return { aucune: true };
    const tech = TECH.filter(([, r]) => r.test(t)).map(([v]) => v);
    if (tech.length) A.tech = tech;
    if (/articaine|septanest|alphacaine|ubistesin|orabloc|primacaine|deltazine/.test(t)) A.produit = /(200|deux cent) ?000|1 ?\/ ?200|200 mille|\bsp\b/.test(t) ? 'arti200' : 'arti100';
    else if (/lidocaine|xylocaine|xylonor/.test(t) && !/gel|spray/.test(t)) A.produit = 'lido80';
    else if (/mepivacaine|scandonest|scandicaine/.test(t)) A.produit = 'mepi';
    const c = t.match(/(\d+)( et demi(e)?)? (carpules?|cartouches?|tubes?)/) || t.match(/(carpules?|cartouches?)\s*:?\s*(\d+)/);
    if (c) { const n = /^\d/.test(c[1]) ? +c[1] + (c[2] ? 1 : 0) : +c[2]; if (n >= 1 && n <= 12) A.carpules = n; }
    else if (/demi ?carpule|1 carpule|une carpule/.test(t)) A.carpules = 1;
    return A;
  }

  /* ---------- Patient, prescription, suites, contexte ---------- */
  function patient(t) {
    const p = {};
    const age = t.match(/(\d{1,2}) ans\b/), kg = t.match(/(\d{1,3}(?:[.,]\d)?) ?(kg|kilos?)\b/);
    if (age) p.age = age[1];
    if (kg) p.poids = kg[1].replace('.', ',');
    if (/\benfant|fillette|petit garcon|petite fille/.test(t) || (age && +age[1] < 15)) p.profil = 'enfant';
    else if (age && +age[1] >= 15) p.profil = 'adulte';
    return p;
  }
  const MEDS_DICTES = ['amoxicilline', 'augmentin', 'clavulan', 'clindamycine', 'metronidazole', 'flagyl', 'clarithromycine', 'azithromycine', 'spiramycine', 'pristinamycine',
    'paracetamol', 'doliprane', 'dafalgan', 'ibuprofene', 'advil', 'antarene', 'tramadol', 'codeine', 'chlorhexidine', 'bain de bouche', 'eludril', 'paroex', 'prednisolone', 'solupred', 'acide tranexamique', 'exacyl', 'brosse'];
  function prescription(t) {
    if (/pas de prescription|aucune prescription|sans prescription|rien (n a ete |de )?prescrit|pas d ordonnance|aucune ordonnance|pas prescrit/.test(t)) return { fait: false };
    const meds = MEDS_DICTES.filter(m => t.includes(m));
    if (meds.length || /prescri|ordonnance|antibiotique|antalgique/.test(t)) return { fait: true, meds };
    return null;
  }
  function suites(t, morceaux) {
    const S = {};
    if (/sans incident|aucun incident|pas d incident|sans complication|aucune complication|s est bien passe|deroule sans/.test(t)) S.incident = false;
    else {
      const m = morceaux.flatMap(x => x.split(',')).find(x => /incident|complication|communication bucco ?sinusienne|fracture (de la |d une )?(racine|apex|table)|effraction|perforation/.test(nD(x)));
      if (m) { S.incident = true; S.incidentTxt = m.trim().replace(/^(et |puis )/i, ''); }
    }
    const r = morceaux.flatMap(x => x.split(',')).find(x => /(revoir|rendez ?vous|\brdv\b|revient|revenir|a revoir|reconvoque|prochaine seance|reevaluation|controle (a|dans|en|le))/.test(nD(x)));
    if (r) S.rdvLibre = r.trim().replace(/^(et |puis )/i, '').replace(/^./, c => c.toUpperCase());
    return S;
  }
  function contexte(morceaux) {
    const c = morceaux.flatMap(x => x.split(',')).filter(x => /\bsous (anticoag|aod|avk|kardegic|aspirine|eliquis|xarelto|pradaxa|previscan|coumadine|plavix|clopidogrel|bisphosph|biphosph|chimio|radiotherapie)|diabet|allergi|enceinte|hypertend|cardiopath|endocardite|immunodeprim|greffe|insuffisan/.test(nD(x)));
    return c.map(x => x.trim()).join(' ; ');
  }

  /* ---------- Analyse complète ---------- */
  function decouper(texte) {
    return String(texte || '').split(/[.;!?\n]+|\s(?:puis|ensuite|apres ca|après ça|après cela|et aussi|également)\s/i).map(x => x.trim()).filter(Boolean);
  }
  function analyser(texte) {
    // les mots du métier mal entendus sont d'abord rendus (« huit Car pull » → « huit carpules »)
    const brut = window.LEXIQUE ? LEXIQUE.corriger(String(texte || '')).texte : String(texte || '');
    const morceaux = decouper(brut);
    const blocs = morceaux.map(m => ({ txt: m, t: chiffres(nD(m)) }));
    const tout = chiffres(nD(brut));
    // 1. actes trouvés, bloc par bloc (un bloc sans acte complète le précédent)
    const actes = [];
    let courant = null;
    const devant = [];
    blocs.forEach(b => {
      if (/\b(revoir|rendez ?vous|rdv|prochaine seance|a prevoir|a programmer|reconvoque|revient|revenir|reevaluation)\b/.test(b.t)) { if (courant) courant.blocs.push(b); else devant.push(b); return; }
      const trouves = [];
      ACTES.forEach(([id, rx]) => { const m = b.t.match(rx); if (m) trouves.push({ id, i: m.index }); });
      // un seul acte par famille et par bloc : l'endo englobe « obturation », la cellulite englobe « incision », etc.
      let ids = trouves.sort((x, y) => x.i - y.i).map(x => x.id);
      const avec = id => ids.includes(id);
      if (avec('retraitement')) ids = ids.filter(x => x !== 'endo');
      if (avec('endo') || avec('retraitement') || avec('pulpo_urg')) ids = ids.filter(x => !['composite', 'radio', 'urgence'].includes(x));
      if (avec('pulpo_urg') && avec('endo')) ids = ids.filter(x => x !== 'endo');
      if (avec('cellulite')) ids = ids.filter(x => !['incision', 'urgence'].includes(x));
      if (avec('pericoronarite')) ids = ids.filter(x => !['incision', 'urgence'].includes(x));
      if (avec('controle_postop')) ids = ids.filter(x => x !== 'avulsion');
      if (avec('avulsion') && /dents? de sagesse|\bddc\b|inclus|germe|semi ?inclus/.test(b.t)) ids = ids.map(x => x === 'avulsion' ? 'avulsion_incluse' : x);
      if (avec('trauma')) ids = ids.filter(x => x !== 'urgence');
      if (avec('degagement')) ids = ids.filter(x => x !== 'implant');
      if (avec('couronne_pose') || avec('couronne_prep') || avec('cpp')) ids = ids.filter(x => x !== 'composite');
      if (avec('scellement') && ids.length > 1) ids = ids.filter(x => x !== 'composite');
      if ((avec('pulpo_urg') || avec('endo')) && avec('cpp')) ids = ids.filter(x => x !== 'cpp');   // « pulpotomie, couronne préformée » : la restauration de la pulpotomie
      const generiques = ['radio', 'bilan', 'urgence'];
      if (ids.some(x => !generiques.includes(x))) ids = ids.filter(x => !generiques.includes(x));
      else if (ids.length > 1) ids = ids.filter(x => x !== 'radio');
      ids = [...new Set(ids)];
      if (!ids.length) { if (courant) courant.blocs.push(b); else devant.push(b); return; }
      ids.forEach(id => {
        const deja = actes.find(a => a.id === id && !dents(b.t).length);
        if (deja) { deja.blocs.push(b); courant = deja; return; }
        courant = { id, blocs: [b] }; actes.push(courant);
      });
    });
    if (actes.length && devant.length) actes[0].blocs.unshift(...devant);
    // Fluoration dite pendant un détartrage : c'est un geste du détartrage
    const det = actes.find(a => a.id === 'detartrage');
    if (det) actes.splice(0, actes.length, ...actes.filter(a => { if (a.id === 'fluoration') { det.blocs.push(...a.blocs); return false; } return true; }));
    // Radiographie seule : seulement si rien d'autre
    if (actes.length > 1) for (let k = actes.length - 1; k >= 0; k--) if (actes[k].id === 'radio') { const r = actes.splice(k, 1)[0]; (actes[k - 1] || actes[0]).blocs.push(...r.blocs); }

    // 2. chaque acte : dents, détails, gestes
    const res = { actes: [], vus: [] };
    actes.forEach((x, k) => {
      const def = CRD.acte(x.id); if (!def) return;
      const t = x.blocs.map(b => b.t).join(' . ');
      const a = crActeNouveau(x.id);
      // dents : celles de l'acte (dents de lait → actes de pédodontie)
      if (def.dents === 'une' || def.dents === 'plusieurs') {
        let D = dents(t);
        if (def.temp) D = D.filter(d => d >= 50).length ? D.filter(d => d >= 50) : D;
        if (def.dents === 'une') D = D.slice(0, 1);
        a.dents = D;
      }
      if (x.id === 'endo' && a.dents.length && a.dents.every(d => d >= 50)) { a.id = /pulpotomie/.test(t) ? 'pulpo_temp' : 'pulpectomie_temp'; }
      if (x.id === 'pulpo_urg' && a.dents.length && a.dents.every(d => d >= 50)) a.id = 'pulpo_temp';
      const D2 = CRD.acte(a.id) || def;
      a.temp = !!D2.temp;
      // champs de l'acte
      (D2.champs || []).forEach(ch => {
        if (ch.type === 'nombre') {
          if (ch.id === 'points') { const m = t.match(/(\d+) (points?|fils?)\b/); if (m) a.champs.points = Math.min(ch.max || 20, Math.max(ch.min || 1, +m[1])); }
          return;
        }
        if (ch.type === 'texte') return;
        if (ch.id === 'fil' && !/sutur|\bpoints?\b|\bfils?\b|vicryl|monocryl|surjet/.test(t)) return;
        const v = valeurChamp(t, ch); if (v != null) a.champs[ch.id] = v;
      });
      // réponses propres à chaque dent : la phrase de la dent, sinon tout l'acte
      (D2.parDent || []).forEach(ch => {
        if (ch.type === 'texte') return;
        const fins = t.split(/ , | et /).filter(Boolean), larges = t.split(/ , /).filter(Boolean);
        const lire = x => ch.id === 'faces' ? faces(x) : ch.id === 'canaux' ? ((x.match(/(\d) canaux?/) || [])[1] || null) : valeurChamp(x, ch);
        const pourTous = lire(t);
        a.dents.forEach(d => {
          let v = null;
          const ici = new RegExp('\\b' + d + '\\b');
          for (const L of [fins, larges]) {
            const m = L.find(x => ici.test(x)); if (!m) continue;
            v = lire(m); if (Array.isArray(v) && !v.length) v = null;
            if (v != null) break;
          }
          if (v == null) v = Array.isArray(pourTous) ? (pourTous.length ? pourTous : null) : pourTous;
          if (v != null) { a.parDent[d] = a.parDent[d] || {}; a.parDent[d][ch.id] = v; }
        });
      });
      // gestes : cochés ou décochés quand ils sont dits
      (D2.options || []).forEach(op => {
        const v = geste(t, op.id, op.t);
        if (v === true) a.opts[op.id] = true;
        else if (v === false) a.opts[op.id] = false;
      });
      if (a.champs.points && D2.options.some(o => o.id === 'sutures') && a.opts.sutures !== false) a.opts.sutures = true;
      if (a.champs.fil && D2.options.some(o => o.id === 'sutures') && a.opts.sutures !== false) a.opts.sutures = true;
      res.actes.push(a);
    });
    // 3. ce qui vaut pour toute la séance
    res.anesth = anesthesie(tout);
    res.patient = patient(tout);
    res.presc = prescription(tout);
    res.suites = suites(tout, morceaux);
    res.contexte = contexte(morceaux);
    return res;
  }

  /* ---------- Ce qui a été compris, en pastilles ---------- */
  function resume(R) {
    const p = [];
    R.actes.forEach(a => {
      const d = CRD.acte(a.id); if (!d) return;
      const coches = Object.entries(a.opts).filter(([, v]) => v).map(([k]) => (d.options.find(o => o.id === k) || {}).t).filter(Boolean);
      p.push({ k: 'acte', t: d.t + (a.dents.length ? ' · ' + a.dents.join(', ') : '') });
      coches.forEach(c => p.push({ k: 'geste', t: c.replace(/\s*\(.*\)$/, '') }));
    });
    const A = R.anesth || {};
    if (A.aucune) p.push({ k: 'anesth', t: 'Sans anesthésie' });
    (A.tech || []).forEach(v => p.push({ k: 'anesth', t: (CRD.TECHNIQUES.find(x => x.v === v) || {}).t }));
    if (A.produit) p.push({ k: 'anesth', t: (CRD.PRODUITS.find(x => x.v === A.produit) || {}).t });
    if (A.carpules) p.push({ k: 'anesth', t: A.carpules + ' carpule' + (A.carpules > 1 ? 's' : '') });
    if (R.presc) p.push({ k: 'presc', t: R.presc.fait ? 'Prescription' + (R.presc.meds && R.presc.meds.length ? ' : ' + R.presc.meds.join(', ') : '') : 'Pas de prescription' });
    if (R.patient && R.patient.profil === 'enfant') p.push({ k: 'patient', t: 'Enfant' + (R.patient.age ? ' · ' + R.patient.age + ' ans' : '') + (R.patient.poids ? ' · ' + R.patient.poids + ' kg' : '') });
    if (R.suites && R.suites.incident === false) p.push({ k: 'suites', t: 'Sans incident' });
    if (R.suites && R.suites.incident) p.push({ k: 'suites', t: 'Incident noté' });
    if (R.suites && R.suites.rdvLibre) p.push({ k: 'suites', t: R.suites.rdvLibre });
    if (R.contexte) p.push({ k: 'suites', t: 'Contexte : ' + R.contexte });
    return p.filter(x => x.t);
  }

  /* ---------- Résultat de l'IA : vérifié contre le catalogue ---------- */
  function depuisIA(j) {
    if (!j || !Array.isArray(j.actes)) return null;
    const R = { actes: [], anesth: {}, patient: {}, presc: null, suites: {}, contexte: '' };
    // l'IA découpe parfois un acte en deux (ou fait d'un geste un acte) : on regroupe
    const brut = [];
    j.actes.slice(0, 8).forEach(x => {
      if (!x) return;
      const def = CRD.acte(x.id), prec = brut[brut.length - 1];
      if (!def) { if (prec && (x.gestes || []).length) prec.gestes = [...(prec.gestes || []), ...x.gestes]; else if (prec && prec.def.options.some(o => o.id === x.id)) prec.gestes = [...(prec.gestes || []), { id: x.id, coche: true }]; return; }
      const meme = brut.find(y => y.id === x.id && (!(x.dents || []).length || !(y.dents || []).length));
      if (meme) { meme.dents = [...new Set([...(meme.dents || []), ...(x.dents || [])])]; ['champs', 'parDent', 'gestes'].forEach(k => { meme[k] = [...(meme[k] || []), ...(x[k] || [])]; }); return; }
      brut.push({ ...x, def });
    });
    brut.forEach(x => {
      const def = x.def;
      // un champ de l'acte rangé « par dent » (fil, points…) : remis à sa place
      x.champs = [...(x.champs || []), ...(x.parDent || []).filter(c => !(def.parDent || []).some(y => y.id === c.id) && (def.champs || []).some(y => y.id === c.id))];
      const a = crActeNouveau(def.id);
      if (def.dents === 'une' || def.dents === 'plusieurs') a.dents = [...new Set((x.dents || []).map(Number).filter(d => FDI.has(d)))].slice(0, def.dents === 'une' ? 1 : 32);
      (x.champs || []).forEach(c => {
        const ch = (def.champs || []).find(y => y.id === c.id); if (!ch) return;
        if (ch.type === 'nombre') { const n = parseInt(c.valeur, 10); if (n >= (ch.min || 0) && n <= (ch.max || 99)) a.champs[ch.id] = n; return; }
        if (ch.type === 'texte') { const v = String(c.valeur || '').slice(0, 200).trim(); if (v) a.champs[ch.id] = v; return; }
        if (!Array.isArray(ch.options)) return;
        const ok = new Set(ch.options.map(o => o[0]));
        if (ch.type === 'multi') { const v = String(c.valeur || '').split(/[,;\s]+/).filter(y => ok.has(y)); if (v.length) a.champs[ch.id] = v; }
        else if (ok.has(String(c.valeur))) a.champs[ch.id] = String(c.valeur);
      });
      (x.parDent || []).forEach(c => {
        const d = Number(c.dent), ch = (def.parDent || []).find(y => y.id === c.id);
        if (!ch || !a.dents.includes(d)) return;
        let v = null;
        if (ch.type === 'texte') v = String(c.valeur || '').slice(0, 120).trim() || null;
        else if (Array.isArray(ch.options)) {
          const ok = new Set(ch.options.map(o => o[0]));
          if (ch.type === 'multi') { v = String(c.valeur || '').toUpperCase().split(/[,;\s]*/).filter(y => ok.has(y)); if (!v.length) v = null; }
          else v = ok.has(String(c.valeur)) ? String(c.valeur) : null;
        }
        if (v != null) { a.parDent[d] = a.parDent[d] || {}; a.parDent[d][ch.id] = v; }
      });
      (x.gestes || []).forEach(g => { if (def.options.some(o => o.id === g.id)) a.opts[g.id] = !!g.coche; });
      R.actes.push(a);
    });
    if (!R.actes.length) return null;
    const A = j.anesthesie || {};
    if (A.aucune === true) R.anesth = { aucune: true };
    else {
      const t = (A.techniques || []).filter(v => CRD.TECHNIQUES.some(x => x.v === v)); if (t.length) R.anesth.tech = t;
      if (CRD.PRODUITS.some(x => x.v === A.produit && x.v !== 'autre')) R.anesth.produit = A.produit;
      const c = parseInt(A.carpules, 10); if (c >= 1 && c <= 12) R.anesth.carpules = c;
    }
    const P = j.prescription || {};
    if (P.faite === 'oui') R.presc = { fait: true, meds: (P.medicaments || []).map(m => nD(m).trim()).filter(Boolean).slice(0, 8) };
    else if (P.faite === 'non') R.presc = { fait: false };
    const pa = j.patient || {};
    if (pa.profil === 'enfant' || pa.profil === 'adulte') R.patient.profil = pa.profil;
    if (/^\d{1,2}$/.test(String(pa.age || ''))) R.patient.age = String(pa.age);
    if (/^\d{1,3}([.,]\d)?$/.test(String(pa.poids || ''))) R.patient.poids = String(pa.poids).replace('.', ',');
    const s = j.suites || {};
    if (s.incident === 'oui') { R.suites.incident = true; R.suites.incidentTxt = String(s.incidentTxt || '').slice(0, 200); }
    else if (s.incident === 'non') R.suites.incident = false;
    if (s.rdv) R.suites.rdvLibre = String(s.rdv).slice(0, 120);
    if (s.remarques) R.suites.remarques = String(s.remarques).slice(0, 400);
    if (j.contexte) R.contexte = String(j.contexte).slice(0, 200);
    return R;
  }
  // l'IA d'abord ; ce qu'elle a laissé vide est repris de l'analyse locale
  function fusion(ia, loc) {
    if (!ia) return loc;
    const R = { ...ia };
    // pour un même acte, ce que l'analyse locale a entendu et que l'IA n'a pas repris
    R.actes.forEach(a => {
      const l = loc.actes.find(x => x.id === a.id); if (!l) return;
      Object.entries(l.opts).forEach(([k, v]) => { if (!(k in a.opts)) a.opts[k] = v; });
      Object.entries(l.champs).forEach(([k, v]) => { if (!(k in a.champs)) a.champs[k] = v; });
      a.dents.forEach(d => { const pl = l.parDent[d]; if (!pl) return; a.parDent[d] = { ...pl, ...(a.parDent[d] || {}) }; });
    });
    if (!Object.keys(R.anesth || {}).length) R.anesth = loc.anesth;
    if (!R.presc) R.presc = loc.presc;
    if (!Object.keys(R.patient || {}).length) R.patient = loc.patient;
    R.suites = { ...loc.suites, ...R.suites };
    if (!R.contexte) R.contexte = loc.contexte;
    // dents oubliées par l'IA mais entendues localement, pour le même acte
    R.actes.forEach(a => { if (!a.dents.length) { const l = loc.actes.find(x => x.id === a.id); if (l && l.dents.length) a.dents = l.dents; } });
    return R;
  }
  // Catalogue envoyé à l'IA : identifiants et intitulés seulement
  function catalogue() {
    return CRD.ACTES.map(d => {
      const champ = c => `${c.id}${Array.isArray(c.options) ? '=' + c.options.map(o => o[0]).join('|') : c.type === 'nombre' ? '=nombre' : c.type === 'texte' ? '=texte' : ''}`;
      return `${d.id} (${d.t}) dents:${d.dents}${(d.champs || []).length ? ' champs[' + d.champs.map(champ).join('; ') + ']' : ''}${(d.parDent || []).length ? ' parDent[' + d.parDent.map(champ).join('; ') + ']' : ''} gestes[${d.options.map(o => o.id + ':' + o.t).join('; ')}]`;
    }).join('\n') + '\nTECHNIQUES ' + CRD.TECHNIQUES.map(x => x.v + ':' + x.t).join('; ') + '\nPRODUITS ' + CRD.PRODUITS.filter(x => x.v !== 'autre').map(x => x.v + ':' + x.t).join('; ');
  }

  /* ---------- Le compte rendu prérempli ---------- */
  function appliquer(R) {
    CRS = nouveauCR();
    CRS.actes = R.actes.map(a => ({ ...a, temp: !!(CRD.acte(a.id) || {}).temp }));
    const A = R.anesth || {};
    if (A.aucune) CRS.anesth.aucune = true;
    if (A.tech) CRS.anesth.tech = A.tech;
    if (A.produit) CRS.anesth.produit = A.produit;
    if (A.carpules) CRS.anesth.carpules = A.carpules;
    if (R.patient && Object.keys(R.patient).length) CRS.patient = { profil: R.patient.profil || null, age: R.patient.age || '', poids: R.patient.poids || '' };
    if (R.suites) {
      if (R.suites.incident != null) CRS.suites.incident = R.suites.incident;
      if (R.suites.incidentTxt) CRS.suites.incidentTxt = R.suites.incidentTxt;
      if (R.suites.rdvLibre) CRS.suites.rdvLibre = R.suites.rdvLibre;
      if (R.suites.remarques) CRS.suites.remarques = R.suites.remarques;
    }
    if (R.contexte) CRS.contexte = R.contexte;
    if (R.presc) {
      CRS.presc.fait = R.presc.fait;
      if (R.presc.fait) {
        crMajPropositions();
        const M = (R.presc.meds || []).map(m => m.replace('doliprane', 'paracetamol').replace('dafalgan', 'paracetamol').replace('advil', 'ibuprofene').replace('antarene', 'ibuprofene').replace('augmentin', 'clavulan').replace('flagyl', 'metronidazole').replace('eludril', 'chlorhexidine').replace('paroex', 'chlorhexidine').replace('bain de bouche', 'chlorhexidine'));
        if (M.length) {
          CRS.presc.lignes.forEach(l => { l.on = M.some(m => nD(l.med).includes(m)); });
          // ce qui a été dit mais n'est pas proposé : en ligne libre
          M.filter(m => !CRS.presc.lignes.some(l => nD(l.med).includes(m))).forEach(m => CRS.presc.libres.push(m.charAt(0).toUpperCase() + m.slice(1)));
        }
      }
    }
    // l'acte à compléter passe en premier : le questionnaire s'ouvre dessus
    const manque = a => { const k = CRS.actes.indexOf(a); const c0 = CRS.courant; CRS.courant = k; const ok = crValide('details'); CRS.courant = c0; return !ok; };
    const aFaire = CRS.actes.filter(manque);
    if (aFaire.length) CRS.actes = [...aFaire, ...CRS.actes.filter(a => !aFaire.includes(a))];
    CRS.courant = 0;
    const L = crEtapes();
    const premier = L.findIndex(e => e !== 'gestes' && e !== 'suites' && !crValide(e));
    if (premier < 0) { CRS.fini = true; CRS.i = L.length; }
    else { CRS.fini = false; CRS.i = premier; }
    return premier < 0 ? null : L[premier];
  }

  window.DICTEE = { analyser, resume, depuisIA, fusion, catalogue, appliquer, chiffres: t => chiffres(nD(t)), dents: t => dents(chiffres(nD(t))) };
})();

/* =====================================================================
   Fenêtre de dictée
   ---------------------------------------------------------------------
   Pendant qu'on parle, les mots du métier mal entendus sont corrigés
   sous les yeux : le mot corrigé s'allume, l'ancien s'envole barré, et
   les termes reconnus sont soulignés. Après une courte pause, l'IA relit
   la dictée avec le lexique (corrections montrées de la même façon) ;
   son analyse est gardée pour « Créer le compte rendu ».
   ===================================================================== */
const ICO_MICRO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>';
const DIC = { reco: null, ecoute: false, fixe: '', provisoire: '', queue: '', el: null, maj: null, flash: [], faites: [], refus: new Set(), minSaisie: null,
  ia: { seq: 0, texte: '', R: null, attente: null, minuteur: null } };
const dicteeDispo = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
const dicIA = () => navigator.onLine && typeof IA_URL !== 'undefined' && !!IA_URL;
const dicNorm = s => window.LEXIQUE ? LEXIQUE.norm(s) : String(s).toLowerCase();

/* ---------- Remplacer des passages du texte en gardant les repères (curseur, éclats) ---------- */
function dicRemplacer(t, liste) {
  liste = liste.slice().sort((a, b) => a.debut - b.debut).filter((x, i, L) => !i || x.debut >= L[i - 1].fin);
  let out = '', pos = 0; const flash = [], pas = [];
  liste.forEach(x => {
    out += t.slice(pos, x.debut);
    const debut = out.length; out += x.apres;
    flash.push({ debut, fin: out.length, avant: x.avant });
    pas.push({ a: x.debut, b: x.fin, d: x.apres.length - (x.fin - x.debut), fin: out.length });
    pos = x.fin;
  });
  out += t.slice(pos);
  const decal = p => { let d = 0; for (const s of pas) { if (p >= s.b) d += s.d; else if (p > s.a) return s.fin; } return p + d; };
  return { texte: out, flash, decal, change: liste.length > 0 };
}
// le texte écrit dans la zone : pendant l'écoute, la partie fixée + ce qui s'entend encore
function dicEcrire(t) {
  const zone = DIC.el && DIC.el.querySelector('.dic-texte'); if (!zone) return;
  if (DIC.ecoute) { DIC.fixe = t; zone.value = t + (DIC.provisoire ? ' ' + DIC.provisoire : ''); }
  else { DIC.fixe = t; zone.value = t; }
}
// applique des corrections au texte courant, garde le curseur, puis les montre
function dicAppliquer(liste, source) {
  const zone = DIC.el && DIC.el.querySelector('.dic-texte'); if (!zone || !liste.length) return 0;
  liste = liste.filter(x => !DIC.refus.has(dicNorm(x.avant)));
  if (!liste.length) return 0;
  const base = DIC.ecoute ? DIC.fixe : zone.value;
  const focus = document.activeElement === zone, c0 = zone.selectionStart, c1 = zone.selectionEnd;
  const r = dicRemplacer(base, liste); if (!r.change) return 0;
  DIC.flash = DIC.flash.map(f => ({ ...f, debut: r.decal(f.debut), fin: r.decal(f.fin) }));
  dicEcrire(r.texte);
  if (focus && !DIC.ecoute) try { zone.setSelectionRange(r.decal(c0), r.decal(c1)); } catch (e) {}
  r.flash.forEach(f => { DIC.faites.push({ avant: f.avant, apres: r.texte.slice(f.debut, f.fin) }); });
  dicPeindre(r.flash);
  dicStatut(source === 'ia' ? 'iaok' : 'corr', r.flash.map(f => ({ avant: f.avant, apres: r.texte.slice(f.debut, f.fin) })));
  if (DIC.maj) DIC.maj();
  return r.flash.length;
}
// correction sur l'appareil : tout le texte fixé, ou (en tapant) sauf le mot en cours
function dicCorrigerLocal(tout) {
  const zone = DIC.el && DIC.el.querySelector('.dic-texte'); if (!zone || !window.LEXIQUE) return 0;
  const t = DIC.ecoute ? DIC.fixe : zone.value;
  let lim = -1;
  if (!tout && !DIC.ecoute && document.activeElement === zone) {
    lim = zone.selectionEnd;
    while (lim > 0 && /[\p{L}'’-]/u.test(t[lim - 1])) lim--;
  }
  const liste = LEXIQUE.corriger(t).origine.filter(x => x.corr && (lim < 0 || x.f <= lim || x.d > zone.selectionEnd))
    .map(x => ({ debut: x.d, fin: x.f, avant: x.avant, apres: x.apres }));
  return dicAppliquer(liste, 'local');
}

/* ---------- Le fond de la zone : termes soulignés, corrections allumées ---------- */
function dicPeindre(nouveaux) {
  const el = DIC.el; if (!el) return;
  const zone = el.querySelector('.dic-texte'), fond = el.querySelector('.dic-fond'); if (!zone || !fond) return;
  zone.style.height = 'auto';
  zone.style.height = (zone.scrollHeight + 3) + 'px';
  const t = zone.value, maintenant = performance.now(), DUREE = 2200;
  (nouveaux || []).forEach(f => DIC.flash.push({ ...f, t0: maintenant, neuf: true }));
  DIC.flash = DIC.flash.filter(f => maintenant - f.t0 < DUREE && f.fin <= t.length && f.debut < f.fin);
  let spans = window.LEXIQUE ? LEXIQUE.corriger(t).origine.filter(x => !x.corr).map(x => ({ d: x.d, f: x.f, k: 'terme' })) : [];
  DIC.flash.forEach(x => { spans = spans.filter(s => s.f <= x.debut || s.d >= x.fin); spans.push({ d: x.debut, f: x.fin, k: 'corr', x }); });
  spans.sort((a, b) => a.d - b.d);
  let h = '', p = 0;
  spans.forEach((s, i) => {
    if (s.d < p) return;
    const age = s.x ? Math.round(maintenant - s.x.t0) : 0;
    h += esc(t.slice(p, s.d)) + `<mark class="dic-m ${s.k}"${s.x ? ` data-i="${i}" style="animation-delay:-${age}ms"` : ''}>${esc(t.slice(s.d, s.f))}</mark>`;
    if (s.x) s.x.i = i;
    p = s.f;
  });
  fond.innerHTML = h + esc(t.slice(p)) + '​';
  // l'ancien mot s'envole, barré, au-dessus du mot corrigé
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  DIC.flash.filter(f => f.neuf).forEach(f => {
    f.neuf = false;
    const m = fond.querySelector(`mark[data-i="${f.i}"]`); if (!m || !f.avant || calme) return;
    const g = document.createElement('span');
    g.className = 'dic-fantome'; g.textContent = f.avant;
    g.style.left = Math.max(4, m.offsetLeft) + 'px'; g.style.top = (m.offsetTop - 15) + 'px';
    el.querySelector('.dic-zone').appendChild(g);
    setTimeout(() => g.remove(), 1500);
  });
  if (DIC.flash.length) { clearTimeout(DIC.repeint); DIC.repeint = setTimeout(() => dicPeindre(), DUREE + 60); }
}

/* ---------- La ligne d'état sous la zone ---------- */
function dicStatut(type, liste) {
  const s = DIC.el && DIC.el.querySelector('.dic-relu'); if (!s) return;
  const ok = typeof ICO_COCHE !== 'undefined' ? ICO_COCHE : '✓';
  const paires = (liste || []).slice(0, 2).map(x => `<b>${esc(x.avant)}</b> → <i>${esc(x.apres)}</i>`).join(', ') + ((liste || []).length > 2 ? '…' : '');
  s.className = 'dic-relu ' + type;
  if (type === 'corr') s.innerHTML = `<span class="dic-relu-ico">${ok}</span><span>Corrigé : ${paires}</span>`;
  else if (type === 'ia') s.innerHTML = '<span class="dic-relu-pt"></span><span>L’IA relit avec le vocabulaire du métier…</span>';
  else if (type === 'iaok') s.innerHTML = `<span class="dic-relu-ico">${ok}</span><span>Relu par l’IA${paires ? ' · ' + paires : ''}</span>`;
  else if (type === 'iarien') s.innerHTML = `<span class="dic-relu-ico">${ok}</span><span>Relu par l’IA</span>`;
  else s.innerHTML = '';
  if (typeof anime === 'function' && s.firstChild) anime(s, { opacity: [0, 1], y: [4, 0] }, { duration: .25 });
}

/* ---------- Relecture par l'IA, après une pause ---------- */
async function dicAppelIA(texte) {
  try {
    const ctrl = new AbortController(), minuteur = setTimeout(() => ctrl.abort(), 9000);
    const r = await fetch(IA_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ mode: 'dictee', texte, catalogue: DICTEE.catalogue(), lexique: window.LEXIQUE ? LEXIQUE.pourIA() : '' }) }).finally(() => clearTimeout(minuteur));
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}
// une correction de l'IA n'est prise que si elle ressemble à un mot mal entendu
function dicPaireOk(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  a = a.trim(); b = b.trim();
  if (!a || !b || a === b || a.length > 60 || b.length > 60 || /[\n.;!?]/.test(a)) return false;
  // jamais les nombres ni les dents : ils restent écrits exactement comme dits
  const nombres = s => (dicNorm(s).match(/\d+|\b(zero|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingts?|trente|quarante|cinquante|soixante|cent|cents|mille|demie?)\b/g) || []).join(',');
  if (nombres(a) !== nombres(b)) return false;
  if (!window.LEXIQUE) return true;
  const na = LEXIQUE.norm(a).split(' ').length, nb = LEXIQUE.norm(b).split(' ').length;
  if (nb > na + 2 || na > nb + 4) return false;
  const ka = LEXIQUE.cle(a), kb = LEXIQUE.cle(b);
  return LEXIQUE._lev(ka, kb, 99) <= Math.max(3, Math.ceil(Math.max(ka.length, kb.length) * .5));
}
function dicPlanifierIA(delai) {
  clearTimeout(DIC.ia.minuteur);
  if (!dicIA() || !DIC.el) return;
  DIC.ia.minuteur = setTimeout(dicRelireIA, delai == null ? 1600 : delai);
}
async function dicRelireIA() {
  const el = DIC.el; if (!el) return;
  const zone = el.querySelector('.dic-texte');
  if (DIC.ecoute && DIC.provisoire) { dicPlanifierIA(900); return; }   // encore en train de parler
  const texte = (DIC.ecoute ? DIC.fixe : zone.value).trim();
  if (texte.length < 12 || texte === DIC.ia.texte || (DIC.ia.attente && DIC.ia.attente.texte === texte)) return;
  const seq = ++DIC.ia.seq;
  dicStatut('ia');
  const p = dicAppelIA(texte);
  DIC.ia.attente = { texte, p };
  const j = await p;
  if (seq !== DIC.ia.seq || DIC.el !== el) return;
  DIC.ia.attente = null;
  if (!j || !Array.isArray(j.actes)) { dicStatut(''); return; }
  // les mots corrigés par l'IA, retrouvés dans le texte actuel (on a pu continuer à parler)
  const actuel = DIC.ecoute ? DIC.fixe : zone.value, liste = [];
  const lettre = /[\p{L}\p{N}]/u;
  (Array.isArray(j.corrections) ? j.corrections : []).slice(0, 20).forEach(c => {
    if (!c || !dicPaireOk(c.avant, c.apres)) return;
    const avant = c.avant.trim(), apres = c.apres.trim();
    const rx = new RegExp(avant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'); let m;
    while ((m = rx.exec(actuel))) {
      const d = m.index, f = d + m[0].length;
      if (lettre.test(actuel[d - 1] || '') || lettre.test(actuel[f] || '')) continue;
      if (liste.some(x => d < x.fin && f > x.debut)) continue;
      liste.push({ debut: d, fin: f, avant: m[0], apres });
    }
  });
  const n = dicAppliquer(liste, 'ia');
  if (!n) dicStatut('iarien');
  const fin = (DIC.ecoute ? DIC.fixe : zone.value).trim();
  const ia = DICTEE.depuisIA(j);
  DIC.ia.texte = fin; DIC.ia.R = ia ? DICTEE.fusion(ia, DICTEE.analyser(fin)) : null;
  if (DIC.maj) DIC.maj();
}
// l'analyse de l'IA, même un peu ancienne, complétée de ce qui a été dit depuis
function dicAnalyse(txt) {
  const loc = DICTEE.analyser(txt);
  const R0 = DIC.ia.R; if (!R0) return { R: loc, ia: false };
  if (DIC.ia.texte === txt.trim()) return { R: R0, ia: true };
  const R = DICTEE.fusion(JSON.parse(JSON.stringify(R0)), loc);
  loc.actes.forEach(a => { if (!R.actes.some(x => x.id === a.id)) R.actes.push(a); });
  if (!(R.anesth && R.anesth.aucune) && !(loc.anesth && loc.anesth.aucune)) R.anesth = { ...(R.anesth || {}), ...(loc.anesth || {}) };
  if (loc.presc) R.presc = loc.presc;
  return { R, ia: false };
}

function dicteeOuvrir() {
  if (DIC.el) return;
  const el = document.createElement('div');
  el.className = 'dictee'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Dicter le compte rendu');
  const micro = dicteeDispo();
  el.innerHTML = `<div class="dic-voile"></div>
    <div class="dic-feuille">
      <div class="dic-tete"><p class="dic-titre">${ICO_MICRO}Dicter le compte rendu</p><button class="dic-x" aria-label="Fermer">×</button></div>
      <p class="dic-aide">Dis l’acte, les dents, l’anesthésie et les gestes, comme à un collègue. <b>Ne dis pas le nom du patient.</b></p>
      ${micro ? `<div class="dic-micro-zone"><button class="dic-micro" aria-pressed="false" aria-label="Parler"><span class="dic-onde"></span><span class="dic-onde"></span><span class="dic-onde"></span>${ICO_MICRO}</button><p class="dic-etat">Touche le micro et parle</p></div>` : `<p class="dic-etat dic-sans">Ton navigateur ne gère pas la dictée ici : touche la zone ci-dessous et utilise le micro du clavier.</p>`}
      <div class="dic-zone"><div class="dic-fond" aria-hidden="true"></div><textarea class="dic-texte" rows="3" spellcheck="false" placeholder="Ex. Avulsion de la 36 sous tronculaire, articaïne, deux carpules, alvéolectomie, trois points résorbables, pas de prescription, contrôle à J7."></textarea></div>
      <p class="dic-relu" aria-live="polite"></p>
      <div class="dic-compris" aria-live="polite"></div>
      <div class="dic-pied"><button class="btn" id="dicOk" disabled>Créer le compte rendu</button><p class="dic-note">${navigator.onLine ? 'Les mots du métier sont corrigés pendant que tu parles, puis l’IA relit ta dictée.' : 'Hors connexion : correction et analyse sur l’appareil.'}</p></div>
    </div>`;
  document.body.appendChild(el);
  document.body.classList.add('dic-ouverte');
  DIC.el = el; DIC.fixe = ''; DIC.provisoire = ''; DIC.flash = []; DIC.faites = []; DIC.refus = new Set();
  clearTimeout(DIC.ia.minuteur); DIC.ia = { seq: DIC.ia.seq + 1, texte: '', R: null, attente: null, minuteur: null };
  const zone = el.querySelector('.dic-texte'), ok = el.querySelector('#dicOk');
  const maj = () => {
    const { R, ia } = dicAnalyse(zone.value);
    const P = DICTEE.resume(R);
    const c = el.querySelector('.dic-compris');
    const avant = new Set([...c.querySelectorAll('span')].map(s => s.textContent));
    c.innerHTML = P.length ? `<p class="dic-compris-t">Compris${ia ? ' <span class="dic-ia">· relu par l’IA</span>' : ''}</p>${P.map(x => `<span class="dic-p dic-${x.k}">${esc(x.t)}</span>`).join('')}` : '';
    if (typeof anime === 'function') c.querySelectorAll('.dic-p').forEach(s => { if (!avant.has(s.textContent)) anime(s, { opacity: [0, 1], scale: [.85, 1] }, { type: 'spring', visualDuration: .3, bounce: .35 }); });
    ok.disabled = !R.actes.length;
    ok.textContent = R.actes.length ? 'Créer le compte rendu' : 'Dis au moins l’acte réalisé';
  };
  DIC.maj = maj;
  zone.addEventListener('input', () => {
    if (!DIC.ecoute) DIC.fixe = zone.value;
    // un mot corrigé que l'on remet tel quel : on ne le corrige plus
    DIC.faites.forEach(x => { if (zone.value.includes(x.avant) && !zone.value.includes(x.apres)) DIC.refus.add(dicNorm(x.avant)); });
    DIC.flash = [];
    dicPeindre(); maj();
    clearTimeout(DIC.minSaisie); DIC.minSaisie = setTimeout(() => dicCorrigerLocal(false), 700);
    dicPlanifierIA(1800);
  });
  zone.addEventListener('blur', () => { clearTimeout(DIC.minSaisie); if (DIC.el === el) dicCorrigerLocal(true); });
  const repeindre = () => dicPeindre();
  addEventListener('resize', repeindre);
  dicPeindre(); maj();
  const fermer = () => {
    dicteeStop();
    clearTimeout(DIC.ia.minuteur); clearTimeout(DIC.minSaisie); DIC.ia.seq++;
    removeEventListener('resize', repeindre);
    document.body.classList.remove('dic-ouverte');
    const f = el.querySelector('.dic-feuille');
    const fin = () => { el.remove(); if (DIC.el === el) { DIC.el = null; DIC.maj = null; } };
    if (typeof MOTION !== 'undefined' && MOTION && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      MOTION.animate(el.querySelector('.dic-voile'), { opacity: 0 }, { duration: .2 });
      MOTION.animate(f, { opacity: 0, y: 30 }, { duration: .2 }).finished.then(fin, fin);
    } else fin();
  };
  el.querySelector('.dic-x').onclick = fermer;
  el.querySelector('.dic-voile').onclick = fermer;
  el.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
  const mic = el.querySelector('.dic-micro');
  if (mic) mic.onclick = () => DIC.ecoute ? dicteeStop() : dicteeEcouter(zone, maj);
  ok.onclick = async () => {
    dicteeStop();
    clearTimeout(DIC.ia.minuteur); clearTimeout(DIC.minSaisie);
    dicCorrigerLocal(true);
    const texte = zone.value.trim(); if (!texte) return;
    const loc = DICTEE.analyser(texte);
    let R = loc;
    if (DIC.ia.R && DIC.ia.texte === texte) R = DIC.ia.R;   // déjà relu pendant la dictée
    else if (dicIA()) {
      ok.disabled = true; ok.innerHTML = '<span class="roue"></span>L’IA relit ta dictée…';
      const att = DIC.ia.attente;
      const j = att && att.texte === texte ? await att.p : await dicAppelIA(texte);
      R = DICTEE.fusion(DICTEE.depuisIA(j), loc);
    }
    if (!R.actes.length) { ok.disabled = false; ok.textContent = 'Créer le compte rendu'; toast('Je n’ai pas reconnu l’acte : précise-le'); return; }
    const etape = DICTEE.appliquer(R);
    fermer();
    aller('cr');
    const MSG = { details: 'Précise la dent ou les détails', anesth: 'Précise l’anesthésie', presc: 'Indique la prescription', acte: 'Choisis l’acte' };
    toast(etape ? `Compte rendu prérempli : ${MSG[etape] ? MSG[etape].toLowerCase() : 'vérifie'}` : 'Compte rendu dicté : relis-le, puis copie');
  };
  if (typeof anime === 'function') {
    anime(el.querySelector('.dic-voile'), { opacity: [0, 1] }, { duration: .25 });
    anime(el.querySelector('.dic-feuille'), { opacity: [0, 1], y: [40, 0] }, { type: 'spring', visualDuration: .45, bounce: .18 });
  }
  setTimeout(() => { if (mic) mic.focus(); else zone.focus(); }, 60);
}
function dicteeEcouter(zone, maj) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR || !DIC.el) return;
  const el = DIC.el, mic = el.querySelector('.dic-micro'), etat = el.querySelector('.dic-etat');
  const r = new SR();
  r.lang = 'fr-FR'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
  DIC.fixe = zone.value.trim(); DIC.provisoire = ''; DIC.reco = r; DIC.ecoute = true;
  mic.setAttribute('aria-pressed', 'true'); el.classList.add('ecoute'); etat.textContent = 'Je t’écoute… touche à nouveau pour finir';
  r.onresult = e => {
    if (DIC.el !== el) return;
    let prov = '', fini = false;
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const x = e.results[i][0].transcript;
      if (e.results[i].isFinal) {
        // après l'arrêt, la fin de phrase remplace ce qui s'entendait encore
        let base = DIC.fixe;
        if (!DIC.ecoute && DIC.queue && base.endsWith(DIC.queue)) { base = base.slice(0, -DIC.queue.length); DIC.queue = ''; }
        DIC.fixe = (base.trim() ? base.replace(/\s+$/, '') + ' ' : '') + x.trim(); fini = true;
      } else if (DIC.ecoute) prov += x;
    }
    DIC.provisoire = DIC.ecoute ? prov.trim() : '';
    zone.value = DIC.fixe + (DIC.provisoire ? ' ' + DIC.provisoire : '');
    if (!(fini && dicCorrigerLocal(true))) { dicPeindre(); maj(); }
    const f = el.querySelector('.dic-feuille'), z = zone.getBoundingClientRect(), fr = f.getBoundingClientRect();
    if (z.bottom > fr.bottom - 8) f.scrollTop += z.bottom - fr.bottom + 16;
    if (fini) dicPlanifierIA(DIC.ecoute ? 1600 : 300);
  };
  r.onerror = e => {
    if (e.error === 'no-speech' || e.error === 'aborted') return;
    const M = { 'not-allowed': 'Micro refusé : autorise-le dans les réglages du navigateur, ou utilise le micro du clavier.', 'service-not-allowed': 'Dictée indisponible ici : utilise le micro du clavier.', network: 'Dictée indisponible sans réseau : utilise le micro du clavier.', 'audio-capture': 'Aucun micro détecté.' };
    etat.textContent = M[e.error] || 'La dictée s’est interrompue : réessaie.';
    DIC.ecoute = false;
  };
  r.onend = () => {
    if (DIC.ecoute && DIC.reco === r) { try { r.start(); return; } catch (e) {} }   // Chrome coupe après un silence : on relance
    if (DIC.el) { mic.setAttribute('aria-pressed', 'false'); el.classList.remove('ecoute'); if (/écoute/.test(etat.textContent)) etat.textContent = 'Touche le micro pour continuer'; }
  };
  try { r.start(); } catch (e) { DIC.ecoute = false; }
}
function dicteeStop() {
  const r = DIC.reco, ecoutait = DIC.ecoute; DIC.ecoute = false; DIC.reco = null;
  if (r) try { r.stop(); } catch (e) {}
  if (DIC.el) {
    DIC.el.classList.remove('ecoute'); const m = DIC.el.querySelector('.dic-micro'); if (m) m.setAttribute('aria-pressed', 'false');
    const t = DIC.el.querySelector('.dic-etat'); if (t && !t.classList.contains('dic-sans')) t.textContent = 'Touche le micro pour continuer';
    // ce qui s'entendait encore est gardé (la fin de phrase peut encore arriver et le remplacer) ; puis correction et relecture
    const zone = DIC.el.querySelector('.dic-texte'), el = DIC.el;
    if (ecoutait && zone) {
      DIC.queue = DIC.provisoire; DIC.provisoire = ''; DIC.fixe = zone.value;
      setTimeout(() => { if (DIC.el !== el || DIC.ecoute) return; DIC.queue = ''; dicCorrigerLocal(true); dicPlanifierIA(0); }, 700);
    }
  }
}

document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#crDicter'); if (b) dicteeOuvrir(); });
