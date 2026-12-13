// Comptes rendus : questionnaire, texte, plusieurs dents, comptes rendus types
const { test, expect, ouvrir, grand } = require('./aide');

test('avulsion de la 36 au doigt', async ({ page }) => {
  await ouvrir(page);
  await page.click('[data-cr-ouvrir]');
  await page.fill('#crQ', 'avuls');
  await page.click('[data-acte-id="avulsion"]');
  await page.waitForTimeout(800);
  await page.click('[data-dent="36"]');
  await expect(page.locator('#crSuiv')).toBeEnabled();
  await page.click('#crSuiv'); await page.waitForTimeout(600);
  await page.click('[data-tech="spix"]'); await page.click('[data-produit="arti100"]');
  await page.click('#crSuiv'); await page.waitForTimeout(600);
  await page.click('[data-opt="sutures"]');
  await page.click('#crSuiv'); await page.waitForTimeout(600);
  await page.click('[data-pfait="0"]');
  await page.click('#crSuiv'); await page.waitForTimeout(600);
  await page.click('#crSuiv'); await page.waitForTimeout(900);
  const t = await page.evaluate(() => crTexte());
  expect(t).toContain('Avulsion de la 36');
  expect(t).toMatch(/tronculaire/);
  expect(t).toMatch(/Sutures/);
});

test('composite sur plusieurs dents : faces de chaque dent', async ({ page }) => {
  await ouvrir(page);
  const t = await page.evaluate(() => {
    CRS = nouveauCR(); const a = crActeNouveau('composite'); a.dents = [11, 21, 36];
    a.parDent = { 11: { faces: ['M', 'O'] }, 21: { faces: ['D'] }, 36: { faces: ['O'] } };
    CRS.actes = [a]; CRS.anesth.aucune = true; CRS.presc.fait = false; CRS.fini = true; CRS.i = crEtapes().length; aller('cr');
    return crTexte();
  });
  expect(t).toMatch(/11/); expect(t).toMatch(/21/); expect(t).toMatch(/36/);
  await expect(page.locator('.v-cr-res')).toBeVisible();
});

test('compte rendu type : enregistré puis rouvert', async ({ page }) => {
  await ouvrir(page);
  const ok = await page.evaluate(() => {
    const data = { ...nouveauCR(), actes: [{ ...crActeNouveau('avulsion'), dents: [36] }], fini: true };
    ecrireCRTypes([{ id: 't1', nom: 'Avulsion 36', data }]);
    crOuvrirType('t1');
    return { vue, fini: CRS.fini, dents: CRS.actes[0].dents };
  });
  expect(ok.fini).toBe(true); expect(ok.dents).toEqual([36]);
});

test('aperçu en direct sur ordinateur', async ({ page }, info) => {
  test.skip(!grand(info), 'ordinateur seulement');
  await ouvrir(page);
  await page.evaluate(() => { CRS = nouveauCR(); const a = crActeNouveau('avulsion'); a.dents = [46]; CRS.actes = [a]; CRS.i = 1; aller('cr'); });
  await expect(page.locator('#crLat')).toContainText('46');
});
