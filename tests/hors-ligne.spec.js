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

// Lancement raté (fichier d'une autre version, réseau coupé en plein chargement) : Drill se relance seul, une fois
const base = require('@playwright/test');
base.test('fichier qui plante au lancement : une relance, puis tout marche, sans boucle', async ({ page }, info) => {
  base.test.skip(info.project.name !== 'telephone', 'une seule fois suffit');
  await page.addInitScript(() => { try { localStorage.setItem('drill-guide-vu', '1'); } catch (e) {} });
  let casse = 1;
  await page.route('**/has.js', r => casse-- > 0 ? r.fulfill({ contentType: 'text/javascript', body: 'throw new Error("autre version")' }) : r.continue());
  await page.goto('./?sans-sw');
  await page.waitForFunction(() => window.DRILL_PRET && typeof vHas === 'function', null, { timeout: 15_000 });
  base.expect(await page.evaluate(() => sessionStorage.getItem('drill-relance'))).toBeNull();
  // toujours cassé : une seule relance, pas de boucle
  await page.unroute('**/has.js');
  let demandes = 0;
  await page.route('**/has.js', r => { demandes++; r.fulfill({ contentType: 'text/javascript', body: 'throw new Error("autre version")' }); });
  await page.goto('./?sans-sw&b=1');
  await page.waitForTimeout(4000);
  base.expect(demandes).toBe(2);
  base.expect(await page.evaluate(() => !!window.DRILL_PRET && !document.getElementById('splash'))).toBe(true);
});
