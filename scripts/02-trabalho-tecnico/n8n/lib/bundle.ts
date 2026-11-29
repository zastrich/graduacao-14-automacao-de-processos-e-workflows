/**
 * Gera o JavaScript de um Code node a partir de libs TypeScript testadas.
 *
 * As libs em scripts/02-trabalho-tecnico/n8n/regras/ são escritas sem dependências externas e sem
 * `require`, `process` ou `$env` (o task runner do n8n bloqueia esses recursos).
 * O bundle concatena as libs transpiladas (sem import/export) e anexa o trecho
 * de entrada, que lê os itens do n8n e chama as funções.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REGRAS_DIR = path.resolve(__dirname, '..', 'regras');

const cache = new Map<string, string>();

/** Remove imports e a palavra-chave export, preservando o corpo. */
export function limparModulo(src: string): string {
  return src
    .split(/\r?\n/)
    .filter((l) => !/^\s*import\s/.test(l))
    .join('\n')
    .replace(/^export\s+(default\s+)?/gm, '');
}

/** Transpila uma lib de scripts/02-trabalho-tecnico/n8n/regras para JS de script (sem módulos). */
export function transpilarRegra(arquivo: string): string {
  if (cache.has(arquivo)) return cache.get(arquivo)!;
  const src = fs.readFileSync(path.join(REGRAS_DIR, arquivo), 'utf8');
  const js = ts.transpileModule(limparModulo(src), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None, removeComments: true },
  }).outputText.replace(/^"use strict";\s*/m, '').replace(/^Object\.defineProperty\(exports.*$/gm, '');
  cache.set(arquivo, js.trim());
  return js.trim();
}

/** Monta o código final do Code node. */
export function codigoDe(regras: string[], entrada: string): string {
  const partes = regras.map((r) => `// ---- regras/${r} (gerado de TypeScript; não editar aqui) ----\n${transpilarRegra(r)}`);
  return [...partes, '// ---- entrada ----', entrada.trim()].join('\n\n');
}
