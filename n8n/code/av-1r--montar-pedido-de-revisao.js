// [AV-1R] Coordenação: revisar atividade › Montar pedido de revisão
// ---- regras/agenda.ts (gerado de TypeScript; não editar aqui) ----
const ANTECEDENCIA_DIAS = 7;
const JANELA_BUSCA_DIAS = 14;
const MAX_OPCOES = 20;
const DURACOES = { '30 minutos': 1, '1 hora': 2, '1 hora e 30 minutos': 3, '2 horas': 4 };
const PUBLICOS = {
    'Crianças (6 a 11 anos)': 'criancas_6_11',
    'Adolescentes (12 a 17 anos)': 'adolescentes_12_17',
    'Famílias': 'familias',
    'Todos os públicos': 'todos',
};
const ROTULO_PUBLICO = {
    criancas_6_11: 'Crianças de 6 a 11 anos',
    adolescentes_12_17: 'Adolescentes de 12 a 17 anos',
    familias: 'Famílias',
    todos: 'Todos os públicos',
};
const CATEGORIAS = ['musica', 'tecnologia', 'profissionalizante', 'arte', 'esporte', 'reforco_escolar', 'outros'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function hojeSP(agora = new Date()) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
}
function agoraSP(agora = new Date()) {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(agora);
    const g = (t) => p.find((x) => x.type === t)?.value ?? '00';
    return `${g('year')}-${g('month')}-${g('day')}T${g('hour') === '24' ? '00' : g('hour')}:${g('minute')}`;
}
function diasEntre(de, ate) {
    return Math.round((Date.UTC(+ate.slice(0, 4), +ate.slice(5, 7) - 1, +ate.slice(8, 10)) - Date.UTC(+de.slice(0, 4), +de.slice(5, 7) - 1, +de.slice(8, 10))) / 86400000);
}
function somarDias(iso, n) {
    const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
}
const minutos = (hhmm) => {
    const [h, m] = String(hhmm).split(':').map(Number);
    return h * 60 + (m || 0);
};
const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
function dataCurta(iso) {
    const dia = new Date(`${iso}T12:00:00Z`).getUTCDay();
    return `${DIAS_SEMANA[dia]} ${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
}
function normalizarData(v) {
    const s = String(v ?? '').trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s))
        return s.slice(0, 10);
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) {
        const [a, b, ano] = [Number(m[1]), Number(m[2]), m[3]];
        const [dia, mes] = a > 12 ? [a, b] : b > 12 ? [b, a] : [a, b];
        return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    }
    return '';
}
function idade(nascimento, naData) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nascimento))
        return -1;
    let anos = +naData.slice(0, 4) - +nascimento.slice(0, 4);
    if (naData.slice(5) < nascimento.slice(5))
        anos--;
    return anos;
}
function publicoCompativel(publico, idadeAluno) {
    if (publico === 'criancas_6_11')
        return idadeAluno >= 6 && idadeAluno <= 11;
    if (publico === 'adolescentes_12_17')
        return idadeAluno >= 12 && idadeAluno <= 17;
    return idadeAluno >= 0;
}
function validarPedidoAtividade(f, hoje) {
    const email = String(f['E-mail'] ?? '').trim().toLowerCase();
    const nSlots = DURACOES[String(f['Duração'] ?? '')] ?? 0;
    const vagas = Math.floor(Number(f['Número máximo de alunos'] ?? 0));
    const data = normalizarData(f['Data desejada']);
    const periodoRotulo = String(f['Período'] ?? '').toLowerCase();
    const periodo = periodoRotulo.startsWith('manh') ? 'manha' : periodoRotulo.startsWith('tarde') ? 'tarde' : 'qualquer';
    const minima = somarDias(hoje, ANTECEDENCIA_DIAS);
    const aceite = Array.isArray(f['Termo de voluntariado']) ? f['Termo de voluntariado'].length > 0 : !!f['Termo de voluntariado'];
    let motivo = '';
    if (String(f['Nome completo'] ?? '').trim().length < 3)
        motivo = 'Informe seu nome completo.';
    else if (!EMAIL_RE.test(email))
        motivo = 'Informe um e-mail válido.';
    else if (String(f['Título da atividade'] ?? '').trim().length < 4)
        motivo = 'Informe o título da atividade.';
    else if (String(f['Descrição da atividade'] ?? '').trim().length < 30)
        motivo = 'Descreva a atividade com pelo menos 30 caracteres (conteúdo, materiais, o que os alunos vão aprender).';
    else if (!nSlots)
        motivo = 'Escolha a duração.';
    else if (!(vagas >= 1 && vagas <= 30))
        motivo = 'O número máximo de alunos deve ficar entre 1 e 30.';
    else if (!data)
        motivo = 'Informe a data desejada.';
    else if (diasEntre(hoje, data) < ANTECEDENCIA_DIAS)
        motivo = `As atividades precisam ser marcadas com pelo menos ${ANTECEDENCIA_DIAS} dias de antecedência, para os alunos conseguirem se inscrever. Escolha uma data a partir de ${minima.split('-').reverse().join('/')}.`;
    else if (!aceite)
        motivo = 'É preciso aceitar o termo de voluntariado.';
    return {
        voluntario_nome: String(f['Nome completo'] ?? '').trim().slice(0, 120),
        voluntario_email: email,
        titulo: String(f['Título da atividade'] ?? '').trim().slice(0, 120),
        descricao: String(f['Descrição da atividade'] ?? '').trim().slice(0, 1500),
        publico: PUBLICOS[String(f['Público'] ?? '')] ?? 'todos',
        vagas_max: vagas,
        duracao_min: nSlots * 30,
        n_slots: nSlots,
        data_desejada: data,
        periodo,
        data_minima: minima,
        valido: motivo === '',
        motivo_invalido: motivo,
    };
}
function montarJanelas(slots, p, hoje) {
    const minima = somarDias(hoje, ANTECEDENCIA_DIAS);
    const ate = somarDias(p.data_desejada, JANELA_BUSCA_DIAS);
    const livres = (slots ?? []).filter((s) => s && s.status === 'livre' && s.data >= minima && s.data >= p.data_desejada && s.data <= ate && /^\d{2}:\d{2}$/.test(s.hora_inicio));
    const grupos = new Map();
    for (const s of livres) {
        const k = `${s.data}|${s.sala}`;
        if (!grupos.has(k))
            grupos.set(k, []);
        grupos.get(k).push(s);
    }
    const janelas = [];
    for (const lista of grupos.values()) {
        lista.sort((a, b) => minutos(a.hora_inicio) - minutos(b.hora_inicio));
        for (let i = 0; i + p.n_slots <= lista.length; i++) {
            const trecho = lista.slice(i, i + p.n_slots);
            const consecutivo = trecho.every((s, j) => j === 0 || s.hora_inicio === trecho[j - 1].hora_fim);
            if (!consecutivo)
                continue;
            const ini = minutos(trecho[0].hora_inicio);
            if (p.periodo === 'manha' && ini >= 12 * 60)
                continue;
            if (p.periodo === 'tarde' && ini < 12 * 60)
                continue;
            janelas.push({ sala: trecho[0].sala, data: trecho[0].data, hora_inicio: trecho[0].hora_inicio, hora_fim: trecho[trecho.length - 1].hora_fim, slot_ids: trecho.map((s) => s.slot_id) });
        }
    }
    janelas.sort((a, b) => Math.abs(diasEntre(p.data_desejada, a.data)) - Math.abs(diasEntre(p.data_desejada, b.data)) ||
        minutos(a.hora_inicio) - minutos(b.hora_inicio) ||
        a.sala.localeCompare(b.sala));
    const porData = new Map();
    const escolhidas = [];
    for (const j of janelas) {
        const n = porData.get(j.data) ?? 0;
        if (n >= 4)
            continue;
        porData.set(j.data, n + 1);
        escolhidas.push(j);
        if (escolhidas.length >= MAX_OPCOES)
            break;
    }
    return escolhidas.map((j, i) => ({ ...j, indice: i, rotulo: `[J${i + 1}] ${j.sala} · ${dataCurta(j.data)} · ${j.hora_inicio}–${j.hora_fim}` }));
}
function janelaEscolhida(opcao, janelas) {
    const m = String(opcao ?? '').match(/\[J(\d+)\]/);
    if (!m)
        return null;
    return janelas[Number(m[1]) - 1] ?? null;
}
function escapar(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function camposEscolhaHorario(janelas, previa, tentativa) {
    const aviso = tentativa > 0 ? '<p style="color:#b45309"><b>O horário escolhido acabou de ser reservado por outra pessoa.</b> Escolha outra opção.</p>' : '';
    const revisao = previa.adequado
        ? ''
        : `<p style="color:#b45309"><b>Atenção:</b> a atividade vai passar pela coordenação antes de abrir inscrições. Motivo: ${escapar(previa.motivo)}</p>`;
    return [
        {
            fieldType: 'html',
            elementName: 'previa',
            html: `${aviso}<h3>Como os alunos vão ver a atividade</h3><p><b>${escapar(previa.titulo_publico)}</b></p><p>${escapar(previa.descricao_publica)}</p>${revisao}`,
        },
        { fieldLabel: 'Horário', fieldType: 'dropdown', requiredField: true, fieldOptions: { values: janelas.map((j) => ({ option: j.rotulo })) } },
    ];
}
function emailVoluntario(r, p, urlEncerrar) {
    const situacao = r.status === 'em_revisao'
        ? '<p><b>Situação:</b> em revisão pela coordenação. Você receberá outro e-mail quando as inscrições forem abertas.</p>'
        : '<p><b>Situação:</b> inscrições abertas para os alunos.</p>';
    return [
        `<p>Olá ${escapar(p.voluntario_nome.split(' ')[0])},</p>`,
        `<p>Obrigado por doar seu tempo! A atividade <b>${escapar(p.titulo)}</b> foi agendada:</p>`,
        `<ul><li><b>Data:</b> ${r.data.split('-').reverse().join('/')} (${dataCurta(r.data)})</li><li><b>Horário:</b> ${r.hora_inicio} às ${r.hora_fim}</li><li><b>Local:</b> ${escapar(r.sala)}</li><li><b>Vagas:</b> ${p.vagas_max}</li></ul>`,
        situacao,
        `<p><b>Código da atividade:</b> ${r.atividade_id}<br><b>Código de gestão:</b> <span style="font-size:18px;letter-spacing:2px">${r.codigo_gestao}</span></p>`,
        `<p>Guarde o código de gestão: depois da aula, use-o em <a href="${urlEncerrar}">${urlEncerrar}</a> para registrar a presença e baixar seu certificado.</p>`,
    ].join('\n');
}
function validarAluno(form, alunos) {
    const matricula = String(form['Matrícula'] ?? '').trim().toUpperCase();
    const nasc = normalizarData(form['Data de nascimento']);
    const consent = Array.isArray(form['Autorização do responsável']) ? form['Autorização do responsável'].length > 0 : !!form['Autorização do responsável'];
    const generico = 'Não encontramos um cadastro ativo com esses dados. Confira a matrícula e a data de nascimento ou procure a secretaria.';
    if (!consent)
        return { ok: false, motivo: 'A inscrição precisa da autorização do responsável.', aluno: null };
    const a = (alunos ?? []).find((x) => String(x?.matricula ?? '').toUpperCase() === matricula);
    if (!a || String(a.ativo).toLowerCase() !== 'sim' || normalizarData(a.data_nascimento) !== nasc)
        return { ok: false, motivo: generico, aluno: null };
    return { ok: true, motivo: '', aluno: { matricula: a.matricula, data_nascimento: normalizarData(a.data_nascimento), nome_social: a.nome_social } };
}
function atividadesDisponiveis(atividades, inscricoesAluno, aluno, hoje) {
    const minhas = (inscricoesAluno ?? []).filter((i) => i && i.status !== 'cancelada');
    const idsMinhas = new Set(minhas.map((i) => i.atividade_id));
    const ocupado = (atividades ?? []).filter((a) => idsMinhas.has(a.atividade_id));
    return (atividades ?? [])
        .filter((a) => a && ['aberta', 'lotada'].includes(a.status) && a.data > hoje)
        .filter((a) => !idsMinhas.has(a.atividade_id))
        .filter((a) => publicoCompativel(a.publico, idade(aluno.data_nascimento, a.data)))
        .filter((a) => !ocupado.some((o) => o.data === a.data && minutos(o.hora_inicio) < minutos(a.hora_fim) && minutos(a.hora_inicio) < minutos(o.hora_fim)))
        .sort((a, b) => (a.data + a.hora_inicio).localeCompare(b.data + b.hora_inicio))
        .slice(0, 30)
        .map((a) => {
        const restantes = Math.max(0, Number(a.vagas_max) - Number(a.inscritos || 0));
        return {
            atividade_id: a.atividade_id,
            titulo: a.titulo_publico,
            descricao: String(a.descricao_publica ?? '').slice(0, 300),
            categoria: a.categoria,
            vagas_restantes: restantes,
            data: a.data,
            hora_inicio: a.hora_inicio,
            hora_fim: a.hora_fim,
            sala: a.sala,
            rotulo: `${a.titulo_publico} · ${dataCurta(a.data)} ${a.hora_inicio}–${a.hora_fim} · ${a.sala} · ${restantes > 0 ? `${restantes} vaga(s)` : 'lotada: lista de espera'} [${a.atividade_id}]`,
        };
    });
}
function ordenarComRecomendacoes(opcoes, recomendacao) {
    const lista = Array.isArray(recomendacao?.output?.recomendadas ?? recomendacao?.recomendadas) ? (recomendacao.output?.recomendadas ?? recomendacao.recomendadas) : [];
    const motivos = new Map(lista.filter((r) => r && r.atividade_id).map((r) => [String(r.atividade_id), String(r.motivo ?? '')]));
    const marcadas = opcoes.map((o) => ({ ...o, recomendada: motivos.has(o.atividade_id), motivo: motivos.get(o.atividade_id) ?? '', rotulo: motivos.has(o.atividade_id) ? `⭐ ${o.rotulo}` : o.rotulo }));
    return [...marcadas.filter((o) => o.recomendada), ...marcadas.filter((o) => !o.recomendada)];
}
function camposEscolhaAtividade(opcoes) {
    const recomendadas = opcoes.filter((o) => o.recomendada);
    const html = (recomendadas.length
        ? `<p>⭐ = sugestão para você, com base nos seus interesses.</p><ul>${recomendadas.map((o) => `<li><b>${escapar(o.titulo)}</b>: ${escapar(o.motivo ?? '')}</li>`).join('')}</ul>`
        : '') +
        `<details><summary>Ver descrição das atividades</summary><ul>${opcoes.map((o) => `<li><b>${escapar(o.titulo)}</b> (${dataCurta(o.data)} ${o.hora_inicio}): ${escapar(o.descricao)}</li>`).join('')}</ul></details>`;
    return [
        { fieldType: 'html', elementName: 'detalhes', html },
        { fieldLabel: 'Atividade', fieldType: 'dropdown', requiredField: true, fieldOptions: { values: opcoes.map((o) => ({ option: o.rotulo })) } },
    ];
}
function idDaOpcao(opcao) {
    const m = String(opcao ?? '').match(/\[(ATV-[^\]]+)\]/);
    return m ? m[1] : '';
}
const ERROS_INSCRICAO = {
    ja_inscrito: 'Você já está inscrito(a) nesta atividade.',
    conflito_horario: 'Você já tem outra atividade nesse horário.',
    faixa_etaria: 'Esta atividade é para outra faixa etária.',
    inscricoes_encerradas: 'As inscrições para esta atividade já foram encerradas.',
    atividade_indisponivel: 'Esta atividade não está mais disponível.',
    aluno_invalido: 'Não encontramos um cadastro ativo com esses dados.',
    ocupado_tente_novamente: 'Muitas inscrições ao mesmo tempo. Tente de novo em alguns segundos.',
};
function mensagemErroInscricao(codigo) {
    return ERROS_INSCRICAO[codigo] ?? 'Não foi possível concluir a inscrição agora. Tente de novo mais tarde.';
}
function emailResponsavel(r) {
    const a = r.atividade ?? {};
    const confirmada = r.status === 'confirmada';
    return [
        `<p>Olá ${escapar(String(r.responsavel_nome ?? '').split(' ')[0] || '')},</p>`,
        confirmada
            ? `<p>A inscrição de <b>${escapar(r.nome_social)}</b> na atividade <b>${escapar(a.titulo)}</b> está <b>confirmada</b>.</p>`
            : `<p><b>${escapar(r.nome_social)}</b> entrou na <b>lista de espera</b> (posição ${r.posicao_espera}) da atividade <b>${escapar(a.titulo)}</b>. Avisaremos se abrir uma vaga.</p>`,
        `<ul><li><b>Data:</b> ${String(a.data ?? '').split('-').reverse().join('/')}</li><li><b>Horário:</b> ${a.hora_inicio} às ${a.hora_fim}</li><li><b>Local:</b> ${escapar(a.sala)}</li></ul>`,
        `<p>Comprovante: ${r.inscricao_id}</p>`,
    ].join('\n');
}
function validarEncerramento(form, atividade, hashCodigo, agora) {
    if (!atividade)
        return { ok: false, motivo: 'Atividade não encontrada. Confira o código da atividade (ATV-...).' };
    if (String(form['E-mail'] ?? '').trim().toLowerCase() !== String(atividade.voluntario_email ?? '').toLowerCase())
        return { ok: false, motivo: 'O e-mail não é o do voluntário que cadastrou a atividade.' };
    if (hashCodigo !== atividade.codigo_gestao_hash)
        return { ok: false, motivo: 'Código de gestão incorreto.' };
    if (atividade.status === 'encerrada')
        return { ok: false, motivo: 'Esta turma já foi encerrada. O certificado foi enviado por e-mail.' };
    if (!['aberta', 'lotada'].includes(atividade.status))
        return { ok: false, motivo: `A atividade está com situação "${atividade.status}" e não pode ser encerrada.` };
    if (agora < `${atividade.data}T${atividade.hora_fim}`)
        return { ok: false, motivo: `A turma ainda não aconteceu (${String(atividade.data).split('-').reverse().join('/')} até ${atividade.hora_fim}). Volte depois do horário de término.` };
    return { ok: true, motivo: '' };
}
function camposPresenca(inscritos) {
    const campos = [];
    if (inscritos.length) {
        campos.push({
            fieldLabel: 'Presentes',
            fieldType: 'checkbox',
            requiredField: false,
            fieldOptions: { values: inscritos.map((i) => ({ option: `${i.nome_social} [${i.matricula}]` })) },
        });
    }
    else {
        campos.push({ fieldType: 'html', elementName: 'sem_inscritos', html: '<p>Nenhum aluno confirmado nesta turma.</p>' });
    }
    campos.push({ fieldLabel: 'Como foi a aula?', fieldType: 'textarea', requiredField: true, placeholder: 'Conte o que foi trabalhado, o que funcionou e o que poderia melhorar (sem citar nomes).' });
    return campos;
}
function matriculasPresentes(valor) {
    const lista = Array.isArray(valor) ? valor : valor ? [valor] : [];
    return lista.map((v) => String(v).match(/\[([^\]]+)\]$/)?.[1] ?? '').filter(Boolean);
}
function avisosDoDia(atividades, inscricoes, alunos, hoje, urlEncerrar) {
    const av = [];
    const alunoPor = new Map((alunos ?? []).map((a) => [a.matricula, a]));
    for (const a of atividades ?? []) {
        if (!a?.atividade_id)
            continue;
        const d = diasEntre(hoje, a.data);
        const quando = `${String(a.data).split('-').reverse().join('/')} às ${a.hora_inicio} (${a.sala})`;
        if (['aberta', 'lotada'].includes(a.status) && d === 2) {
            av.push({
                tipo: 'lembrete_voluntario',
                para: a.voluntario_email,
                assunto: `Lembrete: ${a.titulo} em 2 dias`,
                html: `<p>Olá! Sua atividade <b>${escapar(a.titulo)}</b> acontece em ${quando}, com ${a.inscritos} aluno(s) inscrito(s). Obrigado!</p>`,
                atividade_id: a.atividade_id,
            });
            for (const i of (inscricoes ?? []).filter((x) => x.atividade_id === a.atividade_id && x.status === 'confirmada')) {
                const al = alunoPor.get(i.matricula);
                if (!al?.responsavel_email)
                    continue;
                av.push({
                    tipo: 'lembrete_responsavel',
                    para: al.responsavel_email,
                    assunto: `Lembrete: ${a.titulo_publico || a.titulo} em 2 dias`,
                    html: `<p>Olá! Lembramos que <b>${escapar(al.nome_social)}</b> está inscrito(a) em <b>${escapar(a.titulo_publico || a.titulo)}</b>, ${quando}.</p>`,
                    atividade_id: a.atividade_id,
                });
            }
        }
        if (a.status === 'aberta' && d === 3 && Number(a.inscritos || 0) === 0) {
            av.push({
                tipo: 'sem_inscritos',
                para: a.voluntario_email,
                assunto: `Ainda sem inscritos: ${a.titulo}`,
                html: `<p>A atividade <b>${escapar(a.titulo)}</b> (${quando}) ainda não tem inscritos. A coordenação vai divulgar mais; se preferir remarcar, responda este e-mail.</p>`,
                atividade_id: a.atividade_id,
            });
        }
        if (['aberta', 'lotada'].includes(a.status) && d <= -2) {
            av.push({
                tipo: 'encerrar_pendente',
                para: a.voluntario_email,
                assunto: `Encerre a turma e baixe seu certificado: ${a.titulo}`,
                html: `<p>A atividade <b>${escapar(a.titulo)}</b> (${quando}) ainda não foi encerrada. Registre a presença e baixe seu certificado em <a href="${urlEncerrar}">${urlEncerrar}</a> usando o código de gestão.</p>`,
                atividade_id: a.atividade_id,
            });
        }
    }
    return av.filter((x) => EMAIL_RE.test(String(x.para ?? '')));
}
function indicadoresDoDia(atividades, hoje) {
    const lista = (atividades ?? []).filter((a) => a?.atividade_id);
    const futuras = lista.filter((a) => a.data >= hoje && ['aberta', 'lotada', 'em_revisao'].includes(a.status));
    return {
        proximos_7_dias: futuras.filter((a) => diasEntre(hoje, a.data) <= 7).map((a) => ({ titulo: a.titulo_publico || a.titulo, data: a.data, inscritos: Number(a.inscritos || 0), vagas: Number(a.vagas_max || 0), status: a.status, categoria: a.categoria })),
        em_revisao: lista.filter((a) => a.status === 'em_revisao').length,
        lotadas: lista.filter((a) => a.status === 'lotada').length,
        encerradas_total: lista.filter((a) => a.status === 'encerrada').length,
        horas_voluntariado: Math.round(lista.filter((a) => a.status === 'encerrada').reduce((s, a) => s + Number(a.carga_horaria_min || 0), 0) / 6) / 10,
    };
}

// ---- entrada ----

const s = $input.first().json;
const r = s.reserva;
const html = '<p>Uma atividade precisa de revisão antes de abrir as inscrições.</p>'
 + '<p><b>Motivo da sinalização:</b> ' + escapar(s.revisao.motivo) + '</p>'
 + '<p><b>' + escapar(s.titulo) + '</b> · ' + escapar(ROTULO_PUBLICO[s.publico] || s.publico) + ' · até ' + s.vagas_max + ' alunos</p>'
 + '<p>' + escapar(s.descricao) + '</p>'
 + '<p><b>Voluntário:</b> ' + escapar(s.voluntario_nome) + ' (' + escapar(s.voluntario_email) + ')<br><b>Quando:</b> ' + r.data.split('-').reverse().join('/') + ' ' + r.hora_inicio + '–' + r.hora_fim + ' · ' + escapar(r.sala) + '</p>'
 + '<p>Aprovar abre as inscrições. Reprovar cancela a atividade e libera a sala.</p>';
return [{ json: { ...s, revisao_html: html } }];
