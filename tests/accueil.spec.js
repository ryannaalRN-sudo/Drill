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

test('recherche de l’accueil : rubriques regroupées, et chaque résultat mène au bon écran', async ({ page }) => {
  await ouvrir(page);
  await page.fill('#accQ', 'endo');
  await expect(page.locator('.rr-t').first()).toHaveText('Prescri’Dent');
  await expect(page.locator('.acc-corps')).toBeHidden();
  await page.fill('#accQ', 'HBGD036');
  await expect(page.locator('.rr-t')).toHaveText(['Codes CCAM']);
  await page.locator('.rr').first().click();
  await expect(page.locator('.v-code')).toBeVisible();
  expect(await page.evaluate(() => C.q)).toBe('HBGD036');
  await page.evaluate(() => aller('accueil'));
  await page.fill('#accQ', 'zzzq');
  await expect(page.locator('.rr-vide')).toContainText('Rien trouvé');
  await page.fill('#accQ', '');
  await expect(page.locator('.acc-corps')).toBeVisible();
});

test('rappel du jour : chaque rappel ouvre son écran', async ({ page }) => {
  await ouvrir(page);
  await expect(page.locator('#duJour')).toBeVisible();
  const n = await page.evaluate(() => RAPPELS.length);
  for (let i = 0; i < n; i++) {
    const v = await page.evaluate(i => { aller('accueil'); RAPPELS[i].go(); return vue; }, i);
    expect(['has', 'code', 'medoc', 'cr', 'scan', 'modeles']).toContain(v);
  }
});

test('apparence : sombre puis clair, mémorisé', async ({ page }, info) => {
  await ouvrir(page);
  await page.click(grand(info) ? '.nav-theme' : '.theme-btn');
  await page.click('.theme-menu [data-t="sombre"]');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'sombre');
  expect(await page.evaluate(() => localStorage.getItem('drill-theme'))).toBe('sombre');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'sombre');
  await page.waitForFunction(() => typeof aller === 'function');
  await page.click(grand(info) ? '.nav-theme' : '.theme-btn');
  await page.click('.theme-menu [data-t="clair"]');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'clair');
});

test('téléphone couché : Drill demande de revenir en portrait (pas sur ordinateur)', async ({ page }, info) => {
  await ouvrir(page);
  const paysage = page.locator('.paysage');
  if (info.project.name === 'telephone') {
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(paysage).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(paysage).toBeHidden();
  } else {
    await page.setViewportSize({ width: 1280, height: 480 });
    await expect(paysage).toBeHidden();
  }
});
