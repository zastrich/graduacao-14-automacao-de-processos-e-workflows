// [F14-B] Relatório diário de erros › Consolidar
const limite = Date.now() - 24 * 3600 * 1000;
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
} }];
