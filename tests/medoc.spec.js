// Médicodex : recherche, fiche, posologie au poids
const { test, expect, ouvrir } = require('./aide');

test('recherche puis fiche de l’amoxicilline', async ({ page }) => {
  await ouvrir(page);
  await page.click('.onglet[data-vue="medoc"]');
  await expect(page.locator('.mx-sugg-c').first()).toBeVisible();
  await page.fill('#mxQ', 'amox');
  await page.locator('.mx-res .mx-carte').first().click();
  await expect(page.locator('.mx-tete h2')).toHaveText(/Amoxicilline/);
  await page.fill('#mxKg', '20');
  await expect(page.locator('#mxCalc')).toContainText('mg');
});

test('princeps : Clamoxyl ouvre l’amoxicilline', async ({ page }) => {
  await ouvrir(page);
  await page.click('.onglet[data-vue="medoc"]');
  await page.fill('#mxQ', 'clamoxyl');
  await expect(page.locator('.mx-res .mx-carte').first()).toContainText(/Amoxicilline/);
});
