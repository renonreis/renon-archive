import { abrir, expect, test } from './base';

test.skip(({ isMobile }) => isMobile, 'atalhos são do teclado físico');

const titulo = (nome: RegExp) => ({ name: nome, level: 3 as const });

test('J e K andam uma parada por vez, mesmo apertados rápido', async ({ page }) => {
  await abrir(page, '#nivel-00');
  await expect(page.getByRole('heading', titulo(/Raio\./))).toBeVisible();
  await page.keyboard.press('j');
  await page.keyboard.press('j');
  await expect(page.getByRole('heading', titulo(/Contabilizei\./))).toBeVisible();
  await page.waitForTimeout(400);
  await expect(page.getByRole('heading', titulo(/Contabilizei\./))).toBeVisible();
  await page.keyboard.press('k');
  await expect(page.getByRole('heading', titulo(/Meiuca\./))).toBeVisible();
});

test('Tab anda pelos projetos da empresa, sem sair do nível', async ({ page }) => {
  await abrir(page, '#nivel-01');
  await expect(page.getByRole('heading', titulo(/Meiuca\./))).toBeVisible();
  for (const nome of [/Printi/, /ScaleOps/, /DSaaS/]) {
    await page.keyboard.press('Tab');
    await expect(page.locator('#descida').getByRole('link', { name: nome })).toBeFocused();
  }
  await expect(page.getByRole('heading', titulo(/Meiuca\./))).toBeVisible();
});

test('Esc fecha uma coisa por vez: nota, projeto, depois modo dev', async ({ page }) => {
  await abrir(page, '#registros-sicredi');
  await page.keyboard.press('d');
  await expect(page.locator('html')).toHaveAttribute('data-dev');
  const no = page.getByRole('button', { name: /BFF · JAVA/ });
  await no.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('note')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('note')).toBeHidden();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-dev');
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveAttribute('data-dev');
});

test('a linha de comando sugere, completa, executa e devolve o foco', async ({ page }) => {
  await abrir(page);
  await page.keyboard.press('/');
  const campo = page.getByRole('combobox', { name: 'Comando' });
  await expect(campo).toBeFocused();
  await page.keyboard.type('sta');
  await page.keyboard.press('Tab');
  await expect(campo).toHaveValue('/stack ');
  await page.keyboard.type('react');
  await page.keyboard.press('Enter');
  await expect(campo).toBeHidden();
  await expect(page.getByRole('button', { name: 'React', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('#inventario')).toBeInViewport({ ratio: 0.5 });

  await page.keyboard.press('/');
  await page.keyboard.type('/xyz');
  await page.keyboard.press('Enter');
  await expect(page.getByText('comando não encontrado: /xyz')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(campo).toBeHidden();
});

test('/reboot volta ao topo e toca a abertura de novo, quantas vezes pedir', async ({ page }) => {
  await abrir(page, '#operador');
  await page.keyboard.press('d');
  const html = page.locator('html');
  for (let vez = 0; vez < 2; vez++) {
    await page.keyboard.press('/');
    await page.keyboard.type('reboot');
    await page.keyboard.press('Enter');
    await expect(html).toHaveAttribute('data-boot', 'inicio');
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator('.partida [data-texto^="ARQUIVO/OS"]')).toBeVisible();
    await expect(html).not.toHaveAttribute('data-boot', /.*/, { timeout: 9000 });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Interfaces, e tudo o que as sustenta.',
    );
  }
  await expect(html).not.toHaveAttribute('data-dev');
  await expect(page).toHaveURL(/\/$/);
  // e a rolagem continua funcionando
  await page.keyboard.press('j');
  await expect(page.locator('nav a[href="#descida"]')).toHaveAttribute('aria-current', 'true');
});

test('/jogando derruba o site, que reinicia sozinho', async ({ page }) => {
  await abrir(page, '#operador');
  const html = page.locator('html');
  await page.keyboard.press('/');
  await page.keyboard.type('jogando');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert').filter({ hasText: 'Wasted' })).toBeAttached();
  await expect(page.getByText('jogando agora: GTA 6')).toBeVisible();
  await expect(page.locator('[data-letreiro]')).toHaveCSS('opacity', '1', { timeout: 6000 });
  await expect(page.locator('[data-letreiro]')).toHaveCSS('fill', 'rgb(255, 255, 255)');
  await expect(html).toHaveAttribute('data-boot', /.+/, { timeout: 9000 });
  await expect(page.locator('[data-letreiro]')).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(html).not.toHaveAttribute('data-boot', /.*/, { timeout: 9000 });
});

test('digitar no campo não aciona os atalhos', async ({ page }) => {
  await abrir(page);
  await page.keyboard.press('/');
  await page.keyboard.type('djk');
  await expect(page.locator('html')).not.toHaveAttribute('data-dev');
});

test('1 no canal copia o e-mail', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await abrir(page, '#canal');
  await expect(page.locator('#canal')).toHaveAttribute('data-ativo');
  await page.keyboard.press('1');
  await expect(page.getByText('✓ copiado')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('@');
});
