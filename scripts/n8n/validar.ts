/**
 * Validação estática dos workflows com o validador oficial do n8n
 * (@n8n/workflow-sdk, mesmo usado pelo assistente de IA do n8n) e com os
 * schemas Zod dos nós instalados em n8n/instancia/node_modules.
 *
 * Confere: tipos e versões de nós, parâmetros desconhecidos ou inválidos,
 * conexões, subnós de IA obrigatórios, expressões. Não executa os fluxos.
 *
 * Uso: tsx validar.ts [CODIGO ...]
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './lib/estado.ts';
import { gerarTodos } from './gerar.ts';
import type { WorkflowJson } from './lib/wf.ts';

const NM = process.env.N8N_NODE_MODULES ?? path.join(RAIZ, 'n8n', 'instancia', 'node_modules');
if (!fs.existsSync(path.join(NM, '@n8n', 'workflow-sdk'))) {
  console.error(`@n8n/workflow-sdk não encontrado em ${NM}. Rode: npm run n8n:install`);
  process.exit(1);
}
const require = createRequire(path.join(NM, 'n8n', 'package.json'));
const sdk = require('@n8n/workflow-sdk');
sdk.setSchemaBaseDirs([
  path.join(NM, 'n8n-nodes-base', 'dist', 'node-definitions'),
  path.join(NM, '@n8n', 'n8n-nodes-langchain', 'dist', 'node-definitions'),
]);

/** Substitui placeholders por valores fictícios válidos para a validação. */
function semPlaceholders(wf: WorkflowJson): Record<string, unknown> {
  const { _meta, ...resto } = wf;
  void _meta;
  const texto = JSON.stringify(resto)
    .replace(/@@CRED:([a-zA-Z0-9]+)/g, 'cred-$1')
    .replace(/@@WF:([A-Z0-9-]+)/g, 'wf-$1')
    .replace(/@@CFG:([A-Z0-9_]+)/g, 'cfg-$1');
  return JSON.parse(texto);
}

/**
 * O validador oficial não acusa chaves desconhecidas. Esta checagem complementar
 * procura cada chave de primeiro nível (e as de `options`) nas definições tipadas
 * da versão do nó; chave ausente costuma ser erro de digitação.
 */
const textoDefinicoes = new Map<string, string>();
function definicoes(tipo: string, versao: number): string | null {
  const chave = `${tipo}@${versao}`;
  if (textoDefinicoes.has(chave)) return textoDefinicoes.get(chave)!;
  const [pacote, nome] = tipo.replace(/^@n8n\//, '').split('.');
  const base = pacote === 'n8n-nodes-langchain'
    ? path.join(NM, '@n8n', 'n8n-nodes-langchain', 'dist', 'node-definitions', 'nodes', 'n8n-nodes-langchain', nome)
    : path.join(NM, 'n8n-nodes-base', 'dist', 'node-definitions', 'nodes', 'n8n-nodes-base', nome);
  const v = `v${String(versao).replace('.', '')}`;
  const candidatos = [path.join(base, v), `${path.join(base, v)}.ts`];
  let texto = '';
  for (const c of candidatos) {
    if (!fs.existsSync(c)) continue;
    if (fs.statSync(c).isDirectory()) {
      for (const f of fs.readdirSync(c, { recursive: true }) as string[]) if (f.endsWith('.ts')) texto += fs.readFileSync(path.join(c, f), 'utf8');
    } else texto += fs.readFileSync(c, 'utf8');
  }
  textoDefinicoes.set(chave, texto || '');
  return texto || null;
}
// Chaves que existem no nó real mas não aparecem nas definições geradas
const CHAVES_CONHECIDAS = new Set(['operation', 'authentication', 'resource', 'language', 'jsCode', 'mode', 'source', 'workflowId', 'options']);
function chavesDesconhecidas(wf: WorkflowJson): string[] {
  const achados: string[] = [];
  for (const no of wf.nodes) {
    const def = definicoes(no.type, no.typeVersion);
    if (!def) {
      achados.push(`${no.name}: sem definição para ${no.type} v${no.typeVersion}`);
      continue;
    }
    const conferir = (obj: Record<string, unknown>, prefixo: string) => {
      for (const k of Object.keys(obj)) {
        if (CHAVES_CONHECIDAS.has(k) && prefixo === '') continue;
        if (!new RegExp(`\\b${k}\\??:`).test(def)) achados.push(`${no.name}: chave "${prefixo}${k}" não encontrada na definição`);
      }
    };
    conferir(no.parameters, '');
    const op = no.parameters.options;
    if (op && typeof op === 'object' && !Array.isArray(op)) conferir(op as Record<string, unknown>, 'options.');
  }
  return achados;
}

// Avisos informativos aceitos (decisões conscientes do projeto)
const IGNORAR = new Set(['MISSING_TRIGGER']);

const lista = gerarTodos(process.argv.slice(2));
let falhas = 0;
for (const wf of lista) {
  const r = sdk.validateWorkflow(semPlaceholders(wf), { validateSchema: true, allowNoTrigger: false });
  const erros = r.errors.filter((e: { code: string }) => !IGNORAR.has(e.code));
  const avisos = r.warnings.filter(
    (w: { severity: string; code: string; message: string }) =>
      w.severity !== 'informational' &&
      !IGNORAR.has(w.code) &&
      // Os schemas gerados do Discord v2 não incluem o recurso oculto "webhook"
      // (operação sendLegacy), confirmado no código do nó em
      // n8n-nodes-base/dist/nodes/Discord/v2/actions/webhook/index.js.
      !/"sendLegacy"/.test(w.message),
  );
  const chaves = chavesDesconhecidas(wf).filter((c) => !(c.includes('Discord') && /"(content|options\.username)"/.test(c)));
  const status = erros.length ? 'ERRO' : avisos.length || chaves.length ? 'AVISO' : 'OK';
  console.log(`\n${status.padEnd(5)} ${wf._meta.codigo} (${wf.nodes.length} nós)`);
  for (const c of chaves) console.log(`  ? ${c}`);
  for (const e of erros) console.log(`  ✖ [${e.code}] ${e.nodeName ?? ''} ${e.parameterName ?? ''} — ${e.message}`);
  for (const w of avisos) console.log(`  ⚠ [${w.code}] ${w.nodeName ?? ''} ${w.parameterPath ?? ''} — ${w.message}`);
  if (erros.length) falhas++;
}
console.log(`\n${lista.length - falhas}/${lista.length} workflows sem erros.`);
process.exit(falhas ? 1 : 0);
