import { expect, test } from './base';

test('as barras esperam o boot fora da tela e depois deslizam para o lugar', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' });
  const barras = page.locator('.barra');
  for (const barra of await barras.all()) await expect(barra).not.toBeInViewport();
  await page.mouse.click(5, 5);
  for (const barra of await barras.all()) {
    await expect(barra).toBeInViewport({ ratio: 1 });
    await expect(barra).toHaveCSS('translate', 'none');
  }
});

test('o âmbar cobre as barras mesmo se a página chega ao canal antes delas', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'teclado');
  await page.goto('/');
  await page.addStyleTag({ content: '.barra { transition-duration: 4s !important }' });
  await expect(page.locator('html')).toHaveAttribute('data-boot', /.+/);
  await page.keyboard.press('End');
  await expect(page.locator('#canal')).toBeInViewport({ ratio: 0.95 });
  for (const barra of await page.locator('.barra').all())
    await expect(barra).toHaveCSS('translate', 'none', { timeout: 8000 });
  // a tinta passa 1px da barra: até esse tanto de recorte não deixa nada descoberto
  const recorte = () =>
    page
      .locator('.barra-ambar')
      .evaluateAll((tintas) =>
        tintas.map((el) => parseFloat(getComputedStyle(el).clipPath.slice('inset('.length))),
      );
  await expect.poll(async () => Math.max(...(await recorte()))).toBeLessThanOrEqual(1);
});
