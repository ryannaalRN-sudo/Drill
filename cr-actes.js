/* =====================================================================
   Drill — Comptes rendus : catalogue des actes
   ---------------------------------------------------------------------
   Pour chaque acte : groupe, intitulé, dents concernées, champs propres
   (faces, matériau, nombre de canaux…), actes facultatifs (cochables,
   certains cochés par défaut) et la suite des étapes du compte rendu,
   calculée à partir des réponses (s.o(id) : geste coché ; s.c(id) :
   valeur d'un champ ; s.pd(dent, id) : réponse propre à une dent ;
   s.od(id) : dents concernées par un geste ; s.dt : dents « 36 » ou
   « 36, 37 et 38 »). Plusieurs dents : le texte les regroupe par
   réponse (« 11 (MO) et 21 (D) : … »).
   motif : situation correspondante dans Prescri'Dent (prescription).
   ===================================================================== */
window.CRD = (function () {
  const liste = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1];
  const la = s => s.n > 1 ? `des ${s.dt}` : `de la ${s.dt}`;   // « de la 36 », « des 36 et 37 »

  /* ---------- Anesthésie ---------- */
  const TECHNIQUES = [
    { v: 'para', t: 'Para-apicale', d: 'Infiltration vestibulaire', txt: 'para-apicale vestibulaire' },
    { v: 'palatine', t: 'Palatine ou linguale', d: 'Complément', txt: 'complémentaire palatine ou linguale' },
    { v: 'spix', t: 'Tronculaire', d: 'Nerf alvéolaire inférieur (épine de Spix)', txt: 'tronculaire du nerf alvéolaire inférieur' },
    { v: 'mentonniere', t: 'Foramen mentonnier', d: 'Locorégionale', txt: 'locorégionale au foramen mentonnier' },
    { v: 'tuberositaire', t: 'Tubérositaire', d: 'Locorégionale', txt: 'locorégionale tubérositaire' },
    { v: 'intraseptale', t: 'Intraseptale', d: '', txt: 'intraseptale' },
    { v: 'il', t: 'Intraligamentaire', d: '', txt: 'intraligamentaire' },
    { v: 'osteo', t: 'Intra-osseuse', d: 'Ostéocentrale', txt: 'intra-osseuse' },
    { v: 'pulpaire', t: 'Intrapulpaire', d: '', txt: 'intrapulpaire' },
    { v: 'topique', t: 'Topique', d: 'Anesthésie de contact', txt: 'topique de contact' },
  ];
  const PRODUITS = [
    { v: 'arti100', t: 'Articaïne 4 % · adrénaline 1/100 000', txt: 'articaïne 4 % adrénalinée au 1/100 000' },
    { v: 'arti200', t: 'Articaïne 4 % · adrénaline 1/200 000', txt: 'articaïne 4 % adrénalinée au 1/200 000' },
    { v: 'lido80', t: 'Lidocaïne 2 % · adrénaline 1/80 000', txt: 'lidocaïne 2 % adrénalinée au 1/80 000' },
    { v: 'mepi', t: 'Mépivacaïne 3 % sans vasoconstricteur', txt: 'mépivacaïne 3 % sans vasoconstricteur' },
    { v: 'autre', t: 'Autre', txt: '' },
  ];

  /* ---------- Faces d'une restauration ---------- */
  const FACES = [['M', 'mésiale'], ['O', 'occlusale'], ['D', 'distale'], ['V', 'vestibulaire'], ['L', 'linguale ou palatine']];
  // « MOD », « OP » : le code seul (P pour une face palatine au maxillaire)
  const facesDent = (d, f) => {
    f = f || []; if (!f.length) return '';
    const maxi = d && [1, 2, 5, 6].includes(Math.floor(d / 10));
    return FACES.filter(([k]) => f.includes(k)).map(([k]) => k === 'L' ? (maxi ? 'P' : 'L') : k).join('');
  };
  const facesTxt = s => facesDent(s.dents[0], s.pd(s.dents[0], 'faces'));
  const tempDents = s => s.dents.some(d => d >= 50);   // au moins une dent temporaire (51 à 85)

  /* ---------- Plusieurs dents : réponses propres à chaque dent, regroupées dans le texte ---------- */
  const minus = p => /^[A-ZÀ-Ý][a-zà-ÿ’']/.test(p) ? p.charAt(0).toLowerCase() + p.slice(1) : p;
  const lst = D => liste(D.map(String));
  const deLa = D => `${D.length > 1 ? 'des' : 'de la'} ${lst(D)}`;
  // valeur d'un champ pour chaque dent (la valeur par défaut tant qu'aucune dent n'est choisie)
  const vals = (s, id) => s.n ? s.dents.map(d => s.pd(d, id)) : [s.pd(null, id)];
  // dents regroupées par réponse : [{ v, D: [11, 21] }, …]
  const groupes = (s, f) => {
    const m = new Map();
    s.dents.forEach(d => { const v = typeof f === 'function' ? f(d) : s.pd(d, f), k = JSON.stringify(v); if (!m.has(k)) m.set(k, { v, D: [] }); m.get(k).D.push(d); });
    return [...m.values()];
  };
  // une phrase par groupe (« 11 et 21 : … ») ; une seule, sans numéro, quand toutes les dents ont la même réponse
  const parGroupe = (s, f, phrase) => {
    const G = groupes(s, f);
    if (G.length <= 1) return [phrase(G.length ? G[0].v : (typeof f === 'function' ? f(null) : s.pd(null, f)), s.dents)];
    return G.map(g => { const p = phrase(g.v, g.D); return p ? `${lst(g.D)} : ${minus(p)}` : ''; });
  };
  // dents concernées par un geste (coiffage, dépose, séparation…) : citées seulement si l'acte porte sur plusieurs dents
  const dentsGeste = (s, id) => s.n > 1 ? s.od(id, true) : [];
  const laO = (s, id) => { const D = dentsGeste(s, id); return D.length ? ` ${deLa(D)}` : ''; };
  const enO = (s, id) => { const D = dentsGeste(s, id); return D.length ? ` en regard ${deLa(D)}` : ''; };
  const plO = (s, id) => { const D = dentsGeste(s, id); return D.length ? D.length > 1 : s.n > 1; };   // pluriel ?

  /* ---------- Gestes communs ---------- */
  const isolation = s => s.o('digue') ? 'Mise en place de la digue (champ opératoire étanche).' : 'Isolation relative (rouleaux de coton, aspiration).';
  const suturesTxt = s => {
    const n = Number(s.c('points')) || 0, fil = s.c('fil');
    return `Sutures${fil === 'resorbable' ? ' au fil résorbable' : fil === 'non' ? ' au fil non résorbable' : ''}${n ? ` (${n} point${n > 1 ? 's' : ''})` : ''}.`;
  };
  const CHAMPS_SUTURES = [
    { id: 'fil', t: 'Fil de suture', type: 'un', apres: 'sutures', si: s => s.o('sutures'), options: [['resorbable', 'Résorbable'], ['non', 'Non résorbable']], defaut: 'resorbable' },
    { id: 'points', t: 'Nombre de points', type: 'nombre', apres: 'sutures', si: s => s.o('sutures'), min: 1, max: 20 },
  ];
  const IRRIGANTS = [['naocl25', 'NaOCl 2,5 %'], ['naocl3', 'NaOCl 3 %'], ['naocl5', 'NaOCl 5,25 %']];
  const irrigTxt = s => ({ naocl25: '2,5 %', naocl3: '3 %', naocl5: '5,25 %' })[s.c('irrigation')] || '';
  const RESTAU_ENDO = [['provisoire', 'Obturation coronaire provisoire'], ['composite', 'Restauration coronaire au composite'], ['rcr', 'Provisoire, reconstitution corono-radiculaire prévue']];
  const restauEndo = s => ({ provisoire: 'Obturation coronaire provisoire étanche.', composite: 'Restauration coronaire définitive au composite (collage).', rcr: 'Obturation coronaire provisoire étanche, en attente de la reconstitution corono-radiculaire.' })[s.c('restauration')] || 'Obturation coronaire provisoire étanche.';

  /* Endodontie (traitement initial ou retraitement) : étapes partagées */
  const DIAG_ENDO = { pulpite: 'pulpite irréversible (biopulpectomie)', necrose: 'nécrose pulpaire', pa: 'parodontite apicale' };
  const canauxTxt = n => n ? (String(n) === '1' ? '1 canal' : `${n} canaux`) : '';
  const sansPoint = t => String(t || '').trim().replace(/[.\s]+$/, '');
  const seanceTxt = s => s.c('seance') === 'debut' ? ' (1re séance)' : s.c('seance') === 'fin' ? ' (séance d’obturation)' : '';
  function etapesEndo(s, retraitement) {
    const e = [], seance = s.c('seance') || 'complete', fin = seance === 'fin', debut = seance === 'debut', pl = s.n > 1;
    if (s.o('radio_pre')) e.push(`Radiographie pré-opératoire ${la(s)}.`);
    if (fin) e.push(pl ? 'Dépose des obturations provisoires et de la médication intracanalaire.' : 'Dépose de l’obturation provisoire et de la médication intracanalaire.');
    else {
      if (retraitement) {
        e.push(pl ? 'Dépose des restaurations coronaires.' : 'Dépose de la restauration coronaire.');
        if (s.o('depose_tenon')) e.push(`Dépose ${plO(s, 'depose_tenon') ? 'des tenons ou des reconstitutions corono-radiculaires' : 'du tenon ou de la reconstitution corono-radiculaire'}${laO(s, 'depose_tenon')}.`);
      } else e.push(`Éviction du tissu carieux${s.o('depose') ? ` et dépose des restaurations${laO(s, 'depose')}` : ''}.`);
      if (s.o('rcpe')) e.push(`Reconstitution coronaire pré-endodontique (RCPE)${laO(s, 'rcpe')} pour assurer l’étanchéité du champ et la rétention de l’irrigant.`);
    }
    e.push('Mise en place de la digue (champ opératoire étanche).');
    if (s.o('microscope')) e.push('Travail sous aides optiques.');
    if (!fin) {
      // nombre de canaux : « 3 canaux » pour une dent, « 36 : 3 canaux, 37 : 2 canaux » pour plusieurs
      const can = pl ? s.dents.filter(d => s.pd(d, 'canaux')).map(d => `${d} : ${canauxTxt(s.pd(d, 'canaux'))}`).join(', ') : canauxTxt(s.pd(s.dents[0], 'canaux'));
      if (retraitement) {
        e.push(`Accès à l’obturation canalaire${can ? ` (${can})` : ''}.`);
        e.push(`Désobturation canalaire aux instruments de retraitement${s.o('solvant') ? ', avec solvant de la gutta-percha' : ''}${s.o('ultrasons') ? ' et aux inserts ultrasonores' : ''}.`);
        if (s.o('instrument')) { const D = dentsGeste(s, 'instrument'); e.push(`Retrait ou contournement (by-pass) d’un instrument fracturé${D.length ? ` dans ${D.length > 1 ? 'les' : 'la'} ${lst(D)}` : ''}.`); }
      } else {
        const n = s.pd(s.dents[0], 'canaux');
        e.push(pl ? `Cavités d’accès et localisation des canaux${can ? ` (${can})` : ''}.` : `Cavité d’accès et localisation de${n ? ` ${String(n) === '1' ? 'l’unique canal' : `${n} canaux`}` : 's canaux'}.`);
        e.push('Cathétérisme et perméabilisation des canaux.');
      }
      const moyens = `${s.o('localisateur') ? ' au localisateur d’apex' : ''}${s.o('radio_lt') ? `${s.o('localisateur') ? ' et' : ''} à la radiographie` : ''}`;
      if (pl) {
        const lt = s.dents.filter(d => sansPoint(s.pd(d, 'lt'))).map(d => `${d} : ${sansPoint(s.pd(d, 'lt'))}`).join(' ; ');
        e.push(`Détermination des longueurs de travail${moyens}${lt ? ` (${lt})` : ''}.`);
      } else {
        const lt = sansPoint(s.pd(s.dents[0], 'lt'));
        e.push(`Détermination de la longueur de travail${moyens}${lt ? ` : ${lt}` : ''}.`);
      }
      e.push(`Mise en forme canalaire ${({ rotation: 'en rotation continue (instruments NiTi)', reciprocite: 'en réciprocité', manuelle: 'aux instruments manuels' })[s.c('instrumentation')] || 'en rotation continue (instruments NiTi)'}.`);
    }
    e.push(`Irrigation abondante à l’hypochlorite de sodium${irrigTxt(s) ? ` ${irrigTxt(s)}` : ''}${s.o('activation') ? ', avec activation' : ''}.`);
    if (s.o('edta') && !debut) e.push('Rinçage final à l’EDTA 17 % puis à l’hypochlorite de sodium.');
    e.push('Séchage des canaux aux pointes de papier.');
    if (debut) {
      e.push('Médication intracanalaire à l’hydroxyde de calcium.');
      e.push(pl ? 'Obturations coronaires provisoires étanches.' : 'Obturation coronaire provisoire étanche.');
    } else {
      if (s.o('radio_cone')) e.push('Essayage des maîtres-cônes et radiographie de contrôle.');
      e.push(`Obturation canalaire à la gutta-percha et au ciment de scellement ${({ lat: 'par condensation latérale à froid', vert: 'par compactage vertical à chaud', mono: 'par technique monocône avec ciment biocéramique', thermo: 'à la gutta thermoplastifiée sur tuteur' })[s.c('obturation')] || 'par condensation latérale à froid'}.`);
      e.push(restauEndo(s));
    }
    if (s.o('occlusion')) e.push('Mise en sous-occlusion.');
    if (s.o('radio_post') && !debut) e.push('Radiographie de contrôle post-opératoire.');
    return e;
  }
  // propre à chaque dent : diagnostic, nombre de canaux, longueurs de travail
  const PARDENT_ENDO = (retraitement) => [
    ...(retraitement ? [] : [{ id: 'diag', t: 'Diagnostic', type: 'un', options: [['pulpite', 'Pulpite irréversible'], ['necrose', 'Nécrose pulpaire'], ['pa', 'Parodontite apicale']], defaut: 'pulpite' }]),
    { id: 'canaux', t: 'Nombre de canaux', type: 'un', propre: true, options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], si: s => s.c('seance') !== 'fin' },
    { id: 'lt', t: 'Longueurs de travail (facultatif)', type: 'texte', ph: 'ex. MV 20, ML 20,5, D 21 mm', si: s => s.c('seance') !== 'fin' },
  ];
  const CHAMPS_ENDO = [
    { id: 'seance', t: 'Séance', type: 'un', avant: true, options: [['complete', 'Traitement complet'], ['debut', '1re séance (hydroxyde de calcium)'], ['fin', 'Séance d’obturation']], defaut: 'complete' },
    { id: 'instrumentation', t: 'Instrumentation', type: 'un', options: [['rotation', 'Rotation continue'], ['reciprocite', 'Réciprocité'], ['manuelle', 'Manuelle']], defaut: 'rotation', si: s => s.c('seance') !== 'fin' },
    { id: 'irrigation', t: 'Irrigant', type: 'un', options: IRRIGANTS, defaut: 'naocl3' },
    { id: 'obturation', t: 'Obturation canalaire', type: 'un', options: [['lat', 'Condensation latérale'], ['vert', 'Compactage vertical à chaud'], ['mono', 'Monocône biocéramique'], ['thermo', 'Gutta sur tuteur']], defaut: 'lat', si: s => s.c('seance') !== 'debut' },
    { id: 'restauration', t: 'Fin de séance', type: 'un', options: RESTAU_ENDO, defaut: 'provisoire', si: s => s.c('seance') !== 'debut' },
  ];
  const OPTIONS_ENDO = (retraitement) => [
    { id: 'radio_pre', t: 'Radiographie pré-opératoire', defaut: true },
    ...(retraitement ? [
      { id: 'depose_tenon', t: 'Dépose d’un tenon ou d’une reconstitution corono-radiculaire', dents: true },
      { id: 'solvant', t: 'Solvant de la gutta-percha' },
      { id: 'ultrasons', t: 'Inserts ultrasonores' },
      { id: 'instrument', t: 'Instrument fracturé retiré ou contourné', dents: true },
    ] : [
      { id: 'depose', t: 'Dépose d’anciennes restaurations', dents: true },
    ]),
    { id: 'rcpe', t: 'Reconstitution coronaire pré-endodontique (RCPE)', dents: true },
    { id: 'microscope', t: 'Aides optiques (microscope, loupes)' },
    { id: 'localisateur', t: 'Localisateur d’apex', defaut: true },
    { id: 'radio_lt', t: 'Radiographie de longueur de travail' },
    { id: 'activation', t: 'Activation de l’irrigation' },
    { id: 'edta', t: 'Rinçage final à l’EDTA 17 %', defaut: true },
    { id: 'radio_cone', t: 'Radiographie au maître-cône' },
    { id: 'occlusion', t: 'Mise en sous-occlusion' },
    { id: 'radio_post', t: 'Radiographie post-opératoire', defaut: true },
  ];
  const RESTAU_TEMP = { cpp: 'Restauration par couronne pédodontique préformée scellée au CVI.', cvi: 'Restauration au CVI.', composite: 'Restauration au composite.', aucune: '' };
  const pulpotomie = g => g === 'partielle' || g === 'pulpotomie';
  const horsArcade = s => s.dents.filter(d => s.pd(d, 'situation') !== 'arcade');
  const MAT_COUR = { ccm: 'céramo-métallique', zircone: 'en zircone', disilicate: 'en disilicate de lithium', metal: 'métallique' };

  /* ---------- Catalogue ---------- */
  const ACTES = [
    /* ===== Examens et prévention ===== */
    { id: 'bilan', g: 'Examens et prévention', t: 'Consultation, bilan bucco-dentaire', mots: 'examen bilan premiere consultation controle devis', dents: 'aucune', anesth: false, motif: null, coder: 'consultation',
      titre: () => 'Consultation et bilan bucco-dentaire',
      champs: [
        { id: 'motif', t: 'Motif de consultation (facultatif)', type: 'texte', ph: 'ex. bilan annuel, gêne à la mastication' },
        { id: 'devis_actes', t: 'Actes du devis (facultatif)', type: 'texte', apres: 'devis', si: s => s.o('devis'), ph: 'ex. couronne zircone sur la 36, composite sur la 24' },
      ],
      options: [
        { id: 'pano', t: 'Radiographie panoramique' }, { id: 'retro', t: 'Radiographies rétro-alvéolaires' }, { id: 'bitewings', t: 'Clichés rétro-coronaires (bitewings)' },
        { id: 'charting', t: 'Sondage et charting parodontal' }, { id: 'photos', t: 'Photographies' },
        { id: 'plan', t: 'Plan de traitement présenté', defaut: true }, { id: 'devis', t: 'Devis remis' }, { id: 'hygiene', t: 'Conseils d’hygiène bucco-dentaire', defaut: true },
      ],
      etapes: s => {
        const devis = sansPoint(s.c('devis_actes'));
        return [
          s.c('motif') ? `Motif de consultation : ${s.c('motif')}.` : '',
          'Anamnèse et mise à jour du questionnaire médical.',
          'Examen exobuccal (téguments, articulations temporo-mandibulaires, aires ganglionnaires).',
          'Examen endobuccal : muqueuses, parodonte, dents et occlusion.',
          s.o('charting') && 'Sondage parodontal et charting.',
          s.o('pano') && 'Radiographie panoramique réalisée et interprétée.',
          s.o('retro') && 'Radiographies rétro-alvéolaires réalisées et interprétées.',
          s.o('bitewings') && 'Clichés rétro-coronaires (bitewings) réalisés et interprétés.',
          s.o('photos') && 'Photographies endobuccales.',
          'Diagnostic expliqué au patient.',
          s.o('plan') && 'Plan de traitement présenté et expliqué, avec ses alternatives.',
          s.o('devis') && (devis ? `Devis remis au patient : ${minus(devis)}.` : 'Devis remis au patient.'),
          s.o('hygiene') && 'Conseils d’hygiène bucco-dentaire adaptés.',
        ];
      } },
    { id: 'urgence', g: 'Examens et prévention', t: 'Consultation d’urgence (douleur)', mots: 'urgence douleur rage de dent diagnostic', dents: 'plusieurs', dentsOptionnelles: true, anesth: false, motif: null, coder: 'consultation',
      titre: s => `Consultation d’urgence${s.n ? ` (${s.dt})` : ''}`,
      champs: [{ id: 'diag', t: 'Diagnostic retenu', type: 'texte', ph: 'ex. pulpite irréversible de la 36' }],
      options: [
        { id: 'froid', t: 'Test de sensibilité au froid', defaut: true }, { id: 'percussion', t: 'Tests de percussion', defaut: true },
        { id: 'palpation', t: 'Palpation vestibulaire' }, { id: 'sondage', t: 'Sondage parodontal' }, { id: 'mobilite', t: 'Test de mobilité' },
        { id: 'retro', t: 'Radiographie rétro-alvéolaire', defaut: true },
      ],
      etapes: s => [
        'Anamnèse de la douleur (siège, type, durée, facteurs déclenchants et calmants).',
        'Examen exobuccal et endobuccal.',
        s.o('froid') && `Test de sensibilité pulpaire au froid${s.n ? ` ${la(s)} et des dents adjacentes` : ''}.`,
        s.o('percussion') && 'Tests de percussion axiale et latérale.',
        s.o('palpation') && 'Palpation vestibulaire.',
        s.o('sondage') && 'Sondage parodontal.',
        s.o('mobilite') && 'Test de mobilité.',
        s.o('retro') && `Radiographie rétro-alvéolaire${s.n ? ` ${la(s)}` : ''} réalisée et interprétée.`,
        s.c('diag') ? `Diagnostic retenu : ${s.c('diag')}.` : 'Diagnostic posé.',
        'Diagnostic et conduite à tenir expliqués au patient.',
      ] },
    { id: 'detartrage', g: 'Examens et prévention', t: 'Détartrage et polissage', mots: 'detartrage tartre polissage hygiene prophylaxie', dents: 'zone', anesth: 'facultative', motif: 'detartrage', coder: 'detartrage',
      titre: s => { const z = s.c('zone'), t = Array.isArray(z) ? liste(z) : (z || ''); return `Détartrage et polissage${t ? ` (${t.toLowerCase()})` : ''}`; },
      champs: [{ id: 'zone', t: 'Zone', type: 'un', options: [['Bouche entière', 'Bouche entière'], ['Maxillaire', 'Maxillaire'], ['Mandibule', 'Mandibule']], defaut: 'Bouche entière' }],
      options: [
        { id: 'revelateur', t: 'Révélateur de plaque' }, { id: 'aero', t: 'Aéropolissage' }, { id: 'polissage', t: 'Polissage', defaut: true },
        { id: 'fluor', t: 'Vernis fluoré' }, { id: 'chx', t: 'Irrigation à la chlorhexidine' }, { id: 'ehb', t: 'Enseignement de l’hygiène', defaut: true },
      ],
      etapes: s => [
        s.o('revelateur') && 'Révélation de la plaque dentaire.',
        'Détartrage supra- et sous-gingival aux inserts ultrasonores sous irrigation.',
        s.o('chx') && 'Irrigation à la chlorhexidine.',
        s.o('aero') && 'Aéropolissage.',
        s.o('polissage') && 'Polissage aux cupules et à la pâte prophylactique.',
        'Contrôle de l’absence de tartre résiduel.',
        s.o('fluor') && 'Application d’un vernis fluoré.',
        s.o('ehb') && 'Enseignement de l’hygiène bucco-dentaire (technique de brossage, brossettes interdentaires).',
      ] },
    { id: 'scellement', g: 'Examens et prévention', t: 'Scellement de sillons', mots: 'sealant sillons prevention enfant cvi equia forte', dents: 'plusieurs', anesth: false, motif: 'soins', coder: 'sillons',
      // matériau propre à chaque dent : résine composite, ou CVI eQuia Forte appliqué au doigt enduit de vaseline ou de beurre de cacao
      parDent: [{ id: 'materiau', t: 'Matériau', type: 'un', options: [['composite', 'Résine composite'], ['cvi', 'CVI eQuia Forte']], defaut: 'composite' }],
      aideSansDent: 'Choisis les dents : tu préciseras ensuite le matériau de chacune (résine composite ou CVI eQuia Forte).',
      titre: s => `Scellement des sillons ${la(s)}${s.n && vals(s, 'materiau').every(m => m === 'cvi') ? ' au CVI' : ''}`,
      champs: [{ id: 'protection', t: 'CVI appliqué avec', type: 'un', si: s => vals(s, 'materiau').includes('cvi'), options: [['vaseline', 'Vaseline'], ['cacao', 'Beurre de cacao']], defaut: 'vaseline' }],
      options: [{ id: 'fluor', t: 'Vernis fluoré' }],
      etapes: s => {
        const avec = s.c('protection') === 'cacao' ? 'de beurre de cacao' : 'de vaseline';
        const seul = { composite: ['Mordançage à l’acide orthophosphorique 37 % (30 secondes), rinçage et séchage.', 'Application de la résine de scellement, sans bulle.', 'Photopolymérisation.'],
          cvi: [`Application du CVI eQuia Forte (CVI autopolymérisable) dans les sillons, pressé au doigt enduit ${avec}.`] };
        const ligne = { composite: 'mordançage à l’acide orthophosphorique 37 % (30 secondes), rinçage et séchage, puis résine de scellement appliquée sans bulle et photopolymérisée.',
          cvi: `CVI eQuia Forte (CVI autopolymérisable) appliqué dans les sillons, pressé au doigt enduit ${avec}.` };
        const G = groupes(s, 'materiau');
        return [
          'Nettoyage des sillons par déplaquage, rinçage.',
          'Isolation relative (rouleaux de coton, aspiration).',
          ...(G.length > 1 ? G.map(g => `${lst(g.D)} : ${ligne[g.v] || ligne.composite}`) : seul[vals(s, 'materiau')[0]] || seul.composite),
          'Contrôle de la rétention à la sonde et de l’occlusion.',
          s.o('fluor') && 'Application d’un vernis fluoré sur les autres faces.',
        ];
      } },
    { id: 'fluoration', g: 'Examens et prévention', t: 'Fluoration (vernis fluoré)', mots: 'fluor fluoration vernis fluore gel topique prevention carie', dents: 'aucune', anesth: false, motif: null, coder: 'fluor',
      titre: s => { const z = s.c('zone'); return `Fluoration : application ${s.c('produit') === 'gel' ? 'd’un gel fluoré en gouttière' : 'd’un vernis fluoré'}${z && z !== 'Bouche entière' ? ` (${String(z).toLowerCase()})` : ''}`; },
      champs: [
        { id: 'produit', t: 'Produit', type: 'un', options: [['vernis', 'Vernis fluoré 22 600 ppm'], ['gel', 'Gel fluoré en gouttière']], defaut: 'vernis' },
        { id: 'zone', t: 'Zone', type: 'un', options: [['Bouche entière', 'Bouche entière'], ['Maxillaire', 'Maxillaire'], ['Mandibule', 'Mandibule']], defaut: 'Bouche entière' },
      ],
      options: [{ id: 'nettoyage', t: 'Nettoyage préalable des surfaces', defaut: true }, { id: 'consignes', t: 'Consignes données au patient', d: 'Ni manger ni boire pendant 30 minutes', defaut: true }],
      etapes: s => {
        const z = s.c('zone'), gel = s.c('produit') === 'gel';
        const ou = z === 'Maxillaire' ? ' des dents maxillaires' : z === 'Mandibule' ? ' des dents mandibulaires' : ' des dents';
        return [
          s.o('nettoyage') && 'Nettoyage des surfaces dentaires (élimination de la plaque).',
          'Isolation relative et séchage des surfaces.',
          gel ? `Application d’un gel fluoré en gouttière${z === 'Maxillaire' ? ' maxillaire' : z === 'Mandibule' ? ' mandibulaire' : ''} pendant 4 minutes, aspiration des excès.` : `Application au pinceau d’un vernis fluoré à 22 600 ppm sur toutes les faces${ou}.`,
          s.o('consignes') && (gel ? 'Consignes : ni manger, ni boire, ni rincer pendant 30 minutes.' : 'Consignes : ni manger ni boire pendant 30 minutes, pas de brossage avant le lendemain.'),
        ];
      } },

    /* ===== Soins conservateurs ===== */
    { id: 'composite', g: 'Soins conservateurs', t: 'Restauration coronaire (composite, CVI)', mots: 'obturation carie composite cvi amalgame plombage restauration coiffage', dents: 'plusieurs', anesth: true, coder: 'faces',
      motif: s => s.o('coiffage_dir') ? 'endo_vitale' : 'soins',
      // chaque dent a ses faces et son matériau ; le système adhésif est demandé une seule fois
      parDent: [
        { id: 'faces', t: 'Faces', type: 'multi', options: FACES.map(([k]) => [k, k === 'L' ? 'L / P' : k]), requis: true },
        { id: 'materiau', t: 'Matériau', type: 'un', options: [['composite', 'Composite'], ['cvi', 'CVI'], ['cvimar', 'CVI-MAR'], ['amalgame', 'Amalgame']], defaut: 'composite' },
      ],
      aideParDent: 'M mésiale · O occlusale · D distale · V vestibulaire · L/P linguale ou palatine',
      aideSansDent: 'Choisis les dents : tu préciseras ensuite les faces et le matériau de chacune.',
      titre: s => {
        const mats = [...new Set(s.dents.map(d => s.pd(d, 'materiau')))];
        const au = m => ({ composite: 'au composite', cvi: 'au CVI', cvimar: 'au CVI modifié par adjonction de résine', amalgame: 'à l’amalgame' })[m] || '';
        if (s.n <= 1) return `Restauration ${au(mats[0])} de la ${s.dt}${facesTxt(s) ? `, cavité ${facesTxt(s)}` : ''}`;
        return `Restaurations ${mats.length === 1 ? au(mats[0]) : 'coronaires'} des ${s.dt}`;
      },
      champs: [
        { id: 'adhesif', t: 'Système adhésif', type: 'un', si: s => s.dents.some(d => s.pd(d, 'materiau') === 'composite'), options: [['mr3', 'M&R 3 temps'], ['mr2', 'M&R 2 temps'], ['sam', 'Auto-mordançant'], ['universel', 'Universel']], defaut: 'universel' },
      ],
      // dents : les dents concernées se cochent sous le geste (sauf digue et matrice)
      options: [
        { id: 'digue', t: 'Digue', defaut: true }, { id: 'depose', t: 'Dépose d’une ancienne restauration', dents: true },
        { id: 'coiffage_ind', t: 'Coiffage pulpaire indirect', d: 'Fond de cavité au silicate tricalcique ou à l’hydroxyde de calcium', dents: true },
        { id: 'coiffage_dir', t: 'Coiffage pulpaire direct', d: 'Exposition pulpaire', dents: true },
        { id: 'matrice', t: 'Matrice et coin interdentaire', defaut: s => s.dents.some(d => (s.pd(d, 'faces') || []).some(f => f === 'M' || f === 'D')) },
        { id: 'radio_post', t: 'Radiographie de contrôle', dents: true },
      ],
      etapes: s => {
        const proximal = s.dents.some(d => (s.pd(d, 'faces') || []).some(x => x === 'M' || x === 'D'));
        const adhesif = ({ mr3: 'Mordançage à l’acide orthophosphorique 37 % (émail 30 s, dentine 15 s), rinçage, séchage ; application du primaire puis de l’adhésif, photopolymérisation.',
          mr2: 'Mordançage à l’acide orthophosphorique 37 %, rinçage, séchage ; application de l’adhésif, photopolymérisation.',
          sam: 'Application du système adhésif auto-mordançant, photopolymérisation.',
          universel: 'Application de l’adhésif universel (mordançage sélectif de l’émail), photopolymérisation.' })[s.c('adhesif') || 'universel'];
        const conditionnement = 'Conditionnement de la dentine à l’acide polyacrylique, rinçage.';
        let coeur;
        if (s.n <= 1) {
          const m = s.pd(s.dents[0], 'materiau') || 'composite';
          coeur = m === 'composite' ? [adhesif, 'Restauration au composite par incréments de 2 mm au plus, photopolymérisation de chaque incrément.']
            : m === 'amalgame' ? ['Condensation de l’amalgame, brunissage et sculpture.']
            : [conditionnement, `Mise en place du ${m === 'cvimar' ? 'CVI modifié par adjonction de résine, photopolymérisation' : 'CVI, protection par un vernis'}.`];
        } else {
          // dents réunies par matériau : « 11 (MO) et 21 (D) : … », le protocole une seule fois
          const proto = { composite: `${minus(adhesif).replace(/\.$/, '')}, puis restauration au composite par incréments de 2 mm au plus, photopolymérisation de chaque incrément.`,
            cvi: 'conditionnement de la dentine à l’acide polyacrylique, rinçage, puis restauration au CVI, protégé par un vernis.',
            cvimar: 'conditionnement de la dentine à l’acide polyacrylique, rinçage, puis restauration au CVI modifié par adjonction de résine, photopolymérisé.',
            amalgame: 'restauration à l’amalgame, condensé, bruni et sculpté.' };
          coeur = groupes(s, 'materiau').map(g => `${liste(g.D.map(d => { const f = facesDent(d, s.pd(d, 'faces')); return f ? `${d} (${f})` : String(d); }))} : ${proto[g.v] || proto.composite}`);
        }
        return [
          isolation(s),
          s.o('depose') && `Dépose ${plO(s, 'depose') ? 'des anciennes restaurations' : 'de l’ancienne restauration'}${laO(s, 'depose')}.`,
          s.n > 1 ? 'Éviction du tissu carieux et mise en forme des cavités.' : `Éviction du tissu carieux et mise en forme de la cavité${facesTxt(s) ? ` ${facesTxt(s)}` : ''}.`,
          s.o('coiffage_dir') && `Coiffage pulpaire direct${laO(s, 'coiffage_dir')} au silicate tricalcique après hémostase.`,
          s.o('coiffage_ind') && `Coiffage pulpaire indirect${laO(s, 'coiffage_ind')} (fond de cavité au silicate tricalcique ou à l’hydroxyde de calcium).`,
          s.o('matrice') && 'Mise en place d’une matrice et d’un coin interdentaire.',
          ...coeur,
          'Finitions et polissage.',
          proximal && 'Contrôle des points de contact au fil dentaire.',
          'Contrôle et réglage de l’occlusion au papier à articuler.',
          s.o('radio_post') && `Radiographie de contrôle${laO(s, 'radio_post')}.`,
        ];
      } },
    { id: 'inlay', g: 'Soins conservateurs', t: 'Inlay, onlay, overlay', mots: 'inlay onlay overlay restauration indirecte collage ceramique', dents: 'plusieurs', anesth: true, motif: 'soins', coder: 'inlay',
      parDent: [
        { id: 'type', t: 'Type', type: 'un', options: [['inlay', 'Inlay'], ['onlay', 'Onlay'], ['overlay', 'Overlay']], defaut: 'onlay' },
        { id: 'materiau', t: 'Matériau', type: 'un', options: [['ceramique', 'Céramique'], ['composite', 'Composite']], defaut: 'ceramique' },
      ],
      aideSansDent: 'Choisis les dents : tu préciseras ensuite le type et le matériau de chacune.',
      titre: s => {
        const col = s.c('seance') === 'collage' ? 'Collage' : 'Préparation';
        const G = groupes(s, d => `${s.pd(d, 'type')}|${s.pd(d, 'materiau')}`);
        const [t, m] = (G.length ? G[0].v : `${s.pd(null, 'type')}|${s.pd(null, 'materiau')}`).split('|');
        const mat = ({ ceramique: 'céramique', composite: 'composite' })[m] || '';
        if (s.n <= 1) return `${col} d’un ${t} ${mat} sur la ${s.dt}`;
        if (G.length === 1) return `${col} d’${t}s ${mat} sur les ${s.dt}`;
        return `${col} de restaurations partielles collées sur les ${s.dt}`;
      },
      champs: [
        { id: 'seance', t: 'Séance', type: 'un', avant: true, options: [['prep', 'Préparation et empreinte'], ['collage', 'Collage']], defaut: 'prep' },
        { id: 'empreinte', t: 'Empreinte', type: 'un', si: s => s.c('seance') !== 'collage', options: [['optique', 'Optique'], ['silicone', 'Silicones']], defaut: 'optique' },
      ],
      options: [{ id: 'digue', t: 'Digue', defaut: s => s.c('seance') === 'collage' }, { id: 'ids', t: 'Scellement dentinaire immédiat (IDS)', dents: true }, { id: 'teinte', t: 'Relevé de la teinte', defaut: s => s.c('seance') !== 'collage' }, { id: 'provisoire', t: 'Restauration provisoire', defaut: s => s.c('seance') !== 'collage' }],
      etapes: s => {
        const pl = s.n > 1, G = groupes(s, d => `${s.pd(d, 'type')}|${s.pd(d, 'materiau')}`);
        if (s.c('seance') === 'collage') return [
          pl ? 'Dépose des restaurations provisoires et nettoyage des préparations.' : 'Dépose de la restauration provisoire et nettoyage de la préparation.',
          'Essayage : adaptation, points de contact, teinte.',
          isolation(s),
          'Traitement de l’intrados selon le matériau (mordançage, silanisation) et de la préparation (protocole adhésif).',
          'Collage à la résine composite de collage, élimination des excès, photopolymérisation.',
          'Finitions et polissage des joints.',
          'Contrôle des points de contact et réglage de l’occlusion.',
        ];
        const t0 = s.pd(s.dents[0], 'type') || 'onlay';
        return [
          s.o('teinte') && 'Relevé de la teinte.',
          'Éviction du tissu carieux et dépose des anciennes restaurations.',
          ...(G.length > 1 ? G.map(g => { const [t, m] = g.v.split('|'); return `${lst(g.D)} : préparation pour ${t} ${({ ceramique: 'céramique', composite: 'composite' })[m] || ''}.`.replace(' .', '.'); })
            : [pl ? `Préparations pour ${t0}s.` : `Préparation pour ${t0}.`]),
          s.o('ids') && `Scellement dentinaire immédiat (IDS)${laO(s, 'ids')}.`,
          s.c('empreinte') === 'silicone' ? 'Empreinte aux silicones et empreinte de l’arcade antagoniste.' : `Empreinte optique ${pl ? 'des préparations' : 'de la préparation'}, de l’arcade antagoniste et de l’occlusion.`,
          s.o('provisoire') && (pl ? 'Restaurations provisoires.' : 'Restauration provisoire.'),
        ];
      } },

    /* ===== Endodontie ===== */
    { id: 'endo', g: 'Endodontie', t: 'Traitement endodontique', mots: 'endo canal devitalisation pulpectomie biopulpectomie necrose rcpe', dents: 'plusieurs', anesth: true, coder: 'endodont',
      motif: s => vals(s, 'diag').every(v => v === 'pulpite') ? 'endo_vitale' : 'endo',
      titre: s => `Traitement endodontique ${la(s)}${seanceTxt(s)}`,
      diag: s => { const G = groupes(s, 'diag'); return G.length > 1 ? G.map(g => `${DIAG_ENDO[g.v] || ''} ${deLa(g.D)}`).join(', ') : DIAG_ENDO[vals(s, 'diag')[0]] || ''; },
      parDent: PARDENT_ENDO(false), aideSansDent: 'Choisis les dents : tu préciseras ensuite le diagnostic et le nombre de canaux de chacune.',
      champs: CHAMPS_ENDO, options: OPTIONS_ENDO(false), etapes: s => etapesEndo(s, false) },
    { id: 'retraitement', g: 'Endodontie', t: 'Retraitement endodontique', mots: 'retraitement reprise endo desobturation', dents: 'plusieurs', anesth: true, motif: 'endo', coder: 'endodont',
      titre: s => `Retraitement endodontique ${la(s)}${seanceTxt(s)}`,
      parDent: PARDENT_ENDO(true), aideSansDent: 'Choisis les dents : tu préciseras ensuite le nombre de canaux de chacune.',
      champs: CHAMPS_ENDO, options: OPTIONS_ENDO(true), etapes: s => etapesEndo(s, true) },
    { id: 'pulpo_urg', g: 'Endodontie', t: 'Pulpectomie ou pulpotomie d’urgence', mots: 'urgence pulpite pulpotomie partielle totale pulpectomie coiffage dent permanente', dents: 'plusieurs', anesth: true, motif: 'endo_vitale', coder: 'endodont',
      parDent: [{ id: 'geste', t: 'Geste', type: 'un', options: [['pulpectomie', 'Pulpectomie'], ['partielle', 'Pulpotomie partielle'], ['pulpotomie', 'Pulpotomie totale']], defaut: 'pulpectomie' }],
      aideSansDent: 'Choisis les dents : tu préciseras ensuite le geste réalisé sur chacune.',
      titre: s => {
        const G = groupes(s, 'geste');
        if (G.length > 1) return `Traitement pulpaire d’urgence ${la(s)}`;
        return `${({ pulpectomie: 'Pulpectomie', partielle: 'Pulpotomie partielle', pulpotomie: 'Pulpotomie totale' })[vals(s, 'geste')[0]] || 'Pulpectomie'} d’urgence ${la(s)}`;
      },
      champs: [{ id: 'irrigation', t: 'Irrigant', type: 'un', options: IRRIGANTS, defaut: 'naocl3' }],
      options: [
        { id: 'radio_pre', t: 'Radiographie pré-opératoire', defaut: true },
        // proposé dès qu'une pulpotomie est faite ; les dents se choisissent parmi celles-là
        { id: 'coiffage', t: 'Coiffage pulpaire direct', d: 'Silicate tricalcique sur la pulpe restante', si: s => vals(s, 'geste').some(pulpotomie), dents: s => s.dents.filter(d => pulpotomie(s.pd(d, 'geste'))) },
        { id: 'hydroxyde', t: 'Hydroxyde de calcium', defaut: s => !s.o('coiffage') },
        { id: 'occlusion', t: 'Mise en sous-occlusion' },
      ],
      etapes: s => {
        const V = vals(s, 'geste'), tous = g => V.every(x => x === g);
        const geste = { pulpectomie: 'Ouverture de la chambre pulpaire, exérèse de la pulpe camérale et radiculaire, mise en forme initiale des canaux.',
          pulpotomie: 'Ouverture de la chambre pulpaire, exérèse de la pulpe camérale (pulpotomie totale) et hémostase des entrées canalaires.',
          partielle: 'Exérèse de la pulpe sur 2 à 3 mm au niveau de l’exposition (pulpotomie partielle) et hémostase.' };
        return [
          s.o('radio_pre') && `Radiographie pré-opératoire ${la(s)}.`,
          'Éviction du tissu carieux.',
          'Mise en place de la digue.',
          ...parGroupe(s, 'geste', g => geste[g] || geste.pulpectomie),
          `Irrigation à l’hypochlorite de sodium${irrigTxt(s) ? ` ${irrigTxt(s)}` : ''}.`,
          s.o('coiffage') && `Coiffage pulpaire direct${laO(s, 'coiffage')} au silicate tricalcique.`,
          s.o('hydroxyde') && (tous('pulpectomie') ? 'Médication intracanalaire à l’hydroxyde de calcium.' : tous('pulpotomie') ? 'Médication sur les entrées canalaires à l’hydroxyde de calcium.' : tous('partielle') ? 'Hydroxyde de calcium au contact de la pulpe.' : 'Médication à l’hydroxyde de calcium.'),
          s.n > 1 ? 'Obturations coronaires provisoires étanches.' : 'Obturation coronaire provisoire étanche.',
          s.o('occlusion') && 'Mise en sous-occlusion.',
        ];
      } },
    { id: 'chir_periapicale', g: 'Endodontie', t: 'Chirurgie endodontique (résection apicale)', mots: 'resection apicale apicectomie chirurgie periapicale', dents: 'plusieurs', anesth: true, motif: 'chir_periapicale', coder: 'apicale',
      titre: s => `Chirurgie endodontique (résection apicale) ${la(s)}`,
      champs: [...CHAMPS_SUTURES],
      options: [{ id: 'microscope', t: 'Aides optiques' }, { id: 'anapath', t: 'Envoi en anatomopathologie' }, { id: 'sutures', t: 'Sutures', defaut: true }, { id: 'radio_post', t: 'Radiographie post-opératoire', defaut: true }],
      etapes: s => {
        const pl = s.n > 1;
        return [
          'Incision et décollement d’un lambeau mucopériosté de pleine épaisseur.',
          'Ostéotomie d’accès à la fraise sous irrigation.',
          pl ? 'Curetage des lésions périapicales.' : 'Curetage de la lésion périapicale.',
          s.o('anapath') && 'Fixation de la pièce dans le formol et envoi en anatomopathologie.',
          pl ? 'Résection des apex (3 mm) perpendiculairement au grand axe des racines.' : 'Résection de l’apex (3 mm) perpendiculairement au grand axe de la racine.',
          `Préparation rétrograde aux inserts ultrasonores${s.o('microscope') ? ' sous aides optiques' : ''}.`,
          'Obturation rétrograde au ciment biocéramique (silicate tricalcique).',
          'Rinçage au sérum physiologique.',
          s.o('sutures') && suturesTxt(s),
          'Compression et hémostase.',
          s.o('radio_post') && 'Radiographie de contrôle post-opératoire.',
        ];
      } },

    /* ===== Pédodontie ===== */
    { id: 'pulpo_temp', g: 'Pédodontie', t: 'Pulpotomie de dent temporaire', mots: 'pulpotomie dent de lait temporaire enfant irm', dents: 'plusieurs', temp: true, anesth: true, motif: 'endo_temp', coder: 'pulpotomie',
      parDent: [
        { id: 'materiau', t: 'Matériau', type: 'un', options: [['biodentine', 'Silicate tricalcique'], ['mta', 'MTA'], ['zoe', 'Oxyde de zinc-eugénol'], ['irm', 'IRM']], defaut: 'biodentine' },
        // IRM foulé : il peut suffire, sans autre restauration
        { id: 'restauration', t: 'Restauration', type: 'un', options: [['cpp', 'Couronne préformée'], ['cvi', 'CVI'], ['composite', 'Composite'], ['aucune', 'Pas de restauration']], defaut: (s, d) => s.pd(d, 'materiau') === 'irm' ? 'aucune' : 'cpp' },
      ],
      aideSansDent: 'Choisis les dents : tu préciseras ensuite le matériau et la restauration de chacune.',
      titre: s => `Pulpotomie ${la(s)}`,
      champs: [],
      options: [{ id: 'radio_pre', t: 'Radiographie pré-opératoire', defaut: true }, { id: 'digue', t: 'Digue', defaut: true }, { id: 'radio_post', t: 'Radiographie post-opératoire' }],
      etapes: s => [
        s.o('radio_pre') && `Radiographie pré-opératoire ${la(s)}.`,
        isolation(s),
        'Éviction du tissu carieux.',
        'Ouverture de la chambre pulpaire.',
        'Exérèse de la pulpe camérale.',
        'Hémostase des entrées canalaires par compression (boulette de coton humide).',
        ...parGroupe(s, 'materiau', m => m === 'irm' ? 'IRM foulé dans la chambre pulpaire, sur les entrées canalaires.' : `Mise en place ${({ biodentine: 'du silicate tricalcique', mta: 'du MTA', zoe: 'de l’oxyde de zinc-eugénol' })[m] || 'du silicate tricalcique'} sur les entrées canalaires.`),
        ...parGroupe(s, 'restauration', r => RESTAU_TEMP[r] ?? RESTAU_TEMP.cpp),
        'Contrôle de l’occlusion.',
        s.o('radio_post') && 'Radiographie de contrôle.',
      ] },
    { id: 'pulpectomie_temp', g: 'Pédodontie', t: 'Pulpectomie de dent temporaire', mots: 'pulpectomie dent de lait temporaire enfant necrose', dents: 'plusieurs', temp: true, anesth: true, motif: 'endo_temp', coder: 'endodont',
      parDent: [{ id: 'restauration', t: 'Restauration', type: 'un', options: [['cpp', 'Couronne préformée'], ['cvi', 'CVI'], ['composite', 'Composite']], defaut: 'cpp' }],
      aideSansDent: 'Choisis les dents : tu préciseras ensuite la restauration de chacune.',
      titre: s => `Pulpectomie ${la(s)}`,
      champs: [],
      options: [{ id: 'radio_pre', t: 'Radiographie pré-opératoire', defaut: true }, { id: 'digue', t: 'Digue', defaut: true }, { id: 'radio_post', t: 'Radiographie post-opératoire' }],
      etapes: s => [
        s.o('radio_pre') && `Radiographie pré-opératoire ${la(s)}.`,
        isolation(s),
        'Éviction du tissu carieux et ouverture de la chambre pulpaire.',
        'Exérèse de la pulpe camérale et radiculaire.',
        'Mise en forme canalaire prudente et irrigation à l’hypochlorite de sodium dilué.',
        'Séchage des canaux.',
        'Obturation canalaire à un matériau résorbable (pâte à l’oxyde de zinc-eugénol ou pâte iodoformée).',
        ...parGroupe(s, 'restauration', r => RESTAU_TEMP[r] || RESTAU_TEMP.cpp),
        'Contrôle de l’occlusion.',
        s.o('radio_post') && 'Radiographie de contrôle.',
      ] },
    { id: 'cpp', g: 'Pédodontie', t: 'Couronne pédodontique préformée', mots: 'couronne preformee cpp enfant hall', dents: 'plusieurs', temp: true, anesth: true, motif: 'soins', coder: 'couronne',
      titre: s => `${s.n > 1 ? 'Couronnes pédodontiques préformées sur les' : 'Couronne pédodontique préformée sur la'} ${s.dt}${s.o('hall') ? ' (technique de Hall)' : ''}`,
      champs: [], options: [{ id: 'hall', t: 'Technique de Hall', d: 'Sans préparation ni éviction carieuse' }, { id: 'separateurs', t: 'Séparateurs orthodontiques posés au préalable' }],
      etapes: s => {
        const pl = s.n > 1;
        return s.o('hall') ? [
          pl ? 'Choix de la taille des couronnes.' : 'Choix de la taille de la couronne.',
          `Scellement ${pl ? 'des couronnes' : 'de la couronne'} au CVI par pression occlusale (technique de Hall), sans préparation.`,
          'Élimination des excès de ciment.',
          'Contrôle de l’occlusion (béance transitoire attendue).',
        ] : [
          'Éviction du tissu carieux.',
          'Préparation a minima (réduction occlusale et proximale).',
          pl ? 'Choix de la taille, essayage et ajustage des couronnes.' : 'Choix de la taille, essayage et ajustage de la couronne.',
          'Scellement au CVI et élimination des excès.',
          'Contrôle de l’occlusion.',
        ];
      } },

    /* ===== Chirurgie orale ===== */
    { id: 'avulsion', g: 'Chirurgie orale', t: 'Avulsion dentaire', mots: 'avulsion extraction extraire dent arracher racine sur arcade', dents: 'plusieurs', anesth: true, motif: 'avulsion', coder: 'avulsion',
      titre: s => `Avulsion ${la(s)}`,
      champs: [...CHAMPS_SUTURES],
      options: [
        { id: 'lambeau', t: 'Lambeau mucopériosté', dents: true }, { id: 'alveolectomie', t: 'Alvéolectomie', dents: true }, { id: 'separation', t: 'Séparation des racines', dents: true },
        { id: 'curetage', t: 'Curetage alvéolaire', d: 'Décoché d’office pour une dent temporaire : protège le germe', defaut: s => !s.n || s.dents.some(d => d < 50), dents: true, dentsDefaut: s => s.dents.filter(d => d < 50) },
        { id: 'regularisation', t: 'Régularisation osseuse', dents: true },
        { id: 'rincage', t: 'Rinçage à la chlorhexidine', defaut: true }, { id: 'betadine', t: 'Rinçage à la Bétadine' },
        { id: 'hemostatique', t: 'Hémostatique résorbable', d: 'Éponge de collagène, cellulose oxydée', dents: true }, { id: 'sutures', t: 'Sutures' },
        { id: 'compression', t: 'Compression', defaut: true }, { id: 'radio_post', t: 'Radiographie post-opératoire' },
      ],
      etapes: s => [
        'Syndesmotomie.',
        s.o('lambeau') && `Incision et décollement d’un lambeau mucopériosté${enO(s, 'lambeau')}.`,
        s.o('alveolectomie') && `Alvéolectomie${enO(s, 'alveolectomie')} à la fraise sous irrigation.`,
        s.o('separation') && `Séparation des racines${laO(s, 'separation')} à la fraise sous irrigation.`,
        `Luxation à l’élévateur et avulsion au davier ${la(s)}.`,
        `Contrôle de l’intégrité ${s.n > 1 ? 'des dents extraites' : 'de la dent extraite'}.`,
        s.o('curetage') && `Curetage et révision ${plO(s, 'curetage') ? 'des alvéoles' : 'de l’alvéole'}${laO(s, 'curetage')}.`,
        s.o('regularisation') && `Régularisation des rebords osseux${enO(s, 'regularisation')}.`,
        s.o('rincage') && 'Rinçage à la chlorhexidine.',
        s.o('betadine') && 'Rinçage à la Bétadine.',
        s.o('hemostatique') && `Mise en place d’un hémostatique résorbable dans ${plO(s, 'hemostatique') ? 'les alvéoles' : 'l’alvéole'}${laO(s, 'hemostatique')}.`,
        s.o('sutures') && suturesTxt(s),
        s.o('compression') && 'Hémostase par compression.',
        'Contrôle de l’hémostase.',
        s.o('radio_post') && 'Radiographie post-opératoire.',
      ] },
    { id: 'avulsion_incluse', g: 'Chirurgie orale', t: 'Avulsion de dent incluse ou de dent de sagesse', mots: 'dent de sagesse ddc 38 48 18 28 incluse germe semi-incluse retenue troisieme molaire', dents: 'plusieurs', raccourci: [[18, 28, 38, 48], 'Les 4 dents de sagesse'], anesth: true, coder: 'sagesse',
      motif: s => vals(s, 'situation').every(v => v === 'arcade') ? 'avulsion' : 'avulsion_incluse',
      parDent: [{ id: 'situation', t: 'Situation', type: 'un', options: [['incluse', 'Incluse'], ['semi', 'Semi-incluse'], ['germe', 'Germe'], ['arcade', 'Sur arcade']], defaut: 'incluse' }],
      aideSansDent: 'Choisis les dents : tu préciseras ensuite la situation de chacune.',
      titre: s => {
        const adj = (v, n) => ({ incluse: n > 1 ? 'incluses' : 'incluse', semi: n > 1 ? 'semi-incluses' : 'semi-incluse', germe: 'à l’état de germe', arcade: 'sur arcade' })[v] || '';
        const G = groupes(s, 'situation');
        if (G.length > 1) return `Avulsion ${la(s)} : ${G.map(g => `${lst(g.D)} ${adj(g.v, g.D.length)}`).join(', ')}`;
        return `Avulsion ${la(s)} ${adj(vals(s, 'situation')[0], s.n)}`.trim();
      },
      champs: [...CHAMPS_SUTURES],
      options: [
        { id: 'imagerie', t: 'Imagerie pré-opératoire (panoramique, CBCT)', defaut: true }, { id: 'decharge', t: 'Incision de décharge' },
        { id: 'osteotomie', t: 'Ostéotomie', defaut: s => vals(s, 'situation').some(v => v !== 'arcade'), dents: true, dentsDefaut: horsArcade },
        { id: 'separation', t: 'Séparation corono-radiculaire', defaut: s => vals(s, 'situation').some(v => v !== 'arcade'), dents: true, dentsDefaut: horsArcade },
        { id: 'sac', t: 'Énucléation du sac péricoronaire', defaut: s => vals(s, 'situation').some(v => v !== 'arcade'), dents: true, dentsDefaut: horsArcade },
        { id: 'curetage', t: 'Curetage alvéolaire', defaut: true },
        { id: 'regularisation', t: 'Régularisation osseuse' }, { id: 'rincage', t: 'Rinçage à la chlorhexidine', defaut: true }, { id: 'betadine', t: 'Rinçage à la Bétadine' },
        { id: 'hemostatique', t: 'Hémostatique résorbable' }, { id: 'sutures', t: 'Sutures', defaut: true }, { id: 'compression', t: 'Compression', defaut: true },
      ],
      etapes: s => {
        const H = horsArcade(s), A = s.dents.filter(d => !H.includes(d));
        const lambeau = `Incision${s.o('decharge') ? ' avec décharge' : ''} et décollement d’un lambeau mucopériosté de pleine épaisseur`;
        // toutes sur arcade : syndesmotomie ; mélange : lambeau pour les incluses, syndesmotomie pour les autres
        const acces = s.n && !H.length && !s.o('osteotomie') ? ['Syndesmotomie.']
          : H.length && A.length ? [`${lambeau} en regard ${deLa(H)}.`, `Syndesmotomie ${deLa(A)}.`] : [`${lambeau}.`];
        return [
          s.o('imagerie') && 'Imagerie pré-opératoire analysée (rapports avec le canal mandibulaire et le sinus).',
          ...acces,
          s.o('osteotomie') && `Ostéotomie${enO(s, 'osteotomie')} à la fraise sous irrigation abondante.`,
          s.o('separation') && `Séparation corono-radiculaire${laO(s, 'separation')} à la fraise sous irrigation.`,
          `Luxation et avulsion ${la(s)}.`,
          `Contrôle de l’intégrité ${s.n > 1 ? 'des dents extraites' : 'de la dent extraite'}.`,
          s.o('sac') && `Énucléation ${plO(s, 'sac') ? 'des sacs péricoronaires' : 'du sac péricoronaire'}${laO(s, 'sac')}.`,
          s.o('curetage') && 'Curetage et révision alvéolaire.',
          s.o('regularisation') && 'Régularisation des rebords osseux.',
          s.o('rincage') && 'Rinçage à la chlorhexidine.',
          s.o('betadine') && 'Rinçage à la Bétadine.',
          s.o('hemostatique') && 'Mise en place d’un hémostatique résorbable.',
          s.o('sutures') && suturesTxt(s),
          s.o('compression') && 'Hémostase par compression.',
          'Contrôle de l’hémostase.',
        ];
      } },
    { id: 'incision', g: 'Chirurgie orale', t: 'Drainage d’un abcès', mots: 'incision drainage abces collection pus', dents: 'plusieurs', dentsOptionnelles: true, anesth: true, motif: 'abces', extension: ['suppuration'], coder: 'abces',
      titre: s => `Drainage d’un abcès${s.n ? ` en regard ${la(s)}` : ''}`,
      champs: [{ id: 'voie', t: 'Voie de drainage', type: 'un', options: [['muqueuse', 'Incision muqueuse'], ['endo', 'Voie endodontique']], defaut: 'muqueuse' }],
      options: [{ id: 'prelevement', t: 'Prélèvement bactériologique' }, { id: 'drain', t: 'Lame de drainage' }, { id: 'rincage', t: 'Irrigation au sérum physiologique', defaut: true }],
      etapes: s => s.c('voie') === 'endo' ? [
        'Mise en place de la digue.',
        'Ouverture de la chambre pulpaire et drainage par voie canalaire.',
        s.o('prelevement') && 'Prélèvement bactériologique.',
        'Irrigation à l’hypochlorite de sodium.',
        'Médication intracanalaire à l’hydroxyde de calcium.',
        'Obturation coronaire provisoire étanche.',
      ] : [
        'Incision de la collection au point déclive.',
        s.o('prelevement') && 'Prélèvement bactériologique.',
        'Évacuation du pus.',
        s.o('rincage') && 'Irrigation au sérum physiologique.',
        s.o('drain') && 'Mise en place d’une lame de drainage.',
        'Traitement de la cause à programmer.',
      ] },
    { id: 'cellulite', g: 'Chirurgie orale', t: 'Cellulite d’origine dentaire', mots: 'cellulite cervico faciale dermohypodermite tumefaction joue gonflee visage gonfle sereuse collectee suppuree', dents: 'plusieurs', dentsOptionnelles: true, anesth: true, motif: 'cellulite', coder: 'collection',
      titre: s => `Prise en charge d’une cellulite ${s.c('stade') === 'collectee' ? 'collectée' : 'séreuse'}${s.n ? ` (dent causale : ${s.dt})` : ''}`,
      champs: [
        { id: 'stade', t: 'Stade', type: 'un', options: [['sereuse', 'Séreuse'], ['collectee', 'Collectée']], defaut: 'sereuse' },
        { id: 'gravite', t: 'Signes de gravité', aide: 'Dysphagie, dyspnée, trismus serré, extension cervicale ou au plancher buccal, altération de l’état général.', type: 'un', options: [['non', 'Aucun'], ['oui', 'Présents']], defaut: 'non' },
      ],
      options: [
        { id: 'radio', t: 'Radiographie (dent causale)', defaut: true },
        { id: 'trepanation', t: 'Drainage par voie endodontique (trépanation)', defaut: true },
        { id: 'incision', t: 'Incision et drainage de la collection', defaut: true, si: s => s.c('stade') === 'collectee' },
        { id: 'prelevement', t: 'Prélèvement bactériologique', si: s => s.c('stade') === 'collectee' },
        { id: 'rincage', t: 'Irrigation au sérum physiologique', defaut: true, si: s => s.c('stade') === 'collectee' },
        { id: 'drain', t: 'Lame de drainage', si: s => s.c('stade') === 'collectee' },
        { id: 'avulsion', t: 'Avulsion de la dent causale' },
      ],
      etapes: s => {
        const col = s.c('stade') === 'collectee', dent = s.n ? la(s) : 'de la dent causale';
        return [
          `Examen clinique : tuméfaction ${col ? 'fluctuante (cellulite collectée)' : 'inflammatoire non fluctuante (cellulite séreuse)'}${s.n ? ` en regard ${la(s)}` : ''}.`,
          s.c('gravite') === 'oui' ? 'Signes de gravité présents : patient adressé en urgence à un service hospitalier.' : 'Pas de signe de gravité (ni dysphagie, ni dyspnée, ni trismus serré, ni extension cervicale ou au plancher buccal).',
          s.o('radio') && (s.n ? `Radiographie ${la(s)}.` : 'Radiographie : recherche de la dent causale.'),
          s.o('trepanation') && `Trépanation ${dent} et drainage par voie canalaire, irrigation à l’hypochlorite de sodium.`,
          s.o('incision') && 'Incision de la collection au point déclive.',
          s.o('prelevement') && 'Prélèvement bactériologique.',
          s.o('incision') && 'Évacuation du pus.',
          s.o('rincage') && 'Irrigation au sérum physiologique.',
          s.o('drain') && 'Mise en place d’une lame de drainage.',
          s.o('avulsion') ? `Avulsion ${dent}.` : 'Traitement de la cause à poursuivre.',
        ];
      } },
    { id: 'pericoronarite', g: 'Chirurgie orale', t: 'Traitement d’une péricoronarite', mots: 'pericoronarite capuchon muqueux operculite dent de sagesse eruption 38 48', dents: 'plusieurs', anesth: 'facultative', motif: 'pericoronarite', coder: 'consultation',
      extension: s => s.c('extension') === 'oui' ? ['suppuration'] : ['aucun'],
      titre: s => `Traitement ${s.n > 1 ? 'de péricoronarites' : 'd’une péricoronarite'}${s.n ? ` (${s.dt})` : ''}`,
      champs: [{ id: 'extension', t: 'Signes d’extension', aide: 'Suppuration, trismus, tuméfaction, adénopathie ou fièvre.', type: 'un', options: [['non', 'Aucun'], ['oui', 'Présents']], defaut: 'non' }],
      options: [
        { id: 'radio', t: 'Radiographie' },
        { id: 'nettoyage', t: 'Nettoyage sous le capuchon', defaut: true },
        { id: 'irrigation', t: 'Irrigation à la chlorhexidine', defaut: true },
        { id: 'operculectomie', t: 'Décapuchonnage (operculectomie)' },
        { id: 'antagoniste', t: 'Coronoplastie de la dent antagoniste' },
      ],
      etapes: s => {
        const pl = s.n > 1, ext = s.c('extension') === 'oui';
        return [
          `Examen clinique : capuchon muqueux inflammatoire${s.n ? ` en regard ${la(s)}` : ''}, ${ext ? 'avec signes d’extension' : 'sans signe d’extension (ni suppuration, ni trismus, ni tuméfaction, ni fièvre)'}.`,
          s.o('radio') && 'Radiographie (position de la dent et place disponible sur l’arcade).',
          s.o('nettoyage') && `Nettoyage doux sous ${pl ? 'les capuchons muqueux' : 'le capuchon muqueux'}.`,
          s.o('irrigation') && `Irrigation sous ${pl ? 'les capuchons' : 'le capuchon'} à la chlorhexidine.`,
          s.o('operculectomie') && `Décapuchonnage (operculectomie)${s.n ? ` ${la(s)}` : ''}.`,
          s.o('antagoniste') && 'Coronoplastie de la dent antagoniste traumatisante.',
        ];
      } },
    { id: 'alveolite', g: 'Chirurgie orale', t: 'Traitement d’une alvéolite', mots: 'alveolite seche suppuree douleur apres extraction', dents: 'plusieurs', anesth: true, coder: 'alveolite',
      motif: s => s.c('type') === 'suppuree' ? 'alveolite_suppuree' : 'alveolite_seche',
      titre: s => { const pl = s.n > 1, sup = s.c('type') === 'suppuree'; return `Traitement ${pl ? 'd’alvéolites' : 'd’une alvéolite'} ${sup ? 'suppurée' : 'sèche'}${pl ? 's' : ''}${s.n ? ` (${s.dt})` : ''}`; },
      champs: [{ id: 'type', t: 'Type', type: 'un', options: [['seche', 'Sèche'], ['suppuree', 'Suppurée']], defaut: 'seche' }],
      options: [{ id: 'radio', t: 'Radiographie' }, { id: 'irrigation', t: 'Irrigation douce', defaut: true }, { id: 'curetage', t: 'Curetage doux', defaut: s => s.c('type') === 'suppuree' }, { id: 'pansement', t: 'Pansement intra-alvéolaire', defaut: s => s.c('type') !== 'suppuree' }],
      etapes: s => {
        const pl = s.n > 1;
        return [
          pl ? 'Examen des alvéoles.' : 'Examen de l’alvéole.',
          s.o('radio') && 'Radiographie (recherche d’un séquestre ou d’un fragment radiculaire).',
          s.o('irrigation') && 'Irrigation douce au sérum physiologique.',
          s.o('curetage') && (pl ? 'Curetage doux des alvéoles.' : 'Curetage doux de l’alvéole.'),
          s.o('pansement') && 'Mise en place d’un pansement intra-alvéolaire antalgique.',
        ];
      } },
    { id: 'biopsie', g: 'Chirurgie orale', t: 'Biopsie ou exérèse d’une lésion', mots: 'biopsie exerese lesion muqueuse anapath', dents: 'aucune', anesth: true, motif: 'biopsie_mou', coder: 'biopsie',
      titre: s => `${s.c('type') === 'excisionnelle' ? 'Exérèse' : 'Biopsie'} d’une lésion${s.c('site') ? ` (${s.c('site')})` : ''}`,
      champs: [{ id: 'site', t: 'Site de la lésion', type: 'texte', ph: 'ex. face interne de la joue gauche', requis: true }, { id: 'type', t: 'Type', type: 'un', options: [['incisionnelle', 'Biopsie incisionnelle'], ['excisionnelle', 'Exérèse complète']], defaut: 'incisionnelle' }, ...CHAMPS_SUTURES],
      options: [{ id: 'photo', t: 'Photographie pré-opératoire', defaut: true }, { id: 'sutures', t: 'Sutures', defaut: true }],
      etapes: s => [
        s.o('photo') && 'Photographie de la lésion.',
        s.c('type') === 'excisionnelle' ? 'Exérèse complète de la lésion au bistouri avec une marge de tissu sain.' : 'Prélèvement incisionnel au bistouri, en zone représentative, en emportant du tissu sain.',
        'Fixation immédiate de la pièce dans le formol à 10 % et envoi au laboratoire d’anatomopathologie avec une fiche de renseignements.',
        'Hémostase.',
        s.o('sutures') && suturesTxt(s),
      ] },
    { id: 'frenectomie', g: 'Chirurgie orale', t: 'Frénectomie', mots: 'frein frenectomie labial lingual', dents: 'aucune', anesth: true, motif: 'biopsie_mou', coder: 'frein',
      titre: s => `Frénectomie ${s.c('frein') === 'lingual' ? 'linguale' : 'labiale'}`,
      champs: [{ id: 'frein', t: 'Frein', type: 'un', options: [['labial', 'Labial'], ['lingual', 'Lingual']], defaut: 'labial' }, ...CHAMPS_SUTURES],
      options: [{ id: 'sutures', t: 'Sutures', defaut: true }],
      etapes: s => [
        'Mise en tension du frein.',
        'Section et exérèse du frein au bistouri, désinsertion des fibres.',
        'Hémostase.',
        s.o('sutures') && suturesTxt(s),
        s.c('frein') === 'lingual' ? 'Contrôle de la mobilité de la langue.' : 'Contrôle de la mobilité de la lèvre.',
      ] },
    { id: 'controle_postop', g: 'Chirurgie orale', t: 'Contrôle post-opératoire, dépose des sutures', mots: 'controle post operatoire depose fils sutures cicatrisation', dents: 'plusieurs', dentsOptionnelles: true, anesth: false, motif: 'soins', coder: 'consultation',
      titre: s => `Contrôle post-opératoire${s.n ? ` (${s.dt})` : ''}`,
      champs: [{ id: 'cicatrisation', t: 'Cicatrisation', type: 'un', options: [['bonne', 'Satisfaisante'], ['retard', 'Retard de cicatrisation']], defaut: 'bonne' }],
      options: [{ id: 'depose', t: 'Dépose des sutures', defaut: true }, { id: 'rincage', t: 'Rinçage du site' }],
      etapes: s => [
        `Contrôle du site opératoire : cicatrisation ${s.c('cicatrisation') === 'retard' ? 'retardée' : 'satisfaisante'}.`,
        s.o('depose') && 'Dépose des sutures.',
        s.o('rincage') && 'Rinçage du site au sérum physiologique.',
      ] },
    { id: 'trauma', g: 'Chirurgie orale', t: 'Traumatisme dentaire, contention', mots: 'traumatisme choc luxation expulsion reimplantation contention fracture', dents: 'plusieurs', anesth: 'facultative', coder: 'contention',
      motif: s => { const V = vals(s, 'type'); return V.includes('expulsion') ? 'trauma_expulsion' : V.includes('luxation') ? 'trauma_luxation' : 'trauma_fracture'; },
      parDent: [{ id: 'type', t: 'Traumatisme', type: 'un', options: [['luxation', 'Luxation'], ['expulsion', 'Expulsion'], ['fracture', 'Fracture coronaire']], defaut: 'luxation' }],
      aideSansDent: 'Choisis les dents : tu préciseras ensuite le traumatisme de chacune.',
      titre: s => groupes(s, 'type').length > 1 ? `Prise en charge d’un traumatisme ${la(s)}`
        : `${({ luxation: 'Repositionnement', expulsion: 'Réimplantation', fracture: 'Prise en charge d’une fracture' })[vals(s, 'type')[0]] || 'Prise en charge'} ${la(s)}`,
      champs: [
        { id: 'duree', t: 'Durée de contention', type: 'un', apres: 'contention', si: s => s.o('contention'), options: [['2s', '2 semaines'], ['4s', '4 semaines']], defaut: '2s' },
      ],
      options: [{ id: 'radio', t: 'Radiographies', defaut: true }, { id: 'contention', t: 'Contention souple', defaut: s => vals(s, 'type').some(v => v !== 'fracture') }, { id: 'rincage', t: 'Rinçage au sérum physiologique', defaut: s => vals(s, 'type').includes('expulsion') }, { id: 'protection', t: 'Protection dentinaire', defaut: s => vals(s, 'type').includes('fracture') }],
      etapes: s => [
        s.o('radio') && 'Radiographies rétro-alvéolaires.',
        ...parGroupe(s, 'type', (v, D) => ({
          expulsion: `${s.o('rincage') ? `Rinçage ${D.length > 1 ? 'des dents et des alvéoles' : 'de la dent et de l’alvéole'} au sérum physiologique, réimplantation` : 'Réimplantation'} en douceur.`,
          luxation: `Repositionnement ${D.length > 1 ? 'des dents' : 'de la dent'}.`,
          fracture: s.o('protection') ? 'Protection dentinaire et restauration au composite.' : 'Restauration au composite.',
        })[v] || ''),
        s.o('contention') && `Contention souple (fil et composite) pour ${s.c('duree') === '4s' ? '4' : '2'} semaines.`,
        'Contrôle de l’occlusion.',
        'Suivi programmé (tests de vitalité, radiographies).',
      ] },

    /* ===== Parodontologie ===== */
    { id: 'surfacage', g: 'Parodontologie', t: 'Surfaçage radiculaire', mots: 'surfacage dsr poches parodontite debridement', dents: 'zone', anesth: true, motif: 'detartrage', coder: 'detartrage',
      titre: s => `Surfaçage radiculaire${s.c('zone') && s.c('zone').length ? ` (${liste(s.c('zone')).toLowerCase()})` : ''}`,
      champs: [{ id: 'zone', t: 'Secteurs', type: 'multi', options: [['Secteur 1', 'Secteur 1'], ['Secteur 2', 'Secteur 2'], ['Secteur 3', 'Secteur 3'], ['Secteur 4', 'Secteur 4']], requis: true }],
      options: [{ id: 'charting', t: 'Sondage et charting', defaut: true }, { id: 'ultrasons', t: 'Inserts ultrasonores', defaut: true }, { id: 'curettes', t: 'Curettes de Gracey', defaut: true }, { id: 'chx', t: 'Irrigation à la chlorhexidine' }, { id: 'ehb', t: 'Enseignement de l’hygiène', defaut: true }],
      etapes: s => [
        s.o('charting') && 'Sondage parodontal et charting.',
        `Débridement radiculaire sous-gingival${s.o('ultrasons') ? ' aux inserts ultrasonores' : ''}${s.o('curettes') ? `${s.o('ultrasons') ? ' et' : ''} aux curettes de Gracey` : ''}.`,
        s.o('chx') && 'Irrigation sous-gingivale à la chlorhexidine.',
        'Contrôle de l’état de surface radiculaire à la sonde.',
        'Hémostase par compression.',
        s.o('ehb') && 'Enseignement de l’hygiène (brossage, brossettes interdentaires).',
      ] },
    { id: 'chir_paro', g: 'Parodontologie', t: 'Chirurgie parodontale', mots: 'lambeau assainissement greffe gingivale elongation coronaire regeneration', dents: 'plusieurs', anesth: true, motif: 'chir_paro', coder: 'parodont',
      titre: s => `${({ assainissement: 'Lambeau d’assainissement', elongation: 'Élongation coronaire', greffe: 'Greffe gingivale', regeneration: 'Chirurgie de régénération parodontale' })[s.c('type')] || 'Chirurgie parodontale'} (${s.dt})`,
      champs: [{ id: 'type', t: 'Intervention', type: 'un', options: [['assainissement', 'Assainissement'], ['elongation', 'Élongation coronaire'], ['greffe', 'Greffe gingivale'], ['regeneration', 'Régénération']], defaut: 'assainissement' }, ...CHAMPS_SUTURES],
      options: [{ id: 'biomateriau', t: 'Biomatériau, membrane' }, { id: 'sutures', t: 'Sutures', defaut: true }, { id: 'pansement', t: 'Pansement chirurgical' }],
      etapes: s => {
        const t = s.c('type');
        return [
          t === 'greffe' ? 'Préparation du site receveur.' : 'Incisions intrasulculaires et décollement d’un lambeau mucopériosté.',
          t === 'greffe' && 'Prélèvement du greffon au palais et hémostase du site donneur.',
          t === 'greffe' && 'Mise en place et stabilisation du greffon.',
          (t === 'assainissement' || t === 'regeneration') && 'Débridement des lésions et surfaçage radiculaire à ciel ouvert.',
          t === 'elongation' && 'Ostéoplastie et ostéotomie pour rétablir l’espace biologique.',
          (t === 'regeneration' || s.o('biomateriau')) && 'Mise en place du biomatériau et de la membrane.',
          'Rinçage au sérum physiologique.',
          s.o('sutures') && suturesTxt(s),
          s.o('pansement') && 'Pansement chirurgical.',
          'Compression et contrôle de l’hémostase.',
        ];
      } },

    /* ===== Implantologie ===== */
    { id: 'implant', g: 'Implantologie', t: 'Pose d’implant', mots: 'implant pose implantologie vis', dents: 'plusieurs', anesth: true, motif: 'implant', coder: 'implant',
      titre: s => `Pose d’${s.n > 1 ? `implants en ${s.dt}` : `un implant en ${s.dt}`}`,
      // implant et couple d'insertion propres à chaque site
      parDent: [
        { id: 'implant', t: 'Implant (marque, diamètre × longueur)', type: 'texte', ph: 'ex. 4,1 × 10 mm' },
        { id: 'torque', t: 'Couple d’insertion (N.cm)', type: 'texte', num: true, ph: 'ex. 35' },
      ],
      aideSansDent: 'Choisis les sites : tu préciseras ensuite l’implant et le couple d’insertion de chacun.',
      champs: [
        { id: 'protocole', t: 'Protocole', type: 'un', options: [['transgingival', 'Non enfoui (vis de cicatrisation)'], ['enfoui', 'Enfoui (vis de couverture)']], defaut: 'transgingival' },
        ...CHAMPS_SUTURES,
      ],
      options: [{ id: 'guide', t: 'Guide chirurgical' }, { id: 'rog', t: 'Régénération osseuse (biomatériau, membrane)' }, { id: 'isq', t: 'Mesure de stabilité (ISQ)' }, { id: 'sutures', t: 'Sutures', defaut: true }, { id: 'radio_post', t: 'Radiographie post-opératoire', defaut: true }],
      etapes: s => {
        const ref = d => sansPoint(s.pd(d, 'implant')), cpl = d => String(s.pd(d, 'torque') || '').trim();
        const det = d => [ref(d), cpl(d) && `couple d’insertion de ${cpl(d)} N.cm`].filter(Boolean).join(', ');
        const pose = s.n > 1 ? (s.dents.some(det) ? `Mise en place des implants : ${s.dents.map(d => det(d) ? `${d} (${det(d)})` : String(d)).join(', ')}.` : 'Mise en place des implants dans chaque site.')
          : `Mise en place de l’implant${ref(s.dents[0]) ? ` (${ref(s.dents[0])})` : ''}${cpl(s.dents[0]) ? `, couple d’insertion de ${cpl(s.dents[0])} N.cm` : ''}.`;
        return [
          'Incision crestale et décollement d’un lambeau mucopériosté.',
          s.o('guide') && 'Mise en place du guide chirurgical.',
          'Forage séquentiel sous irrigation abondante.',
          pose,
          s.o('isq') && 'Mesure de la stabilité primaire (ISQ).',
          s.c('protocole') === 'enfoui' ? 'Mise en place de la vis de couverture (protocole enfoui).' : 'Mise en place de la vis de cicatrisation (protocole non enfoui).',
          s.o('rog') && 'Régénération osseuse : biomatériau et membrane.',
          'Rinçage au sérum physiologique.',
          s.o('sutures') && suturesTxt(s),
          'Compression et contrôle de l’hémostase.',
          s.o('radio_post') && 'Radiographie de contrôle post-opératoire.',
        ];
      } },
    { id: 'degagement', g: 'Implantologie', t: 'Dégagement d’implant', mots: 'degagement implant vis de cicatrisation deuxieme temps', dents: 'plusieurs', anesth: true, motif: 'soins', coder: 'implant',
      titre: s => `Dégagement ${s.n > 1 ? 'des implants' : 'de l’implant'} en ${s.dt}`,
      champs: [...CHAMPS_SUTURES], options: [{ id: 'sutures', t: 'Sutures' }],
      etapes: s => ['Incision crestale a minima.', 'Dépose de la vis de couverture.', 'Mise en place de la vis de cicatrisation.', s.o('sutures') && suturesTxt(s)] },

    /* ===== Prothèse ===== */
    { id: 'couronne_prep', g: 'Prothèse', t: 'Couronne : préparation et empreinte', mots: 'couronne preparation empreinte ccm zircone ceramique bridge', dents: 'plusieurs', anesth: true, motif: 'soins', coder: 'couronne',
      parDent: [{ id: 'materiau', t: 'Matériau', type: 'un', options: [['ccm', 'Céramo-métal'], ['zircone', 'Zircone'], ['disilicate', 'Disilicate'], ['metal', 'Métal']], defaut: 'zircone' }],
      aideSansDent: 'Choisis les dents : tu préciseras ensuite le matériau de chacune.',
      titre: s => {
        const G = groupes(s, 'materiau'), m = G.length > 1 ? '' : MAT_COUR[vals(s, 'materiau')[0]] || '';
        return [`Préparation et empreinte pour ${s.n > 1 ? 'des couronnes' : 'une couronne'}`, m, `sur ${s.n > 1 ? 'les' : 'la'} ${s.dt}`].filter(Boolean).join(' ');
      },
      champs: [{ id: 'empreinte', t: 'Empreinte', type: 'un', options: [['optique', 'Optique'], ['silicone', 'Silicones']], defaut: 'optique' }],
      options: [{ id: 'teinte', t: 'Relevé de la teinte', defaut: true }, { id: 'depose', t: 'Dépose d’une ancienne couronne', dents: true }, { id: 'cordonnet', t: 'Cordonnet de déflexion', defaut: true }, { id: 'occlusion', t: 'Enregistrement de l’occlusion', defaut: true }, { id: 'provisoire', t: 'Couronne provisoire', defaut: true }],
      etapes: s => {
        const G = groupes(s, 'materiau'), pl = s.n > 1;
        return [
          G.length > 1 && `Couronnes prévues : ${G.map(g => `${lst(g.D)} ${MAT_COUR[g.v] || ''}`.trim()).join(', ')}.`,
          s.o('teinte') && 'Relevé de la teinte.',
          s.o('depose') && `Dépose ${plO(s, 'depose') ? 'des anciennes couronnes' : 'de l’ancienne couronne'}${laO(s, 'depose')}.`,
          'Préparation périphérique (réduction axiale et occlusale, limite cervicale nette).',
          s.o('cordonnet') && 'Déflexion gingivale au cordonnet.',
          s.c('empreinte') === 'silicone' ? 'Empreinte aux silicones (double mélange) et empreinte de l’arcade antagoniste.' : `Empreinte optique ${pl ? 'des préparations' : 'de la préparation'} et de l’arcade antagoniste.`,
          s.o('occlusion') && 'Enregistrement de l’occlusion.',
          s.o('provisoire') && (pl ? 'Réalisation et scellement provisoire des couronnes provisoires, contrôle de l’occlusion.' : 'Réalisation et scellement provisoire de la couronne provisoire, contrôle de l’occlusion.'),
        ];
      } },
    { id: 'couronne_pose', g: 'Prothèse', t: 'Couronne : pose', mots: 'pose couronne scellement collage bridge', dents: 'plusieurs', anesth: 'facultative', motif: 'soins', coder: 'couronne',
      titre: s => `Pose ${s.n > 1 ? 'des couronnes' : 'de la couronne'} sur ${s.n > 1 ? 'les' : 'la'} ${s.dt}`,
      champs: [{ id: 'assemblage', t: 'Assemblage', type: 'un', options: [['scellement', 'Scellement'], ['collage', 'Collage']], defaut: 'scellement' }],
      options: [{ id: 'radio', t: 'Radiographie de contrôle' }, { id: 'digue', t: 'Digue' }],
      etapes: s => [
        'Dépose de la couronne provisoire et nettoyage du moignon.',
        'Essayage : adaptation marginale, points de contact, teinte.',
        s.o('radio') && 'Radiographie de contrôle de l’adaptation.',
        s.o('digue') && 'Mise en place de la digue.',
        s.c('assemblage') === 'collage' ? 'Collage à la résine composite de collage après traitement de l’intrados et de la dent.' : 'Scellement au ciment verre ionomère.',
        'Élimination des excès (fil dentaire).',
        'Contrôle final et réglage de l’occlusion.',
      ] },
    { id: 'amovible', g: 'Prothèse', t: 'Prothèse amovible', mots: 'prothese amovible dentier complete partielle stellite chassis empreinte rim', dents: 'aucune', anesth: false, motif: 'soins', coder: 'prothese',
      titre: s => `Prothèse amovible ${s.c('type') === 'partielle' ? 'partielle' : 'complète'} ${({ max: 'maxillaire', mand: 'mandibulaire', bimax: 'bimaxillaire' })[s.c('arcade')] || ''} : ${({ primaire: 'empreintes primaires', secondaire: 'empreintes secondaires', chassis: 'essayage du châssis', rim: 'enregistrement du rapport intermaxillaire', essayage: 'essayage esthétique', insertion: 'insertion', retouche: 'contrôle et retouches' })[s.c('etape')] || ''}`,
      champs: [
        { id: 'type', t: 'Prothèse', type: 'un', options: [['complete', 'Complète'], ['partielle', 'Partielle']], defaut: 'complete' },
        { id: 'arcade', t: 'Arcade', type: 'un', options: [['max', 'Maxillaire'], ['mand', 'Mandibulaire'], ['bimax', 'Les deux']], defaut: 'max' },
        // l'essayage du châssis n'existe que pour une prothèse partielle
        { id: 'etape', t: 'Étape', type: 'un', options: s => [['primaire', 'Empreintes primaires'], ['secondaire', 'Empreintes secondaires'], ...(s.c('type') === 'partielle' ? [['chassis', 'Essayage du châssis']] : []), ['rim', 'Rapport intermaxillaire'], ['essayage', 'Essayage esthétique'], ['insertion', 'Insertion'], ['retouche', 'Retouches']], defaut: 'primaire' },
        { id: 'teinte_val', t: 'Teinte', type: 'texte', apres: 'teinte', si: s => s.o('teinte'), ph: 'ex. A3' },
      ],
      options: [
        { id: 'taquets', t: 'Préparation des logements de taquets occlusaux', defaut: true, si: s => s.c('type') === 'partielle' && s.c('etape') === 'secondaire' },
        { id: 'teinte', t: 'Choix de la teinte et des dents', defaut: s => s.c('etape') === 'rim' },
      ],
      etapes: s => {
        const teinte = sansPoint(s.c('teinte_val'));
        return [
          ...({
            primaire: ['Choix et essayage des porte-empreintes du commerce.', 'Empreintes primaires à l’alginate.', 'Coulée et envoi au laboratoire.'],
            secondaire: [s.o('taquets') && 'Préparation des logements de taquets occlusaux.', 'Essayage et retouche du porte-empreinte individuel.', 'Joints périphériques (marginage).', 'Empreinte secondaire.'],
            chassis: ['Essayage du châssis métallique.', 'Contrôle de l’insertion, de l’adaptation des taquets, des crochets et des connexions, et de la stabilité.', 'Contrôle de l’occlusion.'],
            rim: ['Réglage des bases d’occlusion (plan d’occlusion, dimension verticale).', 'Enregistrement de la relation centrée.'],
            essayage: ['Essayage du montage sur cire : esthétique, phonétique, occlusion et dimension verticale.', 'Validation par le patient.'],
            insertion: ['Insertion de la prothèse.', 'Contrôle de la stabilité, de la rétention et des extensions.', 'Équilibration de l’occlusion.', 'Conseils d’utilisation et d’entretien.'],
            retouche: ['Repérage des zones blessantes.', 'Retouches de l’intrados.', 'Contrôle de l’occlusion.'],
          })[s.c('etape') || 'primaire'] || [],
          s.o('teinte') && (teinte ? `Choix de la teinte (${teinte}) et de la forme des dents.` : 'Choix de la teinte et de la forme des dents.'),
        ];
      } },

    /* ===== Imagerie ===== */
    { id: 'radio', g: 'Imagerie', t: 'Radiographies', mots: 'radio radiographie panoramique retro alveolaire bitewing cbct cone beam', dents: 'plusieurs', dentsOptionnelles: true, anesth: false, motif: 'soins', coder: 'radio',
      titre: s => `Radiographie${(s.c('types') || []).length > 1 ? 's' : ''}${s.n ? ` (${s.dt})` : ''}`,
      champs: [
        { id: 'types', t: 'Clichés', type: 'multi', options: [['retro', 'Rétro-alvéolaire'], ['bitewing', 'Bitewing'], ['pano', 'Panoramique'], ['cbct', 'CBCT'], ['occlusal', 'Occlusal']], requis: true },
        { id: 'interpretation', t: 'Interprétation (facultatif)', type: 'texte', ph: 'ex. lésion périapicale de la 46' },
      ],
      options: [],
      etapes: s => [
        `Réalisation : ${liste((s.c('types') || []).map(t => ({ retro: 'cliché rétro-alvéolaire', bitewing: 'cliché rétro-coronaire (bitewing)', pano: 'radiographie panoramique', cbct: 'CBCT', occlusal: 'cliché occlusal' })[t]))}.`,
        s.c('interpretation') ? `Interprétation : ${s.c('interpretation')}.` : 'Clichés interprétés.',
      ] },
  ];

  /* Conseils post-opératoires et rendez-vous proposés selon l'acte */
  const CONSEILS = {
    chir: 'pas de bain de bouche ni de crachat pendant 24 h, compression en cas de saignement, froid sur la joue, alimentation tiède ou froide, pas de tabac, brossage doux du site, antalgiques si besoin, consulter en cas de saignement persistant, de fièvre ou de gonflement',
    endo: 'sensibilité possible quelques jours, éviter de mastiquer sur la dent jusqu’à la restauration définitive, antalgiques si besoin, consulter en cas de gonflement',
    soin: 'sensibilité transitoire possible, consulter en cas de douleur persistante',
    paro: 'sensibilité et léger saignement possibles quelques jours, poursuivre une hygiène soigneuse avec brossettes',
    prothese: 'période d’adaptation, nettoyage quotidien de la prothèse, consulter en cas de blessure',
  };
  const typeConseil = id => ['avulsion', 'avulsion_incluse', 'incision', 'alveolite', 'biopsie', 'frenectomie', 'chir_paro', 'implant', 'degagement', 'chir_periapicale', 'trauma'].includes(id) ? 'chir'
    : ['endo', 'retraitement', 'pulpo_urg', 'pulpo_temp', 'pulpectomie_temp'].includes(id) ? 'endo'
    : ['detartrage', 'surfacage'].includes(id) ? 'paro' : ['amovible', 'couronne_pose'].includes(id) ? 'prothese' : 'soin';
  const RDV = {
    avulsion: ['Contrôle à J7', 'Dépose des sutures à J7-J10'], avulsion_incluse: ['Dépose des sutures à J7-J10', 'Contrôle à J7'],
    implant: ['Dépose des sutures à J10', 'Contrôle de l’ostéo-intégration'], degagement: ['Empreinte prothétique'],
    endo: ['Séance suivante du traitement endodontique', 'Restauration coronaire définitive', 'Contrôle clinique et radiologique à 6 mois'],
    retraitement: ['Séance suivante du retraitement', 'Restauration coronaire définitive', 'Contrôle clinique et radiologique à 6 mois'],
    pulpo_urg: ['Traitement endodontique complet'], incision: ['Réévaluation à 48-72 h', 'Traitement de la cause'],
    cellulite: ['Réévaluation à 48-72 h', 'Traitement de la cause'], pericoronarite: ['Réévaluation à 48-72 h', 'Avulsion à discuter à froid'],
    alveolite: ['Contrôle à 48-72 h'], biopsie: ['Résultat anatomopathologique et contrôle à J10'], frenectomie: ['Dépose des sutures à J10'],
    chir_paro: ['Dépose des sutures à J10-J14'], surfacage: ['Réévaluation parodontale à 6-8 semaines'], detartrage: ['Maintenance dans 6 mois'],
    couronne_prep: ['Pose de la couronne'], fluoration: ['Renouvellement dans 6 mois'], scellement: ['Contrôle des scellements dans 6 mois'], inlay: ['Collage de la restauration'], trauma: ['Dépose de la contention', 'Contrôle de vitalité à 1 mois'],
    chir_periapicale: ['Dépose des sutures à J5-J7', 'Contrôle radiologique à 6 mois'], bilan: ['Début du plan de traitement'],
    urgence: ['Traitement définitif'], amovible: ['Étape suivante de la prothèse'], pulpo_temp: ['Contrôle à 6 mois'], pulpectomie_temp: ['Contrôle à 6 mois'],
  };

  const GROUPES = [...new Set(ACTES.map(a => a.g))];
  const acte = id => ACTES.find(a => a.id === id);
  return { ACTES, GROUPES, TECHNIQUES, PRODUITS, CONSEILS, RDV, acte, typeConseil, liste };
})();
