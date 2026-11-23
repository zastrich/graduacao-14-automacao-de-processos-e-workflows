/**
 * Fábricas de parâmetros dos nós usados nos workflows (n8n 2.43.8).
 * Os formatos seguem as definições tipadas em
 * n8n/instancia/node_modules/<pacote>/dist/node-definitions (ver ver-definicao.ts)
 * e são conferidos por validar.ts com o validador oficial (@n8n/workflow-sdk).
 */
import { uuidDeterministico, type OpcoesNo, type Workflow } from './wf.ts';

// ---------------------------------------------------------------- tipos e versões
export const T = {
  formTrigger: ['n8n-nodes-base.formTrigger', 2.6],
  form: ['n8n-nodes-base.form', 2.5],
  gmailTrigger: ['n8n-nodes-base.gmailTrigger', 1.4],
  gmail: ['n8n-nodes-base.gmail', 2.2],
  telegram: ['n8n-nodes-base.telegram', 1.2],
  discord: ['n8n-nodes-base.discord', 2],
  postgres: ['n8n-nodes-base.postgres', 2.6],
  http: ['n8n-nodes-base.httpRequest', 4.2],
  set: ['n8n-nodes-base.set', 3.4],
  if: ['n8n-nodes-base.if', 2.3],
  switch: ['n8n-nodes-base.switch', 3.4],
  filter: ['n8n-nodes-base.filter', 2.3],
  code: ['n8n-nodes-base.code', 2],
  schedule: ['n8n-nodes-base.scheduleTrigger', 1.2],
  manual: ['n8n-nodes-base.manualTrigger', 1],
  errorTrigger: ['n8n-nodes-base.errorTrigger', 1],
  execWf: ['n8n-nodes-base.executeWorkflow', 1.3],
  execWfTrigger: ['n8n-nodes-base.executeWorkflowTrigger', 1.1],
  sheets: ['n8n-nodes-base.googleSheets', 4.5],
  drive: ['n8n-nodes-base.googleDrive', 3],
  trello: ['n8n-nodes-base.trello', 1],
  crypto: ['n8n-nodes-base.crypto', 1],
  removeDup: ['n8n-nodes-base.removeDuplicates', 2],
  aggregate: ['n8n-nodes-base.aggregate', 1],
  splitOut: ['n8n-nodes-base.splitOut', 1],
  merge: ['n8n-nodes-base.merge', 3.2],
  convertToFile: ['n8n-nodes-base.convertToFile', 1.1],
  n8n: ['n8n-nodes-base.n8n', 1],
  noOp: ['n8n-nodes-base.noOp', 1],
  chainLlm: ['@n8n/n8n-nodes-langchain.chainLlm', 1.9],
  parser: ['@n8n/n8n-nodes-langchain.outputParserStructured', 1.3],
  gemini: ['@n8n/n8n-nodes-langchain.lmChatGoogleGemini', 1.2],
  groq: ['@n8n/n8n-nodes-langchain.lmChatGroq', 1],
  sentiment: ['@n8n/n8n-nodes-langchain.sentimentAnalysis', 1.1],
  extractor: ['@n8n/n8n-nodes-langchain.informationExtractor', 1.2],
  geminiApp: ['@n8n/n8n-nodes-langchain.googleGemini', 1.2],
} as const satisfies Record<string, readonly [string, number]>;

export type ChaveTipo = keyof typeof T;

/** Adiciona um nó usando o catálogo de tipos acima. */
export function add(wf: Workflow, nome: string, tipo: ChaveTipo, params: Record<string, unknown>, op: OpcoesNo = {}): string {
  const [t, v] = T[tipo];
  return wf.no(nome, t, v, params, op);
}

// ---------------------------------------------------------------- modelos de IA
export const MODELO_LITE = 'models/gemini-3.5-flash-lite';
// gemini-3.8-flash respondia 503 (indisponível) de forma persistente nos testes reais; o 3.5-flash é estável.
export const MODELO_FLASH = 'models/gemini-3.5-flash';
export const MODELO_GROQ = 'openai/gpt-oss-20b';

/** Opções padrão de retry para chamadas externas (P3). */
export const RETRY = { tentativas: 3, esperaMs: 3000 } as const;
export const RETRY_IA = { tentativas: 3, esperaMs: 5000 } as const;

// ---------------------------------------------------------------- condições
type Op =
  | ['string', 'equals' | 'notEquals' | 'contains' | 'notContains' | 'regex' | 'startsWith']
  | ['string', 'empty' | 'notEmpty' | 'exists' | 'notExists']
  | ['number', 'equals' | 'gt' | 'gte' | 'lt' | 'lte']
  | ['boolean', 'true' | 'false']
  | ['array', 'empty' | 'notEmpty' | 'lengthGt'];

const UNARIAS = new Set(['empty', 'notEmpty', 'exists', 'notExists', 'true', 'false']);

export interface Condicao {
  esquerda: string;
  op: Op;
  direita?: string | number | boolean;
}

export function filtro(condicoes: Condicao[], combinador: 'and' | 'or' = 'and', semente = 'f'): Record<string, unknown> {
  return {
    options: { caseSensitive: false, leftValue: '', typeValidation: 'loose' },
    conditions: condicoes.map((c, i) => {
      const unaria = UNARIAS.has(c.op[1]);
      return {
        id: uuidDeterministico(`${semente}:${i}:${c.esquerda}`),
        leftValue: c.esquerda,
        rightValue: unaria ? '' : (c.direita ?? ''),
        operator: unaria ? { type: c.op[0], operation: c.op[1], singleValue: true } : { type: c.op[0], operation: c.op[1] },
      };
    }),
    combinator: combinador,
  };
}

/** Parâmetros de um If com uma ou mais condições. */
export function seCondicao(condicoes: Condicao[], combinador: 'and' | 'or' = 'and', semente = 'if'): Record<string, unknown> {
  return { conditions: filtro(condicoes, combinador, semente), looseTypeValidation: true, options: {} };
}

/** If simples: expressão booleana verdadeira. */
export function seVerdadeiro(expr: string, semente = 'if'): Record<string, unknown> {
  return seCondicao([{ esquerda: expr, op: ['boolean', 'true'] }], 'and', semente);
}

/**
 * Switch por valor de um campo: uma saída nomeada por valor + saída extra "outros".
 * A ordem das saídas é a ordem de `valores`; a última (índice valores.length) é o fallback.
 */
export function switchPorValor(expr: string, valores: string[], semente = 'sw'): Record<string, unknown> {
  return {
    mode: 'rules',
    rules: {
      values: valores.map((v, i) => ({
        conditions: filtro([{ esquerda: expr, op: ['string', 'equals'], direita: v }], 'and', `${semente}:${i}`),
        renameOutput: true,
        outputKey: v,
      })),
    },
    looseTypeValidation: true,
    options: { fallbackOutput: 'extra', renameFallbackOutput: 'outros' },
  };
}

// ---------------------------------------------------------------- dados
export type ValorSet = string | number | boolean | { v: string; t: 'object' | 'array' | 'number' | 'boolean' | 'string' };

export function definir(campos: Record<string, ValorSet>, manterOutros = false, semente = 'set'): Record<string, unknown> {
  return {
    mode: 'manual',
    assignments: {
      assignments: Object.entries(campos).map(([nome, valor], i) => {
        const tipado = typeof valor === 'object';
        return {
          id: uuidDeterministico(`${semente}:${i}:${nome}`),
          name: nome,
          value: tipado ? valor.v : valor,
          type: tipado ? valor.t : typeof valor === 'number' ? 'number' : typeof valor === 'boolean' ? 'boolean' : 'string',
        };
      }),
    },
    includeOtherFields: manterOutros,
    options: {},
  };
}

export function codigo(js: string, porItem = false): Record<string, unknown> {
  return { mode: porItem ? 'runOnceForEachItem' : 'runOnceForAllItems', language: 'javaScript', jsCode: js };
}

// ---------------------------------------------------------------- formulários
export interface CampoForm {
  rotulo: string;
  tipo?: 'text' | 'textarea' | 'email' | 'number' | 'date' | 'dropdown' | 'radio' | 'checkbox' | 'file' | 'html' | 'hiddenField' | 'password';
  obrigatorio?: boolean;
  opcoes?: string[];
  placeholder?: string;
  aceitar?: string;
  html?: string;
  nome?: string;
  valor?: string;
}

function campoParaN8n(c: CampoForm): Record<string, unknown> {
  const tipo = c.tipo ?? 'text';
  const f: Record<string, unknown> = { fieldType: tipo };
  if (tipo === 'hiddenField') {
    f.fieldName = c.nome ?? c.rotulo;
    if (c.valor !== undefined) f.fieldValue = c.valor;
  } else if (tipo === 'html') {
    f.html = c.html ?? '';
    if (c.nome) f.elementName = c.nome;
  } else {
    f.fieldLabel = c.rotulo;
  }
  if (c.obrigatorio) f.requiredField = true;
  if (c.placeholder && ['text', 'textarea', 'email', 'number', 'password'].includes(tipo)) f.placeholder = c.placeholder;
  if (c.opcoes && ['dropdown', 'radio', 'checkbox'].includes(tipo)) f.fieldOptions = { values: c.opcoes.map((o) => ({ option: o })) };
  if (tipo === 'file') {
    f.multipleFiles = false;
    if (c.aceitar) f.acceptFileTypes = c.aceitar;
  }
  return f;
}

/**
 * Form Trigger. O "Respond When" fica no padrão: as páginas seguintes e a página
 * final são nós Form (operation page/completion), como nos fluxos do trabalho anterior.
 */
export function formInicio(titulo: string, descricao: string, caminho: string, campos: CampoForm[], botao = 'Enviar'): Record<string, unknown> {
  return {
    authentication: 'none',
    formTitle: titulo,
    formDescription: descricao,
    formFields: { values: campos.map(campoParaN8n) },
    options: { path: caminho, buttonLabel: botao, appendAttribution: false, useWorkflowTimezone: true, ignoreBots: true },
  };
}

/** Página intermediária com campos definidos por expressão JSON (opções dinâmicas). */
export function formPaginaJson(titulo: string, descricao: string, jsonExpr: string, botao = 'Confirmar'): Record<string, unknown> {
  return {
    operation: 'page',
    defineForm: 'json',
    jsonOutput: jsonExpr,
    options: { formTitle: titulo, formDescription: descricao, buttonLabel: botao, appendAttribution: false },
  };
}

export function formPagina(titulo: string, descricao: string, campos: CampoForm[], botao = 'Confirmar'): Record<string, unknown> {
  return {
    operation: 'page',
    defineForm: 'fields',
    formFields: { values: campos.map(campoParaN8n) },
    options: { formTitle: titulo, formDescription: descricao, buttonLabel: botao, appendAttribution: false },
  };
}

export function formFimTexto(titulo: string, mensagem: string): Record<string, unknown> {
  return { operation: 'completion', respondWith: 'text', completionTitle: titulo, completionMessage: mensagem, options: {} };
}

export function formFimArquivo(titulo: string, mensagem: string, campoBinario = 'data'): Record<string, unknown> {
  return { operation: 'completion', respondWith: 'returnBinary', completionTitle: titulo, completionMessage: mensagem, inputDataFieldName: campoBinario, options: {} };
}

// ---------------------------------------------------------------- IA
export function chain(prompt: string, sistema: string, op: { parser?: boolean; reserva?: boolean } = {}): Record<string, unknown> {
  return {
    promptType: 'define',
    text: prompt,
    hasOutputParser: op.parser ?? true,
    needsFallback: op.reserva ?? false,
    messages: { messageValues: [{ type: 'SystemMessagePromptTemplate', message: sistema }] },
  };
}

export function modeloGemini(modelo: string = MODELO_LITE, temperatura = 0.2, maxTokens = 4096): Record<string, unknown> {
  return { modelName: modelo, options: { temperature: temperatura, maxOutputTokens: maxTokens } };
}

export function modeloGroq(temperatura = 0.2): Record<string, unknown> {
  return { model: MODELO_GROQ, options: { temperature: temperatura, maxTokensToSample: 2048 } };
}

/**
 * Converte o exemplo de saída em JSON Schema onde todo campo é obrigatório mas aceita `null`.
 * O modo "fromJson" do n8n infere tipos estritos (produto: string) e rejeita a saída comum
 * dos modelos com `null`, o que derrubava a classificação (visto no teste real do F01).
 */
export function schemaTolerante(exemplo: unknown): Record<string, unknown> {
  const tipo = (v: unknown): Record<string, unknown> => {
    if (v === null || v === undefined) return { type: ['string', 'null'] };
    if (Array.isArray(v)) return { type: ['array', 'null'], items: v.length ? tipo(v[0]) : {} };
    if (typeof v === 'object') {
      const props = Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, tipo(x)]));
      return { type: ['object', 'null'], properties: props, required: Object.keys(props) };
    }
    return { type: [typeof v === 'number' ? 'number' : typeof v === 'boolean' ? 'boolean' : 'string', 'null'] };
  };
  const raiz = tipo(exemplo);
  return { ...raiz, type: 'object' };
}

export function parserJson(exemplo: unknown): Record<string, unknown> {
  return { schemaType: 'manual', inputSchema: JSON.stringify(schemaTolerante(exemplo), null, 2) };
}

/**
 * Adiciona uma cadeia LLM completa: Basic LLM Chain + modelo Gemini principal +
 * modelo de reserva (Gemini ou Groq) + Structured Output Parser.
 * Retorna o nome do nó da cadeia.
 */
export function cadeiaIA(
  wf: Workflow,
  nome: string,
  cfg: {
    prompt: string;
    sistema: string;
    exemploSaida?: unknown;
    modelo?: string;
    reserva?: 'gemini' | 'groq' | 'nenhuma';
    temperatura?: number;
    maxTokens?: number;
    /** false = erro segue pela saída normal (1 item de entrada = 1 de saída, mantém o pareamento em lotes). */
    erroNaSaida?: boolean;
  },
): string {
  const reserva = cfg.reserva ?? 'gemini';
  const temParser = cfg.exemploSaida !== undefined;
  add(wf, nome, 'chainLlm', chain(cfg.prompt, cfg.sistema, { parser: temParser, reserva: reserva !== 'nenhuma' }), {
    retry: RETRY_IA,
    emErro: cfg.erroNaSaida === false ? 'continuar' : 'saidaErro',
  });
  const principal = cfg.modelo ?? MODELO_LITE;
  const mPrin = add(wf, `${nome} · Gemini`, 'gemini', modeloGemini(principal, cfg.temperatura ?? 0.2, cfg.maxTokens), { credenciais: ['gemini'] });
  wf.sub(mPrin, nome, 'ai_languageModel', 0);
  if (reserva === 'gemini') {
    const outro = principal === MODELO_LITE ? MODELO_FLASH : MODELO_LITE;
    const mRes = add(wf, `${nome} · Gemini reserva`, 'gemini', modeloGemini(outro, cfg.temperatura ?? 0.2, cfg.maxTokens), { credenciais: ['gemini'] });
    wf.sub(mRes, nome, 'ai_languageModel', 1);
  } else if (reserva === 'groq') {
    const mRes = add(wf, `${nome} · Groq reserva`, 'groq', modeloGroq(cfg.temperatura ?? 0.2), { credenciais: ['groq'] });
    wf.sub(mRes, nome, 'ai_languageModel', 1);
  }
  if (temParser) {
    const p = add(wf, `${nome} · Formato`, 'parser', parserJson(cfg.exemploSaida));
    wf.sub(p, nome, 'ai_outputParser');
  }
  return nome;
}

// ---------------------------------------------------------------- Google
export const rlId = (valor: string) => ({ __rl: true, mode: 'id', value: valor });
export const rlNome = (valor: string) => ({ __rl: true, mode: 'name', value: valor });

export function gmailEnviar(para: string, assunto: string, html: string, anexo?: string): Record<string, unknown> {
  const options: Record<string, unknown> = { appendAttribution: false };
  if (anexo) options.attachmentsUi = { attachmentsBinary: [{ property: anexo }] };
  return { resource: 'message', operation: 'send', sendTo: para, subject: assunto, emailType: 'html', message: html, options };
}

export function gmailResponder(idMensagem: string, html: string): Record<string, unknown> {
  return { resource: 'message', operation: 'reply', messageId: idMensagem, emailType: 'html', message: html, options: { appendAttribution: false } };
}

export function gmailRotular(idMensagem: string, rotulos: string[]): Record<string, unknown> {
  return { resource: 'message', operation: 'addLabels', messageId: idMensagem, labelIds: rotulos };
}

export function gmailAprovacao(para: string, assunto: string, html: string, horas: number): Record<string, unknown> {
  return {
    resource: 'message',
    operation: 'sendAndWait',
    sendTo: para,
    subject: assunto,
    message: html,
    responseType: 'approval',
    approvalOptions: { values: { approvalType: 'double', approveLabel: 'Aprovar', disapproveLabel: 'Reprovar' } },
    options: { appendAttribution: false, limitWaitTime: { values: { limitType: 'afterTimeInterval', resumeAmount: horas, resumeUnit: 'hours' } } },
  };
}

/** Lê uma aba (valores formatados como na tela); `filtro` = [coluna, valor ou expressão]. */
export function sheetsLer(planilha: string, aba: string, filtro?: [string, string]): Record<string, unknown> {
  const p: Record<string, unknown> = {
    resource: 'sheet',
    operation: 'read',
    documentId: rlId(planilha),
    sheetName: rlNome(aba),
    options: { outputFormatting: { values: { general: 'FORMATTED_VALUE', date: 'FORMATTED_STRING' } } },
  };
  if (filtro) p.filtersUI = { values: [{ lookupColumn: filtro[0], lookupValue: filtro[1] }] };
  return p;
}

export function sheetsAnexar(planilha: string, aba: string): Record<string, unknown> {
  return {
    resource: 'sheet',
    operation: 'append',
    documentId: rlId(planilha),
    sheetName: rlNome(aba),
    columns: { mappingMode: 'autoMapInputData', value: {}, matchingColumns: [], schema: [] },
    options: { useAppend: true }, // API de append (atômica): evita linhas sobrescritas em gravações simultâneas
  };
}

// ---------------------------------------------------------------- comunicação
export function telegramMsg(chat: string, texto: string): Record<string, unknown> {
  return { resource: 'message', operation: 'sendMessage', chatId: chat, text: texto, additionalFields: { appendAttribution: false, parse_mode: 'HTML' } };
}

export function telegramAprovacao(chat: string, texto: string, horas: number): Record<string, unknown> {
  return {
    resource: 'message',
    operation: 'sendAndWait',
    chatId: chat,
    message: texto,
    responseType: 'approval',
    approvalOptions: { values: { approvalType: 'double', approveLabel: '✅ Aprovar', disapproveLabel: '❌ Reprovar' } },
    options: { appendAttribution: false, limitWaitTime: { values: { limitType: 'afterTimeInterval', resumeAmount: horas, resumeUnit: 'hours' } } },
  };
}

export function discordMsg(conteudo: string): Record<string, unknown> {
  // Com autenticação por webhook o recurso fica oculto e a operação é "sendLegacy"
  // (ver n8n-nodes-base/dist/nodes/Discord/v2/actions/webhook).
  return { authentication: 'webhook', operation: 'sendLegacy', content: conteudo, options: { username: 'Automações n8n' } };
}

// ---------------------------------------------------------------- banco e HTTP
export function sql(consulta: string, parametros?: string): Record<string, unknown> {
  const options: Record<string, unknown> = {};
  if (parametros) options.queryReplacement = parametros;
  return { operation: 'executeQuery', query: consulta, options };
}

export interface OpHttp {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  /** Tipo de credencial predefinida (ex.: notionApi, trelloApi). */
  credPredefinida?: string;
  /** Tipo de credencial genérica (ex.: httpQueryAuth). */
  credGenerica?: string;
  corpoJson?: string;
  cabecalhos?: Record<string, string>;
  consulta?: Record<string, string>;
  timeoutMs?: number;
  respostaCompleta?: boolean;
}

export function http(o: OpHttp): Record<string, unknown> {
  const p: Record<string, unknown> = { method: o.metodo ?? 'GET', url: o.url };
  if (o.credPredefinida) {
    p.authentication = 'predefinedCredentialType';
    p.nodeCredentialType = o.credPredefinida;
  } else if (o.credGenerica) {
    p.authentication = 'genericCredentialType';
    p.genericAuthType = o.credGenerica;
  } else p.authentication = 'none';
  if (o.consulta) {
    p.sendQuery = true;
    p.queryParameters = { parameters: Object.entries(o.consulta).map(([name, value]) => ({ name, value })) };
  }
  if (o.cabecalhos) {
    p.sendHeaders = true;
    p.headerParameters = { parameters: Object.entries(o.cabecalhos).map(([name, value]) => ({ name, value })) };
  }
  if (o.corpoJson) {
    p.sendBody = true;
    p.specifyBody = 'json';
    p.jsonBody = o.corpoJson;
  }
  const options: Record<string, unknown> = { timeout: o.timeoutMs ?? 30000 };
  options.redirect = { redirect: { followRedirects: true, maxRedirects: 5 } };
  if (o.respostaCompleta) options.response = { response: { fullResponse: true, neverError: true } };
  p.options = options;
  return p;
}

// ---------------------------------------------------------------- sub-workflows
export function executarWorkflow(idExpr: string, esperar = true): Record<string, unknown> {
  return {
    source: 'database',
    workflowId: { __rl: true, mode: 'id', value: idExpr },
    mode: 'once',
    options: { waitForSubWorkflow: esperar },
  };
}

/**
 * Chamada ao app da Web do Apps Script da Agenda Voluntária.
 * O token vai na query (?token=) pela credencial Query Auth "appsScript".
 * `corpo` é uma expressão JS de objeto, ex.: "{ atividade_id: $json.id }".
 */
export function appsScript(acao: string, corpo = '{}', timeoutMs = 30000): Record<string, unknown> {
  return http({
    metodo: 'POST',
    url: '@@CFG:APPS_SCRIPT_URL',
    credGenerica: 'httpQueryAuth',
    corpoJson: `={{ JSON.stringify(Object.assign({ acao: '${acao}' }, ${corpo})) }}`,
    timeoutMs,
  });
}

export function agendar(cron: string): Record<string, unknown> {
  return { rule: { interval: [{ field: 'cronExpression', expression: cron }] } };
}
