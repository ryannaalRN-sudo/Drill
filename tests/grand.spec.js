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

test('ordonnance : conduite à tenir en haut sur toute la largeur, proposée et à recopier côte à côte', async ({ page }, info) => {
  test.skip(!grand(info), 'mise en page ordinateur');
  await ouvrir(page);
  await page.evaluate(() => { P = nouveauP(); P.rep = { motif: 'avulsion', profil: 'adulte', allergies: ['aucune'], atcd: ['ei_atcd'], ttt: ['aucun'] }; P.i = 99; aller('prescri'); });
  await expect(page.locator('.ordo-conduite')).toBeVisible();
  const c = await page.locator('.ordo-conduite .rubrique').boundingBox();
  const g = await page.locator('.ordo-cols > .col').first().boundingBox();
  const d = await page.locator('.ordo-cols > .ordo-d').boundingBox();
  expect(c.width).toBeGreaterThan(g.width * 1.8);
  expect(g.y).toBeGreaterThan(c.y + c.height - 2);
  expect(Math.abs(g.y - d.y)).toBeLessThan(4);
  expect(d.x).toBeGreaterThan(g.x + g.width);
  await expect(page.locator('.ordo-d #copierOrdo')).toBeVisible();
  await expect(page.locator('.barre-action')).toHaveCount(0);
  await expect(page.locator('.ga-grille')).toBeVisible();
});
