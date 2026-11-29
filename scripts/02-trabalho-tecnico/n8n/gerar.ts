/**
 * Gera os JSONs dos workflows (n8n/workflows/*.json) e os Code nodes (n8n/code/)
 * a partir das definições em scripts/02-trabalho-tecnico/n8n/workflows/. Não precisa da instância
 * nem de credenciais: os placeholders @@CRED, @@WF e @@CFG são resolvidos só na
 * publicação (publicar.ts).
 *
 * Uso: tsx gerar.ts [CODIGO ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ, WORKFLOWS_DIR } from './lib/estado.ts';
import type { WorkflowJson } from './lib/wf.ts';
import { WORKFLOWS } from './workflows/index.ts';

const CODE_DIR = path.join(RAIZ, 'n8n', 'code');

/** JSON exportável (sem metadados locais). */
export function paraExport(wf: WorkflowJson): Record<string, unknown> {
  const { _meta, ...resto } = wf;
  return { ...resto, meta: { codigo: _meta.codigo, gerado_por: 'scripts/02-trabalho-tecnico/n8n/gerar.ts' } };
}

export function gerarTodos(filtro: string[] = []): WorkflowJson[] {
  const lista = WORKFLOWS.map((f) => f()).filter((w) => filtro.length === 0 || filtro.includes(w._meta.codigo));
  fs.mkdirSync(WORKFLOWS_DIR, { recursive: true });
  fs.mkdirSync(CODE_DIR, { recursive: true });
  for (const wf of lista) {
    fs.writeFileSync(path.join(WORKFLOWS_DIR, wf._meta.arquivo), JSON.stringify(paraExport(wf), null, 2) + '\n', 'utf8');
    const prefixo = wf._meta.codigo.toLowerCase();
    for (const no of wf.nodes) {
      if (no.type === 'n8n-nodes-base.code' && typeof no.parameters.jsCode === 'string') {
        const nome = `${prefixo}--${no.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}.js`;
        fs.writeFileSync(path.join(CODE_DIR, nome), `// ${wf.name} › ${no.name}\n${no.parameters.jsCode}\n`, 'utf8');
      }
    }
  }
  return lista;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('gerar.ts')) {
  const lista = gerarTodos(process.argv.slice(2));
  for (const wf of lista) console.log(`${wf._meta.codigo.padEnd(8)} ${String(wf.nodes.length).padStart(3)} nós  → n8n/workflows/${wf._meta.arquivo}`);
}
