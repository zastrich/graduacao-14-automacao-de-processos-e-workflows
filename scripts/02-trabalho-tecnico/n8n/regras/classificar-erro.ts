/**
 * Regras da Central de Erros (F14-A).
 * Sem dependências: o arquivo é transpilado e embutido no Code node.
 */

export type Severidade = 'alta' | 'media' | 'baixa';
export type Causa = 'credencial' | 'limite' | 'indisponibilidade' | 'saldo' | 'dados' | 'timeout' | 'outro';

export interface ErroNormalizado {
  workflow: string;
  workflow_id: string;
  no: string;
  mensagem: string;
  execution_id: string;
  url_execucao: string;
  modo: string;
  causa: Causa;
  severidade: Severidade;
  /** Texto usado para gerar a assinatura (hash) que agrupa erros iguais. */
  base_assinatura: string;
}

const PADROES_SEGREDO: Array<[RegExp, string]> = [
  [/Bearer\s+[A-Za-z0-9._\-]+/gi, 'Bearer ***'],
  [/(api[_-]?key|token|apikey|access_token|secret|password|senha)(["'=:\s]+)([^\s"'&,]+)/gi, '$1$2***'],
  [/AIza[0-9A-Za-z_\-]{20,}/g, 'AIza***'],
  [/gsk_[0-9A-Za-z]{20,}/g, 'gsk_***'],
  [/(ghp|github_pat)_[0-9A-Za-z_]{20,}/g, '$1_***'],
  [/sk-[0-9A-Za-z\-_]{16,}/g, 'sk-***'],
  [/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g, '<email>'],
  [/postgres(ql)?:\/\/[^\s"']+/gi, 'postgres://***'],
  [/https:\/\/discord(app)?\.com\/api\/webhooks\/[^\s"']+/gi, 'https://discord.com/api/webhooks/***'],
  [/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, '<cpf>'],
];

/** Remove segredos e dados pessoais de mensagens de erro antes de gravar ou enviar. */
export function redigir(texto: string): string {
  let t = String(texto ?? '');
  for (const [re, sub] of PADROES_SEGREDO) t = t.replace(re, sub);
  return t.slice(0, 1500);
}

/** Classifica causa e severidade a partir da mensagem (regra determinística, sem IA). */
export function classificar(mensagem: string): { causa: Causa; severidade: Severidade } {
  const m = mensagem.toLowerCase();
  if (/\b(401|403)\b|unauthori[sz]ed|forbidden|invalid (api )?key|credential|permission|invalid_grant|token (has )?expired|api key not valid/.test(m))
    return { causa: 'credencial', severidade: 'alta' };
  if (/\b402\b|payment required|billing|insufficient (balance|funds)|quota exceeded for (the )?billing/.test(m))
    return { causa: 'saldo', severidade: 'alta' };
  if (/\b429\b|rate.?limit|too many requests|resource.?exhausted|quota/.test(m)) return { causa: 'limite', severidade: 'baixa' };
  if (/timeout|timed out|etimedout|esockettimedout/.test(m)) return { causa: 'timeout', severidade: 'media' };
  if (/econnrefused|enotfound|econnreset|\b50[0-4]\b|service unavailable|bad gateway|overloaded|socket hang up/.test(m))
    return { causa: 'indisponibilidade', severidade: 'media' };
  if (/validation|invalid|required|missing|cannot read prop|undefined|json|parse|schema|expected/.test(m))
    return { causa: 'dados', severidade: 'media' };
  return { causa: 'outro', severidade: 'media' };
}

/** Normaliza o item do Error Trigger. */
export function normalizarErro(entrada: any): ErroNormalizado {
  const wf = entrada?.workflow ?? {};
  const ex = entrada?.execution ?? {};
  const gatilho = entrada?.trigger ?? {};
  const erroBruto = ex.error ?? gatilho.error ?? {};
  const mensagemBruta = [erroBruto.message, erroBruto.description].filter(Boolean).join(' · ') || 'Erro sem mensagem';
  const mensagem = redigir(mensagemBruta);
  const no = String(ex.lastNodeExecuted ?? erroBruto?.node?.name ?? 'desconhecido');
  const { causa, severidade } = classificar(mensagemBruta);
  return {
    workflow: String(wf.name ?? 'desconhecido'),
    workflow_id: String(wf.id ?? ''),
    no,
    mensagem,
    execution_id: String(ex.id ?? ''),
    url_execucao: String(ex.url ?? ''),
    modo: String(ex.mode ?? (gatilho.mode ? 'trigger' : '')),
    causa,
    severidade,
    base_assinatura: `${wf.name ?? ''}|${no}|${causa}|${mensagem.replace(/\d+/g, '#').slice(0, 200)}`,
  };
}

/** Texto do alerta (HTML simples aceito por Telegram; Discord ignora as tags). */
export function textoAlerta(e: ErroNormalizado & { ocorrencias?: number }, formato: 'telegram' | 'discord'): string {
  const icone = e.severidade === 'alta' ? '🔴' : e.severidade === 'media' ? '🟠' : '🟡';
  if (formato === 'telegram') {
    return [
      `${icone} <b>Falha em automação</b> (${e.severidade})`,
      `<b>Workflow:</b> ${escaparHtml(e.workflow)}`,
      `<b>Nó:</b> ${escaparHtml(e.no)}`,
      `<b>Causa:</b> ${e.causa}`,
      `<b>Mensagem:</b> ${escaparHtml(e.mensagem.slice(0, 500))}`,
      e.ocorrencias && e.ocorrencias > 1 ? `<b>Ocorrências:</b> ${e.ocorrencias}` : '',
      e.url_execucao ? `<a href="${e.url_execucao}">Abrir execução</a>` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
  return [
    `${icone} **Falha em automação** (${e.severidade})`,
    `**Workflow:** ${e.workflow}`,
    `**Nó:** ${e.no}`,
    `**Causa:** ${e.causa}`,
    `**Mensagem:** ${e.mensagem.slice(0, 500)}`,
    e.ocorrencias && e.ocorrencias > 1 ? `**Ocorrências:** ${e.ocorrencias}` : '',
    e.url_execucao ? `Execução: ${e.url_execucao}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function escaparHtml(s: string): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
