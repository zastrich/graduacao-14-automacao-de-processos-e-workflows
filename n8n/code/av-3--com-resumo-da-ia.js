// [AV-3] Voluntário: encerrar turma e certificado › Com resumo da IA
const v = $('Registrar respostas').first().json; const r = $input.first().json.output ?? {}; return [{ json: { ...v, resumo_ia: JSON.stringify(r).slice(0, 1500) } }];
