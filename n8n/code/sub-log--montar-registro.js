// [SUB] Registrar log › Montar registro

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
}));
