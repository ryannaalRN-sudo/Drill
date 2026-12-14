/* =====================================================================
   Drill — Lexique du métier pour la dictée
   ---------------------------------------------------------------------
   La reconnaissance vocale du navigateur connaît mal les mots du métier :
   « carpule » devient « Car pull », « Septanest » « sept a nest ».
   Ce fichier rend ces mots au texte dicté, sur l'appareil, sans réseau :
   1. une liste des termes de la pratique (actes, gestes, matériaux,
      anesthésie, examens, médicaments de Prescri'Dent et du Médicodex) ;
   2. les confusions déjà rencontrées, écrites telles qu'entendues ;
   3. une clé phonétique du français : deux écritures qui se prononcent
      pareil ont la même clé (« car pull » et « carpule » → karpul).
   Les mots courants qui sonnent comme un terme du métier ne sont jamais
   remplacés (liste PROTEGES, calculée sur les 80 000 mots français les
   plus fréquents). L'IA du relais reçoit ce lexique et termine le travail.
   ===================================================================== */
window.LEXIQUE = (function () {
  /* ---------- Les termes (forme écrite voulue) ---------- */
  const TERMES = `
  carpule cartouche articaïne lidocaïne mépivacaïne xylocaïne adrénaline adrénalinée vasoconstricteur Septanest Scandonest Alphacaïne Ubistesin Orabloc Primacaïne Deltazine Xylonor
  tronculaire Spix épine de Spix Gow-Gates Vazirani-Akinosi para-apicale intraligamentaire intraseptale intra-osseuse ostéocentrale intrapulpaire tubérositaire foramen mentonnier nerf alvéolaire inférieur
  QuickSleeper SleeperOne topique hypoesthésie paresthésie dysesthésie
  avulsion alvéolectomie ostéotomie odontosection syndesmotomie syndesmotome élévateur davier luxateur curette curetage lambeau mucopériosté rugine périoste incision de décharge
  suture surjet Vicryl Vicryl Rapide Monocryl Prolène Ethilon résorbable Surgicel Pangen Gelita Alvéogyl hémostase hémostatique éponge hémostatique cellulose oxydée colle biologique
  Bétadine povidone iodée germectomie dent de sagesse semi-incluse incluse désinclusion alvéolite péricoronarite operculectomie décapuchonnage frénectomie frénotomie gingivectomie
  biopsie exérèse énucléation kyste granulome apicectomie résection apicale rétro-obturation communication bucco-sinusienne manœuvre de Valsalva
  Bio-Oss biomatériau régénération osseuse guidée comblement sinus lift greffe osseuse greffe conjonctive greffe épithéliale élongation coronaire lambeau d’assainissement
  implant implantaire pilier vis de cicatrisation vis de couverture transgingival enfoui ostéointégration péri-implantite mucosite guide chirurgical
  endodontie endodontique pulpotomie pulpectomie biopulpectomie nécropulpectomie trépanation cavité d’accès Biodentine MTA hydroxyde de calcium Dycal coiffage pulpaire
  digue crampon lime limes K Hedström ProTaper WaveOne Reciproc HyFlex NiTi rotation continue réciprocité localisateur d’apex longueur de travail maître-cône gutta-percha
  ciment canalaire AH Plus BioRoot biocéramique monocône condensation latérale compactage vertical onde continue Thermafil hypochlorite hypochlorite de sodium EDTA chlorhexidine
  sérum physiologique EndoActivator ultrasons insert désobturation solvant eucalyptol chloroforme apex périapical parodontite apicale lésion périapicale rhizalyse
  perforation instrument fracturé reconstitution corono-radiculaire inlay-core tenon fibré RCPE
  composite CVI CVIMAR verre ionomère eQuia amalgame adhésif mordançage acide orthophosphorique auto-mordançant matrice Tofflemire photopolymérisation fond de cavité
  mésiale distale occlusale vestibulaire linguale palatine mésio-occlusale occluso-distale inlay onlay overlay couronne bridge facette zircone disilicate de lithium e.max
  céramo-métallique céramique empreinte optique caméra intra-orale polyéther alginate cordonnet fil de rétraction scellement dentinaire immédiat
  couronne pédodontique préformée technique de Hall séparateurs orthodontiques scellement de sillons vernis fluoré Duraphat fluoration
  détartrage surfaçage débridement curettes de Gracey Gracey aéropolissage Air-Flow révélateur de plaque charting sondage parodontal poche parodontale récession furcation
  parodontite gingivite contention attelle prothèse amovible stellite châssis taquets occlusaux rebasage adjonction intercuspidie relation centrée dimension verticale
  panoramique rétro-alvéolaire rétro-coronaire bitewing cone beam CBCT Endo-Ice percussion palpation cellulite abcès fistule trismus dysphagie adénopathie tuméfaction
  desmodontite pulpite nécrose pulpaire ostéonécrose bisphosphonates anticoagulant antiagrégant AOD AVK INR Kardégic endocardite antibioprophylaxie
  amoxicilline Augmentin Clamoxyl acide clavulanique clindamycine Dalacine métronidazole Flagyl spiramycine Rodogyl Birodogyl azithromycine Zithromax clarithromycine
  pristinamycine Pyostacine paracétamol Doliprane Dafalgan Efferalgan ibuprofène Advil Antarène Nurofen tramadol Ixprim Topalgic codéine Codoliprane prednisolone Solupred
  méthylprednisolone Eludril Paroex Prexidine Hextril Alodont acide tranexamique Exacyl Elugel Fluocaril
  `;
  // termes de plusieurs mots : écrits avec « _ » dans la liste ci-dessus ? Non : on les repère ici
  const COMPOSES = ['épine de Spix', 'foramen mentonnier', 'nerf alvéolaire inférieur', 'incision de décharge', 'Vicryl Rapide', 'éponge hémostatique', 'cellulose oxydée',
    'colle biologique', 'povidone iodée', 'dent de sagesse', 'résection apicale', 'communication bucco-sinusienne', 'manœuvre de Valsalva', 'régénération osseuse guidée',
    'sinus lift', 'greffe osseuse', 'greffe conjonctive', 'greffe épithéliale', 'élongation coronaire', 'lambeau d’assainissement', 'lambeau mucopériosté', 'vis de cicatrisation',
    'vis de couverture', 'guide chirurgical', 'cavité d’accès', 'hydroxyde de calcium', 'coiffage pulpaire', 'limes K', 'rotation continue', 'localisateur d’apex',
    'longueur de travail', 'ciment canalaire', 'AH Plus', 'condensation latérale', 'compactage vertical', 'onde continue', 'hypochlorite de sodium', 'sérum physiologique',
    'parodontite apicale', 'lésion périapicale', 'instrument fracturé', 'reconstitution corono-radiculaire', 'tenon fibré', 'verre ionomère', 'acide orthophosphorique',
    'fond de cavité', 'disilicate de lithium', 'empreinte optique', 'caméra intra-orale', 'fil de rétraction', 'scellement dentinaire immédiat', 'couronne pédodontique préformée',
    'technique de Hall', 'séparateurs orthodontiques', 'scellement de sillons', 'vernis fluoré', 'curettes de Gracey', 'révélateur de plaque', 'sondage parodontal',
    'poche parodontale', 'prothèse amovible', 'taquets occlusaux', 'relation centrée', 'dimension verticale', 'cone beam', 'nécrose pulpaire', 'acide clavulanique',
    'acide tranexamique', 'semi-incluse'];
  // formes qui prennent un « s » après un nombre (« huit carpules »)
  const PLURIELS = new Set(['carpule', 'cartouche', 'implant', 'pilier', 'tenon', 'lime', 'curette', 'suture', 'inlay', 'onlay', 'overlay', 'bitewing', 'couronne', 'facette',
    'crampon', 'insert', 'attelle', 'pansement', 'compresse', 'cône', 'avulsion', 'germectomie', 'biopsie', 'kyste']);

  /* ---------- Ce que la reconnaissance vocale écrit à la place ---------- */
  // à gauche : tel qu'entendu (minuscules, sans accents, apostrophes et tirets en espaces)
  const ENTENDUS = {
    'car pull': 'carpule', 'car pulls': 'carpule', 'car poule': 'carpule', 'car poules': 'carpule', 'car pool': 'carpule', 'carpool': 'carpule', 'carte pull': 'carpule',
    'car bulle': 'carpule', 'car bulles': 'carpule', 'car pul': 'carpule', 'carpe ul': 'carpule', 'carpe pull': 'carpule', 'car pulpe': 'carpule', 'car pule': 'carpule', 'carpules': 'carpule',
    'spike': 'Spix', 'spikes': 'Spix', 'spyx': 'Spix', 'spics': 'Spix', 'spicks': 'Spix', 'spiks': 'Spix', 'spice': 'Spix', 'epine de spike': 'épine de Spix',
    'go gates': 'Gow-Gates', 'gogates': 'Gow-Gates', 'gaw gates': 'Gow-Gates', 'go gate': 'Gow-Gates',
    'article caine': 'articaïne', 'artie caine': 'articaïne', 'arti caine': 'articaïne', 'arti caines': 'articaïne', 'article cayenne': 'articaïne',
    'sept a nest': 'Septanest', 'sept anest': 'Septanest', 'septa nest': 'Septanest', 'cepta nest': 'Septanest', 'sept tanest': 'Septanest', 'sept an est': 'Septanest',
    'scando nest': 'Scandonest', 'scan donest': 'Scandonest', 'scandale nest': 'Scandonest', 'scandal nest': 'Scandonest', 'xylo caine': 'xylocaïne', 'lido caine': 'lidocaïne', 'mepiva caine': 'mépivacaïne', 'ubi stesin': 'Ubistesin',
    'ora bloc': 'Orabloc', 'alpha caine': 'Alphacaïne', 'quick sleeper': 'QuickSleeper', 'sleeper one': 'SleeperOne', 'sleeper van': 'SleeperOne',
    'vie cryl': 'Vicryl', 'vie krill': 'Vicryl', 'vicril': 'Vicryl', 'vicryle': 'Vicryl', 'vy cryl': 'Vicryl', 'vie cril': 'Vicryl', 'vicrile': 'Vicryl', 'vit cryl': 'Vicryl', 'vie creel': 'Vicryl', 'vit krill': 'Vicryl',
    'mono cryl': 'Monocryl', 'monocril': 'Monocryl', 'mono krill': 'Monocryl', 'mono cril': 'Monocryl',
    'surgi sel': 'Surgicel', 'surgie sel': 'Surgicel', 'surgissel': 'Surgicel', 'sur gisel': 'Surgicel', 'sur gisele': 'Surgicel', 'surgi selle': 'Surgicel', 'pan gene': 'Pangen', 'pangene': 'Pangen', 'pan jenne': 'Pangen', 'pan jen': 'Pangen',
    'alveo gil': 'Alvéogyl', 'alveo gyl': 'Alvéogyl', 'alveogil': 'Alvéogyl', 'alveo jil': 'Alvéogyl', 'beta dine': 'Bétadine',
    'bio dentine': 'Biodentine', 'bio dentines': 'Biodentine', 'm t a': 'MTA', 'aime ta': 'MTA', 'emme te a': 'MTA',
    'gouttes a percha': 'gutta-percha', 'goutte a percha': 'gutta-percha', 'gutta percha': 'gutta-percha', 'goutta percha': 'gutta-percha', 'gouttes a percher': 'gutta-percha',
    'goutte a percher': 'gutta-percha', 'gutta percher': 'gutta-percha', 'goutta percher': 'gutta-percha', 'goutte apercha': 'gutta-percha',
    'goutte a perche a': 'gutta-percha', 'gouttes a perche a': 'gutta-percha', 'goutte a perche': 'gutta-percha', 'gouttes a perche': 'gutta-percha', 'gutta perche': 'gutta-percha',
    'pro taper': 'ProTaper', 'pro tapeur': 'ProTaper', 'protapeur': 'ProTaper', 'wave one': 'WaveOne', 'wave van': 'WaveOne', 'way one': 'WaveOne', 'ouave one': 'WaveOne',
    're ci proc': 'Reciproc', 'reci proc': 'Reciproc', 'hy flex': 'HyFlex', 'high flex': 'HyFlex', 'hai flex': 'HyFlex',
    'therma fil': 'Thermafil', 'terre ma fil': 'Thermafil', 'terma fil': 'Thermafil', 'thermos fil': 'Thermafil',
    'endo ice': 'Endo-Ice', 'endo aisse': 'Endo-Ice', 'endo ail': 'Endo-Ice', 'endo isse': 'Endo-Ice', 'endo activator': 'EndoActivator', 'endo activateur': 'EndoActivator',
    'bio oss': 'Bio-Oss', 'bio os': 'Bio-Oss', 'bio hosse': 'Bio-Oss', 'bio root': 'BioRoot', 'bio route': 'BioRoot', 'ah plus': 'AH Plus', 'a h plus': 'AH Plus', 'ache plus': 'AH Plus',
    'inlay core': 'inlay-core', 'in lay core': 'inlay-core', 'inle core': 'inlay-core', 'inlet core': 'inlay-core', 'in lait core': 'inlay-core', 'inlay cor': 'inlay-core', 'inlay corps': 'inlay-core',
    'in lay': 'inlay', 'on lay': 'onlay', 'over lay': 'overlay', 'e max': 'e.max', 'ie max': 'e.max', 'emax': 'e.max', 'emacs': 'e.max', 'e macs': 'e.max',
    'cvi mar': 'CVIMAR', 'c v i mar': 'CVIMAR', 'c v i': 'CVI', 'equia': 'eQuia', 'e quia': 'eQuia', 'equi a': 'eQuia',
    'tofle mire': 'Tofflemire', 'toffle mire': 'Tofflemire', 'tof le mire': 'Tofflemire', 'hed strom': 'Hedström', 'hedstrom': 'Hedström', 'head strom': 'Hedström',
    'gracie': 'Gracey', 'gracy': 'Gracey', 'gray si': 'Gracey', 'grecy': 'Gracey', 'curette de gracie': 'curettes de Gracey', 'curettes de gracie': 'curettes de Gracey', 'curette de grace': 'curettes de Gracey', 'curettes de grace': 'curettes de Gracey',
    'air flow': 'Air-Flow', 'air flo': 'Air-Flow', 'erflo': 'Air-Flow', 'aire flow': 'Air-Flow', 'hair flow': 'Air-Flow',
    'bite wing': 'bitewing', 'bite wings': 'bitewing', 'bitwing': 'bitewing', 'bit wing': 'bitewing', 'bite ouing': 'bitewing', 'bite ouine': 'bitewing', 'baille ting': 'bitewing', 'bitewings': 'bitewing',
    'cone bim': 'cone beam', 'cone beam': 'cone beam', 'conne beam': 'cone beam', 'cone bean': 'cone beam', 'cone bimme': 'cone beam', 'c b c t': 'CBCT',
    'di cal': 'Dycal', 'dicale': 'Dycal', 'dical': 'Dycal', 'dy cal': 'Dycal',
    'car de gic': 'Kardégic', 'car de jique': 'Kardégic', 'cardegic': 'Kardégic', 'quart de gic': 'Kardégic', 'car des gic': 'Kardégic',
    'et lu drill': 'Eludril', 'elu drill': 'Eludril', 'elu dril': 'Eludril', 'hello drill': 'Eludril', 'et lu dril': 'Eludril', 'eludrile': 'Eludril',
    'paro ex': 'Paroex', 'paro x': 'Paroex', 'paro hex': 'Paroex', 'paraux ex': 'Paroex', 'pareau ex': 'Paroex',
    'exa cil': 'Exacyl', 'exa sil': 'Exacyl', 'exa scil': 'Exacyl', 'solu pred': 'Solupred', 'solu prede': 'Solupred', 'dala cine': 'Dalacine', 'pyo stacine': 'Pyostacine',
    'rodo gil': 'Rodogyl', 'rodo gyl': 'Rodogyl', 'bi rodo gil': 'Birodogyl', 'birodo gil': 'Birodogyl', 'ix prim': 'Ixprim', 'topal gic': 'Topalgic', 'anta rene': 'Antarène',
    'chlore hexidine': 'chlorhexidine', 'chlore exidine': 'chlorhexidine', 'clore hexidine': 'chlorhexidine', 'clore exidine': 'chlorhexidine', 'chlor hexidine': 'chlorhexidine',
    'hypo chlorite': 'hypochlorite', 'e d t a': 'EDTA', 'eu d t a': 'EDTA', 'n a o c l': 'NaOCl', 'naocl': 'NaOCl',
    'syndesmo tomie': 'syndesmotomie', 'sain desmo tomie': 'syndesmotomie', 'cinq desmo tomie': 'syndesmotomie', 'syndesmo tome': 'syndesmotome',
    'frein ectomie': 'frénectomie', 'frein nectomie': 'frénectomie', 'frenne ectomie': 'frénectomie', 'germe ectomie': 'germectomie', 'germe nectomie': 'germectomie',
    'odonto section': 'odontosection', 'opercule ectomie': 'operculectomie', 'gingive ectomie': 'gingivectomie', 'apic ectomie': 'apicectomie', 'apice ectomie': 'apicectomie',
    'pulpe ectomie': 'pulpectomie', 'pulpo tomie': 'pulpotomie', 'pulpe autonomie': 'pulpotomie', 'pulpe atomie': 'pulpotomie', 'peri coronarite': 'péricoronarite',
    'alveo lite': 'alvéolite', 'alveo lectomie': 'alvéolectomie', 'osteo tomie': 'ostéotomie', 'tuber ositaire': 'tubérositaire', 'tuberosi taire': 'tubérositaire',
    'tron culaire': 'tronculaire', 'trompe culaire': 'tronculaire', 'tronc culaire': 'tronculaire', 'trans gingival': 'transgingival',
    'trait panation': 'trépanation', 'tres panation': 'trépanation', 'rizalyse': 'rhizalyse', 'risalyse': 'rhizalyse', 'riz a lyse': 'rhizalyse',
    'des mot dontite': 'desmodontite', 'desmo dontite': 'desmodontite', 'peri apical': 'périapical', 'peri apicale': 'périapicale', 'tris mus': 'trismus', 'tri smus': 'trismus',
    'mono cone': 'monocône', 'maitre cone': 'maître-cône', 'maitre cones': 'maître-cône', 'gutta': 'gutta', 'stelite': 'stellite', 'stell ite': 'stellite',
    'zircon': 'zircone', 'zirc one': 'zircone', 'di silicate': 'disilicate', 'poly ether': 'polyéther', 'algi nate': 'alginate', 'corde onnet': 'cordonnet', 'cordon net': 'cordonnet',
    'aero polissage': 'aéropolissage', 'surf assage': 'surfaçage', 'de tartrage': 'détartrage', 'char ting': 'charting', 'chart ing': 'charting', 'tcharting': 'charting',
    'cbct': 'CBCT', 'aod': 'AOD', 'avk': 'AVK', 'i r m': 'IRM', 'r c p e': 'RCPE', 'i s q': 'ISQ',
  };
  // lettres épelées : « M T A », « C V I »
  const SIGLES = new Set(['MTA', 'CVI', 'IRM', 'EDTA', 'CBCT', 'DSR', 'ISQ', 'AOD', 'AVK', 'INR', 'CPP', 'PAP', 'PAC', 'RCR', 'RCPE', 'ZOE', 'EHB', 'CCM', 'IDS', 'MOD', 'MO', 'OD', 'OP', 'MOP', 'DO']);
  // mots courants qui sonnent comme un terme : jamais remplacés seuls
  // (obtenus en passant les 80 000 mots français les plus fréquents dans le correcteur)
  const PROTEGES = new Set('apec attele attelee atteles couronnee couronnees enfouie enfouies enfui enfuie enfuis enfuit grace graces implante implantee implantes innover insere inseree inseres inserez qasim reciproque temerite unser'.split(' '));
  // petits mots : un groupe qui en contient un n'est corrigé que sur correspondance exacte
  const OUTILS = new Set('a au aux avec ce ces c d de des du e en est et il ils j je l la le les leur lui m ma me mes mon n ne ni nous on ou par pas pour qu que qui s sa se ses si son sur t ta te tes ton tu un une vous y'.split(' '));

  /* ---------- Clé phonétique ---------- */
  const sansAccents = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'e');
  const norm = s => sansAccents(s).replace(/[’'`\-.]/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  function cle(mot) {
    let t = sansAccents(mot).replace(/[^a-z]/g, '');
    if (!t) return '';
    t = t.replace(/ph/g, 'f').replace(/th/g, 't').replace(/sch/g, 'S').replace(/ch(?=[rl])/g, 'k').replace(/ch/g, 'S').replace(/sh/g, 'S')
      .replace(/qu/g, 'k').replace(/q/g, 'k').replace(/ck/g, 'k').replace(/cc(?=[eiy])/g, 'ks').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k')
      .replace(/gu(?=[eiy])/g, 'g').replace(/ge(?=[aou])/g, 'j').replace(/g(?=[eiy])/g, 'j').replace(/gn/g, 'ni')
      .replace(/x/g, 'ks').replace(/w/g, 'v').replace(/y/g, 'i').replace(/z/g, 's').replace(/h/g, '')
      .replace(/eau/g, 'o').replace(/au/g, 'o').replace(/ou/g, 'u').replace(/oi/g, 'wa')
      .replace(/(ain|ein|in|im|un|um)(?![aeiou]|$)/g, 'I').replace(/(ain|ein|in|im|un|um)$/g, 'I')
      .replace(/(an|am|en|em)(?![aeiou]|$)/g, 'A').replace(/(an|am|en|em)$/g, 'A')
      .replace(/(on|om)(?![aeiou]|$)/g, 'O').replace(/(on|om)$/g, 'O')
      .replace(/ai|ei/g, 'e').replace(/(.)\1+/g, '$1');
    if (t.length > 2) t = t.replace(/[sx]$/, '');
    if (t.length > 2) t = t.replace(/e$/, '');
    if (t.length > 3) t = t.replace(/[td]$/, '');
    return t;
  }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let mini = i;
      for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < mini) mini = c[j]; }
      if (mini > max) return max + 1;
      p = c;
    }
    return p[b.length];
  }

  /* ---------- Index : clé → terme ---------- */
  let IX = null;
  function index() {
    if (IX) return IX;
    const termes = new Map();   // forme normalisée → forme écrite
    const medics = new Set();   // médicaments : correspondance exacte seulement
    const ajoute = (t, med) => { t = String(t || '').trim(); if (t.length < 3) return; const n = norm(t); if (n && !termes.has(n)) { termes.set(n, t); if (med) medics.add(n); } };
    // les composés d'abord, puis les mots seuls qui restent de la liste
    let reste = TERMES;
    COMPOSES.forEach(c => { ajoute(c); reste = reste.split(c).join(' '); });
    reste.split(/\s+/).forEach(ajoute);
    // médicaments du Médicodex (DCI et marques) : ceux de 5 lettres et plus
    try {
      (window.MEDS && window.MEDS.LISTE || []).forEach(m => {
        const dci = String(m.dci || '').replace(/\s*\(.*$/, '').trim();
        if (dci.length >= 5 && !/\d|\+/.test(dci)) ajoute(dci.charAt(0).toLowerCase() + dci.slice(1), true);
        (m.mots || []).slice(1).forEach(x => { if (x.length >= 5 && !/\d/.test(x)) ajoute(x.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '), true); });
      });
    } catch (e) {}
    const parCle = new Map(), seaux = new Map();
    termes.forEach((t, n) => {
      if (/^[A-Z0-9.]{2,5}$/.test(t)) return;   // les sigles se disent lettre par lettre
      const mots = n.split(' ');
      [cle(mots.join('')), mots.map(cle).join('')].forEach(k => {
        if (k.length < 3) return;
        if (!parCle.has(k)) parCle.set(k, t);
        if (medics.has(n)) return;
        const s = k[0] + k.length; if (!seaux.has(s)) seaux.set(s, []); seaux.get(s).push(k);
      });
    });
    const entendus = new Map(Object.entries(ENTENDUS).map(([a, b]) => [norm(a), b]));
    IX = { termes, parCle, seaux, entendus, medics };
    return IX;
  }
  const proche = (k, ix) => {
    for (const d of [0, -1, 1]) for (const c of (ix.seaux.get(k[0] + (k.length + d)) || [])) if (lev(k, c, 1) <= 1) return ix.parCle.get(c);
    return null;
  };

  /* ---------- Repérer et corriger dans un texte ---------- */
  const RX_MOT = /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+)*/g;
  const NOMBRE_AVANT = /(?:^|\s)(\d+|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|des|les|plusieurs|quelques|ces|mes)\s+$/i;
  const memo = new Map();
  // → { texte, corrections: [{ debut, fin, avant, apres }], termes: [{ debut, fin }] } (positions dans le nouveau texte)
  function corriger(texte) {
    texte = String(texte || '');
    if (memo.has(texte)) return memo.get(texte);
    const ix = index();
    const mots = []; let m; RX_MOT.lastIndex = 0;
    while ((m = RX_MOT.exec(texte))) mots.push({ m: m[0], d: m.index, f: m.index + m[0].length });
    const lie = (a, b) => /^[ \t'’-]+$/.test(texte.slice(mots[a].f, mots[b].d));   // deux mots qui se suivent sans ponctuation
    const trouves = [];
    for (let i = 0; i < mots.length; i++) {
      let pris = null;
      const essais = [];
      for (let n = Math.min(4, mots.length - i); n >= 1; n--) {
        let ok = true; for (let k = i; k < i + n - 1; k++) if (!lie(k, k + 1)) { ok = false; break; }
        if (ok) essais.push(n);
      }
      // 1. correspondance exacte : confusion connue, terme écrit autrement, même son
      for (const n of essais) {
        const groupe = mots.slice(i, i + n), brut = texte.slice(groupe[0].d, groupe[n - 1].f), nb = norm(brut);
        let t = ix.entendus.get(nb);
        if (!t && ix.termes.has(nb)) t = ix.termes.get(nb);
        if (!t && n === 1) {
          // lettres épelées collées par la reconnaissance : « mta »
          const up = brut.toUpperCase(); if (SIGLES.has(up) && brut.length >= 3 && brut !== up && !/^(mod|pap|pac)$/i.test(brut)) t = up;
        }
        if (!t) {
          const nbMots = nb.split(' '), colle = nbMots.join('');
          if (n === 1 && (nb.length < 4 || PROTEGES.has(nb))) {}
          else if (n > 1 && (OUTILS.has(nbMots[0]) || OUTILS.has(nbMots[n - 1]) || nbMots.every(w => OUTILS.has(w) || PROTEGES.has(w) || w.length < 3))) {}   // « avulsion de » n'est pas « avulsion »
          else {
            const k1 = cle(colle), k2 = nbMots.map(cle).join('');
            const t0 = (k1.length >= 4 && ix.parCle.get(k1)) || (k2.length >= 4 && ix.parCle.get(k2)) || null;
            // un mot seul, ou un médicament : il faut aussi que l'écriture soit proche (« carpulle », pas « courait »)
            if (t0) { const n0 = norm(t0).replace(/ /g, ''); if ((n > 1 && !ix.medics.has(norm(t0))) || lev(colle, n0, 9) <= Math.max(2, colle.length >> 2)) t = t0; }
          }
        }
        if (t) { pris = { n, t, brut }; break; }
      }
      // 2. sigle épelé : « M T A », « c v i »
      if (!pris) {
        let n = 0, s = '';
        while (i + n < mots.length && mots[i + n].m.length === 1 && (n === 0 || /^[ .\t]+$/.test(texte.slice(mots[i + n - 1].f, mots[i + n].d)))) { s += mots[i + n].m.toUpperCase(); n++; }
        for (let k = n; k >= 2; k--) if (SIGLES.has(s.slice(0, k))) { pris = { n: k, t: s.slice(0, k), brut: texte.slice(mots[i].d, mots[i + k - 1].f) }; break; }
      }
      // 3. à une lettre près : seulement un groupe de plusieurs mots, sans petit mot (« chlore exidine »)
      if (!pris) for (const n of essais) {
        if (n < 2) continue;
        const groupe = mots.slice(i, i + n), brut = texte.slice(groupe[0].d, groupe[n - 1].f), nbMots = norm(brut).split(' ');
        if (nbMots.some(w => OUTILS.has(w) || w.length < 2)) continue;
        const k = cle(nbMots.join('')); if (k.length < 7) continue;
        const t = proche(k, ix); if (t) { pris = { n, t, brut }; break; }
      }
      if (!pris) continue;
      const g = mots.slice(i, i + pris.n), d = g[0].d, f = g[pris.n - 1].f;
      let apres = pris.t;
      // pluriel : « huit car pull » → « huit carpules »
      const base = norm(apres);
      if (PLURIELS.has(base) && (/[sx]$/i.test(pris.brut) || NOMBRE_AVANT.test(texte.slice(Math.max(0, d - 14), d)))) apres += 's';
      // majuscule en début de phrase
      if (/^[A-ZÀ-Ö]/.test(pris.brut) && (d === 0 || /[.!?\n]\s*$/.test(texte.slice(Math.max(0, d - 3), d)))) apres = apres.charAt(0).toUpperCase() + apres.slice(1);
      // même mot à la casse ou au nombre près : on garde ce qui est écrit (« Piliers », « sutures »)
      const sing = x => x.split(' ').map(w => w.replace(/[sx]$/, '')).join(' ');
      if (pris.brut.toLowerCase() === apres.toLowerCase() || sing(norm(pris.brut)) === sing(base)) apres = pris.brut;
      trouves.push({ d, f, avant: pris.brut, apres, corr: pris.brut !== apres && norm(pris.brut) !== norm(apres) });
      i += pris.n - 1;
    }
    // reconstruction du texte, positions recalculées
    let out = '', pos = 0; const corrections = [], termes = [];
    trouves.forEach(x => {
      out += texte.slice(pos, x.d);
      const debut = out.length; out += x.apres; const fin = out.length;
      termes.push({ debut, fin });
      // une simple différence d'accent n'est pas montrée comme une correction
      if (x.avant !== x.apres && norm(x.avant) !== norm(x.apres)) corrections.push({ debut, fin, avant: x.avant, apres: x.apres });
      else if (x.avant !== x.apres) termes[termes.length - 1].accent = true;
      pos = x.f;
    });
    out += texte.slice(pos);
    // origine : les mêmes repères, aux positions du texte reçu (pour corriger à la main, mot par mot)
    const r = { texte: out, corrections, termes, origine: trouves };
    if (memo.size > 200) memo.clear();
    memo.set(texte, r);
    return r;
  }

  // lexique envoyé à l'IA : les termes de la pratique (sans la liste complète des médicaments)
  function pourIA() {
    let reste = TERMES; COMPOSES.forEach(c => { reste = reste.split(c).join(' '); });
    return [...COMPOSES, ...reste.split(/\s+/).filter(Boolean)].join(', ') +
      '\nConfusions fréquentes de la reconnaissance vocale : ' + Object.entries(ENTENDUS).slice(0, 60).map(([a, b]) => `« ${a} » = ${b}`).join(' ; ');
  }

  return { corriger, cle, norm, pourIA, index, _lev: lev };
})();
