/**
 * Registro de todos os workflows do projeto, na ordem de publicação
 * (dependências primeiro: SUB-LOG e F14-A são usados por todos).
 */
import type { WorkflowJson } from '../lib/wf.ts';
import { subLog } from './sub-log.ts';
import { f14a } from './f14a.ts';

export const WORKFLOWS: Array<() => WorkflowJson> = [subLog, f14a];
