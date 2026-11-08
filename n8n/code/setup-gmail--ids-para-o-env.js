// [SETUP] Rótulos do Gmail › IDs para o .env
const mapa = { triado: 'GMAIL_LABEL_TRIADO', 'spam-ia': 'GMAIL_LABEL_SPAM', pendente: 'GMAIL_LABEL_PENDENTE' };
const linhas = $input.all().map(i => i.json).filter(l => mapa[l.name]).map(l => mapa[l.name] + '=' + l.id);
return [{ json: { copiar_para_scripts_env: linhas.join('\n'), linhas } }];
