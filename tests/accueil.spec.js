// Chaque écran s'ouvre sans erreur ; navigation adaptée à la taille de l'écran
const { test, expect, ouvrir, grand } = require('./aide');

test('tous les écrans s’affichent', async ({ page }) => {
  await ouvrir(page);
  for (const v of ['accueil', 'prescri', 'cr', 'medoc', 'code', 'ia', 'has', 'scan']) {
    await page.evaluate(v => aller(v), v);
    await expect(page.locator('#app')).not.toBeEmpty();
    expect(await page.evaluate(() => document.body.dataset.vue)).toBe(v);
  }
});

test('accueil : bonjour, date et outils', async ({ page }) => {
  await ouvrir(page);
  await expect(page.locator('.acc-tete h1, .accroche h1').first()).toContainText('patient');
  await expect(page.locator('.acc-date')).toHaveText(/^[A-Z][a-zé]+ \d{1,2} [a-zéû]+$/);
  await expect(page.locator('[data-cr-ouvrir]')).toBeVisible();
});

test('navigation : barre du bas (téléphone) ou latérale (ordinateur)', async ({ page }, info) => {
  await ouvrir(page);
  const barre = await page.locator('.onglets').boundingBox();
  if (grand(info)) {
    expect(barre.x).toBe(0); expect(barre.height).toBeGreaterThan(600);
    await expect(page.locator('.nav-mod')).toBeVisible();
  } else {
    expect(barre.y).toBeGreaterThan(700);
    await expect(page.locator('.nav-mod')).toBeHidden();
  }
  await page.click('.onglet[data-vue="medoc"]');
  await expect(page.locator('.onglet[data-vue="medoc"]')).toHaveAttribute('aria-current', 'page');
});
