UniFECAF
GRADUAÇÃO IA E AUTOMAÇÃO DIGITAL

ROBERT FERNANDO SCHWEPPE

# **Planejamento de Fluxos n8n**

**Disciplina:** Automação de Processos e Workflows
**Objetivo deste documento:** levantar sugestões de workflows n8n que atendam ao enunciado do trabalho "AI Workflow: Construindo uma Automação Inteligente de Ponta a Ponta com n8n", com passo a passo de cada um, para apoiar a escolha do fluxo a ser desenvolvido. Este documento não escolhe nem recomenda um fluxo.
**Data:** 07/11/2026

---

# **Sumário**

1. [Resumo do enunciado](#1-resumo-do-enunciado)
2. [Análise do trabalho anterior (graduacao-13)](#2-análise-do-trabalho-anterior-graduacao-13)
3. [Integrações gratuitas pesquisadas](#3-integrações-gratuitas-pesquisadas)
4. [Padrões comuns a todos os fluxos](#4-padrões-comuns-a-todos-os-fluxos)
5. [Template usado em cada sugestão](#5-template-usado-em-cada-sugestão)
6. [Sugestões de fluxos (1 a 17)](#6-sugestões-de-fluxos)
7. [Índice comparativo dos fluxos](#7-índice-comparativo-dos-fluxos)

---

# **1. Resumo do enunciado**

Texto extraído com `scripts/03-trabalho-teorico/read_pdf.ts` (4 páginas, todas com camada de texto; a numeração do original pula do item 3 para o item 5).

## 1.1 Título e desafio

**Título:** AI Workflow: Construindo uma Automação Inteligente de Ponta a Ponta com n8n.

**Desafio, em síntese:** uma empresa recebe solicitações por formulários, e-mails ou outros sistemas. Elas precisam ser analisadas, classificadas, encaminhadas e registradas manualmente. Com o aumento de volume surgem retrabalho, duplicidade, atrasos, erros de encaminhamento e perda de histórico. A missão é escolher um processo real de negócio e construir no n8n um workflow completo que receba informações, processe, tome decisões e execute ações sozinho.

**Exigências explícitas do desafio:**

- Integrar diferentes sistemas ou serviços.
- Usar IA em pelo menos uma etapa (classificar, extrair, analisar sentimento, resumir, priorizar, gerar respostas ou apoiar decisões).
- Mostrar domínio de dados estruturados, JSON, expressões, condicionais, filtros, transformações, integrações HTTP e APIs externas.
- Considerar produção: API que não responde, dados incompletos, registro de falhas, erro que não derruba o processo inteiro, proteção de credenciais e dados sensíveis.
- Ter tratamento de erros, registro e rastreabilidade.
- Contextos possíveis: atendimento, vendas, marketing, operações, RH, educação, financeiro ou outro.

**Fontes de pesquisa indicadas:** conteúdo da disciplina, [n8n Documentation](https://docs.n8n.io/), [n8n Templates](https://n8n.io/workflows/) e [n8n Community](https://community.n8n.io/).

## 1.2 Entregáveis e pontuação (total 7,0)

| Entregável | Pontos | Itens exigidos |
|---|---|---|
| **Parte Teórica** | 1,5 | Processo escolhido e problema; fluxo atual e oportunidades de automação; arquitetura do workflow; sistemas, APIs e serviços integrados; função da IA; estratégia de tratamento de erros e exceções; cuidados com credenciais, segurança e dados. Foco nas decisões tomadas, não em explicação genérica do n8n. |
| **Parte Prática** | 3,5 | Trigger; múltiplas etapas de processamento; integração com pelo menos dois sistemas ou serviços externos; manipulação de dados (JSON, expressões, filtros ou transformações); regras condicionais (IF, Filter, Switch ou equivalentes); IA obrigatória em pelo menos uma etapa; persistência ou registro dos dados processados; tratamento básico de erros ou exceções; registro ou evidência da execução; uso seguro de credenciais e conexões. |
| **README.md** | (parte da prática) | Problema e processo; arquitetura; sistemas integrados; função da IA; principais nós; como executar ou testar; prints ou evidências. |
| **Vídeo Pitch** (até 4 min) | 2,0 | Problema e processo; workflow construído; execução completa; sistemas integrados; onde e como a IA foi usada; tratamento de erros ou exceções; resultado final. Publicar no YouTube (público ou não listado), Loom ou Google Drive, com link testado. |

## 1.3 Critério do enunciado → seção do template

Cada sugestão do capítulo 6 segue o mesmo template. A tabela mostra onde cada critério é atendido.

| Critério do enunciado | Origem | Seção do template do fluxo |
|---|---|---|
| Processo escolhido e problema identificado | Teórica, README, Pitch | 1. Processo e problema |
| Fluxo atual e oportunidades de automação | Teórica | 2. Fluxo atual e oportunidades |
| Arquitetura do workflow | Teórica, README, Pitch | 3. Arquitetura (diagrama) |
| Sistemas, APIs e serviços integrados; pelo menos dois externos | Teórica, Prática, README, Pitch | 4. Sistemas integrados |
| Função da IA; IA obrigatória | Teórica, Prática, README, Pitch | 5. Função da IA |
| Trigger; múltiplas etapas; principais nós | Prática, README | 6. Passo a passo nó a nó |
| Manipulação de dados (JSON, expressões, filtros, transformações) | Prática | 7. Manipulação de dados e expressões |
| Regras condicionais (IF, Filter, Switch) | Prática | 8. Regras condicionais |
| Persistência; registro ou evidência da execução; rastreabilidade | Prática, desafio | 9. Persistência e rastreabilidade |
| Tratamento de erros e exceções (API fora, dados incompletos) | Teórica, Prática, Pitch, desafio | 10. Tratamento de erros e exceções |
| Credenciais, segurança e dados | Teórica, Prática, desafio | 11. Credenciais, segurança e LGPD |
| Como executar ou testar | README | 13. Como testar |
| Prints/evidências; execução completa e resultado final no vídeo | README, Pitch | 14. Evidências e roteiro do pitch |

---

# **2. Análise do trabalho anterior (graduacao-13)**

Repositório: [zastrich/graduacao-13-desenvolvimento-de-aplicacoes-e-automacoes-com-low-code](https://github.com/zastrich/graduacao-13-desenvolvimento-de-aplicacoes-e-automacoes-com-low-code) (cópia local em `C:\GRADUACAO\graduacao-13-desenvolvimento-de-aplicacoes-e-automacoes-com-low-code`). Foram lidos o `README.md`, `plans/PLANO.md`, `plans/PLANO-IMPLEMENTACAO.md`, os quatro JSONs de `n8n/workflows/` e o catálogo `n8n/catalogo/`.

## 2.1 O que pode ser reaproveitado

| Ativo | Onde está | Como reaproveitar | Fluxos que usam |
|---|---|---|---|
| Instância n8n 2.43.8 versionada no projeto | `n8n/instancia/`, scripts `n8n:install`, `n8n:start` | Copiar a mesma estratégia (n8n local por projeto, porta 5678) para não depender de instalação global | Todos |
| Scripts da Public API do n8n | `scripts/02-trabalho-tecnico/n8n/` (`exportar-api.ts`, `ativar-workflow.ts`, `criar-cred-*.ts`, `listar-execucoes.ts`, `detalhe-execucao.ts`) | Criar credenciais sem login manual, exportar workflows para o Git, coletar evidências de execução para o README | Todos; 16 usa diretamente |
| Credenciais já testadas: Gmail (OAuth2), Google Sheets (OAuth2), Trello (API key + token), OpenAI, n8nApi, Header Auth | `scripts/.env` (fora do Git) e `.credenciais.json` | Recriar com os mesmos scripts. O OAuth do Google também serve para Calendar, Drive e Docs (basta adicionar os escopos) | 1, 3, 4, 5, 6, 7, 8, 12, 13, 15, 17 |
| Padrão de aprovação humana do fluxo "Aprovação de Férias" | `exemplo-aprovacao-ferias.json` | Formulário → regras determinísticas em Code → IA redige → If → página de aprovação → registro → e-mail. Serve de modelo para qualquer aprovação | 5, 6, 12 |
| Padrão de roteamento com IA do fluxo "Triagem de Reclamações" | `exemplo-triagem-reclamacoes.json` | Form → Trello (N1) → leitura de cards abertos como contexto → IA decide → move/comenta card → e-mail | 7 (evolução direta), 1, 9 |
| Meta-Fluxo (Núcleo Gerador + Criador) | `nucleo-gerador.json`, `criador-fluxos.json`, `n8n/catalogo/` | Gerar o esqueleto de um fluxo a partir de texto. O catálogo precisa receber os nós novos (Notion, Supabase, Discord, Gemini, Groq etc.) antes | Opcional para qualquer fluxo |
| Code nodes escritos em TypeScript testado | `scripts/02-trabalho-tecnico/n8n/lib/`, `build-code-nodes.ts`, `n8n/code/` | Manter a lógica pesada (validação, normalização, score) em TS com testes `node:test` e gerar o JS do Code node | 5, 6, 11, 12, 16 |

## 2.2 Lições registradas no plano anterior que afetam este trabalho

- **Cota do Gemini free tier:** o modelo Flash esgotou a cota diária (20 requisições por dia) e teve latência de cerca de 110 s com respostas 503 intermitentes. Por isso o trabalho anterior migrou para a OpenAI paga. Neste planejamento a limitação não se aplica: os fluxos usam uma chave do AI Studio num projeto **com faturamento**, que tem limites do nível pago (seção 3.7). Retry On Fail e reserva continuam, por causa dos 503 de sobrecarga.
- **Typeform exige plano pago para webhooks:** foi substituído pelo n8n Form Trigger. A mesma decisão vale aqui para qualquer coletor pago.
- **Code node no task runner** não aceita `require`, `process` nem `$env`. Segredos ficam somente em credenciais do n8n.
- **A Public API do n8n cria credenciais** (não exige login manual), o que facilita reproduzir o ambiente.
- **Formulários multipágina** deixam a execução em `waiting` até a decisão humana. O mesmo vale para as operações "Send and Wait for Response" (Gmail, Telegram, Discord).

## 2.3 Conclusão da análise

O trabalho anterior pode ser usado de três formas: (a) como **infraestrutura** (instância, scripts, credenciais Google e Trello) em todos os fluxos; (b) como **padrão de projeto** (aprovação humana e roteamento com IA) nos fluxos 1, 5, 6, 7, 9 e 12; (c) como **base direta** do fluxo 7, que evolui a Triagem de Reclamações. Como os dois fluxos anteriores já foram entregues em outra disciplina, as sugestões priorizam integrações novas (Telegram, Discord, Notion, Supabase, Airtable, Baserow, Todoist, GitHub, Brevo, Resend, Open-Meteo, BrasilAPI, ViaCEP, Postgres e Redis locais). O LLM de todos os fluxos é o Gemini via API com faturamento, com o Groq gratuito como reserva.

---

# **3. Integrações gratuitas pesquisadas**

Consultas feitas em **07/11/2026**. Limites de planos gratuitos mudam com frequência; conferir de novo antes de implementar. Conteúdo resumido e reescrito a partir das fontes para respeitar licenças.

## 3.1 Plataforma de orquestração e infraestrutura local

| Plataforma | Uso | Limite / condição do gratuito | Avisos | Fonte |
|---|---|---|---|---|
| **n8n Community Edition** (self-hosted) | Orquestração de todos os fluxos | Gratuito, quase todos os recursos. O registro gratuito por e-mail libera pastas, debug in editor e custom execution data | Compartilhamento de workflows/credenciais, log streaming e external secrets são pagos. Por isso o log é feito em tabela própria (padrão P1) | [docs.n8n.io/hosting/community-edition-features](https://docs.n8n.io/hosting/community-edition-features/) |
| **PostgreSQL** (Docker local) | Log de execuções, memória de chat, dados | Software livre, sem custo | Usado nas aulas (módulos 1 e 4) | [postgresql.org/about/licence](https://www.postgresql.org/about/licence/) |
| **Redis** (Docker local) | Memória de chat do agente | Redis 8+ sob RSALv2, SSPLv1 ou AGPLv3; uso local sem custo | Usado nas aulas (módulo 4) | [redis.io/legal/licenses](https://redis.io/legal/licenses/) |
| **ngrok** | URL pública HTTPS para webhooks (Telegram, GitHub) | Plano Free a US$ 0 com crédito único de US$ 5, 3 endpoints online e 1 domínio de desenvolvimento | O crédito é único (não renova no Free). Acesso por navegador mostra página de aviso. Alternativa da aula: `n8n start --tunnel` (só para desenvolvimento) | [ngrok.com/pricing](https://ngrok.com/pricing) |

## 3.2 Modelos de IA (LLM)

| Plataforma | Nó n8n | Limite do gratuito | Avisos | Fonte |
|---|---|---|---|---|
| **Google Gemini API, nível pago** (AI Studio com faturamento; **LLM padrão**) | Google Gemini Chat Model / Google Gemini | Cobrança por token (3.5 Flash-Lite: US$ 0,30 / US$ 2,50 por milhão de tokens de entrada / saída; 3.8 Flash: US$ 0,75 / US$ 3,75 até 31/12/2026). Limites do Tier 1 mostrados no painel do projeto; teto de US$ 250/mês e US$ 10 a cada 10 min | Prompts e respostas não são usados para melhorar produtos. Exige controle de gasto (seção 3.7.2) | [Billing (oficial)](https://ai.google.dev/gemini-api/docs/billing); [apidog.com, leitura de 22/10/2026](https://apidog.com/blog/gemini-api-free-tier/) |
| **Google Gemini API, nível gratuito** (opcional, projeto sem faturamento para testes) | Google Gemini Chat Model / Google Gemini | Sem cartão e sem conta de faturamento. Modelos gratuitos em out/2026: Gemini 3.8 Flash, 3.6 Flash, 3.5 Flash-Lite, 3.1 Flash-Lite e Gemma 4. Limites por projeto (não por chave), reset diário à meia-noite do Pacífico. Fontes secundárias indicam cerca de 20 req/dia nos Flash e 500 req/dia nos Flash-Lite | **No gratuito, o Google pode usar prompts e respostas para melhorar produtos, e revisores humanos podem lê-los.** Não enviar dados pessoais sensíveis. A página oficial passou a mostrar os limites só dentro do AI Studio. O trabalho anterior confirmou a cota de 20 req/dia no Flash. Assinaturas do Gemini não aumentam essa cota; o efeito do plano educacional está na seção 3.7 | [Rate limits (oficial)](https://ai.google.dev/gemini-api/docs/rate-limits); [apidog.com, leitura de 22/10/2026](https://apidog.com/blog/gemini-api-free-tier/); [scriptbyai.com](https://www.scriptbyai.com/gemini-api-free-tier-limits/) |
| **Groq** (reserva em fluxos sem dados pessoais) | Groq Chat Model | Sem cartão. Ex.: `openai/gpt-oss-120b` e `openai/gpt-oss-20b` com 30 RPM, 1.000 RPD, 8.000 TPM e 200.000 TPD; `qwen/qwen3.8-27b` com limites parecidos | 8K tokens/minuto limita prompts longos. Resposta 429 traz `retry-after` | [console.groq.com/docs/rate-limits](https://console.groq.com/docs/rate-limits); [freeapihub.com](https://freeapihub.com/blog/groq-api-tutorial-fast-free-ai-python) |
| **Ollama** (local; alternativa, não usada nos fluxos) | Ollama Chat Model | Licença MIT, roda na máquina, sem limite de requisição | Depende do hardware (modelos de 3 a 8 bilhões de parâmetros rodam em máquinas comuns). Dados não saem da máquina, o que favorece a LGPD | [github.com/ollama/ollama (LICENSE)](https://github.com/ollama/ollama/blob/main/LICENSE) |
| **OpenAI** (do trabalho anterior; não usada) | OpenAI Chat Model | **Paga** (créditos de API). O fluxo 7, que a usava, passou para o Gemini | Fica só como registro do que havia no trabalho anterior | [platform.openai.com/pricing](https://platform.openai.com/docs/pricing) |

## 3.3 Comunicação e notificação

| Plataforma | Nó n8n | Limite do gratuito | Avisos | Fonte |
|---|---|---|---|---|
| **Telegram Bot API** | Telegram, Telegram Trigger | Gratuito. Até ~1 mensagem/s por chat, 20 mensagens/min em grupos e ~30 mensagens/s em envio em massa. Download até 20 MB, envio até 50 MB | O Telegram Trigger usa webhook: exige HTTPS público (portas 443, 80, 88 ou 8443) | [core.telegram.org/bots/faq](https://core.telegram.org/bots/faq) |
| **Discord** (webhook de canal) | Discord (credencial Webhook) | Gratuito. Limite global de 50 req/s e limites por rota informados nos cabeçalhos `X-RateLimit-*` | Webhook que retorna 404 não deve ser chamado de novo. Muitos 401/403/429 geram bloqueio temporário (10.000 por 10 min) | [docs.discord.com/developers/topics/rate-limits](https://docs.discord.com/developers/topics/rate-limits) |
| **Brevo** (e-mail transacional) | Brevo | Plano Free com até 300 e-mails por dia | A conta precisa ser aprovada para envio | [brevo.com/pricing](https://www.brevo.com/pricing/) |
| **Resend** (e-mail via API HTTP) | HTTP Request (sem nó nativo) | Plano Free a US$ 0: 3.000 e-mails/mês, 100 por dia, 3 domínios, 1 endpoint de webhook | Sem domínio verificado, o remetente de teste só entrega ao e-mail da própria conta | [resend.com/pricing](https://resend.com/pricing) |
| **Gmail API** (reaproveitada) | Gmail, Gmail Trigger | Sem custo dentro das cotas: 6.000 unidades/min por usuário; limite diário de 80 milhões de unidades por projeto | O Google anunciou cobrança acima dos limites para o fim de 2026, com aviso de 90 dias. Gmail Trigger é por polling: não precisa de túnel | [developers.google.com/workspace/gmail/api/reference/quota](https://developers.google.com/workspace/gmail/api/reference/quota) |

## 3.4 Dados, produtividade e persistência

| Plataforma | Nó n8n | Limite do gratuito | Avisos | Fonte |
|---|---|---|---|---|
| **Google Sheets API** (reaproveitada) | Google Sheets | Sem custo: 300 leituras e 300 escritas por minuto por projeto, 60 por usuário | 429 exige backoff exponencial | [developers.google.com/workspace/sheets/api/limits](https://developers.google.com/workspace/sheets/api/limits) |
| **Google Calendar API** | Google Calendar, Google Calendar Tool | Sem custo: 600 req/min por usuário, 1 milhão de req/dia por projeto | Mesmo OAuth do Google; adicionar escopo do Calendar | [developers.google.com/workspace/calendar/api/guides/quota](https://developers.google.com/workspace/calendar/api/guides/quota) |
| **Google Drive API** | Google Drive | Sem custo: 325.000 unidades/min por usuário; 1 TB de egress por dia | Mesmo modelo de cobrança futura acima do limite | [developers.google.com/workspace/drive/api/guides/limits](https://developers.google.com/workspace/drive/api/guides/limits) |
| **Google Docs API** | Google Docs | Sem custo: 300 leituras e 60 escritas por minuto por usuário | Idem | [developers.google.com/workspace/docs/api/limits](https://developers.google.com/workspace/docs/api/limits) |
| **Notion API** | Notion | Planos não Business: 180 req/min por conexão (média de 3/s); consulta a data source ~3 req/s | Workspace Free com **mais de um membro** tem limite de 1.000 blocos vitalícios. Usar workspace de um único membro (blocos ilimitados) | [developers.notion.com/reference/request-limits](https://developers.notion.com/reference/request-limits); [workspace-block-limits](https://developers.notion.com/reference/workspace-block-limits) |
| **Supabase** (Postgres gerenciado) | Supabase, Postgres | Free: 500 MB de banco por projeto, requisições de API ilimitadas, 5 GB de egress, 50.000 MAUs, log de 1 dia | **Projeto pausa após 1 semana sem atividade** e não tem backup automático. Reativar antes da gravação do pitch | [supabase.com/pricing](https://supabase.com/pricing) |
| **Airtable** | Airtable | Free: 1.000 registros por base, **1.000 chamadas de API por workspace por mês**, 1 GB de anexos por base | A cota mensal de API é baixa: evitar polling e leituras em loop | [support.airtable.com/docs/airtable-plans](https://support.airtable.com/docs/airtable-plans) |
| **Baserow** (cloud) | Baserow | Free: 3.000 linhas por workspace, 2 GB de armazenamento | Também pode ser auto-hospedado | [baserow.io/pricing](https://baserow.io/pricing) |
| **Todoist** | Todoist | API gratuita (alguns recursos dependem do plano). Plano Beginner com 5 projetos pessoais e até 300 tarefas ativas por projeto. REST ~450 req/15 min (fonte secundária) | Limite de requisição não aparece na referência oficial | [developer.todoist.com/api/v1](https://developer.todoist.com/api/v1); [todoist.com usage limits](https://www.todoist.com/help/account-and-billing/plans/usage-limits-in-todoist-e5rcSY); [requestly.com](https://requestly.com/api-explorer/todoist/) |
| **GitHub REST API** | GitHub, GitHub Trigger | Gratuito: 5.000 req/h com token pessoal (60/h sem autenticação). Criação de conteúdo: até 80/min e 500/h | GitHub Trigger cria webhook no repositório: exige URL pública | [docs.github.com rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) |
| **Trello** (reaproveitado) | Trello | 300 req/10 s por API key e 100 req/10 s por token | Já configurado no trabalho anterior | [developer.atlassian.com/cloud/trello rate limits](https://developer.atlassian.com/cloud/trello/guides/rest-api/rate-limits/) |

## 3.5 APIs públicas (HTTP Request)

| API | Uso | Limite / condição | Avisos | Fonte |
|---|---|---|---|---|
| **BrasilAPI** | CNPJ, CEP, feriados | Gratuita, sem chave, em beta | Proíbe varredura e requisições em loop; o volume deve parecer de uma pessoa real | [brasilapi.com.br](https://brasilapi.com.br/) |
| **ViaCEP** | Endereço por CEP | Gratuita, sem chave | CEP com formato inválido retorna 400; CEP inexistente retorna `{"erro": true}` (bom caso para testar dados incompletos) | [viacep.com.br](https://viacep.com.br/) |
| **Open-Meteo** | Previsão do tempo | Free sem chave, **apenas uso não comercial**: 600/min, 5.000/h, 10.000/dia, 300.000/mês | Exige atribuição (dados CC BY 4.0) | [open-meteo.com/en/pricing](https://open-meteo.com/en/pricing) |

## 3.6 Trocas motivadas pela pesquisa e pelo enunciado

| Mudança em relação ao plano inicial | Motivo |
|---|---|
| Fluxos 10, 14 e 17 passaram a ter IA | O enunciado exige IA em pelo menos uma etapa de qualquer fluxo entregue |
| **Gemini via API com faturamento passou a ser o LLM de todos os fluxos** (antes: Gemini em 9, Groq em 4, Ollama em 3, OpenAI em 1) | O aluno tem uma conta do AI Studio com faturamento configurado. O nível pago remove a cota de ~20 req/dia, não usa prompts para melhorar produtos e dispensa manter quatro provedores. Detalhes na seção 3.7 |
| Groq fica como reserva só em fluxos sem dados pessoais; Ollama e OpenAI saem dos fluxos | O Groq gratuito cobre indisponibilidade do Gemini (503). Ollama fica como alternativa citada, sem ser necessário |
| Modelo escolhido por tarefa: 3.5 Flash-Lite para classificar e resumir, 3.8 Flash para agentes, imagens e análises longas | Custo menor onde a tarefa é simples (seção 3.7.3) |
| WhatsApp e Typeform ficaram de fora | Integração oficial exige conta Meta Business (WhatsApp) ou plano pago (webhooks do Typeform) |
| Resend entra via HTTP Request | Não há nó nativo; isso atende ao critério "integrações HTTP" do enunciado |

## 3.7 Gemini: plano educacional e conta com faturamento

Consulta em 07/11/2026. "Plano educacional" pode ser três coisas diferentes, e só uma delas muda algo para o n8n. O ponto central: **assinaturas do Gemini aumentam os limites do app (gemini.google.com) e da interface web do AI Studio, mas não aumentam a cota da Gemini API chamada por código**, que é o que o n8n usa. A cota da API depende só do projeto da chave (gratuito ou com faturamento).

### 3.7.1 Os três planos e seus limites

| Plano | Como identificar | Limites no app Gemini | Efeito na Gemini API (n8n) | Fonte |
|---|---|---|---|---|
| **Conta institucional Google Workspace for Education** (ex.: e-mail da faculdade) | Login com a conta da instituição; o app mostra a marca da escola | Education Fundamentals/Standard/Plus: Pro até 25 prompts a cada 4 h, Thinking até 300/dia, contexto de 32 mil tokens, Deep Research 5 relatórios/mês. Com o complemento Google AI Pro for Education: contexto de 1 milhão, Deep Research 20/dia, prioridade de acesso. Conversas não são revisadas por humanos nem usadas para treinar modelos | **Nenhum ganho de cota.** O AI Studio só funciona se o administrador da escola liberar e para maiores de 18 anos. A chave criada continua no nível gratuito | [Gemini Apps com conta escolar](https://support.google.com/gemini/answer/14620100?co=DASHER._Family%3DEducation&hl=en); [AI Studio com conta Workspace](https://ai.google.dev/gemini-api/docs/workspace) |
| **Google AI Plus para estudantes** (teste de 12 meses sem custo, oferta disponível no Brasil) | one.google.com mostra "Google AI Plus" | Acesso ampliado no app e 400 GB de armazenamento | **Nenhum ganho de cota.** O benefício de créditos de desenvolvedor foi anunciado só para AI Pro e Ultra | [Ofertas do Google One para estudantes](https://support.google.com/googleone/answer/17422238?hl=pt-BR); [anúncio dos créditos](https://blog.google/innovation-and-ai/technology/developers-tools/gdp-premium-ai-pro-ultra/) |
| **Google AI Pro para estudantes** (com desconto, até 4 anos enquanto houver matrícula) | one.google.com mostra "Google AI Pro" | Limites maiores no app e na interface web do AI Studio, 5 TB ou 10 TB de armazenamento | **Inclui o Google Developer Program Premium: US$ 10 por mês em créditos do Google Cloud**, que podem pagar a Gemini API num projeto com faturamento ativo. Exige vincular o AI Pro ao perfil do Google Developer Program | [Benefícios do Google AI Pro](https://support.google.com/googleone/answer/14534406?hl=pt-BR); [anúncio dos créditos](https://blog.google/innovation-and-ai/technology/developers-tools/gdp-premium-ai-pro-ultra/) |

### 3.7.2 Decisão adotada: Gemini pago como LLM de todos os fluxos

O aluno tem uma segunda conta Google com chave do AI Studio num projeto **com faturamento configurado**. Essa chave passa a ser a credencial "Google Gemini (PaLM) API" de todos os fluxos. O plano educacional da seção 3.7.1 não é necessário para isso; se for o Google AI Pro, os US$ 10 mensais de créditos podem ser usados na mesma conta de faturamento para abater o custo.

| Limitação do nível gratuito | Com a conta com faturamento |
|---|---|
| Cerca de 20 req/dia nos modelos Flash e 503 em horários de pico (vivido no trabalho anterior) | Limites do nível pago, bem maiores (os números aparecem no painel de rate limits do projeto no AI Studio). O 503 por sobrecarga ainda pode ocorrer, por isso existe reserva (P7) |
| Prompts e respostas podem ser lidos por revisores humanos | No nível pago, prompts e respostas não são usados para melhorar produtos do Google ([billing](https://ai.google.dev/gemini-api/docs/billing)). Isso permite usar o Gemini nos fluxos com dados pessoais (1, 2, 6, 15) |
| Gemini 3.8 Flash limitado a poucas chamadas | Flash fica viável para agentes, imagens e análises longas |

**Custo estimado** (preços por milhão de tokens lidos em 22/10/2026 em [apidog.com](https://apidog.com/blog/gemini-api-free-tier/); chamada típica de 2.000 tokens de entrada e 300 de saída):

| Modelo | Preço entrada / saída | Custo por chamada | Chamadas por US$ 10 |
|---|---|---|---|
| Gemini 3.5 Flash-Lite | US$ 0,30 / US$ 2,50 | ~US$ 0,0014 | ~7.400 |
| Gemini 3.8 Flash (até 31/12/2026) | US$ 0,75 / US$ 3,75 | ~US$ 0,0026 | ~3.800 |
| Gemini 3.8 Flash (a partir de 01/01/2027) | US$ 1,50 / US$ 7,50 | ~US$ 0,0053 | ~1.900 |

Um agente com ferramentas (fluxos 2 e 8) faz de 3 a 6 chamadas ao modelo por mensagem, com contexto maior. Para desenvolver, testar e gravar o pitch de um fluxo, o gasto esperado fica na casa de poucos dólares.

**Controles de custo e segurança da chave:**

- **Alertas de orçamento** no Google Cloud Billing (ex.: US$ 5 e US$ 10) e, se a conta oferecer, limite de gasto por projeto no AI Studio. Alertas avisam, mas não bloqueiam o gasto.
- **Teto do Tier 1:** US$ 250 por mês e US$ 10 a cada 10 minutos por conta de faturamento ([apidog.com](https://apidog.com/blog/gemini-api-free-tier/)). Um loop com erro pode gastar rápido: Max Iterations nos agentes, Retry On Fail com no máximo 3 tentativas e Wait entre lotes.
- **Pré-pago:** se a conta estiver no modo pré-pago, saldo zerado faz todas as chaves da conta pararem com HTTP 402. O fluxo trata isso como indisponibilidade (P7) e o pitch deve ser gravado com saldo conferido.
- **Chave restrita:** a Gemini API recusa chaves padrão sem restrição; restringir a chave à Generative Language API ([api-key](https://ai.google.dev/gemini-api/docs/api-key)). A chave fica só na credencial do n8n (P6) e nunca no `.env` versionado.
- **Opcional:** um segundo projeto sem faturamento (`n8n-free`) para testes repetitivos de desenvolvimento, com credencial própria no n8n. Faturamento é por projeto, então o gratuito continua valendo nesse outro projeto.

### 3.7.3 Modelo usado em cada fluxo

| Modelo | Fluxos | Motivo |
|---|---|---|
| `gemini-3.5-flash-lite` | 1, 3, 4, 5, 9, 10, 11, 12, 13, 17 | Classificação, extração simples, resumo curto e texto padronizado. Mais barato |
| `gemini-3.8-flash` | 2, 6, 7, 8, 14, 15, 16 | Agentes com ferramentas (2, 8), leitura de imagem (6), decisão com contexto (7), análise e documentação longas (14, 16), avaliação de currículo (15) |

**Ordem de reserva (P7):** retry do mesmo modelo → outro modelo Gemini (Flash ↔ Flash-Lite) → Groq gratuito **somente em fluxos sem dados pessoais** (3, 4, 5, 9, 10, 11, 12, 13, 14, 16, 17) → regra determinística ou revisão humana. Nos fluxos com dados pessoais (1, 2, 6, 7, 8, 15), a reserva para em Gemini e depois revisão humana. Ollama local continua como alternativa possível se for preciso tirar a dependência da nuvem.

---

# **4. Padrões comuns a todos os fluxos**

Para não repetir em cada fluxo, os mecanismos abaixo recebem um código (P1 a P8). Cada fluxo indica quais usa e o que tem de específico.

**P1. Tabela de log de execução (rastreabilidade).** Uma tabela `execucoes_log` no Postgres local ou no Supabase, gravada no início e no fim de cada execução e em cada falha:

```sql
create table execucoes_log (
  id bigserial primary key,
  workflow text not null,            -- {{ $workflow.name }}
  execution_id text not null,        -- {{ $execution.id }}
  chave_idempotencia text,           -- hash da entrada (P5)
  etapa text not null,               -- 'inicio', 'ia', 'persistencia', 'fim', 'erro'
  status text not null,              -- 'ok', 'falha', 'descartado', 'pendente_revisao'
  resumo jsonb,                      -- dados mínimos, sem dado pessoal desnecessário
  erro text,
  criado_em timestamptz default now()
);
```

**P2. Error Workflow central.** Cada workflow aponta, em *Workflow Settings → Error workflow*, para o fluxo 14 (Central de erros). Se o fluxo 14 não for construído, usar um workflow mínimo com Error Trigger → Postgres (P1) → Telegram ou Discord.

**P3. Retry e saída de erro por nó.** Em nós que chamam APIs externas: *Settings → Retry On Fail* (3 a 5 tentativas, 2 a 5 s entre elas) e *On Error → Continue (using error output)*. A saída de erro leva para um ramo que grava o log (P1) e segue com um valor padrão ou marca o item como pendente, sem derrubar a execução inteira.

**P4. Validação de entrada.** Logo após o trigger, um nó If ou Code verifica campos obrigatórios e formatos (e-mail, CNPJ, CEP, datas). Entradas inválidas vão para um ramo próprio: resposta ao solicitante, log com status `descartado` e, quando houver Webhook, resposta HTTP 422 via Respond to Webhook.

**P5. Idempotência e duplicidade.** Hash SHA-256 (nó Crypto) de campos que identificam a solicitação, gravado em `chave_idempotencia`. Antes de processar, o nó Remove Duplicates (modo *across executions*) ou uma consulta ao banco descarta repetições. Ataca o problema de "informações duplicadas" citado no enunciado.

**P6. Credenciais e segredos.** Tokens e chaves só no cofre de credenciais do n8n (criptografado pela `N8N_ENCRYPTION_KEY`). Nada de chave em expressão, Code node ou JSON exportado. `.env` fora do Git. Webhooks com Header Auth ou caminho secreto. Contas de serviço com o menor escopo necessário (ex.: token do GitHub restrito a um repositório).

**P7. IA com saída estruturada e fallback.** Toda chamada de IA retorna JSON validado (Structured Output Parser ou Information Extractor com schema). Temperatura baixa (0 a 0,3) para classificação. O modelo é sempre o Gemini da conta com faturamento, escolhido por tarefa (seção 3.7.3). Se o modelo falhar (429, 503, 402 por saldo) ou devolver JSON inválido: retry 3× → outro modelo Gemini (Flash ↔ Flash-Lite, opção de modelo de fallback do nó de IA ou chain secundária na saída de erro) → Groq gratuito **só em fluxos sem dados pessoais** → regra determinística ou fila de revisão humana. A decisão final de casos críticos fica com uma pessoa.

**P8. Evidências.** Prints do canvas, de uma execução de sucesso e de uma com erro tratado (aba *Executions*), da tabela de log e do resultado em cada sistema externo. Exportar o workflow em JSON sem credenciais para o repositório.

---

# **5. Template usado em cada sugestão**

Cada fluxo do capítulo 6 tem as seções abaixo, na mesma ordem:

1. **Processo e problema:** contexto de negócio e dor atual.
2. **Fluxo atual e oportunidades:** como é feito manualmente e o que a automação resolve.
3. **Arquitetura:** diagrama Mermaid do workflow.
4. **Sistemas integrados:** tabela com sistema, função e credencial (limites no capítulo 3).
5. **Função da IA:** tarefa, modelo, entrada e saída estruturada.
6. **Passo a passo nó a nó:** nome do nó, tipo no n8n 2.x e configuração principal.
7. **Manipulação de dados e expressões:** exemplos concretos de JSON, expressões e transformações.
8. **Regras condicionais:** If, Filter e Switch usados e seus critérios.
9. **Persistência e rastreabilidade:** onde os dados e o log ficam gravados.
10. **Tratamento de erros e exceções:** falhas previstas e resposta de cada uma.
11. **Credenciais, segurança e LGPD.**
12. **Reaproveitamento do trabalho anterior.**
13. **Como testar:** cenários de teste (sucesso, dados incompletos, falha de API).
14. **Evidências e roteiro do pitch.**
15. **Complexidade estimada:** baixa, média ou alta, com número aproximado de nós.

---

# **6. Sugestões de fluxos**

---

## Fluxo 1 — Triagem inteligente de e-mails de suporte

**Contexto:** atendimento ao cliente · **LLM:** Gemini 3.5 Flash-Lite (reserva Gemini 3.8 Flash) · **Padrões:** P1, P2, P3, P4, P5, P6, P7, P8

### 1. Processo e problema
Uma empresa de software recebe na caixa `suporte@` dúvidas, relatos de bug, pedidos financeiros e spam, tudo misturado. Uma pessoa lê cada mensagem, decide o tipo, copia o conteúdo para o quadro de tarefas e avisa o responsável. Mensagens urgentes ficam escondidas no meio das outras, e o mesmo e-mail às vezes vira duas tarefas.

### 2. Fluxo atual e oportunidades
- **Hoje:** leitura manual → classificação de cabeça → tarefa criada à mão no Notion → aviso por chat → resposta manual de "recebemos".
- **Oportunidades:** classificar e priorizar com IA; criar a tarefa com os campos preenchidos; alertar o plantão só em casos urgentes; responder com número de protocolo; impedir tarefas duplicadas; registrar cada decisão.

### 3. Arquitetura
```mermaid
flowchart LR
  T["Gmail Trigger"] --> N["Normalizar"]
  N --> H["Hash + Remove Duplicates"]
  H --> V{"Dados válidos?"}
  V -- não --> LD["Log descartado"]
  V -- sim --> IA["Classificar e resumir (Gemini)"]
  IA --> VS["Validar saída IA"]
  VS --> SW{"Categoria"}
  SW -- spam --> SP["Gmail: rótulo spam-ia"]
  SW -->|"bug, financeiro, dúvida"| NO["Notion: criar tarefa"]
  NO --> U{"Urgente?"}
  U -- sim --> TG["Telegram: alerta plantão"]
  U -- não --> RE["Gmail: resposta com protocolo"]
  TG --> RE
  RE --> LG["Postgres: log"]
  SP --> LG
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Gmail | Entrada (polling) e resposta ao cliente | Gmail OAuth2 (reaproveitada) |
| Google Gemini | Classificação, prioridade, resumo e rascunho | Google Gemini (PaLM) API |
| Notion | Base de tarefas de suporte | Notion API (integração interna) |
| Telegram | Alerta do plantão | Telegram API (token do bot) |
| PostgreSQL | Log de execução (P1) | Postgres |

### 5. Função da IA
Basic LLM Chain com Structured Output Parser. Entrada: assunto e os primeiros 4.000 caracteres do corpo, sem assinatura. Saída:
```json
{ "categoria": "bug|financeiro|duvida|spam|outros",
  "prioridade": "alta|media|baixa",
  "sentimento": "negativo|neutro|positivo",
  "resumo": "até 2 frases",
  "produto": "nome do módulo citado ou null" }
```
O prompt traz a definição de cada categoria e dois exemplos curtos. Temperatura 0.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Novo e-mail | Gmail Trigger | Poll a cada 1 min; filtro `in:inbox is:unread -label:triado`; Simplify desligado |
| 2 | Normalizar | Edit Fields (Set) | `message_id`, `remetente`, `assunto`, `corpo` (texto), `recebido_em` |
| 3 | Hash | Crypto | SHA-256 de `message_id` → `chave` |
| 4 | Já processado? | Remove Duplicates | Operação *Remove items processed in previous executions*, campo `chave` |
| 5 | Dados válidos? | If | E-mail do remetente válido **e** corpo com mais de 10 caracteres |
| 6 | Classificar e resumir | Basic LLM Chain + Google Gemini Chat Model + Structured Output Parser | Modelo `gemini-3.5-flash-lite`, temperatura 0, Retry On Fail 3× / 5 s, On Error → error output |
| 7 | Validar saída IA | Code | Confere valores permitidos; se inválido, usa `categoria=outros`, `prioridade=media`, `revisao_manual=true` |
| 8 | Roteamento | Switch | Regras por `categoria`: `spam`, `bug`, `financeiro`, `duvida`, fallback `outros` |
| 9 | Rotular spam | Gmail (Add Label) | Rótulo `spam-ia`; não apaga |
| 10 | Criar tarefa | Notion (Database Page → Create) | Título, Categoria, Prioridade, Status `Novo`, Remetente, Resumo, Link do e-mail, Protocolo |
| 11 | Urgente? | If | `prioridade = alta` **ou** (`sentimento = negativo` **e** `categoria = bug`) |
| 12 | Alerta plantão | Telegram (Send Message) | Grupo do plantão; texto com protocolo, resumo e link da tarefa |
| 13 | Responder cliente | Gmail (Reply) | Mensagem padrão com o protocolo e o prazo da categoria |
| 14 | Marcar como triado | Gmail (Add Label) | Rótulo `triado` |
| 15 | Log | Postgres (Insert) | Tabela `execucoes_log` (P1) |
| 16 | Reserva IA | Google Gemini Chat Model (`gemini-3.8-flash`) em chain secundária | Ligado à saída de erro do nó 6. Sem Groq, porque o e-mail tem dados pessoais |

### 7. Manipulação de dados e expressões
- Remetente: `{{ $json.from.value[0].address.trim().toLowerCase() }}`.
- Corpo limitado para economizar tokens: `{{ ($json.text ?? '').split('\n--')[0].slice(0, 4000) }}`.
- Protocolo: `{{ 'SUP-' + $now.toFormat('yyyyMMdd') + '-' + $execution.id }}`.
- Link do e-mail para o Notion: `https://mail.google.com/mail/u/0/#all/{{ $('Normalizar').item.json.message_id }}`.
- Prazo por categoria (Code): `{ bug: 24, financeiro: 48, duvida: 72 }[categoria]` horas.

### 8. Regras condicionais
- **If "Dados válidos?"**: descarta e-mails vazios ou de remetentes inválidos.
- **Switch "Roteamento"**: cinco saídas por categoria.
- **If "Urgente?"**: decide se aciona o plantão.
- **Remove Duplicates**: atua como filtro de mensagens já processadas.

### 9. Persistência e rastreabilidade
Tarefa no Notion (registro de negócio) e linha em `execucoes_log` com protocolo, categoria, prioridade, modelo usado e status. O rótulo `triado` no Gmail mostra o estado da mensagem na própria caixa.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Gemini indisponível (429/503) ou saldo esgotado (402) | Retry 3×; depois o modelo de reserva (3.8 Flash); se ambos falharem, `revisao_manual=true` e tarefa criada com status "Revisão manual" |
| JSON da IA inválido | Code do nó 7 aplica valores padrão e marca revisão manual |
| Notion fora do ar | Retry 3×; saída de erro → Telegram avisa com o protocolo; o e-mail recebe o rótulo `pendente` em vez de `triado` para ser reprocessado |
| E-mail repetido | Remove Duplicates descarta e grava log `descartado` |
| Erro não previsto | Error Workflow (P2) |

### 11. Credenciais, segurança e LGPD
Credenciais OAuth2 e tokens só no cofre do n8n (P6). A integração do Notion tem acesso apenas ao banco "Suporte". O log guarda o protocolo e a categoria, não o corpo do e-mail. O corpo enviado ao Gemini não inclui assinatura nem anexos (minimização). A chave é do nível pago, que não usa o conteúdo para melhorar produtos (seção 3.7).

### 12. Reaproveitamento do trabalho anterior
Credencial Gmail OAuth2 e scripts de criação de credenciais. A lógica de "ler contexto → IA decide → roteia" vem da Triagem de Reclamações.

### 13. Como testar
1. Enviar 4 e-mails de teste (bug urgente, dúvida, financeiro, spam) e conferir tarefas e alerta.
2. Reenviar o mesmo e-mail (marcar como não lido): deve ser descartado.
3. Trocar a chave do Gemini por uma inválida: deve cair no fallback ou em "Revisão manual".
4. Enviar e-mail sem corpo: deve ir para o log como `descartado`.

### 14. Evidências e roteiro do pitch
Prints: canvas, caixa do Gmail com rótulos, banco do Notion preenchido, alerta no Telegram, execução com erro tratado, tabela de log. Pitch: mostrar a caixa bagunçada → executar → tarefas aparecendo no Notion → alerta no celular → forçar falha do Gemini.

### 15. Complexidade estimada
**Média.** Cerca de 16 nós.

---

## Fluxo 2 — Assistente acadêmico no Telegram com memória e ferramentas

**Contexto:** educação · **LLM:** Gemini 3.8 Flash (reserva Gemini 3.5 Flash-Lite) · **Padrões:** P1, P2, P3, P4, P6, P7, P8

### 1. Processo e problema
A coordenação de um curso responde todos os dias às mesmas perguntas: prazos de entrega, regras do TCC, datas de prova, feriados. As respostas dependem de documentos oficiais que mudam a cada semestre. A secretaria perde tempo, e o aluno espera horas por algo que está no regulamento.

### 2. Fluxo atual e oportunidades
- **Hoje:** aluno pergunta por e-mail ou mensagem → secretaria procura no regulamento → responde → perguntas novas não ficam registradas.
- **Oportunidades:** agente que consulta o regulamento e o calendário oficiais, lembra o contexto da conversa, calcula prazos considerando feriados e encaminha à secretaria o que não souber responder, com registro.

### 3. Arquitetura
```mermaid
flowchart LR
  T["Telegram Trigger"] --> N["Normalizar mensagem"]
  N --> SW{"Tipo de mensagem"}
  SW -- comando --> CMD["Resposta fixa /start /ajuda"]
  SW -- não texto --> NT["Aviso: só texto"]
  SW -- texto --> AG["AI Agent (Gemini)"]
  AG --- MEM["Postgres Chat Memory"]
  AG --- T1["Tool: Google Docs (regulamento)"]
  AG --- T2["Tool: Google Sheets (calendário)"]
  AG --- T3["Tool: HTTP BrasilAPI feriados"]
  AG --- T4["Tool: sub-workflow encaminhar"]
  AG --> R["Telegram: responder"]
  R --> LG["Postgres: log"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Telegram | Canal com o aluno | Telegram API |
| Google Gemini | Raciocínio do agente | Google Gemini (PaLM) API |
| PostgreSQL | Memória da conversa, perguntas pendentes e log | Postgres |
| Google Docs | Regulamento do curso (fonte oficial) | Google OAuth2 (reaproveitado, escopo Docs) |
| Google Sheets | Calendário acadêmico | Google Sheets OAuth2 (reaproveitada) |
| BrasilAPI | Feriados nacionais (`/api/feriados/v1/{ano}`) | Nenhuma |

### 5. Função da IA
AI Agent (Tools Agent) com mensagem de sistema restritiva: responder só com base nas ferramentas, citar a fonte (seção do regulamento ou linha do calendário), nunca inventar datas, não pedir dados pessoais e chamar a ferramenta "encaminhar" quando não encontrar a resposta. Saída estruturada: `{ "resposta": "...", "fonte": "...", "encaminhado": true|false }`. Memória de 10 mensagens por `chat_id`.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Mensagem recebida | Telegram Trigger | Updates: `message`; webhook via ngrok |
| 2 | Normalizar | Edit Fields | `chat_id`, `primeiro_nome`, `texto`, `tipo` (`comando`, `texto`, `outro`) |
| 3 | Tipo de mensagem | Switch | `texto` começa com `/` → comando; `texto` vazio → outro; senão texto |
| 4 | Comandos | Telegram (Send Message) | Textos fixos de `/start` e `/ajuda` |
| 5 | Só texto | Telegram (Send Message) | Aviso para fotos, áudios e arquivos |
| 6 | Assistente | AI Agent | Prompt de sistema; Require Specific Output Format; Max Iterations 5 |
| 7 | Modelo | Google Gemini Chat Model | `gemini-3.8-flash`, temperatura 0.2; modelo de reserva `gemini-3.5-flash-lite` |
| 8 | Memória | Postgres Chat Memory | Session key `{{ $json.chat_id }}`; janela 10 |
| 9 | Regulamento | Google Docs Tool | Get document (ID fixo do regulamento) |
| 10 | Calendário | Google Sheets Tool | Get rows da aba `calendario` (evento, data, observação) |
| 11 | Feriados | HTTP Request Tool | `GET https://brasilapi.com.br/api/feriados/v1/{ano}` |
| 12 | Encaminhar à secretaria | Call n8n Workflow Tool | Sub-workflow: Postgres insert em `perguntas_pendentes` + Telegram para o grupo da secretaria; retorna o protocolo |
| 13 | Responder | Telegram (Send Message) | Texto da resposta + "Fonte: ..." (parse mode HTML) |
| 14 | Log | Postgres (Insert) | `execucoes_log` com `encaminhado`, tamanho da pergunta, ferramentas usadas |

### 7. Manipulação de dados e expressões
- Tipo da mensagem: `{{ $json.message.text ? ($json.message.text.startsWith('/') ? 'comando' : 'texto') : 'outro' }}`.
- Ano para a ferramenta de feriados: `{{ $now.year }}` (o agente pode pedir o ano seguinte).
- Escapar HTML na resposta do Telegram (Code): troca de `<`, `>` e `&`.
- Sub-workflow devolve `{ protocolo: 'SEC-' + id }` em JSON para o agente citar.

### 8. Regras condicionais
- **Switch "Tipo de mensagem"** com três saídas.
- **If** no sub-workflow de encaminhamento: se a mesma pergunta (hash) já está pendente, devolve o protocolo existente em vez de criar outro.
- **If "encaminhado?"** após o agente: acrescenta o protocolo na resposta.

### 9. Persistência e rastreabilidade
Memória de conversa em `n8n_chat_histories` (Postgres), perguntas sem resposta em `perguntas_pendentes` (vira insumo para atualizar o regulamento ou o FAQ) e `execucoes_log`.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Gemini fora ou saldo esgotado | Modelo de reserva (Flash-Lite); se falhar, mensagem "estou instável, sua pergunta foi encaminhada" e encaminhamento automático |
| Ferramenta Google Docs falha | O agente recebe o erro da tool; o prompt manda encaminhar em vez de responder de memória |
| BrasilAPI fora | O agente informa o prazo em dias corridos e avisa que não pôde conferir feriados |
| Agente excede 5 iterações | Saída de erro → resposta padrão + encaminhamento |
| Telegram 429 | Retry com espera de 2 s |

### 11. Credenciais, segurança e LGPD
Token do bot só na credencial. Webhook do Telegram em HTTPS. O bot não pede nome completo, CPF ou matrícula. Job semanal (Schedule + Postgres) apaga histórico de conversa com mais de 30 dias. A chave do Gemini é do nível pago, que não usa as conversas para melhorar produtos (seção 3.7); mesmo assim, o `/start` informa que a conversa é processada por IA e orienta a não enviar dados pessoais.

### 12. Reaproveitamento do trabalho anterior
Credenciais Google (Sheets e o mesmo OAuth com escopo de Docs). O sub-workflow chamado como ferramenta segue a mesma mecânica do "Chamar Núcleo" do Meta-Fluxo (Execute Workflow + Execute Workflow Trigger).

### 13. Como testar
1. Perguntar "quando é a entrega do TCC?" e conferir a fonte citada.
2. Perguntar algo seguido de "e se cair num feriado?" para testar memória e a ferramenta de feriados.
3. Perguntar algo fora do regulamento: deve encaminhar e gerar protocolo.
4. Enviar uma foto: deve receber o aviso.
5. Revogar o acesso ao documento: deve encaminhar sem inventar.

### 14. Evidências e roteiro do pitch
Prints: conversa no Telegram, canvas com as quatro ferramentas, tabela `perguntas_pendentes`, mensagem no grupo da secretaria, log. Pitch: demonstrar ao vivo no celular uma pergunta respondida, uma de acompanhamento e uma encaminhada.

### 15. Complexidade estimada
**Média.** Cerca de 14 nós mais um sub-workflow de 4 nós.

---

## Fluxo 3 — Curadoria diária de notícias com IA

**Contexto:** marketing e comunicação · **LLM:** Gemini 3.5 Flash-Lite · **Padrões:** P1, P2, P3, P5, P6, P7, P8

### 1. Processo e problema
A equipe de marketing de uma empresa de tecnologia publica conteúdo sobre IA e precisa acompanhar várias fontes. Uma pessoa abre os sites todo dia, escolhe as notícias relevantes, escreve um resumo e posta no canal da equipe. Leva cerca de uma hora e não deixa histórico do que já foi visto.

### 2. Fluxo atual e oportunidades
- **Hoje:** navegação manual em 5 a 10 sites → cópia de links → resumos escritos à mão → mensagem no chat.
- **Oportunidades:** coletar RSS automaticamente, remover repetidas, pontuar relevância com IA, publicar as 5 melhores com resumo e manter um histórico pesquisável em planilha.

### 3. Arquitetura
```mermaid
flowchart LR
  S["Schedule 07:30"] --> F["Lista de feeds"]
  F --> SO["Split Out"]
  SO --> R["RSS Read"]
  R --> FI["Filter: últimas 24h"]
  FI --> NM["Normalizar"]
  NM --> RD["Remove Duplicates"]
  RD --> TEM{"Tem itens?"}
  TEM -- não --> LV["Log: sem novidades"]
  TEM -- sim --> AG["Aggregate"]
  AG --> IA["Pontuar e resumir (Gemini)"]
  IA --> SP["Split Out + Filter nota 7+"]
  SP --> TOP["Sort + Limit 5"]
  TOP --> DC["Discord: publicar"]
  TOP --> GS["Google Sheets: histórico"]
  DC --> LG["Postgres: log"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Feeds RSS (3 a 6 fontes públicas) | Entrada | Nenhuma |
| Google Gemini | Pontuação e resumo em português | Google Gemini (PaLM) API |
| Discord | Publicação no canal da equipe | Discord Webhook |
| Google Sheets | Histórico de notícias | Google Sheets OAuth2 (reaproveitada) |
| PostgreSQL | Log (P1) | Postgres |

### 5. Função da IA
Uma única chamada por dia (economiza cota) com a lista agregada de até 30 notícias (título + trecho). A IA devolve, para cada link, `relevancia` (0 a 10, segundo critérios do prompt: impacto para empresas, novidade, aplicabilidade), `categoria` (`modelos`, `ferramentas`, `regulacao`, `negocios`, `pesquisa`) e `resumo_pt` (até 280 caracteres).

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Todo dia útil 07:30 | Schedule Trigger | Cron `30 7 * * 1-5`, fuso America/Sao_Paulo |
| 2 | Lista de feeds | Edit Fields | Array `feeds` com `nome` e `url` |
| 3 | Um item por feed | Split Out | Campo `feeds` |
| 4 | Ler feed | RSS Read | URL `{{ $json.url }}`; On Error → Continue (error output) |
| 5 | Últimas 24h | Filter | `isoDate` posterior a `{{ $now.minus({ hours: 24 }).toISO() }}` |
| 6 | Normalizar | Edit Fields | `titulo`, `link`, `fonte`, `data`, `trecho` (sem HTML, 300 caracteres) |
| 7 | Já publicada? | Remove Duplicates | Across executions, campo `link` |
| 8 | Tem itens? | If | `{{ !!$json.link }}` (Always Output Data ligado no nó 7, para o If receber um item vazio quando não houver novidades) |
| 9 | Juntar | Aggregate | All item data → `noticias` |
| 10 | Limitar | Code | Mantém as 30 mais recentes e numera |
| 11 | Pontuar e resumir | Basic LLM Chain + Gemini + Structured Output Parser | Schema com array `itens` |
| 12 | Um por notícia | Split Out | Campo `itens` |
| 13 | Relevantes | Filter | `relevancia >= 7` |
| 14 | Ordenar | Sort | `relevancia` decrescente |
| 15 | Top 5 | Limit | 5 itens |
| 16 | Montar mensagem | Code | Gera até 5 embeds (título, link, resumo, categoria) |
| 17 | Publicar | Discord (Send Message, webhook) | Conteúdo + embeds |
| 18 | Histórico | Google Sheets (Append) | `data`, `titulo`, `link`, `fonte`, `relevancia`, `categoria`, `resumo_pt` |
| 19 | Log | Postgres (Insert) | Quantidade lida, filtrada, publicada; feeds com falha |

### 7. Manipulação de dados e expressões
- Remover HTML do trecho: `{{ ($json.contentSnippet ?? $json.content ?? '').replace(/<[^>]+>/g, '').slice(0, 300) }}`.
- Junção da resposta da IA com os dados originais (Code): `Map` por `link` para recuperar `fonte` e `data`.
- Embeds do Discord montados como array JSON: `{ title, url, description, footer: { text: categoria } }`.

### 8. Regras condicionais
- **Filter "Últimas 24h"** e **Filter "Relevantes"**.
- **If "Tem itens?"** evita chamar a IA sem necessidade.
- **Remove Duplicates** impede republicar notícia.

### 9. Persistência e rastreabilidade
Planilha "Curadoria IA" (histórico pesquisável, base para relatório mensal) e `execucoes_log` com contagens por etapa.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Um feed fora do ar ou com XML inválido | Error output do RSS Read grava o feed no log e o fluxo segue com os demais |
| Todos os feeds falham | If depois da coleta envia aviso no Discord "coleta falhou" |
| Gemini falha | Retry 3×; depois publica as 5 notícias mais recentes sem resumo, com aviso "sem curadoria hoje" |
| Webhook do Discord retorna 404 | Não tenta de novo (regra do Discord); Error Workflow avisa no Telegram |
| Sheets 429 | Retry com backoff |

### 11. Credenciais, segurança e LGPD
URL do webhook do Discord é um segredo: fica na credencial, nunca em texto no nó. Não há dados pessoais. As fontes são citadas com link (direito autoral: publica título, link e resumo próprio, não o texto integral).

### 12. Reaproveitamento do trabalho anterior
Credencial do Google Sheets. A aula de RSS do módulo 5 é o ponto de partida.

### 13. Como testar
1. Executar manualmente e conferir a mensagem no Discord e as linhas na planilha.
2. Executar de novo em seguida: nada deve ser republicado.
3. Incluir um feed com URL inválida: deve aparecer no log e não parar o fluxo.
4. Desligar a internet só para o domínio do Gemini (chave inválida): deve publicar a versão sem resumo.

### 14. Evidências e roteiro do pitch
Prints: canal do Discord com embeds, planilha, execução com feed quebrado tratado. Pitch: comparar a hora de trabalho manual com os 40 segundos da execução.

### 15. Complexidade estimada
**Baixa a média.** Cerca de 19 nós, quase todos nativos.

---

## Fluxo 4 — Onboarding de novo colaborador

**Contexto:** recursos humanos · **LLM:** Gemini 3.5 Flash-Lite · **Padrões:** P1, P2, P3, P4, P5, P6, P7, P8

### 1. Processo e problema
A cada contratação, o RH precisa criar pasta de documentos, agendar reuniões de integração, abrir tarefas para TI (acessos, equipamento) e para o gestor (plano da primeira semana) e enviar o e-mail de boas-vindas. Os passos ficam em uma lista em papel e alguns são esquecidos, principalmente quando várias pessoas entram na mesma semana.

### 2. Fluxo atual e oportunidades
- **Hoje:** RH preenche planilha → cria pasta à mão → manda convites um a um → pede por chat para a TI → escreve o e-mail.
- **Oportunidades:** formulário único dispara tudo; checklist obrigatório fixo mais tarefas específicas do cargo sugeridas pela IA; datas calculadas com dias úteis e feriados; registro de cada onboarding.

### 3. Arquitetura
```mermaid
flowchart LR
  F["Form: nova contratação"] --> V{"Dados válidos?"}
  V -- não --> FE["Página de erro"]
  V -- sim --> D{"Já existe?"}
  D -- sim --> FD["Página: duplicado"]
  D -- não --> FER["HTTP: feriados BrasilAPI"]
  FER --> IA["Plano da 1a semana (Gemini)"]
  IA --> CK["Code: checklist + datas úteis"]
  CK --> SWM{"Modalidade"}
  SWM --> DR["Drive: pasta + modelos"]
  DR --> TD["Todoist: tarefas"]
  TD --> CA["Calendar: reuniões"]
  CA --> BR["Brevo: boas-vindas"]
  BR --> PG["Postgres: onboarding + log"]
  PG --> FIM["Página de resumo"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Google Drive | Pasta do colaborador e cópia de documentos modelo | Google Drive OAuth2 |
| Todoist | Tarefas para RH, TI e gestor | Todoist API (token) |
| Google Calendar | Reuniões de integração | Google Calendar OAuth2 |
| Brevo | E-mail de boas-vindas | Brevo API |
| BrasilAPI | Feriados para calcular dias úteis | Nenhuma |
| Google Gemini | Tarefas e agenda específicas do cargo; texto do e-mail | Google Gemini (PaLM) API |
| PostgreSQL | Tabela `onboardings` e log | Postgres |

### 5. Função da IA
Recebe só `cargo`, `area`, `modalidade` e o primeiro nome (minimização). Devolve:
```json
{ "tarefas_extras": [ { "titulo": "...", "responsavel": "gestor|ti|rh", "prazo_dias_uteis": 2 } ],
  "agenda": [ { "titulo": "...", "dia_util": 1, "hora": "10:00", "duracao_min": 60 } ],
  "email_assunto": "...", "email_texto": "..." }
```
O checklist obrigatório (contrato, acessos básicos, equipamento) é fixo no Code; a IA só complementa e não pode remover itens.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Nova contratação | n8n Form Trigger | Campos: nome, e-mail pessoal, cargo, área, e-mail do gestor, data de início, modalidade; Basic Auth |
| 2 | Dados válidos? | If | E-mails válidos; data de início ao menos 2 dias à frente |
| 3 | Página de erro | Form (Completion) | Mostra o campo inválido |
| 4 | Hash | Crypto | SHA-256 de `email + data_inicio` |
| 5 | Já existe? | Postgres (Select) + If | Busca a chave em `onboardings` |
| 6 | Feriados | HTTP Request | `GET https://brasilapi.com.br/api/feriados/v1/{{ ano }}`; Retry 3×; error output |
| 7 | Plano da 1a semana | Basic LLM Chain + Gemini + Structured Output Parser | Temperatura 0.3 |
| 8 | Checklist e datas | Code | Une checklist fixo com extras; converte `dia_util` em datas pulando fins de semana e feriados |
| 9 | Modalidade | Switch | `presencial` (mesa e crachá), `remoto` (envio de equipamento), `hibrido` (ambos) |
| 10 | Criar pasta | Google Drive (Create Folder) | `Onboarding/AAAA-MM - Nome` |
| 11 | Copiar modelos | Google Drive (Copy File) | Termo de responsabilidade, manual, política de segurança |
| 12 | Uma por tarefa | Split Out | Campo `tarefas` |
| 13 | Criar tarefa | Todoist (Create Task) | Projeto "Onboarding"; `due_date`; rótulo do responsável; On Error → error output |
| 14 | Uma por reunião | Split Out | Campo `agenda` |
| 15 | Criar reunião | Google Calendar (Create Event) | Convidados: gestor e e-mail pessoal; descrição com link da pasta |
| 16 | Boas-vindas | Brevo (Send Email) | Assunto e texto da IA + link da pasta + agenda |
| 17 | Registrar | Postgres (Insert) | `onboardings` (chave, cargo, área, data, links, pendências) |
| 18 | Resumo | Form (Completion) | Lista do que foi criado e do que ficou pendente |
| 19 | Log | Postgres (Insert) | `execucoes_log` |

### 7. Manipulação de dados e expressões
- Ano dos feriados: `{{ DateTime.fromISO($json.data_inicio).year }}`.
- Cálculo de dias úteis (Code com Luxon): avança dia a dia e pula `weekday > 5` e datas presentes em `feriados.map(f => f.date)`.
- Data no formato do Todoist: `{{ DateTime.fromISO($json.data).toFormat('yyyy-MM-dd') }}`.
- Junção das falhas (Aggregate dos itens de erro) para listar pendências no resumo.

### 8. Regras condicionais
- **If "Dados válidos?"** e **If "Já existe?"**.
- **Switch "Modalidade"** acrescenta tarefas diferentes.
- **If** após o Aggregate de erros: se houver pendências, o e-mail ao RH inclui a lista.

### 9. Persistência e rastreabilidade
Tabela `onboardings` com links da pasta, IDs das tarefas e dos eventos (permite auditar ou desfazer) e `execucoes_log`.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| BrasilAPI fora | Calcula datas só com fins de semana e marca `feriados_conferidos=false` |
| Gemini falha | Usa apenas o checklist fixo e um e-mail padrão; o fluxo não para |
| Uma tarefa do Todoist falha | Error output junta as falhas; o resumo e o RH recebem a lista para criar à mão |
| Calendar recusa convidado | Cria o evento sem convidado e registra pendência |
| Formulário reenviado | Bloqueado pela chave de idempotência |

### 11. Credenciais, segurança e LGPD
Formulário com Basic Auth (só o RH preenche). E-mail pessoal e nome não vão para a IA. Pasta do Drive compartilhada só com o colaborador e o gestor. Tokens do Todoist e da Brevo nas credenciais.

### 12. Reaproveitamento do trabalho anterior
OAuth do Google (adicionar escopos de Drive e Calendar), padrão de formulário com página de erro e de conclusão do fluxo de Férias.

### 13. Como testar
1. Cadastro completo para uma data com feriado no meio: conferir datas pulando o feriado.
2. Mesmo cadastro duas vezes: segundo deve ser bloqueado.
3. Token do Todoist inválido: resumo deve listar as tarefas pendentes.
4. Data de início no passado: página de erro.

### 14. Evidências e roteiro do pitch
Prints: formulário, pasta no Drive, projeto no Todoist, agenda, e-mail recebido, tabela `onboardings`. Pitch: "um formulário substitui uma lista de 15 passos".

### 15. Complexidade estimada
**Média a alta.** Cerca de 19 nós e cinco sistemas externos.

---

## Fluxo 5 — Cadastro de fornecedor com validação automática

**Contexto:** compras e financeiro · **LLM:** Gemini 3.5 Flash-Lite (reserva Groq, só dados públicos de empresa) · **Padrões:** P1, P2, P3, P4, P5, P6, P7, P8

### 1. Processo e problema
O setor de compras cadastra novos fornecedores. O analista consulta o CNPJ na Receita, confere o endereço, avalia se a empresa é compatível com o que vai fornecer e pede aprovação ao comprador por e-mail. Cadastros ficam parados dias esperando conferência, e empresas inativas já foram cadastradas por engano.

### 2. Fluxo atual e oportunidades
- **Hoje:** fornecedor envia dados por e-mail → analista consulta sites → planilha → e-mail ao comprador → resposta ao fornecedor.
- **Oportunidades:** validar CNPJ (dígitos e situação) e CEP por API; aplicar regras objetivas; usar IA para um parecer de risco explicado; aprovar automaticamente casos de baixo risco e pedir decisão humana só nos intermediários.

### 3. Arquitetura
```mermaid
flowchart LR
  F["Form: fornecedor"] --> C["Code: normalizar e validar CNPJ"]
  C --> V{"CNPJ válido?"}
  V -- não --> FE["Página de erro"]
  V -- sim --> EX{"Já cadastrado?"}
  EX -- sim --> FD["Página: já existe"]
  EX -- não --> B["HTTP: BrasilAPI CNPJ"]
  B --> VC["HTTP: ViaCEP"]
  VC --> R["Code: regras objetivas"]
  R --> IA["Parecer de risco (Gemini)"]
  IA --> SW{"Risco"}
  SW -- baixo --> AP["Aprovado"]
  SW -- médio --> GM["Gmail: aprovação do comprador"]
  SW -- alto --> RP["Reprovado"]
  GM --> AP
  GM --> RP
  AP --> SB["Supabase: fornecedores"]
  RP --> SB
  SB --> BR["Brevo: aviso ao fornecedor"]
  BR --> LG["Log"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| BrasilAPI (`/api/cnpj/v1/{cnpj}`) | Situação cadastral, CNAE, porte, data de abertura, endereço | Nenhuma |
| ViaCEP | Conferência do CEP informado | Nenhuma |
| Google Gemini | Parecer de risco | Google Gemini (PaLM) API (projeto com faturamento) |
| Supabase | Cadastro de fornecedores e log | Supabase API (service role) |
| Gmail | Aprovação humana (Send and Wait for Response) | Gmail OAuth2 (reaproveitada) |
| Brevo | E-mail ao fornecedor | Brevo API |

### 5. Função da IA
Recebe só dados públicos da empresa (situação, CNAE principal e secundários, porte, capital social, idade, categoria de fornecimento pretendida e a lista de alertas das regras). Devolve `{ "risco": "baixo|medio|alto", "justificativa": "...", "pontos_atencao": ["..."] }`. A IA explica e pondera; as regras eliminatórias são determinísticas (ex.: situação diferente de ATIVA reprova sem consultar a IA).

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Cadastro de fornecedor | n8n Form Trigger | Razão social, CNPJ, CEP, número, e-mail de contato, categoria de fornecimento |
| 2 | Normalizar e validar | Code | Remove máscara, calcula dígitos verificadores, valida CEP com 8 dígitos |
| 3 | CNPJ válido? | If | `cnpj_valido` e `cep_valido` |
| 4 | Já cadastrado? | Supabase (Get Many, filtro `cnpj`) + If | Bloqueia duplicado |
| 5 | Consultar CNPJ | HTTP Request | BrasilAPI; timeout 10 s; Retry 3× / 3 s; error output |
| 6 | Consultar CEP | HTTP Request | `https://viacep.com.br/ws/{{ cep }}/json/`; error output |
| 7 | Regras objetivas | Code | Alertas: situação, empresa com menos de 1 ano, MEI para categoria de alto valor, CEP divergente do CNPJ, razão social divergente |
| 8 | Eliminatório? | If | Situação diferente de ATIVA → reprovado sem IA |
| 9 | Parecer de risco | Basic LLM Chain + Google Gemini Chat Model + Structured Output Parser | `gemini-3.5-flash-lite`, temperatura 0; reserva Groq |
| 10 | Risco | Switch | `baixo`, `medio`, `alto` |
| 11 | Aprovação do comprador | Gmail (Send and Wait for Response) | Tipo Approval (Aprovar/Reprovar); corpo com parecer e alertas; limite de espera 48 h |
| 12 | Gravar | Supabase (Create/Update Row) | Tabela `fornecedores`: dados, status, parecer, quem decidiu |
| 13 | Avisar fornecedor | Brevo (Send Email) | Modelo por status |
| 14 | Página final | Form (Completion) | "Cadastro recebido, status: ..." |
| 15 | Log | Supabase (Create Row) | `execucoes_log` |

### 7. Manipulação de dados e expressões
- CNPJ só com dígitos: `{{ $json.cnpj.replace(/\D/g, '') }}`.
- Idade da empresa: `{{ Math.floor($now.diff(DateTime.fromISO($json.data_inicio_atividade), 'years').years) }}`.
- Comparação de UF: `{{ $('Consultar CNPJ').item.json.uf === $('Consultar CEP').item.json.uf }}`.
- CNAEs secundários reduzidos a uma lista de códigos: `{{ $json.cnaes_secundarios.map(c => c.codigo) }}`.

### 8. Regras condicionais
- **If "CNPJ válido?"**, **If "Já cadastrado?"**, **If "Eliminatório?"**.
- **Switch "Risco"** com três saídas.
- **Resposta da aprovação** (`data.approved`) decide entre aprovado e reprovado.

### 9. Persistência e rastreabilidade
Tabela `fornecedores` no Supabase com o JSON da BrasilAPI, os alertas, o parecer da IA, o decisor (`ia`, `regra` ou e-mail do comprador) e a data. `execucoes_log` no mesmo projeto.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| BrasilAPI fora ou 429 | Grava com status `pendente_validacao`; um Schedule de hora em hora reprocessa os pendentes (uma consulta por cadastro, respeitando os termos da API) |
| CEP inexistente (`erro: true`) | Vira alerta "CEP não encontrado" e eleva o risco no mínimo para médio |
| Gemini e reserva falham | Sem parecer da IA, o caso vai sempre para aprovação humana |
| Comprador não responde em 48 h | Status `expirado`; e-mail de lembrete ao comprador |
| CNPJ duplicado | Página informa e nada é gravado |

### 11. Credenciais, segurança e LGPD
Chave `service_role` do Supabase só na credencial do n8n; RLS ligado nas tabelas. Dados enviados à IA são públicos (cadastro de pessoa jurídica). O quadro de sócios retornado pela BrasilAPI não é enviado à IA nem gravado (minimização).

### 12. Reaproveitamento do trabalho anterior
Padrão do fluxo de Férias (regras determinísticas antes da IA + aprovação humana). Code nodes escritos em TypeScript com testes, usando o `build-code-nodes.ts` (o validador de CNPJ é um bom candidato a teste unitário). A experiência com BrasilAPI vem do trabalho de Integração de APIs (Sentinela Público).

### 13. Como testar
1. CNPJ de empresa ativa e antiga: aprovação automática.
2. CNPJ com dígito errado: página de erro.
3. CNPJ de empresa baixada: reprovação sem IA.
4. Empresa recente com CEP divergente: e-mail de aprovação ao comprador.
5. URL da BrasilAPI alterada para forçar falha: status `pendente_validacao`.

### 14. Evidências e roteiro do pitch
Prints: formulário, e-mail de aprovação com botões, tabela no Supabase, e-mails ao fornecedor, execução com BrasilAPI fora. Pitch: três cadastros em sequência mostrando os três caminhos.

### 15. Complexidade estimada
**Média.** Cerca de 15 nós e um sub-fluxo de reprocessamento.

---

## Fluxo 6 — Reembolso de despesas com leitura de nota fiscal

**Contexto:** financeiro · **LLM:** Gemini 3.8 Flash (entrada de imagem) · **Padrões:** P1, P2, P3, P4, P5, P6, P7, P8

### 1. Processo e problema
Colaboradores enviam fotos de recibos por e-mail para pedir reembolso. O analista financeiro digita valor, data e CNPJ numa planilha, confere a política (limite por categoria e prazo) e pede aprovação ao gestor. Há erros de digitação, recibos enviados duas vezes e pedidos esquecidos.

### 2. Fluxo atual e oportunidades
- **Hoje:** e-mail com foto → digitação manual → conferência da política → aprovação por e-mail → planilha.
- **Oportunidades:** extrair dados da imagem com IA, validar a política por regras, detectar duplicidade, aprovar automaticamente o que está dentro da política e pedir ao gestor só as exceções, arquivando o comprovante.

### 3. Arquitetura
```mermaid
flowchart LR
  F["Form: pedido + arquivo"] --> VA{"Arquivo válido?"}
  VA -- não --> FE["Página de erro"]
  VA -- sim --> IA["Gemini: ler nota"]
  IA --> PJ["Code: validar JSON"]
  PJ --> LE{"Legível?"}
  LE -- não --> FR["Página: reenviar foto"]
  LE -- sim --> CN["HTTP: BrasilAPI CNPJ emitente"]
  CN --> DU["Sheets: busca duplicado"]
  DU --> PO["Code: política"]
  PO --> SW{"Resultado"}
  SW -- dentro --> AP["Aprovado"]
  SW -- exceção --> TG["Telegram: aprovação do gestor"]
  SW -- violação --> RP["Reprovado"]
  TG --> AP
  TG --> RP
  AP --> DR["Drive: arquivar"]
  RP --> DR
  DR --> GS["Sheets: registrar"]
  GS --> GM["Gmail: aviso"]
  GM --> LG["Log"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Google Gemini (nó Google Gemini, Analyze Image/Document) | Extração dos dados do comprovante | Google Gemini (PaLM) API |
| BrasilAPI | Conferir se o CNPJ emitente existe e está ativo | Nenhuma |
| Telegram | Aprovação do gestor (Send and Wait for Response) | Telegram API |
| Google Drive | Arquivo dos comprovantes | Google Drive OAuth2 |
| Google Sheets | Controle de reembolsos | Google Sheets OAuth2 (reaproveitada) |
| Gmail | Aviso ao colaborador | Gmail OAuth2 (reaproveitada) |

### 5. Função da IA
Leitura de imagem ou PDF (cupom fiscal, NFC-e, recibo). Saída:
```json
{ "legivel": true, "cnpj_emitente": "00000000000000", "razao_social": "...",
  "data_emissao": "2026-11-03", "valor_total": 74.90,
  "categoria_inferida": "refeicao|transporte|hospedagem|material|outros",
  "confianca": 0.0 }
```
A IA não decide a aprovação: a política é aplicada por regra. A `categoria_inferida` é comparada com a declarada pelo colaborador.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Pedido de reembolso | n8n Form Trigger | Nome, e-mail corporativo, centro de custo, categoria declarada, descrição, arquivo (jpg, png, pdf) |
| 2 | Arquivo válido? | If | `mimeType` permitido e tamanho até 10 MB |
| 3 | Ler nota | Google Gemini (Analyze Image ou Document) | Modelo `gemini-3.8-flash`; prompt pede só o JSON; Retry 3× / 10 s |
| 4 | Validar JSON | Code | Extrai o JSON, converte valor para número, valida data e CNPJ |
| 5 | Legível? | If | `legivel` e `confianca >= 0.6` e `valor_total > 0` |
| 6 | Conferir emitente | HTTP Request | BrasilAPI CNPJ; error output (não bloqueia) |
| 7 | Buscar duplicado | Google Sheets (Get Rows, filtro `chave`) | Chave = hash de `cnpj + data + valor` |
| 8 | Política | Code | Limites por categoria; prazo de 30 dias; divergência de categoria; emitente inativo; duplicado |
| 9 | Resultado | Switch | `dentro`, `excecao`, `violacao` |
| 10 | Aprovação do gestor | Telegram (Send and Wait for Response) | Approval com botões; mensagem com valor, categoria, motivo da exceção; espera até 72 h |
| 11 | Arquivar | Google Drive (Upload) | Pasta `Reembolsos/AAAA-MM`, nome `{{ protocolo }}.{{ extensão }}` |
| 12 | Registrar | Google Sheets (Append) | Protocolo, colaborador, centro de custo, valor, status, motivo, link do arquivo, decisor |
| 13 | Avisar | Gmail (Send) | Status e motivo |
| 14 | Página final | Form (Completion) | Protocolo e status |
| 15 | Log | Postgres (Insert) | `execucoes_log` |

### 7. Manipulação de dados e expressões
- Valor em número: `{{ Number(String($json.valor_total).replace(',', '.')) }}`.
- Dias desde a emissão: `{{ Math.floor($now.diff(DateTime.fromISO($json.data_emissao), 'days').days) }}`.
- Limites como objeto JSON no Code: `{ refeicao: 80, transporte: 150, hospedagem: 400, material: 200 }`.
- Nome da pasta: `{{ 'Reembolsos/' + $now.toFormat('yyyy-MM') }}`.

### 8. Regras condicionais
- **If "Arquivo válido?"** e **If "Legível?"**.
- **Switch "Resultado"**: `violacao` quando duplicado, data com mais de 60 dias ou emitente inexistente; `excecao` quando acima do limite, categoria divergente ou entre 31 e 60 dias; `dentro` nos demais.
- **Resposta do Telegram** (`approved`) decide aprovação ou reprovação.

### 9. Persistência e rastreabilidade
Comprovante no Drive, linha na planilha "Reembolsos" com link do arquivo e decisor, `execucoes_log` com protocolo e etapa.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Gemini indisponível (503) ou saldo esgotado (402) | Retry 3× com 10 s; depois cria o pedido com status `aguardando_leitura` e avisa o financeiro para digitar |
| Imagem ilegível | Página pede nova foto; nada é gravado |
| BrasilAPI fora | Segue sem a conferência e marca `emitente_nao_conferido` (vira exceção) |
| Gestor não responde em 72 h | Status `expirado` e lembrete |
| Drive falha | Retry; se persistir, grava a linha sem link e alerta pelo Error Workflow |

### 11. Credenciais, segurança e LGPD
Comprovantes podem trazer CPF do colaborador. Na demonstração, usar notas fictícias ou com CPF coberto. A leitura usa o Gemini do nível pago, que não usa as imagens para melhorar produtos (seção 3.7); não há reserva fora do Gemini, para o comprovante não ir a outro provedor. Pasta do Drive restrita ao financeiro. Formulário com autenticação.

### 12. Reaproveitamento do trabalho anterior
Padrão completo do fluxo de Férias (regra determinística → decisão humana → planilha → e-mail), credenciais Gmail e Sheets.

### 13. Como testar
1. Recibo de refeição de R$ 50: aprovação automática.
2. Recibo de hospedagem de R$ 600: aprovação no Telegram.
3. Mesmo recibo duas vezes: segundo reprovado como duplicado.
4. Foto desfocada: página de reenvio.
5. Arquivo .docx: página de erro.

### 14. Evidências e roteiro do pitch
Prints: formulário com upload, mensagem com botões no Telegram, pasta no Drive, planilha, e-mail. Pitch: fotografar um recibo com o celular e ver a planilha preenchida.

### 15. Complexidade estimada
**Média a alta.** Cerca de 15 nós; exige cuidado com o binário do arquivo entre os nós.

---

## Fluxo 7 — Triagem de reclamações v2 (evolução do trabalho anterior)

**Contexto:** atendimento ao cliente · **LLM:** Gemini 3.8 Flash (substitui a OpenAI da versão anterior; reserva Gemini 3.5 Flash-Lite) · **Padrões:** P1, P2, P3, P4, P5, P6, P7, P8

### 1. Processo e problema
O mesmo processo do trabalho anterior: um SaaS recebe reclamações e as encaminha entre N1 (chatbot), N2 (humano) e N3 (desenvolvimento) num quadro Trello. A versão entregue resolvia o roteamento, mas não registrava histórico, não tratava falhas de API, não bloqueava reclamações repetidas e não avisava ninguém quando um problema grave chegava.

### 2. Fluxo atual e oportunidades
**O que muda em relação a `exemplo-triagem-reclamacoes.json`:**

| Item | Versão anterior (11 nós) | Versão 2 |
|---|---|---|
| Validação da entrada | Nenhuma | If com campos obrigatórios e e-mail válido (P4) |
| Duplicidade | Nenhuma | Hash de `email + assunto + descrição` consultado no Supabase (P5) |
| Análise de sentimento | Não havia | Nó Sentiment Analysis define a prioridade |
| Decisão de rota | Dentro do Code "Ler Decisão" | Nó **Switch** explícito sobre o JSON da IA |
| Persistência | Só o card do Trello | Tabela `reclamacoes` + `execucoes_log` no Supabase |
| Alerta interno | Nenhum | Discord quando N3 ou sentimento muito negativo |
| SLA | Prazo de 48 h só citado no e-mail | Schedule a cada 4 h verifica cards em N2 há mais de 48 h e alerta |
| Erros | Nenhum tratamento | Retry, error output e Error Workflow em Trello, Gemini e Gmail |
| LLM | OpenAI `gpt-4o-mini` (paga, créditos separados) | Gemini 3.8 Flash da conta com faturamento, mesmo provedor dos demais fluxos |

### 3. Arquitetura
```mermaid
flowchart LR
  F["Form: reclamação"] --> V{"Dados válidos?"}
  V -- não --> FE["Página de erro"]
  V -- sim --> H["Hash + busca Supabase"]
  H --> D{"Duplicada?"}
  D -- sim --> FD["Página: já registrada"]
  D -- não --> C["Trello: card em N1"]
  C --> L["HTTP: cards abertos"]
  L --> SE["Sentiment Analysis"]
  SE --> IA["Avaliar encaminhamento (Gemini)"]
  IA --> SW{"Switch: decisão"}
  SW -- resolvido --> M1["Trello: Concluído"]
  SW -- humano --> M2["Trello: N2"]
  SW -- em_andamento --> M3["Trello: lista do card existente"]
  M1 --> CM["Trello: comentário"]
  M2 --> CM
  M3 --> CM
  CM --> AL{"N3 ou muito negativo?"}
  AL -- sim --> DC["Discord: alerta"]
  AL -- não --> EM["Gmail: e-mail ao cliente"]
  DC --> EM
  EM --> SB["Supabase: reclamação + log"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Trello | Quadro N1/N2/N3/Concluído | Trello API (reaproveitada) |
| Google Gemini | Sentimento e decisão de encaminhamento | Google Gemini (PaLM) API (projeto com faturamento) |
| Gmail | Resposta ao cliente | Gmail OAuth2 (reaproveitada) |
| Supabase | Histórico de reclamações e log | Supabase API |
| Discord | Alerta para a equipe de desenvolvimento | Discord Webhook |

### 5. Função da IA
Duas etapas. (1) **Sentiment Analysis** com categorias `muito_negativo`, `negativo`, `neutro`, `positivo` e opção de incluir a confiança. (2) **Basic LLM Chain** recebe a reclamação, o sentimento e o resumo dos cards abertos (mesmo `Montar Contexto` da versão anterior) e devolve `{ "decisao": "resolvido|humano|em_andamento", "card_relacionado": "id ou null", "resposta_cliente": "...", "comentario_interno": "..." }`.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Formulário de Reclamação | n8n Form Trigger | Mantido (nome, e-mail, assunto, descrição) |
| 2 | Dados válidos? | If | **Novo.** Descrição com 20+ caracteres e e-mail válido |
| 3 | Hash | Crypto | **Novo.** SHA-256 de `email + assunto + descricao` normalizados |
| 4 | Duplicada? | Supabase (Get Many) + If | **Novo.** Busca `chave` em `reclamacoes` nos últimos 7 dias |
| 5 | Criar Card | Trello (Create Card) | Mantido; Retry 3×; error output |
| 6 | Ler Cards Abertos | HTTP Request (credencial Trello) | Mantido |
| 7 | Montar Contexto | Code | Mantido |
| 8 | Sentimento | Sentiment Analysis + Google Gemini Chat Model | **Novo.** `gemini-3.5-flash-lite` |
| 9 | Avaliar | Basic LLM Chain + Google Gemini Chat Model + Structured Output Parser | Ajustado: saída estruturada em vez de parse manual; modelo trocado de OpenAI para `gemini-3.8-flash` |
| 10 | Decisão | Switch | **Novo.** Substitui a lógica de rota do "Ler Decisão" |
| 11 | Mover Card | Trello (Update Card) | Mantido, uma instância por saída do Switch |
| 12 | Comentar no Card | Trello (Create Comment) | Mantido |
| 13 | Alertar? | If | **Novo.** `decisao` aponta para N3 ou sentimento `muito_negativo` |
| 14 | Alerta | Discord (webhook) | **Novo.** Link do card, resumo, sentimento |
| 15 | Enviar E-mail ao Cliente | Gmail (Send) | Mantido; error output |
| 16 | Registrar | Supabase (Create Row) | **Novo.** `reclamacoes`: chave, card, decisão, sentimento, datas |
| 17 | Log | Supabase (Create Row) | **Novo.** `execucoes_log` |
| 18 | SLA (workflow separado) | Schedule Trigger → HTTP (cards de N2) → Filter (`dateLastActivity` há mais de 48 h) → Discord | **Novo** |

### 7. Manipulação de dados e expressões
- Normalização antes do hash: `{{ ($json.descricao ?? '').toLowerCase().replace(/\s+/g, ' ').trim() }}`.
- Mapa lista → status (do Code original) reaproveitado como objeto JSON.
- Filtro de SLA: `{{ DateTime.fromISO($json.dateLastActivity) < $now.minus({ hours: 48 }) }}`.
- ID da lista de destino por expressão: `{{ { resolvido: $vars.LISTA_CONCLUIDO, humano: $vars.LISTA_N2 }[$json.decisao] }}` (ou constantes num Edit Fields, já que variáveis de ambiente do n8n são recurso pago).

### 8. Regras condicionais
- **If "Dados válidos?"**, **If "Duplicada?"**, **Switch "Decisão"** (três saídas + fallback para `humano`), **If "Alertar?"** e **Filter** de SLA.

### 9. Persistência e rastreabilidade
Card do Trello com comentário da IA (histórico operacional), tabela `reclamacoes` (histórico analítico, permite medir tempo de resolução e sentimento por período) e `execucoes_log`.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Gemini fora ou saldo esgotado (após o modelo de reserva) | Decisão padrão `humano`; card vai para N2 com comentário "triagem automática indisponível" |
| Trello 429 ou fora | Retry 3×; se falhar, grava a reclamação no Supabase com status `sem_card` e alerta no Discord |
| Gmail falha | Error output grava `email_enviado=false` para reenvio manual |
| Card relacionado citado pela IA não existe | Code confere o ID na lista lida; se não existir, trata como `humano` |
| Reclamação duplicada | Página informa o protocolo já existente |

### 11. Credenciais, segurança e LGPD
Mantém credenciais do trabalho anterior (P6). Nome e e-mail do cliente não entram no prompt da IA (só assunto e descrição). Supabase com RLS. Webhook do Discord na credencial.

### 12. Reaproveitamento do trabalho anterior
Base direta: 9 dos 11 nós originais são mantidos; script `montar-reclamacoes.ts` e `popular-trello-demo.ts` servem para recriar o quadro de demonstração.

### 13. Como testar
1. Reclamação nova de bug já existente em N3: deve ir para `em_andamento` e gerar alerta.
2. Reclamação simples: `resolvido` com resposta direta.
3. Mesma reclamação duas vezes: bloqueada.
4. Chave do Gemini inválida: card em N2 com comentário de indisponibilidade.
5. Alterar a data de um card em N2: o fluxo de SLA alerta.

### 14. Evidências e roteiro do pitch
Prints: comparação lado a lado dos canvas v1 e v2, tabela `reclamacoes`, alerta no Discord, execução com o Gemini falhando. Pitch: mostrar a evolução como amadurecimento para produção.

### 15. Complexidade estimada
**Média.** Cerca de 18 nós no principal + 4 no SLA; parte já pronta.

---

## Fluxo 8 — Agendamento de reuniões por chat com agente de IA

**Contexto:** vendas e atendimento (consultoria) · **LLM:** Gemini 3.8 Flash (reserva Gemini 3.5 Flash-Lite) · **Padrões:** P1, P2, P3, P4, P6, P7, P8

### 1. Processo e problema
Uma consultoria agenda reuniões de diagnóstico com potenciais clientes. A troca de mensagens para achar um horário leva vários vai e vem, há conflitos com a agenda dos consultores e reuniões marcadas fora do horário comercial.

### 2. Fluxo atual e oportunidades
- **Hoje:** cliente pede horário → atendente olha a agenda → propõe opções → cliente responde → atendente cria o evento e manda convite.
- **Oportunidades:** agente que consulta a disponibilidade real, propõe horários, confirma com o cliente e cria o evento; regras de negócio aplicadas por código antes da criação (horário comercial, antecedência, duração); registro de cada agendamento.

### 3. Arquitetura
```mermaid
flowchart LR
  T["Telegram Trigger"] --> N["Normalizar"]
  N --> AG["AI Agent (Gemini)"]
  AG --- MEM["Redis Chat Memory"]
  AG --- T1["Tool: Calendar disponibilidade"]
  AG --- T2["Tool: sub-workflow criar reunião"]
  AG --- T3["Tool: sub-workflow minhas reuniões"]
  T2 --> SUB["Sub: validar regras, criar evento, gravar"]
  AG --> R["Telegram: responder"]
  R --> LG["Postgres: log"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Telegram | Conversa com o cliente | Telegram API |
| Google Calendar | Disponibilidade e criação de eventos com Google Meet | Google Calendar OAuth2 |
| Redis | Memória curta da conversa (com expiração) | Redis |
| Google Gemini | Agente | Google Gemini (PaLM) API |
| PostgreSQL | Tabela `agendamentos` e log | Postgres |

### 5. Função da IA
AI Agent conduz a conversa: entende pedidos como "terça à tarde", consulta a disponibilidade, oferece até 3 horários, pede nome e e-mail para o convite, resume e **só cria após o "sim" do cliente**. A criação passa por um sub-workflow que aplica as regras por código e devolve erro legível ao agente se a regra for violada. A IA não tem permissão para apagar eventos.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Mensagem | Telegram Trigger | Updates `message` |
| 2 | Normalizar | Edit Fields | `chat_id`, `texto`, `agora` (fuso São Paulo) |
| 3 | É texto? | If | Ignora mídia com aviso |
| 4 | Agente de agenda | AI Agent | Prompt com regras de conversa; data e hora atuais injetadas; Max Iterations 6 |
| 5 | Modelo | Google Gemini Chat Model | `gemini-3.8-flash`, temperatura 0.2; reserva `gemini-3.5-flash-lite` |
| 6 | Memória | Redis Chat Memory | Session key `chat_id`; TTL 3.600 s |
| 7 | Disponibilidade | Google Calendar Tool (Calendar → Availability) | Agenda dos consultores; intervalo definido pelo agente |
| 8 | Criar reunião | Call n8n Workflow Tool | Parâmetros: `inicio`, `duracao_min`, `nome`, `email` |
| 9 | Minhas reuniões | Call n8n Workflow Tool | Lista reuniões do `chat_id` no Postgres |
| 10 | Responder | Telegram (Send Message) | Texto do agente |
| 11 | Log | Postgres (Insert) | `execucoes_log` |
| **Sub** | Execute Workflow Trigger → Code "Regras" → If "Permitido?" → Google Calendar (Create Event com Meet) → Postgres (Insert `agendamentos`) → retorno | | Regras: dias úteis, 09:00 a 18:00, antecedência de 24 h, duração 30 ou 60 min, sem sobreposição (nova consulta de disponibilidade) |

### 7. Manipulação de dados e expressões
- Data e hora atuais no prompt: `{{ $now.setZone('America/Sao_Paulo').toFormat("cccc, dd/MM/yyyy HH:mm") }}`.
- Conversão de entrada do agente: `{{ DateTime.fromISO($json.inicio, { zone: 'America/Sao_Paulo' }).toISO() }}`.
- Fim do evento: `{{ DateTime.fromISO($json.inicio).plus({ minutes: $json.duracao_min }).toISO() }}`.
- Retorno do sub-workflow em JSON: `{ ok: false, motivo: "fora do horário comercial" }` para o agente explicar.

### 8. Regras condicionais
- **If "É texto?"**.
- **If "Permitido?"** no sub-workflow (regras de negócio) e **If** de sobreposição após nova consulta de disponibilidade.
- **Switch** no sub "minhas reuniões": nenhuma, uma ou várias (formatação diferente).

### 9. Persistência e rastreabilidade
Evento no Google Calendar (com `chat_id` em hash na descrição), tabela `agendamentos` e `execucoes_log`. A memória no Redis expira e não é tratada como histórico.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Gemini indisponível ou saldo esgotado | Modelo de reserva (Flash-Lite); se falhar, mensagem com link de agendamento manual |
| Calendar fora | A tool devolve erro; o agente informa que não conseguiu consultar e o caso é registrado como pendente |
| Horário ocupado entre a oferta e a confirmação | Sub-workflow refaz a consulta e recusa; o agente oferece novos horários |
| Redis fora | Error output do agente → resposta pedindo para repetir o pedido completo |
| Cliente informa e-mail inválido | Code do sub recusa e o agente pede de novo |

### 11. Credenciais, segurança e LGPD
A credencial do Calendar acessa só a agenda de atendimento, não as pessoais. A IA não recebe ferramenta de exclusão. E-mail do cliente fica só em `agendamentos` (finalidade: enviar o convite) e não vai para o log. Avisar no `/start` que a conversa é processada por IA.

### 12. Reaproveitamento do trabalho anterior
OAuth do Google (escopo Calendar). Sub-workflow como ferramenta segue a mecânica do Núcleo Gerador.

### 13. Como testar
1. "Quero uma reunião na quinta de manhã": deve oferecer horários livres e criar após "sim".
2. Pedir para hoje daqui a 1 hora: deve recusar pela antecedência.
3. Ocupar o horário no Calendar antes de confirmar: deve oferecer outros.
4. "Quais reuniões eu tenho?": deve listar.

### 14. Evidências e roteiro do pitch
Prints: conversa completa, evento criado com link do Meet, tabela `agendamentos`, recusa por regra. Pitch: diálogo ao vivo e o evento aparecendo na agenda.

### 15. Complexidade estimada
**Média.** Cerca de 11 nós + sub-workflows de 6 e 3 nós.

---

## Fluxo 9 — Triagem automática de issues do GitHub

**Contexto:** operações de software · **LLM:** Gemini 3.5 Flash-Lite (reserva Groq) · **Padrões:** P1, P2, P3, P4, P6, P7, P8

### 1. Processo e problema
Uma equipe mantém um produto com repositório no GitHub. Issues chegam sem rótulo, sem informações para reproduzir o erro e às vezes repetindo outras já abertas. Um mantenedor gasta parte do dia só classificando, e bugs graves esperam na fila.

### 2. Fluxo atual e oportunidades
- **Hoje:** mantenedor lê cada issue → aplica rótulos → procura duplicadas → pede informação faltante → avisa a equipe.
- **Oportunidades:** classificar tipo e severidade, sugerir duplicata com base na busca do próprio GitHub, pedir dados faltantes por comentário, alertar a equipe só em casos críticos e manter métricas de triagem.

### 3. Arquitetura
```mermaid
flowchart LR
  T["GitHub Trigger: issues"] --> FI["Filter: opened"]
  FI --> BOT{"Autor é bot?"}
  BOT -- sim --> FIM["Ignorar"]
  BOT -- não --> MIN{"Descrição suficiente?"}
  MIN -- não --> NI["GitHub: comentar + needs-info"]
  MIN -- sim --> BU["HTTP: busca issues similares"]
  BU --> IA["Classificar (Gemini)"]
  IA --> VL["Code: validar rótulos"]
  VL --> LB["GitHub: rótulos"]
  LB --> CO["GitHub: comentário inicial"]
  CO --> SV{"Severidade"}
  SV -- crítica --> DC["Discord: alerta"]
  SV -- demais --> SB["Supabase: registro"]
  DC --> SB
  NI --> SB
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| GitHub (Trigger, nó GitHub, Search API via HTTP) | Entrada, rótulos, comentários, busca de similares | GitHub API (token fine-grained, um repositório, Issues read/write) |
| Google Gemini | Classificação | Google Gemini (PaLM) API (projeto com faturamento) |
| Discord | Alerta de severidade crítica | Discord Webhook |
| Supabase | Registro de triagem e log | Supabase API |

### 5. Função da IA
Recebe título, corpo (até 3.000 caracteres) e até 5 issues similares encontradas pela busca. Devolve `{ "tipo": "bug|feature|duvida|docs", "severidade": "critica|alta|media|baixa", "componentes": ["api","ui"], "duplicata_de": 123, "faltando": ["passos para reproduzir"], "resumo": "...", "comentario": "..." }`. Rótulos possíveis vêm de uma lista fixa; o Code descarta qualquer rótulo inventado.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Nova issue | GitHub Trigger | Evento `issues`; repositório de demonstração |
| 2 | Só abertas | Filter | `action` igual a `opened` ou `reopened` |
| 3 | Autor é bot? | If | `sender.type = Bot` |
| 4 | Descrição suficiente? | If | Corpo com 50+ caracteres |
| 5 | Pedir informações | GitHub (Create Comment) + GitHub (Edit Issue, rótulo `needs-info`) | Texto com o modelo de issue |
| 6 | Buscar similares | HTTP Request (credencial GitHub) | `GET /search/issues?q=repo:{owner}/{repo}+is:issue+{termos}`; até 5 resultados |
| 7 | Classificar | Basic LLM Chain + Google Gemini Chat Model + Structured Output Parser | `gemini-3.5-flash-lite`, temperatura 0; Retry 3×; reserva Groq (issues são públicas) |
| 8 | Validar rótulos | Code | Interseção com a lista permitida; `duplicata_de` precisa estar entre os similares |
| 9 | Aplicar rótulos | GitHub (Edit Issue) | `labels` = tipo, severidade, componentes |
| 10 | Comentário inicial | GitHub (Create Comment) | Agradecimento, resumo, possível duplicata, informações faltantes |
| 11 | Severidade | Switch | `critica` → Discord; demais → registro |
| 12 | Alerta | Discord (webhook) | Menção ao cargo de plantão + link |
| 13 | Registrar | Supabase (Create Row) | `issues_triagem`: número, tipo, severidade, duplicata, tempo de triagem |
| 14 | Log | Supabase (Create Row) | `execucoes_log` |

### 7. Manipulação de dados e expressões
- Termos de busca (Code): remove palavras curtas e pontuação do título e junta com `+`.
- Corpo limitado: `{{ ($json.body.issue.body ?? '').slice(0, 3000) }}`.
- Tempo de triagem: `{{ $now.diff(DateTime.fromISO($json.body.issue.created_at), 'seconds').seconds }}`.
- Rótulos: `{{ [$json.tipo, 'sev:' + $json.severidade, ...$json.componentes] }}`.

### 8. Regras condicionais
- **Filter** por ação, **If** de bot, **If** de descrição mínima e **Switch** por severidade.
- **If** extra: se `duplicata_de` existe, acrescenta o rótulo `possible-duplicate` (não fecha a issue; quem fecha é uma pessoa).

### 9. Persistência e rastreabilidade
Rótulos e comentários na própria issue (visíveis a todos), tabela `issues_triagem` (métricas por tipo e severidade) e `execucoes_log`.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Gemini 429/503 | Retry 3×; depois reserva Groq; se persistir, rótulo `triage-manual` |
| Busca do GitHub falha | Segue sem similares |
| Limite secundário do GitHub (403/429) | Espera e nova tentativa; Error Workflow se persistir |
| IA sugere rótulo inexistente | Descartado pelo Code |
| Webhook recebido duas vezes | Remove Duplicates por `issue.id + action` |

### 11. Credenciais, segurança e LGPD
Token fine-grained com acesso a um único repositório e só a Issues. Conferir se o GitHub Trigger valida a assinatura `X-Hub-Signature-256`; se não validar, usar Webhook + Crypto (HMAC) para conferir. Issues são públicas, mas o fluxo não grava e-mail de autor.

### 12. Reaproveitamento do trabalho anterior
Padrão de "ler contexto antes de decidir" (cards abertos → issues similares) da Triagem de Reclamações. O próprio repositório do trabalho anterior pode servir de repositório de teste.

### 13. Como testar
1. Abrir issue de bug grave detalhada: rótulos, comentário e alerta.
2. Abrir issue curta: comentário pedindo informação e `needs-info`.
3. Abrir issue igual a uma existente: rótulo `possible-duplicate` com o número certo.
4. Usar chaves inválidas no Gemini e no Groq: `triage-manual`.

### 14. Evidências e roteiro do pitch
Prints: issue com rótulos e comentário do bot, alerta no Discord, tabela no Supabase. Pitch: abrir uma issue ao vivo e mostrar a triagem em segundos.

### 15. Complexidade estimada
**Média.** Cerca de 14 nós.

---

## Fluxo 10 — Briefing diário de visitas técnicas com previsão do tempo

**Contexto:** operações de campo · **LLM:** Gemini 3.5 Flash-Lite · **Padrões:** P1, P2, P3, P4, P6, P7, P8

### 1. Processo e problema
Uma empresa de manutenção agenda visitas técnicas externas (telhados, antenas, ar-condicionado). Chuva forte e vento cancelam visitas em cima da hora, e o técnico só descobre ao chegar. O coordenador olha a previsão manualmente para cada endereço quando lembra.

### 2. Fluxo atual e oportunidades
- **Hoje:** coordenador consulta agenda → abre site de previsão por cidade → avisa técnicos por mensagem.
- **Oportunidades:** cruzar automaticamente cada visita do dia seguinte com a previsão horária do local, classificar o risco, marcar o evento na agenda e enviar um briefing por técnico, com sugestão de remanejamento escrita pela IA.

### 3. Arquitetura
```mermaid
flowchart LR
  S["Schedule 18:00"] --> CA["Calendar: visitas de amanhã"]
  CA --> TEM{"Há visitas?"}
  TEM -- não --> LG0["Log: sem visitas"]
  TEM -- sim --> GE["HTTP: geocoding Open-Meteo"]
  GE --> FC["HTTP: previsão horária"]
  FC --> RI["Code: risco por visita"]
  RI --> IA["Briefing por técnico (Gemini)"]
  IA --> SW{"Risco"}
  SW -- alto --> UP["Calendar: marcar evento"]
  UP --> CO["Telegram: coordenador"]
  SW -- baixo ou médio --> TE["Telegram: técnico"]
  CO --> TE
  TE --> PG["Postgres: previsões + log"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Google Calendar | Agenda de visitas (local no campo "location") e marcação de risco | Google Calendar OAuth2 |
| Open-Meteo (Geocoding e Forecast) | Coordenadas e previsão horária | Nenhuma (uso não comercial) |
| Telegram | Briefing ao técnico e alerta ao coordenador | Telegram API |
| Google Gemini | Texto do briefing e sugestão de remanejamento | Google Gemini (PaLM) API (projeto com faturamento) |
| PostgreSQL | Histórico de previsões e log | Postgres |

### 5. Função da IA
O risco é calculado por regra (chuva e vento). A IA recebe a lista de visitas de um técnico com horário e risco e escreve um briefing curto em português, sugerindo trocar a ordem das visitas para fugir dos horários de chuva. Saída: `{ "briefing": "...", "sugestao_ordem": ["id1","id2"], "observacao_coordenador": "..." }`. O prompt recebe só ID da visita, cidade, horário e risco, sem endereço nem nome do cliente.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Todo dia 18:00 | Schedule Trigger | Domingo a sexta |
| 2 | Visitas de amanhã | Google Calendar (Get Many Events) | Intervalo do dia seguinte; filtro por agenda "Visitas" |
| 3 | Há visitas? | If | Quantidade maior que zero |
| 4 | Normalizar | Edit Fields | `evento_id`, `inicio`, `fim`, `cidade` (do location), `tecnico` (attendee) |
| 5 | Dados completos? | Filter | Descarta (e registra) eventos sem local |
| 6 | Coordenadas | HTTP Request | `https://geocoding-api.open-meteo.com/v1/search?name={{ cidade }}&count=1&language=pt` |
| 7 | Previsão | HTTP Request | `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&hourly=precipitation_probability,precipitation,wind_gusts_10m&timezone=America/Sao_Paulo&forecast_days=2` |
| 8 | Risco por visita | Code | Pega as horas da visita; alto se chuva ≥ 70% ou rajada ≥ 50 km/h; médio se chuva ≥ 40% |
| 9 | Agrupar por técnico | Code (ou Aggregate) | Uma entrada por técnico com suas visitas |
| 10 | Briefing | Basic LLM Chain + Google Gemini Chat Model + Structured Output Parser | `gemini-3.5-flash-lite`, temperatura 0.3; uma chamada por técnico |
| 11 | Risco | Switch | `alto`, `medio`, `baixo` |
| 12 | Marcar evento | Google Calendar (Update Event) | Cor vermelha e aviso na descrição |
| 13 | Avisar coordenador | Telegram (Send Message) | Lista de visitas de risco alto e sugestão |
| 14 | Avisar técnico | Telegram (Send Message) | Briefing individual |
| 15 | Histórico | Postgres (Insert) | `previsoes_visitas` (evento, risco, valores previstos) |
| 16 | Log | Postgres (Insert) | `execucoes_log` |

### 7. Manipulação de dados e expressões
- Intervalo de amanhã: `{{ $now.plus({ days: 1 }).startOf('day').toISO() }}` até `{{ $now.plus({ days: 1 }).endOf('day').toISO() }}`.
- Índices das horas da visita no array `hourly.time` (Code): `time.findIndex(t => t === inicio.toFormat("yyyy-MM-dd'T'HH:00"))`.
- Máximo de chuva no período: `Math.max(...probs.slice(i, j + 1))`.
- Cache de coordenadas por cidade num objeto JSON (evita repetir geocoding).

### 8. Regras condicionais
- **If "Há visitas?"**, **Filter "Dados completos?"**, **Switch "Risco"**.
- **If** "técnico tem chat_id cadastrado?": se não, a mensagem vai só para o coordenador.

### 9. Persistência e rastreabilidade
Tabela `previsoes_visitas` (permite comparar previsão e cancelamentos reais depois), marcação no próprio evento do Calendar e `execucoes_log`.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Cidade não encontrada no geocoding | Visita fica com risco `desconhecido` e aparece para o coordenador |
| Open-Meteo fora | Retry 3×; depois briefing sem clima com aviso |
| Gemini indisponível | Retry 3×; reserva Groq; se falhar, briefing montado por template fixo (Code) |
| Calendar sem permissão de edição | Segue só com as mensagens e registra a falha |
| Evento sem técnico | Filtrado e listado no log |

### 11. Credenciais, segurança e LGPD
Endereço e nome do cliente não vão para a IA nem para o Open-Meteo, que recebe só o nome da cidade. Agenda de visitas separada da agenda pessoal. Mapa `tecnico → chat_id` em tabela, não no código. **Uso comercial do Open-Meteo exige plano pago**; aqui o uso é acadêmico.

### 12. Reaproveitamento do trabalho anterior
OAuth do Google com escopo de Calendar; instância n8n local do trabalho anterior.

### 13. Como testar
1. Criar três visitas de teste para amanhã em cidades diferentes e executar manualmente.
2. Criar uma visita sem local: deve ser filtrada e registrada.
3. Usar chaves inválidas no Gemini e no Groq: briefing por template.
4. Cidade inexistente: risco `desconhecido`.

### 14. Evidências e roteiro do pitch
Prints: agenda com evento marcado em vermelho, mensagens no Telegram, tabela de previsões. Pitch: mostrar a decisão do técnico mudando por causa de um aviso.

### 15. Complexidade estimada
**Média.** Cerca de 16 nós; a parte delicada é casar as horas da previsão com as da visita.

---

## Fluxo 11 — Qualificação e nutrição de leads B2B

**Contexto:** vendas e marketing · **LLM:** Gemini 3.5 Flash-Lite · **Padrões:** P1, P2, P3, P4, P5, P6, P7, P8

### 1. Processo e problema
Uma empresa de software B2B recebe leads pelo formulário do site. O time comercial liga para todos na ordem de chegada, gastando tempo com leads frios enquanto leads quentes esfriam. Não há sequência de e-mails para quem ainda não está pronto para comprar.

### 2. Fluxo atual e oportunidades
- **Hoje:** e-mail de "novo lead" → vendedor pesquisa a empresa → liga ou esquece → planilha desatualizada.
- **Oportunidades:** enriquecer o lead com dados públicos do CNPJ, pontuar com IA, encaminhar o quente na hora, nutrir o morno com uma sequência de e-mails e registrar tudo num CRM simples.

### 3. Arquitetura
```mermaid
flowchart LR
  W["Webhook do site"] --> V{"Válido e com consentimento?"}
  V -- não --> R4["Respond 422 + log descartado"]
  V -- sim --> RS["Respond 202"]
  RS --> DU{"Já é lead?"}
  DU -- sim --> AT0["Airtable: atualizar interação"]
  DU -- não --> BR["HTTP: BrasilAPI CNPJ"]
  BR --> IA["Score e abordagem (Gemini)"]
  IA --> AT["Airtable: criar lead"]
  AT --> SW{"Faixa"}
  SW -- quente --> TG["Telegram: vendedor"]
  TG --> E0["Brevo: e-mail imediato"]
  SW -- morno --> E1["Brevo: e-mail 1"]
  E1 --> WT["Wait 3 dias"]
  WT --> CK["Airtable: status atual"]
  CK --> RS2{"Respondeu?"}
  RS2 -- não --> E2["Brevo: e-mail 2"]
  SW -- frio --> NL["Airtable: marcar newsletter"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Webhook (site ou Postman) | Entrada | Header Auth |
| BrasilAPI | Porte, CNAE, capital social, UF | Nenhuma |
| Google Gemini | Score, segmento e texto do e-mail | Google Gemini (PaLM) API |
| Airtable | CRM (tabela Leads) | Airtable Personal Access Token |
| Brevo | E-mails da sequência | Brevo API |
| Telegram | Aviso imediato ao vendedor | Telegram API |

### 5. Função da IA
Entrada: cargo do contato, tamanho declarado, interesse, mensagem livre e dados públicos do CNPJ. Saída `{ "score": 0-100, "faixa": "quente|morno|frio", "segmento": "...", "dor_principal": "...", "abordagem": "...", "email_assunto": "...", "email_texto": "..." }`. Uma regra fixa ajusta o score (ex.: empresa inativa = frio) para a IA não ter a palavra final em critérios objetivos.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Lead do site | Webhook | POST `/lead`; Header Auth; Respond: Using Respond to Webhook node |
| 2 | Válido e com consentimento? | If | E-mail, CNPJ válido, `consentimento = true`, campo isca (honeypot) vazio; saída falsa → Respond to Webhook 422 + log `descartado` |
| 3 | Recebido | Respond to Webhook | 202 com `{ "recebido": true }`, antes das etapas lentas (IA, Wait) |
| 4 | Já é lead? | Airtable (Search) + If | Fórmula `{email} = '...'` |
| 5 | Atualizar interação | Airtable (Update) | Incrementa `interacoes` |
| 6 | Enriquecer | HTTP Request | BrasilAPI CNPJ; error output |
| 7 | Score e abordagem | Basic LLM Chain + Gemini + Structured Output Parser | Temperatura 0.2 |
| 8 | Ajustar score | Code | Regras fixas sobre o score da IA |
| 9 | Criar lead | Airtable (Create) | Campos do lead + score + abordagem |
| 10 | Faixa | Switch | `quente`, `morno`, `frio` |
| 11 | Avisar vendedor | Telegram (Send Message) | Resumo, abordagem sugerida, link do registro |
| 12 | E-mail imediato / e-mail 1 | Brevo (Send Email) | Texto da IA revisado por modelo fixo (assinatura, opt-out) |
| 13 | Aguardar | Wait | 3 dias |
| 14 | Status atual | Airtable (Get) | Lê `status` (vendedor muda para `respondeu` ou `em_negociacao`) |
| 15 | Respondeu? | If | Status diferente de `novo` |
| 16 | E-mail 2 | Brevo (Send Email) | Conteúdo de caso de sucesso do segmento |
| 17 | Newsletter | Airtable (Update) | `lista = newsletter` |
| 18 | Log | Postgres (Insert) | `execucoes_log` |

### 7. Manipulação de dados e expressões
- Domínio do e-mail para detectar e-mail pessoal: `{{ $json.body.email.split('@')[1] }}` comparado com lista (`gmail.com`, `hotmail.com`...).
- Fórmula de busca no Airtable: `{{ "LOWER({email}) = '" + $json.body.email.toLowerCase() + "'" }}`.
- Faixa a partir do score: `{{ $json.score >= 70 ? 'quente' : $json.score >= 40 ? 'morno' : 'frio' }}`.
- Corpo do Brevo com variáveis `{{ $json.nome.split(' ')[0] }}`.

### 8. Regras condicionais
- **If "Válido e com consentimento?"**, **If "Já é lead?"**, **Switch "Faixa"**, **If "Respondeu?"** após o Wait.

### 9. Persistência e rastreabilidade
Tabela Leads no Airtable (estado comercial) e `execucoes_log` no Postgres. Cada e-mail enviado grava a data no registro do lead.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| BrasilAPI fora | Pontua só com os dados do formulário e marca `enriquecido=false` |
| Gemini falha | Score por regra simples (cargo + tamanho) e e-mail padrão do segmento |
| Airtable 429 ou cota mensal esgotada | Retry; depois grava o lead no Postgres e alerta (a cota gratuita é de 1.000 chamadas/mês) |
| Brevo recusa e-mail | Marca `email_invalido` no lead |
| Requisição sem token | Webhook responde 401 e nada é executado |

### 11. Credenciais, segurança e LGPD
Consentimento obrigatório e registrado com data. Todo e-mail tem opção de descadastro. Webhook com Header Auth e campo isca contra robôs. Para a IA vão só cargo, porte e mensagem; o e-mail e o telefone do contato não entram no prompt.

### 12. Reaproveitamento do trabalho anterior
Header Auth do Webhook dry-run do Núcleo Gerador (mesma credencial e padrão). Cliente HTTP com Retry já usado no trabalho de Integração de APIs para a BrasilAPI.

### 13. Como testar
1. POST com lead de empresa grande e interesse claro: quente, Telegram e e-mail.
2. Lead médio: e-mail 1; reduzir o Wait para 2 minutos no teste e conferir o e-mail 2.
3. Mudar o status no Airtable antes do fim do Wait: e-mail 2 não sai.
4. POST sem consentimento ou sem token: descartado ou 401.

### 14. Evidências e roteiro do pitch
Prints: requisição no Postman, tabela do Airtable com scores, mensagem do vendedor, e-mails recebidos, execução em `waiting`. Pitch: três leads diferentes e três caminhos.

### 15. Complexidade estimada
**Média a alta.** Cerca de 18 nós; o Wait longo exige que a instância use banco persistente (Postgres).

---

## Fluxo 12 — Reposição de estoque com pedido aprovado pelo gerente

**Contexto:** operações (varejo ou restaurante) · **LLM:** Gemini 3.5 Flash-Lite · **Padrões:** P1, P2, P3, P4, P5, P6, P7, P8

### 1. Processo e problema
Um restaurante controla o estoque numa base de dados simples. O gerente confere os itens no fim do dia, calcula de cabeça o que pedir e escreve para cada fornecedor. Faltam ingredientes quando ele esquece, e às vezes o mesmo pedido é feito duas vezes.

### 2. Fluxo atual e oportunidades
- **Hoje:** conferência visual → anotação → e-mails individuais aos fornecedores → nenhum registro de pedidos em aberto.
- **Oportunidades:** calcular o ponto de pedido por produto, agrupar por fornecedor, gerar o rascunho do pedido, pedir aprovação com um clique e registrar o pedido para não repetir.

### 3. Arquitetura
```mermaid
flowchart LR
  S["Schedule 17:00"] --> BR["Baserow: produtos"]
  BR --> INC{"Cadastro completo?"}
  INC -- não --> REL["Lista de cadastros incompletos"]
  INC -- sim --> CA["Code: ponto de pedido"]
  CA --> FI["Filter: abaixo do ponto e sem pedido aberto"]
  FI --> TEM{"Há itens?"}
  TEM -- não --> LG0["Log: nada a pedir"]
  TEM -- sim --> AG["Code: agrupar por fornecedor"]
  AG --> IA["Rascunho do pedido (Gemini)"]
  IA --> AP["Gmail: aprovação do gerente"]
  AP --> OK{"Aprovado?"}
  OK -- sim --> EF["Gmail: pedido ao fornecedor"]
  EF --> PE["Baserow: registrar pedido"]
  OK -- não --> CN["Baserow: pedido cancelado"]
  PE --> LG["Log"]
  CN --> LG
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Baserow | Tabelas `produtos` e `pedidos` | Baserow API (usuário e senha ou token) |
| Gmail | Aprovação do gerente (Send and Wait) e envio ao fornecedor | Gmail OAuth2 (reaproveitada) |
| Google Gemini | Texto do pedido e detecção de consumo atípico | Google Gemini (PaLM) API (projeto com faturamento) |
| PostgreSQL | Log | Postgres |

### 5. Função da IA
O cálculo de quantidade é determinístico. A IA recebe, por fornecedor, a lista de itens com quantidade, consumo dos últimos 7 dias e média de 30 dias, e devolve `{ "assunto": "...", "corpo": "...", "alertas": ["consumo de tomate 2x acima da média"] }`. Os alertas aparecem para o gerente antes da aprovação.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Todo dia 17:00 | Schedule Trigger | Segunda a sábado |
| 2 | Produtos | Baserow (Get Many Rows) | Tabela `produtos`, todos os registros |
| 3 | Cadastro completo? | If | `consumo_medio_diario`, `lead_time_dias`, `fornecedor_email` preenchidos |
| 4 | Incompletos | Aggregate → Gmail | Lista ao gerente para corrigir o cadastro |
| 5 | Ponto de pedido | Code | `ponto = consumo × lead_time + estoque_seguranca`; `quantidade = ponto × 2 − estoque_atual` arredondada pela embalagem |
| 6 | Precisa pedir | Filter | `estoque_atual <= ponto` **e** `pedido_em_aberto = false` |
| 7 | Há itens? | If | Quantidade maior que zero |
| 8 | Agrupar | Code | Um item por fornecedor com array `itens` e total estimado |
| 9 | Rascunho | Basic LLM Chain + Google Gemini Chat Model + Structured Output Parser | `gemini-3.5-flash-lite`, temperatura 0.2 |
| 10 | Aprovação | Gmail (Send and Wait for Response) | Tipo Approval; tabela HTML dos itens + alertas; espera até 12 h |
| 11 | Aprovado? | If | `data.approved` |
| 12 | Enviar pedido | Gmail (Send) | Para `fornecedor_email`, com o corpo gerado |
| 13 | Registrar pedido | Baserow (Create Row) | `pedidos`: fornecedor, itens (JSON), total, status `enviado` |
| 14 | Marcar produtos | Baserow (Update Row) | `pedido_em_aberto = true` |
| 15 | Cancelado | Baserow (Create Row) | `pedidos` com status `recusado` |
| 16 | Log | Postgres (Insert) | `execucoes_log` |

### 7. Manipulação de dados e expressões
- Agrupamento (Code): `Object.groupBy(items.map(i => i.json), p => p.fornecedor_email)` (ou `reduce`, conforme a versão do Node do task runner).
- Arredondamento por embalagem: `Math.ceil(qtd / p.embalagem) * p.embalagem`.
- Tabela HTML para o e-mail montada com `map` e `join('')`.
- Total estimado: `{{ $json.itens.reduce((s, i) => s + i.quantidade * i.preco_unit, 0).toFixed(2) }}`.

### 8. Regras condicionais
- **If "Cadastro completo?"**, **Filter "Precisa pedir"**, **If "Há itens?"**, **If "Aprovado?"**.

### 9. Persistência e rastreabilidade
Tabela `pedidos` no Baserow (histórico e status), flag `pedido_em_aberto` nos produtos (zerada quando a entrega é lançada) e `execucoes_log`.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Baserow fora | Retry 3×; Error Workflow avisa o gerente que a conferência não rodou |
| Gemini indisponível | Retry 3×; reserva Groq; se falhar, corpo do pedido por template fixo e aprovação segue normalmente |
| Gerente não responde em 12 h | Pedido marcado `expirado`; produtos continuam sem pedido e entram na próxima rodada |
| E-mail do fornecedor inválido | Error output do Gmail grava `falha_envio` e avisa o gerente |
| Execução duplicada no mesmo dia | `pedido_em_aberto` impede novo pedido |

### 11. Credenciais, segurança e LGPD
Credenciais do Baserow e do Gmail no cofre. Nenhum dado pessoal além do e-mail comercial dos fornecedores, que não vai para a IA. Preços e volumes vão ao Gemini do nível pago, que não usa os dados para melhorar produtos.

### 12. Reaproveitamento do trabalho anterior
Padrão de aprovação humana do fluxo de Férias (agora com Send and Wait do Gmail) e credencial Gmail. Lógica de ponto de pedido em TypeScript testado via `build-code-nodes.ts`.

### 13. Como testar
1. Popular 10 produtos, 3 abaixo do ponto, de 2 fornecedores: devem sair 2 e-mails de aprovação.
2. Aprovar um e recusar outro: conferir `pedidos` e as flags.
3. Rodar de novo: nada deve ser pedido para os aprovados.
4. Deixar um produto sem `lead_time_dias`: aparece na lista de incompletos.

### 14. Evidências e roteiro do pitch
Prints: tabela do Baserow, e-mail de aprovação com botões, e-mail ao fornecedor, tabela `pedidos`. Pitch: "o gerente só clica em aprovar".

### 15. Complexidade estimada
**Média.** Cerca de 16 nós.

---

## Fluxo 13 — Relatório semanal de status da equipe

**Contexto:** gestão de projetos · **LLM:** Gemini 3.5 Flash-Lite · **Padrões:** P1, P2, P3, P6, P7, P8

### 1. Processo e problema
Uma squad de desenvolvimento envia toda sexta um relatório de status ao gestor e ao cliente. O líder técnico junta à mão as tarefas concluídas, as reuniões da semana e as entregas no GitHub, e escreve o texto. Leva cerca de duas horas, o formato muda de semana para semana e atrasos às vezes não aparecem.

### 2. Fluxo atual e oportunidades
- **Hoje:** abrir Todoist, agenda e GitHub → copiar números → escrever resumo → colar no Notion → enviar por e-mail.
- **Oportunidades:** coletar as três fontes em paralelo, consolidar números por código, destacar atrasos por regra, deixar a IA escrever o resumo executivo num formato fixo e publicar no Notion com envio automático.

### 3. Arquitetura
```mermaid
flowchart LR
  S["Schedule sexta 16:00"] --> TD["Todoist: concluídas e vencidas"]
  S --> CA["Calendar: reuniões da semana"]
  S --> GH["GitHub: PRs e commits"]
  TD --> AG1["Aggregate"]
  CA --> AG2["Aggregate"]
  GH --> AG3["Aggregate"]
  AG1 --> MG["Merge"]
  AG2 --> MG
  AG3 --> MG
  MG --> MT["Code: métricas e atrasos"]
  MT --> AT{"Há atrasos?"}
  AT --> IA["Resumo executivo (Gemini)"]
  IA --> NO["Notion: página do relatório"]
  NO --> RE["HTTP: Resend e-mail"]
  RE --> PG["Postgres: métricas + log"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Todoist | Tarefas concluídas e vencidas do projeto | Todoist API |
| Google Calendar | Reuniões da semana (quantidade e horas) | Google Calendar OAuth2 |
| GitHub | PRs mesclados, abertos e commits | GitHub API (token só leitura) |
| Google Gemini | Resumo executivo | Google Gemini (PaLM) API |
| Notion | Página do relatório num banco "Status semanal" | Notion API |
| Resend (API HTTP) | E-mail ao gestor e ao cliente | Header Auth (`Authorization: Bearer`) |
| PostgreSQL | Série histórica de métricas e log | Postgres |

### 5. Função da IA
Recebe só números e títulos (tarefas, PRs, reuniões, atrasos) e devolve `{ "destaques": ["..."], "riscos": ["..."], "proximos_passos": ["..."], "resumo": "um parágrafo" }`. Os números do relatório vêm do Code, não da IA, para evitar valores inventados.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Sexta 16:00 | Schedule Trigger | Cron `0 16 * * 5` |
| 2 | Concluídas | Todoist (Get Many, filtro do projeto) / HTTP Request para tarefas concluídas | Últimos 7 dias; On Error → Continue |
| 3 | Vencidas | Todoist (Get Many, filtro `overdue`) | On Error → Continue |
| 4 | Reuniões | Google Calendar (Get Many Events) | Semana corrente; On Error → Continue |
| 5 | PRs | GitHub (Get Pull Requests) ou HTTP `GET /repos/{o}/{r}/pulls?state=all` | Filtro por `merged_at` na semana |
| 6 | Agregar cada fonte | Aggregate (×3) | Um item por fonte |
| 7 | Juntar | Merge | Modo *Combine by position* ou *Append* + Code |
| 8 | Métricas | Code | Totais, horas de reunião, PRs mesclados, lista de atrasos, fontes que falharam |
| 9 | Há atrasos? | If | Lista de vencidas não vazia → adiciona seção "Atenção" |
| 10 | Resumo executivo | Basic LLM Chain + Gemini + Structured Output Parser | Temperatura 0.3 |
| 11 | Montar relatório | Code | Markdown/blocos com números + texto da IA |
| 12 | Publicar | Notion (Create Database Page) | Propriedades: Semana, PRs, Tarefas, Atrasos; conteúdo em blocos |
| 13 | Enviar | HTTP Request | `POST https://api.resend.com/emails`; corpo JSON com `from`, `to`, `subject`, `html` |
| 14 | Métricas | Postgres (Insert) | `status_semanal` (semana, contagens) |
| 15 | Log | Postgres (Insert) | `execucoes_log` |

### 7. Manipulação de dados e expressões
- Início da semana: `{{ $now.startOf('week').toISO() }}`.
- Horas de reunião (Code): soma de `(end - start)` em horas, ignorando eventos de dia inteiro.
- PRs da semana: `items.filter(p => p.merged_at && DateTime.fromISO(p.merged_at) >= inicio)`.
- Corpo da Resend como JSON por expressão: `{{ JSON.stringify({ from, to: $json.destinatarios, subject: $json.assunto, html: $json.html }) }}`.

### 8. Regras condicionais
- **If "Há atrasos?"**.
- **Filter** de PRs mesclados na semana e de eventos com duração (sem dia inteiro).
- **If** "alguma fonte falhou?": acrescenta aviso no relatório em vez de omitir em silêncio.

### 9. Persistência e rastreabilidade
Página no Notion (registro oficial para o cliente), tabela `status_semanal` (série histórica para gráficos) e `execucoes_log`.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Uma fonte falha | Continue on error; relatório sai parcial com aviso "dados do GitHub indisponíveis" |
| Gemini falha | Relatório só com números e listas, sem resumo |
| Notion recusa (limite de blocos) | Workspace de um único membro evita o limite; se falhar, o e-mail leva o conteúdo completo |
| Resend recusa (sem domínio verificado) | Em teste, enviar só para o e-mail da conta; error output registra |
| Semana sem atividade | Relatório curto "sem entregas" em vez de erro |

### 11. Credenciais, segurança e LGPD
Token do GitHub somente leitura; chave da Resend em credencial Header Auth. O relatório não traz dados pessoais além dos nomes da equipe. A IA recebe títulos de tarefas: evitar títulos com dados de cliente.

### 12. Reaproveitamento do trabalho anterior
OAuth do Google (Calendar). O README-exemplo do Zas Organizer já descrevia um resumo semanal; aqui ele vira workflow n8n.

### 13. Como testar
1. Criar tarefas concluídas e vencidas, eventos e um PR no repositório de teste; executar manualmente.
2. Revogar o token do GitHub: relatório parcial com aviso.
3. Semana vazia: relatório curto.

### 14. Evidências e roteiro do pitch
Prints: página no Notion, e-mail recebido, canvas com as três fontes em paralelo, tabela de métricas. Pitch: "duas horas de relatório viram um e-mail pronto às 16h".

### 15. Complexidade estimada
**Média.** Cerca de 15 nós; atenção ao Merge de três fontes.

---

## Fluxo 14 — Central de erros e observabilidade das automações

**Contexto:** operações de TI · **LLM:** Gemini 3.8 Flash (reserva Groq) · **Padrões:** P1, P3, P5, P6, P7, P8 (é o próprio P2)

### 1. Processo e problema
Uma empresa com vários workflows n8n em produção só descobre falhas quando um usuário reclama. Erros repetidos geram dezenas de alertas iguais, e ninguém sabe dizer quais automações falham mais nem por quê.

### 2. Fluxo atual e oportunidades
- **Hoje:** olhar a aba *Executions* de vez em quando; sem alerta; sem histórico consolidado.
- **Oportunidades:** um Error Workflow único para todos os fluxos, com classificação da causa, agrupamento de erros repetidos, alerta só na primeira ocorrência, relatório diário com análise de causa escrita pela IA e série histórica de falhas.

### 3. Arquitetura
```mermaid
flowchart LR
  subgraph A["Workflow A: tratador de erros"]
    ET["Error Trigger"] --> NE["Normalizar erro"]
    NE --> CL["Code: classificar causa"]
    CL --> HS["Crypto: assinatura do erro"]
    HS --> UP["Postgres: upsert incidente"]
    UP --> PR{"Primeira na última hora?"}
    PR -- não --> FIM["Só contabiliza"]
    PR -- sim --> SV{"Severidade"}
    SV -- alta --> TG["Telegram"]
    SV -- média ou baixa --> DC["Discord"]
  end
  subgraph B["Workflow B: relatório diário"]
    S["Schedule 08:00"] --> Q["Postgres: incidentes 24h"]
    S --> EX["n8n API: execuções com erro"]
    Q --> MG["Merge"]
    EX --> MG
    MG --> IA["Análise de causa (Gemini)"]
    IA --> RD["Discord: relatório"]
    RD --> SR["Postgres: relatório"]
  end
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Telegram | Alerta imediato de severidade alta | Telegram API |
| Discord | Alertas médios e relatório diário | Discord Webhook |
| Google Gemini | Análise de causa e recomendações | Google Gemini (PaLM) API (projeto com faturamento) |
| API do n8n | Lista de execuções com erro e nome dos workflows | n8n API (reaproveitada) |
| PostgreSQL | Tabelas `incidentes` e `relatorios_erros` | Postgres |

### 5. Função da IA
No relatório diário, recebe a lista agregada de incidentes (workflow, nó, causa, mensagem sem dados sensíveis, contagem) e devolve `{ "resumo": "...", "principais_causas": [{ "causa": "...", "workflows": ["..."], "acao_sugerida": "..." }], "tendencia": "melhorou|piorou|estavel" }`. A classificação imediata do erro é por regra (rápida e sem custo); a IA só entra no relatório.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| A1 | Erro em workflow | Error Trigger | Configurado como *Error workflow* em todos os demais fluxos |
| A2 | Normalizar | Edit Fields | `workflow`, `no`, `mensagem`, `execution_id`, `url_execucao`, `modo` |
| A3 | Classificar causa | Code | Regex sobre a mensagem: `401/403` → credencial (alta); `429` → limite (baixa); `ETIMEDOUT/ECONNREFUSED/5xx` → indisponibilidade (média); validação → dados (média) |
| A4 | Assinatura | Crypto | SHA-256 de `workflow + no + mensagem sem números` |
| A5 | Upsert incidente | Postgres (Insert or Update) | Chave `assinatura`; `ocorrencias + 1`; `ultima_em = now()` |
| A6 | Primeira na hora? | If | `primeira_em` ou `ultimo_alerta_em` há mais de 60 min |
| A7 | Severidade | Switch | `alta`, `media`, `baixa` |
| A8 | Alerta alto | Telegram (Send Message) | Workflow, nó, causa, link da execução |
| A9 | Alerta médio | Discord (webhook) | Mesmo conteúdo |
| A10 | Marcar alertado | Postgres (Update) | `ultimo_alerta_em = now()` |
| B1 | Todo dia 08:00 | Schedule Trigger | |
| B2 | Incidentes 24h | Postgres (Execute Query) | Agrupa por workflow e causa |
| B3 | Execuções com erro | n8n (Execution → Get Many, status `error`) | Últimas 24 h |
| B4 | Juntar | Merge | Combina contagens |
| B5 | Sem erros? | If | Se zero, envia "24 h sem falhas" e encerra |
| B6 | Análise de causa | Basic LLM Chain + Google Gemini Chat Model + Structured Output Parser | `gemini-3.8-flash`, temperatura 0.2; reserva Groq (mensagens já sem segredos) |
| B7 | Relatório | Discord (webhook) | Embeds por causa |
| B8 | Guardar | Postgres (Insert) | `relatorios_erros` |

### 7. Manipulação de dados e expressões
- Dados do Error Trigger: `{{ $json.workflow.name }}`, `{{ $json.execution.lastNodeExecuted }}`, `{{ $json.execution.error.message }}`, `{{ $json.execution.url }}`.
- Mensagem sem números variáveis antes do hash: `{{ $json.mensagem.replace(/\d+/g, '#') }}`.
- Remoção de possíveis segredos da mensagem (Code): regex para `Bearer \S+`, `key=\S+`, e-mails.
- Consulta agregada: `select workflow, causa, sum(ocorrencias) ... group by 1, 2`.

### 8. Regras condicionais
- **If "Primeira na última hora?"** (antispam de alertas), **Switch "Severidade"**, **If "Sem erros?"** no relatório.

### 9. Persistência e rastreabilidade
`incidentes` (um registro por tipo de erro, com contagem e datas), `relatorios_erros` (um por dia) e os links das execuções. É a camada de rastreabilidade de todos os outros fluxos.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Postgres fora (o próprio log) | Error output envia o erro direto ao Telegram, sem agrupamento |
| Telegram fora | Fallback para o Discord |
| Gemini e reserva falham | Relatório só com a tabela de contagens. Erros 402 (saldo) e 429 do próprio Gemini entram como incidentes de severidade alta |
| Erro dentro do próprio Error Workflow | O n8n não chama o Error Workflow recursivamente; por isso cada nó externo tem error output próprio |
| Rajada de erros iguais | Agrupados pela assinatura; um alerta por hora |

### 11. Credenciais, segurança e LGPD
Mensagens de erro podem conter dados de entrada: o Code remove tokens e e-mails antes de gravar ou enviar à IA. API key do n8n com escopo de leitura de execuções (quando disponível) e guardada em credencial.

### 12. Reaproveitamento do trabalho anterior
Credencial n8nApi e os scripts `listar-execucoes.ts`, `detalhe-execucao.ts` e `erro-detalhado.ts` (mesma lógica de leitura de execuções, agora em nós).

### 13. Como testar
1. Criar um workflow de teste que chama uma URL inexistente e apontá-lo para o Error Workflow: alerta médio.
2. Executar o mesmo erro 5 vezes: um alerta e `ocorrencias = 5`.
3. Usar uma credencial inválida: alerta alto no Telegram.
4. Executar o workflow B manualmente: relatório com análise.

### 14. Evidências e roteiro do pitch
Prints: alerta no Telegram, relatório no Discord, tabela `incidentes` com contagens, configuração *Error workflow* nos outros fluxos. Pitch: quebrar um fluxo ao vivo e mostrar o alerta chegando.

### 15. Complexidade estimada
**Média.** Dois workflows com cerca de 10 e 8 nós. Também serve como complemento de qualquer outro fluxo deste documento.

---

## Fluxo 15 — Triagem de currículos com análise às cegas

**Contexto:** recursos humanos · **LLM:** Gemini 3.8 Flash, nível pago (dados pessoais; sem reserva fora do Gemini) · **Padrões:** P1, P2, P3, P4, P5, P6, P7, P8

### 1. Processo e problema
O RH abre uma vaga e recebe dezenas de currículos por e-mail. A recrutadora lê todos, compara com os requisitos e responde aos candidatos. A leitura é lenta, os critérios variam conforme o cansaço e muitos candidatos nunca recebem retorno.

### 2. Fluxo atual e oportunidades
- **Hoje:** e-mail com PDF → leitura → planilha → resposta (quando dá tempo).
- **Oportunidades:** extrair o texto do PDF, estruturar os dados, comparar com os requisitos da vaga **sem nome, idade, gênero ou foto** (reduz viés), registrar no banco de talentos, confirmar recebimento a todos e deixar a decisão de entrevistar com a recrutadora.

### 3. Arquitetura
```mermaid
flowchart LR
  T["Gmail Trigger: rótulo vagas"] --> AN{"Tem PDF?"}
  AN -- não --> R1["Gmail: pedir PDF"]
  AN -- sim --> EX["Extract from File"]
  EX --> TX{"Texto extraído?"}
  TX -- não --> MAN["Airtable: revisão manual"]
  TX -- sim --> VG["Airtable: requisitos da vaga"]
  VG --> IE["Information Extractor (Gemini)"]
  IE --> AN2["Code: anonimizar"]
  AN2 --> AV["Avaliar aderência (Gemini)"]
  AV --> AT["Airtable: candidato"]
  AT --> SW{"Aderência"}
  SW -- alta --> AP["Gmail: recrutadora aprova entrevista?"]
  AP -- sim --> CA["Calendar: entrevista"]
  SW -- média ou baixa --> BT["Banco de talentos"]
  CA --> RC["Gmail: confirmação ao candidato"]
  BT --> RC
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Gmail | Entrada dos currículos, aprovação da recrutadora, resposta ao candidato | Gmail OAuth2 (reaproveitada) |
| Airtable | Tabelas `Vagas` e `Candidatos` | Airtable Personal Access Token |
| Google Gemini | Extração estruturada e avaliação | Google Gemini (PaLM) API (projeto com faturamento) |
| Google Calendar | Entrevista com o candidato | Google Calendar OAuth2 |
| PostgreSQL | Log | Postgres |

### 5. Função da IA
Duas etapas locais. (1) **Information Extractor** com schema `{ nome, email, cidade, anos_experiencia, habilidades[], formacao, idiomas[], ultimas_funcoes[] }`. (2) Depois que o Code remove nome, e-mail, cidade e qualquer menção a idade ou gênero, um **Basic LLM Chain** compara com os requisitos da vaga e devolve `{ "aderencia": 0-100, "atendidos": [], "faltantes": [], "justificativa": "..." }`. A IA **não reprova ninguém**: notas baixas vão para o banco de talentos e a recrutadora pode revisar.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Currículo recebido | Gmail Trigger | Filtro `label:vagas has:attachment`; Download Attachments ligado |
| 2 | Tem PDF? | If | Algum binário com `mimeType = application/pdf` |
| 3 | Pedir PDF | Gmail (Reply) | Mensagem padrão |
| 4 | Código da vaga | Edit Fields | Extrai `VAGA-123` do assunto; sem código → vaga "geral" |
| 5 | Extrair texto | Extract from File (PDF) | Campo binário do anexo |
| 6 | Texto extraído? | If | Texto com 300+ caracteres (PDF escaneado não tem texto) |
| 7 | Requisitos da vaga | Airtable (Search) | Tabela `Vagas`, filtro pelo código |
| 8 | Estruturar | Information Extractor + Google Gemini Chat Model | `gemini-3.8-flash`; schema acima |
| 9 | Hash | Crypto | SHA-256 do e-mail + código da vaga (duplicidade) |
| 10 | Já se candidatou? | Airtable (Search) + If | Atualiza em vez de duplicar |
| 11 | Anonimizar | Code | Remove identificadores do texto usado na avaliação |
| 12 | Avaliar aderência | Basic LLM Chain + Google Gemini Chat Model + Structured Output Parser | `gemini-3.8-flash`, temperatura 0 |
| 13 | Registrar candidato | Airtable (Create/Update) | Dados estruturados, nota, justificativa, consentimento, data de expiração |
| 14 | Aderência | Switch | `alta` (≥ 75), `media` (40 a 74), `baixa` (< 40) |
| 15 | Aprovar entrevista? | Gmail (Send and Wait for Response) | Para a recrutadora; resumo anônimo + nota |
| 16 | Agendar | Google Calendar (Create Event) | Evento provisório com a recrutadora e o candidato |
| 17 | Confirmar ao candidato | Gmail (Reply) | Texto por status (entrevista ou "currículo recebido, banco de talentos") |
| 18 | Log | Postgres (Insert) | `execucoes_log` sem dados pessoais |

### 7. Manipulação de dados e expressões
- Código da vaga: `{{ ($json.subject.match(/VAGA-\d+/) ?? ['GERAL'])[0] }}`.
- Requisitos como array JSON vindo do Airtable: `{{ $json.fields.requisitos.split(';').map(r => r.trim()) }}`.
- Anonimização (Code): remove `nome`, `email`, telefone por regex `\(?\d{2}\)?\s?\d{4,5}-?\d{4}` e palavras de uma lista (idade, sexo, estado civil, data de nascimento).
- Data de expiração do dado: `{{ $now.plus({ months: 6 }).toISODate() }}`.

### 8. Regras condicionais
- **If "Tem PDF?"**, **If "Texto extraído?"**, **If "Já se candidatou?"**, **Switch "Aderência"**, decisão humana na aprovação.

### 9. Persistência e rastreabilidade
Tabela `Candidatos` no Airtable (com vaga, nota, justificativa e decisor), log no Postgres com hash do candidato em vez de nome, e-mails no Gmail.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| PDF escaneado sem texto | Registro com status `revisao_manual` e confirmação ao candidato |
| Gemini indisponível ou saldo esgotado | Retry 3×; modelo de reserva Flash-Lite; se falhar, error output → `revisao_manual` |
| JSON fora do schema | Retry 1×; depois `revisao_manual` |
| Vaga inexistente | Usa requisitos da vaga "geral" e marca para revisão |
| Airtable sem cota (1.000 chamadas/mês) | Grava no Postgres e alerta o RH |

### 11. Credenciais, segurança e LGPD
Currículo é dado pessoal: o Gemini usado é o do nível pago, que não usa os dados para melhorar produtos; a avaliação recebe o texto já anonimizado; não há reserva em outro provedor; aviso de tratamento na página da vaga, retenção de 6 meses com um Schedule que apaga os vencidos, acesso ao Airtable só para o RH, log sem nome nem e-mail. Decisão sobre o candidato sempre humana (art. 20 da LGPD trata de revisão de decisões automatizadas). Se a instituição exigir que currículos não saiam da empresa, o Ollama local substitui o Gemini sem mudar o restante do fluxo.

### 12. Reaproveitamento do trabalho anterior
Credencial Gmail e o padrão de aprovação humana. O Send and Wait substitui a página de aprovação do gestor usada no fluxo de Férias.

### 13. Como testar
1. Enviar 3 currículos fictícios (um aderente, um médio, um fora do perfil) com `[VAGA-1]` no assunto.
2. Enviar e-mail sem anexo: pedido de PDF.
3. Enviar PDF só com imagem: revisão manual.
4. Reenviar o mesmo currículo: atualização, não duplicação.

### 14. Evidências e roteiro do pitch
Prints: tabela de candidatos, e-mail de aprovação para a recrutadora (sem nome do candidato), evento no Calendar, resposta ao candidato. Pitch: destacar a análise às cegas e a decisão humana.

### 15. Complexidade estimada
**Alta.** Cerca de 18 nós, binários de anexo e dois passos de IA.

---

## Fluxo 16 — Documentação e backup automático de workflows no GitHub

**Contexto:** governança de automação · **LLM:** Gemini 3.8 Flash (reserva Groq) · **Padrões:** P1, P2, P3, P5, P6, P7, P8

### 1. Processo e problema
Uma equipe que mantém dezenas de workflows n8n não tem histórico de versões nem documentação. Quando alguém altera um fluxo e ele quebra, ninguém sabe o que mudou, e explicar um fluxo a um novo integrante exige abrir o canvas nó por nó.

### 2. Fluxo atual e oportunidades
- **Hoje:** exportação manual ocasional; documentação inexistente ou desatualizada.
- **Oportunidades:** exportar só o que mudou, verificar segredos antes de versionar, gerar a documentação de cada fluxo com IA, fazer commit no GitHub e avisar a equipe.

### 3. Arquitetura
```mermaid
flowchart LR
  S["Schedule 02:00"] --> N8["n8n API: workflows"]
  N8 --> SA["Code: sanitizar"]
  SA --> HS["Crypto: hash do conteúdo"]
  HS --> CP["Postgres: último hash"]
  CP --> MU["Filter: mudou"]
  MU --> TEM{"Há mudanças?"}
  TEM -- não --> LG0["Log: sem mudanças"]
  TEM -- sim --> SG{"Contém segredo?"}
  SG -- sim --> AL["Telegram: bloqueado"]
  SG -- não --> IA["Documentar (Gemini)"]
  IA --> GJ["GitHub: JSON"]
  GJ --> GD["GitHub: Markdown"]
  GD --> UP["Postgres: novo hash"]
  UP --> DC["Discord: resumo"]
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| API do n8n | Lista e conteúdo dos workflows | n8n API (reaproveitada) |
| GitHub | Repositório de backup e documentação | GitHub API (token fine-grained, um repositório, Contents read/write) |
| Google Gemini | Documentação em Markdown | Google Gemini (PaLM) API (projeto com faturamento) |
| Discord | Resumo das mudanças | Discord Webhook |
| Telegram | Alerta de segredo encontrado | Telegram API |
| PostgreSQL | Hash da última versão de cada workflow e log | Postgres |

### 5. Função da IA
Recebe uma versão reduzida do workflow (nome, gatilho, lista de nós com tipo e nome, conexões, sem parâmetros) e a lista de nós alterados desde a última versão. Devolve Markdown com objetivo, gatilho, etapas, integrações, pontos de falha e "o que mudou". A versão reduzida economiza tokens, cabe também no limite de 8K tokens/minuto do Groq usado como reserva e não expõe configurações.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Todo dia 02:00 | Schedule Trigger | |
| 2 | Workflows | n8n (Workflow → Get Many) | Credencial n8nApi; inclui arquivados = não |
| 3 | Sanitizar | Code | Remove `pinData`, `staticData`, IDs de credencial (mantém o nome), ordena chaves |
| 4 | Hash | Crypto | SHA-256 do JSON sanitizado |
| 5 | Último hash | Postgres (Select) | Tabela `workflows_versao` |
| 6 | Mudou | Filter | Hash diferente ou workflow novo |
| 7 | Há mudanças? | If | Quantidade maior que zero |
| 8 | Procurar segredos | Code | Regex: `sk-`, `ghp_`, `github_pat_`, `AIza`, `Bearer `, `-----BEGIN` |
| 9 | Contém segredo? | If | Encontrou padrão → não versiona |
| 10 | Alerta | Telegram (Send Message) | Workflow e padrão encontrado (sem mostrar o valor) |
| 11 | Versão reduzida | Code | Nós (nome, tipo), conexões, diferenças em relação à versão anterior |
| 12 | Documentar | Basic LLM Chain + Google Gemini Chat Model | `gemini-3.8-flash`; saída Markdown; Retry 3×; reserva Groq |
| 13 | Salvar JSON | GitHub (File → Create ou Edit) | `workflows/{{ id }}.json`; mensagem de commit com o nome |
| 14 | Salvar documentação | GitHub (File → Create ou Edit) | `docs/{{ id }}.md` |
| 15 | Novo hash | Postgres (Upsert) | `workflows_versao` |
| 16 | Resumo | Aggregate → Discord (webhook) | Lista de workflows alterados com link do commit |
| 17 | Log | Postgres (Insert) | `execucoes_log` |

### 7. Manipulação de dados e expressões
- Ordenação de chaves para hash estável (Code): `JSON.stringify(obj, Object.keys(obj).sort())` recursivo.
- Diferenças de nós: conjunto de nomes da versão atual menos o da anterior (guardada no Postgres como JSON).
- Mensagem de commit: `{{ 'backup: ' + $json.name + ' (' + $now.toFormat('yyyy-MM-dd') + ')' }}`.
- Nome de arquivo seguro: `{{ $json.id + '.json' }}` (evita acentos e espaços).

### 8. Regras condicionais
- **Filter "Mudou"**, **If "Há mudanças?"**, **If "Contém segredo?"**.
- **If** "arquivo já existe no GitHub?": escolhe Create ou Edit (a edição exige o `sha` atual do arquivo).

### 9. Persistência e rastreabilidade
O histórico de commits é o versionamento; a tabela `workflows_versao` guarda o último hash e a lista de nós; `execucoes_log` registra cada rodada.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| API do n8n indisponível | Retry; Error Workflow |
| Gemini e reserva falham | Commit do JSON segue; documentação marcada "pendente" e refeita na próxima rodada |
| GitHub 409 (sha desatualizado) | Lê o sha atual e tenta de novo uma vez |
| Segredo encontrado | Bloqueia o commit daquele workflow e alerta; os demais seguem |
| Limite de criação de conteúdo do GitHub (80/min) | Loop Over Items em lotes de 10 com Wait de 10 s |

### 11. Credenciais, segurança e LGPD
Exportações do n8n não trazem o valor das credenciais, mas podem trazer dados fixos em parâmetros ou `pinData`: por isso a sanitização e a busca de segredos. Repositório privado. Token com escopo de um único repositório. A IA não recebe parâmetros.

### 12. Reaproveitamento do trabalho anterior
É a automação dos scripts `exportar-api.ts` e `verificar-restauracao.ts` e do `manifesto.json` do trabalho anterior, com a mesma credencial n8nApi.

### 13. Como testar
1. Executar com 3 workflows: primeiro commit de todos.
2. Alterar um workflow e executar: só ele é versionado, com "o que mudou".
3. Colar `sk-teste123` num parâmetro: commit bloqueado e alerta.
4. Executar sem mudanças: log "sem mudanças".

### 14. Evidências e roteiro do pitch
Prints: histórico de commits, arquivo `docs/*.md` renderizado no GitHub, alerta de segredo, mensagem no Discord. Pitch: "cada alteração vira um commit documentado".

### 15. Complexidade estimada
**Média.** Cerca de 17 nós.

---

## Fluxo 17 — Inscrição, check-in e certificado de evento com análise de feedback

**Contexto:** educação e eventos · **LLM:** Gemini 3.5 Flash-Lite · **Padrões:** P1, P2, P3, P4, P5, P6, P7, P8

### 1. Processo e problema
Uma instituição organiza workshops mensais. A equipe recebe inscrições por formulário, confere a lista de presença em papel, digita nomes num modelo de certificado, exporta PDF um a um e envia por e-mail. A pesquisa de satisfação é lida por alto e não vira melhoria.

### 2. Fluxo atual e oportunidades
- **Hoje:** inscrição → planilha → lista em papel → certificados à mão → e-mails individuais → comentários sem análise.
- **Oportunidades:** inscrição com código único, check-in digital com palavra-chave mostrada no evento, certificado gerado só para presentes após a avaliação, página pública de validação do certificado e relatório de feedback com IA.

### 3. Arquitetura
```mermaid
flowchart LR
  subgraph I["Inscrição"]
    F1["Form: inscrição"] --> V1{"Válida e sem duplicidade?"}
    V1 -- sim --> S1["Supabase: participante + código"]
    S1 --> B1["Brevo: confirmação"]
  end
  subgraph C["Check-in e avaliação"]
    F2["Form: código + palavra-chave + avaliação"] --> V2{"Código e palavra corretos?"}
    V2 -- sim --> S2["Supabase: presença + avaliação"]
    S2 --> IA["Sentimento e temas (Gemini)"]
    IA --> D1["Drive: copiar modelo"]
    D1 --> D2["Docs: preencher nome e código"]
    D2 --> D3["Drive: exportar PDF"]
    D3 --> B2["Brevo: link do certificado"]
  end
  subgraph R["Validação e relatório"]
    W["Webhook GET /certificado"] --> S3["Supabase: busca código"]
    S3 --> RW["Respond: válido ou inválido"]
    SC["Schedule pós-evento"] --> AG["Aggregate avaliações"]
    AG --> IA2["Relatório (Gemini)"]
    IA2 --> B3["Brevo: organizador"]
  end
```

### 4. Sistemas integrados
| Sistema | Função | Credencial n8n |
|---|---|---|
| Supabase | Participantes, presenças, avaliações, certificados | Supabase API |
| Google Drive | Cópia do modelo e PDF final | Google Drive OAuth2 |
| Google Docs | Preenchimento do certificado (Replace Text) | Google Docs OAuth2 |
| Brevo | Confirmação, certificado e relatório | Brevo API |
| Google Gemini | Sentimento e temas de cada avaliação; relatório final | Google Gemini (PaLM) API |

### 5. Função da IA
(1) Por avaliação: `{ "sentimento": "positivo|neutro|negativo", "temas": ["conteúdo","tempo","local"], "sugestao": "..." }`, sem enviar nome nem e-mail. (2) No fim do evento, com todas as avaliações agregadas: relatório com pontos fortes, problemas recorrentes e três ações para o próximo evento.

### 6. Passo a passo nó a nó
| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| I1 | Inscrição | n8n Form Trigger | Nome completo, e-mail, evento, consentimento |
| I2 | Válida e sem duplicidade? | If + Supabase (Get Many) | E-mail válido; `email + evento` inexistente |
| I3 | Gerar código | Code | 6 caracteres sem ambiguidades (sem 0/O, 1/I) |
| I4 | Gravar | Supabase (Create Row) | `participantes` |
| I5 | Confirmar | Brevo (Send Email) | Código e orientação para o check-in |
| C1 | Check-in e avaliação | n8n Form Trigger | Código, palavra-chave do telão, nota 1 a 5, comentário |
| C2 | Conferir | Supabase (Get Many) + If | Código existe, palavra-chave do evento confere, ainda sem presença |
| C3 | Registrar | Supabase (Update Row) | `presente = true`, nota, comentário |
| C4 | Analisar comentário | Basic LLM Chain + Gemini + Structured Output Parser | Só o comentário |
| C5 | Copiar modelo | Google Drive (Copy File) | Modelo "Certificado" |
| C6 | Preencher | Google Docs (Update → Replace Text) | `{{nome}}`, `{{evento}}`, `{{data}}`, `{{carga}}`, `{{codigo}}` |
| C7 | Exportar PDF | Google Drive (Download, converter Google Docs para PDF) | Binário PDF |
| C8 | Guardar PDF | Google Drive (Upload) + Share | Pasta do evento; link "qualquer pessoa com o link" |
| C9 | Enviar | Brevo (Send Email) | Link do certificado e da página de validação |
| C10 | Apagar cópia | Google Drive (Delete) | Remove o Docs intermediário |
| R1 | Validar certificado | Webhook (GET `/certificado`) | Parâmetro `codigo` |
| R2 | Buscar | Supabase (Get Many) + If | Presente e certificado emitido |
| R3 | Responder | Respond to Webhook | HTML "Certificado válido: nome, evento, data" ou 404 |
| R4 | Fim do evento | Schedule Trigger | Dia seguinte, 09:00 |
| R5 | Avaliações | Supabase (Get Many) → Aggregate | Notas, sentimentos, temas, comentários |
| R6 | Relatório | Basic LLM Chain + Gemini | Markdown |
| R7 | Enviar relatório | Brevo (Send Email) | Organizador |
| — | Log | Postgres ou Supabase (Insert) | `execucoes_log` em cada ramo |

### 7. Manipulação de dados e expressões
- Código: `Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('')`.
- Nome com iniciais maiúsculas: `{{ $json.nome.toLowerCase().replace(/(^|\s)\S/g, s => s.toUpperCase()) }}`.
- Comparação de palavra-chave sem acento e caixa: `{{ $json.palavra.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() }}`.
- Média das notas: `{{ ($json.notas.reduce((a, b) => a + b, 0) / $json.notas.length).toFixed(1) }}`.

### 8. Regras condicionais
- **If "Válida e sem duplicidade?"**, **If "Código e palavra corretos?"**, **If** de certificado válido na página pública e **Filter** de presentes no relatório.

### 9. Persistência e rastreabilidade
Tabelas `participantes` e `certificados` no Supabase (com link do PDF e data de emissão), PDFs no Drive, página de validação pública e `execucoes_log`.

### 10. Tratamento de erros e exceções
| Situação | Resposta |
|---|---|
| Palavra-chave errada | Página de erro; após 3 tentativas o código é bloqueado para revisão |
| Gemini falha na análise | Avaliação gravada sem sentimento; o relatório final processa as pendentes |
| Docs ou Drive falham | Retry; certificado com status `pendente`; reprocessamento agendado |
| Brevo recusa e-mail | Status `email_falhou` e reenvio manual pelo organizador |
| Supabase pausado por inatividade | Reativar antes do evento (limitação do plano Free) |

### 11. Credenciais, segurança e LGPD
Consentimento na inscrição. Página de validação mostra só nome, evento e data. A IA recebe só o comentário. O link do certificado é público apenas para quem tem o link. Supabase com RLS e chave de serviço apenas no n8n.

### 12. Reaproveitamento do trabalho anterior
OAuth do Google (adicionar escopos de Drive e Docs), padrão de formulário com páginas de erro e de conclusão do fluxo de Férias.

### 13. Como testar
1. Inscrever três pessoas; tentar inscrever a mesma duas vezes.
2. Fazer check-in com palavra certa e errada.
3. Conferir PDF, e-mail e a página `/certificado?codigo=...`.
4. Consultar um código inexistente: 404.
5. Executar o relatório manualmente.

### 14. Evidências e roteiro do pitch
Prints: formulários, certificado em PDF, página de validação, tabela no Supabase, relatório de feedback. Pitch: o ciclo completo de um participante em menos de um minuto.

### 15. Complexidade estimada
**Alta.** Três ramos (cerca de 25 nós no total), com binário de PDF e webhook público.

---

# **7. Índice comparativo dos fluxos**

Tabela para comparar as sugestões. Não é uma recomendação.

| # | Fluxo | Contexto | Trigger | Integrações externas principais | LLM | Complexidade |
|---|---|---|---|---|---|---|
| 1 | Triagem de e-mails de suporte | Atendimento | Gmail Trigger | Gmail, Notion, Telegram, Postgres | Gemini Flash-Lite | Média |
| 2 | Assistente acadêmico no Telegram | Educação | Telegram Trigger | Telegram, Google Docs, Google Sheets, BrasilAPI, Postgres | Gemini 3.8 Flash | Média |
| 3 | Curadoria diária de notícias | Marketing | Schedule | RSS, Discord, Google Sheets, Postgres | Gemini Flash-Lite | Baixa a média |
| 4 | Onboarding de colaborador | RH | Form | Drive, Calendar, Todoist, Brevo, BrasilAPI, Postgres | Gemini Flash-Lite | Média a alta |
| 5 | Cadastro de fornecedor | Compras | Form | BrasilAPI, ViaCEP, Supabase, Gmail, Brevo | Gemini Flash-Lite | Média |
| 6 | Reembolso com nota fiscal | Financeiro | Form | Gemini (imagem), BrasilAPI, Telegram, Drive, Sheets, Gmail | Gemini 3.8 Flash | Média a alta |
| 7 | Triagem de reclamações v2 | Atendimento | Form | Trello, Supabase, Discord, Gmail | Gemini 3.8 Flash | Média |
| 8 | Agendamento por chat | Vendas | Telegram Trigger | Telegram, Calendar, Redis, Postgres | Gemini 3.8 Flash | Média |
| 9 | Triagem de issues do GitHub | Software | GitHub Trigger | GitHub, Discord, Supabase | Gemini Flash-Lite | Média |
| 10 | Briefing de visitas e clima | Operações de campo | Schedule | Calendar, Open-Meteo, Telegram, Postgres | Gemini Flash-Lite | Média |
| 11 | Qualificação de leads B2B | Vendas | Webhook | BrasilAPI, Airtable, Brevo, Telegram | Gemini Flash-Lite | Média a alta |
| 12 | Reposição de estoque | Operações | Schedule | Baserow, Gmail, Postgres | Gemini Flash-Lite | Média |
| 13 | Relatório semanal de status | Gestão | Schedule | Todoist, Calendar, GitHub, Notion, Resend (HTTP) | Gemini Flash-Lite | Média |
| 14 | Central de erros | TI | Error Trigger + Schedule | Telegram, Discord, API do n8n, Postgres | Gemini 3.8 Flash | Média |
| 15 | Triagem de currículos | RH | Gmail Trigger | Gmail, Airtable, Calendar, Postgres | Gemini 3.8 Flash | Alta |
| 16 | Backup e documentação de workflows | Governança | Schedule | API do n8n, GitHub, Discord, Telegram | Gemini 3.8 Flash | Média |
| 17 | Evento com certificado | Educação | Form + Webhook + Schedule | Supabase, Drive, Docs, Brevo | Gemini Flash-Lite | Alta |

**Distribuição de LLM:** todos os 17 fluxos usam o Gemini da conta com faturamento. Gemini 3.5 Flash-Lite em 10 (1, 3, 4, 5, 9, 10, 11, 12, 13, 17) e Gemini 3.8 Flash em 7 (2, 6, 7, 8, 14, 15, 16). O Groq gratuito é reserva só nos fluxos sem dados pessoais.

## 7.1 Aderência aos itens obrigatórios da Parte Prática

Todos os fluxos foram desenhados para cobrir os dez itens da Parte Prática. A tabela mostra onde cada item aparece.

| Item obrigatório | Como cada fluxo atende |
|---|---|
| Trigger | Coluna "Trigger" do índice |
| Múltiplas etapas | Seção 6 de cada fluxo (11 a 25 nós) |
| Dois ou mais sistemas externos | Coluna "Integrações externas principais" (de 3 a 6 por fluxo) |
| Manipulação de dados | Seção 7 (expressões, Code, Aggregate, Split Out, Merge) |
| Regras condicionais | Seção 8 (If, Switch, Filter) |
| IA em pelo menos uma etapa | Seção 5 e coluna "LLM" |
| Persistência ou registro | Seção 9 e padrão P1 |
| Tratamento de erros | Seção 10 e padrões P2, P3 |
| Evidência da execução | Seção 14 e padrão P8 |
| Credenciais seguras | Seção 11 e padrão P6 |
