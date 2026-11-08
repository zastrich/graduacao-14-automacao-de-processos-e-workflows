/**
 * [SUB] Registrar log — sub-workflow chamado por todos os fluxos (padrão P1).
 * Recebe { workflow, execution_id, etapa, status, chave_idempotencia, resumo, erro }
 * e grava em execucoes_log (Supabase). Erros de gravação não se propagam.
 */
import { add, codigo, sql } from '../lib/nos.ts';
import { Workflow } from '../lib/wf.ts';

export function subLog() {
  const wf = new Workflow('SUB-LOG', '[SUB] Registrar log', { ativar: false, usaErrorWorkflow: false, arquivo: 'sub-log.json' });

  const t = add(wf, 'Chamado por outro workflow', 'execWfTrigger', { inputSource: 'passthrough' });
  const m = add(
    wf,
    'Montar registro',
    'code',
    codigo(`
const lim = (v, n) => (v === undefined || v === null ? null : String(v).slice(0, n));
return $input.all().map(({ json: j }) => ({
  json: {
    registro: {
      workflow: lim(j.workflow || 'desconhecido', 200),
      execution_id: lim(j.execution_id || '', 60),
      chave_idempotencia: lim(j.chave_idempotencia, 128),
      etapa: lim(j.etapa || 'fim', 60),
      status: lim(j.status || 'ok', 40),
      resumo: (j.resumo && typeof j.resumo === 'object') ? j.resumo : (j.resumo ? { texto: String(j.resumo).slice(0, 1000) } : {}),
      erro: lim(j.erro, 1500),
    },
  },
}));`),
  );
  const g = add(
    wf,
    'Gravar no Supabase',
    'postgres',
    sql(
      `insert into execucoes_log (workflow, execution_id, chave_idempotencia, etapa, status, resumo, erro)
select r.workflow, r.execution_id, nullif(r.chave_idempotencia, ''), r.etapa, r.status, coalesce(r.resumo, '{}'::jsonb), nullif(r.erro, '')
from jsonb_to_record($1::jsonb) as r(workflow text, execution_id text, chave_idempotencia text, etapa text, status text, resumo jsonb, erro text)
returning id;`,
      '={{ [ JSON.stringify($json.registro) ] }}',
    ),
    { credenciais: ['supabase'], retry: { tentativas: 2, esperaMs: 2000 }, emErro: 'continuar' },
  );
  wf.sequencia(t, m, g);
  return wf.json();
}
