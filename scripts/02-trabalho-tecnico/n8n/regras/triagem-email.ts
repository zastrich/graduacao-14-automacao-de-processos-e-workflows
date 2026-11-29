/**
 * Regras do F01 — Triagem inteligente de e-mails de suporte.
 */

export const CATEGORIAS = ['bug', 'financeiro', 'duvida', 'spam', 'outros'] as const;
export const PRIORIDADES = ['alta', 'media', 'baixa'] as const;
export const SENTIMENTOS = ['negativo', 'neutro', 'positivo'] as const;
export type Categoria = (typeof CATEGORIAS)[number];

/** Prazo de primeira resposta (horas) por categoria. */
export const PRAZO_HORAS: Record<string, number> = { bug: 24, financeiro: 48, duvida: 72, outros: 72, spam: 0 };

export interface EmailNormalizado {
  message_id: string;
  thread_id: string;
  remetente: string;
  nome_remetente: string;
  assunto: string;
  corpo: string;
  recebido_em: string;
  valido: boolean;
  motivo_invalido: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Remove assinatura, citações de respostas anteriores e excesso de espaços; limita o tamanho. */
export function limparCorpo(texto: string, limite = 4000): string {
  let t = String(texto ?? '').replace(/\r\n/g, '\n');
  const cortes = [/\n--\s*\n/, /\nEm .{5,120} escreveu:/, /\nOn .{5,120} wrote:/, /\n-{3,}\s*Mensagem original/i, /\nEnviado do meu /i, /\nSent from my /i];
  for (const re of cortes) {
    const m = t.search(re);
    if (m > 0) t = t.slice(0, m);
  }
  t = t
    .split('\n')
    .filter((l) => !l.trim().startsWith('>'))
    .join('\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return t.slice(0, limite);
}

/** Normaliza o item do Gmail Trigger (modo não simplificado). */
export function normalizarEmail(m: any): EmailNormalizado {
  const de = m?.from?.value?.[0] ?? {};
  const remetente = String(de.address ?? m?.From ?? '').trim().toLowerCase().replace(/^.*<|>.*$/g, '');
  const corpoBruto = m?.text ?? (m?.html ? String(m.html).replace(/<[^>]+>/g, ' ') : m?.snippet ?? '');
  const corpo = limparCorpo(corpoBruto);
  const assunto = String(m?.subject ?? m?.Subject ?? '(sem assunto)').trim().slice(0, 300);
  let motivo = '';
  if (!EMAIL_RE.test(remetente)) motivo = 'remetente inválido';
  else if (corpo.length < 10) motivo = 'corpo vazio ou muito curto';
  return {
    message_id: String(m?.id ?? ''),
    thread_id: String(m?.threadId ?? ''),
    remetente,
    nome_remetente: String(de.name ?? '').trim(),
    assunto,
    corpo,
    recebido_em: m?.date ? new Date(m.date).toISOString() : new Date().toISOString(),
    valido: motivo === '',
    motivo_invalido: motivo,
  };
}

export interface Classificacao {
  categoria: Categoria;
  prioridade: (typeof PRIORIDADES)[number];
  sentimento: (typeof SENTIMENTOS)[number];
  resumo: string;
  produto: string | null;
  revisao_manual: boolean;
  modelo: string;
}

/** Valida a saída da IA; valores fora do permitido viram padrão seguro com revisão manual. */
export function validarClassificacao(saida: any, origem: 'ia' | 'falha'): Classificacao {
  const s = saida && typeof saida === 'object' ? (saida.output ?? saida) : {};
  const norm = (v: unknown) =>
    String(v ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  const cat = norm(s.categoria) as Categoria;
  const pri = norm(s.prioridade) as Classificacao['prioridade'];
  const sen = norm(s.sentimento) as Classificacao['sentimento'];
  const okCat = (CATEGORIAS as readonly string[]).includes(cat);
  const okPri = (PRIORIDADES as readonly string[]).includes(pri);
  const okSen = (SENTIMENTOS as readonly string[]).includes(sen);
  const falhou = origem === 'falha' || !okCat || !okPri;
  return {
    categoria: okCat && origem === 'ia' ? cat : 'outros',
    prioridade: okPri && origem === 'ia' ? pri : 'media',
    sentimento: okSen ? sen : 'neutro',
    resumo: String(s.resumo ?? '').slice(0, 600) || 'Resumo indisponível (triagem automática falhou).',
    produto: s.produto ? String(s.produto).slice(0, 100) : null,
    revisao_manual: falhou,
    modelo: origem === 'ia' ? 'gemini' : 'nenhum',
  };
}

export function ehUrgente(c: Classificacao): boolean {
  return c.prioridade === 'alta' || (c.sentimento === 'negativo' && c.categoria === 'bug');
}

export function protocolo(agoraIso: string, execucao: string | number, sufixo = ''): string {
  const d = agoraIso.slice(0, 10).replace(/-/g, '');
  return `SUP-${d}-${execucao}${sufixo ? '-' + sufixo : ''}`;
}

/** Corpo da página no banco "Suporte" do Notion (API REST, versão 2022-06-28). */
export function paginaNotion(databaseId: string, e: EmailNormalizado, c: Classificacao, proto: string): Record<string, unknown> {
  const texto = (t: string) => [{ type: 'text', text: { content: t.slice(0, 1900) } }];
  return {
    parent: { database_id: databaseId },
    properties: {
      'Título': { title: texto(e.assunto) },
      Categoria: { select: { name: c.categoria } },
      Prioridade: { select: { name: c.prioridade } },
      Sentimento: { select: { name: c.sentimento } },
      Status: { select: { name: c.revisao_manual ? 'Revisão manual' : 'Novo' } },
      Remetente: { email: e.remetente },
      Protocolo: { rich_text: texto(proto) },
      Resumo: { rich_text: texto(c.resumo) },
      Link: { url: e.message_id ? `https://mail.google.com/mail/u/0/#all/${e.message_id}` : null },
      'Recebido em': { date: { start: e.recebido_em } },
    },
  };
}

export function respostaCliente(e: EmailNormalizado, c: Classificacao, proto: string): string {
  const horas = PRAZO_HORAS[c.categoria] ?? 72;
  const nome = e.nome_remetente ? e.nome_remetente.split(' ')[0] : '';
  return [
    `<p>Olá${nome ? ' ' + nome : ''},</p>`,
    `<p>Recebemos sua mensagem sobre <b>${escapar(e.assunto)}</b> e ela já está com a nossa equipe.</p>`,
    `<p><b>Protocolo:</b> ${proto}<br><b>Prazo de primeira resposta:</b> até ${horas} horas úteis.</p>`,
    '<p>Para acompanhar, responda a este e-mail mantendo o protocolo no assunto.</p>',
    '<p>Equipe de Suporte</p>',
  ].join('\n');
}

export function alertaPlantao(e: EmailNormalizado, c: Classificacao, proto: string, linkNotion: string): string {
  return [
    `🚨 <b>Suporte urgente</b> — ${proto}`,
    `<b>Categoria:</b> ${c.categoria} · <b>Prioridade:</b> ${c.prioridade} · <b>Sentimento:</b> ${c.sentimento}`,
    `<b>Assunto:</b> ${escapar(e.assunto)}`,
    `<b>Resumo:</b> ${escapar(c.resumo)}`,
    linkNotion ? `<a href="${linkNotion}">Abrir tarefa no Notion</a>` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function escapar(s: string): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
