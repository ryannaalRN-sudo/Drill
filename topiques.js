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
  },
  {
    id: 'bioxtra', nom: 'BioXtra', labo: 'Laboratoire MOC', statut: 'Dispositif médical de classe IIa',
    type: 'Bouche sèche, enzymes salivaires', alias: 'bioxtra bouche seche xerostomie hyposialie salive substitut salivaire lactoperoxydase colostrum xylitol fluor',
    compo: 'Enzymes de la salive (lactoperoxydase ; avec lysozyme et lactoferrine dans le gel et le bain de bouche), lactosérum de colostrum, xylitol. Gel spray : fluor 150 ppm. Bain de bouche : fluor 1 450 ppm, sans alcool. Sans corps gras.',
    indications: [
      'Sécheresse buccale (xérostomie) : le gel est un substitut de la salive naturelle.',
      'Sans corps gras : compatible avec une oxygénothérapie.'],
    formes: [
      { n: 'Gel buccal', p: 'tube de 40 ml', emploi: 'Appliquer avec un doigt propre ou un coton-tige sur les gencives, la langue ou sous la prothèse, puis retirer ou recracher l’excédent. Éviter de boire ou de se brosser les dents juste après.',
        rythme: 'Jusqu’à 5 applications par jour (taille d’un gros pois) ou 10 petites, soit environ 3 g par 24 heures.',
        ordo: 'Appliquer une noisette (taille d’un gros pois) sur les gencives et la langue, jusqu’à 5 fois par jour.' },
      { n: 'Gel spray', p: 'flacon de 50 ml', emploi: 'Vaporiser 2 à 4 doses sur la langue et l’intérieur des joues lorsque la bouche est sèche.',
        rythme: '18 doses au plus par 24 heures.',
        ordo: '2 à 4 pulvérisations sur la langue et l’intérieur des joues quand la bouche est sèche, sans dépasser 18 par jour.' },
      { n: 'Bain de bouche', p: 'flacon de 250 ml', emploi: 'Rincer la bouche 30 secondes avec 10 ml (gobelet doseur), puis recracher. Ne pas avaler, ne pas rincer à l’eau ensuite.',
        rythme: '5 fois par jour au plus.',
        ordo: 'Bain de bouche avec 10 ml pendant 30 secondes, puis recracher, jusqu’à 5 fois par jour. Ne pas avaler.' }],
    rythme: 'Selon la présentation.',
    consignes: [],
    precautions: [
      'Adulte et enfant dès 12 ans ; avant 12 ans, sur avis médical.',
      'Contient du lactose et des traces de protéines de lait, de blanc d’œuf et de gluten (< 20 ppm) : ne pas utiliser en cas d’allergie à l’un des composants.',
      'Gel : contient du dextrose, à prendre en compte chez le diabétique.',
      'Gel spray : sorbitol 5 %, laxatif à forte dose.',
      'Gel spray et bain de bouche fluorés : en cas d’autres apports de fluor, demander l’avis d’un dentiste ou d’un médecin.',
      'À utiliser dans les 3 mois après ouverture.'],
    src: SRC_VIDAL_DM, url: 'https://www.vidal.fr/parapharmacie/bioxtra-gel-humectant-bouche-seche-26459.html'
  },
  {
    id: 'gc-dry-mouth', nom: 'GC Dry Mouth', labo: 'GC', statut: 'Dispositif médical',
    type: 'Bouche sèche, gel au pH neutre', alias: 'dry mouth gc gel bouche seche xerostomie hyposialie salive substitut salivaire sjogren radiotherapie prothese',
    compo: 'Diglycérine, eau, gomme de cellulose, carraghénane, citrate de sodium, arôme, éthylparabène, alcool benzylique. Sans sucre, pH neutre.',
    indications: [
      'Sécheresse buccale : respiration par la bouche pendant le sommeil, bouche sèche due à un médicament, syndrome de Sjögren, radiothérapie, maladies chroniques qui réduisent la salive.',
      'Porteurs de prothèses : protection et lubrification des muqueuses.',
      'N’apporte ni calcium, ni phosphate, ni fluor : GC l’associe le soir à Tooth Mousse ou MI Paste Plus.'],
    formes: [
      { n: 'Gel buccal', p: 'tube de 40 g', emploi: 'Appliquer une quantité généreuse avec un doigt propre sur la langue, les muqueuses et, si besoin, les faces des dents.',
        ordo: 'Appliquer sur la langue et les muqueuses avec un doigt propre dès que la bouche est sèche, de jour comme de nuit.' }],
    rythme: 'Dès que la bouche paraît sèche, à tout moment du jour ou de la nuit.',
    consignes: [],
    precautions: [
      'Sous traitement médical : demander l’avis d’un professionnel de santé avant utilisation.',
      'Contient un parabène (éthylparabène).',
      'En cas de contact avec les yeux, rincer aussitôt à l’eau.'],
    src: 'Brochure du fabricant (GC) et notice reprise par les pharmacies en ligne', url: ''
  },
  {
    id: 'tooth-mousse', nom: 'GC Tooth Mousse', labo: 'GC', statut: 'Dispositif médical de classe I',
    type: 'Reminéralisant CPP-ACP, sans fluor', alias: 'tooth mousse gc cpp acp recaldent caseine remineralisation reminéralisation sensibilite hypersensibilite taches blanches orthodontie erosion fluorose hypomineralisation',
    compo: 'CPP-ACP (Recaldent : phosphopeptides de caséine du lait de vache et phosphate de calcium amorphe), xylitol, oxyde de zinc, parabènes (hydroxybenzoates). Sans fluor.',
    indications: [
      'Reminéraliser et stopper les lésions carieuses initiales.',
      'Hypersensibilité dentinaire.',
      'Pendant et après un traitement orthodontique : taches blanches de déminéralisation.',
      'Protection contre les attaques acides ; bouche sèche, fluorose, hypominéralisation.'],
    formes: [
      { n: 'Pâte', p: 'tube de 40 g', emploi: 'Sur des dents nettoyées, étaler une petite quantité avec un doigt propre ou un applicateur, laisser agir 3 à 5 minutes, ne pas rincer. Peut s’appliquer en gouttière.',
        ordo: 'Le soir après le brossage, étaler une petite quantité sur les dents avec un doigt propre et laisser fondre, sans rincer.' }],
    rythme: 'Selon l’indication du praticien ; à domicile, le soir après le brossage, en laissant le produit fondre pendant la nuit.',
    consignes: ['Ne pas rincer après l’application.'],
    precautions: [
      'Contre-indiqué en cas d’allergie aux protéines de lait de vache ou aux hydroxybenzoates (parabènes).',
      'À utiliser sur indication d’un professionnel dentaire.'],
    src: 'Brochure du fabricant (GC) et notice reprise par les pharmacies en ligne', url: ''
  },
  {
    id: 'mi-paste-plus', nom: 'GC MI Paste Plus', labo: 'GC', statut: 'Dispositif médical',
    type: 'Reminéralisant CPP-ACP + fluor', alias: 'mi paste plus gc cpp acp recaldent caseine fluor fluorure remineralisation reminéralisation sensibilite taches blanches orthodontie erosion risque carieux',
    compo: 'CPP-ACP (Recaldent : phosphopeptides de caséine du lait de vache et phosphate de calcium amorphe) et fluorure de sodium (900 ppm de fluor), xylitol, parabènes (hydroxybenzoates).',
    indications: [
      'Reminéraliser et stopper les lésions carieuses initiales, en apportant aussi du fluor.',
      'Hypersensibilité, notamment après un éclaircissement.',
      'Pendant et après un traitement orthodontique : taches blanches de déminéralisation.',
      'Risque carieux élevé, racines exposées, érosion, salive diminuée (radiothérapie), reflux acide.'],
    formes: [
      { n: 'Pâte', p: 'tube de 40 g', emploi: 'Sur des dents nettoyées, étaler une petite quantité avec un doigt propre ou un applicateur, laisser agir 3 à 5 minutes, ne pas rincer. Peut s’appliquer en gouttière.',
        ordo: 'Le soir après le brossage, étaler une petite quantité sur les dents avec un doigt propre et laisser fondre, sans rincer.' }],
    rythme: 'Selon l’indication du praticien ; à domicile, de préférence le soir après le brossage.',
    consignes: ['Ne pas rincer après l’application.'],
    precautions: [
      'Contre-indiqué en cas d’allergie aux protéines de lait de vache ou aux hydroxybenzoates (parabènes).',
      'Enfant : contre-indiqué avant 6 ans selon la brochure GC (plus de 500 ppm de fluor), avant 12 ans selon la notice reprise en pharmacie.',
      'Grossesse : ne pas utiliser au-delà du 4e mois, selon la notice reprise en pharmacie.'],
    src: 'Brochure du fabricant (GC) et notice reprise par les pharmacies en ligne ; Vidal (données administratives)', url: 'https://www.vidal.fr/parapharmacie/gc-mi-paste-plus-emuls-menthe-95524.html'
  },
  {
    id: 'urgo-aphtes', nom: 'Urgo Filmogel Aphtes', labo: 'Urgo', statut: 'Dispositif médical',
    type: 'Pansement liquide, aphtes', alias: 'urgo filmogel aphte aphtes pansement liquide film plaie buccale',
    compo: 'Dérivé cellulosique, acide minéral, acides carboxyliques, alcool, eau, arôme, sucralose. Forme un film transparent.',
    indications: [
      'Aphtes et petites plaies de la bouche, chez l’adulte : le film isole la lésion des aliments et de la salive jusqu’à 4 heures, soulage la douleur et aide la cicatrisation.'],
    formes: [
      { n: 'Pansement liquide', p: 'flacon de 6 ml avec spatule', emploi: 'Essuyer un côté de la spatule sur le bord du flacon, couvrir l’aphte avec la pointe, puis laisser sécher une dizaine de secondes avant de fermer la bouche. Recommencer si le film ne se forme pas.',
        ordo: 'Appliquer sur l’aphte jusqu’à 4 fois par jour, de préférence avant les principaux repas.' }],
    rythme: 'Jusqu’à 4 fois par jour, de préférence avant les principaux repas.',
    consignes: ['Ne pas gratter le film ; ne pas fumer pendant l’utilisation.'],
    precautions: [
      'Réservé à l’adulte (pas avant 18 ans) ; pas pendant la grossesse ni l’allaitement.',
      'Ne pas utiliser en cas d’allergie aux dérivés salicylés.',
      'Pas pour une aphtose majeure (aphte de plus de 1 cm) ou herpétiforme, qui demande un avis médical, ni sur une plaie infectée, une brûlure ou une plaie profonde qui saigne.',
      'Peut piquer à l’application.',
      'Consulter sans amélioration après 5 jours.',
      'À utiliser dans les 6 mois après ouverture.'],
    src: 'Notice du fabricant reprise par les pharmacies en ligne', url: ''
  },
  {
    id: 'mucidol', nom: 'Mucidol', labo: 'PediAct', statut: 'Dispositif médical de classe I',
    type: 'Mucites, chimio ou radiothérapie', alias: 'mucidol mucite mucites chimiotherapie radiotherapie glycerol miel canneberge myrtille hypertonique',
    compo: 'Solution hypertonique au goût de miel : glycérol 73,85 %, miel, eau, mucocyanidine (extraits de canneberge et de myrtille).',
    indications: [
      'Mucites buccales dues à une chimiothérapie ou à une radiothérapie, chez l’adulte et l’enfant de plus de 8 ans.'],
    formes: [
      { n: 'Spray buccal', p: 'flacon de 20 ml', emploi: 'Agiter le flacon, puis pulvériser 4 à 5 fois dans la bouche.',
        ordo: 'Agiter, puis 4 à 5 pulvérisations dans la bouche, 3 à 4 fois par jour.' }],
    rythme: '3 à 4 fois par jour.',
    consignes: [],
    precautions: [
      'Ne pas utiliser avant 8 ans.',
      'Uniquement dans la bouche.',
      'À utiliser dans les 30 jours après la première utilisation ; ne pas congeler ni mettre au réfrigérateur.'],
    src: SRC_VIDAL_DM, url: 'https://www.vidal.fr/parapharmacie/mucidol-spray-buccal-mucites-buccales-8-adulte-264419.html'
  },
  {
    id: 'delabarre', nom: 'Delabarre', labo: 'Laboratoires Delabarre', statut: 'Dispositif médical',
    type: 'Gel gingival, poussées dentaires', alias: 'delabarre gel gingival premieres dents poussee dentaire bebe nourrisson tamarin',
    compo: 'Extrait de pulpe de tamarin, glycérine, hydroxyéthylcellulose, saccharine, conservateurs (benzoate de sodium, sorbate de potassium).',
    indications: [
      'Douleurs des poussées dentaires : apaise la gencive et facilite la percée de la dent.'],
    formes: [
      { n: 'Gel gingival', p: 'tube de 20 g', emploi: 'Masser doucement la gencive douloureuse avec un doigt parfaitement propre pendant 2 à 3 minutes.',
        ordo: 'Masser la gencive douloureuse avec un peu de gel pendant 2 à 3 minutes, 2 à 4 fois par jour.' }],
    rythme: '2 à 4 applications par jour, dès que les gencives rougissent.',
    consignes: [],
    precautions: [
      'Arrêter en cas d’irritation.',
      'Ne pas utiliser si l’enfant a déjà réagi au gel ou à l’un de ses composants.',
      'Conserver à moins de 25 °C.'],
    src: 'Notice du fabricant reprise par les pharmacies en ligne', url: ''
  }
];

/* Accueil de Médicodex : les topiques par usage.
   m = spécialité de la base ANSM (nom exact), f = forme à ouvrir ; dm = dispositif médical ci-dessus */
const TOPIQUES_MX = [
  { c: 'Aphtes et plaies', l: [
    { dm: 'hyalugel' }, { dm: 'hyalugel-forte' }, { dm: 'bloxaphte' }, { dm: 'aftaclear' }, { dm: 'urgo-aphtes' }, { dm: 'cicalium' }, { dm: 'hyalugel-ado' },
    { m: 'PANSORAL', t: 'Pansoral', s: 'Salicylate de choline, cétalkonium · gel' },
    { m: 'BUCCOBET', t: 'Buccobet', s: 'Bétaméthasone · corticoïde local' },
    { dm: 'mucidol' }] },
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
    { dm: 'hyalugel-1eres-dents' }, { dm: 'delabarre' }] },
  { c: 'Mycoses et herpès', l: [
    { m: 'DAKTARIN', t: 'Daktarin', s: 'Miconazole 2 % · gel buccal' },
    { m: 'LORAMYC', t: 'Loramyc', s: 'Miconazole · comprimé muco-adhésif' },
    { m: 'FUNGIZONE', t: 'Fungizone', s: 'Amphotéricine B · suspension buvable' },
    { m: 'MYCOSTATINE', t: 'Mycostatine', s: 'Nystatine · suspension buvable' },
    { m: 'ZOVIRAX', f: '5 %, crème', t: 'Zovirax crème', s: 'Aciclovir 5 % · herpès labial' }] },
  { c: 'Bouche sèche', l: [
    { dm: 'aequasyal' }, { dm: 'bioxtra' }, { dm: 'hydral' }, { dm: 'xeroleave' }, { dm: 'gc-dry-mouth' },
    { m: 'ARTISIAL', t: 'Artisial', s: 'Salive artificielle · pulvérisation buccale' }] },
  { c: 'Fluor et reminéralisation', l: [
    { m: 'DURAPHAT', t: 'Duraphat', s: 'Fluor · suspension dentaire, dentifrice' },
    { m: 'FLUOGEL', t: 'Fluogel', s: 'Fluorure de sodium · gel dentaire' },
    { dm: 'mi-paste-plus' }, { dm: 'tooth-mousse' },
    { m: 'FLUOCARIL BI-FLUORE', t: 'Fluocaril bi-fluoré', s: 'Fluor · pâte dentifrice' },
    { m: 'FLUODONTYL', t: 'Fluodontyl', s: 'Fluorure de sodium · pâte dentifrice' }] }
];
