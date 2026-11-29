/**
 * Ferramentas de teste ponta a ponta contra a instância local do n8n.
 *
 *   tsx e2e.ts ativar <codigo|id> [off]          ativa/desativa um workflow (código do manifesto, ex.: F14-A)
 *   tsx e2e.ts ultima <codigo|id> [n]            lista as últimas execuções
 *   tsx e2e.ts resumo <execId>                   status, nós executados, itens e erros de uma execução
 *   tsx e2e.ts saida <execId> <no> [indice]      JSON de saída de um nó (primeira execução do nó)
 *   tsx e2e.ts sql "<consulta>"                  consulta somente leitura no Supabase (SELECT)
 *   tsx e2e.ts gmail "<consulta>" [n]           assunto, remetente e links dos e-mails (workflow temporário; ex.: links de aprovação)
 *   tsx e2e.ts get <url>                         GET simples (webhooks de teste)
 *   tsx e2e.ts post <url> '<json>'               POST JSON
 *
 * Nunca imprime segredos: só lê dados de execução e consulta tabelas do projeto.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { criarCliente } from './lib/api.ts';
import { lerEnv } from './lib/env.ts';
import { lerCredenciais } from './lib/estado.ts';
import { ENV_PATH } from './lib/api.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const [cmd, ...args] = process.argv.slice(2);
const cliente = criarCliente();

function resolverId(codigoOuId: string): string {
  const manifesto = path.join(__dirname, '..', '..', '..', 'n8n', 'workflows', 'manifesto.json');
  try {
    const m = JSON.parse(fs.readFileSync(manifesto, 'utf8')) as Array<{ codigo: string; id: string }>;
    const achado = m.find((w) => w.codigo === codigoOuId);
    if (achado) return achado.id;
  } catch {
    /* sem manifesto */
  }
  return codigoOuId;
}

type Run = { startTime?: number; executionTime?: number; executionStatus?: string; error?: { message?: string; description?: string }; data?: { main?: Array<Array<{ json?: unknown }> | null> } };
interface Exec {
  id: string;
  status: string;
  mode?: string;
  startedAt?: string;
  stoppedAt?: string;
  data?: { resultData?: { error?: { message?: string; node?: { name?: string } }; lastNodeExecuted?: string; runData?: Record<string, Run[]> } };
}

async function main() {
  if (cmd === 'ativar') {
    const id = resolverId(args[0]);
    await cliente.request(`/workflows/${id}/${args[1] === 'off' ? 'deactivate' : 'activate'}`, { method: 'POST' });
    console.log(`${args[1] === 'off' ? 'desativado' : 'ativado'}: ${id}`);
  } else if (cmd === 'ultima') {
    const id = resolverId(args[0]);
    const r = await cliente.request<{ data: Exec[] }>(`/executions?workflowId=${id}&limit=${Number(args[1] ?? 5)}`);
    for (const e of r.data) console.log(`${e.id}\t${e.status}\t${e.mode}\t${e.startedAt}`);
    if (!r.data.length) console.log('(sem execuções)');
  } else if (cmd === 'resumo') {
    const e = await cliente.request<Exec>(`/executions/${args[0]}?includeData=true`);
    console.log(`execução ${e.id}: ${e.status} (${e.mode}) ${e.startedAt} → ${e.stoppedAt}`);
    const rd = e.data?.resultData;
    if (rd?.error) console.log(`ERRO: ${rd.error.message} [nó: ${rd.error.node?.name}]`);
    const nos = Object.entries(rd?.runData ?? {}).sort((a, b) => (a[1][0]?.startTime ?? 0) - (b[1][0]?.startTime ?? 0));
    for (const [nome, runs] of nos) {
      for (const [i, run] of runs.entries()) {
        const saidas = (run.data?.main ?? []).map((s) => (s ? s.length : 0)).join('/');
        const erro = run.error ? `  ✖ ${run.error.message}${run.error.description ? ` — ${String(run.error.description).slice(0, 160)}` : ''}` : '';
        console.log(` ${run.executionStatus === 'error' ? '✖' : '✔'} ${nome}${runs.length > 1 ? ` #${i + 1}` : ''}  saídas[${saidas || '-'}]${erro}`);
      }
    }
  } else if (cmd === 'saida') {
    const e = await cliente.request<Exec>(`/executions/${args[0]}?includeData=true`);
    const runs = e.data?.resultData?.runData?.[args[1]];
    if (!runs) return console.log(`Sem dados para "${args[1]}"`);
    const itens = (runs[0].data?.main ?? []).flatMap((s) => s ?? []).map((i) => i.json);
    const idx = args[2] !== undefined ? Number(args[2]) : undefined;
    console.log(JSON.stringify(idx === undefined ? itens : itens[idx], null, 2).slice(0, 3500));
  } else if (cmd === 'sql') {
    const consulta = args[0];
    if (!/^\s*(select|with)\b/i.test(consulta)) throw new Error('Só SELECT é permitido neste comando.');
    const env = lerEnv(ENV_PATH);
    const c = new pg.Client({ connectionString: env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
    await c.connect();
    const r = await c.query(consulta);
    await c.end();
    console.log(JSON.stringify(r.rows, null, 1).slice(0, 4000));
  } else if (cmd === 'gmail') {
    const env = lerEnv(ENV_PATH);
    const cred = lerCredenciais().gmail;
    const caminho = `tmp-gmail-${Date.now()}`;
    const nodes = [
      { id: 'wh', name: 'wh', type: 'n8n-nodes-base.webhook', typeVersion: 2, position: [0, 0], webhookId: caminho, parameters: { path: caminho, httpMethod: 'GET', responseMode: 'lastNode' } },
      { id: 'g', name: 'Buscar', type: 'n8n-nodes-base.gmail', typeVersion: 2.2, position: [200, 0], parameters: { resource: 'message', operation: 'getAll', returnAll: false, limit: Number(args[1] ?? 3), simple: false, filters: { q: args[0] }, options: {} }, credentials: { gmailOAuth2: { id: cred.id, name: 'gmail' } } },
      { id: 'c', name: 'Resumo', type: 'n8n-nodes-base.code', typeVersion: 2, position: [400, 0], parameters: { jsCode: "return $input.all().map(i => { const h = String(i.json.html || i.json.textHtml || i.json.text || ''); const links = [...h.matchAll(/href=\"([^\"]+)\"/g)].map(m => m[1].replace(/&amp;/g, '&')).filter(u => /localhost|webhook/.test(u)); return { json: { assunto: i.json.subject, de: i.json.from && i.json.from.text, recebido: i.json.date, links, trecho: h.replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').slice(0, 260) } }; });" } },
    ];
    const criado = await cliente.request<{ id: string }>('/workflows', { method: 'POST', body: JSON.stringify({ name: '[TMP] consulta gmail', nodes, connections: { wh: { main: [[{ node: 'Buscar', type: 'main', index: 0 }]] }, Buscar: { main: [[{ node: 'Resumo', type: 'main', index: 0 }]] } }, settings: { executionOrder: 'v1' } }) });
    try {
      await cliente.request(`/workflows/${criado.id}/activate`, { method: 'POST' });
      await new Promise((r) => setTimeout(r, 2500));
      const r = await fetch(`${env.N8N_URL}/webhook/${caminho}`);
      console.log(JSON.stringify(await r.json(), null, 1).slice(0, 4000));
    } finally {
      await cliente.request(`/workflows/${criado.id}/deactivate`, { method: 'POST' }).catch(() => {});
      await cliente.request(`/workflows/${criado.id}/archive`, { method: 'POST' }).catch(() => {});
      await cliente.request(`/workflows/${criado.id}`, { method: 'DELETE' }).catch(() => {});
    }
  } else if (cmd === 'get' || cmd === 'post') {
    const r = await fetch(args[0], cmd === 'post' ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: args[1] } : undefined);
    const t = await r.text();
    console.log(r.status, t.slice(0, 2500));
  } else {
    console.error('Uso: tsx e2e.ts ativar|ultima|resumo|saida|sql|get|post ...');
    process.exit(1);
  }
}
main().catch((e) => {
  console.error('Falha:', (e as Error).message);
  process.exit(1);
});
