/**
 * Registro de todos os workflows do projeto, na ordem de publicação
 * (dependências primeiro: SUB-LOG e F14-A são usados por todos).
 */
import type { WorkflowJson } from '../lib/wf.ts';

export const WORKFLOWS: Array<() => WorkflowJson> = [];
