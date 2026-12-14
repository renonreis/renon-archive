import type { MetadataRoute } from 'next';
import { conteudos, enderecos } from '@/content';

const completo = (caminho: string) => new URL(caminho, 'https://renon.dev').href;

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    Object.entries(enderecos).map(([idioma, caminho]) => [idioma, completo(caminho)]),
  );
  return Object.values(conteudos).map(({ caminho }) => ({
    url: completo(caminho),
    alternates: { languages },
  }));
}
