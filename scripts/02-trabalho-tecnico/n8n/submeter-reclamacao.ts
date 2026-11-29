/** Submete uma reclamação ao formulário de produção do F07 v2 (/form/reclamacao-v2) via POST. Uso: tsx submeter-reclamacao.ts <caso> */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerEnv } from './lib/env.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const env = lerEnv(path.resolve(__dirname, '..', '..', '.env'));
const base = (env.N8N_URL ?? 'http://localhost:5678').replace(/\/+$/, '');

// O Form Trigger mapeia os campos pelos nomes internos field-0..field-3 (ordem do form).
const casos: Record<string, Record<string, string>> = {
  // Similar a um chamado já aberto em N3 (bug de PDF), mas com outras palavras -> em_andamento
  em_andamento: {
    'field-0': 'Helena Martins',
    'field-1': 'robert.schweppe.189818+helena@a.fecaf.com.br',
    'field-2': 'Documento em PDF não é gerado',
    'field-3': 'Quando clico para gerar a fatura em formato PDF, a página dá erro e o arquivo nunca é baixado. Já tentei em outro navegador e continua.',
  },
  // Dúvida simples que a IA resolve sozinha -> resolvido (Concluído)
  resolvido: {
    'field-0': 'João Pedro Alves',
    'field-1': 'robert.schweppe.189818+joaopedro@a.fecaf.com.br',
    'field-2': 'Como mudo o idioma do aplicativo?',
    'field-3': 'Quero deixar o aplicativo em inglês mas não encontro onde trocar o idioma. Podem me orientar?',
  },
  // Caso sensível que exige pessoa -> humano (N2, prazo 48h)
  humano: {
    'field-0': 'Roberta Nunes',
    'field-1': 'robert.schweppe.189818+roberta@a.fecaf.com.br',
    'field-2': 'Fui cobrada após cancelar e quero reembolso',
    'field-3': 'Cancelei minha assinatura no mês passado e mesmo assim fui cobrada de novo. Estou muito insatisfeita e exijo o reembolso imediato.',
  },

  // Nenhum chamado parecido: cria card novo, vai para N2 e alerta a equipe
  novo_humano: {
    'field-0': 'Marcelo Duarte',
    'field-1': 'robert.schweppe.189818+marcelo@a.fecaf.com.br',
    'field-2': 'Vazamento dos meus dados pessoais',
    'field-3': 'Recebi ligações de golpistas que sabiam meu CPF e endereço, que só informei a vocês. Isso é gravíssimo e vou acionar meu advogado e a ANPD se ninguém me ligar hoje.',
  },
  // E-mail inválido: o fluxo deve recusar sem criar card
  invalido: {
    'field-0': 'Teste Inválido',
    'field-1': 'isto-nao-e-email',
    'field-2': 'Teste',
    'field-3': 'curto',
  },
};
const caso = process.argv[2] ?? 'em_andamento';
const dados = casos[caso];
if (!dados) { console.error('Caso inválido. Use: em_andamento | resolvido | humano | novo_humano | invalido'); process.exit(1); }

const form = new FormData();
for (const [k, v] of Object.entries(dados)) form.append(k, v);
// ignoreBots=true no formulário: sem User-Agent de navegador o n8n responde 401.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const resp = await fetch(`${base}/form/reclamacao-v2`, { method: 'POST', body: form, headers: { 'user-agent': UA } });
console.log('HTTP', resp.status, resp.statusText);
console.log((await resp.text()).slice(0, 200));
