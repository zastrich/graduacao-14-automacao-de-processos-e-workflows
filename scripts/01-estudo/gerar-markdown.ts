/**
 * gerar-markdown.ts
 * -------------------------------------------------------------------------
 * Pos-processador: le os arquivos brutos de captura gerados pelo
 * `browser_run_code_unsafe` (um por modulo, em scripts/.dados/raw-modulo-XX.txt)
 * e gera um arquivo Markdown legivel por modulo em `assets/transcrição/`.
 *
 * Cada arquivo bruto contem a saida da ferramenta MCP: uma linha "### Result"
 * seguida de uma STRING JSON (com aspas escapadas) no formato:
 *   { url, aulas: [{ordem,titulo,duracao,slug,lessonId,erro}], transcricoes: {lessonId: [{start,end,text}]} }
 *
 * Uso: tsx 01-estudo/gerar-markdown.ts
 * -------------------------------------------------------------------------
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

interface Trecho { start: string; end: string; text: string }
interface Aula {
  ordem: number;
  titulo: string;
  duracao: string | null;
  slug: string | null;
  lessonId: string | null;
  erro: string | null;
}
interface Captura {
  url: string;
  disciplina?: string;
  modulo?: string;
  moduloOrdem?: number;
  aulas: Aula[];
  transcricoes: Record<string, Trecho[]>;
}

const RAIZ = resolve(__dirname, '..', '..');
const DIR_DADOS = join(RAIZ, 'scripts', '.dados');
const DIR_SAIDA = join(RAIZ, 'assets', 'transcrição');

const DISCIPLINA = 'Automação de Processos e Workflows';

function extrairJson(bruto: string): Captura {
  // Remove o cabecalho "### Result" e pega a string JSON entre as primeiras aspas.
  let txt = bruto.replace(/^###\s*Result\s*/m, '').trim();
  // O conteudo util e uma string JSON: comeca com " e e um JSON stringificado.
  const inicio = txt.indexOf('"{');
  if (inicio !== -1) {
    // encontra o fechamento da string JSON externa
    const fim = txt.lastIndexOf('}"');
    txt = txt.slice(inicio, fim + 2);
    const jsonStr = JSON.parse(txt); // desfaz o escape externo -> string JSON interna
    return JSON.parse(jsonStr);
  }
  // fallback: ja e JSON puro
  return JSON.parse(txt);
}

function trechosParaTexto(trechos: Trecho[]): string {
  return trechos
    .map((t) => (t.text || '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function moduloSlugDaUrl(url: string): string {
  const m = url.match(/\/sala\/([^/?#]+)/);
  return m ? m[1] : 'modulo';
}

function gerar(captura: Captura, ordemArquivo: number): { nome: string; conteudo: string } {
  const aulasValidas = captura.aulas.filter((a) => a.lessonId || (a.slug && !/\baulas\b/i.test(a.titulo)));
  const moduloSlug = captura.modulo ? slugify(captura.modulo) : moduloSlugDaUrl(captura.url);
  const tituloModulo = captura.modulo || moduloSlug;

  const partes: string[] = [];
  partes.push(`# ${DISCIPLINA}`);
  partes.push('');
  partes.push(`## Módulo ${captura.moduloOrdem ?? ordemArquivo} — ${tituloModulo}`);
  partes.push('');
  partes.push(`Total de aulas: ${aulasValidas.length}`);
  partes.push('');
  partes.push('---');
  partes.push('');

  aulasValidas.forEach((a, idx) => {
    partes.push(`### ${idx + 1}. ${a.titulo}`);
    const meta: string[] = [];
    if (a.duracao) meta.push(`Duração: ${a.duracao}`);
    if (a.slug) meta.push(`Slug: \`${a.slug}\``);
    partes.push('');
    if (meta.length) {
      partes.push(`_${meta.join(' · ')}_`);
      partes.push('');
    }
    const trechos = a.lessonId ? captura.transcricoes[a.lessonId] : undefined;
    if (a.erro && !trechos) {
      partes.push(`> ⚠️ Transcrição não capturada (${a.erro}).`);
    } else if (!trechos || !trechos.length) {
      partes.push('> Sem transcrição disponível para esta aula.');
    } else {
      partes.push(trechosParaTexto(trechos));
    }
    partes.push('');
    partes.push('---');
    partes.push('');
  });

  const num = String(captura.moduloOrdem ?? ordemArquivo).padStart(2, '0');
  return { nome: `${num}-${moduloSlug}.md`, conteudo: partes.join('\n') };
}

function main() {
  mkdirSync(DIR_SAIDA, { recursive: true });
  const arquivos = readdirSync(DIR_DADOS)
    .filter((f) => /^raw-modulo-\d+\.txt$/.test(f))
    .sort();

  if (!arquivos.length) {
    console.log('Nenhum arquivo raw-modulo-XX.txt encontrado em', DIR_DADOS);
    return;
  }

  arquivos.forEach((arq, i) => {
    const bruto = readFileSync(join(DIR_DADOS, arq), 'utf8');
    const captura = extrairJson(bruto);
    const ordem = Number(arq.match(/raw-modulo-(\d+)/)?.[1] ?? i + 1);
    const { nome, conteudo } = gerar(captura, ordem);
    writeFileSync(join(DIR_SAIDA, nome), conteudo, 'utf8');
    const okCount = captura.aulas.filter((a) => a.lessonId && captura.transcricoes[a.lessonId]?.length).length;
    console.log(`✓ ${arq} -> assets/transcrição/${nome} (${okCount} transcrições)`);
  });
}

main();
