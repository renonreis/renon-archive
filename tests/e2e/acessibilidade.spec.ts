import AxeBuilder from '@axe-core/playwright';
import { abrir, CENAS, expect, test } from './base';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const cena of CENAS) {
  test(`axe: ${cena}`, async ({ page }) => {
    await abrir(page, `#${cena}`);
    await expect(page.locator(`#${cena}`)).toBeInViewport();
    // o canal troca de cor ao chegar; medir depois da troca
    if (cena === 'canal') await expect(page.locator('#canal')).toHaveAttribute('data-ativo');
    await page.waitForTimeout(500); // os esmaecimentos continuam com movimento reduzido
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual(
      [],
    );
  });
}

for (const [nome, ancora] of [
  ['índice dos projetos', '#registros'],
  ['projeto aberto', '#registros-printi'],
]) {
  test(`axe: ${nome}`, async ({ page }) => {
    await abrir(page, ancora);
    await page.waitForTimeout(500);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual(
      [],
    );
  });
}

test('axe: dentro deste site, no caminho e nos rascunhos', async ({ page }) => {
  await abrir(page, '#anexos');
  await page.getByRole('button', { name: /ver como foi feito/ }).click();
  const sala = page.getByRole('region', { name: /Este site/ });
  await expect(sala).toBeVisible();
  await page.waitForTimeout(500);
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await sala.getByRole('button', { name: /Propostas/ }).click();
  await page.waitForTimeout(500);
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
});

test('axe: dentro do servidor', async ({ page }) => {
  await abrir(page, '#anexos');
  await page.getByRole('button', { name: /entrar no servidor/ }).click();
  await expect(page.getByRole('region', { name: /Meu servidor/ })).toBeVisible();
  await page.waitForTimeout(500);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('axe: dentro da Softlan', async ({ page }) => {
  await abrir(page, '#anexos');
  await page.getByRole('button', { name: /entrar na Softlan/ }).click();
  await expect(page.getByRole('region', { name: /Softlan/ })).toBeVisible();
  await page.waitForTimeout(500);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('axe: dentro da Triquetra', async ({ page }) => {
  await abrir(page, '#anexos');
  await page.getByRole('button', { name: /entrar na Triquetra/ }).click();
  for (const name of [/Design/, /Tecnologia/, /Produto/]) {
    await page
      .getByRole('region', { name: /Triquetra/ })
      .getByRole('tab', { name })
      .click();
    await page.waitForTimeout(500);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  }
});

test('axe: linha de comando aberta', async ({ page }) => {
  await abrir(page);
  await page.getByRole('button', { name: /Comandos/ }).click();
  await expect(page.getByRole('combobox')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('com movimento reduzido não há boot e nada fica escondido', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-boot');
  await expect(page.locator('[data-espera]')).toHaveCount(0);
});
