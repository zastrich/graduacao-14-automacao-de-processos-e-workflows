# Guia de configuração e publicação

Passo a passo para alimentar as chaves e colocar os fluxos no ar. Tudo o que não depende de você já está pronto: workflows gerados em `n8n/workflows/`, Apps Script em `scripts/02-trabalho-tecnico/apps-script/`, schema do banco em `n8n/sql/` e scripts de publicação em `scripts/02-trabalho-tecnico/n8n/`.

Todos os comandos rodam dentro de `scripts/`.

## 0. Conferir o que falta a qualquer momento

```bash
npm run n8n:credenciais -- --status   # credenciais criadas e as que faltam no .env
npm run n8n:verificar                 # por workflow: credenciais, variáveis e dependências pendentes
npm run n8n:status                    # o que está publicado/ativo na instância (precisa da instância rodando)
```

## 1. Instância n8n

A instância do projeto (n8n 2.43.8) já está instalada em `n8n/instancia/` e a base do trabalho anterior foi copiada (decisão D1): conta owner, chave de API e credenciais Gmail, Google Sheets, Google Drive, Trello e n8n API já existem.

1. Encerre qualquer outro n8n que use a porta 5678 (inclusive o do trabalho anterior).
2. Em um terminal separado: `npm run n8n:start` e abra http://localhost:5678 com a conta do trabalho anterior.
3. `N8N_API_KEY` já foi copiada do `scripts/.env` do trabalho anterior, junto com `GEMINI_API_KEY`, `GOOGLE_OAUTH_*` e `TRELLO_API_KEY`/`TRELLO_TOKEN`. As variáveis que faltam estão marcadas com `# >>> PREENCHER` em `scripts/.env`. Teste: `npm run n8n:ping`.
4. Desative os workflows antigos que vieram na base: `npx tsx 02-trabalho-tecnico/n8n/arquivar-anteriores.ts --aplicar`.

## 2. Chaves e serviços

Preencha `scripts/.env` (modelo comentado em `scripts/.env.example`):

| Variável | Onde obter |
|---|---|
| `GEMINI_API_KEY` | AI Studio → API keys, no projeto **com faturamento**. Restrinja a chave à *Generative Language API*. Crie alertas de orçamento no Cloud Billing. Teste: `npm run n8n:testar-gemini -- gemini-3.5-flash-lite` |
| `GROQ_API_KEY` (opcional) | console.groq.com → API Keys. Sem ela, a reserva Groq vira Gemini Flash-Lite automaticamente na publicação |
| `SUPABASE_DB_URL` | supabase.com → novo projeto → **Connect** → *Session pooler* (porta 5432). Formato `postgresql://postgres.<ref>:<senha>@aws-0-<regiao>.pooler.supabase.com:5432/postgres` |
| `TELEGRAM_BOT_TOKEN` | Telegram → @BotFather → `/newbot` |
| `TELEGRAM_CHAT_ID` | Mande uma mensagem ao bot (ou adicione-o a um grupo) e abra `https://api.telegram.org/bot<TOKEN>/getUpdates`; use `message.chat.id` |
| `EMAIL_GESTOR` | E-mail de quem aprova reembolsos em exceção (recebe os botões Aprovar/Reprovar; use um alias, ex.: `conta+gestor@dominio`) |
| `DISCORD_WEBHOOK_URL` | Discord → canal → Editar canal → Integrações → Webhooks → Novo webhook → Copiar URL |
| `NOTION_TOKEN` | notion.so/my-integrations → Nova integração interna (workspace de **um único membro**) |
| `NOTION_DATABASE_SUPORTE` | ID do banco "Suporte" (seção 4) |
| `GMAIL_LABEL_*` | Workflow `[SETUP] Rótulos do Gmail` (seção 5) |
| `SHEET_REEMBOLSOS_ID`, `DRIVE_PASTA_REEMBOLSOS_ID` | Seção 6 |
| `TRELLO_*` | Já preenchidos com o quadro do trabalho anterior. `TRELLO_API_KEY`/`TRELLO_TOKEN` só são necessários para os scripts auxiliares do Trello |
| `SHEET_AGENDA_ID`, `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`, `EMAIL_COORDENACAO` | `scripts/02-trabalho-tecnico/apps-script/LEIA-ME.md` |

Depois:

```bash
npm run n8n:credenciais     # cria no n8n as credenciais com variáveis preenchidas (pode rodar de novo)
npm run n8n:sql             # cria as tabelas no Supabase
```

As credenciais OAuth do Google vieram da base copiada. Se alguma pedir reconexão, abra **Credentials** no n8n e clique em *Sign in with Google*.

## 3. Ordem de publicação

```bash
npm run n8n:publicar -- SUB-LOG F14-A SETUP-GMAIL   # base comum
npm run n8n:publicar                                 # todos os demais (só publica os que não têm pendências)
```

A publicação é idempotente: rodar de novo atualiza os mesmos workflows (IDs em `scripts/02-trabalho-tecnico/n8n/.estado.json`). Os que têm gatilho são ativados. Se algum ficar pendente, `npm run n8n:verificar` mostra o motivo.

## 4. Notion (F01)

Crie um banco de dados (tabela) chamado **Suporte** com estas propriedades (nomes exatos):

| Propriedade | Tipo |
|---|---|
| Título | Título |
| Categoria | Seleção (bug, financeiro, duvida, outros) |
| Prioridade | Seleção (alta, media, baixa) |
| Sentimento | Seleção (negativo, neutro, positivo) |
| Status | Seleção (Novo, Revisão manual, Em atendimento, Resolvido) |
| Remetente | E-mail |
| Protocolo | Texto |
| Resumo | Texto |
| Link | URL |
| Recebido em | Data |

No banco: **⋯ → Conexões → adicionar a integração**. Copie o ID (32 caracteres na URL) para `NOTION_DATABASE_SUPORTE`.

## 5. Rótulos do Gmail (F01)

Abra o workflow **[SETUP] Rótulos do Gmail** e clique em *Execute workflow*. O último nó mostra as três linhas `GMAIL_LABEL_...=...` para colar no `scripts/.env`. Depois: `npm run n8n:publicar -- F01`.

## 6. Reembolsos (F06)

1. Crie a planilha **Reembolsos** com uma aba chamada `reembolsos` e cole na linha 1 os cabeçalhos de `n8n/dados/reembolsos-cabecalho.csv`.
2. Crie a pasta **Reembolsos** no Google Drive.
3. Preencha `SHEET_REEMBOLSOS_ID` (ID na URL da planilha) e `DRIVE_PASTA_REEMBOLSOS_ID` (ID na URL da pasta).
4. As aprovações chegam por e-mail ao `EMAIL_GESTOR`. Os botões abrem `localhost:5678`, então clique no mesmo computador do n8n.

## 7. Agenda Voluntária (AV-1 a AV-4)

Siga `scripts/02-trabalho-tecnico/apps-script/LEIA-ME.md` (planilha, Apps Script, modelo do certificado, alunos fictícios, implantação e teste).

## 8. Endereços dos formulários

| Fluxo | URL |
|---|---|
| F06 Reembolso | http://localhost:5678/form/reembolso |
| F07 Reclamações v2 | http://localhost:5678/form/reclamacao-v2 |
| AV-1 Voluntário | http://localhost:5678/form/av-voluntario |
| AV-2 Inscrição | http://localhost:5678/form/av-inscricao |
| AV-3 Encerrar turma | http://localhost:5678/form/av-encerrar |

O F01 não tem formulário: ele lê a caixa do Gmail a cada minuto (e-mails não lidos sem os rótulos `triado`, `spam-ia` ou `pendente`).

## 9. Verificações sem a instância

```bash
npm run n8n:validar   # validador oficial do n8n + checagem de parâmetros
npm run test:n8n      # regras de negócio e simulação do Apps Script
npx tsc -p n8n/tsconfig.json
```
