/**
 * Regras do F07 — Triagem de reclamações v2.
 * Evolução do Code "Montar Contexto"/"Ler Decisão" de exemplo-triagem-reclamacoes.json.
 */

export interface Reclamacao {
  nome: string;
  email: string;
  assunto: string;
  descricao: string;
  valido: boolean;
  motivo_invalido: string;
  texto_hash: string;
  protocolo: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizarTexto(s: string): string {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Lê o formulário (rótulos em português) e valida a entrada (P4). */
export function lerFormulario(f: Record<string, any>, agoraIso: string, execucao: string | number): Reclamacao {
  const nome = String(f['Nome'] ?? f.nome ?? '').trim().slice(0, 120);
  const email = String(f['E-mail'] ?? f.email ?? '').trim().toLowerCase();
  const assunto = String(f['Assunto'] ?? f.assunto ?? '').trim().slice(0, 200);
  const descricao = String(f['Descrição'] ?? f['Descricao'] ?? f.descricao ?? '').trim().slice(0, 4000);
  let motivo = '';
  if (!EMAIL_RE.test(email)) motivo = 'Informe um e-mail válido.';
  else if (assunto.length < 3) motivo = 'Informe o assunto da reclamação.';
  else if (descricao.length < 20) motivo = 'Descreva o problema com pelo menos 20 caracteres.';
  return {
    nome,
    email,
    assunto,
    descricao,
    valido: motivo === '',
    motivo_invalido: motivo,
    texto_hash: `${email}|${normalizarTexto(assunto)}|${normalizarTexto(descricao)}`,
    protocolo: `REC-${agoraIso.slice(0, 10).replace(/-/g, '')}-${execucao}`,
  };
}

export interface Listas {
  n1: string;
  n2: string;
  n3: string;
  concluido: string;
}

export function nomeLista(id: string, l: Listas): string {
  return (
    { [l.n1]: 'N1 - Atendimento Chatbot', [l.n2]: 'N2 - Atendimento Humano', [l.n3]: 'N3 - Desenvolvimento', [l.concluido]: 'Concluído' }[id] ?? id
  );
}

export interface CardAberto {
  id: string;
  nome: string;
  descricao: string;
  status: string;
  idList: string;
}

/** Cards abertos do quadro como insumo da IA (sem o card recém-criado e sem os concluídos). */
export function cardsAbertos(cards: any[], cardAtual: string, l: Listas): CardAberto[] {
  return (Array.isArray(cards) ? cards : [])
    .filter((c) => c && c.id && c.id !== cardAtual && !c.closed && c.idList !== l.concluido)
    .slice(0, 40)
    .map((c) => ({ id: String(c.id), nome: String(c.name ?? ''), descricao: String(c.desc ?? '').slice(0, 300), status: nomeLista(c.idList, l), idList: c.idList }));
}

export function sentimentoDe(item: any): string {
  const cat = normalizarTexto(item?.sentimentAnalysis?.category ?? '');
  if (cat.startsWith('muito')) return 'muito_negativo';
  if (cat.startsWith('neg')) return 'negativo';
  if (cat.startsWith('pos')) return 'positivo';
  if (cat.startsWith('neu')) return 'neutro';
  return 'indefinido';
}

export interface Decisao {
  decisao: 'resolvido' | 'humano' | 'em_andamento';
  card_relacionado: string | null;
  lista_destino: string;
  nome_lista: string;
  resposta_cliente: string;
  comentario_interno: string;
  alertar: boolean;
  origem: 'ia' | 'padrao';
}

/** Valida a decisão da IA contra os cards realmente abertos e define a lista de destino. */
export function lerDecisao(saida: any, abertos: CardAberto[], l: Listas, sentimento: string, origem: 'ia' | 'padrao'): Decisao {
  const s = saida && typeof saida === 'object' ? (saida.output ?? saida) : {};
  let decisao = normalizarTexto(s.decisao) as Decisao['decisao'];
  if (!['resolvido', 'humano', 'em_andamento'].includes(decisao)) decisao = 'humano';
  const rel = abertos.find((c) => c.id === String(s.card_relacionado ?? ''));
  if (decisao === 'em_andamento' && !rel) decisao = 'humano';
  const lista = decisao === 'resolvido' ? l.concluido : decisao === 'humano' ? l.n2 : rel!.idList === l.n3 ? l.n3 : l.n2;
  const resposta =
    String(s.resposta_cliente ?? '').replace(/\\n/g, ' ').trim() ||
    'Recebemos sua reclamação e ela foi encaminhada para a nossa equipe de atendimento, que retornará em até 48 horas.';
  const comentario =
    origem === 'padrao'
      ? 'Triagem automática indisponível: encaminhado ao N2 para análise humana.'
      : String(s.comentario_interno ?? '').replace(/\s+/g, ' ').trim().slice(0, 800);
  return {
    decisao,
    card_relacionado: rel ? rel.id : null,
    lista_destino: lista,
    nome_lista: nomeLista(lista, l),
    resposta_cliente: resposta,
    comentario_interno: comentario,
    alertar: lista === l.n3 || sentimento === 'muito_negativo',
    origem,
  };
}

export function emailCliente(nome: string, protocolo: string, resposta: string): string {
  const primeiro = String(nome ?? '').split(' ')[0];
  return [
    `<p>Olá${primeiro ? ' ' + escapar(primeiro) : ''},</p>`,
    `<p>${escapar(resposta)}</p>`,
    `<p><b>Protocolo:</b> ${protocolo}</p>`,
    '<p>— Central de Reclamações</p>',
  ].join('\n');
}

export function comentarioCard(d: Decisao, protocolo: string, sentimento: string): string {
  return [
    `🤖 Triagem v2 — ${protocolo}`,
    `Decisão: ${d.decisao} → ${d.nome_lista}${d.card_relacionado ? ` (relacionado ao card ${d.card_relacionado})` : ''}`,
    `Sentimento: ${sentimento}`,
    `Observação: ${d.comentario_interno || '-'}`,
    `Resposta enviada ao cliente: ${d.resposta_cliente}`,
  ].join('\n');
}

/** Cards no N2 sem atividade há mais de `horas` (SLA). */
export function cardsForaDoSla(cards: any[], agora: Date, horas = 48): Array<{ id: string; nome: string; url: string; horas: number }> {
  return (Array.isArray(cards) ? cards : [])
    .filter((c) => c && c.dateLastActivity && !c.closed)
    .map((c) => ({ id: c.id, nome: c.name, url: c.shortUrl ?? c.url ?? '', horas: Math.floor((agora.getTime() - new Date(c.dateLastActivity).getTime()) / 3600000) }))
    .filter((c) => c.horas >= horas)
    .sort((a, b) => b.horas - a.horas);
}

export function escapar(s: string): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
