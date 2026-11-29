-- Schema do Supabase (Postgres) usado pelos workflows.
-- Aplicar com: npm run n8n:sql   (scripts/02-trabalho-tecnico/n8n/aplicar-sql.ts, usa SUPABASE_DB_URL)
-- Idempotente: pode ser executado mais de uma vez.
-- RLS ligado e sem políticas públicas: só o usuário da conexão do n8n (postgres) acessa.

create table if not exists execucoes_log (
  id bigserial primary key,
  workflow text not null,
  execution_id text not null,
  chave_idempotencia text,
  etapa text not null,
  status text not null,
  resumo jsonb,
  erro text,
  criado_em timestamptz not null default now()
);
create index if not exists execucoes_log_workflow_idx on execucoes_log (workflow, criado_em desc);
create index if not exists execucoes_log_chave_idx on execucoes_log (chave_idempotencia);

create table if not exists incidentes (
  id bigserial primary key,
  assinatura text not null unique,
  workflow text not null,
  no text,
  causa text not null,
  severidade text not null,
  mensagem text,
  ultima_execucao_id text,
  ultima_url text,
  ocorrencias integer not null default 1,
  primeira_em timestamptz not null default now(),
  ultima_em timestamptz not null default now(),
  ultimo_alerta_em timestamptz
);
create index if not exists incidentes_ultima_idx on incidentes (ultima_em desc);

create table if not exists relatorios_erros (
  id bigserial primary key,
  dia date not null default (now() at time zone 'America/Sao_Paulo')::date,
  total_incidentes integer not null,
  total_ocorrencias integer not null,
  analise jsonb,
  criado_em timestamptz not null default now()
);

create table if not exists reclamacoes (
  id bigserial primary key,
  chave text not null,
  protocolo text not null unique,
  card_id text,
  assunto text,
  decisao text,
  sentimento text,
  lista_destino text,
  email_enviado boolean not null default false,
  status text not null default 'registrada',
  criado_em timestamptz not null default now()
);
create index if not exists reclamacoes_chave_idx on reclamacoes (chave, criado_em desc);

alter table execucoes_log enable row level security;
alter table incidentes enable row level security;
alter table relatorios_erros enable row level security;
alter table reclamacoes enable row level security;
