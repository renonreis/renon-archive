import type { Page } from '@playwright/test';
import { abrir, expect, test } from './base';

const sala = (page: Page) => page.getByRole('dialog');
const posicao = (page: Page) => page.evaluate(() => Math.round(scrollY));
/** A linha do projeto no texto que está em tela: o nível da empresa ou o índice. */
const linha = (page: Page, id: string) =>
  page.locator(`#descida .quadro:not([data-lado]) a[href="#registros-${id}"]`);

/** Espera o texto da escada terminar de entrar, e abre o projeto pela linha dele. */
async function abrirPelaLinha(page: Page, id: string) {
  const link = linha(page, id);
  await link.evaluate(async (el) => {
    const animacoes = el.closest('.quadro')!.getAnimations();
    await Promise.all(animacoes.map((a) => a.finished));
  });
  await link.click();
  await expect(sala(page)).toBeVisible();
}

test('o projeto abre por cima da escada, e fechar devolve a página e o foco', async ({ page }) => {
  await abrir(page, '#nivel-01');
  const antes = await posicao(page);
  await abrirPelaLinha(page, 'printi');
  await expect(page).toHaveURL(/#registros-printi$/);
  await expect(page.getByRole('heading', { name: /A loja inteira/ })).toBeFocused();
  await expect(page.locator('#registros-printi')).toBeInViewport();
  await expect(page.locator('nav a[href="#descida"]')).toHaveAttribute('aria-current', 'true');

  await sala(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(sala(page)).toBeHidden();
  await expect(page).toHaveURL(/#nivel-01$/);
  await expect(linha(page, 'printi')).toBeFocused();
  expect(await posicao(page)).toBe(antes);
});

test('o voltar do navegador fecha, e o avançar abre de novo', async ({ page }) => {
  await abrir(page, '#nivel-01');
  const antes = await posicao(page);
  await abrirPelaLinha(page, 'dsaas');
  await page.goBack();
  await expect(sala(page)).toBeHidden();
  expect(await posicao(page)).toBe(antes);
  await page.goForward();
  await expect(sala(page)).toBeVisible();
  await expect(page.getByRole('heading', { name: /do portal ao pacote/ })).toBeVisible();
});

test('as portas do desenho abrem os projetos, a da Contabilizei também', async ({ page }) => {
  for (const [nivel, id] of [
    ['#nivel-01', 'scaleops'],
    ['#nivel-02', 'contabilizei'],
  ]) {
    await abrir(page, nivel);
    const porta = page.locator(`[data-porta=${id}]`);
    await expect(porta).toBeVisible();
    await page.waitForTimeout(900); // a câmera ainda está chegando no nível
    const { x, y, width, height } = (await porta.boundingBox())!;
    await page.mouse.click(x + width / 2, y + height / 2);
    await expect(page).toHaveURL(new RegExp(`#registros-${id}$`));
    await expect(sala(page)).toBeVisible();
  }
});

test('dentro da sala, uma porta leva ao projeto vizinho e a outra volta pra empresa', async ({
  page,
}) => {
  await abrir(page, '#registros-printi');
  await sala(page).getByRole('link', { name: 'Abrir ScaleOps' }).click();
  await expect(page).toHaveURL(/#registros-scaleops$/);
  await expect(page.getByRole('heading', { name: /Plataforma de IA/ })).toBeVisible();
  await sala(page).getByRole('link', { name: 'Voltar pra Meiuca' }).click();
  await expect(sala(page)).toBeHidden();
  await expect(page.getByRole('heading', { name: /Meiuca\. De sênior/ })).toBeVisible();
});

test('empresa de um projeto só não tem porta pro vizinho', async ({ page }) => {
  await abrir(page, '#registros-sicredi');
  await expect(sala(page).getByRole('link')).toHaveCount(1);
});

test('aberto pelo índice, fecha no índice; pela porta da empresa, vai pro nível dela', async ({
  page,
}) => {
  await abrir(page, '#registros');
  const indice = page.getByRole('heading', { name: /Quatro empresas/ });
  await expect(page.locator('#descida .quadro:not([data-lado]) li')).toHaveCount(6);
  const antes = await posicao(page);
  await abrirPelaLinha(page, 'dsaas');
  await sala(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(indice).toBeVisible();
  expect(await posicao(page)).toBe(antes);

  await abrirPelaLinha(page, 'dsaas');
  await sala(page).getByRole('link', { name: 'Voltar pra Meiuca' }).click();
  await expect(page.getByRole('heading', { name: /Meiuca\. De sênior/ })).toBeVisible();
  await expect(page).toHaveURL(/#nivel-01$/);
});

test('o link direto abre no nível da empresa, e fechar fica nele', async ({ page }) => {
  await abrir(page, '#registros-contabilizei');
  await expect(sala(page)).toBeVisible();
  await sala(page).getByRole('button', { name: 'Fechar' }).click();
  await expect(page.getByRole('heading', { name: /Contabilizei\. Site e blog/ })).toBeVisible();
  await expect(page).toHaveURL(/#nivel-02$/);
});

test('com movimento reduzido a sala aparece na hora', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await abrir(page, '#registros');
  await linha(page, 'printi').click();
  await page.waitForTimeout(350);
  await expect(sala(page)).toHaveCSS('opacity', '1');
});

test.describe('teclado', () => {
  test.skip(({ isMobile }) => isMobile, 'atalhos são do teclado físico');

  test('J e K trocam de projeto dentro da empresa, e um Voltar sai da sala', async ({ page }) => {
    await abrir(page, '#nivel-01');
    await abrirPelaLinha(page, 'printi');
    for (const [tecla, id] of [
      ['j', 'scaleops'],
      ['j', 'dsaas'],
      ['j', 'printi'],
      ['k', 'dsaas'],
    ]) {
      await page.keyboard.press(tecla);
      await expect(page).toHaveURL(new RegExp(`#registros-${id}$`));
      await expect(page.locator(`#registros-${id}`)).toBeVisible();
    }
    await page.goBack();
    await expect(sala(page)).toBeHidden();
    await expect(page).toHaveURL(/#nivel-01$/);
  });

  test('Esc no meio do caminho desiste e volta', async ({ page }) => {
    await abrir(page, '#nivel-01');
    await abrirPelaLinha(page, 'printi');
    await page.waitForTimeout(150);
    await page.keyboard.press('Escape');
    await expect(sala(page)).toBeHidden();
    await expect(linha(page, 'printi')).toBeFocused();
  });

  test('/projetos abre de qualquer cena, e sem nome vai ao índice', async ({ page }) => {
    await abrir(page, '#canal');
    await page.keyboard.press('/');
    await page.keyboard.type('projetos printi');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: /A loja inteira/ })).toBeFocused();
    await page.keyboard.press('/');
    await page.keyboard.type('projetos');
    await page.keyboard.press('Enter');
    await expect(sala(page)).toBeHidden();
    await expect(page.getByRole('heading', { name: /Quatro empresas/ })).toBeVisible();
  });

  test('sair pelo menu fecha o projeto', async ({ page }) => {
    await abrir(page, '#registros-printi');
    await page.locator('nav a[href="#bordo"]').click();
    await expect(sala(page)).toBeHidden();
    await expect(page.locator('#bordo')).toBeInViewport({ ratio: 0.9 });
  });
});
