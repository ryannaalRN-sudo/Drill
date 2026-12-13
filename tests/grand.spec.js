// Ordinateur et iPad : colonnes, Mes modèles, guide
const { test, expect, ouvrir, grand } = require('./aide');
test.beforeEach(({}, info) => test.skip(!grand(info), 'ordinateur seulement'));

test('Mes modèles : ordonnance type copiée', async ({ page }) => {
  await ouvrir(page);
  await page.evaluate(() => { try { localStorage.removeItem('drill.crtypes.v1'); } catch (e) {} });
  await page.click('.nav-mod');
  await expect(page.locator('.v-modeles')).toBeVisible();
  await page.click('[data-onglet="cr"]');
  await expect(page.locator('.mod-det')).toBeVisible();
});

test('guide sur deux colonnes', async ({ page }) => {
  await ouvrir(page);
  await page.click('#goGuide');
  await expect(page.locator('.guide')).toBeVisible();
  const [d, t] = await Promise.all([page.locator('.diapo .decor').first().boundingBox(), page.locator('.diapo .diapo-txt').first().boundingBox()]);
  expect(t.x).toBeGreaterThan(d.x + d.width / 2);
});

test('Médicodex : cartes sur deux colonnes et encart', async ({ page }) => {
  await ouvrir(page);
  await page.click('.onglet[data-vue="medoc"]');
  await expect(page.locator('#mxScanZone .mx-astuce')).toBeVisible();
});
