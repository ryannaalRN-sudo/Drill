/* =====================================================================
   Drill — Topiques buccaux (Médicodex)
   ---------------------------------------------------------------------
   1. DM_MX : gels, sprays et bains de bouche vendus comme dispositifs
      médicaux. Ils ne sont pas dans la base publique des médicaments
      (ANSM) : leurs fiches reprennent la notice du fabricant, telle que
      publiée par Vidal (parapharmacie) ou reproduite par les pharmacies.
      Relu en décembre 2026. Seules les informations confirmées par ces
      sources sont écrites ici.
   2. TOPIQUES_MX : le classement de l'accueil de Médicodex. Les
      médicaments (m) sont ceux de la base ANSM, ouverts sur leur forme
      (f) ; les dispositifs médicaux (dm) renvoient à DM_MX.
   ===================================================================== */
const SRC_VIDAL_DM = 'Vidal, parapharmacie (notice du fabricant)';
const SRC_PHARMA_DM = 'Notice du fabricant reprise par les pharmacies en ligne ; Vidal (données administratives)';
const SANS_MANGER_30 = 'Ne pas manger ni boire pendant au moins 30 minutes après l’application.';

const DM_MX = [
  {
    id: 'hyalugel', nom: 'Hyalugel', labo: 'Cooper', statut: 'Dispositif médical de classe IIa',
    type: 'Acide hyaluronique', alias: 'acide hyaluronique hyaluronate de sodium aphte gencive gingivite',
    compo: 'Hyaluronate de sodium (acide hyaluronique).',
    indications: [
      'Gencives inflammées : gingivite, saignements, récessions, poches.',
      'Aphtes, petites plaies, blessures dues à une prothèse ou à un appareil d’orthodontie.',
      'Suites d’extraction et de chirurgie.'],
    formes: [
      { n: 'Gel buccal', p: 'tube de 20 ml', emploi: 'Étaler une fine couche sur la zone et masser doucement avec un doigt propre.',
        ordo: 'Appliquer une fine couche sur la zone 3 à 5 fois par jour, après les repas et le brossage, jusqu’à disparition des symptômes.' },
      { n: 'Spray', p: 'flacon de 20 ml', emploi: '1 à 2 pulvérisations sur la zone, flacon tenu droit.',
        ordo: '1 à 2 pulvérisations sur la zone 3 à 5 fois par jour, après les repas et le brossage, jusqu’à disparition des symptômes.' },
      { n: 'Bain de bouche', p: 'flacon de 150 ml', emploi: 'Rincer avec 10 ml pur (gobelet doseur) pendant 1 à 2 minutes, puis recracher sans avaler.',
        ordo: 'Bain de bouche avec 10 ml pur pendant 1 à 2 minutes, 3 à 5 fois par jour après les repas et le brossage, jusqu’à disparition des symptômes. Ne pas avaler.' }],
    rythme: '3 à 5 fois par jour, après une bonne hygiène buccale et les principaux repas, pendant 3 à 4 semaines, jusqu’à disparition des symptômes.',
    consignes: [SANS_MANGER_30],
    precautions: [
      'Gel et spray : pas avant 30 mois. Bain de bouche : pas avant 6 ans.',
      'Contre-indiqué en cas d’allergie à l’un des composants.',
      'Grossesse : peut être utilisé.',
      'Consulter si les symptômes persistent.'],
    src: SRC_VIDAL_DM, url: 'https://www.vidal.fr/parapharmacie/hyalugel-gel-bucc-76404.html'
  },
  {
    id: 'hyalugel-forte', nom: 'Hyalugel Forte', labo: 'Cooper', statut: 'Dispositif médical de classe IIb',
    type: 'Acide hyaluronique 0,8 %', alias: 'acide hyaluronique hyaluronate de sodium aphte plaie chirurgie implant extraction',
    compo: 'Hyaluronate de sodium 0,8 % (4 fois la concentration du gel classique), formule filmogène qui adhère à la muqueuse.',
    indications: [
      'Aphtes et plaies profondes.',
      'Après un soin traumatisant (chirurgie, pose d’implant, extraction, détartrage sous-gingival) : réduit la douleur et l’œdème, favorise la cicatrisation.'],
    formes: [
      { n: 'Gel buccal', p: 'tube de 8 ml avec canule', emploi: 'Juste après le soin, déposer une petite quantité sur la zone (canule ou doigt propre) et masser jusqu’à la recouvrir entièrement.',
        ordo: 'Appliquer une petite quantité sur la zone en massant jusqu’à la recouvrir, 1 à 2 fois par jour ou selon les besoins.' }],
    rythme: '1 à 2 fois par jour, ou selon les besoins, sauf avis contraire du praticien.',
    consignes: [],
    precautions: [
      'Contre-indiqué en cas d’allergie à l’un des composants.',
      'Selon le fabricant, utilisable chez l’enfant, la femme enceinte, la personne âgée et le diabétique.',
      'Consulter si les symptômes persistent.'],
    src: SRC_VIDAL_DM, url: 'https://www.vidal.fr/parapharmacie/hyalugel-forte-gel-bucc-214988.html'
  },
  {
    id: 'hyalugel-ado', nom: 'Hyalugel Ado', labo: 'Cooper', statut: 'Dispositif médical',
    type: 'Acide hyaluronique, 7 à 16 ans', alias: 'acide hyaluronique hyaluronate de sodium aphte gencive orthodontie adolescent enfant',
    compo: 'Hyaluronate de sodium. Sans sucre, sans alcool, sans colorant ni conservateur.',
    indications: [
      'Gencives inflammées ou qui saignent.',
      'Aphtes et plaies dues au port d’un appareil dentaire ou d’orthodontie.'],
    formes: [
      { n: 'Gel buccal', p: 'tube de 20 ml', emploi: 'Étaler une fine couche sur la zone et masser avec un doigt propre.',
        ordo: 'Appliquer une fine couche sur la zone 3 à 5 fois par jour, après les repas et le brossage, jusqu’à disparition des symptômes.' }],
    rythme: '3 à 5 fois par jour, après une bonne hygiène buccale et les principaux repas, jusqu’à disparition complète des symptômes.',
    consignes: [SANS_MANGER_30],
    precautions: [
      'Pour les 7 à 16 ans.',
      'Sans danger en cas d’ingestion accidentelle, selon le fabricant.',
      'Allaitement : sur avis médical.'],
    src: SRC_PHARMA_DM, url: 'https://www.vidal.fr/parapharmacie/hyalugel-ado-gel-bucc-129308.html'
  },
  {
    id: 'hyalugel-1eres-dents', nom: 'Hyalugel 1ères dents', labo: 'Cooper', statut: 'Dispositif médical de classe IIa',
    type: 'Poussées dentaires du nourrisson', alias: 'acide hyaluronique hyaluronate de sodium premieres dents poussee dentaire nourrisson bebe gencive',
    compo: 'Hyaluronate de sodium dans une matrice autoadhésive qui forme un film invisible. Sans alcool, sans sucre, sans conservateur.',
    indications: [
      'Gencives douloureuses et gonflées lors des poussées dentaires du nourrisson.',
      'Petits traumatismes des gencives du jeune enfant.'],
    formes: [
      { n: 'Gel oral', p: 'tube de 20 ml, goût neutre', emploi: 'Mains lavées, prendre une faible quantité sur un doigt et masser la gencive jusqu’à la recouvrir.',
        ordo: 'Masser la gencive avec une faible quantité de gel 3 à 6 fois par jour, de préférence après les repas et avant le coucher.' }],
    rythme: '3 à 6 fois par jour, de préférence après les repas et avant le coucher, ou si besoin.',
    consignes: [],
    precautions: [
      'Contre-indiqué en cas d’allergie à l’un des composants.',
      'Demander un avis médical si les symptômes persistent ou si d’autres produits sont utilisés.'],
    src: SRC_VIDAL_DM, url: 'https://www.vidal.fr/parapharmacie/hyalugel-1eres-dents-gel-oral-163472.html'
  },
  {
    id: 'elugel', nom: 'Elugel', labo: 'Pierre Fabre Oral Care', statut: 'Dispositif médical',
    type: 'Chlorhexidine 0,20 % en gel', alias: 'chlorhexidine digluconate gel gencive plaque post operatoire parodontal implant',
    compo: 'Digluconate de chlorhexidine 0,20 %.',
    indications: [
      'Hygiène locale quand le brossage est impossible ou difficile : suites de chirurgie parodontale ou implantaire, gencives sensibles.',
      'Personnes qui ne peuvent pas se brosser les dents efficacement.',
      'Réduit la plaque dentaire.'],
    formes: [
      { n: 'Gel buccal', p: 'tube de 40 ml', emploi: 'Appliquer sur la zone au doigt ou avec une brosse à dents très souple.',
        ordo: 'Appliquer sur la zone au doigt ou avec une brosse à dents très souple, 3 fois par jour. Ne pas avaler.' }],
    rythme: '3 fois par jour.',
    consignes: ['Ne pas avaler.'],
    precautions: [
      'Pas avant 6 ans.',
      'Ne remplace pas le brossage après chaque repas, dès qu’il est de nouveau possible.',
      'Une utilisation prolongée peut colorer en brun les dents et la langue ; la coloration disparaît à l’arrêt.',
      'Grossesse, allaitement : sur avis médical.'],
    src: SRC_VIDAL_DM, url: 'https://www.vidal.fr/parapharmacie/elugel-gel-bucc-hygiene-buccodentaire-213520.html'
  },
  {
    id: 'cicalium', nom: 'Elgydium Clinic Cicalium', labo: 'Pierre Fabre Oral Care', statut: 'Dispositif médical de classe IIa',
    type: 'Gel filmogène cicatrisant', alias: 'cicalium elgydium aphte lesion orthodontie prothese gluconate de zinc taurine',
    compo: 'Gel filmogène : PVP, taurine, gluconate de zinc.',
    indications: [
      'Aphtes et lésions ulcéreuses.',
      'Irritations et lésions dues à une chirurgie, à des bagues d’orthodontie ou à une prothèse mal ajustée.'],
    formes: [
      { n: 'Gel buccal', p: 'tube de 8 ml avec applicateur', emploi: 'Appliquer directement sur la lésion avec l’applicateur.',
        ordo: 'Appliquer sur la lésion 3 à 4 fois par jour. Ne pas manger ni boire pendant 1 heure.' }],
    rythme: '3 à 4 fois par jour.',
    consignes: ['Ne pas manger ni boire pendant au moins 1 heure après l’application.'],
    precautions: [
      'Dès 4 ans.',
      'Contre-indiqué en cas d’allergie à l’un des composants.',
      'Se conserve 2 mois après ouverture.'],
    src: SRC_VIDAL_DM, url: 'https://www.vidal.fr/parapharmacie/elgydium-clinic-cicalium-gel-189205.html'
  },
  {
    id: 'bloxaphte', nom: 'Bloxaphte', labo: 'Bausch + Lomb', statut: 'Dispositif médical',
    type: 'Acide hyaluronique, aloe vera', alias: 'acide hyaluronique hyaluronate de sodium aloe vera aphte orthodontie morsure junior',
    compo: 'Hyaluronate de sodium, aloe vera, rose de Damas, polycarbophile (film protecteur). Sans alcool, sans sucre.',
    indications: [
      'Aphtes.',
      'Morsures, coupures et irritations dues à un appareil dentaire ou d’orthodontie.'],
    formes: [
      { n: 'Gel adulte', p: 'tube de 15 ml avec applicateur', emploi: 'Appliquer une petite quantité sur la lésion avec l’applicateur, après les repas.',
        ordo: 'Appliquer une petite quantité sur la lésion 2 à 3 fois par jour après les repas, pendant une semaine ou jusqu’à disparition des symptômes.' },
      { n: 'Gel junior', p: 'tube de 15 ml, goût fruits rouges', emploi: 'Appliquer une petite quantité sur la lésion avec l’applicateur, après les repas.',
        ordo: 'Appliquer une petite quantité sur la lésion 2 à 3 fois par jour après les repas, pendant une semaine ou jusqu’à disparition des symptômes.' },
      { n: 'Bain de bouche', p: 'flacon de 100 ml', emploi: '10 ml pur (un bouchon doseur), 2 fois par jour ou plus si besoin, après les repas.',
        ordo: 'Bain de bouche avec 10 ml pur, 2 fois par jour après les repas, pendant une semaine ou jusqu’à disparition des symptômes.' }],
    rythme: 'Gel : 2 à 3 fois par jour. Bain de bouche : 2 fois par jour. Après les repas, pendant une semaine ou jusqu’à disparition des symptômes.',
    consignes: [SANS_MANGER_30],
    precautions: [
      'Dès 30 mois.',
      'Grossesse, allaitement : sur avis médical.'],
    src: SRC_PHARMA_DM, url: 'https://www.vidal.fr/parapharmacie/bloxaphte-gel-adulte-188642.html'
  },
  {
    id: 'aftaclear', nom: 'GUM AftaClear', labo: 'Sunstar (GUM)', statut: 'Dispositif médical',
    type: 'Film protecteur, acide hyaluronique', alias: 'gum aftaclear afta clear acide hyaluronique hyaluronate de sodium aphte orthodontie prothese brulure',
    compo: 'Hyaluronate de sodium, PVP, polycarbophile, taurine, extraits de gingembre et de bisabolol (film protecteur).',
    indications: [
      'Aphtes.',
      'Blessures dues à un appareil d’orthodontie, irritations dues à une prothèse.',
      'Petites lésions et brûlures légères de la muqueuse buccale.'],
    formes: [
      { n: 'Gel', p: 'tube de 10 ml', emploi: 'Appliquer 1 cm de gel sur la lésion, jusqu’à 3 fois par jour, après les repas.',
        ordo: 'Appliquer 1 cm de gel sur la lésion jusqu’à 3 fois par jour après les repas, pendant une semaine.' },
      { n: 'Spray', p: 'flacon de 15 ml', emploi: '1 pulvérisation sur la lésion, jusqu’à 3 fois par jour, après les repas.',
        ordo: '1 pulvérisation sur la lésion jusqu’à 3 fois par jour après les repas, pendant une semaine.' },
      { n: 'Bain de bouche', p: 'flacon de 120 ml', emploi: 'Rincer avec 10 ml, 2 à 3 fois par jour après les repas, puis recracher sans avaler.',
        ordo: 'Bain de bouche avec 10 ml, 2 à 3 fois par jour après les repas, pendant une semaine. Ne pas avaler.' }],
    rythme: 'Après les repas, pendant une semaine, sauf avis contraire.',
    consignes: [SANS_MANGER_30],
    precautions: [
      'Gel et spray : dès 2 ans (10 kg). Bain de bouche : dès 6 ans. Sous la surveillance d’un adulte.',
      'Contre-indiqué en cas d’allergie à l’un des composants.',
      'Grossesse, allaitement : sur avis médical.'],
    src: 'Notice du fabricant reprise par les pharmacies en ligne', url: ''
  },
  {
    id: 'hydral', nom: 'GUM Hydral', labo: 'Sunstar (GUM)', statut: 'Dispositif médical',
    type: 'Bouche sèche, humectant', alias: 'gum hydral bouche seche xerostomie hyposialie salive betaine taurine acide hyaluronique',
    compo: 'Agents humectants : bétaïne, taurine, hyaluronate de sodium.',
    indications: [
      'Sécheresse buccale par manque de salive : médicaments, chimiothérapie, radiothérapie, âge.'],
    formes: [
      { n: 'Gel humectant', p: 'tube de 50 ml', emploi: 'Appliquer 1 à 2 cm de gel sur les gencives et/ou la langue, surtout le soir au coucher et la nuit.',
        ordo: 'Appliquer 1 à 2 cm de gel sur les gencives et la langue, jusqu’à 10 fois par jour, en particulier le soir et la nuit, pendant 30 jours au plus.' },
      { n: 'Spray humectant', p: 'flacon de 50 ml', emploi: '2 à 4 pulvérisations directement dans la bouche, sans rincer.',
        ordo: '2 à 4 pulvérisations dans la bouche, jusqu’à 10 fois par jour, pendant 30 jours au plus.' }],
    rythme: 'Jusqu’à 10 fois par jour, sur une période allant jusqu’à 30 jours.',
    consignes: [],
    precautions: [
      'Dès 7 ans, sous la surveillance d’un adulte.',
      'Convient aux porteurs de prothèse amovible.',
      'Contre-indiqué en cas d’allergie à l’un des composants.'],
    src: 'Notice du fabricant reprise par les pharmacies en ligne', url: ''
  },
  {
    id: 'aequasyal', nom: 'Aequasyal', labo: 'Grimberg', statut: 'Dispositif médical de classe I',
    type: 'Bouche sèche, film lipidique', alias: 'aequasyal bouche seche xerostomie hyposialie asialie radiotherapie salive',
    compo: 'Triesters de glycérol oxydés (huile de maïs) 94,4 % : film lipidique qui protège et lubrifie. Contient de l’aspartame.',
    indications: [
      'Hyposialie ou asialie d’origine médicamenteuse ou après radiothérapie, chez l’adulte : traitement symptomatique de la bouche sèche.'],
    formes: [
      { n: 'Spray buccal', p: 'flacon de 40 ml (400 doses)', emploi: 'Agiter. Une pulvérisation à l’intérieur de chaque joue, puis étaler avec la langue. Flacon tenu droit.',
        ordo: 'Une pulvérisation à l’intérieur de chaque joue, à étaler avec la langue, 3 à 4 fois par jour.' }],
    rythme: '3 à 4 fois par jour.',
    consignes: [],
    precautions: [
      'Réservé à l’adulte.',
      'Grossesse, allaitement : ne pas utiliser (pas d’étude).',
      'Contient de l’aspartame.',
      'Oxygénothérapie : déconseillé avec l’oxygène liquide (corps gras).',
      'Arrêter et consulter en cas de réaction allergique.'],
    src: SRC_VIDAL_DM, url: 'https://www.vidal.fr/parapharmacie/aequasyal-spray-buccal-72496.html'
  },
  {
    id: 'xeroleave', nom: 'Elgydium Clinic Xeroleave', labo: 'Pierre Fabre Oral Care', statut: 'Dispositif médical de classe IIa',
    type: 'Bouche sèche, substitut salivaire', alias: 'xeroleave elgydium bouche seche xerostomie hyposialie salive artificielle substitut salivaire',
    compo: 'Substitut salivaire lubrifiant : glycérine, PVP, xylitol, gomme xanthane, extrait de guimauve. Sans alcool ni sucre.',
    indications: [
      'Bouche sèche par hyposialie ou asialie médicamenteuse ou après radiothérapie.',
      'Sécheresse buccale du sujet âgé.'],
    formes: [
      { n: 'Spray', p: 'flacon de 70 ml, pompe doseuse', emploi: '1 pulvérisation dans la joue gauche, 1 dans la joue droite et 1 sur la langue.',
        ordo: '1 pulvérisation dans chaque joue et 1 sur la langue, jusqu’à 8 fois par jour, pendant 14 jours au plus.' }],
    rythme: 'Jusqu’à 8 fois par jour (24 pulvérisations au plus par jour), pendant 14 jours au plus.',
    consignes: [],
    precautions: [
      'Pas chez l’enfant, ni pendant la grossesse ou l’allaitement.',
      'Pas plus de 14 jours (pas de données au-delà).',
      'À utiliser dans les 2 mois après la première utilisation.',
      'Arrêter en cas de sensation de brûlure.'],
    src: SRC_VIDAL_DM, url: 'https://www.vidal.fr/parapharmacie/elgydium-clinic-xeroleave-spray-bucc-183875.html'
  }
];

/* Accueil de Médicodex : les topiques par usage.
   m = spécialité de la base ANSM (nom exact), f = forme à ouvrir ; dm = dispositif médical ci-dessus */
const TOPIQUES_MX = [
  { c: 'Aphtes et plaies', l: [
    { dm: 'hyalugel' }, { dm: 'hyalugel-forte' }, { dm: 'bloxaphte' }, { dm: 'aftaclear' }, { dm: 'cicalium' }, { dm: 'hyalugel-ado' },
    { m: 'PANSORAL', t: 'Pansoral', s: 'Salicylate de choline, cétalkonium · gel' },
    { m: 'BUCCOBET', t: 'Buccobet', s: 'Bétaméthasone · corticoïde local' }] },
  { c: 'Gencives', l: [
    { m: 'PAROEX', t: 'Paroex', s: 'Chlorhexidine 0,12 % · bain de bouche' },
    { m: 'ELUDRILPERIO', t: 'Eludrilperio', s: 'Chlorhexidine 0,20 % · bain de bouche' },
    { m: 'ELUDRIL', t: 'Eludril', s: 'Chlorhexidine, chlorobutanol · bain de bouche' },
    { dm: 'elugel' },
    { m: 'PYRALVEX', t: 'Pyralvex', s: 'Rhubarbe, acide salicylique · gel ou solution' },
    { m: 'HEXTRIL', t: 'Hextril', s: 'Hexétidine 0,1 % · bain de bouche' },
    { m: 'PAROCLINE', t: 'Parocline', s: 'Minocycline 2 % · gel en poche parodontale' },
    { dm: 'hyalugel' }] },
  { c: 'Douleur', l: [
    { m: 'DYNEXAN', t: 'Dynexan', s: 'Lidocaïne 2 % · crème buccale' },
    { m: 'XYLOCAINE VISQUEUSE', t: 'Xylocaïne visqueuse', s: 'Lidocaïne 2 % · gel oral' },
    { m: 'AFTAGEL', t: 'Aftagel', s: 'Lidocaïne, zinc · gel buccal' },
    { m: 'PANSORAL', t: 'Pansoral', s: 'Salicylate de choline, cétalkonium · gel' },
    { m: 'DOLODENT', t: 'Dolodent', s: 'Amyléine · solution gingivale' },
    { dm: 'hyalugel-1eres-dents' }] },
  { c: 'Mycoses et herpès', l: [
    { m: 'DAKTARIN', t: 'Daktarin', s: 'Miconazole 2 % · gel buccal' },
    { m: 'LORAMYC', t: 'Loramyc', s: 'Miconazole · comprimé muco-adhésif' },
    { m: 'FUNGIZONE', t: 'Fungizone', s: 'Amphotéricine B · suspension buvable' },
    { m: 'MYCOSTATINE', t: 'Mycostatine', s: 'Nystatine · suspension buvable' },
    { m: 'ZOVIRAX', f: '5 %, crème', t: 'Zovirax crème', s: 'Aciclovir 5 % · herpès labial' }] },
  { c: 'Bouche sèche', l: [
    { dm: 'aequasyal' }, { dm: 'hydral' }, { dm: 'xeroleave' },
    { m: 'ARTISIAL', t: 'Artisial', s: 'Salive artificielle · pulvérisation buccale' }] },
  { c: 'Fluor', l: [
    { m: 'DURAPHAT', t: 'Duraphat', s: 'Fluor · suspension dentaire, dentifrice' },
    { m: 'FLUOGEL', t: 'Fluogel', s: 'Fluorure de sodium · gel dentaire' },
    { m: 'FLUOCARIL BI-FLUORE', t: 'Fluocaril bi-fluoré', s: 'Fluor · pâte dentifrice' },
    { m: 'FLUODONTYL', t: 'Fluodontyl', s: 'Fluorure de sodium · pâte dentifrice' }] }
];
