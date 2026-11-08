// [AV-1R] Coordenação: revisar atividade › Decisão
const s = $('Montar pedido de revisão').first().json;
const a = $input.first().json?.data?.approved;
return [{ json: { ...s, aprovado: a === true, motivo: a === true ? 'aprovada pela coordenação' : a === false ? 'reprovada pela coordenação' : 'sem resposta em 72 h' } }];
