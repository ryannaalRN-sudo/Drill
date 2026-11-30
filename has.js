/* =====================================================================
   Drill — Annexe : recommandations HAS
   « Prescription des antibiotiques en pratique bucco-dentaire »
   Adoptée par le Collège de la HAS le 16 juillet 2026.
   Transcription de la fiche de synthèse (tableaux 1 à 15). En cas de
   doute, le document officiel (dossier docs/) fait foi.
   Notation des cellules : 'R' recommandée, 'N' non recommandée,
   'CI' acte contre-indiqué ; ':grade' ; '|nb40' ou '|nb' pour la note
   sur les patients traités pour une pathologie maligne. Une seule
   valeur = cellule fusionnée sur les trois populations.
   ===================================================================== */
window.HAS = (function () {
  const ETOILE = '* Le rapport entre le bénéfice de l’intervention et les risques infectieux ou d’ostéonécrose des mâchoires devra être pris en compte au cas par cas.';
  const NB = {
    nb40: 'NB : acte contre-indiqué chez les patients traités pour une pathologie maligne ou avec irradiation ≥ 40 Gy',
    nb: 'NB : acte contre-indiqué chez les patients traités pour une pathologie maligne',
  };
  const POPS = ['Population générale', 'Patients à risque infectieux augmenté', 'Patients à haut risque d’ostéonécrose des mâchoires'];

  /* Tableaux 1 à 10 : indications de l'antibioprophylaxie selon l'acte */
  const PROPHYLAXIE = [
    { n: 1, t: 'Endodontie', page: 2, actes: [
      ['Pulpotomie de dent temporaire', 'N:AE'],
      ['Traitement endodontique de dent temporaire', 'N:AE', 'R*:AE', 'N:AE'],
      ['Coiffage pulpaire et pulpotomie thérapeutique de dent permanente', 'N:AE'],
      ['Traitement endodontique et pulpotomie d’urgence de dent permanente à pulpe vitale, symptomatique ou non', 'N:AE'],
      ['Traitement endodontique de dent permanente à pulpe non vitale, symptomatique ou non', 'N:B', 'R:AE', 'N:AE'],
      ['Reprise de traitement endodontique de dent permanente symptomatique ou non', 'N:B', 'R:AE', 'N:AE'],
      ['Chirurgie endodontique péri-apicale ou péri-radiculaire de dent permanente', 'N:B', 'R:AE', 'R*:AE|nb40'],
    ], notes: [ETOILE] },
    { n: 2, t: 'Parodontologie', page: 3, actes: [
      ['Sondage parodontal', 'N:AE'],
      ['Détartrage, surfaçage radiculaire', 'N:AE', 'R*:AE', 'N:AE'],
      ['Chirurgie d’assainissement parodontal', 'N:AE', 'R*:AE', 'R*:AE'],
      ['Élongation coronaire', 'N:AE', 'R*:AE', 'R*:AE'],
      ['Amputation radiculaire', 'N:AE', 'R*:AE', 'R*:AE|nb40'],
      ['Chirurgie plastique parodontale (lambeau et greffe gingivale)', 'N:AE', 'R*:AE', 'R*:AE|nb40'],
      ['Chirurgie à visée reconstructrice ou régénérative et traitements parodontaux utilisant des biomatériaux de reconstruction ou de régénération', 'N:B', 'R*:AE', 'R*:AE|nb40'],
    ], notes: [ETOILE] },
    { n: 3, t: 'Implantologie et chirurgie implantaire', page: 4, actes: [
      ['Pose d’implant(s) dentaire(s)', 'N**:B|syst', 'R*:AE', 'R*:AE|nb'],
      ['Chirurgie d’augmentation osseuse pré- ou per-implantaire (greffe osseuse)', 'R:C', 'R*:AE', 'R*:AE|nb40'],
      ['Procédure d’élévation sinusienne pré- ou per-implantaire', 'R:AE', 'R*:AE', 'R*:AE|nb40'],
      ['Chirurgie plastique péri-implantaire', 'N:AE', 'R*:AE', 'R*:AE'],
      ['Dégagement d’implant', 'N:AE'],
      ['Chirurgie des péri-implantites (lambeau d’accès, comblement, greffe osseuse, membrane)', 'N:AE', 'R*:AE', 'R*:AE|nb'],
    ], notes: [ETOILE, '** Une antibioprophylaxie peut être utilisée pour la pose d’implant dentaire selon le profil du patient (antécédents de complications d’ostéo-intégration ou os peu vascularisé) et selon la complexité et la durée de l’intervention (pose multiple > 3 implants, avulsion/implantation immédiate, durée d’intervention > 1 h 30) (grade AE).'] },
    { n: 4, t: 'Chirurgie orale', page: 5, actes: [
      ['Avulsion dentaire de dent temporaire ou permanente (dent sur arcade, à l’état de racines, avec ou sans alvéolectomie ou séparation de racines)', 'N:A', 'R:AE', 'R:C'],
      ['Avulsion de dent incluse, ectopique ou en désinclusion', 'R:A', 'R:AE', 'R*:AE'],
      ['Autotransplantation dentaire', 'R:AE', 'R*:AE', 'R*:AE|nb40'],
      ['Chirurgie osseuse pré-prothétique (exérèse de tori, ostéotomie tubérositaire)', 'N:AE', 'R*:AE', 'R*:AE'],
      ['Chirurgie pré-orthodontique de dent incluse ou enclavée', 'N:AE', 'R:AE', 'R*:AE|nb40'],
      ['Freinectomie', 'N:AE', 'R:AE', 'N:AE'],
      ['Biopsie ou exérèse chirurgicale de lésion bénigne des tissus mous', 'N:AE', 'R:AE', 'N:AE'],
      ['Biopsie ou exérèse chirurgicale de lésion osseuse bénigne des mâchoires', 'N:AE', 'R:AE', 'R:AE'],
    ], notes: [ETOILE] },
    { n: 5, t: 'Évènements indésirables per-opératoires', page: 5, actes: [
      ['Communication bucco-sinusienne', 'R:AE'],
      ['Accident d’exposition à l’hypochlorite de sodium', 'R:AE'],
      ['Emphysème cervico-facial', 'R:AE'],
    ], notes: [] },
    { n: 6, t: 'Traumatologie', page: 6, actes: [
      ['Réimplantation de dent permanente expulsée', 'N:C', 'R*:AE', 'CI:AE'],
      ['Repositionnement de dent permanente ou temporaire luxée, intruse ou extruse avec ou sans fracture osseuse alvéolaire associée', 'N:AE', 'R:AE', 'R:AE'],
      ['Fracture coronaire, coronoradiculaire (simple ou complexe) ou radiculaire de dent permanente ou temporaire', 'N:AE'],
      ['Plaie de tissus mous', 'N:AE'],
      ['Plaie fortement souillée', 'R:AE'],
      ['Plaie par morsure de mammifère', 'R:AE'],
    ], notes: [ETOILE] },
    { n: 7, t: 'Orthopédie dento-faciale', page: 6, actes: [
      ['Mise en place et dépose de dispositif orthodontique collé ou scellé supra-gingival', 'N:AE', 'N:AE', 'N*:AE'],
      ['Pose de matériel d’ancrage orthodontique', 'N:AE', 'R:AE', 'CI:AE'],
    ], notes: [ETOILE] },
    { n: 8, t: 'Prothèses', page: 6, actes: [
      ['Soin prothétique à risque ou non de saignement', 'N:AE'],
      ['Prise d’empreintes', 'N:C'],
    ], notes: [] },
    { n: 9, t: 'Anesthésies locales et loco-régionales', page: 7, actes: [
      ['Anesthésie para-apicale ou loco-régionale', 'N:C', 'N:AE', 'N:AE'],
      ['Anesthésie intraligamentaire', 'N:AE', 'N:AE', 'R*#:AE'],
      ['Anesthésie ostéo-centrale', 'N:AE', 'N:AE', 'R*#:AE|nb40'],
    ], notes: [ETOILE, '# Anesthésie intraligamentaire et technique ostéo-centrale ne doivent être réalisées qu’en 2e intention.'] },
    { n: 10, t: 'Autres actes', page: 7, actes: [
      ['Acte de prévention non sanglant', 'N:AE'],
      ['Mise en place d’une digue', 'N:AE'],
      ['Soin restaurateur sans atteinte pulpaire', 'N:C'],
      ['Prise de radiographie dentaire', 'N:C'],
      ['Dépose de fil de suture', 'N:C'],
    ], notes: [] },
  ];

  /* Tableaux 11 (adulte) et 12 (enfant) : modalités de l'antibioprophylaxie (hors AMM, grade AE) */
  const MODALITES_PROPHYLAXIE = {
    adulte: { n: 11, page: 8, lignes: [
      { cas: 'Antibioprophylaxie pré-opératoire en prise unique', ind: 'Pour toutes les indications hormis les cas particuliers ci-dessous',
        prem: ['Par voie orale 30 à 60 min avant l’acte* : **Amoxicilline** 2 g', 'Par voie injectable au plus tôt 60 min avant et au plus tard avant l’incision chirurgicale ou le début de la procédure interventionnelle : **Amoxicilline IV** 2 g'],
        alt: ['Par voie orale 30 à 60 min avant l’acte* : **Clarithromycine** 500 mg ; **Azithromycine** 500 mg ; **Pristinamycine** 1 g', 'Par voie injectable au plus tôt 60 min avant et au plus tard avant l’incision chirurgicale ou le début de la procédure interventionnelle : **Céfazoline IV/IM** 1 g ; **Ceftriaxone IV/IM** 1 g ; **Clindamycine IV** 900 mg'] },
      { cas: 'Cas particuliers nécessitant une antibioprophylaxie post-opératoire', ind: 'Évènement indésirable per-opératoire : communication bucco-sinusienne, accident d’exposition à l’hypochlorite de sodium, emphysème cervico-facial',
        prem: ['**Amoxicilline** 1 g, 2 fois par jour, durant 5 jours'],
        alt: ['**Clarithromycine** 500 mg, 2 fois par jour, durant 5 jours', '**Azithromycine** 500 mg, 1 fois par jour, durant 3 jours', '**Pristinamycine** 1 g, 2 fois par jour, durant 5 jours'] },
      { cas: 'Cas particuliers nécessitant une antibioprophylaxie post-opératoire', ind: 'Plaie fortement souillée, plaie par morsure de mammifère',
        prem: ['**Association amoxicilline + acide clavulanique** 1 g + 125 mg, 3 fois par jour, durant 5 jours'],
        alt: ['**Pristinamycine** 1 g, 3 fois par jour, durant 5 jours', '**Clindamycine** 600 mg, 3 fois par jour, durant 5 jours'] },
      { cas: 'Cas particuliers nécessitant une antibioprophylaxie pré- et post-opératoire', ind: 'Acte chirurgical exposant l’os chez le patient à haut risque d’ostéonécrose des mâchoires',
        prem: ['**Amoxicilline** 2 g, 1 h avant l’intervention*, puis 500 mg, 3 fois par jour, durant 7 jours'],
        alt: ['**Clarithromycine** 500 mg, 1 h avant l’intervention*, puis 500 mg, 2 fois par jour, durant 7 jours', '**Azithromycine** 500 mg, 1 h avant l’intervention*, puis 500 mg, 1 fois par jour, durant 2 jours', '**Pristinamycine** 1 g, 1 h avant l’intervention*, puis 1 g, 2 fois par jour, durant 7 jours'] },
    ], notes: ['Remarque : les prescriptions hors AMM s’effectuent sous la seule responsabilité du prescripteur qui doit en informer le patient.', '* En cas d’oubli accidentel d’administration de l’antibioprophylaxie ou lors d’un acte réalisé en urgence, l’antibiotique peut être pris jusqu’à 2 heures après le geste (grade AE).', 'Abréviations : IM : intramusculaire, IV : intraveineux.'] },
    enfant: { n: 12, page: 9, lignes: [
      { cas: 'Antibioprophylaxie pré-opératoire en prise unique', ind: 'Pour toutes les indications hormis les cas particuliers ci-dessous',
        prem: ['Par voie orale 30 à 60 min avant l’acte* : **Amoxicilline** 50 mg/kg, sans dépasser 2 g', 'Par voie injectable au plus tôt 60 min avant et au plus tard avant l’incision chirurgicale ou le début de la procédure interventionnelle : **Amoxicilline IV** 50 mg/kg, sans dépasser 2 g'],
        alt: ['Par voie orale 30 à 60 min avant l’acte* : **Clarithromycine** 15 mg/kg, sans dépasser 500 mg ; **Azithromycine** 20 mg/kg, sans dépasser 500 mg ; **Pristinamycine** 25 mg/kg, sans dépasser 1 g', 'Par voie injectable au plus tôt 60 min avant et au plus tard avant l’incision chirurgicale ou le début de la procédure interventionnelle : **Céfazoline IV/IM** 50 mg/kg, sans dépasser 1 g ; **Ceftriaxone IV/IM** 50 mg/kg, sans dépasser 1 g ; **Clindamycine IV** 20 mg/kg, sans dépasser 900 mg'] },
      { cas: 'Cas particuliers nécessitant une antibioprophylaxie post-opératoire', ind: 'Évènement indésirable per-opératoire : communication bucco-sinusienne, accident d’exposition à l’hypochlorite de sodium, emphysème cervico-facial',
        prem: ['**Amoxicilline** 50 mg/kg/j, sans dépasser 2 g/j, en 3 prises**, durant 5 jours'],
        alt: ['**Clarithromycine** 15 mg/kg/j, sans dépasser 1 g/j, en 2 prises, durant 5 jours', '**Azithromycine** 20 mg/kg/j, sans dépasser 500 mg/j, en 1 prise, durant 3 jours', '**Pristinamycine** 50 mg/kg/j, sans dépasser 2 g/j, en 3 prises**, durant 5 jours'] },
      { cas: 'Cas particuliers nécessitant une antibioprophylaxie post-opératoire', ind: 'Plaie fortement souillée, plaie par morsure de mammifère',
        prem: ['**Association amoxicilline + acide clavulanique** 80 mg/kg/j équivalent amoxicilline, sans dépasser 3 g/j, en 3 prises**, durant 5 jours'],
        alt: ['**Pristinamycine** 50 mg/kg/j, sans dépasser 3 g/j, en 3 prises**, durant 5 jours', '**Clindamycine** 30 mg/kg/j, sans dépasser 1 800 mg/j, en 3 prises**, durant 5 jours'] },
      { cas: 'Cas particuliers nécessitant une antibioprophylaxie pré- et post-opératoire', ind: 'Acte chirurgical exposant l’os chez le patient à haut risque d’ostéonécrose des mâchoires',
        prem: ['**Amoxicilline** 50 mg/kg, sans dépasser 2 g, 1 h avant l’intervention*, puis 50 mg/kg/j, sans dépasser 1,5 g, en 3 prises**, durant 7 jours'],
        alt: ['**Clarithromycine** 15 mg/kg, sans dépasser 500 mg, 1 h avant l’intervention*, puis 15 mg/kg/j, sans dépasser 1 g/j, en 2 prises, durant 7 jours', '**Azithromycine** 20 mg/kg, sans dépasser 500 mg, 1 h avant l’intervention*, puis 20 mg/kg/j, sans dépasser 500 mg/j, en 1 prise, durant 2 jours', '**Pristinamycine** 25 mg/kg, sans dépasser 1 g, 1 h avant l’intervention*, puis 50 mg/kg/j, sans dépasser 2 g/j, en 3 prises**, durant 7 jours'] },
    ], notes: ['Remarques : chez l’enfant, pas de comprimés ou de gélules à avaler avant 6 ans. Les prescriptions hors AMM s’effectuent sous la seule responsabilité du prescripteur qui doit en informer le patient et son représentant légal.', '* En cas d’oubli accidentel d’administration de l’antibioprophylaxie ou lors d’un acte réalisé en urgence, l’antibiotique peut être pris jusqu’à 2 heures après le geste.', '** Ou en 2 prises par jour si la répartition des doses en 3 prises par jour n’est pas possible.', 'Abréviations : IM : intramusculaire, IV : intraveineux.'] },
  };

  /* Tableau 13 : indications de l'antibiothérapie curative (tous les patients) */
  const CURATIF = { n: 13, page: 11, groupes: [
    { t: 'Endodontie', items: [
      ['Pulpite', 'N:C'],
      ['Parodontite apicale aiguë', 'N*:B'],
      ['Abcès apical aigu', 'N*:B'],
      ['Parodontite apicale chronique', 'N:C'],
      ['Abcès apical chronique', 'N:C'],
      ['Flambée infectieuse (flare-up infectieux)', 'N*:AE'],
    ] },
    { t: 'Parodontologie', items: [
      ['Gingivite', 'N:B'],
      ['Parodontite (hors cas ci-dessous)', 'N:A'],
      ['Parodontite de stade III/IV ET inadéquation entre la quantité de biofilm et la destruction/inflammation parodontale ET ratio pourcentage de perte osseuse/âge > 1 (classification de Chicago, 2017)', 'R:AE|derniere'],
      ['Poches parodontales résiduelles', 'N:AE'],
      ['Abcès parodontal', 'N*:AE'],
      ['Abcès endo-parodontal', 'N*:AE'],
      ['Maladie parodontale nécrosante sans atteinte systémique', 'N*:C'],
      ['Maladie parodontale nécrosante avec atteinte systémique (lymphadénopathie, fièvre…)', 'R:C'],
    ] },
    { t: 'Implantologie et régénération tissulaire', items: [
      ['Mucosite péri-implantaire', 'N:B'],
      ['Péri-implantite', 'N*#:C'],
      ['Infection de greffe osseuse ou gingivale', 'R:AE'],
    ] },
    { t: 'Chirurgie orale : infections locales et loco-régionales', items: [
      ['Inflammation d’origine péricoronaire (péricoronarite)', 'N:C'],
      ['Infection d’origine péricoronaire avec signe(s) d’extension locale (suppuration), régionale (tuméfaction, trismus) ou systémique (lymphadénopathie, fièvre)', 'R:C'],
      ['Alvéolite sèche', 'N:C'],
      ['Alvéolite suppurée', 'N*:AE'],
      ['Ostéite', 'R:AE'],
      ['Ostéomyélite', 'R:AE'],
      ['Sinusite maxillaire aiguë d’origine dentaire', 'R:C'],
      ['Sialadénite bactérienne', 'R:C'],
    ] },
    { t: 'Cellulite (dermohypodermite)', items: [
      ['Infection avec signe d’extension locale (suppuration), régionale (tuméfaction, trismus) ou systémique (lymphadénopathie, fièvre)', 'R:B'],
    ] },
    { t: 'Ostéonécrose des mâchoires', items: [
      ['Ostéonécrose des mâchoires sans signe d’infection', 'N:C'],
      ['Ostéonécrose des mâchoires avec signe d’extension locale (suppuration), régionale (tuméfaction, trismus) ou systémique (lymphadénopathie, fièvre)', 'R:C'],
    ] },
  ], notes: [
    '* Antibiothérapie recommandée pour les patients à haut risque d’endocardite infectieuse et pour les patients à risque infectieux augmenté ; antibiothérapie recommandée si signe d’extension locale (suppuration), régionale (tuméfaction, trismus) ou systémique (lymphadénopathie, fièvre) ; antibiothérapie possible si un geste local ne peut pas être réalisé (grade AE).',
    '# Pour les patients à haut risque d’endocardite infectieuse, tout traitement de la péri-implantite est contre-indiqué (cf. recommandation HAS, 2024 : Prise en charge bucco-dentaire des patients à risque d’endocardite infectieuse).',
  ] };

  /* Tableaux 14 (adulte) et 15 (enfant) : modalités de l'antibiothérapie curative (grade AE) */
  const LISTE_ETOILE = ['Parodontite apicale aiguë', 'Abcès apical aigu', 'Flambée infectieuse (flare-up infectieux)', 'Abcès parodontal', 'Abcès endo-parodontal', 'Péri-implantite', 'Alvéolite suppurée*'];
  const COND = 'Uniquement pour les patients à haut risque d’endocardite infectieuse et pour les patients à risque infectieux augmenté, ou en présence de signes d’extension locale (suppuration), régionale (tuméfaction, trismus) ou systémique (lymphadénopathie, fièvre), ou possiblement si un geste local ne peut pas être réalisé';
  const MPN = ['Maladie parodontale nécrosante avec atteinte systémique (lymphadénopathie, fièvre…)', 'Maladie parodontale nécrosante sans atteinte systémique uniquement pour les patients à haut risque d’endocardite infectieuse et pour les patients à risque infectieux augmenté, ou possiblement si un geste local ne peut pas être réalisé'];
  const OS = ['Ostéite', 'Ostéomyélite', 'Ostéonécrose des mâchoires avec signe d’extension locale (suppuration), régionale (tuméfaction, trismus) ou systémique (lymphadénopathie, fièvre)'];
  const P2 = ' (prolonger de 2 jours en cas de persistance d’une symptomatologie)';
  const MODALITES_CURATIF = {
    adulte: { n: 14, page: 12, lignes: (() => {
      const deux = ['**Association amoxicilline + métronidazole** 1 g + 500 mg, 3 fois par jour, durant 3 jours' + P2, '**Association amoxicilline + acide clavulanique** 1 g + 125 mg, 3 fois par jour, durant 3 jours' + P2, 'En alternative en cas d’allergie avérée ou d’anaphylaxie probable aux pénicillines, de contre-indication ou de rupture de stock : **Association clarithromycine + métronidazole** (hors AMM) 500 mg, 2 fois par jour + 500 mg, 3 fois par jour, durant 3 jours' + P2];
      const altA = ['**Clarithromycine** (hors AMM) 500 mg, 2 fois par jour, durant 3 jours' + P2, '**Azithromycine** 500 mg, 1 fois par jour, durant 3 jours', '**Pristinamycine** (hors AMM) 1 g, 2 fois par jour, durant 3 jours' + P2];
      const amox = ['**Amoxicilline** 1 g, 3 fois par jour, durant 3 jours' + P2];
      return [
        { ind: [COND + ' :'], liste: LISTE_ETOILE, prem: amox, alt: altA, deux },
        { ind: ['Infection de greffe osseuse ou gingivale', 'Sialadénite bactérienne', 'Cellulite cervico-faciale (dermohypodermite)'], prem: amox, alt: altA, deux },
        { ind: ['Infection d’origine péricoronaire avec signe d’extension locale (suppuration), régionale (tuméfaction, trismus) ou systémique (lymphadénopathie, fièvre)'], prem: amox, alt: ['**Métronidazole** 500 mg, 3 fois par jour, durant 3 jours' + P2], deux },
        { ind: MPN, prem: ['**Métronidazole** 500 mg, 3 fois par jour, durant 3 jours' + P2], alt: ['**Amoxicilline** 1 g, 3 fois par jour, durant 3 jours' + P2], deux },
        { ind: ['Parodontite de stade III/IV ET inadéquation entre la quantité de biofilm et la destruction/inflammation parodontale ET ratio pourcentage de perte osseuse/âge > 1 (classification de Chicago, 2017)'], prem: ['**Association amoxicilline + métronidazole** 500 mg + 500 mg, 3 fois par jour, durant 3 jours'], alt: ['**Métronidazole** 500 mg, 3 fois par jour, durant 3 jours', '**Azithromycine** 500 mg, 1 fois par jour, durant 3 jours'], deux: ['Non applicable'] },
        { ind: ['Sinusite maxillaire aiguë d’origine dentaire'], prem: ['**Association amoxicilline + acide clavulanique** 1 g + 125 mg, 3 fois par jour, durant 7 jours'], alt: ['En alternative en cas d’allergie aux pénicillines (sans contre-indication aux céphalosporines) : **Cefpodoxime proxétil** 200 mg, 2 fois par jour, durant 5 jours ; **Céfuroxime axétil** 250 mg, 2 fois par jour, durant 5 jours', 'En alternative en cas de contre-indication aux β-lactamines : **Pristinamycine** 1 g, 2 fois par jour, durant 4 jours'], deux: ['Avis spécialisé ORL'] },
        { ind: OS, prem: ['**Association amoxicilline + acide clavulanique** 1 g + 125 mg, 3 fois par jour, durant au moins 14 jours et jusqu’à amendement des signes infectieux locaux#'], alt: ['**Association clarithromycine + métronidazole** (hors AMM) 500 mg, 2 fois par jour + 500 mg, 3 fois par jour, durant au moins 14 jours et jusqu’à amendement des signes infectieux locaux#'], deux: ['Antibiothérapie adaptée aux résultats du prélèvement bactériologique osseux'] },
      ];
    })(), notes: ['Remarque : les prescriptions hors AMM s’effectuent sous la seule responsabilité du prescripteur qui doit en informer le patient.', '* Pour l’alvéolite suppurée, la suppuration locale n’est pas un critère suffisant à lui seul pour poser l’indication d’antibiothérapie curative.', '# Un prélèvement osseux pour analyse microbiologique est conseillé avant d’initier l’antibiothérapie afin d’adapter la prescription à l’antibiogramme.'] },
    enfant: { n: 15, page: 14, lignes: (() => {
      const deux = ['**Association amoxicilline + métronidazole** 50 mg/kg/j + 30 mg/kg/j, sans dépasser les doses adultes, en 3 prises**, durant 3 jours' + P2, '**Association amoxicilline + acide clavulanique** 80 mg/kg/j équivalent amoxicilline, sans dépasser 3 g/j, en 3 prises**, durant 3 jours' + P2, 'En alternative en cas d’allergie avérée ou d’anaphylaxie probable aux pénicillines, de contre-indication ou de rupture de stock : **Association clarithromycine + métronidazole** (hors AMM) 15 mg/kg/j, en 2 prises + 30 mg/kg/j, en 3 prises**, sans dépasser les doses adultes, durant 3 jours' + P2];
      const altA = ['**Clarithromycine** (hors AMM) 15 mg/kg/j, sans dépasser 1 g/j, en 2 prises, durant 3 jours' + P2, '**Azithromycine** 20 mg/kg/j, sans dépasser 500 mg/j, en 1 prise, durant 3 jours', '**Pristinamycine** (hors AMM) 50 mg/kg/j, sans dépasser 2 g/j, en 3 prises**, durant 3 jours' + P2];
      const amox = ['**Amoxicilline** 50 mg/kg/j, sans dépasser 3 g/j, en 3 prises**, durant 3 jours' + P2];
      return [
        { ind: [COND + ' :'], liste: LISTE_ETOILE, prem: amox, alt: altA, deux },
        { ind: ['Infection de greffe osseuse ou gingivale', 'Sialadénite bactérienne'], prem: amox, alt: altA, deux },
        { ind: ['Cellulite cervico-faciale (dermohypodermite)'], prem: ['**Amoxicilline** 80 à 100 mg/kg/j, sans dépasser 3 g/j, en 3 prises**, durant 3 jours' + P2], alt: altA, deux },
        { ind: ['Infection d’origine péricoronaire avec signe d’extension locale (suppuration), régionale (tuméfaction, trismus) ou systémique (lymphadénopathie, fièvre)'], prem: amox, alt: ['**Métronidazole** 30 mg/kg/j, sans dépasser 1,5 g/j, en 3 prises**, durant 3 jours' + P2], deux },
        { ind: MPN, prem: ['**Métronidazole** 30 mg/kg/j, sans dépasser 1,5 g/j, en 3 prises**, durant 3 jours' + P2], alt: ['**Amoxicilline** 50 mg/kg/j, sans dépasser 3 g/j, en 3 prises**, durant 3 jours' + P2], deux },
        { ind: ['Sinusite maxillaire aiguë d’origine dentaire'], prem: ['**Association amoxicilline + acide clavulanique** 80 mg/kg/j équivalent amoxicilline, sans dépasser 3 g/j, en 3 prises**, durant 10 jours'], alt: ['En alternative en cas d’allergie aux pénicillines (sans contre-indication aux céphalosporines) : **Cefpodoxime proxétil** 8 mg/kg/j, sans dépasser 400 mg/j, en 2 prises, durant 10 jours', 'En alternative en cas d’allergie aux β-lactamines : **Association sulfaméthoxazole + triméthoprime** 30 mg/kg/j + 6 mg/kg/j, en 2 prises, sans dépasser 800 mg/160 mg par jour, durant 10 jours'], deux: ['Avis spécialisé ORL'] },
        { ind: OS, prem: ['**Association amoxicilline + acide clavulanique** 80 mg/kg/j équivalent amoxicilline, sans dépasser 3 g/j, en 3 prises**, durant au moins 14 jours et jusqu’à amendement des signes infectieux locaux#'], alt: ['**Association clarithromycine + métronidazole** (hors AMM) 15 mg/kg/j, en 2 prises + 30 mg/kg/j, en 3 prises**, sans dépasser les doses adultes, durant au moins 14 jours et jusqu’à amendement des signes infectieux locaux#'], deux: ['Antibiothérapie adaptée aux résultats du prélèvement bactériologique osseux'] },
      ];
    })(), notes: ['Remarques : chez l’enfant, pas de comprimés ou de gélules à avaler avant 6 ans. Les prescriptions hors AMM s’effectuent sous la seule responsabilité du prescripteur qui doit en informer spécifiquement le patient et son représentant légal.', '* Pour l’alvéolite suppurée, la suppuration locale n’est pas un critère suffisant à lui seul pour poser l’indication d’antibiothérapie curative.', '** Ou en 2 prises par jour si la répartition des doses en 3 prises par jour n’est pas possible.', '# Un prélèvement osseux pour analyse microbiologique est conseillé avant d’initier l’antibiothérapie afin d’adapter la prescription à l’antibiogramme.'] },
  };

  /* L'essentiel (fiche de synthèse, p. 1-2) */
  const ESSENTIEL = [
    'Les douleurs dentaires sont majoritairement d’origine inflammatoire et se traitent par un geste étiologique rapide associé si nécessaire à des antalgiques.',
    'L’antibioprophylaxie n’est indiquée que pour des interventions identifiées comme présentant un risque significatif d’infection. Elle n’est pas justifiée pour tous les actes bucco-dentaires et son recours doit être limité aux situations où le bénéfice est avéré.',
    'Les indications de l’antibioprophylaxie sont définies en fonction de la catégorie de patients concernée : population générale, patients à risque infectieux augmenté ou patients à haut risque d’ostéonécrose des mâchoires.',
    'Lorsqu’une antibiothérapie est indiquée, il est recommandé de la prescrire en complément d’un geste local visant à effectuer un drainage ou à traiter la cause de l’infection (incision, débridement, détartrage/surfaçage, pulpectomie ou avulsion).',
    'L’hypothèse selon laquelle les infections doivent être traitées au-delà de la disparition des symptômes est actuellement discutée. Pour de nombreuses infections, un traitement de courte durée a montré des résultats cliniques similaires à ceux d’un traitement de plus longue durée.',
    'Dans la majorité des situations, l’antibiotique de choix en première intention est l’amoxicilline.',
    'Pour une antibioprophylaxie, la posologie à appliquer chez l’adulte est de 2 g à administrer 1 h avant le geste (et jusqu’à 2 h après en cas d’oubli ou d’urgence) et chez l’enfant de 50 mg/kg, sans dépasser 2 g. Pour une antibiothérapie, la posologie à appliquer chez l’adulte est de 1 g, 3 fois par jour, pendant 3 jours et chez l’enfant, 50 mg/kg/j, sans dépasser 3 g/j.',
    'Toute antibiothérapie nécessite une réévaluation (en consultation, téléconsultation ou à défaut par téléphone) à 48 ou 72 h de l’instauration du traitement.',
    'Les situations cliniques justifiant d’une bithérapie antibiotique en 1re intention sont exceptionnelles : ostéites, ostéomyélites, sinusites maxillaires aiguës d’origine dentaire, ostéonécroses des mâchoires surinfectées, après la dernière séance de traitement de certaines parodontites de stade III/IV, traumatisme avec plaie fortement souillée ou avec plaie par morsure de mammifère.',
    'Il est recommandé que les praticiens informent les patients du danger d’une automédication antibiotique (spectre inadapté, développement de résistances, infection décapitée, risque d’effets indésirables…).',
    'L’étude de la littérature n’a montré aucun bénéfice à la prescription d’une antibiothérapie concomitante à la prescription d’anti-inflammatoires, qu’ils soient stéroïdiens ou non stéroïdiens. Il est donc recommandé de ne pas recourir systématiquement à la prescription d’antibiotiques lors d’une prescription d’anti-inflammatoires.',
    'Il est recommandé de ne pas utiliser une antibiothérapie locale en pratique bucco-dentaire, quels que soient le traitement ou la pathologie.',
  ];
  const POPULATIONS = [
    ['Population générale', 'incluant les patients à risque infectieux faible ou modéré et à faible risque d’ostéonécrose des mâchoires'],
    ['Patients à risque infectieux augmenté', 'patients qui, de par leurs antécédents ou leur situation médicale actuelle (pathologie, traitements médicamenteux…), présentent un risque accru de complication infectieuse (locale, générale ou à distance) dans le cadre d’une prise en charge bucco-dentaire, par rapport à la population générale'],
    ['Patients à haut risque d’ostéonécrose des mâchoires', ''],
  ];
  const GRADES = [
    ['A', 'Preuve scientifique établie', 'Fondée sur des études de fort niveau de preuve (niveau de preuve 1) : essais comparatifs randomisés de forte puissance et sans biais majeur ou méta-analyse d’essais comparatifs randomisés, analyse de décision basée sur des études bien menées.'],
    ['B', 'Présomption scientifique', 'Fondée sur une présomption scientifique fournie par des études de niveau intermédiaire de preuve (niveau de preuve 2), comme des essais comparatifs randomisés de faible puissance, des études comparatives non randomisées bien menées, des études de cohorte.'],
    ['C', 'Faible niveau de preuve', 'Fondée sur des études de moindre niveau de preuve, comme des études cas-témoins (niveau de preuve 3), des études rétrospectives, des séries de cas, des études comparatives comportant des biais importants (niveau de preuve 4).'],
    ['AE', 'Accord d’experts', 'En l’absence d’études, les recommandations sont fondées sur un accord entre experts du groupe de travail, après consultation du groupe de lecture. L’absence de gradation ne signifie pas que les recommandations ne sont pas pertinentes et utiles. Elle doit, en revanche, inciter à engager des études complémentaires.'],
  ];
  const DOCUMENTS = [
    { t: 'Fiche de synthèse', d: 'L’essentiel et les 15 tableaux (indications et modalités)', pages: 16, fichier: 'docs/has-2026-antibiotiques-fiche-synthese.pdf', taille: '360 Ko' },
    { t: 'Recommandations', d: 'Toutes les recommandations, avec leur grade', pages: 42, fichier: 'docs/has-2026-antibiotiques-recommandations.pdf', taille: '700 Ko' },
    { t: 'Argumentaire scientifique', d: 'Méthode, analyse de la littérature et justification de chaque recommandation', pages: 276, fichier: 'docs/has-2026-antibiotiques-argumentaire.pdf', taille: '3,4 Mo' },
  ];
  return { POPS, NB, PROPHYLAXIE, MODALITES_PROPHYLAXIE, CURATIF, MODALITES_CURATIF, ESSENTIEL, POPULATIONS, GRADES, DOCUMENTS,
    titre: 'Prescription des antibiotiques en pratique bucco-dentaire', date: 'Adoptée par le Collège de la HAS le 16 juillet 2026', page: 'https://www.has-sante.fr' };
})();
