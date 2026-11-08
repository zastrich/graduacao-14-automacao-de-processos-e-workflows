// [F14-B] Relatório diário de erros › Montar relatório
const d = $('Consolidar').first().json;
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
return [{ json: { ...d, analise: a, texto: linhas.join('\n').slice(0, 1900) } }];
