import { abrir, expect, test } from './base';

test('boot toca uma vez, pode ser pulado e não volta na mesma aba', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-boot', /.+/);
  await page.keyboard.press('Shift');
  await expect(html).not.toHaveAttribute('data-boot');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Interfaces, e tudo o que as sustenta.',
  );
  // pular não pode deixar texto para trás, invisível
  for (const trecho of await page.locator('#boot [data-entra]').all())
    await expect(trecho).toHaveCSS('opacity', '1');
  await page.reload();
  await expect(html).not.toHaveAttribute('data-boot');
});

test('o título embaralha sem sair do lugar', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' });
  // quadro a quadro, dentro da página: o embaralho dura menos que o intervalo entre consultas
  const { textos, desvio } = await page.evaluate(
    () =>
      new Promise<{ textos: number; desvio: number }>((pronto) => {
        const vistos = new Set<string>();
        const posicoes: number[][] = [];
        const quadro = () => {
          const h1 = document.querySelector('#boot h1');
          const { boot } = document.documentElement.dataset;
          if (h1 && boot !== 'inicio') {
            const { top, bottom } = h1.getBoundingClientRect();
            const em = [...h1.querySelectorAll('em')].at(-1)!.getBoundingClientRect();
            vistos.add(h1.textContent);
            posicoes.push([top, bottom, em.top, em.left, em.right]);
          }
          if (!h1 || boot) return requestAnimationFrame(quadro);
          const fim = posicoes.at(-1)!;
          pronto({
            textos: vistos.size,
            desvio: Math.max(...posicoes.flatMap((p) => p.map((v, i) => Math.abs(v - fim[i])))),
          });
        };
        quadro();
      }),
  );
  // um embaralhado e o certo: quantos mais aparecem depende dos quadros que a máquina desenha
  expect(textos).toBeGreaterThan(1);
  expect(desvio).toBeLessThan(2);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Interfaces, e tudo o que as sustenta.',
  );
});

test('boot termina sozinho', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-boot', /.*/, { timeout: 9000 });
  await expect(page.locator('.boot-log [data-texto*="sistema pronto"]')).toBeVisible();
});

test('a âncora de um nível abre a descida parada nele', async ({ page }) => {
  await abrir(page, '#nivel-01');
  await expect(page.getByRole('heading', { name: /Meiuca\. De sênior/ })).toBeVisible();
});

test('a empresa lista os projetos dela, do mais novo pro mais antigo', async ({ page }) => {
  await abrir(page, '#nivel-01');
  const projetos = page.locator('.quadro:not([data-lado])').getByRole('listitem');
  await expect(projetos).toHaveText([/Printi/, /ScaleOps/, /DSaaS/]);
  await expect(projetos.getByRole('link')).toHaveCount(3);
});

test('a nota da prancha abre, e fecha ao tocar fora', async ({ page }) => {
  await abrir(page, '#registros-sicredi');
  const no = page.getByRole('button', { name: /BFF · JAVA/ });
  await no.scrollIntoViewIfNeeded();
  await no.click();
  const nota = page.getByRole('note');
  await expect(nota).toContainText('Junta os serviços do banco');
  await expect(no).toHaveAttribute('aria-expanded', 'true');

  // a nota inteira cabe dentro da folha
  const folha = (await nota.locator('..').boundingBox())!;
  const caixa = (await nota.boundingBox())!;
  expect(caixa.x).toBeGreaterThanOrEqual(folha.x);
  expect(caixa.x + caixa.width).toBeLessThanOrEqual(folha.x + folha.width);

  await page.getByRole('heading', { name: /Histórico e comprovantes/ }).click();
  await expect(nota).toBeHidden();
});

test('escolher uma tecnologia fixa as empresas dela', async ({ page }) => {
  await abrir(page, '#inventario');
  const bff = page.getByRole('button', { name: 'BFF', exact: true });
  await bff.click();
  await expect(bff).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Raio · Sicredi · Printi · DSaaS · Meiuca')).toBeVisible();
});

test('apontar um nível da escada acende as tecnologias usadas nele', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no toque não há o que apontar');
  await abrir(page, '#inventario');
  const usada = (nome: string) => page.getByRole('button', { name: nome, exact: true });
  // as etiquetas giram com a escada, então o mouse vai direto ao ponto, sem esperar que parem
  const etiqueta = (await page.locator('#inventario [data-texto*=Evonline]').boundingBox())!;
  await page.mouse.move(etiqueta.x + 20, etiqueta.y + etiqueta.height / 2);
  await expect(usada('WooCommerce')).toHaveAttribute('data-usada', 'true');
  await expect(usada('React')).toHaveAttribute('data-usada', 'false');
  await expect(page.getByText(/N08 Evonline/)).toBeVisible();

  // ao sair da escada, tudo volta ao normal
  await page.getByRole('heading', { name: /Cada tecnologia/ }).hover();
  await expect(page.locator('#inventario [data-usada]')).toHaveCount(0);
});

test('no diário, datas e textos se decifram a cada chegada, sem sair do lugar', async ({
  page,
}) => {
  await abrir(page, '#anexos');
  const primeira = page.locator('#bordo li').first();
  const certo = (await primeira.innerText()).trim();
  for (let vez = 0; vez < 2; vez++) {
    await page.locator('#bordo').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    const alto = (await primeira.boundingBox())!.height;
    await expect(primeira.locator('[data-decifra] [aria-hidden]').first()).toBeAttached();
    expect((await primeira.boundingBox())!.height).toBeCloseTo(alto, 0);
    await expect(primeira.locator('[data-decifra] [aria-hidden]')).toHaveCount(0);
    expect((await primeira.innerText()).trim()).toBe(certo);
    await page.locator('#anexos').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await expect(page.locator('nav a[href="#anexos"]')).toHaveAttribute('aria-current', 'true');
  }
});

test('o clima vem do nosso servidor e aparece no operador', async ({ page }) => {
  await abrir(page, '#operador');
  await expect(page.locator('#operador')).toContainText(
    '12°C · neblina · Umidade 91% · Lido às 07:15',
  );
});

test('a resposta da charada aparece no clique, e some no seguinte', async ({ page }) => {
  await abrir(page, '#operador');
  const revelar = page.getByRole('button', { name: 'Revelar a resposta' });
  const esconder = page.getByRole('button', { name: 'Esconder a resposta' });
  await expect(revelar).not.toContainText('Curitibano');
  await revelar.click();
  await expect(esconder).toHaveText('Curitibano.');
  await esconder.click();
  await expect(revelar).not.toContainText('Curitibano');
});

test('o /jogando do operador pode ser pulado com um toque', async ({ page }) => {
  await abrir(page, '#operador');
  await page.getByRole('button', { name: '/jogando' }).click();
  await expect(page.locator('#operador')).toContainText('GTA 6');
  const cena = page.locator('[data-letreiro]');
  await expect(cena).toBeAttached();
  await page.mouse.click(200, 300);
  await expect(cena).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-boot', /.+/);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('nos anexos, a porta do servidor abre por dentro e fecha sem perder o foco', async ({
  page,
}) => {
  await abrir(page, '#anexos');
  const sala = page.getByRole('region', { name: /Meu servidor/ });
  const porta = page.locator('[aria-controls=sala-servidor]');
  await expect(sala).toBeHidden();
  await porta.click();
  await expect(sala).toBeInViewport({ ratio: 0.8 });
  await expect(sala).toContainText('renon.dev');
  await expect(sala.getByRole('link', { name: /cv\.renon\.dev/ })).toHaveAttribute(
    'href',
    /^https:/,
  );
  await expect(porta).toHaveAttribute('aria-expanded', 'true');

  // pelo teclado: o Safari não põe foco em botão clicado, então só aqui há foco a devolver
  await sala.getByRole('button', { name: /voltar pra planta/ }).press('Enter');
  await expect(sala).toBeHidden();
  await expect(porta).toBeFocused();

  // clicar na própria sala, no desenho, também entra; o Esc sai
  await page.locator('[data-sala=servidor]:visible').click();
  await expect(sala).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sala).toBeHidden();
  await expect(page.locator('nav a[href="#anexos"]')).toHaveAttribute('aria-current', 'true');
});

for (const [width, height] of [
  [1440, 900],
  [1101, 800],
  [1024, 1366],
  [961, 800],
  [768, 1024],
  [320, 800],
])
  test(`em ${width}x${height} a sala do servidor não corta nenhuma máquina`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await abrir(page, '#anexos');
    const sala = page.getByRole('region', { name: /Meu servidor/ });
    await page.locator('[aria-controls=sala-servidor]').click();
    await expect(sala).toBeVisible();
    const cortadas = await sala.evaluate((el) =>
      [el, ...el.querySelectorAll('li')]
        .filter((e) => e.scrollHeight - e.clientHeight > 1)
        .map((e) => e.textContent),
    );
    expect(cortadas).toEqual([]);
  });

test('a sala da Softlan mostra o caminho do dado sem cortar nada', async ({ page }) => {
  await abrir(page, '#anexos');
  const sala = page.getByRole('region', { name: /Softlan/ });
  const porta = page.locator('[aria-controls=sala-softlan]');
  await porta.click();
  await expect(sala).toBeInViewport({ ratio: 0.8 });
  for (const nome of ['Zabbix', 'Softmonitora', 'Appwrite', 'Relatório do mês', 'Cloud Run'])
    await expect(sala.getByText(nome, { exact: true })).toBeVisible();
  for (const width of [320, 390, 641, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const sobra = await sala.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(sobra, `${width}px`).toBeLessThanOrEqual(1);
  }
  await page.keyboard.press('Escape');
  await expect(sala).toBeHidden();
  await expect(porta).toHaveAttribute('aria-expanded', 'false');
});

test('a sala deste site conta um pedido, e as propostas abrem os rascunhos', async ({ page }) => {
  await abrir(page, '#anexos');
  const sala = page.getByRole('region', { name: /Este site/ });
  await page.locator('[aria-controls=sala-site]').click();
  await expect(sala).toBeInViewport({ ratio: 0.8 });
  for (const passo of ['Pedido', 'Escolha', 'Código', 'Testes', 'Pode publicar', 'No ar'])
    await expect(sala.getByText(passo, { exact: true })).toBeVisible();
  // sem links pra fora: nem a PR, nem o arquivo de decisões
  await expect(sala.getByRole('link')).toHaveCount(0);
  await expect(sala).not.toContainText('PR 10');

  // nenhuma nota some em reticências nem vaza da caixa, do celular de 320 ao notebook
  // (rótulos escondidos pra leitor de tela têm 1 px e ficam de fora)
  for (const width of [320, 390, 1024, 1366, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const problemas = await sala.evaluate((el) => [
      ...[...el.querySelectorAll('li[data-quem] span')]
        .filter((s) => s.clientWidth > 1 && s.scrollWidth > s.clientWidth + 1)
        .map((s) => `cortada: ${s.textContent}`),
      ...[...el.querySelectorAll('li[data-quem]')]
        .filter((li) => li.scrollHeight > li.clientHeight + 1)
        .map((li) => `vaza: ${li.textContent}`),
    ]);
    expect(problemas, `${width}px`).toEqual([]);
  }

  // pelo teclado: abre os rascunhos, e o foco volta pras propostas na volta
  const propostas = sala.getByRole('button', { name: /Propostas.*ver os rascunhos/ });
  await propostas.press('Enter');
  await expect(sala.getByRole('img', { name: /Vinte e sete rascunhos/ })).toBeVisible();
  await expect(sala.getByRole('img', { name: 'a escada vista de cima' })).toBeVisible();
  await expect(sala.getByRole('button', { name: /voltar pro caminho/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(propostas).toBeFocused();

  // a sala reabre no caminho, não nos rascunhos
  await propostas.click();
  await page.keyboard.press('Escape');
  await expect(sala).toBeHidden();
  await page.locator('[aria-controls=sala-site]').click();
  await expect(sala.getByText('Pedido', { exact: true })).toBeVisible();
});

test('na sala da Triquetra, cada arco do nó abre um desenho', async ({ page }) => {
  await abrir(page, '#anexos');
  const sala = page.getByRole('region', { name: /Triquetra/ });
  const porta = page.locator('[aria-controls=sala-triquetra]');
  await expect(sala).toBeHidden();
  await porta.click();
  await expect(sala).toBeInViewport({ ratio: 0.8 });
  const aba = (name: RegExp) => sala.getByRole('tab', { name });
  const desenho = sala.getByRole('tabpanel');
  await expect(aba(/Design/)).toHaveAttribute('aria-selected', 'true');
  await expect(desenho).toContainText('primary.bg');

  await aba(/Tecnologia/).click();
  await expect(desenho).toContainText('Ark UI');

  // pelo teclado, as setas dão a volta e não mudam de cena
  await aba(/Tecnologia/).press('ArrowDown');
  await expect(aba(/Produto/)).toBeFocused();
  await expect(desenho.getByRole('link')).toHaveCount(2);
  for (const link of await desenho.getByRole('link').all())
    await expect(link).toHaveAttribute('href', /^https:/);
  await page.keyboard.press('ArrowDown');
  await expect(aba(/Design/)).toBeFocused();

  // o próprio nó também é menu
  await sala.locator('.no path').nth(1).dispatchEvent('click');
  await expect(aba(/Tecnologia/)).toHaveAttribute('aria-selected', 'true');

  await page.keyboard.press('Escape');
  await expect(sala).toBeHidden();
  await expect(porta).toBeFocused();
});

test('dá pra passar de uma sala dos anexos direto pra outra', async ({ page }) => {
  await abrir(page, '#anexos');
  const triquetra = page.getByRole('region', { name: /Triquetra/ });
  const servidor = page.getByRole('region', { name: /Meu servidor/ });
  await page.locator('[data-sala=triquetra]:visible').click();
  await expect(triquetra).toBeVisible();
  await page.locator('[aria-controls=sala-servidor]').click();
  await expect(servidor).toBeVisible();
  await expect(triquetra).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(servidor).toBeHidden();
});

test('sair dos anexos com uma sala aberta devolve a planta', async ({ page }) => {
  await abrir(page, '#anexos');
  const sala = page.getByRole('region', { name: /Meu servidor/ });
  await page.locator('[aria-controls=sala-servidor]').click();
  await expect(sala).toBeVisible();
  await page.locator('#operador').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('nav a[href="#operador"]')).toHaveAttribute('aria-current', 'true');
  await page.locator('#anexos').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(sala).toBeHidden();
  await expect(page.locator('.planta:visible')).toHaveCSS('opacity', '1');
});

test('sem clima, o site avisa e segue', async ({ page, erros }) => {
  await page.route('**/api/clima', (rota) => rota.fulfill({ status: 503, json: {} }));
  await abrir(page, '#operador');
  await expect(page.locator('#operador')).toContainText('sem sinal');
  erros.length = 0; // o navegador registra o 503 no console, e está certo
});

test('links do canal apontam para fora com segurança', async ({ page }) => {
  await abrir(page, '#canal');
  for (const nome of ['LinkedIn', 'GitHub', 'CV em PDF']) {
    const link = page.getByRole('link', { name: nome });
    await expect(link).toHaveAttribute('href', /^https:/);
    await expect(link).toHaveAttribute('rel', /noopener/);
  }
  // o CV abre na tela: com `?download` o navegador baixaria
  await expect(page.getByRole('link', { name: 'CV em PDF' })).toHaveAttribute('href', /\/pdf$/);
});

test('o Sobre cabe inteiro na tela de um notebook', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no celular a cena rola');
  for (const caminho of ['/', '/en']) {
    await abrir(page, '#operador', caminho);
    for (const [width, height] of [
      [1440, 900],
      [1440, 800],
      [1366, 768],
      [1280, 800],
      [1280, 720],
    ]) {
      await page.setViewportSize({ width, height });
      const sobra = await page
        .locator('#operador')
        .evaluate((el) => (el as HTMLElement).offsetHeight - innerHeight);
      expect(sobra, `${caminho} em ${width}x${height}`).toBeLessThanOrEqual(0);
    }
  }
});

test('o contato diz que há disponibilidade, com o e-mail escrito', async ({ page }) => {
  await abrir(page, '#canal');
  const email = page.getByRole('link', { name: 'renon@renon.com.br' });
  await expect(email).toBeInViewport({ ratio: 1 });
  await expect(email).toHaveAttribute('href', 'mailto:renon@renon.com.br');
  await expect(page.locator('#canal')).toContainText('Disponível pra trabalho');
});

test('quem lê só o HTML sabe de quem é o site, e não acha texto de enfeite', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const perfil = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent())!,
  );
  expect(perfil['@type']).toBe('ProfilePage');
  expect(perfil.mainEntity).toMatchObject({ '@type': 'Person', name: 'Renon Reis' });
  expect((await request.get(new URL(perfil.mainEntity.image).pathname)).ok()).toBe(true);
  expect((await request.get('/llms.txt')).headers()['content-type']).toContain('text/plain');

  const html = (await (await request.get('/')).text()).replace(/<(script|style)[^]*?<\/\1>/g, '');
  const texto = html.replace(/<[^>]+>/g, '');
  expect(texto).toContain('Renon Reis é Senior Software Engineer e Tech Lead');
  expect(texto).not.toMatch(/HojeHoje|20162016|montando escada/);
});

test('o ano do painel rola e fica um só', async ({ page }) => {
  await abrir(page, '#nivel-01');
  const ano = page.locator('[data-spec^="<Ano"]').nth(1);
  const [certo, rolando] = [0, 1].map((i) =>
    ano.locator('> span').first().locator('> span').nth(i),
  );
  await expect(rolando).toBeEmpty();
  await expect(certo).toHaveText('2023');
  await expect(certo).toHaveCSS('opacity', '1');
});

test('o currículo do topo abre o PDF em outra aba, sem baixar', async ({ page }) => {
  await abrir(page);
  const link = page.locator('#topo').getByRole('link', { name: 'Currículo' });
  await expect(link).toBeInViewport();
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
  await expect(link).toHaveAttribute('href', /^https:.*\/pdf$/);
});

test('nenhuma largura cria rolagem lateral', async ({ page }) => {
  await abrir(page);
  for (const width of [320, 390, 641, 768, 961, 1181, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra, `${width}px`).toBe(0);
  }
});

test('endereço que não existe responde 404 com a nossa página', async ({ page, erros }) => {
  const resposta = await page.goto('/nivel/07');
  expect(resposta?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Essa página não existe.' })).toBeVisible();
  erros.length = 0;
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('todo o conteúdo continua legível', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    for (const texto of ['Nível 03, Interface: Evonline', 'A loja inteira', 'Node.js'])
      await expect(page.getByText(texto).first()).toBeVisible();
    // toBeVisible não vê opacidade
    await expect(page.locator('.projeto')).toHaveCSS('opacity', '1');
    for (const id of ['sicredi', 'printi', 'scaleops', 'dsaas', 'contabilizei'])
      await expect(page.locator(`#registros-${id}`)).toHaveCSS('opacity', '1');
    await expect(page.locator('#anexos').getByRole('tabpanel')).toHaveCount(3);
    for (const name of [/Softlan/, /Triquetra/, /Meu servidor/])
      await expect(page.getByRole('region', { name })).toBeVisible();
  });
});
