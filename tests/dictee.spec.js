// Dictée : analyse sur l'appareil (acte, dents, détails, anesthésie, prescription, suites)
const { test, expect, ouvrir } = require('./aide');

const CAS = [
  ['Avulsion de la 36 sous tronculaire, articaïne, deux carpules, alvéolectomie, trois points résorbables, pas de prescription, contrôle à J7.',
    { actes: ['avulsion:36'], opts: ['alveolectomie', 'sutures'], tech: ['spix'], produit: 'arti100', carpules: 2, presc: false, rdv: 'Contrôle à J7', fini: true }],
  ['Extraction des dents de sagesse 38 et 48 incluses, 18 semi-incluse. Tronculaire et para-apicale, articaïne au 1/200 000, 4 carpules. Ostéotomie, séparation, 4 points. Revoir dans 10 jours.',
    { actes: ['avulsion_incluse:38,48,18'], situation: { 38: 'incluse', 48: 'incluse', 18: 'semi' }, tech: ['spix', 'para'], produit: 'arti200', carpules: 4 }],
  ['Composite MOD sur la 36 et OD sur la 37, digue, para-apicale lidocaïne une carpule, sans incident.',
    { actes: ['composite:36,37'], faces: { 36: 'MOD', 37: 'OD' }, opts: ['digue'], produit: 'lido80', carpules: 1 }],
  ['Traitement endodontique de la 46, nécrose, 3 canaux, hypochlorite 3 %, condensation latérale. Tronculaire, articaïne, 2 carpules. Pas de prescription.',
    { actes: ['endo:46'], champs: { irrigation: 'naocl3', obturation: 'lat' }, fini: true }],
  ['Enfant de 7 ans, 22 kilos, pulpotomie de la 75 au biodentine, couronne préformée. Para-apicale, articaïne, une carpule.',
    { actes: ['pulpo_temp:75'], enfant: true }],
  ['Consultation d’urgence douleur sur la 46, test au froid, percussion, pas d’anesthésie, pas de prescription',
    { actes: ['urgence:46'], opts: ['froid', 'percussion'] }],
  ['Avulsion de la trente-six et de la trente-sept, tronculaire, pas de sutures, patient sous Kardégic.',
    { actes: ['avulsion:36,37'], nonOpts: ['sutures'], contexte: /Kardégic/ }],
  // mots du métier mal entendus par la reconnaissance vocale
  ["J'ai extrait la 28 et j'ai utilisé huit Car pull", { actes: ['avulsion:28'], carpules: 8 }],
  ['Avulsion de la 46, anesthésie à l’épine de spike avec du sept a nest, deux car poules, sutures au vie cryl',
    { actes: ['avulsion:46'], tech: ['spix'], produit: 'arti100', carpules: 2, champs: { fil: 'resorbable' } }],
];

test.describe('lexique du métier', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'telephone', 'une seule fois suffit'));
  test('les mots mal entendus sont rendus, les mots courants laissés', async ({ page }) => {
    await ouvrir(page);
    const r = await page.evaluate(() => {
      const c = t => LEXIQUE.corriger(t).texte;
      return {
        carpule: c("J'ai extrait la 28 et j'ai utilisé huit Car pull"),
        produits: c('épine de spike, sept a nest, sutures au vie cryl, surgi sel'),
        endo: c('Coiffage au M T A, obturation à la gouttes à percha, rinçage à la chlore hexidine'),
        examens: c('un bite wing et un cone bim, curettes de gracie, paro ex'),
        intacts: ['Avulsion de la 36 sous tronculaire, articaïne, deux carpules, alvéolectomie.', 'Grâce à la digue le champ était sec, implanté hier, convention signée.',
          'Extraction des dents de sagesse 38 et 48 incluses', 'la patiente a mal depuis trois jours, douleur spontanée'].map(t => c(t) === t),
      };
    });
    expect(r.carpule).toBe("J'ai extrait la 28 et j'ai utilisé huit carpules");
    expect(r.produits).toBe('épine de Spix, Septanest, sutures au Vicryl, Surgicel');
    expect(r.endo).toBe('Coiffage au MTA, obturation à la gutta-percha, rinçage à la chlorhexidine');
    expect(r.examens).toBe('un bitewing et un cone beam, curettes de Gracey, Paroex');
    expect(r.intacts).toEqual([true, true, true, true]);
  });
});

test.describe('analyse de la dictée', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'telephone', 'une seule fois suffit'));
  for (const [phrase, att] of CAS) {
    test(phrase.slice(0, 60), async ({ page }) => {
      await ouvrir(page);
      const r = await page.evaluate(ph => {
        const R = DICTEE.analyser(ph); const etape = DICTEE.appliquer(R);
        return { R: JSON.parse(JSON.stringify(R)), etape, texte: etape ? '' : crTexte() };
      }, phrase);
      const { R } = r;
      expect(R.actes.map(a => a.id + ':' + a.dents.join(','))).toEqual(att.actes);
      const a = R.actes[0];
      (att.opts || []).forEach(o => expect(a.opts[o], o).toBe(true));
      (att.nonOpts || []).forEach(o => expect(a.opts[o], o).toBe(false));
      if (att.tech) expect(R.anesth.tech).toEqual(att.tech);
      if (att.produit) expect(R.anesth.produit).toBe(att.produit);
      if (att.carpules) expect(R.anesth.carpules).toBe(att.carpules);
      if (att.presc === false) expect(R.presc.fait).toBe(false);
      if (att.rdv) expect(R.suites.rdvLibre).toBe(att.rdv);
      if (att.situation) for (const [d, v] of Object.entries(att.situation)) expect(a.parDent[d].situation, 'dent ' + d).toBe(v);
      if (att.faces) for (const [d, v] of Object.entries(att.faces)) expect(a.parDent[d].faces.join(''), 'dent ' + d).toBe(v);
      if (att.champs) for (const [k, v] of Object.entries(att.champs)) expect(a.champs[k], k).toBe(v);
      if (att.enfant) expect(R.patient.profil).toBe('enfant');
      if (att.contexte) expect(R.contexte).toMatch(att.contexte);
      if (att.fini) { expect(r.etape).toBeNull(); expect(r.texte.length).toBeGreaterThan(100); }
    });
  }
});

test('fenêtre de dictée : texte tapé → compte rendu prérempli', async ({ page }) => {
  await page.route('**/drill-ia.**', r => r.abort());   // pas d'appel à l'IA dans les tests
  await ouvrir(page);
  await page.evaluate(() => { CRS = nouveauCR(); aller('cr'); });
  await page.click('#crDicter');
  await expect(page.locator('.dictee')).toBeVisible();
  await expect(page.locator('#dicOk')).toBeDisabled();
  await page.fill('.dic-texte', 'Avulsion de la 36 sous tronculaire, articaïne, deux carpules, pas de prescription');
  await expect(page.locator('.dic-compris')).toContainText('36');
  await page.context().setOffline(true);   // pas d'appel à l'IA dans les tests
  await page.click('#dicOk');
  await expect(page.locator('.dictee')).toHaveCount(0);
  expect(await page.evaluate(() => CRS.fini && CRS.actes[0].id)).toBe('avulsion');
  await page.context().setOffline(false);
});

test('dictée : les mots mal entendus sont corrigés sous les yeux, puis relus par l’IA', async ({ page }) => {
  let appels = 0, corps = null;
  await page.route('**/drill-ia.**', async r => {
    appels++; corps = JSON.parse(r.request().postData());
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({
      actes: [{ id: 'avulsion', dents: [28], gestes: [{ id: 'sutures', coche: true }] }], anesthesie: { carpules: 8 },
      corrections: [{ avant: 'vit krill', apres: 'Vicryl' }, { avant: 'huit', apres: '8' }, { avant: 'la 28', apres: 'la 38' }] }) });
  });
  await page.addInitScript(() => {
    class FausseReco { constructor() { window.__reco = this; } start() {} stop() { setTimeout(() => this.onend && this.onend(), 10); } }
    Object.defineProperty(window, 'SpeechRecognition', { value: FausseReco, configurable: true });
    Object.defineProperty(window, 'webkitSpeechRecognition', { value: FausseReco, configurable: true });
    window.__dire = (t, fin) => { const r = [{ transcript: t }]; r.isFinal = fin; window.__reco.onresult({ resultIndex: 0, results: [r] }); };
  });
  await ouvrir(page);
  await page.evaluate(() => { CRS = nouveauCR(); aller('cr'); });
  await page.click('#crDicter');
  await page.click('.dic-micro');
  await page.evaluate(() => __dire("J'ai extrait la 28 et j'ai utilisé huit Car pull", true));
  // corrigé dans la zone, le mot allumé, l'ancien qui s'envole, et la ligne d'état
  await expect(page.locator('.dic-texte')).toHaveValue("J'ai extrait la 28 et j'ai utilisé huit carpules");
  await expect(page.locator('.dic-fond mark.corr')).toHaveText('carpules');
  await expect(page.locator('.dic-fantome')).toHaveText('Car pull');
  await expect(page.locator('.dic-relu')).toContainText('Car pull');
  await expect(page.locator('.dic-compris')).toContainText('8 carpules');
  // l'IA relit après une pause : sa correction est prise, pas celles qui touchent aux nombres ou aux dents
  await page.evaluate(() => __dire('sutures au vit krill', true));
  await expect(page.locator('.dic-texte')).toHaveValue("J'ai extrait la 28 et j'ai utilisé huit carpules sutures au Vicryl", { timeout: 6000 });
  await expect(page.locator('.dic-relu')).toContainText('Relu par l’IA');
  await expect(page.locator('.dic-compris-t')).toContainText('relu par l’IA');
  expect(corps.lexique).toContain('carpule');
  // le compte rendu reprend la relecture déjà faite, sans nouvel appel
  const n = appels;
  await page.click('.dic-micro');
  await page.waitForTimeout(900);
  await page.click('#dicOk');
  await expect(page.locator('.dictee')).toHaveCount(0);
  expect(appels).toBe(n);
  expect(await page.evaluate(() => [CRS.actes[0].id, CRS.actes[0].dents.join(), CRS.anesth.carpules])).toEqual(['avulsion', '28', 8]);
});
