import { registros } from './en-registros';
import { pt } from './pt';
import type { Conteudo } from './tipos';

/*
 * O inglês é tradução do `pt.ts`, com os termos do currículo em inglês. O que não é texto
 * (níveis, âncoras, onde cada tecnologia foi usada) vem de lá ou é conferido pelos testes.
 * `\u00a0` num título segura palavras juntas, pra nenhuma sobrar sozinha na última linha.
 */

/** Só o que muda de nome. O resto (React, AWS…) é igual nos dois idiomas. */
const CAMADAS: Readonly<Record<string, string>> = {
  Prática: 'Practice',
  Interface: 'Interface',
  Sistema: 'System',
  Dados: 'Data',
  Serviço: 'Service',
  Nuvem: 'Cloud',
  Fundação: 'Foundation',
  IA: 'AI',
};
const TECNOLOGIAS: Readonly<Record<string, string>> = {
  'arquitetura de sistemas': 'systems architecture',
  'desenvolvimento de software': 'software development',
  'código com IA': 'AI-assisted coding',
  'APIs de LLM': 'LLM APIs',
  'revisão de PR com IA': 'AI PR reviews',
};

export const en: Conteudo = {
  idioma: 'en',
  caminho: '/en',
  outroIdioma: {
    idioma: 'pt-BR',
    caminho: '/',
    sigla: 'PT',
    rotulo: 'ler este site em português',
  },
  meta: {
    titulo: pt.meta.titulo,
    descricao:
      'Renon Reis, Senior Software Engineer and Tech Lead. I lead squads in React, Next.js and TypeScript, with projects for Sicredi, Printi and Contabilizei.',
  },
  cenas: ['Home', 'Career', 'Side projects', 'Logs', 'Stack', 'About', 'Contact'],

  niveis: [
    {
      n: '00',
      area: 'Leadership',
      nome: 'Raio',
      ano: 'Now',
      etiqueta: 'NOW',
      inicio: '08.2025',
      fim: 'present',
      titulo: 'Raio. *Squads for large\u00a0companies.*',
      texto:
        'I lead squads in React and TypeScript. I look after architecture, testing and CI/CD, with AI in PR reviews. The Sicredi project started at Meiuca, in February 2025, and moved to Raio in August.',
      projetosRotulo: 'Project at Raio',
      papel: 'Tech Lead',
      projetos: [
        {
          id: 'sicredi',
          nome: 'Sicredi',
          anos: '2025—26',
          resumo: 'history, all retail customers',
        },
      ],
    },
    {
      n: '01',
      area: 'Platform',
      nome: 'Meiuca',
      ano: '2023',
      etiqueta: '2023',
      inicio: '06.2023',
      fim: '07.2025',
      titulo: 'Meiuca. *From senior to tech\u00a0lead.*',
      texto:
        'I started on the in-house products, DSaaS and ScaleOps, and became Tech Lead in November 2024, midway through Printi. In February 2025 I started on Sicredi, which carried on at Raio.',
      projetosRotulo: 'Projects at Meiuca',
      papel: 'Senior → Tech Lead',
      projetos: [
        {
          id: 'printi',
          nome: 'Printi',
          anos: '2024—25',
          resumo: 'store rebuilt in Next.js',
        },
        {
          id: 'scaleops',
          nome: 'ScaleOps',
          anos: '2024',
          resumo: 'AI platform',
        },
        {
          id: 'dsaas',
          nome: 'DSaaS',
          anos: '2023',
          resumo: 'portal, AWS and npm',
        },
      ],
    },
    {
      n: '02',
      area: 'Site & blog',
      nome: 'Contabilizei',
      ano: '2021',
      etiqueta: '2021',
      inicio: '01.2021',
      fim: '06.2023',
      titulo: 'Contabilizei. *Site and blog.*',
      texto:
        'I built the blog theme from scratch, with over 2 million pageviews a month, and componentized the official website in Nuxt. The company serves more than 60,000 entrepreneurs.',
      metricas: [
        ['2M+', 'PAGEVIEWS A MONTH'],
        ['WordPress', 'BLOG'],
        ['Nuxt', 'OFFICIAL WEBSITE'],
      ],
      destino: { projeto: 'contabilizei', porta: 'Site & blog' },
    },
    {
      n: '03',
      area: 'Interface',
      nome: 'Evonline',
      ano: '2016',
      etiqueta: '2016',
      inicio: '08.2016',
      fim: '01.2021',
      titulo: 'Evonline. *Where it all started.*',
      texto:
        'I helped deliver more than 100 websites, blogs and stores, with custom PHP themes and plugins. I created a technical feasibility step between design and code. I joined as an intern and was a front-end developer two months later.',
      metricas: [
        ['100+', 'SITES AND STORES'],
        ['WordPress', 'WOOCOMMERCE · PHP'],
        ['4.5 years', 'ON THE TEAM'],
      ],
      destino: { bordo: '2016.08' },
    },
  ],

  registros,

  anexos: [
    {
      id: 'site',
      n: 'A1',
      nome: 'This site',
      etiqueta: 'THIS SITE',
      meta: 'With agents · 2026',
      texto:
        'One of my first projects built with agents. They design and code; the idea and the final word are mine.',
      tecnologias: ['Next.js', 'Canvas 2D', 'Playwright', 'Docker'],
      entrar: 'see how it was made',
    },
    {
      id: 'softlan',
      n: 'A2',
      nome: 'Softlan',
      etiqueta: 'SOFTLAN',
      meta: 'Freelance · 2025',
      texto: 'Dashboard that watched notary servers, backups and firewalls.',
      tecnologias: ['Next.js', 'Appwrite', 'Zabbix', 'Cloud Run'],
      entrar: 'enter Softlan',
    },
    {
      id: 'triquetra',
      n: 'A3',
      nome: 'Triquetra',
      etiqueta: 'TRIQUETRA',
      meta: 'Open source · 2026',
      texto: 'Design system with accessible React components and tokens.',
      tecnologias: ['Ark UI', 'Tailwind v4', 'visual regression'],
      url: 'https://triquetra.renon.dev',
      entrar: 'enter Triquetra',
    },
    {
      id: 'servidor',
      n: 'A4',
      nome: 'My server',
      etiqueta: 'SERVER',
      meta: 'VPS · 2026',
      texto:
        'It runs this site, my CV and an AI assistant on WhatsApp, which is a learning project of mine.',
      tecnologias: ['Linux', 'Docker', 'Traefik', 'Forgejo', 'Uptime Kuma'],
      entrar: 'enter the server',
    },
  ],
  site: {
    quem: { eu: 'Me', agentes: 'Agents', ci: 'CI' },
    passos: [
      { quem: 'eu', nome: 'Request', nota: 'change the tab icon' },
      { quem: 'agentes', nome: 'Proposals', nota: '27 drafts, 4 kept', rascunhos: true },
      { quem: 'eu', nome: 'Choice', nota: 'one stays, three go' },
      { quem: 'agentes', nome: 'Code', nota: 'in a PR, for my review' },
      { quem: 'ci', nome: 'Tests', nota: '3 devices and the weight' },
      { quem: 'eu', nome: 'Ship it', nota: 'not without my ok' },
      { quem: 'ci', nome: 'Live', nota: 'in minutes, on its own' },
    ],
    nota: 'A real request: the icon on your browser tab right now.',
    links: [
      {
        texto: 'see the decisions',
        url: 'https://github.com/renonreis/renon-archive/blob/main/docs/decisoes.md',
      },
    ],
    rascunhos: {
      abrir: 'see the drafts',
      voltar: 'back to the path',
      titulo: '27 drafts of this site’s icon',
      descricao: 'Twenty-seven icon drafts, in gray. The four that became proposals are in color.',
      propostas: '4 proposals',
      propostasNota: 'side by side, for me to pick',
      nomes: ['the staircase from above', 'the step', 'the initial', 'the door'],
      escolha: 'One stays.',
      escolhaNota: 'the staircase, from above',
      testes: 'the site, tested again',
      noAr: 'live, on its own',
    },
  },
  softlan: {
    origens: [
      { rotulo: 'Notary office', nome: 'Backup', nota: 'a Softlan script sends the result' },
      { rotulo: 'Notary office', nome: 'Firewall', nota: 'CPU, memory and disk usage' },
    ],
    coletor: {
      rotulo: 'Already there',
      nome: 'Zabbix',
      nota: 'keeps every status and the history',
    },
    consulta: 'the server does the asking, never the browser',
    painel: {
      rotulo: 'What I built',
      nome: 'Softmonitora',
      nota: 'dashboard with role-based permissions',
      base: 'Next.js',
    },
    contas: { rotulo: 'Accounts', nome: 'Appwrite', nota: 'clients and users' },
    saidas: [
      { rotulo: 'On screen', nome: 'Dashboard', nota: 'backups and firewall, per client' },
      { rotulo: 'As a PDF', nome: 'Monthly report', nota: 'put together in the browser itself' },
    ],
    deploy: {
      rotulo: 'Deploy',
      passos: ['push to main', 'GitHub Actions', 'Docker', 'Cloud Run'],
    },
  },
  triquetra: {
    design: {
      nome: 'Design',
      nota: 'the path of a token',
      texto:
        'The button never knows it is in dark mode. The token is what changes, and the repository is in charge: Paper gets a copy.',
      modos: [
        { nome: 'Light', token: 'primary.900' },
        { nome: 'Dark', token: 'primary.0' },
      ],
      rotulo: 'A single name',
      token: ['action.', 'primary.bg'],
      exemplo: 'Save',
    },
    tecnologia: {
      nome: 'Technology',
      nota: 'inside a component',
      texto: 'Tested in light and dark: behavior, accessibility, AA contrast and image comparison.',
      exemplo: 'Alerts',
      camadas: [
        { rotulo: 'Style and parts', nome: 'Triquetra' },
        { rotulo: 'Focus, keyboard and ARIA', nome: 'Ark UI' },
      ],
    },
    produto: {
      nome: 'Product',
      nota: 'from the repository to another project',
      texto:
        'I wanted a design system to call my own, one that would speed up my personal projects.',
      passos: [
        { rotulo: 'every change is tested', nome: 'GitHub' },
        { rotulo: 'and gets a preview', nome: 'Storybook' },
        { rotulo: 'approved, it’s a package', nome: 'Packages' },
        { rotulo: 'project in progress', nome: 'Gaia' },
      ],
      links: [
        { texto: 'open Storybook', url: 'https://triquetra.renon.dev' },
        { texto: 'see the code', url: 'https://github.com/renonreis/triquetra-design-system' },
      ],
    },
  },
  servidor: {
    porta: { nome: 'Traefik', nota: 'routes every address, over HTTPS' },
    maquinas: [
      { rotulo: 'This site', nome: 'renon.dev', estilo: 'aqui' },
      { rotulo: 'CV', nome: 'cv.renon.dev', url: 'https://cv.renon.dev/renonreis/en' },
      {
        rotulo: 'Learning project',
        nome: 'Assistant',
        nota: 'AI, on WhatsApp',
        estilo: 'estudo',
      },
      { rotulo: 'Git and CI/CD', nome: 'Forgejo' },
      { rotulo: 'Monitoring', nome: 'Uptime Kuma' },
    ],
  },

  bordo: [
    {
      data: '2026.10',
      texto: 'Sicredi’s transaction history goes live for every retail customer.',
      nivel: 0,
    },
    {
      data: '2025.08',
      texto: 'Raio. Sicredi comes along, and AI becomes part of the team’s routine.',
      nivel: 0,
    },
    {
      data: '2025.02',
      texto: 'Sicredi, still at Meiuca. Me and 5 other front-end devs.',
      nivel: 1,
    },
    {
      data: '2024.11',
      texto: 'Tech Lead. I set the architecture, monorepo and tests for the squads.',
      nivel: 1,
    },
    {
      data: '2024.06',
      texto: 'Printi. The whole store rebuilt in Next.js, with the core team.',
      nivel: 1,
    },
    {
      data: '2023.06',
      texto: 'Meiuca. Design system as a service; back end and AWS come in.',
      nivel: 1,
    },
    {
      data: '2021.01',
      texto: 'Contabilizei. A blog with 2 million pageviews a month.',
      nivel: 2,
    },
    {
      data: '2017',
      texto:
        'Freelancing on the side, until 2023. I build most of the front end of a school management system.',
      nivel: 3,
    },
    {
      data: '2016.08',
      texto: 'Internship at Evonline. First deploy, first WordPress theme.',
      nivel: 3,
    },
  ],

  locais: pt.locais.map((local, i) => (i ? local : { ...local, etiqueta: 'NOW' })),
  inventario: pt.inventario.map(({ nome, tecnologias }) => ({
    nome: CAMADAS[nome],
    tecnologias: tecnologias.map((tec) => ({ ...tec, nome: TECNOLOGIAS[tec.nome] ?? tec.nome })),
  })),

  contato: { ...pt.contato, cv: pt.contato.cv.toReversed() },

  jogando: pt.jogando,

  comandos: {
    ajuda: { nome: 'help', descricao: 'lists the commands' },
    topo: { nome: 'top', descricao: 'back to the start' },
    reboot: { nome: 'reboot', descricao: 'restarts everything, opening included' },
    descer: { nome: 'career', descricao: 'goes down the career staircase' },
    projetos: { nome: 'projects', descricao: 'opens a project · /projects printi' },
    anexos: { nome: 'side', descricao: 'what I do on my own' },
    diario: { nome: 'logs', descricao: 'ten years, from today back to the internship' },
    stack: { nome: 'stack', descricao: 'lights up a technology · /stack node' },
    sobre: { nome: 'about', descricao: 'who I am' },
    contato: { nome: 'contact', descricao: 'email, LinkedIn and GitHub' },
    cv: { nome: 'cv', descricao: 'my CV, as a PDF' },
    jogando: { nome: 'playing', descricao: 'what I’ve been playing' },
    dev: { nome: 'dev', descricao: 'turns dev mode on and off' },
    idioma: { nome: 'pt', descricao: 'este site em português' },
  },

  textos: {
    prompt: 'renon@archive:~$',
    siglaDoNivel: 'L',
    specs: { titulo: 'broadcast', retrato: '4 shades' },
    pular: 'Skip to projects',
    marca: 'Personal archive',
    curriculo: 'CV',
    navegacao: 'Scenes',
    teclas: {
      dev: 'Dev mode',
      sairDev: 'Exit dev',
      comandos: 'Commands',
      navegar: 'Navigate',
      trocar: 'Switch',
      fechar: 'Close',
      descer: 'Down',
      topo: 'Top',
    },
    hud: {
      local: 'Curitiba, BR 25°25′S 49°16′W',
      elevacao: 'Elev.',
      nivel: 'Level',
      profundidade: 'Depth',
      folha: 'Sheet',
      anexos: 'off the staircase',
      entradas: 'entries · 2026 → 2016',
      camadas: 'layers',
      aberto: 'open',
      arquivo: 'File',
    },
    boot: {
      regiao: 'Home',
      log: [
        { texto: 'renon@archive:~$ boot' },
        { status: 'ok', texto: 'staircase mounted · 4 levels', fundo: true },
        { status: 'ok', texto: 'channel open · curitiba · 25°25′S 49°16′W' },
      ],
      partida: {
        sistema: 'ARCHIVE/OS 10.0 · renon.dev',
        local: 'curitiba, br · 25°25′S 49°16′W · 934 m',
        video: 'video',
        memoria: 'memory',
        nivel: '/level-',
        profundidade: 'depth',
        canal: 'channel · curitiba',
        pularTecla: 'any key skips',
        pularToque: 'tap to skip',
      },
      cascata: {
        regiao: 'Timing of the lights on the staircase',
        aceso: 'all lit in',
        acender: 'light up',
        padrao: 'default',
        primeiro: '1st level',
        cadencia: 'cadence',
        acende: 'warm up',
        esfria: 'cool down',
      },
      completo: 'system ready',
      rotulo: 'RENON REIS',
      titulo: 'Interfaces, and all that *holds them\u00a0up.*',
      texto:
        'Senior Software Engineer & Tech Lead. I lead squads in React and TypeScript. Latest projects: the transaction history at Sicredi, and Printi’s store, rebuilt in Next.js.',
      acao: 'go down',
    },
    descida: {
      regiao: 'Career in four levels',
      rotulo: 'FILE 01 · CAREER',
      titulo: 'From today to 2016, *step by step.*',
      texto:
        'The top landing is the work I do today. Each turn down is an older company, and each door is a project.',
      fimTitulo: 'Four companies, *ten years.*',
      fimRotulo: 'Companies and projects',
      fimOrdem: 'Most recent first',
      fimAcao: 'see side projects',
      nivel: 'Level',
      profundidade: 'DEPTH',
      abrirRegistro: 'open projects/',
      lerBordo: 'read logs/',
      aqui: 'you are here',
      degraus: 'steps',
    },
    registros: {
      abrir: 'open projects/',
      fechar: 'Close',
      voltar: 'Back to',
      entrar: 'Open',
      problema: 'PROBLEM',
      acao: 'ACTION',
      resultado: 'RESULT',
      prancha: 'Technical drawing',
      escala: 'SCALE —',
      folha: 'SHEET',
      revisao: 'REV. 2026.10',
      fecharTeclado: 'ESC TO CLOSE',
      fecharToque: 'TAP OUTSIDE TO CLOSE',
    },
    anexos: {
      rotulo: 'FILE 02 · SIDE PROJECTS',
      titulo: 'Off the staircase, *on\u00a0my\u00a0own.*',
      torre: 'STAIRCASE · 4 COMPANIES',
      aqui: 'you are here',
      sair: 'back to the plan',
      arcos: 'The three arcs of Triquetra',
      voce: 'You',
      dns: 'Cloudflare · DNS',
    },
    bordo: {
      rotulo: 'FILE 03 · LOGS',
      titulo: 'From intern to *Tech Lead.*',
      texto: 'Ten years in Curitiba, Brazil, most recent first.',
      irParaNivel: 'Go to level',
    },
    inventario: {
      rotulo: 'FILE 04 · STACK',
      titulo: 'Each technology, *and where\u00a0I\u00a0used\u00a0it.*',
      dica: 'pick a technology, or type',
      exemplo: '/stack node',
      lugar: 'COMPANY',
      lugares: 'COMPANIES',
      fixado: 'pinned, esc releases',
      tecnologias: 'technologies',
    },
    operador: {
      rotulo: 'FILE 05 · ABOUT',
      citacao:
        '“I started coding back when all of this was still a *table,* from the PHP underworld to *why is there JavaScript in the CSS?*”',
      linhas: [
        {
          rotulo: 'WHO',
          texto:
            'Renon Reis is a Senior Software Engineer and Tech Lead in Curitiba, Brazil. Ten years into building interfaces, now leading squads in React and TypeScript at Raio, on projects such as Sicredi’s transaction history.',
        },
        {
          rotulo: 'SPARE TIME',
          texto:
            'Games, shows and movies. Sometimes I go on an adventure, like walking out to buy bread.',
        },
        {
          // a do curitibano só funciona em português
          rotulo: 'WHAT IS IT?',
          texto: 'It took longer to come out than my whole career so far.',
          resposta: 'GTA 6.',
        },
        { rotulo: 'RARE TALENT', texto: 'Finding a parking spot.' },
        {
          rotulo: 'EDUCATION',
          texto:
            'Systems Analysis and Development at Uninter.\nTechnical degree in Internet Computing at Senac.',
        },
      ],
      revelar: 'Reveal the answer',
      esconder: 'Hide the answer',
      retrato:
        'Renon Reis in sunglasses and a T-shirt, arms crossed on a café table, looking to the side',
      agora: 'Curitiba now',
      umidade: 'Humidity',
      lido: 'Read at',
      jogandoAgora: 'now playing:',
    },
    canal: {
      rotulo: 'FILE 06 · CONTACT',
      titulo: 'Write to me.',
      convite: 'A project, an idea or a show to watch.',
      disponivel: 'Available for work:',
      abrir: 'open channel --to you',
      escolha: 'choose 1–4',
      opcoes: [
        { nome: 'email', detalhe: 'copy', comando: 'copy email' },
        { nome: 'LinkedIn', detalhe: '↗', comando: 'open linkedin' },
        { nome: 'GitHub', detalhe: '↗', comando: 'open github' },
        { nome: 'CV as a PDF', detalhe: 'EN · PT', comando: 'open cv' },
      ],
      copiado: 'copied',
      falhaCopia: 'copy it from here:',
      abrindo: 'opening',
    },
    comandos: {
      regiao: 'Commands',
      campo: 'Command',
      sugestoes: 'Suggestions',
      teclas: 'keys: **D** dev mode · **J/K** or **↑↓** navigate · **1–4** in contact',
      semRegistro: 'no project with that name. there are:',
      semTecnologia: 'no technology matching',
      desconhecido: 'command not found:',
      devLigado: 'dev mode on · esc exits',
      devDesligado: 'dev mode off',
      wasted: 'Wasted. The site will restart.',
    },
    clima: {
      sintonizando: 'tuning in',
      semSinal: 'no signal',
      codigos: {
        0: 'clear sky',
        1: 'mostly clear',
        2: 'partly cloudy',
        3: 'overcast',
        45: 'fog',
        48: 'freezing fog',
        51: 'light drizzle',
        53: 'drizzle',
        55: 'heavy drizzle',
        56: 'freezing drizzle',
        57: 'freezing drizzle',
        61: 'light rain',
        63: 'rain',
        65: 'heavy rain',
        66: 'freezing rain',
        67: 'freezing rain',
        71: 'light snow',
        73: 'snow',
        75: 'heavy snow',
        77: 'snow grains',
        80: 'light showers',
        81: 'showers',
        82: 'heavy showers',
        85: 'snow',
        86: 'snow',
        95: 'thunderstorm',
        96: 'thunderstorm with hail',
        99: 'thunderstorm with hail',
      },
    },
    naoEncontrada: {
      rotulo: 'ERROR 404',
      titulo: 'This page *does not exist.*',
      voltar: 'back to the start',
    },
  },
};
