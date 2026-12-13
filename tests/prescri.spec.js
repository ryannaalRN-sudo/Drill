// Prescri'Dent : questionnaire, ordonnance calculée, copie
const { test, expect, ouvrir, grand } = require('./aide');

test('questionnaire au doigt jusqu’à la question suivante', async ({ page }, info) => {
  await ouvrir(page);
  await page.click('.onglet[data-vue="prescri"]');
  await page.click('.opt[data-v="avulsion"]');
  await page.waitForTimeout(1200);
  await page.click('.opt[data-v="adulte"]');
  await page.waitForTimeout(1200);
  await expect(page.locator('.question h2')).toBeVisible();
  if (grand(info)) await expect(page.locator('.q-lat')).toContainText('Avulsion');
});

test('ordonnance d’une avulsion de dent incluse', async ({ page }) => {
  await ouvrir(page);
  await page.evaluate(() => { P = nouveauP(); P.rep = { motif: 'avulsion_incluse', profil: 'adulte', allergies: ['aucune'], atcd: ['aucun'], ttt: ['aucun'] }; P.i = 99; aller('prescri'); });
  await expect(page.locator('.v-ordo')).toBeVisible();
  const texte = await page.evaluate(() => document.querySelector('.v-ordo').innerText);
  expect(texte).toMatch(/Paracétamol/i);
});

test('allergie aux pénicillines : pas d’amoxicilline', async ({ page }) => {
  await ouvrir(page);
  await page.evaluate(() => { P = nouveauP(); P.rep = { motif: 'avulsion_incluse', profil: 'adulte', allergies: ['peni'], atcd: ['aucun'], ttt: ['aucun'] }; P.i = 99; aller('prescri'); });
  await expect(page.locator('.v-ordo')).toBeVisible();
  const lignes = await page.locator('#ordoTexte .ol b').allTextContents();
  expect(lignes.length).toBeGreaterThan(0);
  expect(lignes.join(' | ')).not.toMatch(/amoxicilline/i);
});

test('décocher une ligne la retire du texte à recopier, la recocher la remet', async ({ page }) => {
  await ouvrir(page);
  await page.evaluate(() => { P = nouveauP(); P.rep = { motif: 'avulsion', profil: 'adulte', allergies: ['aucune'], atcd: ['ei_atcd'], ttt: ['aucun'] }; P.i = 99; aller('prescri'); });
  const texte = page.locator('#ordoTexte');
  await expect(texte).toContainText('Paracétamol');
  const ligne = page.locator('button.ligne', { hasText: 'Paracétamol' }).first();
  await ligne.click();
  await expect(ligne).toHaveAttribute('aria-pressed', 'false');
  await expect(texte).not.toContainText('Paracétamol');
  await expect(texte.locator('.fantome')).toHaveCount(0, { timeout: 3000 });
  await ligne.click();
  await expect(texte).toContainText('Paracétamol');
  const n = await texte.locator('.ol b').allTextContents();
  expect(n.map(t => t.match(/^(\d+)\//)?.[1]).filter(Boolean)).toEqual(n.filter(t => /^\d+\//.test(t)).map((_, i) => String(i + 1)));
});
