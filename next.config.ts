import type { NextConfig } from 'next';

const seguranca = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Só no `next dev`: abrir o site no celular, pela rede de casa.
  allowedDevOrigins: ['192.168.*.*', '*.local'],
  // Cada idioma terá o seu layout raiz, então o 404 vive fora deles.
  experimental: { globalNotFound: true },
  headers: async () => [{ source: '/:path*', headers: seguranca }],
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
};

export default config;
