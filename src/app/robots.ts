import type { MetadataRoute } from 'next';
import { completo } from './perfil';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: completo('/sitemap.xml'),
  };
}
