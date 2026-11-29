/**
 * Registro de todos os workflows do projeto, na ordem de publicação
 * (dependências primeiro: SUB-LOG e F14-A são usados por todos).
 */
import type { WorkflowJson } from '../lib/wf.ts';
import { subLog } from './sub-log.ts';
import { f14a } from './f14a.ts';
import { setupGmail } from './setup-gmail.ts';
import { f01 } from './f01.ts';
import { f07, f07Sla } from './f07.ts';
import { f06 } from './f06.ts';
import { av1r } from './av1r.ts';
import { av1 } from './av1.ts';
import { av2 } from './av2.ts';
import { av3 } from './av3.ts';
import { av4 } from './av4.ts';
import { f14b } from './f14b.ts';

export const WORKFLOWS: Array<() => WorkflowJson> = [subLog, f14a, setupGmail, f01, f07, f07Sla, f06, av1r, av1, av2, av3, av4, f14b];
