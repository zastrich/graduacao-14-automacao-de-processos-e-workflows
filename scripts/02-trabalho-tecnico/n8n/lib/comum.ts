/**
 * Blocos reutilizados por vários workflows.
 */
import { add, definir, executarWorkflow } from './nos.ts';
import type { Workflow } from './wf.ts';

/**
 * Adiciona o par "Log: <rótulo>" (Edit Fields) + "Registrar log: <rótulo>" (Execute Workflow → SUB-LOG).
 * A chamada não espera o sub-workflow terminar: falha no log nunca interrompe o fluxo (P1).
 * Retorna [primeiroNo, ultimoNo] para encadear.
 */
export function logar(
  wf: Workflow,
  rotulo: string,
  campos: { etapa: string; status: string; resumo?: string; erro?: string; chave?: string },
): [string, string] {
  const a = add(
    wf,
    `Log: ${rotulo}`,
    'set',
    definir(
      {
        workflow: '={{ $workflow.name }}',
        execution_id: '={{ $execution.id }}',
        etapa: campos.etapa,
        status: campos.status,
        chave_idempotencia: campos.chave ?? '',
        resumo: { v: campos.resumo ?? '={{ {} }}', t: 'object' },
        erro: campos.erro ?? '',
      },
      false,
      `${wf.codigo}:log:${rotulo}`,
    ),
    { executarUmaVez: true },
  );
  const b = add(wf, `Registrar log: ${rotulo}`, 'execWf', executarWorkflow(wf.depende('SUB-LOG'), false), {
    emErro: 'continuar',
    executarUmaVez: true,
  });
  wf.liga(a, b);
  return [a, b];
}

/** Expressão segura para o primeiro item de um nó anterior. */
export const de = (no: string, caminho = '') => `$('${no}').first().json${caminho}`;
