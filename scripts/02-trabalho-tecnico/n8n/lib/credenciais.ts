/**
 * Catálogo das credenciais usadas pelos workflows.
 *
 * Cada chave lógica (ex.: "gemini") aponta para um tipo de credencial do n8n,
 * um nome exibido e as variáveis de scripts/.env que preenchem os dados.
 * Credenciais OAuth2 (Google) são criadas com client id/secret e precisam ser
 * autorizadas uma vez na interface do n8n (botão "Sign in with Google").
 *
 * Os IDs criados ficam em scripts/02-trabalho-tecnico/n8n/.credenciais.json (não versionado).
 */
export type ChaveCredencial =
  | 'gemini'
  | 'groq'
  | 'supabase'
  | 'telegram'
  | 'discord'
  | 'notion'
  | 'gmail'
  | 'sheets'
  | 'drive'
  | 'trello'
  | 'n8nApi'
  | 'appsScript';

export interface DefCredencial {
  tipo: string;
  nome: string;
  /** Monta o objeto `data` da credencial a partir do .env. Retorna null se faltar variável obrigatória. */
  dados: (env: Record<string, string | undefined>) => Record<string, unknown> | null;
  /** Variáveis exigidas (para mensagens de diagnóstico). */
  variaveis: string[];
  oauth?: boolean;
  /** Nome da credencial equivalente no trabalho anterior (reaproveitada se existir na base copiada). */
  nomeAnterior?: string;
}

const tem = (env: Record<string, string | undefined>, ...k: string[]) => k.every((x) => (env[x] ?? '').trim() !== '');

/** Converte uma URL postgres://usuario:senha@host:porta/banco em dados da credencial Postgres. */
export function dadosPostgres(url: string): Record<string, unknown> {
  const u = new URL(url);
  return {
    host: u.hostname,
    port: Number(u.port || 5432),
    database: decodeURIComponent(u.pathname.replace(/^\//, '') || 'postgres'),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    ssl: 'require',
    allowUnauthorizedCerts: true,
    maxConnections: 10,
    sshTunnel: false,
  };
}

const googleOAuth = (env: Record<string, string | undefined>) =>
  tem(env, 'GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET')
    ? { clientId: env.GOOGLE_OAUTH_CLIENT_ID, clientSecret: env.GOOGLE_OAUTH_CLIENT_SECRET }
    : null;

export const CREDENCIAIS: Record<ChaveCredencial, DefCredencial> = {
  gemini: {
    tipo: 'googlePalmApi',
    nome: 'Gemini (faturamento)',
    variaveis: ['GEMINI_API_KEY'],
    dados: (e) => (tem(e, 'GEMINI_API_KEY') ? { host: 'https://generativelanguage.googleapis.com', apiKey: e.GEMINI_API_KEY } : null),
  },
  groq: {
    tipo: 'groqApi',
    nome: 'Groq (reserva)',
    variaveis: ['GROQ_API_KEY'],
    dados: (e) => (tem(e, 'GROQ_API_KEY') ? { apiKey: e.GROQ_API_KEY } : null),
  },
  supabase: {
    tipo: 'postgres',
    nome: 'Supabase Postgres',
    variaveis: ['SUPABASE_DB_URL'],
    dados: (e) => (tem(e, 'SUPABASE_DB_URL') ? dadosPostgres(e.SUPABASE_DB_URL!) : null),
  },
  telegram: {
    tipo: 'telegramApi',
    nome: 'Telegram Bot',
    variaveis: ['TELEGRAM_BOT_TOKEN'],
    dados: (e) => (tem(e, 'TELEGRAM_BOT_TOKEN') ? { accessToken: e.TELEGRAM_BOT_TOKEN, baseUrl: 'https://api.telegram.org' } : null),
  },
  discord: {
    tipo: 'discordWebhookApi',
    nome: 'Discord Webhook',
    variaveis: ['DISCORD_WEBHOOK_URL'],
    dados: (e) => (tem(e, 'DISCORD_WEBHOOK_URL') ? { webhookUri: e.DISCORD_WEBHOOK_URL } : null),
  },
  notion: {
    tipo: 'notionApi',
    nome: 'Notion Suporte',
    variaveis: ['NOTION_TOKEN'],
    dados: (e) => (tem(e, 'NOTION_TOKEN') ? { apiKey: e.NOTION_TOKEN } : null),
  },
  gmail: {
    tipo: 'gmailOAuth2',
    nome: 'Gmail account',
    variaveis: ['GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET'],
    dados: googleOAuth,
    oauth: true,
    nomeAnterior: 'Gmail account',
  },
  sheets: {
    tipo: 'googleSheetsOAuth2Api',
    nome: 'Google Sheets account',
    variaveis: ['GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET'],
    dados: googleOAuth,
    oauth: true,
    nomeAnterior: 'Google Sheets account',
  },
  drive: {
    tipo: 'googleDriveOAuth2Api',
    nome: 'Google Drive account',
    variaveis: ['GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET'],
    dados: googleOAuth,
    oauth: true,
    nomeAnterior: 'Google Drive account',
  },
  trello: {
    tipo: 'trelloApi',
    nome: 'Trello Reclamações',
    variaveis: ['TRELLO_API_KEY', 'TRELLO_TOKEN'],
    dados: (e) => (tem(e, 'TRELLO_API_KEY', 'TRELLO_TOKEN') ? { apiKey: e.TRELLO_API_KEY, apiToken: e.TRELLO_TOKEN } : null),
    nomeAnterior: 'Trello Reclamações',
  },
  n8nApi: {
    tipo: 'n8nApi',
    nome: 'n8n API (local)',
    variaveis: ['N8N_API_KEY', 'N8N_URL'],
    dados: (e) => (tem(e, 'N8N_API_KEY', 'N8N_URL') ? { apiKey: e.N8N_API_KEY, baseUrl: `${e.N8N_URL!.replace(/\/+$/, '')}/api/v1` } : null),
    nomeAnterior: 'n8n API (local)',
  },
  appsScript: {
    tipo: 'httpQueryAuth',
    nome: 'Apps Script Agenda (token)',
    variaveis: ['APPS_SCRIPT_TOKEN'],
    dados: (e) => (tem(e, 'APPS_SCRIPT_TOKEN') ? { name: 'token', value: e.APPS_SCRIPT_TOKEN } : null),
  },
};
