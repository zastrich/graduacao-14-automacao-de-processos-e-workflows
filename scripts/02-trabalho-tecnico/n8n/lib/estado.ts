/**
 * Estado local da implementação (não versionado):
 *   - scripts/02-trabalho-tecnico/n8n/.estado.json      -> IDs dos workflows publicados por código (F01, AV-1...)
 *   - scripts/02-trabalho-tecnico/n8n/.credenciais.json -> IDs das credenciais por chave lógica (gemini, gmail...)
 * Ambos são a base da retomada: os scripts de publicação atualizam em vez de duplicar.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const N8N_SCRIPTS = path.resolve(__dirname, '..');
export const RAIZ = path.resolve(N8N_SCRIPTS, '..', '..', '..');
export const ESTADO_PATH = path.join(N8N_SCRIPTS, '.estado.json');
export const CREDS_PATH = path.join(N8N_SCRIPTS, '.credenciais.json');
export const WORKFLOWS_DIR = path.join(RAIZ, 'n8n', 'workflows');
export const MANIFESTO_PATH = path.join(WORKFLOWS_DIR, 'manifesto.json');
export const ENV_PATH = path.resolve(N8N_SCRIPTS, '..', '..', '.env');

export interface EstadoWorkflow {
  id: string;
  nome: string;
  arquivo: string;
  publicadoEm: string;
  ativo: boolean;
}
export interface Estado {
  workflows: Record<string, EstadoWorkflow>;
}
export interface RefCredencial {
  tipo: string;
  id: string;
  nome: string;
}

function lerJson<T>(caminho: string, padrao: T): T {
  if (!fs.existsSync(caminho)) return padrao;
  const texto = fs.readFileSync(caminho, 'utf8').trim();
  return texto ? (JSON.parse(texto) as T) : padrao;
}

function gravarJson(caminho: string, dados: unknown): void {
  fs.mkdirSync(path.dirname(caminho), { recursive: true });
  fs.writeFileSync(caminho, JSON.stringify(dados, null, 2) + '\n', 'utf8');
}

export const lerEstado = (): Estado => lerJson<Estado>(ESTADO_PATH, { workflows: {} });
export const gravarEstado = (e: Estado): void => gravarJson(ESTADO_PATH, e);

export const lerCredenciais = (): Record<string, RefCredencial> => lerJson(CREDS_PATH, {});
export const gravarCredenciais = (c: Record<string, RefCredencial>): void => gravarJson(CREDS_PATH, c);

/** Manifesto versionado: código -> arquivo e ID na instância local. */
export function atualizarManifesto(codigo: string, arquivo: string, id: string): void {
  const lista = lerJson<Array<{ codigo: string; id: string; arquivo: string }>>(MANIFESTO_PATH, []);
  const i = lista.findIndex((x) => x.codigo === codigo);
  const item = { codigo, id, arquivo };
  if (i >= 0) lista[i] = item;
  else lista.push(item);
  lista.sort((a, b) => a.codigo.localeCompare(b.codigo));
  gravarJson(MANIFESTO_PATH, lista);
}

export { gravarJson, lerJson };
