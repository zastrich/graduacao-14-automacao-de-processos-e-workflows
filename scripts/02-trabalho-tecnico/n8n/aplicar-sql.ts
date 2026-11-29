/**
 * Aplica os arquivos n8n/sql/*.sql (em ordem) no Supabase usando SUPABASE_DB_URL.
 * Os scripts são idempotentes. Uso: tsx aplicar-sql.ts [--listar]
 */
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { lerEnv, obrigatorio } from './lib/env.ts';
import { ENV_PATH, RAIZ } from './lib/estado.ts';

const SQL_DIR = path.join(RAIZ, 'n8n', 'sql');
const arquivos = fs.readdirSync(SQL_DIR).filter((f) => f.endsWith('.sql')).sort();

if (process.argv.includes('--listar')) {
  console.log(arquivos.join('\n'));
  process.exit(0);
}

const url = obrigatorio(lerEnv(ENV_PATH), 'SUPABASE_DB_URL', 'Use a string do Session pooler (Project Settings → Database).');
const cliente = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await cliente.connect();
try {
  for (const f of arquivos) {
    await cliente.query(fs.readFileSync(path.join(SQL_DIR, f), 'utf8'));
    console.log(`✔ ${f}`);
  }
  const r = await cliente.query(
    `select table_name from information_schema.tables where table_schema = 'public' and table_name in ('execucoes_log','incidentes','relatorios_erros','reclamacoes') order by 1`,
  );
  console.log('Tabelas:', r.rows.map((x) => x.table_name).join(', '));
} finally {
  await cliente.end();
}
