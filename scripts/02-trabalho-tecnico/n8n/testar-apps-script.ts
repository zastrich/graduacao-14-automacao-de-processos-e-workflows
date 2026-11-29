/**
 * Testa o app da Web do Apps Script da Agenda Voluntária (APPS_SCRIPT_URL + APPS_SCRIPT_TOKEN).
 * Confirma que o POST com redirecionamento 302 do Apps Script é seguido e devolve JSON.
 *
 * Uso: tsx testar-apps-script.ts            → ping
 *      tsx testar-apps-script.ts grade 4    → gera a grade das próximas 4 semanas
 */
import { lerEnv, obrigatorio } from './lib/env.ts';
import { ENV_PATH } from './lib/estado.ts';

const env = lerEnv(ENV_PATH);
const url = obrigatorio(env, 'APPS_SCRIPT_URL', 'URL do app da Web (termina em /exec).');
const token = obrigatorio(env, 'APPS_SCRIPT_TOKEN', 'Mesmo valor de API_TOKEN nas Propriedades do script.');

async function chamar(corpo: Record<string, unknown>): Promise<unknown> {
  const r = await fetch(`${url}?token=${encodeURIComponent(token)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corpo),
    redirect: 'follow',
  });
  const texto = await r.text();
  try {
    return JSON.parse(texto);
  } catch {
    throw new Error(`Resposta não é JSON (HTTP ${r.status}). Confira se a implantação permite "Qualquer pessoa". Início: ${texto.slice(0, 200)}`);
  }
}

const [acao, arg] = process.argv.slice(2);
const corpo = acao === 'grade' ? { acao: 'gerarGrade', semanas: Number(arg ?? 4) } : { acao: 'ping' };
const r = await chamar(corpo);
console.log(JSON.stringify(r, null, 2));
if (!(r as { ok?: boolean }).ok) process.exit(1);
