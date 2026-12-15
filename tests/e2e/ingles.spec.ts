import AxeBuilder from '@axe-core/playwright';
import { abrir, CENAS, expect, test } from './base';

test('o link de idioma troca a página sem tirar a pessoa do lugar', async ({ page }) => {
  await abrir(page, '#nivel-01');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('lang', 'pt-BR');
  await page.locator('#topo').getByRole('link', { name: /^EN/ }).click();
  await expect(page).toHaveURL(/\/en#nivel-01$/);
  await expect(html).toHaveAttribute('lang', 'en');
  await expect(
    page.getByRole('heading', { name: 'Meiuca. From senior to tech lead.' }),
  ).toBeVisible();
  // na mesma aba a abertura não toca de novo
  await expect(html).not.toHaveAttribute('data-boot');

  await page.locator('#topo').getByRole('link', { name: /^PT/ }).click();
  await expect(page).toHaveURL(/\/#nivel-01$/);
  await expect(page.getByRole('heading', { name: /Meiuca\. De sênior/ })).toBeVisible();
});

test('com um projeto aberto, a troca abre o mesmo projeto', async ({ page }) => {
  await abrir(page, '#registros-printi', '/en');
  await expect(page.getByRole('dialog')).toContainText('rebuilt in Next.js');
  await page.locator('#topo').getByRole('link', { name: /^PT/ }).click();
  await expect(page).toHaveURL(/\/#registros-printi$/);
  await expect(page.getByRole('dialog')).toContainText('refeita em Next.js');
});

test('os comandos são em inglês, e /pt volta pro português', async ({ page, isMobile }) => {
  test.skip(isMobile, 'atalhos são do teclado físico');
  await abrir(page, '', '/en');
  await page.keyboard.press('/');
  const campo = page.getByRole('combobox', { name: 'Command' });
  await expect(campo).toHaveAttribute('placeholder', '/help');
  await page.keyboard.type('sid');
  await page.keyboard.press('Enter');
  await expect(page.locator('nav a[href="#anexos"]')).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('/');
  await page.keyboard.type('pt');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/#anexos$/);
});

test('cada idioma se anuncia e aponta pro outro', async ({ page, request }) => {
  for (const [caminho, locale] of [
    ['/', 'pt_BR'],
    ['/en', 'en_US'],
  ]) {
    await page.goto(caminho);
    const href = (seletor: string) => page.locator(`head link[rel=${seletor}]`);
    await expect(href('canonical')).toHaveAttribute(
      'href',
      new RegExp(`^https://renon.dev${caminho}?$`),
    );
    await expect(href('alternate][hreflang=pt')).toHaveAttribute('href', /renon\.dev\/?$/);
    await expect(href('alternate][hreflang=en')).toHaveAttribute('href', /renon\.dev\/en$/);
    await expect(href('alternate][hreflang=x-default')).toHaveAttribute('href', /\/en$/);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', locale);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  }
  expect(await (await request.get('/sitemap.xml')).text()).toContain(
    '<loc>https://renon.dev/en</loc>',
  );
});

test('o 404 embaixo de /en é em inglês', async ({ page, erros }) => {
  const resposta = await page.goto('/en/nothing');
  expect(resposta?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'This page does not exist.' })).toBeVisible();
  await expect(page.getByRole('heading')).toHaveCount(1);
  await expect(page.getByRole('link')).toHaveAttribute('href', '/en');
  erros.length = 0;
});

// Uma sala por teste, e da tela larga pra estreita: no CI, sem placa de vídeo, desenhar em 1920 px
// na resolução do iPhone é lento, e o próximo clique esperaria por isso.
for (const id of ['site', 'softlan', 'triquetra', 'servidor'])
  test(`em inglês a sala ${id} não transborda mais do que em português`, async ({ page }) => {
    const medir = async (caminho: string) => {
      await abrir(page, '#anexos', caminho);
      await page.locator(`[aria-controls=sala-${id}]`).click();
      const sobras: Record<string, number> = {};
      for (const width of [1920, 1440, 1181, 961, 768, 641, 390, 320]) {
        await page.setViewportSize({ width, height: 800 });
        const [pagina, sala] = await page.evaluate((alvo) => {
          const { documentElement: html } = document;
          const el = document.getElementById(`sala-${alvo}`)!;
          return [html.scrollWidth - html.clientWidth, el.scrollHeight - el.clientHeight];
        }, id);
        expect(pagina, `${caminho} em ${width}px`).toBe(0);
        sobras[`${width}px`] = sala;
      }
      return sobras;
    };
    const portugues = await medir('/');
    for (const [onde, sobra] of Object.entries(await medir('/en')))
      expect(sobra, onde).toBeLessThanOrEqual(portugues[onde] + 1);
  });

test.describe('axe em inglês', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  for (const ancora of [...CENAS.map((cena) => `#${cena}`), '#registros', '#registros-sicredi'])
    test(ancora, async ({ page }) => {
      await abrir(page, ancora, '/en');
      if (ancora === '#canal') await expect(page.locator('#canal')).toHaveAttribute('data-ativo');
      await page.waitForTimeout(500);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual(
        [],
      );
    });
});
