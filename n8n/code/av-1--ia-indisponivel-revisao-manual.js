// [AV-1] Voluntário: cadastrar atividade › IA indisponível: revisão manual
const p = $('Validar pedido').first().json;
return [{ json: { ...p, tentativa: 0, revisao: { adequado: false, motivo: 'Revisão automática indisponível; a coordenação vai revisar.', categoria: 'outros', titulo_publico: p.titulo, descricao_publica: p.descricao } } }];
