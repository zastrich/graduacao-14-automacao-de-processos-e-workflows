/**
 * Mostra a definição tipada (parâmetros) de um nó do n8n instalado em n8n/instancia,
 * sem comentários, para consulta rápida durante a montagem dos workflows.
 *
 * Uso: tsx ver-definicao.ts <pacote> <no> <versao> [arquivo-dentro-da-versao]
 *   ex.: tsx ver-definicao.ts base gmail v22 resource_message/operation_send.ts
 *        tsx ver-definicao.ts langchain chainLlm v19
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const NM = process.env.N8N_NODE_MODULES ?? path.resolve(__dirname, '..', '..', '..', 'n8n', 'instancia', 'node_modules');
const [pacote, no, versao, arquivo] = process.argv.slice(2);
if (!pacote || !no) {
  console.error('Uso: tsx ver-definicao.ts <base|langchain> <no> [versao] [arquivo]');
  process.exit(1);
}
const raiz =
  pacote === 'langchain'
    ? path.join(NM, '@n8n', 'n8n-nodes-langchain', 'dist', 'node-definitions', 'nodes', 'n8n-nodes-langchain')
    : path.join(NM, 'n8n-nodes-base', 'dist', 'node-definitions', 'nodes', 'n8n-nodes-base');
let alvo = path.join(raiz, no);
if (versao) alvo = path.join(alvo, versao);
if (fs.existsSync(alvo) && fs.statSync(alvo).isDirectory()) {
  if (!arquivo) {
    const lista = fs.readdirSync(alvo, { recursive: true }) as string[];
    console.log(lista.filter((f) => f.endsWith('.ts')).join('\n'));
    const idx = path.join(alvo, 'index.ts');
    if (!fs.existsSync(idx)) process.exit(0);
    alvo = idx;
  } else alvo = path.join(alvo, arquivo);
} else if (!alvo.endsWith('.ts')) alvo += '.ts';
const src = fs.readFileSync(alvo, 'utf8');
const limpo = src
  .replace(/\/\*\*[\s\S]*?\*\//g, (m) => {
    const def = m.match(/@default (.+)/);
    const show = m.match(/@displayOptions\.show (.+)/);
    return [def ? `/* default ${def[1].trim()} */` : '', show ? `/* show ${show[1].trim()} */` : '']
      .filter(Boolean)
      .join(' ');
  })
  .split('\n')
  .filter((l) => l.trim() !== '')
  .join('\n');
console.log(limpo);
