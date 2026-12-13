// Outils communs aux tests : ouverture de l'appli et surveillance des erreurs JavaScript.
const base = require('@playwright/test');

const test = base.test.extend({
  // chaque test échoue si la page lève une erreur JavaScript
  erreurs: [async ({ page }, use) => {
    const L = [];
    page.on('pageerror', e => L.push(e.message));
    await use(L);
    base.expect(L, 'erreurs JavaScript dans la page').toEqual([]);
  }, { auto: true }],
});

// Ouvre Drill (sans le service worker, sauf demande), guide déjà vu, écran de lancement terminé
async function ouvrir(page, { sw = false, chemin = '' } = {}) {
  await page.addInitScript(() => { try { localStorage.setItem('drill-guide-vu', '1'); } catch (e) {} });
  await page.goto(chemin || (sw ? './' : './?sans-sw'));
  await page.waitForFunction(() => typeof aller === 'function' && typeof CRD === 'object' && !document.getElementById('splash'), null, { timeout: 15_000 }).catch(() => {});
  await page.waitForFunction(() => typeof aller === 'function', null, { timeout: 15_000 });
  await page.waitForTimeout(400);
}
const grand = testInfo => testInfo.project.name === 'ordinateur';

module.exports = { test, expect: base.expect, ouvrir, grand };
