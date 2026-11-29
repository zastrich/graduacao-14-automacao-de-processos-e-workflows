/**
 * Envia um pedido de reembolso ao formulário do F06 (/form/reembolso) com um comprovante fictício
 * de n8n/dados/notas/. Uso: tsx submeter-reembolso.ts <caso>
 *
 *   refeicao_ok         refeição R$ 50 recente        → dentro da política (aprovação automática)
 *   duplicado           mesmo comprovante de novo     → violação (duplicidade)
 *   hospedagem_excecao  hospedagem R$ 600 (PDF)       → exceção (e-mail de aprovação ao gestor)
 *   gestor_aprova       hospedagem R$ 650                → exceção; o gestor aprova pelo e-mail
 *   gestor_reprova      hospedagem R$ 720                → exceção; o gestor reprova pelo e-mail
 *   ilegivel            foto desfocada                → página "reenviar foto"
 *   formato             .docx                         → formato não aceito
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerEnv } from './lib/env.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const env = lerEnv(path.resolve(__dirname, '..', '..', '.env'));
const base = (env.N8N_URL ?? 'http://localhost:5678').replace(/\/+$/, '');
const NOTAS = path.resolve(__dirname, '..', '..', '..', 'n8n', 'dados', 'notas');
const MIME: Record<string, string> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.pdf': 'application/pdf', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };

interface Caso { nome: string; email: string; centro: string; categoria: string; descricao: string; arquivo: string }
const casos: Record<string, Caso> = {
  refeicao_ok: { nome: 'Carla Mendes', email: 'robert.schweppe.189818+carla@a.fecaf.com.br', centro: 'Comercial', categoria: 'Refeição', descricao: 'Almoço com cliente durante visita técnica', arquivo: 'refeicao-50.png' },
  duplicado: { nome: 'Carla Mendes', email: 'robert.schweppe.189818+carla@a.fecaf.com.br', centro: 'Comercial', categoria: 'Refeição', descricao: 'Almoço com cliente (reenvio do mesmo comprovante)', arquivo: 'refeicao-50.png' },
  hospedagem_excecao: { nome: 'Diego Ramos', email: 'robert.schweppe.189818+diego@a.fecaf.com.br', centro: 'Tecnologia', categoria: 'Hospedagem', descricao: 'Duas diárias em viagem para implantação em cliente', arquivo: 'hospedagem-600.pdf' },
  gestor_aprova: { nome: 'Gabriel Torres', email: 'robert.schweppe.189818+gabriel@a.fecaf.com.br', centro: 'Tecnologia', categoria: 'Hospedagem', descricao: 'Duas diárias em viagem a cliente', arquivo: 'hospedagem-650.png' },
  gestor_reprova: { nome: 'Helena Costa', email: 'robert.schweppe.189818+helenac@a.fecaf.com.br', centro: 'Comercial', categoria: 'Hospedagem', descricao: 'Três diárias em pousada de praia', arquivo: 'hospedagem-720.png' },
  ilegivel: { nome: 'Elisa Prado', email: 'robert.schweppe.189818+elisa@a.fecaf.com.br', centro: 'Operações', categoria: 'Refeição', descricao: 'Almoço em campo', arquivo: 'desfocada.png' },
  formato: { nome: 'Fábio Lima', email: 'robert.schweppe.189818+fabio@a.fecaf.com.br', centro: 'Administrativo', categoria: 'Material', descricao: 'Compra de material de escritório', arquivo: 'documento.docx' },
};

const nome = process.argv[2] ?? 'refeicao_ok';
const c = casos[nome];
if (!c) {
  console.error(`Caso inválido. Use: ${Object.keys(casos).join(' | ')}`);
  process.exit(1);
}
const form = new FormData();
form.append('field-0', c.nome);
form.append('field-1', c.email);
form.append('field-2', c.centro);
form.append('field-3', c.categoria);
form.append('field-4', c.descricao);
const bytes = fs.readFileSync(path.join(NOTAS, c.arquivo));
form.append('field-5', new Blob([bytes], { type: MIME[path.extname(c.arquivo)] ?? 'application/octet-stream' }), c.arquivo);
// ignoreBots=true no formulário: sem User-Agent de navegador o n8n responde 401.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const resp = await fetch(`${base}/form/reembolso`, { method: 'POST', body: form, headers: { 'user-agent': UA } });
console.log('HTTP', resp.status, resp.statusText);
console.log((await resp.text()).slice(0, 200));
