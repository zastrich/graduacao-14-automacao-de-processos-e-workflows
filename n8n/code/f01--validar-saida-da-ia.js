// [F01] Triagem de e-mails de suporte › Validar saída da IA
// ---- regras/triagem-email.ts (gerado de TypeScript; não editar aqui) ----
const CATEGORIAS = ['bug', 'financeiro', 'duvida', 'spam', 'outros'];
const PRIORIDADES = ['alta', 'media', 'baixa'];
const SENTIMENTOS = ['negativo', 'neutro', 'positivo'];
const PRAZO_HORAS = { bug: 24, financeiro: 48, duvida: 72, outros: 72, spam: 0 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function limparCorpo(texto, limite = 4000) {
    let t = String(texto ?? '').replace(/\r\n/g, '\n');
    const cortes = [/\n--\s*\n/, /\nEm .{5,120} escreveu:/, /\nOn .{5,120} wrote:/, /\n-{3,}\s*Mensagem original/i, /\nEnviado do meu /i, /\nSent from my /i];
    for (const re of cortes) {
        const m = t.search(re);
        if (m > 0)
            t = t.slice(0, m);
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
function normalizarEmail(m) {
    const de = m?.from?.value?.[0] ?? {};
    const remetente = String(de.address ?? m?.From ?? '').trim().toLowerCase().replace(/^.*<|>.*$/g, '');
    const corpoBruto = m?.text ?? (m?.html ? String(m.html).replace(/<[^>]+>/g, ' ') : m?.snippet ?? '');
    const corpo = limparCorpo(corpoBruto);
    const assunto = String(m?.subject ?? m?.Subject ?? '(sem assunto)').trim().slice(0, 300);
    let motivo = '';
    if (!EMAIL_RE.test(remetente))
        motivo = 'remetente inválido';
    else if (corpo.length < 10)
        motivo = 'corpo vazio ou muito curto';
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
function validarClassificacao(saida, origem) {
    const s = saida && typeof saida === 'object' ? (saida.output ?? saida) : {};
    const norm = (v) => String(v ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
    const cat = norm(s.categoria);
    const pri = norm(s.prioridade);
    const sen = norm(s.sentimento);
    const okCat = CATEGORIAS.includes(cat);
    const okPri = PRIORIDADES.includes(pri);
    const okSen = SENTIMENTOS.includes(sen);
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
function ehUrgente(c) {
    return c.prioridade === 'alta' || (c.sentimento === 'negativo' && c.categoria === 'bug');
}
function protocolo(agoraIso, execucao, sufixo = '') {
    const d = agoraIso.slice(0, 10).replace(/-/g, '');
    return `SUP-${d}-${execucao}${sufixo ? '-' + sufixo : ''}`;
}
function paginaNotion(databaseId, e, c, proto) {
    const texto = (t) => [{ type: 'text', text: { content: t.slice(0, 1900) } }];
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
function respostaCliente(e, c, proto) {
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
function alertaPlantao(e, c, proto, linkNotion) {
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
function escapar(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---- entrada ----

const email = $('Dados válidos?').item.json;
const falhou = $json.output === undefined;
const c = falhou ? validarClassificacao({}, 'falha') : validarClassificacao($json, 'ia');
const proto = protocolo(new Date().toISOString(), $execution.id, String($itemIndex + 1));
const extra = falhou ? { erro_ia: String($json.error?.message ?? $json.error ?? 'falha na IA').slice(0, 300) } : {};
return { json: { ...email, ...c, protocolo: proto, urgente: falhou ? false : ehUrgente(c), ...extra } };
