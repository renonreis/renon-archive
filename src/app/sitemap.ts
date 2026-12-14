import type { MetadataRoute } from 'next';
import { conteudos, enderecos } from '@/content';
import { completo } from './perfil';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    Object.entries(enderecos).map(([idioma, caminho]) => [idioma, completo(caminho)]),
  );
  return Object.values(conteudos).map(({ caminho }) => ({
    url: completo(caminho),
    alternates: { languages },
  }));
}
