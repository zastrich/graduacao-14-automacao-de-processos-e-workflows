// [F06] Reembolso com leitura de nota fiscal › Decisão do gestor
const base = $('Aplicar política').first().json;
const r = $input.first().json;
const aprovado = r?.data?.approved;
const status = aprovado === true ? 'aprovado' : aprovado === false ? 'reprovado' : 'expirado';
const motivo = status === 'aprovado' ? 'exceção aprovada pelo gestor: ' + base.politica.motivos.join('; ') : status === 'reprovado' ? 'reprovado pelo gestor: ' + base.politica.motivos.join('; ') : 'gestor não respondeu em 72 h';
return [{ json: { ...base, status, motivo, decisor: status === 'expirado' ? 'prazo' : 'gestor' } }];
