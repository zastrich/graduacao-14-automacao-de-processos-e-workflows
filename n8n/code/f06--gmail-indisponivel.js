// [F06] Reembolso com leitura de nota fiscal › Gmail indisponível
const base = $('Aplicar política').first().json;
return [{ json: { ...base, status: 'pendente_gestor', motivo: 'aprovação não enviada (Gmail indisponível): ' + base.politica.motivos.join('; '), decisor: 'pendente' } }];
