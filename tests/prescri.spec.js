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
  const lignes = await page.evaluate(() => [...document.querySelectorAll('.v-ordo .ordo-ligne b, .v-ordo .ligne-ordo b, .v-ordo li b')].map(x => x.textContent).join(' | '));
  expect(lignes).not.toMatch(/amoxicilline/i);
});
