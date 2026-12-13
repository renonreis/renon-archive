import AxeBuilder from '@axe-core/playwright';
import { abrir, expect, test } from './base';

test('no modo dev, os tempos da escada do boot mudam e voltam ao padrão', async ({ page }) => {
  await abrir(page);
  const painel = page.getByRole('group', { name: 'Tempos da luz na escada' });
  await expect(painel).toHaveCount(0);
  await page.getByRole('button', { name: /modo dev/i }).click();
  await expect(painel).toBeVisible();

  const cadencia = painel.getByRole('slider', { name: /cadência/ });
  const padrao = painel.getByRole('button', { name: 'padrão' });
  await expect(cadencia).toHaveValue('720');
  await expect(padrao).toBeDisabled();
  await cadencia.fill('1000');
  await expect(painel).toContainText('1000 ms');
  await expect(painel).toContainText('3,8 s');
  await padrao.click();
  await expect(cadencia).toHaveValue('720');
  await painel.getByRole('button', { name: 'acender' }).click();

  const { violations } = await new AxeBuilder({ page }).include('#boot').analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
});

test('com o foco num controle, setas ajustam, letras seguem valendo e o /reboot usa o valor', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'teclado');
  await abrir(page);
  await page.keyboard.press('d');
  const primeiro = page.getByRole('slider', { name: /1º nível/ });
  await primeiro.focus();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowRight');
  await expect(primeiro).toHaveValue('1500');
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveAttribute('data-dev');

  await page.keyboard.press('/');
  await page.keyboard.type('reboot');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-boot', 'inicio');
  await page.keyboard.press('d');
  await expect(page.locator('html')).not.toHaveAttribute('data-boot');
  await expect(page.getByRole('slider', { name: /1º nível/ })).toHaveValue('1500');
});
