import { expect, test as base, type Page } from '@playwright/test';

export { expect };

/** Clima fixo (os testes não chamam a Open-Meteo) e falha se algo aparecer no console. */
export const test = base.extend<{ erros: string[] }>({
  erros: [
    async ({ page }, use) => {
      const erros: string[] = [];
      page.on('pageerror', (e) => erros.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') erros.push(m.text());
      });
      await page.route('**/api/clima', (rota) =>
        rota.fulfill({ json: { temperatura: 12, umidade: 91, codigo: 45, hora: '07:15' } }),
      );
      await use(erros);
      expect(erros).toEqual([]);
    },
    { auto: true },
  ],
});

/** Pula o boot, como numa segunda visita. */
export async function abrir(page: Page, ancora = '') {
  await page.addInitScript(() => sessionStorage.setItem('boot', '1'));
  await page.goto(`/${ancora}`);
  // a moldura marca a cena atual: sinal de que a página hidratou e chegou na âncora
  const naEscada = /^#(nivel|registros)/.test(ancora);
  const cena = naEscada ? '#descida' : ancora || '#boot';
  await expect(page.locator(`nav a[href="${cena}"]`)).toHaveAttribute('aria-current', 'true');
}

export const CENAS = [
  'boot',
  'descida',
  'anexos',
  'bordo',
  'inventario',
  'operador',
  'canal',
] as const;
