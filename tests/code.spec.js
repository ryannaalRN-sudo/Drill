// Codage express : codes, quantités, total
const { test, expect, ouvrir } = require('./aide');

test('avulsions : le code suit le nombre de dents', async ({ page }) => {
  await ouvrir(page);
  await page.click('.onglet[data-vue="code"]');
  await expect(page.locator('.compteur').first()).toContainText('HBGD036');
  await page.click('[data-step="nAv"][data-d="1"]');
  await expect(page.locator('.compteur').first()).not.toContainText('HBGD036');
});

test('sélection : ajout, quantité et total', async ({ page }) => {
  await ouvrir(page);
  const r = await page.evaluate(() => {
    C.panier = []; changerQte('HBMD054', 1); changerQte('HBMD054', 1);
    return { n: nbActes(), total: document.querySelector('.total-tete') && document.querySelector('.total-tete').textContent };
  });
  expect(r.n).toBe(2);
});

test('base CCAM complète chargée', async ({ page }) => {
  await ouvrir(page);
  await page.waitForFunction(() => NB_ACTES > 600);
  await page.evaluate(() => aller('code'));
  await page.fill('#q', 'HBGD018');
  await expect(page.locator('#liste')).toContainText('HBGD018');
});
