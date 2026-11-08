// [F06] Reembolso com leitura de nota fiscal › Aprovado pela política
return [{ json: { ...$json, status: 'aprovado', motivo: 'dentro da política', decisor: 'regra' } }];
