import { defineConfig, devices } from '@playwright/test';

/**
 * Los tests corren contra la versión compilada (npm run build) servida con `astro preview`,
 * en tamaño de tablet horizontal, que es donde se usará la app.
 */
const PUERTO = 4322;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PUERTO}`,
    viewport: { width: 1180, height: 820 },
    locale: 'es-ES',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'tablet',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1180, height: 820 } },
    },
  ],
  webServer: {
    command: `npx astro preview --port ${PUERTO} --ignore-lock`,
    port: PUERTO,
    reuseExistingServer: !process.env['CI'],
  },
});
