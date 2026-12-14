import { hostname, networkInterfaces } from 'node:os';
import type { NextConfig } from 'next';

const seguranca = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/** Os endereços deste computador na rede de casa: o nome `.local` e os IPs de agora. */
const nestaRede = () => [
  hostname(),
  ...Object.values(networkInterfaces()).flatMap((placa = []) =>
    placa.filter((ip) => ip.family === 'IPv4' && !ip.internal).map((ip) => ip.address),
  ),
];

const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Só no `next dev`: abrir o site no celular, pela rede de casa. Nada de curinga:
  // `192.168.*.*` também aceitaria um site de fora chamado 192.168.exemplo.com.
  allowedDevOrigins: process.env.NODE_ENV === 'development' ? nestaRede() : [],
  // Nenhuma imagem passa pelo otimizador. Desligado, `/_next/image` responde 404.
  images: { unoptimized: true },
  // Cada idioma terá o seu layout raiz, então o 404 vive fora deles.
  experimental: { globalNotFound: true },
  headers: async () => [{ source: '/:path*', headers: seguranca }],
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
};

export default config;
