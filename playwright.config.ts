import { defineConfig, devices } from '@playwright/test';

const PORTA = 3210;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // 'github' só escreve no fim; 'list' mostra o andamento no log.
  reporter: process.env.CI ? [['list'], ['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://127.0.0.1:${PORTA}`, trace: 'retain-on-failure' },
  // Testa o que vai para o servidor: rode `pnpm build` antes.
  webServer: {
    command: 'pnpm start',
    url: `http://127.0.0.1:${PORTA}`,
    env: { PORT: String(PORTA), HOSTNAME: '127.0.0.1' },
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'celular', use: devices['Pixel 7'] },
    { name: 'iphone', use: devices['iPhone 15'] },
  ],
});
