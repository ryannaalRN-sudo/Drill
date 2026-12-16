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

test('topiques : Hyalugel, dispositif médical, a sa fiche et sa ligne d’ordonnance', async ({ page }) => {
  await ouvrir(page);
  await page.click('.onglet[data-vue="medoc"]');
  await page.fill('#mxQ', 'hyalugel');
  await page.locator('.mx-res .mx-carte').first().click();
  await expect(page.locator('.mx-tete h2')).toHaveText('Hyalugel');
  await expect(page.locator('.mx-dm-note')).toBeVisible();
  await page.click('[data-dmf="2"]');
  await expect(page.locator('.mx-dm-emploi')).toContainText('10 ml');
});

test('topiques : une marque s’ouvre sur sa forme (Dynexan → crème buccale)', async ({ page }) => {
  await ouvrir(page);
  await page.click('.onglet[data-vue="medoc"]');
  await page.locator('#mxTop [data-topi]', { hasText: 'Douleur' }).click();
  await page.locator('#mxTop .mx-top-c', { hasText: 'Dynexan' }).click();
  await expect(page.locator('.mx-tete h2')).toHaveText(/Lidocaïne/);
  await expect(page.locator('#mxFormes [aria-pressed="true"]')).toHaveText('2 %, crème buccale');
});
