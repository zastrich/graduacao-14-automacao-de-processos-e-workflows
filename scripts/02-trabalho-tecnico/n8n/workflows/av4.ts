/**
 * [AV-4] Rotina diária: grade semanal, lembretes, turmas sem inscritos ou não encerradas e resumo da coordenação.
 * Agenda Voluntária — PLANO-IMPLEMENTACAO.md, seção 6. Leituras pelo nó Google Sheets;
 * escritas críticas pelo app da Web do Apps Script (scripts/02-trabalho-tecnico/apps-script/agenda-voluntaria.gs).
 */
import { codigoDe } from '../lib/bundle.ts';
import { logar } from '../lib/comum.ts';
import {
  add,
  agendar,
  appsScript,
  cadeiaIA,
  codigo,
  gmailEnviar,
  MODELO_LITE,
  RETRY,
  seVerdadeiro,
  sheetsLer,
} from '../lib/nos.ts';
import { Workflow, cfg } from '../lib/wf.ts';
import { PLANILHA, R, RETRY_GAS, URL_ENCERRAR } from './agenda-comum.ts';

export function av4() {
  const wf = new Workflow('AV-4', '[AV-4] Rotina diária da agenda', { arquivo: 'av4-rotina-diaria.json' });
  const gat = add(wf, 'Todo dia às 07:00', 'schedule', agendar('0 7 * * *'));
  const segunda = add(wf, 'É segunda-feira?', 'if', seVerdadeiro(`={{ $now.setZone('America/Sao_Paulo').weekday === 1 }}`, 'av4:seg'));
  const grade = add(wf, 'Gerar grade (Apps Script)', 'http', appsScript('gerarGrade', '{ semanas: 4 }', 60000), { credenciais: ['appsScript'], retry: RETRY_GAS, emErro: 'continuar' });
  const atividades = add(wf, 'Atividades', 'sheets', sheetsLer(PLANILHA, 'atividades'), { credenciais: ['sheets'], retry: RETRY, sempreSaida: true, executarUmaVez: true });
  const inscricoes = add(wf, 'Inscrições', 'sheets', sheetsLer(PLANILHA, 'inscricoes'), { credenciais: ['sheets'], retry: RETRY, sempreSaida: true, executarUmaVez: true });
  const alunos = add(wf, 'Alunos', 'sheets', sheetsLer(PLANILHA, 'alunos'), { credenciais: ['sheets'], retry: RETRY, sempreSaida: true, executarUmaVez: true });
  const classificar = add(
    wf,
    'Avisos do dia',
    'code',
    codigo(
      codigoDe(
        R,
        `const ativs = $('Atividades').all().map(i => i.json).filter(a => a.atividade_id);
const insc = $('Inscrições').all().map(i => i.json).filter(i => i.inscricao_id);
const als = $input.all().map(i => i.json).filter(a => a.matricula);
const hoje = hojeSP();
const avisos = avisosDoDia(ativs, insc, als, hoje, '${URL_ENCERRAR}');
const ind = indicadoresDoDia(ativs, hoje);
return [{ json: { hoje, avisos, total_avisos: avisos.length, indicadores: ind, por_tipo: avisos.reduce((m, a) => (m[a.tipo] = (m[a.tipo] || 0) + 1, m), {}) } }];`,
      ),
    ),
  );
  const tem = add(wf, 'Há avisos?', 'if', seVerdadeiro('={{ $json.total_avisos > 0 }}', 'av4:tem'));
  const separar = add(wf, 'Um por aviso', 'splitOut', { fieldToSplitOut: 'avisos', include: 'noOtherFields', options: {} });
  const enviar = add(wf, 'Enviar aviso', 'gmail', gmailEnviar('={{ $json.para }}', '={{ $json.assunto }}', '={{ $json.html }}'), { credenciais: ['gmail'], retry: RETRY, emErro: 'continuar' });
  const juntar = add(wf, 'Juntar envios', 'aggregate', { aggregate: 'aggregateAllItemData', destinationFieldName: 'enviados', include: 'allFields', options: {} });
  const ia = cadeiaIA(wf, 'Resumo para a coordenação', {
    modelo: MODELO_LITE,
    reserva: 'groq',
    temperatura: 0.3,
    prompt: `=Dia: {{ $('Avisos do dia').first().json.hoje }}
Indicadores: {{ JSON.stringify($('Avisos do dia').first().json.indicadores) }}
Avisos enviados por tipo: {{ JSON.stringify($('Avisos do dia').first().json.por_tipo) }}`,
    sistema: `Escreva o resumo diário da agenda de voluntariado para a coordenação de uma instituição social, em português, em HTML simples (p, ul, li, b).
Destaque: atividades dos próximos 7 dias com poucas inscrições, atividades em revisão, turmas lotadas (sugira abrir outra turma) e total de horas de voluntariado. No máximo 12 linhas. Não invente dados.`,
  });
  const semIa = add(wf, 'Resumo simples', 'code', codigo(`const d = $('Avisos do dia').first().json; return [{ json: { text: '<p>Resumo automático indisponível.</p><pre>' + JSON.stringify(d.indicadores, null, 2) + '</pre>' } }];`));
  const coord = add(
    wf,
    'Enviar resumo à coordenação',
    'gmail',
    gmailEnviar(cfg('EMAIL_COORDENACAO'), `=Agenda Voluntária — resumo de {{ $('Avisos do dia').first().json.hoje.split('-').reverse().join('/') }}`, '={{ $json.text }}'),
    { credenciais: ['gmail'], retry: RETRY, emErro: 'continuar' },
  );
  const [logA] = logar(wf, 'rotina', { etapa: 'fim', status: 'ok', resumo: `={{ { avisos: $('Avisos do dia').first().json.total_avisos, por_tipo: $('Avisos do dia').first().json.por_tipo } }}` });

  wf.liga(gat, segunda);
  wf.liga(segunda, grade, 0);
  wf.liga(segunda, atividades, 1);
  wf.liga(grade, atividades);
  wf.sequencia(atividades, inscricoes, alunos, classificar, tem);
  wf.liga(tem, separar, 0);
  wf.liga(tem, ia, 1);
  wf.sequencia(separar, enviar, juntar, ia);
  wf.liga(ia, coord, 0);
  wf.liga(ia, semIa, 1);
  wf.liga(semIa, coord);
  wf.liga(coord, logA);
  return wf.json();
}
