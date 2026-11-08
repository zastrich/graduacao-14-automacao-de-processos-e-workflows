/**
 * [F14-A] Central de erros — Error workflow de todos os demais (padrão P2).
 *
 * Error Trigger → normaliza e redige segredos → classifica causa/severidade →
 * assinatura (SHA-256) → upsert em incidentes (Supabase) → alerta só na primeira
 * ocorrência da hora → Telegram (alta) ou Discord (média/baixa).
 * Se o Supabase falhar, alerta direto no Telegram; se o Telegram falhar, usa o Discord.
 */
import { add, codigo, discordMsg, seVerdadeiro, sql, switchPorValor, telegramMsg, T } from '../lib/nos.ts';
import { codigoDe } from '../lib/bundle.ts';
import { Workflow, cfg } from '../lib/wf.ts';

export function f14a() {
  const wf = new Workflow('F14-A', '[F14-A] Central de erros', { ativar: true, usaErrorWorkflow: false, arquivo: 'f14a-central-erros.json' });

  const gat = add(wf, 'Erro em workflow', 'errorTrigger', {});
  const norm = add(
    wf,
    'Normalizar e classificar',
    'code',
    codigo(codigoDe(['classificar-erro.ts'], `return $input.all().map(i => ({ json: normalizarErro(i.json) }));`)),
  );
  const hash = wf.no('Assinatura do erro', T.crypto[0], T.crypto[1], {
    action: 'hash',
    type: 'SHA256',
    value: '={{ $json.base_assinatura }}',
    dataPropertyName: 'assinatura',
    encoding: 'hex',
  });
  const upsert = add(
    wf,
    'Registrar incidente',
    'postgres',
    sql(
      `insert into incidentes (assinatura, workflow, no, causa, severidade, mensagem, ultima_execucao_id, ultima_url)
select r.assinatura, r.workflow, r.no, r.causa, r.severidade, r.mensagem, r.execution_id, r.url_execucao
from jsonb_to_record($1::jsonb) as r(assinatura text, workflow text, no text, causa text, severidade text, mensagem text, execution_id text, url_execucao text)
on conflict (assinatura) do update set
  ocorrencias = incidentes.ocorrencias + 1,
  ultima_em = now(),
  mensagem = excluded.mensagem,
  ultima_execucao_id = excluded.ultima_execucao_id,
  ultima_url = excluded.ultima_url
returning id, ocorrencias, assinatura,
  (ultimo_alerta_em is null or ultimo_alerta_em < now() - interval '60 minutes') as deve_alertar;`,
      '={{ [ JSON.stringify($json) ] }}',
    ),
    { credenciais: ['supabase'], retry: { tentativas: 2, esperaMs: 2000 }, emErro: 'saidaErro' },
  );
  const juntar = add(
    wf,
    'Juntar dados do alerta',
    'code',
    codigo(codigoDe(
      ['classificar-erro.ts'],
      `const e = $('Assinatura do erro').first().json;
const r = $input.first().json;
const dados = { ...e, ocorrencias: Number(r.ocorrencias || 1), incidente_id: r.id, deve_alertar: r.deve_alertar !== false };
return [{ json: { ...dados, texto_telegram: textoAlerta(dados, 'telegram'), texto_discord: textoAlerta(dados, 'discord') } }];`,
    )),
  );
  const alertar = add(wf, 'Primeira na última hora?', 'if', seVerdadeiro('={{ $json.deve_alertar }}', 'f14a:alertar'));
  const sev = add(wf, 'Severidade', 'switch', switchPorValor('={{ $json.severidade }}', ['alta', 'media', 'baixa'], 'f14a:sev'));
  const tg = add(wf, 'Alerta Telegram', 'telegram', telegramMsg(cfg('TELEGRAM_CHAT_ID'), '={{ $json.texto_telegram }}'), {
    credenciais: ['telegram'],
    retry: { tentativas: 2, esperaMs: 2000 },
    emErro: 'saidaErro',
  });
  const dc = add(wf, 'Alerta Discord', 'discord', discordMsg('={{ $json.texto_discord }}'), {
    credenciais: ['discord'],
    retry: { tentativas: 2, esperaMs: 2000 },
    emErro: 'continuar',
  });
  const marcar = add(
    wf,
    'Marcar alerta enviado',
    'postgres',
    sql(`update incidentes set ultimo_alerta_em = now() where assinatura = $1 returning id;`, `={{ [ $('Juntar dados do alerta').first().json.assinatura ] }}`),
    { credenciais: ['supabase'], emErro: 'continuar', executarUmaVez: true },
  );
  const semAlerta = add(wf, 'Só contabilizar', 'noOp', {});

  // Fallback: Supabase indisponível → alerta direto (sem agrupamento)
  const fbMontar = add(
    wf,
    'Sem banco: montar alerta',
    'code',
    codigo(codigoDe(
      ['classificar-erro.ts'],
      `const e = $('Assinatura do erro').first().json;
const d = { ...e, mensagem: e.mensagem + ' [log indisponível: incidente não agrupado]' };
return [{ json: { ...d, texto_telegram: textoAlerta(d, 'telegram'), texto_discord: textoAlerta(d, 'discord') } }];`,
    )),
  );
  const fbTg = add(wf, 'Sem banco: Telegram', 'telegram', telegramMsg(cfg('TELEGRAM_CHAT_ID'), '={{ $json.texto_telegram }}'), {
    credenciais: ['telegram'],
    emErro: 'saidaErro',
  });
  const fbDc = add(wf, 'Sem Telegram: Discord', 'discord', discordMsg(`={{ $('Juntar dados do alerta').isExecuted ? $('Juntar dados do alerta').first().json.texto_discord : $('Sem banco: montar alerta').first().json.texto_discord }}`), {
    credenciais: ['discord'],
    emErro: 'continuar',
  });

  wf.sequencia(gat, norm, hash, upsert);
  wf.liga(upsert, juntar, 0);
  wf.liga(upsert, fbMontar, 1);
  wf.liga(juntar, alertar);
  wf.liga(alertar, sev, 0);
  wf.liga(alertar, semAlerta, 1);
  wf.liga(sev, tg, 0);
  wf.liga(sev, dc, 1);
  wf.liga(sev, dc, 2);
  wf.liga(sev, dc, 3);
  wf.liga(tg, marcar, 0);
  wf.liga(tg, fbDc, 1);
  wf.liga(dc, marcar);
  wf.liga(fbMontar, fbTg);
  wf.liga(fbTg, fbDc, 1);
  return wf.json();
}
