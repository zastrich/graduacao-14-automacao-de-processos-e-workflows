/**
 * [SETUP] Rótulos do Gmail — execução manual, uma vez.
 * Cria os rótulos usados pelo F01 (triado, spam-ia, pendente) e lista os IDs para
 * copiar em scripts/.env (GMAIL_LABEL_TRIADO, GMAIL_LABEL_SPAM, GMAIL_LABEL_PENDENTE).
 */
import { add, codigo } from '../lib/nos.ts';
import { Workflow } from '../lib/wf.ts';

export function setupGmail() {
  const wf = new Workflow('SETUP-GMAIL', '[SETUP] Rótulos do Gmail', { ativar: false, usaErrorWorkflow: false, arquivo: 'setup-gmail-rotulos.json' });
  const t = add(wf, 'Executar manualmente', 'manual', {});
  const nomes = add(wf, 'Rótulos do F01', 'code', codigo(`return ['triado', 'spam-ia', 'pendente'].map(nome => ({ json: { nome } }));`));
  const criar = add(wf, 'Criar rótulo', 'gmail', { resource: 'label', operation: 'create', name: '={{ $json.nome }}', options: {} }, { credenciais: ['gmail'], emErro: 'continuar' });
  const listar = add(wf, 'Listar rótulos', 'gmail', { resource: 'label', operation: 'getAll', returnAll: true }, { credenciais: ['gmail'], executarUmaVez: true });
  const ids = add(
    wf,
    'IDs para o .env',
    'code',
    codigo(`const mapa = { triado: 'GMAIL_LABEL_TRIADO', 'spam-ia': 'GMAIL_LABEL_SPAM', pendente: 'GMAIL_LABEL_PENDENTE' };
const linhas = $input.all().map(i => i.json).filter(l => mapa[l.name]).map(l => mapa[l.name] + '=' + l.id);
return [{ json: { copiar_para_scripts_env: linhas.join('\\n'), linhas } }];`),
  );
  wf.sequencia(t, nomes, criar, listar, ids);
  return wf.json();
}
