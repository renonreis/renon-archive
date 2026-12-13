import type { Registro } from './tipos';

export const registros: readonly Registro[] = [
  {
    id: 'sicredi',
    n: '05',
    nome: 'Sicredi',
    anos: '2025—26',
    resumo: 'Raio · histórico',
    nivel: 0,
    folha: '05/05',
    meta: 'TECH LEAD · MEIUCA → RAIO · 2025—26',
    titulo: 'Histórico e comprovantes, *num lugar só.*',
    problema:
      'Ver uma transação, baixar o comprovante e cuidar de um agendamento ficavam em menus separados.',
    acao: 'Liderei **5 devs** de front e, com **dados simulados**, as telas não esperaram o back-end. Liderei e fiz com o time os **72 componentes** do Design System.',
    resultado:
      'No ar pra **100% da base pessoa física** em out/2026. Componentes auditados: todos em **WCAG AA**, a maioria em AAA.',
    metricas: [
      ['100%', 'DA BASE PF'],
      ['72', 'COMPONENTES'],
      ['AA', 'EM TODOS ELES'],
    ],
    // Só o que pode ser público: sem nome de serviço interno, endereço, fila ou regra de segurança.
    prancha: {
      usuario: { rotulo: 'CLIENTE', sub: 'WEB' },
      encaixe: 'slot · histórico',
      nos: [
        {
          id: 'shell',
          titulo: 'INTERNET BANKING',
          linhas: [{ texto: 'shell · host' }],
          nota: 'O app do banco carrega o histórico em tempo de execução, com Module Federation, e cuida das rotas e do monitoramento.',
        },
        {
          id: 'mfe',
          titulo: 'MFE · HISTÓRICO',
          linhas: [
            { texto: 'React 19', forte: true },
            { texto: 'Zustand', forte: true },
            { texto: 'Tailwind', forte: true },
            { texto: '' },
            { texto: '5 devs de front' },
          ],
          estilo: 'ambar',
          nota: 'Lista, filtros, detalhe e comprovante em PDF. Lista e detalhe ficaram prontos com dados simulados, antes da integração com o BFF.',
        },
        {
          id: 'ds',
          titulo: 'CORE WEB DS',
          linhas: [{ texto: '72 componentes', forte: true }, { texto: '100% em WCAG AA' }],
          estilo: 'tracejado',
          nota: 'O histórico foi a primeira jornada em produção com este Design System, em React, TypeScript e Storybook. Todos os componentes passaram por auditoria: 100% em WCAG AA e a maioria em AAA.',
        },
        { id: 'gateway', titulo: 'API GATEWAY', linhas: [] },
        {
          id: 'bff',
          titulo: 'BFF · JAVA',
          linhas: [{ texto: 'agrega · pagina' }, { texto: 'define as ações' }],
          estilo: 'duplo',
          nota: 'Feito em Spring Boot. Junta os serviços do banco numa resposta pronta pra tela e já diz o que dá pra fazer com cada transação. Frente liderada pelo back-end do squad.',
        },
        {
          id: 'api',
          titulo: 'SERVIÇOS DO BANCO',
          tituloCurto: 'SERVIÇOS',
          linhas: [{ texto: 'transações' }, { texto: 'comprovantes' }],
        },
      ],
      deitada: {
        largura: 600,
        altura: 430,
        usuario: [70, 82],
        nos: {
          shell: [130, 42, 150, 90],
          mfe: [330, 28, 176, 118],
          ds: [330, 186, 176, 70],
          gateway: [130, 162, 150, 36],
          bff: [130, 222, 150, 70],
          api: [130, 316, 150, 66],
        },
        encaixe: [142, 92, 126, 28],
        arestas: [
          {
            caminho: [
              [96, 92],
              [128, 92],
            ],
          },
          {
            caminho: [
              [268, 106],
              [328, 106],
            ],
            ambar: true,
          },
          {
            caminho: [
              [418, 184],
              [418, 148],
            ],
          },
          { caminho: 'M352 148C352 172 310 180 284 180' },
          {
            caminho: [
              [205, 200],
              [205, 220],
            ],
          },
          {
            caminho: [
              [205, 294],
              [205, 314],
            ],
          },
        ],
        cotas: [{ eixo: 'v', em: [540, 28, 146], texto: '100%', sub: 'BASE PF' }],
      },
      emPe: {
        largura: 340,
        altura: 600,
        usuario: [44, 50],
        nos: {
          shell: [110, 24, 206, 90],
          mfe: [12, 160, 280, 118],
          gateway: [12, 330, 150, 36],
          ds: [178, 330, 150, 70],
          bff: [12, 392, 150, 70],
          api: [12, 488, 150, 66],
        },
        encaixe: [122, 74, 182, 28],
        arestas: [
          {
            caminho: [
              [68, 60],
              [108, 60],
            ],
          },
          {
            caminho: [
              [213, 104],
              [213, 158],
            ],
            ambar: true,
          },
          {
            caminho: [
              [253, 328],
              [253, 280],
            ],
          },
          {
            caminho: [
              [87, 280],
              [87, 328],
            ],
          },
          {
            caminho: [
              [87, 368],
              [87, 390],
            ],
          },
          {
            caminho: [
              [87, 464],
              [87, 486],
            ],
          },
        ],
        cotas: [{ eixo: 'h', em: [12, 292, 304], texto: '100% da base PF' }],
      },
    },
  },
  {
    id: 'printi',
    n: '04',
    nome: 'Printi',
    anos: '2024—25',
    resumo: 'Meiuca · loja em Next.js',
    nivel: 1,
    folha: '04/05',
    meta: 'SENIOR → TECH LEAD · MEIUCA · 2024—25',
    titulo: 'A loja inteira, *refeita em Next.js.*',
    problema:
      'A loja dependia de serviços legados em PHP, e o catálogo precisava crescer de **380 pra mais de 500** produtos personalizáveis.',
    acao: 'Com o time core de e-commerce, refiz **todo o front-end em Next.js**, ligado a um **BFF em Node.js** na frente dos serviços antigos.',
    resultado:
      'A migração trouxe **+40%** de usuários ativos, **+50%** de sessões e **~20%** de ticket médio, segundo resultados divulgados pela empresa.',
    metricas: [
      ['+40%', 'USUÁRIOS ATIVOS'],
      ['+50%', 'SESSÕES'],
      ['~20%', 'TICKET MÉDIO'],
    ],
    prancha: {
      usuario: { rotulo: 'CLIENTE', sub: 'WEB' },
      nos: [
        {
          id: 'loja',
          titulo: 'LOJA · NEXT.JS',
          linhas: [
            { texto: 'todo o front-end', forte: true },
            { texto: 'time core', forte: true },
          ],
          estilo: 'duplo',
          nota: 'O front-end inteiro da loja foi reconstruído em Next.js, com o time core de e-commerce.',
        },
        {
          id: 'bff',
          titulo: 'BFF · NODE.JS',
          linhas: [{ texto: 'intermedia' }, { texto: 'os serviços' }],
          estilo: 'ambar',
          nota: 'A loja nova conversa só com ele, e ele intermedia os serviços antigos em PHP.',
        },
        { id: 'legado', titulo: 'SERVIÇOS LEGADOS', linhas: [{ texto: 'PHP' }] },
        {
          id: 'catalogo',
          titulo: 'CATÁLOGO',
          linhas: [{ texto: '380 → 500+ produtos', forte: true }, { texto: 'personalizáveis' }],
          estilo: 'tracejado',
        },
      ],
      deitada: {
        largura: 600,
        altura: 430,
        usuario: [60, 100],
        nos: {
          loja: [120, 60, 190, 84],
          bff: [370, 60, 160, 84],
          legado: [370, 234, 160, 60],
          catalogo: [120, 234, 190, 76],
        },
        arestas: [
          {
            caminho: [
              [86, 100],
              [118, 100],
            ],
          },
          {
            caminho: [
              [310, 100],
              [368, 100],
            ],
            ambar: true,
          },
          {
            caminho: [
              [450, 146],
              [450, 232],
            ],
          },
          {
            caminho: [
              [215, 232],
              [215, 146],
            ],
          },
        ],
        cotas: [
          { eixo: 'v', em: [562, 60, 144], texto: '~20%', sub: 'TICKET' },
          { eixo: 'h', em: [120, 310, 36], texto: '+40% usuários ativos' },
        ],
      },
      emPe: {
        largura: 340,
        altura: 540,
        usuario: [44, 50],
        nos: {
          loja: [110, 24, 182, 84],
          bff: [110, 160, 182, 84],
          legado: [110, 296, 182, 60],
          catalogo: [12, 406, 280, 76],
        },
        arestas: [
          {
            caminho: [
              [68, 60],
              [108, 60],
            ],
          },
          {
            caminho: [
              [201, 110],
              [201, 158],
            ],
            ambar: true,
          },
          {
            caminho: [
              [201, 246],
              [201, 294],
            ],
          },
          { caminho: 'M60 404V124C60 106 84 102 107 102' },
        ],
        cotas: [
          { eixo: 'v', em: [316, 24, 108], texto: '~20%', sub: 'TICKET' },
          { eixo: 'h', em: [110, 292, 384], texto: '+40% usuários ativos' },
        ],
      },
    },
  },
  {
    id: 'scaleops',
    n: '03',
    nome: 'ScaleOps',
    anos: '2024',
    resumo: 'Meiuca · plataforma de IA',
    nivel: 1,
    folha: '03/05',
    meta: 'FULLSTACK · MEIUCA · 2024',
    titulo: 'Plataforma de IA, *do login ao upload.*',
    problema:
      'Uma plataforma que recebe documentos precisa controlar quem entra, quem vê o quê e por onde o arquivo passa.',
    acao: 'Implementei **autenticação**, **permissões por perfil**, upload pro **Amazon S3** e um proxy em **AWS Lambda** na frente da documentação.',
    resultado:
      'O arquivo vai direto pro S3, com **URL pré-assinada**. A documentação abre por link criptografado, válido por **24 horas**.',
    metricas: [
      ['Perfis', 'PERMISSÕES'],
      ['S3', 'UPLOAD DIRETO'],
      ['24 h', 'LINK VÁLIDO'],
    ],
    prancha: {
      usuario: { rotulo: 'USUÁRIO', sub: 'WEB' },
      nos: [
        { id: 'portal', titulo: 'PORTAL', linhas: [{ texto: 'login' }, { texto: 'documentos' }] },
        {
          id: 'acesso',
          titulo: 'APPWRITE',
          linhas: [
            { texto: 'autenticação', forte: true },
            { texto: 'perfis', forte: true },
          ],
          estilo: 'ambar',
          nota: 'Cuida de quem entra e do que cada perfil pode fazer. Roda numa instância Amazon EC2, que eu mantinha.',
        },
        {
          id: 'url',
          titulo: 'URL PRÉ-ASSINADA',
          linhas: [{ texto: 'autoriza o envio' }],
          estilo: 'tracejado',
          nota: 'Um endereço temporário que autoriza o envio do arquivo. O navegador nunca vê a credencial da AWS.',
        },
        {
          id: 's3',
          titulo: 'AMAZON S3',
          linhas: [{ texto: 'documentos', forte: true }],
          estilo: 'duplo',
        },
        {
          id: 'proxy',
          titulo: 'PROXY · LAMBDA',
          linhas: [{ texto: 'link de 24 h', forte: true }],
          estilo: 'ambar',
          nota: 'Confere o link criptografado antes de mostrar a documentação. Passadas 24 horas, o link deixa de valer.',
        },
        { id: 'docs', titulo: 'DOCUMENTAÇÃO', linhas: [{ texto: 'dos clientes' }] },
      ],
      deitada: {
        largura: 600,
        altura: 430,
        usuario: [60, 78],
        nos: {
          portal: [120, 40, 170, 76],
          acesso: [370, 40, 170, 76],
          url: [370, 172, 170, 60],
          s3: [120, 172, 170, 60],
          proxy: [120, 310, 170, 60],
          docs: [370, 310, 170, 60],
        },
        arestas: [
          {
            caminho: [
              [86, 78],
              [118, 78],
            ],
          },
          {
            caminho: [
              [290, 78],
              [368, 78],
            ],
          },
          {
            caminho: [
              [455, 118],
              [455, 170],
            ],
          },
          {
            caminho: [
              [368, 202],
              [292, 202],
            ],
          },
          {
            caminho: [
              [205, 118],
              [205, 170],
            ],
            ambar: true,
          },
          { caminho: 'M60 134V316C60 334 74 340 117 340' },
          {
            caminho: [
              [290, 340],
              [368, 340],
            ],
            ambar: true,
          },
        ],
        cotas: [{ eixo: 'h', em: [120, 290, 262], texto: 'envio direto' }],
      },
      emPe: {
        largura: 340,
        altura: 620,
        usuario: [44, 50],
        nos: {
          portal: [110, 24, 182, 80],
          acesso: [110, 146, 182, 80],
          url: [110, 268, 182, 60],
          s3: [110, 370, 182, 60],
          proxy: [12, 494, 144, 60],
          docs: [190, 494, 138, 60],
        },
        arestas: [
          {
            caminho: [
              [68, 60],
              [108, 60],
            ],
          },
          {
            caminho: [
              [201, 106],
              [201, 144],
            ],
          },
          {
            caminho: [
              [201, 228],
              [201, 266],
            ],
          },
          {
            caminho: [
              [201, 330],
              [201, 368],
            ],
          },
          { caminho: 'M110 98C80 98 68 108 68 130V378C68 394 82 400 107 400', ambar: true },
          {
            caminho: [
              [36, 102],
              [36, 492],
            ],
          },
          {
            caminho: [
              [156, 524],
              [188, 524],
            ],
            ambar: true,
          },
        ],
        cotas: [{ eixo: 'h', em: [110, 292, 456], texto: 'envio direto' }],
      },
    },
  },
  {
    id: 'dsaas',
    n: '02',
    nome: 'DSaaS',
    anos: '2023',
    resumo: 'Meiuca · portal, AWS e npm',
    nivel: 1,
    folha: '02/05',
    meta: 'FULLSTACK · MEIUCA · 2023',
    titulo: 'Design system como serviço, *do portal ao pacote.*',
    problema:
      'Entregar um design system pra cada cliente pede chave SSH, repositório, Storybook e componentes publicados.',
    acao: 'Desenvolvi o portal em **Next.js**, com rotas BFF e funções em **AWS Lambda** que automatizam chaves e repositórios. Componentes em React e Web Components.',
    resultado:
      'Aplicações e Storybooks no ar pelo **AWS Amplify**, e componentes publicados como **pacotes npm** via GitHub Actions.',
    metricas: [
      ['Next.js', 'PORTAL E BFF'],
      ['Lambda', 'NODE E PYTHON'],
      ['npm', 'REACT E LIT'],
    ],
    prancha: {
      nos: [
        {
          id: 'portal',
          titulo: 'PORTAL · NEXT.JS',
          linhas: [{ texto: 'rotas BFF', forte: true }],
          estilo: 'duplo',
        },
        { id: 'gateway', titulo: 'API GATEWAY', linhas: [] },
        {
          id: 'lambda',
          titulo: 'AWS LAMBDA',
          linhas: [
            { texto: 'Node.js', forte: true },
            { texto: 'Python', forte: true },
          ],
          estilo: 'ambar',
          nota: 'Funções serverless que automatizam as chaves SSH e os repositórios dos clientes.',
        },
        {
          id: 'repos',
          titulo: 'REPOSITÓRIOS',
          linhas: [{ texto: 'chaves SSH' }, { texto: 'por cliente' }],
        },
        { id: 'amplify', titulo: 'AWS AMPLIFY', linhas: [{ texto: 'apps · Storybooks' }] },
        {
          id: 'lib',
          titulo: 'COMPONENTES',
          linhas: [{ texto: 'React' }, { texto: 'Web Components' }],
          estilo: 'tracejado',
          nota: 'Escritos em React e em Web Components, com Lit. Um vira pacote pra quem usa React, o outro serve em qualquer lugar.',
        },
        { id: 'npm', titulo: 'PACOTES NPM', linhas: [{ texto: 'GitHub Actions' }] },
      ],
      deitada: {
        largura: 600,
        altura: 430,
        nos: {
          portal: [40, 50, 160, 66],
          gateway: [250, 65, 120, 36],
          lambda: [420, 42, 140, 82],
          repos: [420, 184, 140, 76],
          amplify: [40, 176, 160, 58],
          lib: [40, 294, 160, 76],
          npm: [250, 303, 140, 58],
        },
        arestas: [
          {
            caminho: [
              [200, 83],
              [248, 83],
            ],
          },
          {
            caminho: [
              [370, 83],
              [418, 83],
            ],
            ambar: true,
          },
          {
            caminho: [
              [490, 126],
              [490, 182],
            ],
            ambar: true,
          },
          {
            caminho: [
              [120, 118],
              [120, 174],
            ],
          },
          {
            caminho: [
              [120, 292],
              [120, 236],
            ],
          },
          {
            caminho: [
              [200, 332],
              [248, 332],
            ],
          },
        ],
        cotas: [{ eixo: 'h', em: [420, 560, 292], texto: 'automatizado' }],
      },
      emPe: {
        largura: 340,
        altura: 480,
        nos: {
          portal: [12, 24, 146, 66],
          gateway: [194, 39, 134, 36],
          lambda: [194, 122, 134, 82],
          repos: [194, 252, 134, 76],
          amplify: [12, 136, 146, 58],
          lib: [12, 240, 146, 76],
          npm: [12, 362, 146, 58],
        },
        arestas: [
          {
            caminho: [
              [158, 57],
              [192, 57],
            ],
          },
          {
            caminho: [
              [261, 77],
              [261, 120],
            ],
            ambar: true,
          },
          {
            caminho: [
              [261, 206],
              [261, 250],
            ],
            ambar: true,
          },
          {
            caminho: [
              [85, 92],
              [85, 134],
            ],
          },
          {
            caminho: [
              [85, 238],
              [85, 196],
            ],
          },
          {
            caminho: [
              [85, 318],
              [85, 360],
            ],
          },
        ],
        cotas: [{ eixo: 'h', em: [194, 328, 358], texto: 'automatizado' }],
      },
    },
  },
  {
    id: 'contabilizei',
    n: '01',
    nome: 'Contabilizei',
    anos: '2021—23',
    resumo: 'site e blog',
    nivel: 2,
    folha: '01/05',
    meta: 'FRONT → SENIOR · 2021—23',
    titulo: 'Um blog com *2 milhões de pageviews por mês.*',
    problema:
      'O blog e o site oficial precisavam abrir rápido no celular, aparecer na busca e ser fáceis de publicar.',
    acao: 'Criei do zero o **tema WordPress** do blog. O site eu componentizei em **Nuxt**, com Atomic Design e todo o conteúdo em Markdown.',
    resultado:
      '**2 milhões+** de pageviews por mês no blog. Core Web Vitals, acessibilidade e celular otimizados, com testes unitários em Jest.',
    metricas: [
      ['2 mi+', 'PAGEVIEWS/MÊS'],
      ['Nuxt', 'SITE OFICIAL'],
      ['Jest', 'TESTES'],
    ],
    prancha: {
      usuario: { rotulo: 'LEITOR', sub: 'WEB' },
      nos: [
        {
          id: 'blog',
          titulo: 'BLOG · WORDPRESS',
          linhas: [
            { texto: 'tema do zero', forte: true },
            { texto: 'performance · SEO', forte: true },
          ],
          estilo: 'duplo',
          nota: 'Tema próprio, criado do zero com foco em performance e SEO. O blog passa de 2 milhões de pageviews por mês.',
        },
        {
          id: 'site',
          titulo: 'SITE OFICIAL · NUXT',
          linhas: [{ texto: 'Atomic Design', forte: true }],
          estilo: 'ambar',
        },
        {
          id: 'md',
          titulo: 'MARKDOWN',
          linhas: [{ texto: 'Nuxt Content' }],
          nota: 'A publicação de conteúdo do site inteiro foi padronizada em Markdown, com Nuxt Content.',
        },
        {
          id: 'cwv',
          titulo: 'CORE WEB VITALS',
          linhas: [{ texto: 'acessibilidade' }],
          estilo: 'tracejado',
        },
        {
          id: 'jest',
          titulo: 'JEST',
          linhas: [{ texto: 'testes unitários' }],
          estilo: 'tracejado',
        },
      ],
      deitada: {
        largura: 600,
        altura: 430,
        usuario: [60, 136],
        nos: {
          blog: [140, 40, 200, 84],
          site: [140, 186, 200, 60],
          md: [400, 186, 150, 60],
          cwv: [140, 316, 150, 60],
          jest: [320, 316, 140, 60],
        },
        arestas: [
          { caminho: 'M84 122C108 118 110 86 137 84' },
          { caminho: 'M84 146C108 152 110 212 137 214' },
          {
            caminho: [
              [398, 216],
              [342, 216],
            ],
            ambar: true,
          },
          {
            caminho: [
              [215, 314],
              [215, 248],
            ],
          },
          { caminho: 'M390 314C390 276 322 284 318 249' },
        ],
        cotas: [{ eixo: 'v', em: [380, 40, 124], texto: '2 mi+', sub: 'POR MÊS' }],
      },
      emPe: {
        largura: 340,
        altura: 520,
        usuario: [44, 50],
        nos: {
          blog: [110, 24, 182, 84],
          site: [110, 168, 182, 60],
          md: [110, 282, 182, 60],
          cwv: [12, 396, 150, 60],
          jest: [178, 396, 150, 60],
        },
        arestas: [
          {
            caminho: [
              [68, 60],
              [108, 60],
            ],
          },
          { caminho: 'M44 100C44 160 64 184 107 184' },
          {
            caminho: [
              [201, 280],
              [201, 230],
            ],
            ambar: true,
          },
          { caminho: 'M60 394V250C60 226 76 212 107 212' },
          { caminho: 'M312 394V250C312 230 308 220 295 212' },
        ],
        cotas: [{ eixo: 'v', em: [316, 24, 108], texto: '2 mi+', sub: 'POR MÊS' }],
      },
    },
  },
];
