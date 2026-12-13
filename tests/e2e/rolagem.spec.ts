import type { Page } from '@playwright/test';
import { abrir, expect, test } from './base';

/** Em que altura de tela a página parou. */
const tela = (page: Page) => page.evaluate(() => scrollY / innerHeight);

test.describe('mouse', () => {
  test.skip(({ isMobile }) => isMobile, 'no toque quem encaixa é o navegador');

  /** Um giro da roda, e espera a página parar. */
  async function girar(page: Page, direcao: 1 | -1) {
    await page.mouse.move(700, 450);
    const antes = await tela(page);
    await page.mouse.wheel(0, 100 * direcao);
    await expect.poll(() => tela(page)).toBeCloseTo(antes + direcao, 2);
    await page.waitForTimeout(150); // separa um gesto do outro
  }

  test('cada gesto anda uma parada: do último nível ao índice, depois os anexos, e a volta', async ({
    page,
  }) => {
    await abrir(page, '#nivel-03');
    const noMenu = (cena: string) =>
      expect(page.locator(`nav a[href="#${cena}"]`)).toHaveAttribute('aria-current', 'true');
    const indice = page.getByRole('heading', { name: /Quatro empresas/ });
    await girar(page, 1);
    await expect(indice).toBeVisible();
    await noMenu('descida');
    await girar(page, 1);
    await noMenu('anexos');
    await girar(page, -1);
    await expect(indice).toBeVisible();
    await noMenu('descida');
  });

  test('com um projeto aberto, a página embaixo não anda', async ({ page }) => {
    await abrir(page, '#registros-printi');
    await expect(page.getByRole('dialog')).toBeVisible();
    const antes = await tela(page);
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 300);
    await page.keyboard.press('PageDown');
    await page.keyboard.press('End');
    await page.waitForTimeout(900);
    expect(await tela(page)).toBeCloseTo(antes, 2);
  });

  test('um gesto longo de trackpad vale uma parada só', async ({ page }) => {
    await abrir(page, '#bordo');
    const antes = await tela(page);
    // inércia: um evento por quadro, cada vez mais fraco. Disparada de dentro da página
    // porque o Playwright não garante o intervalo entre eventos.
    await page.evaluate(async () => {
      for (let deltaY = 90; deltaY > 1; deltaY *= 0.94) {
        document.body.dispatchEvent(
          new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true }),
        );
        await new Promise(requestAnimationFrame);
      }
    });
    await page.waitForTimeout(1400);
    expect(await tela(page)).toBeCloseTo(antes + 1, 2);
  });

  test('os links do rodapé levam à cena, e o endereço acompanha', async ({ page }) => {
    await abrir(page);
    for (const cena of ['operador', 'bordo', 'canal']) {
      await page.locator(`nav a[href="#${cena}"]`).click();
      await expect(page.locator(`#${cena}`)).toBeInViewport({ ratio: 0.95 });
      await expect(page).toHaveURL(new RegExp(`#${cena}$`));
    }
  });

  test('a página que desliza sob o mouse parado não acende o inventário', async ({ page }) => {
    await abrir(page, '#inventario');
    const react = (await page.getByRole('button', { name: 'React', exact: true }).boundingBox())!;
    await page.goto('/#bordo');
    await expect(page.locator('nav a[href="#bordo"]')).toHaveAttribute('aria-current', 'true');
    const [x, y] = [react.x + react.width / 2, react.y + react.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(1200);
    await expect(page.locator('#inventario [data-foco]')).toHaveCount(0);
    await page.mouse.move(x + 2, y);
    await expect(page.locator('#inventario [data-foco]')).toHaveText('React');
  });
});

test('a folha âmbar do canal pinta as barras até a borda dela', async ({ page }) => {
  await abrir(page, '#operador');
  const pintado = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.barra')].map((barra) => {
        const y = document.getElementById('canal')!.getBoundingClientRect().top;
        const { top, height } = barra.querySelector('.barra-ambar')!.getBoundingClientRect();
        const corte = parseFloat(
          getComputedStyle(barra.querySelector('.barra-ambar')!).clipPath.slice(6),
        );
        return Math.abs(corte - Math.min(Math.max(y - top, 0), height)) < 2;
      }),
    );
  await expect.poll(pintado).toEqual([true, true]);
  await page.evaluate(() => document.getElementById('canal')!.scrollIntoView());
  await expect(page.locator('#canal')).toHaveAttribute('data-ativo');
  await expect.poll(pintado).toEqual([true, true]);
  await expect(page.locator('.barra[data-sobre-ambar]')).toHaveCount(2);
});

test('no toque, toda parada tem onde encaixar', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'só no celular');
  await abrir(page);
  const paradas = await page.evaluate(() => {
    const encaixes = [...document.querySelectorAll('main *')].filter(
      (el) => getComputedStyle(el).scrollSnapAlign === 'start',
    );
    return {
      tipo: getComputedStyle(document.documentElement).scrollSnapType,
      total: encaixes.length,
      // o navegador ignora âncora sem tamanho
      vazias: encaixes.filter((el) => !el.clientWidth || !el.clientHeight).length,
    };
  });
  // seis cenas comuns e as seis telas da descida
  expect(paradas).toEqual({ tipo: 'y mandatory', total: 12, vazias: 0 });
});
