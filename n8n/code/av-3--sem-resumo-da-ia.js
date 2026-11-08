// [AV-3] Voluntário: encerrar turma e certificado › Sem resumo da IA
const v = $('Registrar respostas').first().json; return [{ json: { ...v, resumo_ia: 'resumo indisponível; relato: ' + v.relato.slice(0, 1200) } }];
