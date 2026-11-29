/**
 * Mostra o estado da implementação: workflows definidos no código, publicados na
 * instância (ativo ou não), Error workflow configurado e última execução.
 * Base do protocolo de retomada (assets/trabalho/PLANO-IMPLEMENTACAO.md, seção 8).
 *
 * Uso: tsx status.ts            (precisa da instância rodando e de N8N_API_KEY)
 *      tsx status.ts --offline  (só compara código e .estado.json)
 */
import { criarCliente } from './lib/api.ts';
import { lerEstado } from './lib/estado.ts';
import { gerarTodos } from './gerar.ts';

const offline = process.argv.includes('--offline');
const estado = lerEstado();
const definidos = gerarTodos();

interface WfApi {
  id: string;
  name: string;
  active: boolean;
  settings?: { errorWorkflow?: string };
}

let remotos = new Map<string, WfApi>();
let ultimas = new Map<string, { status: string; startedAt: string }>();
if (!offline) {
  try {
    const cliente = criarCliente();
    const r = await cliente.request<{ data: WfApi[] }>('/workflows?limit=250');
    remotos = new Map(r.data.map((w) => [w.id, w]));
    const ex = await cliente.request<{ data: Array<{ workflowId: string; status: string; startedAt: string }> }>('/executions?limit=250');
    for (const e of ex.data) if (!ultimas.has(e.workflowId)) ultimas.set(e.workflowId, { status: e.status, startedAt: e.startedAt });
  } catch (e) {
    console.log(`(instância indisponível: ${(e as Error).message}; mostrando só o estado local)\n`);
  }
}

const idF14 = estado.workflows['F14-A']?.id;
console.log('Código    Publicado   Ativo  ErrorWF  Última execução               Nome');
for (const wf of definidos) {
  const c = wf._meta.codigo;
  const est = estado.workflows[c];
  const rem = est ? remotos.get(est.id) : undefined;
  const pub = est ? (remotos.size ? (rem ? 'sim' : 'SUMIU') : 'local') : 'não';
  const ativo = rem ? (rem.active ? 'sim' : 'não') : '-';
  const errOk = !wf._meta.usaErrorWorkflow ? 'n/a' : rem ? (rem.settings?.errorWorkflow === idF14 ? 'ok' : 'FALTA') : '-';
  const ult = est ? ultimas.get(est.id) : undefined;
  console.log(
    `${c.padEnd(9)} ${pub.padEnd(11)} ${ativo.padEnd(6)} ${errOk.padEnd(8)} ${(ult ? `${ult.status} ${ult.startedAt}` : '-').padEnd(29)} ${wf.name}`,
  );
}
