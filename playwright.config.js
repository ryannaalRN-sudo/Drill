// Tests de Drill : chaque outil, sur téléphone et sur ordinateur.
// Lancer : npm test (le petit serveur local démarre tout seul).
const { defineConfig, devices } = require('@playwright/test');
const PORT = 4173;
module.exports = defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: `http://127.0.0.1:${PORT}/`, trace: 'off', locale: 'fr-FR', timezoneId: 'Europe/Paris' },
  projects: [
    { name: 'telephone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: devices['iPhone 13'].userAgent } },
    { name: 'ordinateur', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: { command: `python3 -m http.server ${PORT} --bind 127.0.0.1`, url: `http://127.0.0.1:${PORT}/`, reuseExistingServer: !process.env.CI, timeout: 30_000, stderr: 'ignore' },
});
