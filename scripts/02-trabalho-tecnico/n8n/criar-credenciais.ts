/**
 * Cria na instância local as credenciais do catálogo (lib/credenciais.ts) a partir de scripts/.env
 * e grava os IDs em scripts/02-trabalho-tecnico/n8n/.credenciais.json (não versionado).
 *
 * - Credenciais já registradas no mapa são mantidas (use --recriar <chave> para substituir).
 * - Credenciais que vieram na base copiada do trabalho anterior (Gmail, Sheets, Drive, Trello,
 *   n8n API) são reaproveitadas automaticamente se o mapa antigo for importado com --importar-anterior.
 * - OAuth2 do Google: a credencial é criada com client id/secret; falta clicar em
 *   "Sign in with Google" na interface do n8n (Credentials → abrir → Connect).
 *
 * Uso:
 *   tsx criar-credenciais.ts                    # cria as que faltam e têm variáveis preenchidas
 *   tsx criar-credenciais.ts --status           # mostra o que existe e o que falta
 *   tsx criar-credenciais.ts --recriar gemini   # apaga e recria uma credencial
 *   tsx criar-credenciais.ts --importar-anterior <caminho/.credenciais.json>
 */
import fs from 'node:fs';
import { criarCliente } from './lib/api.ts';
import { CREDENCIAIS, type ChaveCredencial } from './lib/credenciais.ts';
import { lerEnv } from './lib/env.ts';
import { ENV_PATH, gravarCredenciais, lerCredenciais } from './lib/estado.ts';

const args = process.argv.slice(2);
const env = lerEnv(ENV_PATH);
const mapa = lerCredenciais();

function status(): void {
  for (const [chave, def] of Object.entries(CREDENCIAIS) as Array<[ChaveCredencial, (typeof CREDENCIAIS)[ChaveCredencial]]>) {
    const reg = mapa[chave];
    const dados = def.dados(env);
    const situacao = reg ? `✔ id ${reg.id}${def.oauth ? ' (confirme o OAuth na interface)' : ''}` : dados ? '… pronta para criar' : `✖ falta no .env: ${def.variaveis.join(', ')}`;
    console.log(`${chave.padEnd(11)} ${def.tipo.padEnd(22)} ${situacao}`);
  }
}

if (args[0] === '--status') {
  status();
  process.exit(0);
}

if (args[0] === '--importar-anterior') {
  const caminho = args[1];
  if (!caminho || !fs.existsSync(caminho)) {
    console.error('Informe o caminho do .credenciais.json do trabalho anterior.');
    process.exit(1);
  }
  const antigo = JSON.parse(fs.readFileSync(caminho, 'utf8')) as Record<string, { id: string; name: string } | unknown>;
  for (const [chave, def] of Object.entries(CREDENCIAIS) as Array<[ChaveCredencial, (typeof CREDENCIAIS)[ChaveCredencial]]>) {
    const ref = antigo[def.tipo] as { id: string; name: string } | undefined;
    if (def.nomeAnterior && ref?.id && !mapa[chave]) {
      mapa[chave] = { tipo: def.tipo, id: ref.id, nome: ref.name };
      console.log(`importada ${chave} → ${ref.name} (${ref.id})`);
    }
  }
  gravarCredenciais(mapa);
  process.exit(0);
}

const cliente = criarCliente();
const recriar = args[0] === '--recriar' ? args[1] : undefined;

for (const [chave, def] of Object.entries(CREDENCIAIS) as Array<[ChaveCredencial, (typeof CREDENCIAIS)[ChaveCredencial]]>) {
  if (mapa[chave] && chave !== recriar) continue;
  const dados = def.dados(env);
  if (!dados) {
    console.log(`– ${chave}: pulada (falta ${def.variaveis.join(', ')} em scripts/.env)`);
    continue;
  }
  if (mapa[chave] && chave === recriar) {
    try {
      await cliente.request(`/credentials/${mapa[chave].id}`, { method: 'DELETE' });
    } catch {
      /* já não existia */
    }
    delete mapa[chave];
  }
  try {
    const r = await cliente.request<{ id: string }>('/credentials', {
      method: 'POST',
      body: JSON.stringify({ name: def.nome, type: def.tipo, data: dados }),
    });
    mapa[chave] = { tipo: def.tipo, id: r.id, nome: def.nome };
    gravarCredenciais(mapa);
    console.log(`✔ ${chave}: "${def.nome}" (${def.tipo}) id ${r.id}${def.oauth ? ' → falta autorizar o OAuth na interface' : ''}`);
  } catch (e) {
    const corpo = (e as { corpo?: string }).corpo ?? '';
    console.log(`✖ ${chave}: ${(e as Error).message} ${corpo.slice(0, 200)}`);
  }
}
status();
