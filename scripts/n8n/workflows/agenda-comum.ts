/** Constantes compartilhadas pelos fluxos da Agenda Voluntária. */
import { cfg } from '../lib/wf.ts';

export const R = ['agenda.ts'];
export const PLANILHA = cfg('SHEET_AGENDA_ID');
export const URL_ENCERRAR = `${cfg('N8N_URL')}/form/av-encerrar`;
export const RETRY_GAS = { tentativas: 2, esperaMs: 4000 } as const;
