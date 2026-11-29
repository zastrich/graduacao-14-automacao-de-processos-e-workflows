/**
 * Publica (cria ou atualiza) os workflows na instância local via Public API.
 *
 * - Resolve @@CRED:<chave> com scripts/02-trabalho-tecnico/n8n/.credenciais.json (criado por criar-credenciais.ts);
 * - resolve @@WF:<codigo> com scripts/02-trabalho-tecnico/n8n/.estado.json (workflows já publicados);
 * - resolve @@CFG:<VAR> com scripts/.env (IDs de planilhas, listas, chats etc.);
 * - atualiza o mesmo workflow em vez de duplicar (idempotente) e ativa os que têm gatilho.
 *
 * Uso:
 *   tsx publicar.ts                 # todos, na ordem de dependência
 *   tsx publicar.ts F01 AV-1        # só os códigos informados (dependências precisam existir)
 *   tsx publicar.ts --verificar     # só mostra o que falta (credenciais, variáveis), sem chamar a API
 *   tsx publicar.ts --sem-ativar    # cria/atualiza sem ativar
 */
import { criarCliente, ErroApi } from './lib/api.ts';
import { lerEnv } from './lib/env.ts';
import { atualizarManifesto, ENV_PATH, lerCredenciais, lerEstado, gravarEstado } from './lib/estado.ts';
import type { WorkflowJson } from './lib/wf.ts';
import { gerarTodos } from './gerar.ts';

const args = process.argv.slice(2);
const verificar = args.includes('--verificar');
const semAtivar = args.includes('--sem-ativar');
const codigos = args.filter((a) => !a.startsWith('--'));

const SETTINGS_PERMITIDOS = [
  'saveExecutionProgress',
  'saveManualExecutions',
  'saveDataErrorExecution',
  'saveDataSuccessExecution',
  'executionTimeout',
  'errorWorkflow',
  'timezone',
  'executionOrder',
  'callerPolicy',
];

export interface Pendencias {
  credenciais: Set<string>;
  variaveis: Set<string>;
  workflows: Set<string>;
}

/** Substitui os placeholders; acumula o que não pôde ser resolvido. */
export function resolver(
  wf: WorkflowJson,
  creds: Record<string, { id: string }>,
  ids: Record<string, string>,
  env: Record<string, string>,
  p: Pendencias,
): Record<string, unknown> {
  const { _meta, ...resto } = wf;
  void _meta;
  // Groq é reserva opcional: sem a credencial, o modelo de reserva vira o Gemini Flash-Lite.
  if (!creds.groq?.id) {
    resto.nodes = resto.nodes.map((n) =>
      n.type === '@n8n/n8n-nodes-langchain.lmChatGroq'
        ? {
            ...n,
            type: '@n8n/n8n-nodes-langchain.lmChatGoogleGemini',
            typeVersion: 1.2,
            parameters: { modelName: 'models/gemini-3.5-flash-lite', options: { temperature: 0.2, maxOutputTokens: 2048 } },
            credentials: { googlePalmApi: { id: '@@CRED:gemini', name: 'Gemini (faturamento)' } },
          }
        : n,
    );
  }
  const texto = JSON.stringify(resto)
    .replace(/@@CRED:([a-zA-Z0-9]+)/g, (_m, k: string) => {
      if (creds[k]?.id) return creds[k].id;
      p.credenciais.add(k);
      return `PENDENTE-${k}`;
    })
    .replace(/@@WF:([A-Z0-9-]+)/g, (_m, c: string) => {
      if (ids[c]) return ids[c];
      p.workflows.add(c);
      return `PENDENTE-${c}`;
    })
    .replace(/@@CFG:([A-Z0-9_]+)/g, (_m, v: string) => {
      const valor = (env[v] ?? '').trim();
      if (valor) return JSON.stringify(valor).slice(1, -1);
      p.variaveis.add(v);
      return `PENDENTE-${v}`;
    });
  const json = JSON.parse(texto);
  json.settings = Object.fromEntries(Object.entries(json.settings ?? {}).filter(([k]) => SETTINGS_PERMITIDOS.includes(k)));
  return json;
}

const temGatilhoAtivavel = (wf: WorkflowJson) =>
  wf.nodes.some((n) =>
    ['formTrigger', 'gmailTrigger', 'scheduleTrigger', 'errorTrigger', 'webhook', 'telegramTrigger'].some((t) => n.type.endsWith(`.${t}`)),
  );

async function main(): Promise<void> {
  const env = lerEnv(ENV_PATH);
  const creds = lerCredenciais();
  const estado = lerEstado();
  const todos = gerarTodos();
  const alvo = codigos.length ? todos.filter((w) => codigos.includes(w._meta.codigo)) : todos;
  if (codigos.length && alvo.length !== codigos.length) {
    const desconhecidos = codigos.filter((c) => !todos.some((w) => w._meta.codigo === c));
    console.error(`Códigos desconhecidos: ${desconhecidos.join(', ')}`);
    process.exit(1);
  }

  if (verificar) {
    let ok = true;
    for (const wf of alvo) {
      const p: Pendencias = { credenciais: new Set(), variaveis: new Set(), workflows: new Set() };
      const ids = Object.fromEntries(Object.entries(estado.workflows).map(([k, v]) => [k, v.id]));
      // na verificação, workflows do próprio lote contam como "serão publicados"
      for (const w of alvo) ids[w._meta.codigo] ??= 'a-publicar';
      resolver(wf, creds, ids, env, p);
      const falta = [
        p.credenciais.size ? `credenciais: ${[...p.credenciais].join(', ')}` : '',
        p.variaveis.size ? `variáveis no .env: ${[...p.variaveis].join(', ')}` : '',
        p.workflows.size ? `workflows: ${[...p.workflows].join(', ')}` : '',
      ].filter(Boolean);
      console.log(`${falta.length ? '✖' : '✔'} ${wf._meta.codigo.padEnd(8)} ${falta.join(' | ') || 'pronto para publicar'}`);
      if (falta.length) ok = false;
    }
    process.exit(ok ? 0 : 1);
  }

  const cliente = criarCliente();
  for (const wf of alvo) {
    const codigo = wf._meta.codigo;
    const ids = Object.fromEntries(Object.entries(estado.workflows).map(([k, v]) => [k, v.id]));
    const p: Pendencias = { credenciais: new Set(), variaveis: new Set(), workflows: new Set() };
    const corpo = resolver(wf, creds, ids, env, p);
    if (p.credenciais.size || p.variaveis.size || p.workflows.size) {
      console.log(`✖ ${codigo}: pendências — credenciais [${[...p.credenciais]}] variáveis [${[...p.variaveis]}] workflows [${[...p.workflows]}]`);
      console.log('  Rode `npm run n8n:credenciais`, preencha scripts/.env e publique as dependências antes.');
      continue;
    }
    let id: string | undefined = estado.workflows[codigo]?.id;
    try {
      if (id) {
        try {
          await cliente.request(`/workflows/${id}`, { method: 'PUT', body: JSON.stringify(corpo) });
        } catch (e) {
          if (e instanceof ErroApi && e.status === 404) id = undefined;
          else throw e;
        }
      }
      if (!id) {
        const r = await cliente.request<{ id: string }>('/workflows', { method: 'POST', body: JSON.stringify(corpo) });
        id = r.id;
      }
      let ativo = false;
      if (!semAtivar && wf._meta.ativar && temGatilhoAtivavel(wf)) {
        try {
          await cliente.request(`/workflows/${id}/activate`, { method: 'POST' });
          ativo = true;
        } catch (e) {
          const corpoErro = (e as { corpo?: string }).corpo ?? '';
          console.log(`  ⚠ ${codigo}: criado, mas não ativou (${(e as Error).message}) ${corpoErro.slice(0, 200)}`);
        }
      }
      estado.workflows[codigo] = { id, nome: wf.name, arquivo: wf._meta.arquivo, publicadoEm: new Date().toISOString(), ativo };
      gravarEstado(estado);
      atualizarManifesto(codigo, wf._meta.arquivo, id);
      console.log(`✔ ${codigo.padEnd(8)} id ${id}${ativo ? ' (ativo)' : ''}  ${wf.name}`);
    } catch (e) {
      const corpoErro = (e as { corpo?: string }).corpo ?? '';
      console.log(`✖ ${codigo}: ${(e as Error).message} ${corpoErro.slice(0, 400)}`);
    }
  }
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('publicar.ts')) main();
