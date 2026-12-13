// Fichiers de données mis à jour automatiquement (BDPM chaque mois, CCAM au dépôt du fichier officiel) :
// on vérifie leur forme et qu'ils s'affichent bien dans l'appli.
const { test, expect, ouvrir } = require('./aide');

test.describe('données', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'telephone', 'une seule fois suffit'));

  test('base des médicaments (bdpm.json)', async ({ request }) => {
    const j = await (await request.get('bdpm.json')).json();
    expect(j.date).toMatch(/^[a-zéû]+ 20\d\d$/);
    expect(j.noms.length).toBeGreaterThan(5000);
    expect(j.dci.length).toBeGreaterThan(1500);
    for (const x of j.noms.slice(0, 200)) {
      expect(x).toHaveLength(5);
      expect(x[2]).toMatch(/^\d{8}$/);
      expect([0, 1]).toContain(x[3]);
    }
    const noms = new Map(j.noms.map(x => [x[0], x]));
    for (const t of ['DOLIPRANE', 'CLAMOXYL', 'AUGMENTIN', 'FLAGYL', 'ADVIL']) expect(noms.has(t), t).toBe(true);
    expect(noms.get('CLAMOXYL')[1]).toBe('amoxicilline');
    expect(noms.get('AUGMENTIN')[1].split('|').sort()).toEqual(['acide clavulanique', 'amoxicilline'].sort());
    expect(j.dci.some(d => d[0] === 'amoxicilline' && d[2].includes('gélule'))).toBe(true);
  });

  test('tarifs CCAM (ccam-dentaire.json)', async ({ request }) => {
    const L = await (await request.get('ccam-dentaire.json')).json();
    expect(L.length).toBeGreaterThan(600);
    for (const x of L) {
      expect(x.c).toMatch(/^[A-Z]{4}\d{3}$/);
      expect(x.l.length).toBeGreaterThan(5);
      if (x.p !== null) expect(x.p).toBeGreaterThan(0);
    }
    const p = Object.fromEntries(L.map(x => [x.c, x.p]));
    expect(p.HBGD036).toBeGreaterThan(20);
    expect(p.HBQK389).toBeGreaterThan(5);
  });

  test('version CCAM et tarifs du fichier affichés', async ({ page }) => {
    await ouvrir(page);
    await page.waitForFunction(() => NB_ACTES > 600);
    const r = await page.evaluate(async () => {
      const L = await (await fetch('ccam-dentaire.json')).json();
      const ecarts = L.filter(x => x.p != null && PRIX[x.c] !== x.p).map(x => x.c);
      return { ecarts, version: CCAM_VERSION };
    });
    expect(r.ecarts).toEqual([]);
    await page.evaluate(() => aller('code'));
    await expect(page.locator('#app')).toContainText('CCAM ' + r.version);
  });
});
