// [AV-4] Rotina diária da agenda › Resumo simples
const d = $('Avisos do dia').first().json; return [{ json: { text: '<p>Resumo automático indisponível.</p><pre>' + JSON.stringify(d.indicadores, null, 2) + '</pre>' } }];
