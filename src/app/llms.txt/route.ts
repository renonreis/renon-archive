import { en } from '@/content/en';
import { pt } from '@/content/pt';
import { completo, NOME } from '../perfil';

/**
 * O resumo do site pra agentes de IA, no formato de llmstxt.org. Sai do mesmo conteúdo da página:
 * não há texto só pra robô. Em inglês, com o caminho pro português.
 */
export function GET() {
  const { anexos, contato, meta, niveis, registros, textos } = en;
  const [quem] = textos.operador.linhas;
  const simples = (texto: string) => texto.replaceAll('*', '').replaceAll(' ', ' ');
  const ancora = (id: string) => completo(`${en.caminho}#${id}`);

  const texto = `# ${NOME}

> ${meta.descricao}

${quem.texto}

${textos.canal.disponivel} ${contato.email}

## Pages

- [${NOME}, in English](${completo(en.caminho)})
- [${NOME}, em português](${completo(pt.caminho)})

## ${en.cenas[1]}

${niveis.map((n) => `- [${n.nome}, ${n.inicio} → ${n.fim}](${ancora(`nivel-${n.n}`)}): ${n.texto}`).join('\n')}

## Projects

${registros.map((r) => `- [${r.nome}, ${r.anos}](${ancora(`registros-${r.id}`)}): ${simples(`${r.titulo} ${r.resultado}`)}`).join('\n')}

## ${en.cenas[2]}

${anexos.map((a) => `- [${a.nome}](${a.url ?? ancora('anexos')}): ${a.texto}`).join('\n')}

## ${en.cenas[6]}

- [LinkedIn](${contato.linkedin})
- [GitHub](${contato.github})
${contato.cv.map((cv) => `- [${textos.curriculo}, PDF, ${cv.idioma}](${cv.url})`).join('\n')}
`;
  return new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
