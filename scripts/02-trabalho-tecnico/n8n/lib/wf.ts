/**
 * Construtor de workflows n8n em TypeScript.
 *
 * Cada fluxo (scripts/02-trabalho-tecnico/n8n/workflows/*.ts) usa esta classe para declarar nós e
 * conexões. O JSON gerado é determinístico (IDs derivados de hash), para que o
 * export versionado só mude quando o fluxo mudar.
 *
 * Placeholders resolvidos na publicação (publicar.ts):
 *   - credenciais: { id: "@@CRED:<chave>", name: "<nome>" }  (ver lib/credenciais.ts)
 *   - workflows:   "@@WF:<codigo>"                            (ver lib/estado.ts)
 *   - configuração:"@@CFG:<VARIAVEL>"                         (lido de scripts/.env)
 */
import { createHash } from 'node:crypto';
import { calcularPosicoes, type Conexoes } from './layout.ts';
import { CREDENCIAIS, type ChaveCredencial } from './credenciais.ts';

export type TipoConexao =
  | 'main'
  | 'ai_languageModel'
  | 'ai_outputParser'
  | 'ai_memory'
  | 'ai_tool';

export interface NoN8n {
  id: string;
  name: string;
  type: string;
  typeVersion: number;
  position: [number, number];
  parameters: Record<string, unknown>;
  credentials?: Record<string, { id: string; name: string }>;
  webhookId?: string;
  retryOnFail?: boolean;
  maxTries?: number;
  waitBetweenTries?: number;
  onError?: 'stopWorkflow' | 'continueRegularOutput' | 'continueErrorOutput';
  alwaysOutputData?: boolean;
  executeOnce?: boolean;
  notes?: string;
  notesInFlow?: boolean;
}

export interface OpcoesNo {
  credenciais?: ChaveCredencial[];
  /** Retry On Fail (padrão P3). */
  retry?: { tentativas?: number; esperaMs?: number } | false;
  /** Comportamento em erro. 'saidaErro' = Continue (using error output). */
  emErro?: 'parar' | 'continuar' | 'saidaErro';
  sempreSaida?: boolean;
  executarUmaVez?: boolean;
  /** Nó que expõe URL de webhook/form (precisa de webhookId estável). */
  webhook?: boolean;
  nota?: string;
}

export interface WorkflowJson {
  name: string;
  nodes: NoN8n[];
  connections: Record<string, Record<string, Array<Array<{ node: string; type: string; index: number }>>>>;
  settings: Record<string, unknown>;
  /** Metadados locais (não enviados à API). */
  _meta: { codigo: string; arquivo: string; ativar: boolean; dependeDe: string[]; usaErrorWorkflow: boolean };
}

/** UUID v4 determinístico a partir de uma semente. */
export function uuidDeterministico(semente: string): string {
  const h = createHash('sha256').update(semente).digest('hex');
  const v = (parseInt(h[16], 16) & 0x3) | 0x8;
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${v.toString(16)}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

export class Workflow {
  private nos: NoN8n[] = [];
  private conexoes: WorkflowJson['connections'] = {};
  private subnos = new Map<string, string>(); // subnó -> nó raiz
  private dependencias = new Set<string>();

  constructor(
    public readonly codigo: string,
    public readonly nome: string,
    private opcoes: { ativar?: boolean; usaErrorWorkflow?: boolean; arquivo?: string } = {},
  ) {}

  /** Adiciona um nó e devolve o nome (usado nas conexões). */
  no(nome: string, tipo: string, versao: number, parametros: Record<string, unknown> = {}, op: OpcoesNo = {}): string {
    if (this.nos.some((n) => n.name === nome)) throw new Error(`[${this.codigo}] nó duplicado: ${nome}`);
    const no: NoN8n = {
      id: uuidDeterministico(`${this.codigo}::${nome}`),
      name: nome,
      type: tipo,
      typeVersion: versao,
      position: [0, 0],
      parameters: parametros,
    };
    if (op.credenciais?.length) {
      no.credentials = {};
      for (const chave of op.credenciais) {
        const c = CREDENCIAIS[chave];
        no.credentials[c.tipo] = { id: `@@CRED:${chave}`, name: c.nome };
      }
    }
    if (op.webhook) no.webhookId = uuidDeterministico(`${this.codigo}::webhook::${nome}`);
    if (op.retry) {
      no.retryOnFail = true;
      no.maxTries = op.retry.tentativas ?? 3;
      no.waitBetweenTries = op.retry.esperaMs ?? 3000;
    }
    if (op.emErro === 'saidaErro') no.onError = 'continueErrorOutput';
    if (op.emErro === 'continuar') no.onError = 'continueRegularOutput';
    if (op.sempreSaida) no.alwaysOutputData = true;
    if (op.executarUmaVez) no.executeOnce = true;
    if (op.nota) {
      no.notes = op.nota;
      no.notesInFlow = true;
    }
    this.nos.push(no);
    return nome;
  }

  /** Conecta a saída `saida` de `de` à entrada `entrada` de `para` (conexão main). */
  liga(de: string, para: string, saida = 0, entrada = 0): this {
    return this.conecta(de, para, 'main', saida, entrada);
  }

  /** Encadeia nós em sequência pela saída 0. */
  sequencia(...nomes: string[]): this {
    for (let i = 0; i < nomes.length - 1; i++) this.liga(nomes[i], nomes[i + 1]);
    return this;
  }

  /** Liga um subnó de IA (modelo, parser, memória, ferramenta) ao nó raiz. */
  sub(subno: string, raiz: string, tipo: Exclude<TipoConexao, 'main'>, indice = 0): this {
    this.subnos.set(subno, raiz);
    return this.conecta(subno, raiz, tipo, 0, indice);
  }

  /** Registra que este workflow chama outro (ordem de publicação). */
  depende(codigo: string): string {
    this.dependencias.add(codigo);
    return `@@WF:${codigo}`;
  }

  private conecta(de: string, para: string, tipo: TipoConexao, saida: number, entrada: number): this {
    for (const n of [de, para]) {
      if (!this.nos.some((x) => x.name === n)) throw new Error(`[${this.codigo}] conexão com nó inexistente: ${n}`);
    }
    const porTipo = (this.conexoes[de] ??= {});
    const saidas = (porTipo[tipo] ??= []);
    while (saidas.length <= saida) saidas.push([]);
    saidas[saida].push({ node: para, type: tipo, index: entrada });
    return this;
  }

  json(): WorkflowJson {
    const nomesMain = this.nos.filter((n) => !this.subnos.has(n.name)).map((n) => n.name);
    const conexoesMain: Conexoes = {};
    for (const [de, porTipo] of Object.entries(this.conexoes)) {
      if (porTipo.main) conexoesMain[de] = { main: porTipo.main };
    }
    const pos = calcularPosicoes(nomesMain, conexoesMain);
    const filhosPorRaiz = new Map<string, number>();
    for (const no of this.nos) {
      const raiz = this.subnos.get(no.name);
      if (raiz) {
        const base = pos.get(raiz) ?? [0, 0];
        const i = filhosPorRaiz.get(raiz) ?? 0;
        filhosPorRaiz.set(raiz, i + 1);
        no.position = [base[0] - 40 + i * 160, base[1] + 220];
      } else {
        no.position = pos.get(no.name) ?? [0, 0];
      }
    }
    const usaErro = this.opcoes.usaErrorWorkflow ?? true;
    const settings: Record<string, unknown> = {
      executionOrder: 'v1',
      timezone: 'America/Sao_Paulo',
      saveManualExecutions: true,
      saveDataErrorExecution: 'all',
      saveDataSuccessExecution: 'all',
      saveExecutionProgress: true,
    };
    if (usaErro) {
      settings.errorWorkflow = '@@WF:F14-A';
      this.dependencias.add('F14-A');
    }
    return {
      name: this.nome,
      nodes: this.nos,
      connections: this.conexoes,
      settings,
      _meta: {
        codigo: this.codigo,
        arquivo: this.opcoes.arquivo ?? `${this.codigo.toLowerCase()}.json`,
        ativar: this.opcoes.ativar ?? true,
        dependeDe: [...this.dependencias].filter((d) => d !== this.codigo),
        usaErrorWorkflow: usaErro,
      },
    };
  }
}

/** Valor de configuração resolvido na publicação a partir de scripts/.env. */
export const cfg = (variavel: string): string => `@@CFG:${variavel}`;
