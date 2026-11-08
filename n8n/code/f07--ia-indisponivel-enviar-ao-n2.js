// [F07] Triagem de reclamações v2 › IA indisponível: enviar ao N2
// ---- regras/reclamacoes.ts (gerado de TypeScript; não editar aqui) ----
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function normalizarTexto(s) {
    return String(s ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}
function lerFormulario(f, agoraIso, execucao) {
    const nome = String(f['Nome'] ?? f.nome ?? '').trim().slice(0, 120);
    const email = String(f['E-mail'] ?? f.email ?? '').trim().toLowerCase();
    const assunto = String(f['Assunto'] ?? f.assunto ?? '').trim().slice(0, 200);
    const descricao = String(f['Descrição'] ?? f['Descricao'] ?? f.descricao ?? '').trim().slice(0, 4000);
    let motivo = '';
    if (!EMAIL_RE.test(email))
        motivo = 'Informe um e-mail válido.';
    else if (assunto.length < 3)
        motivo = 'Informe o assunto da reclamação.';
    else if (descricao.length < 20)
        motivo = 'Descreva o problema com pelo menos 20 caracteres.';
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
function nomeLista(id, l) {
    return ({ [l.n1]: 'N1 - Atendimento Chatbot', [l.n2]: 'N2 - Atendimento Humano', [l.n3]: 'N3 - Desenvolvimento', [l.concluido]: 'Concluído' }[id] ?? id);
}
function cardsAbertos(cards, cardAtual, l) {
    return (Array.isArray(cards) ? cards : [])
        .filter((c) => c && c.id && c.id !== cardAtual && !c.closed && c.idList !== l.concluido)
        .slice(0, 40)
        .map((c) => ({ id: String(c.id), nome: String(c.name ?? ''), descricao: String(c.desc ?? '').slice(0, 300), status: nomeLista(c.idList, l), idList: c.idList }));
}
function sentimentoDe(item) {
    const cat = normalizarTexto(item?.sentimentAnalysis?.category ?? '');
    if (cat.startsWith('muito'))
        return 'muito_negativo';
    if (cat.startsWith('neg'))
        return 'negativo';
    if (cat.startsWith('pos'))
        return 'positivo';
    if (cat.startsWith('neu'))
        return 'neutro';
    return 'indefinido';
}
function lerDecisao(saida, abertos, l, sentimento, origem) {
    const s = saida && typeof saida === 'object' ? (saida.output ?? saida) : {};
    let decisao = normalizarTexto(s.decisao);
    if (!['resolvido', 'humano', 'em_andamento'].includes(decisao))
        decisao = 'humano';
    const rel = abertos.find((c) => c.id === String(s.card_relacionado ?? ''));
    if (decisao === 'em_andamento' && !rel)
        decisao = 'humano';
    const lista = decisao === 'resolvido' ? l.concluido : decisao === 'humano' ? l.n2 : rel.idList === l.n3 ? l.n3 : l.n2;
    const resposta = String(s.resposta_cliente ?? '').replace(/\\n/g, ' ').trim() ||
        'Recebemos sua reclamação e ela foi encaminhada para a nossa equipe de atendimento, que retornará em até 48 horas.';
    const comentario = origem === 'padrao'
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
function emailCliente(nome, protocolo, resposta) {
    const primeiro = String(nome ?? '').split(' ')[0];
    return [
        `<p>Olá${primeiro ? ' ' + escapar(primeiro) : ''},</p>`,
        `<p>${escapar(resposta)}</p>`,
        `<p><b>Protocolo:</b> ${protocolo}</p>`,
        '<p>— Central de Reclamações</p>',
    ].join('\n');
}
function comentarioCard(d, protocolo, sentimento) {
    return [
        `🤖 Triagem v2 — ${protocolo}`,
        `Decisão: ${d.decisao} → ${d.nome_lista}${d.card_relacionado ? ` (relacionado ao card ${d.card_relacionado})` : ''}`,
        `Sentimento: ${sentimento}`,
        `Observação: ${d.comentario_interno || '-'}`,
        `Resposta enviada ao cliente: ${d.resposta_cliente}`,
    ].join('\n');
}
function cardsForaDoSla(cards, agora, horas = 48) {
    return (Array.isArray(cards) ? cards : [])
        .filter((c) => c && c.dateLastActivity && !c.closed)
        .map((c) => ({ id: c.id, nome: c.name, url: c.shortUrl ?? c.url ?? '', horas: Math.floor((agora.getTime() - new Date(c.dateLastActivity).getTime()) / 3600000) }))
        .filter((c) => c.horas >= horas)
        .sort((a, b) => b.horas - a.horas);
}
function escapar(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---- entrada ----

const L = { n1: '@@CFG:TRELLO_LIST_N1', n2: '@@CFG:TRELLO_LIST_N2', n3: '@@CFG:TRELLO_LIST_N3', concluido: '@@CFG:TRELLO_LIST_CONCLUIDO' };
const ctx = $('Juntar sentimento').first().json;
const d = lerDecisao({}, ctx.abertos, L, ctx.sentimento, 'padrao');
return [{ json: { ...ctx, ...d, email_html: emailCliente(ctx.nome, ctx.protocolo, d.resposta_cliente), comentario: comentarioCard(d, ctx.protocolo, ctx.sentimento) } }];
