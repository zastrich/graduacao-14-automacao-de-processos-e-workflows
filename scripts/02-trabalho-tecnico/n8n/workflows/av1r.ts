/**
 * [AV-1R] Revisão da coordenação (aprovação por e-mail) para atividades sinalizadas pela IA.
 * Agenda Voluntária — PLANO-IMPLEMENTACAO.md, seção 6. Leituras pelo nó Google Sheets;
 * escritas críticas pelo app da Web do Apps Script (scripts/02-trabalho-tecnico/apps-script/agenda-voluntaria.gs).
 */
import { codigoDe } from '../lib/bundle.ts';
import { logar } from '../lib/comum.ts';
import {
  add,
  appsScript,
  codigo,
  gmailAprovacao,
  gmailEnviar,
  RETRY,
} from '../lib/nos.ts';
import { Workflow, cfg } from '../lib/wf.ts';
import { R, RETRY_GAS } from './agenda-comum.ts';

export function av1r() {
  const wf = new Workflow('AV-1R', '[AV-1R] Coordenação: revisar atividade', { ativar: false, arquivo: 'av1r-coordenacao-revisar.json' });
  const t = add(wf, 'Chamado pelo AV-1', 'execWfTrigger', { inputSource: 'passthrough' });
  const msg = add(
    wf,
    'Montar pedido de revisão',
    'code',
    codigo(codigoDe(R, `const s = $input.first().json;
const r = s.reserva;
const html = '<p>Uma atividade precisa de revisão antes de abrir as inscrições.</p>'
 + '<p><b>Motivo da sinalização:</b> ' + escapar(s.revisao.motivo) + '</p>'
 + '<p><b>' + escapar(s.titulo) + '</b> · ' + escapar(ROTULO_PUBLICO[s.publico] || s.publico) + ' · até ' + s.vagas_max + ' alunos</p>'
 + '<p>' + escapar(s.descricao) + '</p>'
 + '<p><b>Voluntário:</b> ' + escapar(s.voluntario_nome) + ' (' + escapar(s.voluntario_email) + ')<br><b>Quando:</b> ' + r.data.split('-').reverse().join('/') + ' ' + r.hora_inicio + '–' + r.hora_fim + ' · ' + escapar(r.sala) + '</p>'
 + '<p>Aprovar abre as inscrições. Reprovar cancela a atividade e libera a sala.</p>';
return [{ json: { ...s, revisao_html: html } }];`)),
  );
  const aprovar = add(
    wf,
    'Aprovação da coordenação',
    'gmail',
    gmailAprovacao(cfg('EMAIL_COORDENACAO'), `=Revisar atividade: {{ $json.titulo }} ({{ $json.reserva.atividade_id }})`, '={{ $json.revisao_html }}', 72),
    { credenciais: ['gmail'], webhook: true, retry: RETRY, emErro: 'saidaErro' },
  );
  const decisao = add(
    wf,
    'Decisão',
    'code',
    codigo(`const s = $('Montar pedido de revisão').first().json;
const a = $input.first().json?.data?.approved;
return [{ json: { ...s, aprovado: a === true, motivo: a === true ? 'aprovada pela coordenação' : a === false ? 'reprovada pela coordenação' : 'sem resposta em 72 h' } }];`),
  );
  const atualizar = add(wf, 'Atualizar status (Apps Script)', 'http', appsScript('revisar', `{ atividade_id: $json.reserva.atividade_id, aprovado: $json.aprovado, motivo: $json.motivo }`), {
    credenciais: ['appsScript'],
    retry: RETRY_GAS,
    emErro: 'continuar',
  });
  const avisar = add(
    wf,
    'Avisar voluntário',
    'gmail',
    gmailEnviar(
      `={{ $('Decisão').first().json.voluntario_email }}`,
      `=Atividade {{ $('Decisão').first().json.aprovado ? 'aprovada' : 'não aprovada' }}: {{ $('Decisão').first().json.titulo }}`,
      `={{ $('Decisão').first().json.aprovado ? '<p>Sua atividade foi aprovada pela coordenação e as inscrições estão abertas. Obrigado!</p>' : '<p>A coordenação não aprovou a atividade (' + $('Decisão').first().json.motivo + ') e a sala foi liberada. Responda este e-mail se quiser ajustar a proposta.</p>' }}`,
    ),
    { credenciais: ['gmail'], retry: RETRY, emErro: 'continuar' },
  );
  const [logR] = logar(wf, 'revisão', {
    etapa: 'fim',
    status: `={{ $('Decisão').first().json.aprovado ? 'aprovada' : 'cancelada' }}`,
    chave: `={{ $('Decisão').first().json.reserva.atividade_id }}`,
    resumo: `={{ { motivo: $('Decisão').first().json.motivo } }}`,
  });
  const falha = add(wf, 'E-mail de revisão falhou', 'code', codigo(`const s = $('Montar pedido de revisão').first().json; return [{ json: { ...s, aprovado: false, motivo: 'pedido de revisão não enviado (Gmail indisponível)' } }];`));
  const [logF] = logar(wf, 'revisão não enviada', { etapa: 'notificacao', status: 'falha', chave: `={{ $json.reserva.atividade_id }}`, erro: 'Gmail indisponível para a revisão; atividade segue em_revisao' });
  wf.sequencia(t, msg, aprovar);
  wf.liga(aprovar, decisao, 0);
  wf.liga(aprovar, falha, 1);
  wf.liga(falha, logF);
  wf.sequencia(decisao, atualizar, avisar, logR);
  return wf.json();
}
