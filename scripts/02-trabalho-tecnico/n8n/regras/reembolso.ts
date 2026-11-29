/**
 * Regras do F06 — Reembolso de despesas com leitura de nota fiscal.
 * A IA só lê o comprovante; a decisão é sempre por regra ou pelo gestor.
 */

export const CATEGORIAS = ['refeicao', 'transporte', 'hospedagem', 'material', 'outros'] as const;
export type CategoriaReembolso = (typeof CATEGORIAS)[number];

/** Limite por comprovante (R$) por categoria. */
export const LIMITES: Record<CategoriaReembolso, number> = { refeicao: 80, transporte: 150, hospedagem: 400, material: 200, outros: 100 };
export const PRAZO_NORMAL_DIAS = 30;
export const PRAZO_MAXIMO_DIAS = 60;
export const TIPOS_ACEITOS: Record<string, 'imagem' | 'pdf'> = {
  'image/jpeg': 'imagem',
  'image/jpg': 'imagem',
  'image/png': 'imagem',
  'image/webp': 'imagem',
  'application/pdf': 'pdf',
};
export const TAMANHO_MAXIMO = 10 * 1024 * 1024;

const ROTULO_CATEGORIA: Record<string, CategoriaReembolso> = {
  'refeição': 'refeicao',
  refeicao: 'refeicao',
  transporte: 'transporte',
  hospedagem: 'hospedagem',
  material: 'material',
  outros: 'outros',
};

export function semAcento(s: string): string {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export interface PedidoValidado {
  protocolo: string;
  colaborador: string;
  email: string;
  centro_custo: string;
  categoria_declarada: CategoriaReembolso;
  descricao: string;
  arquivo_nome: string;
  arquivo_mime: string;
  arquivo_tamanho: number;
  tipo_arquivo: 'imagem' | 'pdf' | '';
  extensao: string;
  valido: boolean;
  motivo_invalido: string;
}

/** Converte o tamanho que o n8n registra no binário ("1.2 MB", "350 kB" ou número). */
export function tamanhoEmBytes(v: unknown): number {
  if (typeof v === 'number') return v;
  const m = String(v ?? '').trim().match(/^([\d.,]+)\s*([kKmMgG]?)[bB]?$/);
  if (!m) return 0;
  const n = Number(m[1].replace(',', '.'));
  const mult = { '': 1, k: 1024, m: 1024 * 1024, g: 1024 * 1024 * 1024 }[m[2].toLowerCase() as '' | 'k' | 'm' | 'g'];
  return Math.round(n * mult);
}

export function validarPedido(form: Record<string, any>, binario: Record<string, any> | undefined, agoraIso: string, execucao: string | number): PedidoValidado {
  const chaveBin = binario ? Object.keys(binario)[0] : undefined;
  const arq = chaveBin ? binario![chaveBin] : undefined;
  const mime = String(arq?.mimeType ?? '').toLowerCase();
  const tipo = TIPOS_ACEITOS[mime] ?? '';
  const tamanho = tamanhoEmBytes(arq?.fileSize);
  const email = String(form['E-mail corporativo'] ?? form.email ?? '').trim().toLowerCase();
  const categoria = ROTULO_CATEGORIA[semAcento(form['Categoria'] ?? form.categoria)] ?? 'outros';
  let motivo = '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) motivo = 'Informe um e-mail corporativo válido.';
  else if (!arq) motivo = 'Anexe o comprovante (foto ou PDF).';
  else if (!tipo) motivo = `Formato ${mime || 'desconhecido'} não aceito. Envie JPG, PNG, WEBP ou PDF.`;
  else if (tamanho > TAMANHO_MAXIMO) motivo = 'O arquivo passa de 10 MB.';
  const ext = tipo === 'pdf' ? 'pdf' : (String(arq?.fileExtension ?? mime.split('/')[1] ?? 'jpg').replace('jpeg', 'jpg'));
  return {
    protocolo: `RMB-${agoraIso.slice(0, 10).replace(/-/g, '')}-${execucao}`,
    colaborador: String(form['Nome'] ?? '').trim().slice(0, 120),
    email,
    centro_custo: String(form['Centro de custo'] ?? '').trim(),
    categoria_declarada: categoria,
    descricao: String(form['Descrição da despesa'] ?? '').trim().slice(0, 500),
    arquivo_nome: String(arq?.fileName ?? ''),
    arquivo_mime: mime,
    arquivo_tamanho: tamanho,
    tipo_arquivo: tipo,
    extensao: ext,
    valido: motivo === '',
    motivo_invalido: motivo,
  };
}

export interface Leitura {
  legivel: boolean;
  cnpj_emitente: string;
  razao_social: string;
  data_emissao: string;
  valor_total: number;
  categoria_inferida: CategoriaReembolso;
  confianca: number;
}

/** Extrai o JSON da resposta do Gemini (texto livre, às vezes entre cercas ```json). */
export function extrairJson(texto: string): any {
  const t = String(texto ?? '');
  const cerca = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const corpo = cerca ? cerca[1] : t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1);
  try {
    return JSON.parse(corpo);
  } catch {
    return null;
  }
}

/** Texto da resposta do nó Google Gemini (formato simplificado ou completo). */
export function textoGemini(item: any): string {
  if (!item) return '';
  if (typeof item.content === 'string') return item.content;
  const partes = item?.content?.parts ?? item?.candidates?.[0]?.content?.parts;
  if (Array.isArray(partes)) return partes.map((p: any) => p.text ?? '').join('');
  if (typeof item.text === 'string') return item.text;
  return JSON.stringify(item);
}

export function numero(v: unknown): number {
  if (typeof v === 'number') return v;
  let s = String(v ?? '').replace(/[^\d.,-]/g, '');
  if (s.includes(',') && s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
  else s = s.replace(/,/g, '');
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

export function cnpjValido(cnpj: string): boolean {
  const c = String(cnpj ?? '').replace(/\D/g, '');
  if (c.length !== 14 || /^(\d)\1{13}$/.test(c)) return false;
  const calc = (base: string, pesos: number[]) => {
    const s = pesos.reduce((acc, p, i) => acc + Number(base[i]) * p, 0);
    const r = s % 11;
    return r < 2 ? 0 : 11 - r;
  };
  const d1 = calc(c, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calc(c, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return d1 === Number(c[12]) && d2 === Number(c[13]);
}

export function interpretarLeitura(item: any): Leitura {
  const j = extrairJson(textoGemini(item)) ?? {};
  const cnpj = String(j.cnpj_emitente ?? '').replace(/\D/g, '');
  const data = /^\d{4}-\d{2}-\d{2}$/.test(String(j.data_emissao ?? '')) ? String(j.data_emissao) : '';
  const cat = ROTULO_CATEGORIA[semAcento(j.categoria_inferida)] ?? 'outros';
  const valor = numero(j.valor_total);
  const conf = Math.max(0, Math.min(1, Number(j.confianca ?? 0)));
  return {
    legivel: j.legivel !== false && valor > 0 && data !== '' && conf >= 0.6,
    cnpj_emitente: cnpj,
    razao_social: String(j.razao_social ?? '').slice(0, 150),
    data_emissao: data,
    valor_total: valor,
    categoria_inferida: cat,
    confianca: conf,
  };
}

export function chaveComprovante(l: Leitura): string {
  return `${l.cnpj_emitente || 'semcnpj'}|${l.data_emissao}|${l.valor_total.toFixed(2)}`;
}

export interface Politica {
  resultado: 'dentro' | 'excecao' | 'violacao';
  motivos: string[];
  dias_desde_emissao: number;
  limite: number;
  chave: string;
  emitente_status: string;
}

/**
 * Aplica a política. `planilha` são as linhas já registradas (para detectar duplicidade);
 * `cnpjInfo` é a resposta da BrasilAPI (ou vazia se a consulta falhou).
 */
export function aplicarPolitica(p: PedidoValidado, l: Leitura, planilha: any[], cnpjInfo: any, hojeIso: string): Politica {
  const motivosV: string[] = [];
  const motivosE: string[] = [];
  const chave = chaveComprovante(l);
  const duplicado = (planilha ?? []).some((r) => String(r?.chave ?? '') === chave && !['reprovado', 'cancelado'].includes(String(r?.status ?? '')));
  const dias = Math.floor((Date.parse(hojeIso.slice(0, 10)) - Date.parse(l.data_emissao)) / 86400000);
  const limite = LIMITES[p.categoria_declarada];
  const situacao = String(cnpjInfo?.descricao_situacao_cadastral ?? '').toUpperCase();
  const consultou = !!cnpjInfo?.cnpj;
  const emitenteStatus = !l.cnpj_emitente ? 'sem_cnpj' : !cnpjValido(l.cnpj_emitente) ? 'cnpj_invalido' : consultou ? situacao || 'desconhecida' : 'nao_conferido';

  if (duplicado) motivosV.push('comprovante já apresentado');
  if (dias > PRAZO_MAXIMO_DIAS) motivosV.push(`emitido há ${dias} dias (máximo ${PRAZO_MAXIMO_DIAS})`);
  if (dias < 0) motivosV.push('data de emissão no futuro');
  if (emitenteStatus === 'cnpj_invalido') motivosV.push('CNPJ do emitente inválido');
  if (consultou && situacao && situacao !== 'ATIVA') motivosV.push(`emitente com situação ${situacao}`);

  if (l.valor_total > limite) motivosE.push(`valor R$ ${l.valor_total.toFixed(2)} acima do limite de R$ ${limite.toFixed(2)}`);
  if (dias > PRAZO_NORMAL_DIAS && dias <= PRAZO_MAXIMO_DIAS) motivosE.push(`emitido há ${dias} dias (normal até ${PRAZO_NORMAL_DIAS})`);
  if (l.categoria_inferida !== p.categoria_declarada && l.categoria_inferida !== 'outros') motivosE.push(`categoria declarada ${p.categoria_declarada}, comprovante parece ${l.categoria_inferida}`);
  if (emitenteStatus === 'nao_conferido' || emitenteStatus === 'sem_cnpj') motivosE.push('emitente não conferido');

  const resultado = motivosV.length ? 'violacao' : motivosE.length ? 'excecao' : 'dentro';
  return { resultado, motivos: motivosV.length ? motivosV : motivosE, dias_desde_emissao: dias, limite, chave, emitente_status: emitenteStatus };
}

export function brl(v: number): string {
  return `R$ ${Number(v ?? 0).toFixed(2).replace('.', ',')}`;
}

export function mensagemGestor(p: PedidoValidado, l: Leitura, pol: Politica): string {
  return [
    `🧾 <b>Reembolso para aprovar</b> — ${p.protocolo}`,
    `<b>Colaborador:</b> ${p.colaborador} · <b>Centro de custo:</b> ${p.centro_custo}`,
    `<b>Valor:</b> ${brl(l.valor_total)} · <b>Categoria:</b> ${p.categoria_declarada}`,
    `<b>Emitente:</b> ${l.razao_social || '-'} (${l.cnpj_emitente || 'sem CNPJ'}) · emissão ${l.data_emissao}`,
    `<b>Por que precisa de aprovação:</b> ${pol.motivos.join('; ')}`,
  ].join('\n');
}

export function emailColaborador(p: PedidoValidado, l: Leitura | null, status: string, motivo: string): string {
  const titulo = { aprovado: 'aprovado ✅', reprovado: 'reprovado', expirado: 'sem resposta do gestor', aguardando_leitura: 'recebido — em análise manual' }[status] ?? status;
  return [
    `<p>Olá ${p.colaborador.split(' ')[0] || ''},</p>`,
    `<p>Seu pedido de reembolso <b>${p.protocolo}</b> foi <b>${titulo}</b>.</p>`,
    l ? `<p>Valor: ${brl(l.valor_total)} · Emissão: ${l.data_emissao} · Categoria: ${p.categoria_declarada}</p>` : '',
    motivo ? `<p>Motivo: ${motivo}</p>` : '',
    '<p>— Financeiro</p>',
  ]
    .filter(Boolean)
    .join('\n');
}

/** Linha da aba "reembolsos" (mesma ordem de n8n/dados/reembolsos-cabecalho.csv). */
export function linhaPlanilha(p: PedidoValidado, l: Leitura | null, pol: Politica | null, status: string, motivo: string, decisor: string, link: string, agoraIso: string) {
  return {
    protocolo: p.protocolo,
    data_pedido: agoraIso,
    colaborador: p.colaborador,
    email: p.email,
    centro_custo: p.centro_custo,
    categoria_declarada: p.categoria_declarada,
    categoria_inferida: l?.categoria_inferida ?? '',
    cnpj_emitente: l?.cnpj_emitente ?? '',
    razao_social: l?.razao_social ?? '',
    data_emissao: l?.data_emissao ?? '',
    valor: l ? l.valor_total : '',
    resultado_politica: pol?.resultado ?? '',
    status,
    motivo,
    decisor,
    link_comprovante: link,
    chave: pol?.chave ?? (l ? chaveComprovante(l) : ''),
  };
}
