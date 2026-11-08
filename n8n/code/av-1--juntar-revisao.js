// [AV-1] Voluntário: cadastrar atividade › Juntar revisão
const p = $('Validar pedido').first().json;
const r = $input.first().json.output ?? {};
const cats = ['musica', 'tecnologia', 'profissionalizante', 'arte', 'esporte', 'reforco_escolar', 'outros'];
return [{ json: { ...p, tentativa: 0, revisao: {
  adequado: r.adequado === true,
  motivo: String(r.motivo ?? '').slice(0, 300) || (r.adequado === true ? '' : 'Revisão automática não conclusiva.'),
  categoria: cats.includes(r.categoria) ? r.categoria : 'outros',
  titulo_publico: String(r.titulo_publico || p.titulo).slice(0, 80),
  descricao_publica: String(r.descricao_publica || p.descricao).slice(0, 600),
} } }];
