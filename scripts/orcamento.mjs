// Trava de peso: falha se o JS que a página inicial carrega passar do limite.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const LIMITE_KB = Number(process.env.LIMITE_JS_KB ?? 210);
const html = readFileSync('.next/server/app/index.html', 'utf8');
// `nomodule` só desce em navegador antigo
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)]
  .filter(([tag]) => !/nomodule/i.test(tag))
  .map(([, src]) => src.split('?')[0]);

const pesos = [...new Set(scripts)].map((src) => {
  const arquivo = src.replace(/^\/_next\//, '.next/');
  return { arquivo, kb: gzipSync(readFileSync(arquivo)).length / 1024 };
});
const total = pesos.reduce((soma, p) => soma + p.kb, 0);

for (const { arquivo, kb } of pesos.sort((a, b) => b.kb - a.kb))
  console.log(kb.toFixed(1).padStart(7), 'KB ', arquivo);
console.log(`\nJS da página: ${total.toFixed(1)} KB gzip (limite ${LIMITE_KB} KB)`);
if (!pesos.length || total > LIMITE_KB) process.exit(1);
