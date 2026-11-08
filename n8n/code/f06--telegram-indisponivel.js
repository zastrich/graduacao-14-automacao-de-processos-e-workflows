// [F06] Reembolso com leitura de nota fiscal › Telegram indisponível
const base = $('Aplicar política').first().json;
return [{ json: { ...base, status: 'pendente_gestor', motivo: 'aprovação não enviada (Telegram indisponível): ' + base.politica.motivos.join('; '), decisor: 'pendente' } }];
