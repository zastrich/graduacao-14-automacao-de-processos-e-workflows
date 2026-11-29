/**
 * Agenda Voluntária — Google Apps Script vinculado à planilha "Agenda Voluntária".
 *
 * Publicar como app da Web:  Implantar → Nova implantação → Tipo: App da Web
 *   Executar como: Eu  ·  Quem pode acessar: Qualquer pessoa
 * A URL termina em /exec e vai para APPS_SCRIPT_URL em scripts/.env.
 *
 * Segurança: toda requisição precisa de ?token=<API_TOKEN> (Propriedades do script).
 * No n8n o token fica na credencial "Apps Script Agenda (token)" (Query Auth).
 * Escritas usam LockService para impedir reserva dupla de sala ou de vaga.
 *
 * Ações (POST com JSON {"acao": "...", ...}):
 *   ping, gerarGrade, reservar, revisar, inscrever, encerrar, certificado
 * Guia completo: scripts/02-trabalho-tecnico/apps-script/LEIA-ME.md
 */

// ------------------------------------------------------------------ constantes
var ABAS = {
  slots: ['slot_id', 'data', 'hora_inicio', 'hora_fim', 'sala', 'status', 'atividade_id', 'atualizado_em'],
  atividades: [
    'atividade_id', 'titulo', 'descricao', 'titulo_publico', 'descricao_publica', 'categoria', 'publico',
    'voluntario_nome', 'voluntario_email', 'sala', 'data', 'hora_inicio', 'hora_fim', 'slot_ids', 'vagas_max',
    'inscritos', 'espera', 'status', 'codigo_gestao_hash', 'criado_em', 'encerrada_em', 'carga_horaria_min',
    'presentes', 'resumo_ia', 'certificado_url', 'motivo_revisao'
  ],
  alunos: ['matricula', 'nome_social', 'data_nascimento', 'responsavel_nome', 'responsavel_email', 'ativo'],
  inscricoes: ['inscricao_id', 'atividade_id', 'matricula', 'status', 'presente', 'criado_em', 'certificado_url'],
  config: ['chave', 'valor']
};

var CONFIG_PADRAO = [
  ['NOME_INSTITUICAO', 'Instituição Semear Futuro'],
  ['ANTECEDENCIA_DIAS', '7'],
  ['HORA_INICIO', '08:00'],
  ['HORA_FIM', '18:00'],
  ['DIAS_SEMANA', '1,2,3,4,5'],
  ['SALAS', 'Sala 1,Sala 2,Sala 3,Sala 4'],
  ['VAGAS_MAX', '30'],
  ['MAX_SLOTS_ATIVIDADE', '4'],
  ['EMAIL_COORDENACAO', '']
];

var COLUNAS_TEXTO = ['slot_id', 'data', 'hora_inicio', 'hora_fim', 'atividade_id', 'matricula', 'inscricao_id', 'data_nascimento', 'slot_ids', 'presentes'];

// ------------------------------------------------------------------ entrada HTTP
function doGet(e) {
  return responder_(executar_(e, { acao: (e && e.parameter && e.parameter.acao) || 'ping' }));
}

function doPost(e) {
  var corpo = {};
  try {
    corpo = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return responder_({ ok: false, erro: 'json_invalido' });
  }
  return responder_(executar_(e, corpo));
}

function executar_(e, corpo) {
  var token = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
  var recebido = (e && e.parameter && e.parameter.token) || corpo.token;
  if (!token || recebido !== token) return { ok: false, erro: 'nao_autorizado' };
  var acoes = {
    ping: function () { return { ok: true, versao: '1.0', fuso: Session.getScriptTimeZone(), agora: agoraIso_() }; },
    gerarGrade: function () { return gerarGrade_(Number(corpo.semanas || 4)); },
    reservar: function () { return comTrava_(function () { return reservar_(corpo); }); },
    revisar: function () { return comTrava_(function () { return revisar_(corpo); }); },
    inscrever: function () { return comTrava_(function () { return inscrever_(corpo); }); },
    encerrar: function () { return comTrava_(function () { return encerrar_(corpo); }); },
    certificado: function () { return certificado_(corpo); }
  };
  var fn = acoes[corpo.acao];
  if (!fn) return { ok: false, erro: 'acao_desconhecida', acao: corpo.acao };
  try {
    return fn();
  } catch (err) {
    console.error(err);
    return { ok: false, erro: 'falha_interna', detalhe: String(err && err.message || err).slice(0, 300) };
  }
}

function responder_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function comTrava_(fn) {
  var trava = LockService.getScriptLock();
  if (!trava.tryLock(20000)) return { ok: false, erro: 'ocupado_tente_novamente' };
  try {
    return fn();
  } finally {
    SpreadsheetApp.flush();
    trava.releaseLock();
  }
}

// ------------------------------------------------------------------ utilidades de planilha
function planilha_() { return SpreadsheetApp.getActiveSpreadsheet(); }

function aba_(nome) {
  var a = planilha_().getSheetByName(nome);
  if (!a) throw new Error('Aba não encontrada: ' + nome + '. Rode configurarPlanilha() no editor.');
  return a;
}

/** Lê uma aba como lista de objetos { coluna: valor, _linha: n }. */
function ler_(nome) {
  var a = aba_(nome);
  var valores = a.getDataRange().getDisplayValues();
  if (valores.length < 2) return [];
  var cab = valores[0];
  var out = [];
  for (var i = 1; i < valores.length; i++) {
    if (valores[i].join('') === '') continue;
    var o = { _linha: i + 1 };
    for (var c = 0; c < cab.length; c++) o[cab[c]] = valores[i][c];
    out.push(o);
  }
  return out;
}

function cabecalho_(nome) { return aba_(nome).getRange(1, 1, 1, aba_(nome).getLastColumn()).getValues()[0]; }

function anexar_(nome, obj) {
  var cab = cabecalho_(nome);
  aba_(nome).appendRow(cab.map(function (c) { return obj[c] === undefined ? '' : obj[c]; }));
}

function atualizar_(nome, linha, campos) {
  var a = aba_(nome);
  var cab = cabecalho_(nome);
  Object.keys(campos).forEach(function (k) {
    var col = cab.indexOf(k);
    if (col >= 0) a.getRange(linha, col + 1).setValue(campos[k]);
  });
}

function config_() {
  var mapa = {};
  CONFIG_PADRAO.forEach(function (p) { mapa[p[0]] = p[1]; });
  try {
    ler_('config').forEach(function (r) { if (r.chave) mapa[r.chave] = String(r.valor); });
  } catch (e) { /* sem aba config: usa padrões */ }
  return mapa;
}

function agoraIso_() { return Utilities.formatDate(new Date(), 'America/Sao_Paulo', "yyyy-MM-dd'T'HH:mm:ssXXX"); }
function hojeIso_() { return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd'); }

function diasEntre_(deIso, ateIso) {
  var a = Date.UTC(+deIso.slice(0, 4), +deIso.slice(5, 7) - 1, +deIso.slice(8, 10));
  var b = Date.UTC(+ateIso.slice(0, 4), +ateIso.slice(5, 7) - 1, +ateIso.slice(8, 10));
  return Math.round((b - a) / 86400000);
}

function somarDias_(iso, n) {
  var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));
  d.setUTCDate(d.getUTCDate() + n);
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}

function minutos_(hhmm) { var p = String(hhmm).split(':'); return Number(p[0]) * 60 + Number(p[1]); }
function hhmm_(min) { return ('0' + Math.floor(min / 60)).slice(-2) + ':' + ('0' + (min % 60)).slice(-2); }

function sha256_(texto) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(texto), Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function codigoAleatorio_(n) {
  var alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var s = '';
  for (var i = 0; i < n; i++) s += alfabeto.charAt(Math.floor(Math.random() * alfabeto.length));
  return s;
}

function novoId_(prefixo) {
  return prefixo + '-' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyyMMdd') + '-' + codigoAleatorio_(5);
}

function idade_(nascIso, naDataIso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nascIso)) return -1;
  var anos = +naDataIso.slice(0, 4) - +nascIso.slice(0, 4);
  if (naDataIso.slice(5) < nascIso.slice(5)) anos--;
  return anos;
}

function publicoCompativel_(publico, idade) {
  if (publico === 'criancas_6_11') return idade >= 6 && idade <= 11;
  if (publico === 'adolescentes_12_17') return idade >= 12 && idade <= 17;
  return idade >= 0; // familias e todos
}

// ------------------------------------------------------------------ ações
/** Cria slots livres das salas para as próximas semanas, sem duplicar os existentes. */
function gerarGrade_(semanas) {
  var cfg = config_();
  var salas = cfg.SALAS.split(',').map(function (s) { return s.trim(); }).filter(String);
  var dias = cfg.DIAS_SEMANA.split(',').map(Number);
  var ini = minutos_(cfg.HORA_INICIO), fim = minutos_(cfg.HORA_FIM);
  var existentes = {};
  ler_('slots').forEach(function (s) { existentes[s.slot_id] = true; });
  var hoje = hojeIso_();
  var novos = [];
  for (var d = 0; d < semanas * 7; d++) {
    var data = somarDias_(hoje, d);
    var diaSemana = new Date(data + 'T12:00:00Z').getUTCDay();
    if (dias.indexOf(diaSemana) < 0) continue;
    salas.forEach(function (sala, iSala) {
      for (var m = ini; m + 30 <= fim; m += 30) {
        var id = data + '_S' + (iSala + 1) + '_' + hhmm_(m).replace(':', '');
        if (existentes[id]) continue;
        novos.push([id, data, hhmm_(m), hhmm_(m + 30), sala, 'livre', '', agoraIso_()]);
      }
    });
  }
  if (novos.length) {
    var a = aba_('slots');
    a.getRange(a.getLastRow() + 1, 1, novos.length, novos[0].length).setNumberFormat('@').setValues(novos);
  }
  return { ok: true, criados: novos.length };
}

/** Reserva slots consecutivos e grava a atividade. */
function reservar_(c) {
  var cfg = config_();
  var ids = (c.slot_ids || []).map(String);
  if (!ids.length || ids.length > Number(cfg.MAX_SLOTS_ATIVIDADE)) return { ok: false, erro: 'slots_invalidos' };
  var vagas = Number(c.vagas_max);
  if (!(vagas >= 1 && vagas <= Number(cfg.VAGAS_MAX))) return { ok: false, erro: 'vagas_invalidas' };
  var slots = ler_('slots');
  var escolhidos = ids.map(function (id) { return slots.filter(function (s) { return s.slot_id === id; })[0]; });
  if (escolhidos.some(function (s) { return !s; })) return { ok: false, erro: 'slot_inexistente' };
  if (escolhidos.some(function (s) { return s.status !== 'livre'; })) return { ok: false, erro: 'slot_ocupado' };
  escolhidos.sort(function (a, b) { return minutos_(a.hora_inicio) - minutos_(b.hora_inicio); });
  for (var i = 0; i < escolhidos.length; i++) {
    if (escolhidos[i].sala !== escolhidos[0].sala || escolhidos[i].data !== escolhidos[0].data) return { ok: false, erro: 'slots_nao_consecutivos' };
    if (i > 0 && escolhidos[i].hora_inicio !== escolhidos[i - 1].hora_fim) return { ok: false, erro: 'slots_nao_consecutivos' };
  }
  var data = escolhidos[0].data;
  if (diasEntre_(hojeIso_(), data) < Number(cfg.ANTECEDENCIA_DIAS)) return { ok: false, erro: 'antecedencia_insuficiente' };

  var id = novoId_('ATV');
  var codigo = codigoAleatorio_(6);
  var status = c.adequado === false ? 'em_revisao' : 'aberta';
  escolhidos.forEach(function (s) { atualizar_('slots', s._linha, { status: 'reservado', atividade_id: id, atualizado_em: agoraIso_() }); });
  anexar_('atividades', {
    atividade_id: id,
    titulo: String(c.titulo || '').slice(0, 120),
    descricao: String(c.descricao || '').slice(0, 1500),
    titulo_publico: String(c.titulo_publico || c.titulo || '').slice(0, 120),
    descricao_publica: String(c.descricao_publica || c.descricao || '').slice(0, 1500),
    categoria: c.categoria || 'outros',
    publico: c.publico || 'todos',
    voluntario_nome: String(c.voluntario_nome || '').slice(0, 120),
    voluntario_email: String(c.voluntario_email || '').toLowerCase(),
    sala: escolhidos[0].sala,
    data: data,
    hora_inicio: escolhidos[0].hora_inicio,
    hora_fim: escolhidos[escolhidos.length - 1].hora_fim,
    slot_ids: ids.join(','),
    vagas_max: vagas,
    inscritos: 0,
    espera: 0,
    status: status,
    codigo_gestao_hash: sha256_(codigo),
    criado_em: agoraIso_(),
    motivo_revisao: status === 'em_revisao' ? String(c.motivo_ia || '').slice(0, 500) : ''
  });
  formatarTexto_('atividades');
  return {
    ok: true, atividade_id: id, codigo_gestao: codigo, status: status, sala: escolhidos[0].sala, data: data,
    hora_inicio: escolhidos[0].hora_inicio, hora_fim: escolhidos[escolhidos.length - 1].hora_fim
  };
}

/** Resultado da revisão da coordenação (AV-1R). Cancelada libera os slots. */
function revisar_(c) {
  var atv = ler_('atividades').filter(function (a) { return a.atividade_id === c.atividade_id; })[0];
  if (!atv) return { ok: false, erro: 'atividade_inexistente' };
  if (atv.status !== 'em_revisao') return { ok: false, erro: 'nao_esta_em_revisao', status: atv.status };
  var novo = c.aprovado === true ? 'aberta' : 'cancelada';
  atualizar_('atividades', atv._linha, { status: novo, motivo_revisao: String(c.motivo || atv.motivo_revisao || '').slice(0, 500) });
  if (novo === 'cancelada') liberarSlots_(atv.atividade_id);
  return { ok: true, status: novo };
}

function liberarSlots_(atividadeId) {
  ler_('slots').forEach(function (s) {
    if (s.atividade_id === atividadeId) atualizar_('slots', s._linha, { status: 'livre', atividade_id: '', atualizado_em: agoraIso_() });
  });
}

/** Inscreve um aluno (confirmada ou lista de espera). */
function inscrever_(c) {
  var atv = ler_('atividades').filter(function (a) { return a.atividade_id === c.atividade_id; })[0];
  if (!atv) return { ok: false, erro: 'atividade_inexistente' };
  if (['aberta', 'lotada'].indexOf(atv.status) < 0) return { ok: false, erro: 'atividade_indisponivel', status: atv.status };
  if (diasEntre_(hojeIso_(), atv.data) < 1) return { ok: false, erro: 'inscricoes_encerradas' };
  var aluno = ler_('alunos').filter(function (a) { return a.matricula === String(c.matricula); })[0];
  if (!aluno || String(aluno.ativo).toLowerCase() !== 'sim') return { ok: false, erro: 'aluno_invalido' };
  if (!publicoCompativel_(atv.publico, idade_(aluno.data_nascimento, atv.data))) return { ok: false, erro: 'faixa_etaria' };
  var todas = ler_('inscricoes');
  var doAluno = todas.filter(function (i) { return i.matricula === aluno.matricula && i.status !== 'cancelada'; });
  if (doAluno.some(function (i) { return i.atividade_id === atv.atividade_id; })) return { ok: false, erro: 'ja_inscrito' };
  var atividades = ler_('atividades');
  var conflito = doAluno.some(function (i) {
    var o = atividades.filter(function (a) { return a.atividade_id === i.atividade_id; })[0];
    return o && o.data === atv.data && minutos_(o.hora_inicio) < minutos_(atv.hora_fim) && minutos_(atv.hora_inicio) < minutos_(o.hora_fim);
  });
  if (conflito) return { ok: false, erro: 'conflito_horario' };

  var confirmadas = todas.filter(function (i) { return i.atividade_id === atv.atividade_id && i.status === 'confirmada'; }).length;
  var naEspera = todas.filter(function (i) { return i.atividade_id === atv.atividade_id && i.status === 'espera'; }).length;
  var status = confirmadas < Number(atv.vagas_max) ? 'confirmada' : 'espera';
  var id = novoId_('INS');
  anexar_('inscricoes', { inscricao_id: id, atividade_id: atv.atividade_id, matricula: aluno.matricula, status: status, presente: '', criado_em: agoraIso_() });
  formatarTexto_('inscricoes');
  var inscritos = confirmadas + (status === 'confirmada' ? 1 : 0);
  atualizar_('atividades', atv._linha, {
    inscritos: inscritos,
    espera: naEspera + (status === 'espera' ? 1 : 0),
    status: inscritos >= Number(atv.vagas_max) ? 'lotada' : 'aberta'
  });
  return {
    ok: true, inscricao_id: id, status: status, posicao_espera: status === 'espera' ? naEspera + 1 : 0,
    atividade: { titulo: atv.titulo_publico || atv.titulo, data: atv.data, hora_inicio: atv.hora_inicio, hora_fim: atv.hora_fim, sala: atv.sala },
    responsavel_email: aluno.responsavel_email, responsavel_nome: aluno.responsavel_nome, nome_social: aluno.nome_social
  };
}

/** Encerra a turma: confere o código, marca presença e calcula a carga horária. */
function encerrar_(c) {
  var atv = ler_('atividades').filter(function (a) { return a.atividade_id === c.atividade_id; })[0];
  if (!atv) return { ok: false, erro: 'atividade_inexistente' };
  if (sha256_(String(c.codigo || '').toUpperCase().trim()) !== atv.codigo_gestao_hash) return { ok: false, erro: 'codigo_invalido' };
  if (String(c.email || '').toLowerCase() !== String(atv.voluntario_email).toLowerCase()) return { ok: false, erro: 'email_nao_confere' };
  if (atv.status === 'encerrada') return { ok: false, erro: 'ja_encerrada' };
  if (['aberta', 'lotada'].indexOf(atv.status) < 0) return { ok: false, erro: 'status_invalido', status: atv.status };
  var fim = atv.data + 'T' + atv.hora_fim;
  var agora = Utilities.formatDate(new Date(), 'America/Sao_Paulo', "yyyy-MM-dd'T'HH:mm");
  if (agora < fim) return { ok: false, erro: 'ainda_nao_aconteceu' };
  var presentes = (c.presentes || []).map(String);
  ler_('inscricoes').forEach(function (i) {
    if (i.atividade_id === atv.atividade_id && i.status === 'confirmada') {
      atualizar_('inscricoes', i._linha, { presente: presentes.indexOf(i.matricula) >= 0 ? 'sim' : 'nao' });
    }
  });
  var carga = minutos_(atv.hora_fim) - minutos_(atv.hora_inicio);
  atualizar_('atividades', atv._linha, {
    status: 'encerrada', encerrada_em: agoraIso_(), carga_horaria_min: carga, presentes: presentes.length,
    resumo_ia: String(c.resumo_ia || '').slice(0, 1500)
  });
  return { ok: true, carga_horaria_min: carga, presentes: presentes.length };
}

/** Gera o certificado em PDF a partir do modelo do Google Docs. */
function certificado_(c) {
  var props = PropertiesService.getScriptProperties();
  var modeloId = props.getProperty('TEMPLATE_CERTIFICADO_ID');
  var pastaId = props.getProperty('PASTA_CERTIFICADOS_ID');
  if (!modeloId || !pastaId) return { ok: false, erro: 'modelo_ou_pasta_nao_configurados' };
  var atv = ler_('atividades').filter(function (a) { return a.atividade_id === c.atividade_id; })[0];
  if (!atv) return { ok: false, erro: 'atividade_inexistente' };
  if (atv.status !== 'encerrada') return { ok: false, erro: 'turma_nao_encerrada' };
  var cfg = config_();
  var nome, papel, insc = null;
  if (c.tipo === 'aluno') {
    insc = ler_('inscricoes').filter(function (i) { return i.atividade_id === atv.atividade_id && i.matricula === String(c.matricula); })[0];
    if (!insc || insc.presente !== 'sim') return { ok: false, erro: 'aluno_sem_presenca' };
    var aluno = ler_('alunos').filter(function (a) { return a.matricula === insc.matricula; })[0];
    nome = aluno ? aluno.nome_social : insc.matricula;
    papel = 'participou da atividade';
  } else {
    nome = atv.voluntario_nome;
    papel = 'atuou como voluntário(a) na atividade';
  }
  var horas = (Number(atv.carga_horaria_min) / 60).toFixed(1).replace('.0', '').replace('.', ',');
  var codigoValidacao = sha256_(atv.atividade_id + '|' + (c.tipo || 'voluntario') + '|' + (c.matricula || '')).slice(0, 12).toUpperCase();
  var dataBr = atv.data.slice(8, 10) + '/' + atv.data.slice(5, 7) + '/' + atv.data.slice(0, 4);

  var pasta = DriveApp.getFolderById(pastaId);
  var copia = DriveApp.getFileById(modeloId).makeCopy('Certificado ' + atv.atividade_id + ' ' + nome, pasta);
  var doc = DocumentApp.openById(copia.getId());
  var corpo = doc.getBody();
  var trocas = {
    '{{nome}}': nome, '{{papel}}': papel, '{{atividade}}': atv.titulo_publico || atv.titulo, '{{data}}': dataBr,
    '{{carga}}': horas + ' hora(s)', '{{sala}}': atv.sala, '{{instituicao}}': cfg.NOME_INSTITUICAO,
    '{{codigo}}': codigoValidacao, '{{emissao}}': Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy')
  };
  Object.keys(trocas).forEach(function (k) { corpo.replaceText(k.replace(/[{}]/g, '\\$&'), String(trocas[k])); });
  doc.saveAndClose();
  var pdf = copia.getAs(MimeType.PDF).setName('certificado-' + atv.atividade_id + (c.tipo === 'aluno' ? '-' + c.matricula : '') + '.pdf');
  var arquivoPdf = pasta.createFile(pdf);
  copia.setTrashed(true);
  if (c.tipo === 'aluno' && insc) atualizar_('inscricoes', insc._linha, { certificado_url: arquivoPdf.getUrl() });
  else atualizar_('atividades', atv._linha, { certificado_url: arquivoPdf.getUrl() });
  return {
    ok: true, url: arquivoPdf.getUrl(), nome_arquivo: arquivoPdf.getName(), codigo_validacao: codigoValidacao,
    pdf_base64: Utilities.base64Encode(pdf.getBytes())
  };
}

function formatarTexto_(nomeAba) {
  var a = aba_(nomeAba);
  var cab = cabecalho_(nomeAba);
  COLUNAS_TEXTO.forEach(function (c) {
    var col = cab.indexOf(c);
    if (col >= 0) a.getRange(2, col + 1, Math.max(a.getMaxRows() - 1, 1), 1).setNumberFormat('@');
  });
}

// ------------------------------------------------------------------ configuração (rodar no editor)
/** Cria as abas, cabeçalhos, configuração padrão e o token. Rode uma vez pelo editor. */
function configurarPlanilha() {
  var ss = planilha_();
  Object.keys(ABAS).forEach(function (nome) {
    var a = ss.getSheetByName(nome) || ss.insertSheet(nome);
    if (a.getLastRow() === 0) {
      a.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]]).setFontWeight('bold');
      a.setFrozenRows(1);
    }
    formatarTexto_(nome);
  });
  var cfgAba = ss.getSheetByName('config');
  if (cfgAba.getLastRow() < 2) cfgAba.getRange(2, 1, CONFIG_PADRAO.length, 2).setValues(CONFIG_PADRAO);
  var padrao = ss.getSheetByName('Página1') || ss.getSheetByName('Sheet1');
  if (padrao && padrao.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(padrao);
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('API_TOKEN')) props.setProperty('API_TOKEN', Utilities.getUuid().replace(/-/g, ''));
  Logger.log('Planilha configurada. API_TOKEN (copie para APPS_SCRIPT_TOKEN no scripts/.env): ' + props.getProperty('API_TOKEN'));
}

/** Cria o modelo do certificado no Google Docs e a pasta "Certificados" no Drive. */
function criarModeloCertificado() {
  var props = PropertiesService.getScriptProperties();
  var pasta = props.getProperty('PASTA_CERTIFICADOS_ID')
    ? DriveApp.getFolderById(props.getProperty('PASTA_CERTIFICADOS_ID'))
    : DriveApp.createFolder('Certificados - Agenda Voluntária');
  props.setProperty('PASTA_CERTIFICADOS_ID', pasta.getId());
  var doc = DocumentApp.create('Modelo - Certificado Agenda Voluntária');
  var corpo = doc.getBody();
  corpo.setMarginTop(72).setMarginBottom(72);
  corpo.appendParagraph('{{instituicao}}').setHeading(DocumentApp.ParagraphHeading.HEADING2).setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  corpo.appendParagraph('CERTIFICADO').setHeading(DocumentApp.ParagraphHeading.TITLE).setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  corpo.appendParagraph('');
  var texto = corpo.appendParagraph('Certificamos que {{nome}} {{papel}} "{{atividade}}", realizada em {{data}} na {{sala}}, com carga horária de {{carga}}.')
    .setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY).setLineSpacing(1.5);
  texto.editAsText().setFontSize(14);
  corpo.appendParagraph('');
  var agradecimento = corpo.appendParagraph('Agradecemos a dedicação, que transforma a vida de crianças, adolescentes e famílias da nossa comunidade.')
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  agradecimento.editAsText().setItalic(true);
  corpo.appendParagraph('');
  var rodape = corpo.appendParagraph('Emitido em {{emissao}} · Código de validação: {{codigo}}').setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  rodape.editAsText().setFontSize(9);
  doc.saveAndClose();
  DriveApp.getFileById(doc.getId()).moveTo(pasta);
  props.setProperty('TEMPLATE_CERTIFICADO_ID', doc.getId());
  Logger.log('Modelo: ' + doc.getUrl() + ' · Pasta: ' + pasta.getUrl());
}

/** Carrega 20 alunos fictícios para testes (nunca use dados reais no desenvolvimento). */
function carregarAlunosFicticios() {
  var a = aba_('alunos');
  if (a.getLastRow() > 1) { Logger.log('A aba alunos já tem dados; nada foi alterado.'); return; }
  var nomes = ['Ana', 'Bruno', 'Carla', 'Davi', 'Elisa', 'Felipe', 'Gabi', 'Heitor', 'Isis', 'João', 'Kauã', 'Luna', 'Miguel', 'Nina', 'Otávio', 'Pietra', 'Rafa', 'Sofia', 'Theo', 'Valentina'];
  var hoje = new Date();
  var linhas = nomes.map(function (n, i) {
    var idade = 6 + (i % 12);
    var nasc = new Date(hoje.getFullYear() - idade, (i * 5) % 12, 1 + (i % 27));
    return ['M' + ('000' + (i + 1)).slice(-4), n + ' (fictício)', Utilities.formatDate(nasc, 'America/Sao_Paulo', 'yyyy-MM-dd'), 'Responsável de ' + n, 'responsavel' + (i + 1) + '@example.com', 'sim'];
  });
  a.getRange(2, 1, linhas.length, linhas[0].length).setNumberFormat('@').setValues(linhas);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Agenda Voluntária')
    .addItem('1. Configurar planilha', 'configurarPlanilha')
    .addItem('2. Criar modelo de certificado', 'criarModeloCertificado')
    .addItem('3. Carregar alunos fictícios', 'carregarAlunosFicticios')
    .addItem('4. Gerar grade (4 semanas)', 'gerarGradeMenu')
    .addToUi();
}

function gerarGradeMenu() { Logger.log(JSON.stringify(gerarGrade_(4))); }
