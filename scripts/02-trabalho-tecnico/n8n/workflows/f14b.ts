/**
 * [F14-B] Relatório diário de erros (planejamento, fluxo 14, workflow B).
 *
 * Schedule 08:00 → incidentes das últimas 24 h (Supabase) + execuções com erro (API do n8n)
 * → Merge → consolidação → sem falhas: aviso curto | com falhas: Gemini analisa causas e
 * sugere ações → relatório no Discord → relatorios_erros (Supabase) → log.
 * Rodar todo dia também mantém o projeto Supabase ativo (o plano Free pausa após 1 semana parado).
 */
import { logar } from '../lib/comum.ts';
import { add, agendar, cadeiaIA, codigo, discordMsg, MODELO_FLASH, RETRY, seVerdadeiro, sql } from '../lib/nos.ts';
import { Workflow } from '../lib/wf.ts';

export function f14b() {
  const wf = new Workflow('F14-B', '[F14-B] Relatório diário de erros', { arquivo: 'f14b-relatorio-erros.json' });
  const gat = add(wf, 'Todo dia às 08:00', 'schedule', agendar('0 8 * * *'));
  const inc = add(
    wf,
    'Incidentes das últimas 24 h',
    'postgres',
    sql(`select workflow, causa, severidade, sum(ocorrencias)::int as ocorrencias, max(ultima_em) as ultima_em, max(mensagem) as exemplo
from incidentes where ultima_em > now() - interval '24 hours'
group by workflow, causa, severidade order by ocorrencias desc limit 50;`),
    { credenciais: ['supabase'], retry: RETRY, sempreSaida: true, emErro: 'continuar' },
  );
  const exec = add(
    wf,
    'Execuções com erro (API n8n)',
    'n8n',
    { resource: 'execution', operation: 'getAll', returnAll: false, limit: 100, filters: { status: 'error' }, options: {} },
    { credenciais: ['n8nApi'], retry: RETRY, sempreSaida: true, emErro: 'continuar' },
  );
  const merge = add(wf, 'Juntar fontes', 'merge', { mode: 'append', numberInputs: 2 });
  const consolidar = add(
    wf,
    'Consolidar',
    'code',
    codigo(`const limite = Date.now() - 24 * 3600 * 1000;
const itens = $input.all().map(i => i.json);
const incidentes = itens.filter(i => i.causa && i.workflow);
const execs = itens.filter(i => i.id && i.workflowId && (i.status === 'error' || i.finished === false) && Date.parse(i.startedAt || i.stoppedAt || 0) > limite);
const porWorkflow = {};
for (const e of execs) porWorkflow[e.workflowId] = (porWorkflow[e.workflowId] || 0) + 1;
const totalOcorrencias = incidentes.reduce((s, i) => s + Number(i.ocorrencias || 0), 0);
return [{ json: {
  dia: new Date().toISOString().slice(0, 10),
  incidentes: incidentes.map(i => ({ workflow: i.workflow, causa: i.causa, severidade: i.severidade, ocorrencias: Number(i.ocorrencias || 0), exemplo: String(i.exemplo || '').slice(0, 200) })),
  total_incidentes: incidentes.length,
  total_ocorrencias: totalOcorrencias,
  execucoes_com_erro: execs.length,
  execucoes_por_workflow: porWorkflow,
} }];`),
  );
  const semErros = add(wf, 'Houve falhas?', 'if', seVerdadeiro('={{ $json.total_incidentes > 0 || $json.execucoes_com_erro > 0 }}', 'f14b:falhas'));
  const ok = add(wf, 'Aviso: 24 h sem falhas', 'discord', discordMsg('=✅ Automações: nenhuma falha registrada nas últimas 24 h ({{ $json.dia }}).'), { credenciais: ['discord'], retry: RETRY, emErro: 'continuar' });
  const ia = cadeiaIA(wf, 'Analisar causas', {
    modelo: MODELO_FLASH,
    reserva: 'groq',
    temperatura: 0.2,
    prompt: `=Incidentes das últimas 24 h (agrupados): {{ JSON.stringify($json.incidentes) }}
Execuções com erro por workflow (id → quantidade): {{ JSON.stringify($json.execucoes_por_workflow) }}
Total de ocorrências: {{ $json.total_ocorrencias }}`,
    sistema: `Você é o analista de confiabilidade de um conjunto de automações n8n (triagem de e-mails, reembolsos, reclamações, agenda de voluntariado).
Analise as falhas e responda em português: resumo (2 frases), principais_causas (até 5, com causa, workflows afetados e acao_sugerida prática),
tendencia (melhorou, piorou ou estavel; use "estavel" se não houver base de comparação). Não invente números.`,
    exemploSaida: { resumo: '...', principais_causas: [{ causa: 'credencial', workflows: ['[F01] Triagem de e-mails de suporte'], acao_sugerida: 'Renovar o OAuth do Gmail.' }], tendencia: 'estavel' },
  });
  const texto = add(
    wf,
    'Montar relatório',
    'code',
    codigo(`const d = $('Consolidar').first().json;
const a = $input.first().json.output ?? null;
const linhas = [
  '📊 **Relatório diário de automações** — ' + d.dia,
  'Incidentes: ' + d.total_incidentes + ' · Ocorrências: ' + d.total_ocorrencias + ' · Execuções com erro: ' + d.execucoes_com_erro,
];
if (a) {
  linhas.push('', a.resumo || '');
  for (const c of (a.principais_causas || []).slice(0, 5)) linhas.push('• **' + c.causa + '** (' + (c.workflows || []).join(', ') + '): ' + c.acao_sugerida);
  linhas.push('Tendência: ' + (a.tendencia || 'estavel'));
} else {
  linhas.push('', '(análise automática indisponível)');
  for (const i of d.incidentes.slice(0, 8)) linhas.push('• ' + i.workflow + ' — ' + i.causa + ' (' + i.severidade + '): ' + i.ocorrencias + 'x');
}
return [{ json: { ...d, analise: a, texto: linhas.join('\\n').slice(0, 1900) } }];`),
  );
  const enviar = add(wf, 'Relatório no Discord', 'discord', discordMsg('={{ $json.texto }}'), { credenciais: ['discord'], retry: RETRY, emErro: 'continuar' });
  const gravar = add(
    wf,
    'Guardar relatório',
    'postgres',
    sql(
      `insert into relatorios_erros (total_incidentes, total_ocorrencias, analise) values ($1, $2, $3::jsonb) returning id;`,
      `={{ [ $('Montar relatório').first().json.total_incidentes, $('Montar relatório').first().json.total_ocorrencias, JSON.stringify($('Montar relatório').first().json.analise ?? {}) ] }}`,
    ),
    { credenciais: ['supabase'], retry: RETRY, emErro: 'continuar' },
  );
  const [logR] = logar(wf, 'relatório', { etapa: 'fim', status: 'ok', resumo: `={{ { incidentes: $('Montar relatório').first().json.total_incidentes, execucoes_com_erro: $('Montar relatório').first().json.execucoes_com_erro } }}` });

  wf.liga(gat, inc);
  wf.liga(gat, exec);
  wf.liga(inc, merge, 0, 0);
  wf.liga(exec, merge, 0, 1);
  wf.sequencia(merge, consolidar, semErros);
  wf.liga(semErros, ia, 0);
  wf.liga(semErros, ok, 1);
  wf.liga(ia, texto, 0);
  wf.liga(ia, texto, 1);
  wf.sequencia(texto, enviar, gravar, logR);
  return wf.json();
}
