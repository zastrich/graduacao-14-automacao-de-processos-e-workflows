// [F06] Reembolso com leitura de nota fiscal › Reprovado pela política
return [{ json: { ...$json, status: 'reprovado', motivo: $json.politica.motivos.join('; '), decisor: 'regra' } }];
