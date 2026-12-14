import { registros as originais } from './pt-registros';
import type { Cota, IdRegistro, No, Planta, Registro } from './tipos';

/** O texto de uma caixa. As linhas vão na mesma ordem do português, que diz quais são fortes. */
interface TextoNo extends Pick<No, 'titulo' | 'tituloCurto' | 'nota'> {
  linhas?: readonly string[];
}
type TextoCota = readonly [texto: string, sub?: string];

/** Só o que se lê. As medidas das pranchas moram no português e valem pros dois idiomas. */
interface Traducao extends Pick<
  Registro,
  'resumo' | 'meta' | 'titulo' | 'problema' | 'acao' | 'resultado' | 'metricas'
> {
  prancha: {
    usuario?: { rotulo: string; sub: string };
    encaixe?: string;
    nos: Readonly<Record<string, TextoNo>>;
    cotas: Readonly<Record<'deitada' | 'emPe', readonly TextoCota[]>>;
  };
}

const traducoes: Readonly<Record<IdRegistro, Traducao>> = {
  sicredi: {
    resumo: 'Raio · history',
    meta: 'TECH LEAD · MEIUCA → RAIO · 2025—26',
    titulo: 'History and receipts, *in a single place.*',
    problema:
      'Viewing a transaction, downloading its receipt and managing a scheduled payment lived in separate menus.',
    acao: 'I led **5 front-end devs** and, with **mocked data**, the screens didn’t wait for the back end. I led the work on the Design System’s **72 components** and built them with the team.',
    resultado:
      'Live for **100% of retail customers** in Oct 2026. Audited components: all of them at **WCAG AA**, most at AAA.',
    metricas: [
      ['100%', 'OF RETAIL'],
      ['72', 'COMPONENTS'],
      ['AA', 'ON ALL OF THEM'],
    ],
    // A mesma regra do português: nada de serviço interno, endereço, fila ou regra de segurança.
    prancha: {
      usuario: { rotulo: 'CUSTOMER', sub: 'WEB' },
      encaixe: 'slot · history',
      nos: {
        shell: {
          titulo: 'INTERNET BANKING',
          linhas: ['shell · host'],
          nota: 'The bank’s app loads the history at runtime, with Module Federation, and takes care of routing and monitoring.',
        },
        mfe: {
          titulo: 'MFE · HISTORY',
          linhas: ['React 19', 'Zustand', 'Tailwind', '', '5 front-end devs'],
          nota: 'List, filters, details and PDF receipt. The list and the details were ready with mocked data, before the BFF integration.',
        },
        ds: {
          titulo: 'CORE WEB DS',
          linhas: ['72 components', '100% at WCAG AA'],
          nota: 'The history was the first production journey on this Design System, built in React, TypeScript and Storybook. Every component was audited: 100% at WCAG AA and most at AAA.',
        },
        gateway: { titulo: 'API GATEWAY' },
        bff: {
          titulo: 'BFF · JAVA',
          linhas: ['merges · paginates', 'sets the actions'],
          nota: 'Built in Spring Boot. It merges the bank’s services into a response that is ready for the screen, and says what can be done with each transaction. Led by the squad’s back-end developer.',
        },
        api: {
          titulo: 'BANK SERVICES',
          tituloCurto: 'SERVICES',
          linhas: ['transactions', 'receipts'],
        },
      },
      cotas: { deitada: [['100%', 'RETAIL']], emPe: [['100% of retail customers']] },
    },
  },
  printi: {
    resumo: 'Meiuca · store in Next.js',
    meta: 'SENIOR → TECH LEAD · MEIUCA · 2024—25',
    titulo: 'The whole store, *rebuilt in Next.js.*',
    problema:
      'The store relied on legacy PHP services, and the catalog had to grow from **380 to more than 500** customizable products.',
    acao: 'With the core e-commerce team, I rebuilt **the entire front end in Next.js**, connected to a **Node.js BFF** in front of the old services.',
    resultado:
      'The migration brought **+40%** active users, **+50%** sessions and a **~20%** higher average order value, according to results published by the company.',
    metricas: [
      ['+40%', 'ACTIVE USERS'],
      ['+50%', 'SESSIONS'],
      ['~20%', 'AVG. ORDER VALUE'],
    ],
    prancha: {
      usuario: { rotulo: 'CUSTOMER', sub: 'WEB' },
      nos: {
        loja: {
          titulo: 'STORE · NEXT.JS',
          linhas: ['the entire front end', 'core team'],
          nota: 'The store’s entire front end was rebuilt in Next.js, with the core e-commerce team.',
        },
        bff: {
          titulo: 'BFF · NODE.JS',
          linhas: ['stands between', 'store and services'],
          nota: 'The new store talks only to it, and it talks to the old PHP services.',
        },
        legado: { titulo: 'LEGACY SERVICES', linhas: ['PHP'] },
        catalogo: { titulo: 'CATALOG', linhas: ['380 → 500+ products', 'customizable'] },
      },
      cotas: {
        deitada: [['~20%', 'AOV'], ['+40% active users']],
        emPe: [['~20%', 'AOV'], ['+40% active users']],
      },
    },
  },
  scaleops: {
    resumo: 'Meiuca · AI platform',
    meta: 'FULL STACK · MEIUCA · 2024',
    titulo: 'An AI platform, *from login to upload.*',
    problema:
      'A platform that receives documents has to control who gets in, who sees what and which way the file goes.',
    acao: 'I implemented **authentication**, **role-based permissions**, uploads to **Amazon S3** and an **AWS Lambda** proxy in front of the documentation.',
    resultado:
      'The file goes straight to S3, with a **pre-signed URL**. The documentation opens through an encrypted link, valid for **24 hours**.',
    metricas: [
      ['Roles', 'PERMISSIONS'],
      ['S3', 'DIRECT UPLOAD'],
      ['24 h', 'VALID LINK'],
    ],
    prancha: {
      usuario: { rotulo: 'USER', sub: 'WEB' },
      nos: {
        portal: { titulo: 'PORTAL', linhas: ['login', 'documents'] },
        acesso: {
          titulo: 'APPWRITE',
          linhas: ['authentication', 'roles'],
          nota: 'It handles who gets in and what each role can do. It runs on an Amazon EC2 instance, which I maintained.',
        },
        url: {
          titulo: 'PRE-SIGNED URL',
          linhas: ['allows the upload'],
          nota: 'A temporary address that allows the file to be sent. The browser never sees the AWS credentials.',
        },
        s3: { titulo: 'AMAZON S3', linhas: ['documents'] },
        proxy: {
          titulo: 'PROXY · LAMBDA',
          linhas: ['24 h link'],
          nota: 'It checks the encrypted link before showing the documentation. After 24 hours, the link is no longer valid.',
        },
        docs: { titulo: 'DOCUMENTATION', linhas: ['for clients'] },
      },
      cotas: { deitada: [['direct upload']], emPe: [['direct upload']] },
    },
  },
  dsaas: {
    resumo: 'Meiuca · portal, AWS and npm',
    meta: 'FULL STACK · MEIUCA · 2023',
    titulo: 'Design system as a service, *from portal to package.*',
    problema:
      'Delivering a design system to each client takes SSH keys, a repository, Storybook and published components.',
    acao: 'I built the portal in **Next.js**, with BFF routes and **AWS Lambda** functions that automate keys and repositories. Components in React and Web Components.',
    resultado:
      'Applications and Storybooks live on **AWS Amplify**, and components published as **npm packages** through GitHub Actions.',
    metricas: [
      ['Next.js', 'PORTAL + BFF'],
      ['Lambda', 'NODE + PYTHON'],
      ['npm', 'REACT + LIT'],
    ],
    prancha: {
      nos: {
        portal: { titulo: 'PORTAL · NEXT.JS', linhas: ['BFF routes'] },
        gateway: { titulo: 'API GATEWAY' },
        lambda: {
          titulo: 'AWS LAMBDA',
          linhas: ['Node.js', 'Python'],
          nota: 'Serverless functions that automate the clients’ SSH keys and repositories.',
        },
        repos: { titulo: 'REPOSITORIES', linhas: ['SSH keys', 'per client'] },
        amplify: { titulo: 'AWS AMPLIFY', linhas: ['apps · Storybooks'] },
        lib: {
          titulo: 'COMPONENTS',
          linhas: ['React', 'Web Components'],
          nota: 'Written in React and in Web Components, with Lit. One becomes a package for React users, the other works anywhere.',
        },
        npm: { titulo: 'NPM PACKAGES', linhas: ['GitHub Actions'] },
      },
      cotas: { deitada: [['automated']], emPe: [['automated']] },
    },
  },
  contabilizei: {
    resumo: 'website and blog',
    meta: 'FRONT END → SENIOR · 2021—23',
    titulo: 'A blog with *2 million pageviews a month.*',
    problema:
      'The blog and the official website had to load fast on phones, show up in search and be easy to publish to.',
    acao: 'I built the blog’s **WordPress theme** from scratch. I componentized the website in **Nuxt**, with Atomic Design and all the content in Markdown.',
    resultado:
      '**2 million+** pageviews a month on the blog. Core Web Vitals, accessibility and mobile improved, with unit tests in Jest.',
    metricas: [
      ['2M+', 'PAGEVIEWS/MONTH'],
      ['Nuxt', 'WEBSITE'],
      ['Jest', 'TESTS'],
    ],
    prancha: {
      usuario: { rotulo: 'READER', sub: 'WEB' },
      nos: {
        blog: {
          titulo: 'BLOG · WORDPRESS',
          linhas: ['theme from scratch', 'performance · SEO'],
          nota: 'A custom theme, built from scratch with performance and SEO in mind. The blog gets more than 2 million pageviews a month.',
        },
        site: { titulo: 'WEBSITE · NUXT', linhas: ['Atomic Design'] },
        md: {
          titulo: 'MARKDOWN',
          linhas: ['Nuxt Content'],
          nota: 'Publishing across the whole website was standardized in Markdown, with Nuxt Content.',
        },
        cwv: { titulo: 'CORE WEB VITALS', linhas: ['accessibility'] },
        jest: { titulo: 'JEST', linhas: ['unit tests'] },
      },
      cotas: { deitada: [['2M+', 'A MONTH']], emPe: [['2M+', 'A MONTH']] },
    },
  },
};

const comCotas = (planta: Planta, textos: readonly TextoCota[]): Planta => ({
  ...planta,
  cotas: planta.cotas.map((cota, i): Cota => {
    const [texto, sub] = textos[i];
    return cota.eixo === 'v' ? { ...cota, texto, sub } : { ...cota, texto };
  }),
});

export const registros: readonly Registro[] = originais.map((original) => {
  const { prancha, ...textos } = traducoes[original.id];
  const { nos, deitada, emPe } = original.prancha;
  return {
    ...original,
    ...textos,
    prancha: {
      usuario: prancha.usuario,
      encaixe: prancha.encaixe,
      nos: nos.map((no) => {
        const { linhas = [], ...texto } = prancha.nos[no.id];
        return {
          ...no,
          ...texto,
          linhas: no.linhas.map((linha, i) => ({ ...linha, texto: linhas[i] })),
        };
      }),
      deitada: comCotas(deitada, prancha.cotas.deitada),
      emPe: comCotas(emPe, prancha.cotas.emPe),
    },
  };
});
