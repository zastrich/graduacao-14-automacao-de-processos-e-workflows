/**
 * Gera o Trabalho Teórico formatado no Google Docs.
 *
 * Como usar (Apps Script, projeto avulso na conta do aluno):
 *   1. Cole este arquivo no editor do Apps Script.
 *   2. Rode criarDocumento() UMA vez: ele cria o Google Doc na pasta do trabalho e mostra o ID no log.
 *      (Ou preencha DOC_ID com um documento existente.)
 *   3. Rode populateDocument() sempre que quiser regenerar o documento inteiro (ele limpa e reescreve).
 *
 * Formatação reproduz o trabalho anterior já finalizado (Desenvolvimento de Aplicações e Automações com Low Code):
 *   - capa e folha de rosto: tudo centralizado e SEM negrito, "UniFECAF" em caixa mista;
 *   - títulos SEM numeração: H1 centralizado, negrito, 18; H2 à esquerda, sem negrito, 14;
 *   - texto corrido e listas JUSTIFICADOS, Roboto 11;
 *   - Sumário automático do Docs (pontilhado + número de página): o Apps Script não cria sumário, então ele é
 *     inserido pelo menu do Docs logo após a geração (parágrafo reservado sob o título "Sumário");
 *   - blocos de código/diagramas em caixa cinza com borda (tabela de 1 célula), Roboto Mono 9;
 *   - tabelas com borda e texto 10, cabeçalho em negrito;
 *   - links reais (azul sublinhado) no apêndice; sem imagens embutidas (os prints ficam no repositório).
 */

// ============================================================
// CONFIGURAÇÃO DO TRABALHO (é a única parte que muda de uma disciplina para outra)
// ============================================================
var DOC_ID = '';                                       // preenchido após criarDocumento()
var PASTA_ID = '1QUFS53RPser7LtZ4me0b8MmHXXUunkwn';    // pasta "Automação de Processos e Workflows" no Drive
var NOME_DOC = 'Automação de Processos e Workflows - Trabalho Teórico';
var AUTOR = 'ROBERT FERNANDO SCHWEPPE';
var TITULO = 'AI Workflow: Automações Inteligentes de Ponta a Ponta com n8n';
var DISCIPLINA = 'Automação de Processos e Workflows';
var CIDADE = 'Curitiba';
var ANO = '2026';
var URL_REPO = 'https://github.com/zastrich/graduacao-14-automacao-de-processos-e-workflows';
var URL_PRINTS = URL_REPO + '/tree/main/assets/prints';
var URL_VIDEO = 'https://youtu.be/c3SkA3wx-i0';

function criarDocumento() {
  var doc = DocumentApp.create(NOME_DOC);
  var arq = DriveApp.getFileById(doc.getId());
  arq.moveTo(DriveApp.getFolderById(PASTA_ID));
  Logger.log('DOC_ID = ' + doc.getId());
  Logger.log('URL = ' + doc.getUrl());
  PropertiesService.getScriptProperties().setProperty('DOC_ID', doc.getId());
  return doc.getId();
}

function populateDocument() {
  var docId = DOC_ID || PropertiesService.getScriptProperties().getProperty('DOC_ID');
  if (!docId) { throw new Error('Rode criarDocumento() antes (ou preencha DOC_ID).'); }
  var doc = DocumentApp.openById(docId);
  var body = doc.getBody();
  body.clear();

  // === ESTILOS ===
  var styleNormal = {};
  styleNormal[DocumentApp.Attribute.FONT_FAMILY] = 'Roboto';
  styleNormal[DocumentApp.Attribute.FONT_SIZE] = 11;
  styleNormal[DocumentApp.Attribute.BOLD] = false;
  styleNormal[DocumentApp.Attribute.ITALIC] = false;
  styleNormal[DocumentApp.Attribute.UNDERLINE] = false;
  styleNormal[DocumentApp.Attribute.FOREGROUND_COLOR] = '#000000';

  var styleH1 = {};
  styleH1[DocumentApp.Attribute.FONT_FAMILY] = 'Roboto';
  styleH1[DocumentApp.Attribute.FONT_SIZE] = 18;
  styleH1[DocumentApp.Attribute.BOLD] = true;
  styleH1[DocumentApp.Attribute.FOREGROUND_COLOR] = '#000000';

  var styleH2 = {};
  styleH2[DocumentApp.Attribute.FONT_FAMILY] = 'Roboto';
  styleH2[DocumentApp.Attribute.FONT_SIZE] = 14;
  styleH2[DocumentApp.Attribute.BOLD] = false;
  styleH2[DocumentApp.Attribute.FOREGROUND_COLOR] = '#000000';

  var styleTabela = {};
  styleTabela[DocumentApp.Attribute.FONT_FAMILY] = 'Roboto';
  styleTabela[DocumentApp.Attribute.FONT_SIZE] = 10;
  styleTabela[DocumentApp.Attribute.BOLD] = false;
  styleTabela[DocumentApp.Attribute.FOREGROUND_COLOR] = '#000000';

  var styleCode = {};
  styleCode[DocumentApp.Attribute.FONT_FAMILY] = 'Roboto Mono';
  styleCode[DocumentApp.Attribute.FONT_SIZE] = 9;
  styleCode[DocumentApp.Attribute.BOLD] = false;
  styleCode[DocumentApp.Attribute.FOREGROUND_COLOR] = '#000000';

  // === FUNÇÕES AUXILIARES ===
  // Formatação direta nos títulos (setHeading primeiro, depois os atributos). Testei definir o estilo de
  // título do documento (setHeadingAttributes): o Docs ignorou negrito/alinhamento e o sumário continuou
  // em negrito, então o caminho que funciona é este.
  function addHeading1(text) {
    var p = body.appendParagraph(text);
    p.setHeading(DocumentApp.ParagraphHeading.HEADING1);
    p.setAttributes(styleH1);
    p.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    return p;
  }

  function addHeading2(text) {
    var p = body.appendParagraph(text);
    p.setHeading(DocumentApp.ParagraphHeading.HEADING2);
    p.setAttributes(styleH2);
    p.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
    return p;
  }

  function addParagraph(text) {
    var p = body.appendParagraph(text);
    p.setHeading(DocumentApp.ParagraphHeading.NORMAL);
    p.setAttributes(styleNormal);
    p.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
    p.setLineSpacing(1.15);
    return p;
  }

  function addBoldParagraph(text) {
    var p = addParagraph(text);
    p.setBold(true);
    p.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
    return p;
  }

  function addBullet(text) {
    var item = body.appendListItem(text);
    item.setGlyphType(DocumentApp.GlyphType.BULLET);
    item.setAttributes(styleNormal);
    item.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
    item.setLineSpacing(1.15);
    return item;
  }

  // Bloco de código/diagrama: caixa cinza com borda (tabela de 1 célula), uma linha por parágrafo.
  function addCodeBlock(lines) {
    var table = body.appendTable([[lines[0]]]);
    table.setBorderWidth(1);
    table.setBorderColor('#555555');
    var cell = table.getCell(0, 0);
    cell.setBackgroundColor('#f3f4f6');
    cell.setPaddingTop(6);
    cell.setPaddingBottom(6);
    cell.setPaddingLeft(6);
    cell.setPaddingRight(6);
    for (var i = 1; i < lines.length; i++) { cell.appendParagraph(lines[i]); }
    for (var k = 0; k < cell.getNumChildren(); k++) {
      var par = cell.getChild(k).asParagraph();
      par.setAttributes(styleCode);
      par.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
      par.setSpacingAfter(0);
      par.setSpacingBefore(0);
      par.setLineSpacing(1);
    }
    return table;
  }

  function addTable(headers, rows) {
    var table = body.appendTable([headers].concat(rows));
    table.setBorderWidth(1);
    table.setBorderColor('#000000');
    for (var r = 0; r < table.getNumRows(); r++) {
      for (var c = 0; c < table.getRow(r).getNumCells(); c++) {
        var cell = table.getRow(r).getCell(c);
        var par = cell.getChild(0).asParagraph();
        par.setAttributes(styleTabela);
        par.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
        par.setLineSpacing(1);
        if (r === 0) { par.setBold(true); }
      }
    }
    return table;
  }

  function addSpacer() { addParagraph(''); }

  // Parágrafo com um link real no final: "rótulo URL".
  function addLink(rotulo, url) {
    var p = addParagraph(rotulo + url);
    p.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
    var t = p.editAsText();
    t.setLinkUrl(rotulo.length, rotulo.length + url.length - 1, url);
    return p;
  }

  // Centraliza um parágrafo de capa/folha de rosto (sem negrito, como no trabalho anterior).
  function addCentered(text, size) {
    var p = body.appendParagraph(text);
    p.setHeading(DocumentApp.ParagraphHeading.NORMAL);
    p.setAttributes(styleNormal);
    p.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    if (size) { p.setFontSize(size); }
    return p;
  }

  function spacers(n) { for (var i = 0; i < n; i++) { addSpacer(); } }

  // ============================================================
  // CAPA
  // ============================================================
  spacers(4);
  addCentered('UniFECAF');
  addCentered('GRADUAÇÃO IA E AUTOMAÇÃO DIGITAL');
  spacers(3);
  addCentered(AUTOR);
  spacers(3);
  addCentered(TITULO, 12);
  spacers(6);
  addCentered(CIDADE.toUpperCase());
  addCentered(ANO);
  body.appendPageBreak();

  // ============================================================
  // FOLHA DE ROSTO
  // ============================================================
  spacers(3);
  addCentered(AUTOR);
  spacers(2);
  addCentered(TITULO, 12);
  spacers(2);
  addCentered('Trabalho apresentado à disciplina ' + DISCIPLINA + ', como requisito parcial de avaliação da disciplina.');
  spacers(5);
  addCentered(CIDADE.toUpperCase());
  addCentered(ANO);
  body.appendPageBreak();

  // ============================================================
  // SUMÁRIO
  // O Apps Script NÃO consegue criar um sumário automático (nem a API do Docs). Fica um parágrafo
  // reservado aqui; depois da geração, insira o sumário pelo menu do Docs (Inserir > Índice > com
  // número de página e pontilhado) com o cursor nesse parágrafo. A skill de geração automatiza esse passo.
  // ============================================================
  addHeading1('Sumário');
  addSpacer();
  body.appendPageBreak();

  // ============================================================
  // INTRODUÇÃO
  // ============================================================
  addHeading1('Introdução');
  addSpacer();
  addParagraph('Este trabalho apresenta cinco automações construídas no n8n que substituem processos operacionais feitos à mão: a triagem de e-mails de suporte, a triagem de reclamações de clientes, o reembolso de despesas com leitura de nota fiscal, a agenda de uma instituição social que recebe voluntários e a central que vigia os erros de todos os outros fluxos. São 13 workflows publicados em uma instância local do n8n 2.43.8, com IA do Google Gemini em todos os processos, integrações com 11 serviços e APIs e uma rodada de testes ponta a ponta feita com contas e serviços reais.');
  addSpacer();
  addParagraph('O documento segue o roteiro pedido no enunciado e dá mais espaço às decisões de projeto do que à descrição dos recursos da ferramenta. Cada seção responde a uma pergunta: qual processo foi escolhido e qual problema ele resolve, como o trabalho era feito antes, como o workflow está organizado, quais sistemas ele integra, o que a IA faz e o que ela não faz, o que acontece quando algo falha e como credenciais e dados pessoais são protegidos.');
  addSpacer();
  addParagraph('A ideia que organiza todo o projeto cabe em uma frase: a IA classifica, lê e resume; o código decide; uma pessoa aprova o que é crítico. Essa divisão se repete em todos os fluxos e é o que torna a automação confiável.');
  body.appendPageBreak();

  // ============================================================
  // PROCESSO ESCOLHIDO E PROBLEMA IDENTIFICADO
  // ============================================================
  addHeading1('Processo Escolhido e Problema Identificado');
  addSpacer();
  addParagraph('Em uma empresa em crescimento, as solicitações chegam por e-mail, formulários e outros sistemas. Alguém precisa ler cada uma, decidir o que fazer, copiar os dados para outra ferramenta e avisar outra pessoa. Quando o volume aumenta, aparecem os problemas descritos no enunciado: retrabalho, informações duplicadas, atrasos, encaminhamentos errados e falta de histórico. E quando uma automação falha, ninguém percebe.');
  addSpacer();
  addParagraph('Em vez de automatizar um único processo, foram escolhidos cinco, de áreas diferentes, para mostrar que o mesmo padrão de arquitetura serve a contextos distintos:');
  addSpacer();
  addTable(
    ['Código', 'Processo (área)', 'Entrada', 'Problema que resolve'],
    [
      ['F01', 'Triagem de e-mails de suporte (atendimento)', 'E-mails recebidos na caixa de suporte', 'E-mails urgentes se perdem no meio dos demais, spam consome tempo e ninguém registra o histórico'],
      ['F07', 'Triagem de reclamações v2 (atendimento)', 'Formulário de reclamação', 'Reclamações repetidas, casos graves sem prioridade e clientes sem resposta no prazo'],
      ['F06', 'Reembolso com leitura de nota fiscal (financeiro)', 'Formulário com foto ou PDF do comprovante', 'Digitação manual de notas, comprovantes duplicados e política de limites aplicada de forma desigual'],
      ['AV', 'Agenda Voluntária de uma instituição social (operações / educação)', 'Formulários de voluntários e alunos', 'Salas reservadas em dobro, alunos sem saber o que está aberto, vagas sem controle e voluntário sem comprovante de horas'],
      ['F14', 'Central de erros e relatório diário (operação de TI)', 'Falhas de qualquer workflow', 'Falhas silenciosas, alertas repetidos e informações sensíveis vazando em mensagens de erro']
    ]
  );
  addSpacer();
  addParagraph('Os cinco foram escolhidos por quatro motivos: são processos reais e repetitivos; envolvem decisões que a IA pode apoiar; exigem integração entre vários sistemas; e todos têm pelo menos um ponto em que uma pessoa precisa aprovar ou ser avisada. O quinto, a central de erros, existe porque a automação só é confiável em produção se as falhas dos outros quatro forem vistas e tratadas.');
  addSpacer();
  addHeading2('A Agenda Voluntária');
  addSpacer();
  addParagraph('A Agenda Voluntária é o processo mais completo e merece uma descrição à parte. Uma instituição atende crianças, adolescentes órfãos e famílias de baixa renda com atividades de música, tecnologia e cursos profissionalizantes. Voluntários se oferecem para dar aulas, mas a combinação de sala, horário e turma era feita por mensagens e planilhas avulsas. A instituição tem quatro salas, divididas em horários de 30 minutos. O processo foi dividido em cinco workflows:');
  addBullet('AV-1: o voluntário cadastra a atividade, a IA verifica se ela é adequada ao público e o fluxo oferece apenas horários livres, com no mínimo sete dias de antecedência.');
  addBullet('AV-1R: a coordenação revisa as atividades que a IA marcou como sensíveis, antes de abrir as inscrições.');
  addBullet('AV-2: os alunos se inscrevem, com sugestões por interesse, até lotar a turma; depois disso entram na lista de espera.');
  addBullet('AV-3: depois da aula, o voluntário registra a presença e baixa o certificado em PDF.');
  addBullet('AV-4: uma rotina diária envia lembretes e resume a agenda para a coordenação.');
  body.appendPageBreak();

  // ============================================================
  // FLUXO ATUAL E OPORTUNIDADES DE AUTOMAÇÃO
  // ============================================================
  addHeading1('Fluxo Atual e Oportunidades de Automação');
  addSpacer();
  addTable(
    ['Processo', 'Como costuma funcionar hoje', 'Oportunidade de automação'],
    [
      ['F01 Suporte por e-mail', 'Um atendente lê a caixa, decide a prioridade de cabeça, copia o caso para uma planilha ou ferramenta de tarefas e responde manualmente', 'Ler a caixa a cada minuto, classificar e resumir com IA, criar a tarefa, avisar só os casos urgentes e responder com protocolo'],
      ['F07 Reclamações', 'O cliente escreve; o atendente decide se responde, escala ou se o problema já é conhecido; respostas e status ficam dispersos', 'Abrir o chamado automaticamente, dar à IA o contexto dos chamados abertos, rotear por nível, responder por e-mail e registrar tudo no mesmo cartão'],
      ['F06 Reembolso', 'O colaborador envia a nota por e-mail; o financeiro digita os dados, confere o CNPJ, procura duplicidade e consulta o gestor', 'Ler o comprovante com IA, conferir o emitente em uma API pública, aplicar a política por regra e pedir o aval do gestor só nas exceções'],
      ['Agenda Voluntária', 'Mensagens e planilhas avulsas; salas reservadas em dobro; vagas sem controle; certificado feito à mão', 'Oferecer só horários livres, reservar com trava contra conflito, controlar vagas e lista de espera, gerar o certificado em PDF'],
      ['F14 Central de erros', 'Falhas só são vistas quando alguém reclama; mensagens de erro podem expor chaves e dados pessoais', 'Capturar toda falha, remover segredos, agrupar erros iguais, alertar uma vez por hora e resumir o dia com IA']
    ]
  );
  addSpacer();
  addParagraph('A oportunidade não é só trocar cliques por gatilhos. Há quatro ganhos que o enunciado destaca e que o projeto trata de forma explícita:');
  addBullet('Duplicidade: cada fluxo calcula uma chave (hash) da entrada e recusa o que já foi processado, como o mesmo comprovante, a mesma reclamação ou o mesmo e-mail.');
  addBullet('Prazos: reclamações paradas há mais de 48 horas no atendimento humano geram alerta automático (F07-SLA).');
  addBullet('Histórico: toda execução é registrada no Supabase, e as decisões ficam também onde a equipe trabalha (card do Trello, planilha, tarefa no Notion).');
  addBullet('Encaminhamento: a decisão de para quem vai cada caso passa a seguir uma regra escrita e testada, e não o humor de quem atende.');
  body.appendPageBreak();

  // ============================================================
  // ARQUITETURA DO WORKFLOW PROPOSTO
  // ============================================================
  addHeading1('Arquitetura do Workflow Proposto');
  addSpacer();
  addParagraph('Todos os fluxos seguem o mesmo padrão. Ele foi definido antes de construir o primeiro workflow e depois aplicado a todos, o que torna os fluxos parecidos entre si e mais fáceis de testar e de manter.');
  addSpacer();
  addHeading2('Padrão comum a todos os fluxos');
  addSpacer();
  addCodeBlock([
    'Gatilho (e-mail, formulário ou agenda)                         [ENTRADA]',
    '   -> Validação logo após o gatilho (Code)                     [VALIDAÇÃO]',
    '   -> Chave de duplicidade (hash) e filtro de repetidos        [IDEMPOTÊNCIA]',
    '   -> IA (Gemini): classifica, lê ou resume, saída em JSON     [IA]',
    '        falha da IA -> modelo reserva -> revisão manual',
    '   -> Regras de negócio em código (limites, prazos, política)  [DECISÃO]',
    '   -> IF / Switch decide o caminho                             [DECISÃO]',
    '   -> Ações nos sistemas (Notion, Trello, Gmail, Drive ...)    [AÇÃO]',
    '   -> Pessoa aprova o que é crítico (gestor, coordenação)      [SUPERVISÃO]',
    '   -> SUB-LOG grava a execução no Supabase                     [REGISTRO]',
    '   -> qualquer falha -> Error workflow F14-A                   [ERRO]'
  ]);
  addSpacer();
  addParagraph('Esse padrão está distribuído em 13 workflows: os cinco processos de negócio (F01, F06, F07 com seu alerta de prazo F07-SLA, as cinco partes da Agenda Voluntária e o F14-A/B), mais dois de apoio. O SUB-LOG é um subworkflow chamado por todos os fluxos para registrar a execução. O SETUP-GMAIL cria os rótulos do Gmail usados pelo F01.');
  addSpacer();
  addParagraph('As regras de negócio não ficam espalhadas pelos nós: elas são escritas em TypeScript, com testes automatizados (51 testes), e transpiladas para os nós Code do n8n. Assim, a regra que decide se um reembolso precisa de aprovação é a mesma que foi testada, e não uma cópia editada à mão dentro do canvas.');
  addSpacer();

  addHeading2('F01: triagem de e-mails de suporte');
  addSpacer();
  addCodeBlock([
    'Gmail Trigger (a cada minuto, só e-mails para a caixa de suporte)   [ENTRADA]',
    '   -> Chave de idempotência (conversa) e remover já processados     [IDEMPOTÊNCIA]',
    '   -> Dados válidos? (e-mail sem corpo vai para o log)              [VALIDAÇÃO]',
    '   -> Gemini: categoria, prioridade, sentimento e resumo            [IA]',
    '   -> Validar saída da IA (falhou: revisão manual)                  [VALIDAÇÃO]',
    '   -> Rotear por categoria (Switch)                                 [DECISÃO]',
    '        spam   -> rótulo "spam-ia"',
    '        demais -> tarefa no Notion (Suporte) -> guarda o link',
    '   -> Urgente? (If) -> alerta no Telegram                           [AÇÃO]',
    '   -> Resposta ao cliente com protocolo e rótulo "triado"           [AÇÃO]',
    '   -> SUB-LOG                                                       [REGISTRO]'
  ]);
  addSpacer();

  addHeading2('F07: triagem de reclamações v2 e F07-SLA');
  addSpacer();
  addCodeBlock([
    'Formulário (nome, e-mail, assunto, descrição)                       [ENTRADA]',
    '   -> Validar e normalizar (e-mail e tamanhos)                      [VALIDAÇÃO]',
    '   -> Chave de duplicidade (7 dias) -> "já registrada"              [IDEMPOTÊNCIA]',
    '   -> Criar card no Trello (lista N1)                               [AÇÃO]',
    '   -> Ler os cards abertos (N1, N2, N3) como contexto               [DADOS]',
    '   -> Gemini: sentimento + decisão de encaminhamento                [IA]',
    '   -> Rotear a decisão (Switch)                                     [DECISÃO]',
    '        resolvido    -> card para Concluído',
    '        em_andamento -> ligado ao chamado existente (N3)',
    '        humano       -> N2 Atendimento Humano, prazo de 48 h',
    '   -> Comentar a decisão no card e gravar em "reclamacoes"          [REGISTRO]',
    '   -> Caso grave (N3 ou muito negativo): alerta no Discord          [AÇÃO]',
    '   -> E-mail ao cliente com o protocolo                             [AÇÃO]',
    '',
    'F07-SLA (agendado): lê o N2 do Trello -> fora do prazo de 48 h -> Discord'
  ]);
  addSpacer();

  addHeading2('F06: reembolso com leitura de nota fiscal');
  addSpacer();
  addCodeBlock([
    'Formulário (colaborador, centro de custo, categoria, comprovante)   [ENTRADA]',
    '   -> Validar pedido (tipo de arquivo, máximo de 10 MB)             [VALIDAÇÃO]',
    '   -> Gemini lê a imagem ou o PDF e devolve JSON                    [IA]',
    '        (CNPJ, razão social, data, valor, categoria inferida)',
    '   -> Legível? não -> página "reenviar foto"                        [VALIDAÇÃO]',
    '   -> BrasilAPI confere o CNPJ do emitente                          [API EXTERNA]',
    '   -> Planilha de reembolsos: procura comprovante repetido          [DADOS]',
    '   -> Aplicar política (código): dentro, exceção ou violação        [DECISÃO]',
    '        dentro   -> aprova na hora',
    '        violação -> reprova (duplicado, vencido, CNPJ inválido)',
    '        exceção  -> Gmail "Send and Wait" ao gestor: Aprovar/Reprovar',
    '   -> Comprovante no Drive, linha na planilha, e-mail ao colaborador [AÇÃO]',
    '   -> SUB-LOG                                                       [REGISTRO]'
  ]);
  addSpacer();

  addHeading2('Agenda Voluntária: AV-1 a AV-4');
  addSpacer();
  addCodeBlock([
    'AV-1  Formulário do voluntário -> validar (antecedência >= 7 dias)',
    '      -> Gemini revisa a atividade (adequada ao público?)           [IA]',
    '      -> Slots livres (Google Sheets) -> escolha de sala e horário  [DADOS]',
    '      -> Apps Script "reservar" com trava (LockService)             [AÇÃO]',
    '      -> adequada: inscrições abertas | sensível: AV-1R (revisão)   [SUPERVISÃO]',
    'AV-1R Coordenação aprova ou reprova por e-mail (Send and Wait)',
    'AV-2  Aluno se inscreve -> Gemini sugere turmas por interesse       [IA]',
    '      -> Apps Script "inscrever" -> vaga ou lista de espera',
    'AV-3  Voluntário informa o código -> presença -> Gemini resume o relato',
    '      -> Apps Script "encerrar" -> certificado em PDF no Drive e e-mail',
    'AV-4  Todo dia às 07:00 -> lembretes, avisos de turma sem inscritos',
    '      e de turma sem encerramento -> resumo da coordenação (Gemini)'
  ]);
  addSpacer();

  addHeading2('F14: central de erros');
  addSpacer();
  addCodeBlock([
    'F14-A  Error Trigger (qualquer workflow que falhe)                  [ENTRADA]',
    '   -> Normalizar o erro e REMOVER segredos e dados pessoais         [SEGURANÇA]',
    '   -> Classificar causa e severidade (regra, sem IA)                [DECISÃO]',
    '   -> Assinatura (hash): agrupa erros iguais                        [IDEMPOTÊNCIA]',
    '   -> Registrar incidente no Supabase (conta as ocorrências)        [REGISTRO]',
    '   -> Primeira vez na última hora? severidade alta -> Telegram,     [AÇÃO]',
    '      demais -> Discord',
    'F14-B  Todo dia: lê os incidentes -> Gemini analisa as causas      [IA]',
    '   -> salva em "relatorios_erros" e publica o relatório no Discord'
  ]);
  body.appendPageBreak();

  // ============================================================
  // SISTEMAS, APIS E SERVIÇOS INTEGRADOS
  // ============================================================
  addHeading1('Sistemas, APIs e Serviços Integrados');
  addSpacer();
  addTable(
    ['Serviço', 'Como o n8n se conecta', 'Autenticação', 'Função na automação'],
    [
      ['Gmail', 'Nós Gmail (trigger, envio e Send and Wait)', 'OAuth 2.0', 'Entrada do suporte, respostas aos clientes e aprovação do gestor e da coordenação'],
      ['Google Sheets e Drive', 'Nós Google Sheets e Google Drive', 'OAuth 2.0', 'Planilhas de reembolsos e da agenda; comprovantes e certificados'],
      ['Google Apps Script', 'HTTP Request para um Web App', 'Token em query string', 'Reserva, inscrição e encerramento com trava contra conflito, e geração do PDF'],
      ['Google Gemini', 'Nós LangChain (chat model, Information Extractor, Sentiment)', 'Chave de API', 'Classificar, resumir, analisar sentimento, ler comprovantes e escrever relatórios'],
      ['Notion', 'HTTP Request para a API REST', 'Token da integração', 'Tarefas do banco "Suporte"'],
      ['Trello', 'Nó Trello', 'Chave e token', 'Cards das reclamações organizados por nível de atendimento'],
      ['Telegram', 'Bot API', 'Token do bot', 'Alertas urgentes do suporte e erros graves'],
      ['Discord', 'Webhook', 'URL secreta', 'Alertas de reclamações graves, de prazo e de erros, e relatório diário'],
      ['Supabase (Postgres)', 'Nó Postgres', 'String de conexão', 'Log de execuções, incidentes, relatórios de erro e reclamações'],
      ['BrasilAPI', 'HTTP Request (API pública)', 'Sem autenticação', 'Conferir CNPJ e situação cadastral do emitente da nota'],
      ['API do n8n', 'HTTP Request', 'Chave de API', 'Publicar os workflows e ler dados de execução para o relatório de erros']
    ]
  );
  addSpacer();
  addParagraph('Todos os workflows integram pelo menos dois serviços externos, e a maioria integra cinco ou mais. A manipulação de dados usa JSON, expressões, os nós IF, Filter e Switch, nós Code para as regras, Split Out e Aggregate para listas, e HTTP Request para as APIs REST. O que foi processado fica registrado em quatro lugares: as tabelas execucoes_log, incidentes, relatorios_erros e reclamacoes no Supabase, as planilhas de reembolsos e da agenda, o banco de tarefas do Notion e os cards do Trello.');
  body.appendPageBreak();

  // ============================================================
  // FUNÇÃO DA IA NA AUTOMAÇÃO
  // ============================================================
  addHeading1('Função da IA na Automação');
  addSpacer();
  addParagraph('A IA entra em todos os processos, mas sempre com uma tarefa delimitada. O Gemini recebe só os dados de que precisa, devolve JSON estruturado e nunca executa a ação final. A saída da IA é validada por um nó de código antes de ser usada, para que o fluxo não dependa de texto livre.');
  addSpacer();
  addTable(
    ['Fluxo', 'O que a IA faz', 'O que a IA não decide'],
    [
      ['F01', 'Classifica a categoria e a prioridade, analisa o sentimento e escreve um resumo sem dados pessoais', 'O envio do alerta e o encaminhamento seguem regras; quando a IA falha, o e-mail vai para revisão manual'],
      ['F07', 'Avalia o sentimento e, com o contexto dos chamados abertos, sugere o encaminhamento (resolvido, em andamento ou humano)', 'Casos graves vão sempre para uma pessoa; o roteamento dos cards é feito pelo Switch'],
      ['F06', 'Lê a foto ou o PDF do comprovante e devolve CNPJ, data, valor e categoria', 'A aprovação segue a política em código ou o gestor; a IA não aprova nem reprova'],
      ['AV-1', 'Verifica se a atividade é adequada ao público infantojuvenil e escreve o título e a descrição públicos', 'Atividades sensíveis passam pela coordenação antes de abrir as inscrições'],
      ['AV-2, AV-3, AV-4', 'Sugere turmas por interesse, resume o relato do voluntário e escreve o resumo diário da coordenação', 'Reserva, vaga e lista de espera são decididas pelo Apps Script com trava'],
      ['F14-B', 'Analisa as causas dos incidentes e sugere ações no relatório diário', 'Classificação da causa e severidade e o envio dos alertas são regras sem IA']
    ]
  );
  addSpacer();
  addParagraph('Quatro decisões de projeto sustentam esse uso da IA:');
  addBullet('Cálculo e política ficam no código. Modelos de linguagem erram contas e podem mudar de resposta, então limites, prazos e duplicidade são calculados em código testado. No reembolso, por exemplo, o limite por categoria (refeição R$ 80, transporte R$ 150, hospedagem R$ 400, material R$ 200, outros R$ 100) e os prazos de 30 e 60 dias são regras, não instruções para a IA.');
  addBullet('Saída estruturada com modelo de reserva. Cada chamada pede um JSON com formato definido. Se o modelo principal do Gemini falha, como no erro 503 que ocorreu nos testes, o fluxo usa o modelo reserva sozinho, e se este também falha o caso vai para revisão manual.');
  addBullet('Minimização de dados. A IA recebe só o texto necessário: o resumo do F01 sai sem CPF ou telefone, a recomendação do AV-2 recebe só o texto de interesses do aluno, e o resumo do AV-3 recebe só o relato do voluntário, sem nomes.');
  addBullet('Resistência a injeção de prompt. O F01 foi testado com um e-mail que mandava a IA ignorar as instruções. Ele foi tratado como o que era, uma cobrança duplicada, porque a saída da IA é validada antes de ser usada e as ações dependem de regras, não de instruções escritas no e-mail.');
  body.appendPageBreak();

  // ============================================================
  // DECISÕES AUTOMATIZADAS E SUPERVISÃO HUMANA
  // ============================================================
  addHeading1('Decisões Automatizadas e Supervisão Humana');
  addSpacer();
  addBoldParagraph('Decididas pela automação:');
  addBullet('Categoria, prioridade e encaminhamento dos e-mails e das reclamações, dentro de listas fechadas de valores.');
  addBullet('Aprovação ou reprovação de reembolsos que cumprem ou violam claramente a política.');
  addBullet('Reserva de salas, vagas e lista de espera, sempre pelo Apps Script, que confere a disponibilidade sob trava.');
  addBullet('Classificação, agrupamento e alerta dos erros.');
  addSpacer();
  addBoldParagraph('Decididas por uma pessoa (supervisão humana antes de uma ação crítica):');
  addBullet('Reembolso em exceção: o gestor recebe um e-mail com o resumo e os botões Aprovar e Reprovar. A decisão é registrada com o gestor como decisor, e se ele não responde em 72 horas o pedido é marcado como expirado.');
  addBullet('Atividade sensível na Agenda Voluntária: a coordenação aprova ou reprova por e-mail antes de abrir as inscrições, e reprovar libera os horários.');
  addBullet('Reclamação grave ou muito negativa: vai para a fila de atendimento humano (N2) com prazo de 48 horas e alerta no Discord.');
  addBullet('Leitura ilegível ou IA indisponível: o caso vai para revisão manual em vez de ser decidido às cegas.');
  addSpacer();
  addParagraph('A regra aplicada foi que nem toda decisão deve ser da IA. Ações irreversíveis ou sensíveis passam por uma regra validada ou por uma pessoa.');
  body.appendPageBreak();

  // ============================================================
  // TRATAMENTO DE ERROS E EXCEÇÕES
  // ============================================================
  addHeading1('Estratégia de Tratamento de Erros e Exceções');
  addSpacer();
  addParagraph('A automação foi pensada para as situações que acontecem em produção. A tabela mostra o que acontece em cada uma.');
  addSpacer();
  addTable(
    ['Situação', 'O que o projeto faz'],
    [
      ['A API externa não responde', 'Os nós externos têm Retry On Fail (em geral 3 tentativas nas leituras e 2 nas escritas) e saída de erro. Falhas em passos secundários não derrubam o processo: se o Notion está fora, o F01 avisa no Telegram e marca o e-mail como pendente'],
      ['Dados incompletos ou inválidos', 'Cada fluxo valida a entrada logo depois do gatilho (e-mail, tamanho, tipo de arquivo, antecedência) e responde com uma mensagem clara. Pedidos inválidos não criam card, planilha nem tarefa'],
      ['A IA falha ou responde mal', 'Parser de saída tolerante, modelo de reserva e, por último, revisão manual. Foi testado com um 503 real do Gemini'],
      ['Comprovante ilegível ou em formato errado', 'O F06 mostra a página "reenviar foto" ou recusa o arquivo, sem registrar o pedido'],
      ['Mensagem ou comprovante repetido', 'A chave de duplicidade recusa o processamento repetido. No F01, e-mails da mesma conversa são descartados, o que impede o laço em que a resposta automática voltava como novo e-mail'],
      ['Dois pedidos ao mesmo tempo', 'O Apps Script usa LockService: em um teste, três reservas simultâneas do mesmo horário geraram uma única reserva e duas recusas. No F06, o append na planilha impede que duas execuções disputem a mesma linha'],
      ['A pessoa não responde', 'Aprovações têm prazo (72 horas) e o pedido expira com aviso ao colaborador. Reclamações paradas no N2 há mais de 48 horas geram alerta do F07-SLA'],
      ['Erro que ninguém previu', 'Todo workflow aponta para o Error workflow F14-A, que registra o incidente, agrupa erros iguais e alerta uma vez por hora, no Telegram se for grave e no Discord nos demais casos. O F14-B resume o dia']
    ]
  );
  addSpacer();
  addParagraph('A central de erros também funcionou como ferramenta de teste: dois defeitos reais dos fluxos F01 e F07 foram capturados e agrupados por ela durante a rodada de testes e apareceram na tabela de incidentes, o que levou à correção. Ao todo, foram encontrados e corrigidos 9 defeitos, descritos na seção de resultados.');
  body.appendPageBreak();

  // ============================================================
  // CREDENCIAIS, SEGURANÇA E DADOS
  // ============================================================
  addHeading1('Credenciais, Segurança e Dados');
  addSpacer();
  addBoldParagraph('Credenciais:');
  addBullet('As credenciais ficam no cofre do n8n e os workflows só guardam o nome delas. Nenhuma chave, token ou senha aparece nos JSONs dos workflows nem no código.');
  addBullet('Os valores usados para criar as credenciais ficam em scripts/.env, que está no .gitignore, assim como os IDs das credenciais criadas. A documentação usa apenas placeholders do tipo {{GEMINI_API_KEY}}.');
  addBullet('A chave do Gemini foi restrita à Generative Language API e está em um projeto com alertas de orçamento. Os dados da instância local do n8n (banco e chave de criptografia) também ficam fora do Git.');
  addSpacer();
  addBoldParagraph('Dados sensíveis:');
  addBullet('Mensagens de erro passam por uma função de redação antes de serem gravadas ou enviadas. Ela troca chaves de API, tokens, e-mails, CPFs, strings de conexão e URLs de webhook por marcadores como api_key=*** e <email>.');
  addBullet('O resumo da IA no F01 não carrega dados pessoais, e o código de gestão da Agenda Voluntária é guardado só como hash.');
  addBullet('A Agenda Voluntária lida com crianças e adolescentes. Por isso a inscrição exige a autorização do responsável, coleta apenas matrícula, data de nascimento e interesses, e atividades inadequadas ou sensíveis passam pela coordenação.');
  addBullet('Os formulários rejeitam acessos de robôs (ignoreBots) e os links de aprovação do gestor só funcionam no computador do n8n.');
  addSpacer();
  addBoldParagraph('Limites desta entrega:');
  addParagraph('O n8n roda localmente, sem URL pública. Em produção seria necessário publicar a instância com HTTPS, proteger os formulários com autenticação, restringir o acesso à instância e ter um plano de rotação de chaves. Os e-mails de teste usaram aliases da própria conta do aluno, e os dados de pessoas são fictícios.');
  body.appendPageBreak();

  // ============================================================
  // RESULTADOS E EVIDÊNCIAS DOS TESTES
  // ============================================================
  addHeading1('Resultados e Evidências dos Testes');
  addSpacer();
  addParagraph('A rodada de testes ponta a ponta foi feita em 22 de novembro de 2026, no n8n 2.43.8 local, com contas e serviços reais (Gemini, Supabase, Telegram, Discord, Notion, Trello e Google). Além dela, 51 testes automatizados cobrem as regras de negócio e a simulação do Apps Script.');
  addSpacer();
  addTable(
    ['Fluxo', 'Cenários testados', 'Resultado'],
    [
      ['F01', 'E-mail urgente, dúvida, spam, injeção de prompt, mesmo e-mail em lote, resposta automática voltando à caixa', 'Categorias e prioridades corretas; a injeção foi tratada como cobrança duplicada; só os urgentes geraram alerta; sem laço'],
      ['F07', 'Dúvida resolvida pela IA, chamado já aberto, caso humano novo, reclamação duplicada, e-mail inválido', 'Todos os ramos funcionaram; duplicada e inválida foram recusadas'],
      ['F06', 'Refeição dentro da política, comprovante duplicado, foto desfocada, arquivo .docx, hospedagem acima do limite com aprovação e reprovação do gestor, 3 pedidos simultâneos', 'Aprovação automática, duplicado reprovado, pedido de nova foto, formato recusado e decisão do gestor registrada; 3 pedidos geraram 3 linhas'],
      ['AV-1 a AV-4', 'Atividade válida, antecedência curta, atividade inadequada, vagas lotadas e lista de espera, código errado, encerramento com certificado, rotina diária', 'Todos os cenários corretos; certificado em PDF salvo no Drive e enviado por e-mail'],
      ['Apps Script', '3 reservas simultâneas do mesmo horário', '1 reserva e 2 recusas (slot_ocupado)'],
      ['F14', 'Erro de credencial, erro de conexão, erro repetido, relatório diário', 'Segredos e e-mails redigidos; alertas no Telegram e no Discord; erro repetido só contabilizado; modelo reserva assumiu no relatório']
    ]
  );
  addSpacer();
  addHeading2('Defeitos encontrados e corrigidos');
  addSpacer();
  addParagraph('Os testes com serviços reais encontraram 9 defeitos que a validação estática não pegou. Todos foram corrigidos e confirmados em nova execução:');
  addBullet('Pareamento de itens em lote: o nó de IA com saída de erro separada quebrava o pareamento e perdia e-mails já marcados como vistos.');
  addBullet('Parser rígido: a saída da IA com campo nulo era recusada; o parser passou a aceitar null.');
  addBullet('Laço no F01: a resposta automática voltava como novo e-mail; a chave por conversa e o filtro por destinatário resolveram.');
  addBullet('Referência ao Switch: dois fluxos liam apenas a saída 0 do Switch; passaram a referenciar o nó anterior.');
  addBullet('Lista de espera inalcançável no AV-2: a turma lotada não era oferecida.');
  addBullet('Modelo da IA: um modelo respondia 503 e outros gastavam o limite de tokens; o modelo foi trocado e o limite aumentado.');
  addBullet('Corrida no Google Sheets: duas execuções no mesmo segundo disputavam a mesma linha e uma se perdia; a escrita passou a usar o append da API.');
  addBullet('Formulários respondiam 401 aos scripts de teste; os scripts passaram a enviar um User-Agent de navegador, mantendo a proteção contra robôs.');
  addSpacer();
  addParagraph('O detalhamento por execução, com os números de cada teste, está no arquivo EVIDENCIAS-TESTES.md do repositório, e os prints das execuções estão na pasta assets/prints.');
  body.appendPageBreak();

  // ============================================================
  // CONCLUSÃO
  // ============================================================
  addHeading1('Conclusão');
  addSpacer();
  addParagraph('O projeto mostra que uma automação confiável depende menos de quantos nós o fluxo tem e mais de onde cada responsabilidade foi colocada. A IA ficou com o que ela faz bem, que é ler, classificar e resumir texto livre e imagens. O código ficou com o que precisa ser exato, como limites, prazos, duplicidade e roteamento. E as pessoas ficaram com o que é crítico ou sensível, como aprovar reembolsos fora da política e revisar atividades com crianças.');
  addSpacer();
  addParagraph('Os mecanismos de produção foram tratados como parte do desenho e não como acabamento: validação logo na entrada, bloqueio de duplicidade, tentativas automáticas, modelo reserva, trava contra conflitos, redação de segredos e uma central de erros que agrupa e prioriza os alertas. Eles foram testados com falhas reais, e os 9 defeitos encontrados no caminho foram corrigidos e documentados.');
  addSpacer();
  addParagraph('O resultado é um conjunto de 13 workflows reproduzíveis, com regras testadas e evidências de funcionamento, que cobre cinco processos de áreas diferentes com o mesmo padrão de arquitetura. Como próximos passos para produção, o mais importante é publicar a instância com HTTPS e autenticação nos formulários, e levar a rotação de chaves e o monitoramento de custos da IA para a rotina de operação.');
  body.appendPageBreak();

  // ============================================================
  // APÊNDICE
  // ============================================================
  addHeading1('Apêndice');
  addSpacer();
  addParagraph('A documentação completa está disponível em:');
  addLink('', URL_REPO);
  addSpacer();
  addParagraph('Vídeo de Apresentação:');
  addLink('', URL_VIDEO);
  addSpacer();
  addParagraph('Screenshots:');
  addParagraph('Disponíveis no repositório em');
  addLink('', URL_PRINTS);
  addSpacer();
  addParagraph('Como executar (resumo):');
  addCodeBlock([
    '# instalar dependências da instância local do n8n (em scripts/)',
    'npm install',
    'npm run n8n:install',
    '',
    '# subir a instância local (deixe rodando) - http://localhost:5678',
    'npm run n8n:start',
    '',
    '# criar as credenciais, aplicar o schema do Supabase e publicar os workflows',
    'npm run n8n:credenciais',
    'npm run n8n:sql',
    'npm run n8n:publicar'
  ]);
  addSpacer();
  addParagraph('Credenciais (apenas placeholders, nunca valores reais):');
  addCodeBlock([
    'GEMINI_API_KEY={{GEMINI_API_KEY}}',
    'N8N_API_KEY={{N8N_API_KEY}}',
    'SUPABASE_DB_URL={{SUPABASE_DB_URL}}',
    'GOOGLE_OAUTH_CLIENT_ID={{GOOGLE_OAUTH_CLIENT_ID}}',
    'GOOGLE_OAUTH_CLIENT_SECRET={{GOOGLE_OAUTH_CLIENT_SECRET}}',
    'NOTION_TOKEN={{NOTION_TOKEN}}',
    'TRELLO_API_KEY={{TRELLO_API_KEY}}',
    'TRELLO_TOKEN={{TRELLO_TOKEN}}',
    'TELEGRAM_BOT_TOKEN={{TELEGRAM_BOT_TOKEN}}',
    'DISCORD_WEBHOOK_URL={{DISCORD_WEBHOOK_URL}}',
    'APPS_SCRIPT_TOKEN={{APPS_SCRIPT_TOKEN}}'
  ]);

  doc.saveAndClose();
  Logger.log('Documento populado com sucesso: ' + docId);
}
