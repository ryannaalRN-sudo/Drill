// Mode hors-ligne : l'appli s'ouvre et fonctionne sans réseau après une première visite
const { test, expect, ouvrir } = require('./aide');

test('relancée sans réseau', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'telephone', 'une seule fois suffit');
  await ouvrir(page, { sw: true });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => (await (await caches.open('drill-hors-ligne-v1')).keys()).length >= 15, null, { timeout: 20_000 });
  await context.setOffline(true);
  await expect(page.locator('.reseau')).toBeVisible();
  await page.reload();
  await page.waitForFunction(() => typeof aller === 'function', null, { timeout: 15_000 });
  await page.evaluate(() => { CRS = nouveauCR(); const a = crActeNouveau('avulsion'); a.dents = [36]; CRS.actes = [a]; CRS.anesth.aucune = true; CRS.presc.fait = false; CRS.fini = true; CRS.i = crEtapes().length; aller('cr'); });
  expect(await page.evaluate(() => crTexte())).toContain('36');
  expect(await page.evaluate(async () => { await MEDS.chargerBDPM(); return MEDS.rechercher('doli', 1).length; })).toBe(1);
  await context.setOffline(false);
});
