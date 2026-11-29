UniFECAF
GRADUAÇÃO IA E AUTOMAÇÃO DIGITAL

ROBERT FERNANDO SCHWEPPE

# **Plano de Implementação dos Fluxos n8n**

**Disciplina:** Automação de Processos e Workflows
**Base:** `assets/trabalho/PLANEJAMENTO-FLUXOS.md` (sugestões 1, 6, 7 e 14) e o pedido de uma agenda de voluntariado para a instituição.
**Data:** 07/11/2026
**Status:** aprovado em 07/11/2026; implementação concluída em 08/11/2026 (sem execução real). Pendentes: chaves, publicação e testes (ver seção 10 e `CONFIGURACAO.md`).

---

# **Sumário**

1. [Escopo](#1-escopo)
2. [Decisões para aprovar](#2-decisões-para-aprovar)
3. [Arquitetura geral](#3-arquitetura-geral)
4. [Cópia e adaptação do trabalho anterior](#4-cópia-e-adaptação-do-trabalho-anterior)
5. [Convenções de implementação](#5-convenções-de-implementação)
6. [Agenda Voluntária: desenho dos novos fluxos](#6-agenda-voluntária-desenho-dos-novos-fluxos)
7. [Ondas de implementação](#7-ondas-de-implementação)
8. [Protocolo de retomada](#8-protocolo-de-retomada)
9. [Riscos](#9-riscos)
10. [Registro de execução](#10-registro-de-execução)

---

# **1. Escopo**

## 1.1 Fluxos a implementar

| Código | Workflow no n8n | Origem | Gatilho |
|---|---|---|---|
| F01 | `[F01] Triagem de e-mails de suporte` | Planejamento, fluxo 1 | Gmail Trigger |
| F06 | `[F06] Reembolso com leitura de nota fiscal` | Planejamento, fluxo 6 | Form |
| F07 | `[F07] Triagem de reclamações v2` | Planejamento, fluxo 7 (evolução do trabalho anterior) | Form |
| F07-SLA | `[F07-SLA] Alerta de SLA do N2` | Planejamento, fluxo 7 | Schedule |
| F14-A | `[F14-A] Central de erros` | Planejamento, fluxo 14 | Error Trigger |
| F14-B | `[F14-B] Relatório diário de erros` | Planejamento, fluxo 14 | Schedule |
| SUB-LOG | `[SUB] Registrar log` | Novo (apoio) | Execute Workflow Trigger |
| AV-1 | `[AV-1] Voluntário: cadastrar atividade` | Novo | Form |
| AV-1R | `[AV-1R] Coordenação: revisar atividade` | Novo (apoio) | Execute Workflow Trigger |
| AV-2 | `[AV-2] Aluno: inscrição em atividade` | Novo | Form |
| AV-3 | `[AV-3] Voluntário: encerrar turma e certificado` | Novo | Form |
| AV-4 | `[AV-4] Rotina diária da agenda` | Novo | Schedule |

Fora do escopo: o Meta-Fluxo (Núcleo Gerador e Criador) e o fluxo de Férias do trabalho anterior, que só servem de referência de padrão.

## 1.2 Itens obrigatórios do enunciado

Cada workflow principal (F01, F06, F07, F14, AV-1, AV-2, AV-3) precisa ter trigger, várias etapas, ao menos dois serviços externos, manipulação de JSON, condicionais, IA, persistência, tratamento de erros, evidência de execução e credenciais seguras. A tabela da seção 7 de cada onda indica onde cada item aparece.

## 1.3 O que já está decidido

- **LLM:** Gemini via chave do AI Studio num projeto com faturamento (`gemini-3.5-flash-lite` e `gemini-3.8-flash`, conforme a seção 3.7.3 do planejamento). Groq gratuito como reserva só em fluxos sem dados pessoais.
- **Formulários:** n8n Form Trigger e Form, com páginas definidas em JSON quando as opções forem dinâmicas.
- **Google Apps Script** na Agenda Voluntária, para escritas atômicas na planilha e geração do certificado em PDF.
- **Nenhum fluxo escolhido exige URL pública:** o Gmail Trigger é por polling, os formulários abrem em `localhost` e as aprovações (Telegram e Gmail "Send and Wait") são clicadas no mesmo computador. ngrok não é necessário.

---

# **2. Decisões para aprovar**

Cada item tem uma recomendação. Se não houver objeção, a execução segue a recomendação.

| # | Decisão | Opções | Recomendação |
|---|---|---|---|
| D1 | Base da instância n8n | **(a)** copiar `n8n/instancia/.n8n/` do trabalho anterior (traz conta owner, API key, chave de criptografia e credenciais Gmail, Sheets e Trello já autorizadas); **(b)** instância limpa e refazer tudo | **(a)**. Economiza as autorizações OAuth e é a forma mais direta de reaproveitamento. Os workflows antigos são desativados e arquivados na Onda 1. A pasta original não é alterada |
| D2 | Banco de log e dados dos fluxos | **(a)** Supabase (Postgres na nuvem, plano Free); **(b)** Postgres local | **(a)**. O Docker não está instalado nesta máquina. O fluxo F14-B roda todo dia e evita a pausa do Supabase por inatividade |
| D3 | Escritas críticas da Agenda Voluntária | **(a)** Apps Script com `LockService` (reserva de sala e inscrição atômicas); **(b)** nó Google Sheets direto no n8n | **(a)**. Dois voluntários escolhendo a mesma sala ao mesmo tempo, ou dois alunos disputando a última vaga, causam sobreposição numa planilha sem trava |
| D4 | Duração da atividade | Atividade ocupa de 1 a 4 slots consecutivos de 30 min na mesma sala | 1 a 4 slots (30 min a 2 h) |
| D5 | Grade de salas | Horário de funcionamento usado para gerar os slots das 4 salas | Segunda a sexta, 08:00 às 18:00 (20 slots por sala por dia). Sábado opcional |
| D6 | Certificado dos alunos | Além do certificado do voluntário (pedido), gerar certificado dos alunos presentes e enviar ao responsável | Opcional, tarefa W8.T7. Só implementar se sobrar tempo |
| D7 | Controle de versão | Iniciar Git neste projeto (hoje não é repositório) | Sim, com commit por onda. Facilita retomar e desfazer |
| D8 | Segredos do trabalho anterior | Copiar valores de `scripts/.env` do trabalho anterior (OAuth client do Google, Trello) | Sim, só com confirmação na hora, e nunca para arquivo versionado |

---

# **3. Arquitetura geral**

```mermaid
flowchart LR
  subgraph N8N["n8n 2.43.8 local (localhost:5678)"]
    F01["F01 Triagem e-mails"]
    F06["F06 Reembolso"]
    F07["F07 Reclamações v2"]
    AV["AV-1 a AV-4 Agenda Voluntária"]
    SUB["SUB Registrar log"]
    F14["F14-A e F14-B Central de erros"]
  end
  GEM["Gemini API (faturamento)"]
  SB["Supabase Postgres (logs, incidentes, reclamações)"]
  GW["Google: Gmail, Sheets, Drive"]
  GAS["Apps Script (reserva, inscrição, PDF)"]
  EXT["Notion, Trello, Telegram, Discord, BrasilAPI"]
  F01 --> SUB
  F06 --> SUB
  F07 --> SUB
  AV --> SUB
  SUB --> SB
  F01 -.->|"erro"| F14
  F06 -.->|"erro"| F14
  F07 -.->|"erro"| F14
  AV -.->|"erro"| F14
  F14 --> SB
  N8N --> GEM
  N8N --> GW
  AV --> GAS
  GAS --> GW
  N8N --> EXT
```

**Peças comuns a todos os fluxos** (padrões P1 a P8 do planejamento):

- **SUB-LOG:** sub-workflow chamado por todos para gravar em `execucoes_log` (P1). Evita repetir o nó Postgres e a credencial em cada fluxo.
- **F14-A:** configurado como *Error workflow* de todos os demais (P2).
- **Retry On Fail e error output** em todo nó externo (P3).
- **Validação de entrada** logo após o gatilho (P4) e **chave de idempotência** onde houver risco de duplicidade (P5).
- **Credenciais** só no cofre do n8n; segredos em `scripts/.env`, fora do Git (P6).
- **IA com saída estruturada** e reserva (P7).
- **Evidências** em `assets/prints/` e exportação dos workflows em `n8n/workflows/` (P8).

---

# **4. Cópia e adaptação do trabalho anterior**

Origem (somente leitura): `C:\GRADUACAO\graduacao-13-desenvolvimento-de-aplicacoes-e-automacoes-com-low-code`. Nenhum arquivo da origem é alterado.

## 4.1 Estrutura de destino

```text
graduacao-14-automacao-de-processos-e-workflows/
├── n8n/
│   ├── instancia/            # package.json + ambiente.env (versionados); .n8n/ e node_modules/ fora do Git
│   ├── workflows/            # exports JSON + manifesto.json
│   │   └── referencia/       # JSONs do trabalho anterior, só para comparação
│   ├── code/                 # Code nodes gerados a partir de TypeScript
│   ├── sql/                  # schema do Supabase
│   └── dados/                # dados fictícios de teste (alunos, notas fiscais, e-mails)
├── scripts/
│   ├── package.json          # existente (read_pdf etc.), recebe novos npm scripts
│   ├── 01-estudo/            # transcrição das aulas
│   ├── 02-trabalho-tecnico/
│   │   ├── apps-script/      # código do Google Apps Script da Agenda Voluntária
│   │   └── n8n/
│   │       ├── package.json  # {"type": "module"} só para esta pasta
│   │       ├── lib/  entradas/  tests/
│   │       └── montar-*.ts, criar-cred-*.ts, utilitários
│   ├── 03-trabalho-teorico/  # read_pdf.ts, populate-doc.gs, baixar-pdf-doc.ts
│   └── 04-video-pitch/       # audio/, video/, publicacao/
└── assets/trabalho/          # este plano e o planejamento
```

**Motivo do `scripts/02-trabalho-tecnico/n8n/package.json` próprio:** os scripts copiados são ESM (`import.meta.url`), e o `scripts/01-estudo/gerar-markdown.ts` existente usa `__dirname`, que quebra se `scripts/package.json` virar `"type": "module"`. Um `package.json` com `"type": "module"` dentro de `scripts/02-trabalho-tecnico/n8n/` aplica ESM só a essa pasta. As dependências (`tsx`, `typescript`) continuam vindo de `scripts/node_modules`.

## 4.2 Arquivos copiados sem alteração

| Origem | Destino | Uso |
|---|---|---|
| `n8n/instancia/package.json` | `n8n/instancia/package.json` | Fixa o n8n 2.43.8 |
| `n8n/instancia/ambiente.env` | `n8n/instancia/ambiente.env` | Porta, fuso, configuração sem segredos |
| `scripts/02-trabalho-tecnico/n8n/n8n-local.ts` | idem | Launcher da instância (start, import, export) |
| `scripts/02-trabalho-tecnico/n8n/lib/env.ts`, `lib/api.ts`, `lib/uuid.ts`, `lib/layout.ts` | idem | Leitura do `.env`, cliente da Public API, IDs e posições no canvas |
| `scripts/02-trabalho-tecnico/n8n/exportar-api.ts`, `verificar-restauracao.ts`, `ping.ts`, `ativar-workflow.ts` | idem | Export versionável, conferência, teste de conexão, publicação |
| `scripts/02-trabalho-tecnico/n8n/listar-execucoes.ts`, `detalhe-execucao.ts`, `erro-detalhado.ts`, `dados-execucao.ts`, `ver-no.ts`, `ver-saida-no.ts` | idem | Verificação de execuções e depuração |
| `scripts/02-trabalho-tecnico/n8n/extrair-catalogo.ts` | idem | Lista tipos e versões de nós da instância (usado no spike da Onda 1) |
| `scripts/02-trabalho-tecnico/n8n/testar-gemini.ts` | idem | Teste da chave Gemini com faturamento |
| `scripts/02-trabalho-tecnico/n8n/criar-cred-trello.ts`, `criar-cred-n8napi.ts`, `criar-cred-n8n-header.ts` | idem | Criação de credenciais via API |
| `scripts/02-trabalho-tecnico/n8n/trello-info.ts`, `trello-estado.ts`, `trello-limpar.ts`, `popular-trello-demo.ts`, `criar-card-bug-exemplo.ts`, `ver-comentarios-card.ts`, `submeter-reclamacao.ts` | idem | Preparação e teste do quadro Trello do F07 |
| `scripts/02-trabalho-tecnico/n8n/tests/env.test.ts`, `api.test.ts`, `n8n-local.test.ts` | idem | Testes das libs copiadas |
| `n8n/workflows/exemplo-triagem-reclamacoes.json`, `exemplo-aprovacao-ferias.json` | `n8n/workflows/referencia/` | Comparação v1 × v2 (F07) e padrão de aprovação (F06) |
| `n8n/instancia/.n8n/` (somente se D1 = a) | `n8n/instancia/.n8n/` | Base com credenciais já autorizadas |

## 4.3 Arquivos copiados com ajuste

| Origem | Destino | Ajuste |
|---|---|---|
| `scripts/.env.example` | `scripts/.env.example` | Remover `OPENAI_API_KEY` e `DRY_RUN_TOKEN`; incluir `SUPABASE_DB_URL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `DISCORD_WEBHOOK_URL`, `NOTION_TOKEN`, `GROQ_API_KEY`, `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`, `GEMINI_API_KEY` (projeto com faturamento) |
| `scripts/02-trabalho-tecnico/n8n/criar-credenciais.ts` | idem | Criar `googlePalmApi`, `postgres` (Supabase), `telegramApi`, `discordWebhookApi`, `notionApi`, `groqApi`, `httpQueryAuth` (Apps Script). Gravar IDs em `scripts/02-trabalho-tecnico/n8n/.credenciais.json` |
| `scripts/02-trabalho-tecnico/n8n/build-code-nodes.ts` | idem | Remover o catálogo do Meta-Fluxo e o `CRED_IA`; ler uma lista de bundles (`entradas/*.entrada.js` → `n8n/code/*.js`) para servir a qualquer fluxo |
| `scripts/02-trabalho-tecnico/n8n/tests/build.test.ts` | idem | Ajustar ao build genérico |
| `scripts/02-trabalho-tecnico/n8n/montar-reclamacoes.ts` | `scripts/02-trabalho-tecnico/n8n/montar-f07.ts` | Ponto de partida do F07 v2: OpenAI → Gemini, novos nós (seção 7, Onda 3) |
| `scripts/package.json` (origem) | `scripts/package.json` (destino) | Acrescentar os npm scripts `n8n:*`, `build:n8n`, `test:n8n`, mantendo `read-pdf` e os existentes |
| `.gitignore` (origem) | `.gitignore` (destino) | Mesclar: `node_modules/`, `.env`, `scripts/.env`, `n8n/instancia/.n8n/`, `scripts/02-trabalho-tecnico/n8n/.credenciais.json`, `scripts/02-trabalho-tecnico/n8n/.estado.json`, `.playwright-mcp/`, `*.mp3` |

## 4.4 Não copiado

Meta-Fluxo (`nucleo-gerador.json`, `criador-fluxos.json`, `n8n/catalogo/`, `n8n/code/`, `n8n/exemplos/`, `lib/montar-prompt.ts`, `lib/validar-workflow.ts`, `lib/preview-html.ts`, `lib/catalogo.ts`, `dry-run.ts`), scripts de spike e de correção pontual (`spike-*.ts`, `corrigir-*.ts`), scripts específicos de Férias e o diretório `n8n/instancia/.cache/` (versionado por engano no trabalho anterior).

## 4.5 Arquivos novos de apoio

| Arquivo | Função |
|---|---|
| `scripts/02-trabalho-tecnico/n8n/lib/estado.ts` | Lê e grava `scripts/02-trabalho-tecnico/n8n/.estado.json` (IDs de workflows e status por onda). Base da retomada |
| `scripts/02-trabalho-tecnico/n8n/lib/montar.ts` | Cria ou atualiza um workflow pelo ID salvo no estado, injeta credenciais pelo nome, define o Error workflow e publica. Torna todo `montar-*.ts` idempotente |
| `scripts/02-trabalho-tecnico/n8n/status.ts` | Mostra o que já existe na instância, o que está publicado e a última execução de cada fluxo |
| `scripts/02-trabalho-tecnico/n8n/aplicar-sql.ts` | Aplica `n8n/sql/*.sql` no Supabase usando `SUPABASE_DB_URL` (dependência `pg`) |
| `scripts/02-trabalho-tecnico/n8n/submeter-form.ts` | Envia formulários de uma página para testes automatizados |
| `scripts/02-trabalho-tecnico/apps-script/agenda-voluntaria.gs` e `appsscript.json` | Web app da Agenda Voluntária (seção 6.4) |

---

# **5. Convenções de implementação**

- **Montagem por script, não pela interface.** Cada fluxo tem `scripts/02-trabalho-tecnico/n8n/montar-<código>.ts`, que monta o JSON do workflow e o envia pela Public API, como no trabalho anterior. Rodar de novo atualiza o mesmo workflow. A interface do n8n serve para conferir e tirar prints.
- **Lógica em TypeScript testado.** Regras de negócio (validações, política de reembolso, cálculo de slots, classificação de erro) ficam em `scripts/02-trabalho-tecnico/n8n/lib/*.ts` com testes `node:test`. O `build-code-nodes.ts` gera o JS do Code node em `n8n/code/`. O Code node não usa `require`, `process` nem `$env`.
- **Nomes:** workflows com prefixo `[F01]`, `[AV-1]` etc.; nós em português, com verbo (`Validar entrada`, `Registrar log`).
- **Caminhos dos formulários:** `/form/reembolso`, `/form/reclamacao-v2`, `/form/av-voluntario`, `/form/av-inscricao`, `/form/av-encerrar`.
- **Fuso:** `America/Sao_Paulo` em todas as datas (já definido em `ambiente.env`).
- **Verificação de cada fluxo:** (1) testes unitários das libs; (2) execução real por script ou pelo Playwright; (3) conferência da execução pela API (`listar-execucoes.ts`, `detalhe-execucao.ts`) e do resultado em cada sistema externo; (4) um cenário de erro forçado registrado no F14.
- **Checkpoint ao fim de cada onda:** export do workflow para `n8n/workflows/`, atualização do `manifesto.json`, prints em `assets/prints/`, linha no Registro de execução (seção 10) e commit.

---

# **6. Agenda Voluntária: desenho dos novos fluxos**

## 6.1 Processo e problema

A instituição atende crianças, adolescentes órfãos e famílias de baixa renda com atividades de música, tecnologia e cursos profissionalizantes. Voluntários se oferecem para dar aulas, mas a combinação de sala, horário e turma é feita por mensagens e planilhas avulsas. Salas ficam reservadas em dobro, alunos não sabem o que está aberto, ninguém controla vagas e o voluntário não recebe comprovante das horas dedicadas.

**Fluxo automatizado:**
1. A instituição mantém a grade de salas livres (4 salas, slots de 30 min).
2. O voluntário escolhe sala e horário com **no mínimo 7 dias de antecedência**, define o número máximo de alunos e cadastra a atividade.
3. Os alunos inscritos na instituição veem as atividades abertas e se inscrevem até a véspera, respeitando as vagas.
4. Depois da data, o voluntário encerra a turma, registra presença e baixa o **certificado em PDF**.
5. Uma rotina diária envia lembretes e avisa a coordenação.

## 6.2 Planilha "Agenda Voluntária" (Google Sheets)

| Aba | Colunas | Quem escreve |
|---|---|---|
| `slots` | `slot_id` (ex.: `2026-11-23_S1_0900`), `data`, `hora_inicio`, `hora_fim`, `sala` (`Sala 1` a `Sala 4`), `status` (`livre`, `reservado`, `bloqueado`), `atividade_id`, `atualizado_em` | Apps Script (grade e reservas); instituição (bloqueios) |
| `atividades` | `atividade_id`, `titulo`, `descricao`, `titulo_publico`, `descricao_publica`, `categoria`, `faixa_etaria`, `voluntario_nome`, `voluntario_email`, `sala`, `data`, `hora_inicio`, `hora_fim`, `slot_ids`, `vagas_max`, `inscritos`, `status` (`em_revisao`, `aberta`, `lotada`, `cancelada`, `encerrada`), `codigo_gestao_hash`, `criado_em`, `encerrada_em`, `carga_horaria_min`, `resumo_ia`, `certificado_url` | Apps Script |
| `alunos` | `matricula`, `nome_social`, `data_nascimento`, `faixa_etaria`, `responsavel_nome`, `responsavel_email`, `ativo` | Instituição (dados fictícios no teste) |
| `inscricoes` | `inscricao_id`, `atividade_id`, `matricula`, `status` (`confirmada`, `espera`, `cancelada`), `presente`, `criado_em` | Apps Script |
| `config` | `chave`, `valor` (antecedência mínima, horário da grade, e-mail da coordenação, limite de vagas) | Instituição |

## 6.3 Regras de negócio

| Regra | Onde é aplicada |
|---|---|
| Atividade só em data com **7 dias ou mais** de antecedência (fuso de São Paulo) | AV-1 (Code) e de novo no Apps Script `reservar` |
| Atividade ocupa de 1 a 4 slots **consecutivos e livres** na mesma sala (D4) | AV-1 (Code monta as janelas possíveis); Apps Script confere sob trava |
| Vagas de 1 a 30 por atividade | AV-1 |
| Aluno precisa estar em `alunos` com `ativo = sim`, matrícula e data de nascimento conferindo | AV-2 |
| Faixa etária do aluno compatível com a da atividade | AV-2 |
| Aluno não pode ter duas atividades no mesmo horário nem se inscrever duas vezes | AV-2 e Apps Script `inscrever` |
| Inscrição até a véspera da atividade; sem vaga, entra em lista de espera | Apps Script `inscrever` |
| Encerramento só depois do fim da atividade, com código de gestão e e-mail do voluntário | AV-3 |
| Atividade marcada pela IA como inadequada para o público fica `em_revisao` até a coordenação aprovar | AV-1 e AV-1R |

## 6.4 Google Apps Script (`scripts/02-trabalho-tecnico/apps-script/agenda-voluntaria.gs`)

Projeto vinculado à planilha, publicado como **app da Web** ("Executar como: eu"; "Quem pode acessar: qualquer pessoa"). Todo pedido traz `?token=` conferido contra `PropertiesService` (`API_TOKEN`). No n8n o token fica numa credencial **Query Auth**, nunca no parâmetro do nó. As ações de escrita usam `LockService.getScriptLock()` para que duas requisições não alterem a planilha ao mesmo tempo.

| Ação (`doPost`, campo `acao`) | Entrada | Faz | Retorno |
|---|---|---|---|
| `gerarGrade` | `semanas` | Cria os slots das 4 salas para as próximas semanas pelo horário da aba `config`, sem duplicar os existentes | `{ ok, criados }` |
| `reservar` | dados da atividade, `slot_ids` | Sob trava: confere antecedência e se todos os slots seguem `livre`; marca `reservado`; grava a atividade; gera `atividade_id` e código de gestão (guarda só o hash) | `{ ok, atividade_id, codigo_gestao }` ou `{ ok: false, motivo: "slot_ocupado" }` |
| `inscrever` | `atividade_id`, `matricula` | Sob trava: confere duplicidade, conflito de horário e vagas; grava `confirmada` ou `espera`; atualiza `inscritos` e o status `lotada` | `{ ok, status, posicao_espera }` |
| `encerrar` | `atividade_id`, presentes, resumo da IA | Marca presença, status `encerrada`, carga horária | `{ ok, carga_horaria_min }` |
| `certificado` | `tipo` (`voluntario` ou `aluno`), dados | Copia o modelo do Google Docs, troca os marcadores (`{{nome}}`, `{{atividade}}`, `{{data}}`, `{{carga}}`, `{{codigo}}`), exporta PDF, salva na pasta `Certificados` do Drive | `{ ok, url, pdf_base64 }` |

Cotas que importam (conta pessoal): 250 documentos criados por dia e 100 destinatários de e-mail por dia via Apps Script ([quotas](https://developers.google.com/apps-script/guides/services/quotas)). Os e-mails dos fluxos saem pelo nó Gmail do n8n, não pelo Apps Script.

## 6.5 AV-1: voluntário cadastra atividade

```mermaid
flowchart LR
  F["Form: dados do voluntário e da atividade"] --> V["Code: validar entrada"]
  V --> OK{"Válido?"}
  OK -- não --> E1["Fim: erro de validação"]
  OK -- sim --> S["Sheets: slots livres (14 dias)"]
  S --> J["Code: montar janelas de horário"]
  J --> H{"Há horários?"}
  H -- não --> E2["Fim: sem horários"]
  H -- sim --> IA["Gemini: revisar e divulgar"]
  IA --> P2["Form: escolher horário + prévia"]
  P2 --> R["HTTP: Apps Script reservar"]
  R --> RR{"Reservou?"}
  RR -->|"slot ocupado"| S
  RR -- sim --> AD{"Adequado ao público?"}
  AD -- não --> REV["Executar AV-1R (assíncrono)"]
  AD -- sim --> GM["Gmail: confirmação + código de gestão"]
  REV --> GM
  GM --> LG["SUB: registrar log"]
  LG --> FIM["Fim: resumo da reserva"]
```

| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Cadastro de atividade | Form Trigger | Nome, e-mail, título, descrição, público (crianças 6 a 11, adolescentes 12 a 17, famílias, todos), vagas, duração (30, 60, 90, 120 min), data desejada, período (manhã, tarde, qualquer), aceite do termo de voluntariado |
| 2 | Validar entrada | Code (lib `agenda.ts`) | Antecedência ≥ 7 dias, vagas 1 a 30, e-mail, duração → número de slots |
| 3 | Válido? | If | Saída falsa → Form Ending com o motivo |
| 4 | Slots livres | Google Sheets (Get Rows) | Aba `slots`, `status = livre`, datas da data desejada até +14 dias; Retry 3× |
| 5 | Montar janelas | Code (lib `agenda.ts`) | Junta slots consecutivos por sala e data; prioriza a data desejada e o período; até 20 opções no formato `Sala 2 · 23/11 · 14:00–15:00` |
| 6 | Há horários? | If | Sem opções → Form Ending "sem horários livres nos próximos 14 dias" |
| 7 | Revisar e divulgar | Basic LLM Chain + Gemini Chat Model (`gemini-3.5-flash-lite`) + Structured Output Parser | Saída `{ adequado, motivo, categoria, faixa_etaria, titulo_publico, descricao_publica }`; temperatura 0.2 |
| 8 | Escolher horário | Form (Define Form: Using JSON) | Lista com as janelas do nó 5; bloco HTML com a prévia do texto público; confirmação |
| 9 | Reservar | HTTP Request (POST Apps Script, credencial Query Auth) | Ação `reservar`; timeout 30 s; Retry 2× |
| 10 | Reservou? | Switch | `ok` → segue; `slot_ocupado` → volta ao nó 4 (no máximo 2 voltas, contador em Edit Fields); erro → Form Ending de falha |
| 11 | Adequado ao público? | If | `adequado = false` → Execute Workflow AV-1R sem esperar |
| 12 | Confirmar ao voluntário | Gmail (Send) | Resumo, `atividade_id`, código de gestão, link do formulário AV-3, aviso de que o código é necessário para encerrar |
| 13 | Registrar log | Execute Workflow (SUB-LOG) | `etapa=fim`, status |
| 14 | Fim | Form (Form Ending) | Resumo da reserva |

**AV-1R (revisão da coordenação):** Execute Workflow Trigger → Gmail "Send and Wait for Response" (aprovação, até 72 h) para o e-mail da coordenação na aba `config` → If → Apps Script atualiza o status para `aberta` ou `cancelada` (liberando os slots) → Gmail ao voluntário → SUB-LOG.

## 6.6 AV-2: aluno se inscreve

```mermaid
flowchart LR
  F["Form: matrícula, nascimento, interesses"] --> A["Sheets: aluno"]
  A --> V{"Aluno válido?"}
  V -- não --> E1["Fim: cadastro não encontrado"]
  V -- sim --> AT["Sheets: atividades abertas"]
  AT --> IN["Sheets: inscrições do aluno"]
  IN --> FI["Code: filtrar idade, vagas e conflitos"]
  FI --> H{"Há atividades?"}
  H -- não --> E2["Fim: nenhuma disponível"]
  H -- sim --> INT{"Informou interesses?"}
  INT -- sim --> IA["Gemini: recomendar"]
  INT -- não --> OP["Code: montar opções"]
  IA --> OP
  OP --> P2["Form: escolher atividade"]
  P2 --> R["HTTP: Apps Script inscrever"]
  R --> SW{"Resultado"}
  SW -- confirmada --> G1["Gmail: confirmação ao responsável"]
  SW -- espera --> G2["Gmail: lista de espera"]
  SW -->|"já inscrito ou erro"| E3["Fim: aviso"]
  G1 --> LG["SUB: registrar log"]
  G2 --> LG
  LG --> FIM["Fim: comprovante"]
```

| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Inscrição | Form Trigger | Matrícula, data de nascimento, interesses (opcional), consentimento do responsável (obrigatório) |
| 2 | Buscar aluno | Google Sheets (Get Rows, filtro `matricula`) | Retry 3× |
| 3 | Aluno válido? | Code + If | Existe, `ativo`, data de nascimento confere. Mensagem genérica em caso de erro, sem revelar se a matrícula existe |
| 4 | Atividades abertas | Google Sheets (Get Rows) | `status` em `aberta`; data a partir de amanhã |
| 5 | Inscrições do aluno | Google Sheets (Get Rows, filtro `matricula`) | Para checar duplicidade e conflito |
| 6 | Filtrar | Code (lib `agenda.ts`) | Faixa etária, vagas, conflito de horário, já inscrito |
| 7 | Há atividades? | If | |
| 8 | Informou interesses? | If | Evita chamada de IA sem necessidade |
| 9 | Recomendar | Basic LLM Chain + Gemini (`gemini-3.5-flash-lite`) + Structured Output Parser | Entrada: só o texto de interesses e a lista (id, título, categoria, descrição pública). Saída `{ recomendadas: [{ atividade_id, motivo }] }` |
| 10 | Montar opções | Code | Recomendadas primeiro, marcadas com ⭐ e o motivo; demais em ordem de data |
| 11 | Escolher atividade | Form (Using JSON) | Lista dinâmica + detalhes em HTML |
| 12 | Inscrever | HTTP Request (Apps Script `inscrever`) | Retry 2× |
| 13 | Resultado | Switch | `confirmada`, `espera`, `ja_inscrito`, fallback erro |
| 14 | Avisar responsável | Gmail (Send) | Para `responsavel_email`, com data, horário, sala e orientações |
| 15 | Registrar log / Fim | SUB-LOG + Form Ending | Comprovante com `inscricao_id` |

## 6.7 AV-3: encerrar turma e emitir certificado

```mermaid
flowchart LR
  F["Form: atividade, código, e-mail"] --> A["Sheets: atividade"]
  A --> V["Code + Crypto: validar código e data"]
  V --> OK{"Pode encerrar?"}
  OK -- não --> E1["Fim: motivo"]
  OK -- sim --> IN["Sheets: inscritos confirmados"]
  IN --> P2["Form: presença e relato"]
  P2 --> IA["Gemini: resumo do relato"]
  IA --> EN["HTTP: Apps Script encerrar"]
  EN --> CE["HTTP: Apps Script certificado"]
  CE --> CV["Convert to File: PDF"]
  CV --> GM["Gmail: certificado em anexo"]
  GM --> LG["SUB: registrar log"]
  LG --> FIM["Fim: baixar PDF"]
```

| # | Nó | Tipo n8n | Configuração principal |
|---|---|---|---|
| 1 | Encerrar turma | Form Trigger | `atividade_id`, código de gestão, e-mail |
| 2 | Buscar atividade | Google Sheets (Get Rows) | |
| 3 | Validar | Crypto (SHA-256 do código) + Code | Hash confere, e-mail confere, status `aberta` ou `lotada`, `data + hora_fim` já passou. Mensagens específicas ("a turma ainda não aconteceu", "turma já encerrada") |
| 4 | Pode encerrar? | If | |
| 5 | Inscritos | Google Sheets (Get Rows, `atividade_id`, `confirmada`) + Code | Opções de presença com nome social e final da matrícula |
| 6 | Presença e relato | Form (Using JSON) | Checkbox múltiplo de presentes; relato da aula (textarea) |
| 7 | Resumo do relato | Basic LLM Chain + Gemini (`gemini-3.5-flash-lite`) + Structured Output Parser | Entrada: só o relato, com instrução para não repetir nomes. Saída `{ resumo, pontos_positivos, dificuldades, sugestoes, sentimento }` |
| 8 | Encerrar | HTTP Request (Apps Script `encerrar`) | Retry 2× |
| 9 | Gerar certificado | HTTP Request (Apps Script `certificado`, `tipo=voluntario`) | Timeout 60 s |
| 10 | PDF | Convert to File (Move Base64 String to File) | `certificado.pdf`, `application/pdf` |
| 11 | Enviar por e-mail | Gmail (Send, anexo binário) | Cópia de segurança do certificado |
| 12 | Registrar log | SUB-LOG | |
| 13 | Baixar certificado | Form (Form Ending: Return Binary File) | O voluntário baixa e imprime o PDF na hora |

**W8.T7 (opcional, D6):** Loop Over Items nos presentes → Apps Script `certificado` com `tipo=aluno` → Gmail ao responsável com o PDF.

## 6.8 AV-4: rotina diária

Schedule (todo dia 07:00; às segundas também chama `gerarGrade`) → Google Sheets (atividades e inscrições) → Code classifica: lembrete de 2 dias antes (voluntário e responsáveis), atividade sem inscritos a 3 dias da data (aviso ao voluntário), atividade passada não encerrada há mais de 2 dias (lembrete para encerrar) → Split Out + Switch por tipo → Gmail → Aggregate → Gemini (`gemini-3.5-flash-lite`) escreve o resumo do dia para a coordenação → Gmail → SUB-LOG.

## 6.9 LGPD e proteção de crianças e adolescentes

- **Dados de crianças e adolescentes** (art. 14 da LGPD): consentimento do responsável no AV-2; o formulário pede só matrícula, data de nascimento e interesses. Nome, contato e responsável já estão na base da instituição.
- **IA sem dados pessoais:** o Gemini recebe só textos de atividade, interesses e relato. Nomes não entram nos prompts. A chave é do nível pago, que não usa os dados para melhorar produtos.
- **Moderação:** a IA sinaliza atividades inadequadas para o público, e a coordenação decide (AV-1R). Verificação de antecedentes de voluntários é processo da instituição, fora da automação.
- **Código de gestão:** só o hash fica na planilha. Sem ele não é possível encerrar a turma nem gerar certificado.
- **Mensagens de erro genéricas** no AV-2, para não revelar se uma matrícula existe.
- **Dados de teste fictícios** em `n8n/dados/`. Nenhum dado real de aluno no desenvolvimento.

---

# **7. Ondas de implementação**

**Dependências entre ondas:**

```mermaid
flowchart LR
  W0["Onda 0: preparação e cópia"] --> W1["Onda 1: fundação + F14-A"]
  W1 --> W2["Onda 2: F01"]
  W1 --> W3["Onda 3: F07"]
  W1 --> W4["Onda 4: F06"]
  W1 --> W5["Onda 5: base da Agenda"]
  W5 --> W6["Onda 6: AV-1"]
  W6 --> W7["Onda 7: AV-2"]
  W7 --> W8["Onda 8: AV-3 e AV-4"]
  W2 --> W9["Onda 9: F14-B e consolidação"]
  W3 --> W9
  W4 --> W9
  W8 --> W9
```

As Ondas 2, 3, 4 e 5 dependem só da Onda 1. Se uma delas travar (por exemplo, falta de credencial do Notion), as outras seguem. A Onda 9 pode começar com os fluxos que já estiverem prontos.

**Legenda:** 👤 = ação do usuário (login, autorização, criação de conta ou chave). A execução pausa e pede.

---

## Onda 0: preparação e cópia

**Objetivo:** estrutura do projeto pronta e arquivos do trabalho anterior copiados e ajustados, sem depender de nenhum serviço externo.
**Depende de:** aprovação deste plano.

| Tarefa | Descrição |
|---|---|
| W0.T1 | `git init`, mesclar `.gitignore` (seção 4.3) e commit inicial do estado atual (D7) |
| W0.T2 | Criar as pastas da seção 4.1 |
| W0.T3 | Copiar os arquivos da seção 4.2 (exceto `.n8n/`, que fica para a Onda 1) |
| W0.T4 | Aplicar os ajustes da seção 4.3: `scripts/02-trabalho-tecnico/n8n/package.json` com `"type": "module"`, npm scripts, `.env.example`, `build-code-nodes.ts` genérico |
| W0.T5 | Criar `lib/estado.ts`, `lib/montar.ts`, `status.ts` (seção 4.5) com testes |
| W0.T6 | `npm install` em `scripts/` (incluir `pg`) e `npm run n8n:install` (instala o n8n 2.43.8 em `n8n/instancia/`) |
| W0.T7 | Rodar os testes copiados e os novos; conferir que `read-pdf` e `gerar-markdown.ts` seguem funcionando |

**Verificação:** `npm test` em `scripts/02-trabalho-tecnico/n8n` sem falhas; `npm run n8n:version` mostra 2.43.8; `npx tsx 03-trabalho-teorico/read_pdf.ts` ainda lê o enunciado.
**Checkpoint:** commit "onda 0".

---

## Onda 1: fundação e F14-A

**Objetivo:** instância rodando com todas as credenciais, banco no Supabase, SUB-LOG e a central de erros ativa.
**Depende de:** Onda 0.

| Tarefa | Descrição |
|---|---|
| W1.T1 | Conferir que nenhum n8n está usando a porta 5678 (o do trabalho anterior precisa estar parado) |
| W1.T2 | Se D1 = a: copiar `n8n/instancia/.n8n/` da origem. Subir a instância (`npm run n8n:start`) e testar `npm run n8n:ping` |
| W1.T3 | 👤 Se D1 = b: criar a conta owner e a API key. Em ambos os casos, preencher `scripts/.env` |
| W1.T4 | Desativar e arquivar os workflows do trabalho anterior que vieram na base (se D1 = a) |
| W1.T5 | **Spike de nós:** rodar `extrair-catalogo.ts` e confirmar tipo e versão de: `formTrigger`, `form` (definição em JSON e "Return Binary File"), `gmail` e `telegram` com Send and Wait, `googleGemini` (análise de imagem e documento), `lmChatGoogleGemini`, `sentimentAnalysis`, `informationExtractor`, `removeDuplicates`, `crypto`, `notion`, `postgres`, `discord`, `errorTrigger`, `n8n`, `convertToFile`, `executeWorkflow`. Registrar o resultado na seção 10. Qualquer nó ausente gera ajuste no fluxo afetado antes da sua onda |
| W1.T6 | 👤 Chave Gemini do projeto com faturamento, restrita à Generative Language API, e alertas de orçamento. Rodar `testar-gemini.ts` com `gemini-3.5-flash-lite` e `gemini-3.8-flash` |
| W1.T7 | 👤 Criar o projeto Supabase; copiar a string de conexão do **session pooler** (a conexão direta do Supabase é só IPv6) para `SUPABASE_DB_URL` |
| W1.T8 | Escrever `n8n/sql/001-schema.sql` (`execucoes_log`, `incidentes`, `relatorios_erros`, `reclamacoes`, com RLS ligado e sem políticas públicas) e aplicar com `aplicar-sql.ts` |
| W1.T9 | 👤 Criar o bot do Telegram (BotFather) e obter o `chat_id`; criar o webhook do canal no Discord |
| W1.T10 | Criar as credenciais via API (`criar-credenciais.ts`): Gemini, Postgres (Supabase), Telegram, Discord, Groq (opcional) |
| W1.T11 | Montar SUB-LOG (`montar-sub-log.ts`) e testar uma gravação |
| W1.T12 | Montar F14-A (`montar-f14a.ts`), com a lib `classificar-erro.ts` testada (redação de segredos, assinatura do erro, severidade). Publicar |
| W1.T13 | Criar um workflow de teste `[TESTE] Erro proposital` que chama uma URL inexistente, apontado para o F14-A |

**Verificação:** a execução do `[TESTE]` gera linha em `incidentes`, alerta no Discord (médio) e, com credencial inválida proposital, no Telegram (alto). Repetir 5 vezes gera um alerta e `ocorrencias = 5`.
**Checkpoint:** export de SUB-LOG e F14-A, prints do alerta e da tabela, commit "onda 1".

---

## Onda 2: F01, triagem de e-mails de suporte

**Objetivo:** fluxo 1 do planejamento funcionando com Gmail, Gemini, Notion, Telegram e Supabase.
**Depende de:** Onda 1.
**Ajustes em relação ao planejamento:** o log vai para o Supabase via SUB-LOG; o nó 15 (Postgres local) vira chamada ao SUB-LOG; o Error workflow é o F14-A.

| Tarefa | Descrição |
|---|---|
| W2.T1 | 👤 Criar a integração interna do Notion (workspace de um único membro, para evitar o limite de 1.000 blocos) e o banco "Suporte" com as propriedades do fluxo; compartilhar o banco com a integração |
| W2.T2 | Credenciais Notion e Gmail (reaproveitada se D1 = a; senão 👤 OAuth) |
| W2.T3 | Criar no Gmail os rótulos `triado`, `spam-ia` e `pendente` |
| W2.T4 | Lib `triagem-email.ts` (normalização, prazos por categoria, validação da saída da IA) com testes |
| W2.T5 | `montar-f01.ts` com os 16 nós da seção 6 do fluxo 1 do planejamento; publicar |
| W2.T6 | Dados de teste: 4 e-mails fictícios em `n8n/dados/emails-suporte.md` (bug urgente, dúvida, financeiro, spam) |

**Verificação:** os cenários da seção 13 do fluxo 1: os 4 e-mails viram tarefas ou rótulos corretos; o urgente gera alerta no Telegram; e-mail repetido é descartado; chave Gemini inválida leva ao modelo de reserva ou a "Revisão manual"; e-mail sem corpo vai para o log como `descartado`.
**Checkpoint:** export, prints (caixa do Gmail com rótulos, banco do Notion, alerta), commit "onda 2".

---

## Onda 3: F07, triagem de reclamações v2

**Objetivo:** evolução do fluxo do trabalho anterior conforme a tabela "o que muda" do fluxo 7 do planejamento.
**Depende de:** Onda 1.

| Tarefa | Descrição |
|---|---|
| W3.T1 | Credencial Trello (reaproveitada se D1 = a; senão `criar-cred-trello.ts` com os valores do `.env` anterior, D8) |
| W3.T2 | Preparar o quadro: `trello-info.ts` para obter IDs das listas N1, N2, N3 e Concluído; `popular-trello-demo.ts` e `criar-card-bug-exemplo.ts` para o cenário "em andamento" |
| W3.T3 | Lib `reclamacoes.ts` (normalização para hash, montagem do contexto, mapa lista → status, validação do card relacionado) com testes, a partir do `JS_CONTEXTO` do `montar-reclamacoes.ts` |
| W3.T4 | `montar-f07.ts` partindo de `montar-reclamacoes.ts`: OpenAI → Gemini (`lmChatGoogleGemini`), Sentiment Analysis, Switch explícito, Structured Output Parser, hash e busca de duplicidade no Supabase (`reclamacoes`), alerta no Discord, error outputs |
| W3.T5 | `montar-f07-sla.ts`: Schedule a cada 4 h → HTTP (cards do N2) → Filter (`dateLastActivity` há mais de 48 h) → Discord |
| W3.T6 | Adaptar `submeter-reclamacao.ts` ao novo caminho `/form/reclamacao-v2` |

**Verificação:** os 5 cenários da seção 13 do fluxo 7, incluindo reclamação duplicada bloqueada e alerta de SLA com a data de um card alterada.
**Checkpoint:** export, print comparativo dos canvas v1 (`referencia/`) e v2, tabela `reclamacoes`, commit "onda 3".

---

## Onda 4: F06, reembolso com leitura de nota fiscal

**Objetivo:** fluxo 6 do planejamento com upload, leitura de imagem pelo Gemini, política por regra e aprovação no Telegram.
**Depende de:** Onda 1.

| Tarefa | Descrição |
|---|---|
| W4.T1 | Credenciais Google Drive e Google Sheets (👤 OAuth se não vierem da base); planilha "Reembolsos" e pasta `Reembolsos/` no Drive |
| W4.T2 | Lib `politica-reembolso.ts` (limites por categoria, prazos, duplicidade, resultado `dentro`, `excecao`, `violacao`) com testes de cada faixa |
| W4.T3 | Spike curto: confirmar no nó Google Gemini a operação de análise de imagem e de PDF com binário vindo do Form, e o formato da resposta |
| W4.T4 | `montar-f06.ts` com os 15 nós do planejamento; aprovação via Telegram "Send and Wait" (clicar no Telegram Desktop do mesmo computador, pois os botões abrem `localhost`) |
| W4.T5 | Dados de teste: 4 comprovantes fictícios em `n8n/dados/notas/` (refeição de R$ 50, hospedagem de R$ 600, duplicado, foto desfocada) |

**Verificação:** cenários da seção 13 do fluxo 6: aprovação automática, aprovação pelo gestor, duplicado reprovado, foto ilegível com pedido de reenvio, arquivo `.docx` recusado.
**Checkpoint:** export, prints (formulário, mensagem com botões, pasta do Drive, planilha), commit "onda 4".

---

## Onda 5: base da Agenda Voluntária

**Objetivo:** planilha, Apps Script publicado e testado, e dados de teste carregados.
**Depende de:** Onda 1.

| Tarefa | Descrição |
|---|---|
| W5.T1 | 👤 Criar a planilha "Agenda Voluntária" com as abas da seção 6.2 (a execução fornece os cabeçalhos em CSV para colar) |
| W5.T2 | Escrever `scripts/02-trabalho-tecnico/apps-script/agenda-voluntaria.gs` com as ações da seção 6.4 e o modelo do certificado; lógica de janelas e vagas espelhada na lib `agenda.ts` do n8n |
| W5.T3 | 👤 Criar o documento modelo do certificado no Google Docs (a execução fornece o texto com os marcadores) e a pasta `Certificados` no Drive |
| W5.T4 | 👤 Colar o código no editor do Apps Script da planilha, definir `API_TOKEN` e os IDs do modelo e da pasta nas Propriedades do script, publicar como app da Web e autorizar |
| W5.T5 | Credencial Query Auth (`token`) no n8n e `APPS_SCRIPT_URL` no `.env` |
| W5.T6 | `testar-apps-script.ts`: chama cada ação; confirma que o POST com redirecionamento 302 do Apps Script é seguido corretamente pelo `fetch` e, depois, pelo nó HTTP Request |
| W5.T7 | Carregar `n8n/dados/alunos-ficticios.csv` (20 alunos fictícios de faixas etárias diferentes) e rodar `gerarGrade` para 4 semanas |
| W5.T8 | Teste de concorrência: duas chamadas `reservar` simultâneas no mesmo slot; só uma pode ter sucesso |

**Verificação:** grade criada sem duplicar ao rodar duas vezes; `reservar` simultâneo com um sucesso e um `slot_ocupado`; `certificado` devolve PDF válido (abre no leitor) e salva no Drive.
**Checkpoint:** commit "onda 5" (código do Apps Script e CSVs; nenhum ID ou token versionado).

---

## Onda 6: AV-1, cadastro de atividade pelo voluntário

**Objetivo:** fluxo da seção 6.5 e sub-workflow AV-1R.
**Depende de:** Onda 5.

| Tarefa | Descrição |
|---|---|
| W6.T1 | Lib `agenda.ts`: validação de entrada, antecedência no fuso de São Paulo, montagem de janelas consecutivas, formatação das opções, mapeamento opção → `slot_ids`. Testes com casos de borda (virada de dia, exatamente 7 dias, sala com buracos na grade) |
| W6.T2 | Spike: formulário de duas páginas com a segunda definida em JSON (lista dinâmica e bloco HTML) e volta ao passo anterior quando o slot é tomado |
| W6.T3 | `montar-av1.ts` e `montar-av1r.ts`; publicar |
| W6.T4 | Teste ponta a ponta com o Playwright: cadastro normal, data com menos de 7 dias, slot tomado entre a escolha e a confirmação, descrição inadequada indo para AV-1R |

**Verificação:** slots marcados `reservado` com o `atividade_id`; e-mail com código de gestão recebido; AV-1R aprovando e cancelando (slots liberados).
**Checkpoint:** export, prints (formulário, página de escolha com prévia da IA, planilha), commit "onda 6".

---

## Onda 7: AV-2, inscrição do aluno

**Objetivo:** fluxo da seção 6.6.
**Depende de:** Onda 6 (precisa de atividades abertas).

| Tarefa | Descrição |
|---|---|
| W7.T1 | Ampliar `agenda.ts`: compatibilidade de faixa etária, conflito de horário, ordenação das opções com recomendações |
| W7.T2 | `montar-av2.ts`; publicar |
| W7.T3 | Preparar 3 atividades de teste via AV-1 (uma com 2 vagas) |
| W7.T4 | Teste ponta a ponta: inscrição confirmada, recomendação por interesse, matrícula inválida, aluno fora da faixa etária, conflito de horário, lista de espera quando lotada, inscrição duplicada, duas inscrições simultâneas na última vaga |

**Verificação:** contagem `inscritos` correta na planilha; status `lotada` ao atingir o limite; e-mails ao responsável.
**Checkpoint:** export, prints, commit "onda 7".

---

## Onda 8: AV-3 e AV-4, encerramento, certificado e rotina diária

**Objetivo:** fluxos das seções 6.7 e 6.8.
**Depende de:** Onda 7.

| Tarefa | Descrição |
|---|---|
| W8.T1 | Criar uma atividade de teste no passado diretamente na planilha (só para teste, marcada como tal) |
| W8.T2 | `montar-av3.ts`: validação do código por hash, página de presença em JSON, IA do relato, Apps Script `encerrar` e `certificado`, Convert to File, Gmail com anexo, Form Ending "Return Binary File" |
| W8.T3 | Teste: encerramento antes da data (recusado), código errado (recusado), encerramento válido com download do PDF, tentativa de encerrar de novo (recusada) |
| W8.T4 | Lib `rotina-agenda.ts` (classificação dos avisos do dia) com testes |
| W8.T5 | `montar-av4.ts` (Schedule) e execução manual com datas simuladas |
| W8.T6 | Conferir os avisos: lembrete de 2 dias, atividade sem inscritos, turma não encerrada, resumo da coordenação |
| W8.T7 | Opcional (D6): certificados dos alunos presentes enviados aos responsáveis |

**Verificação:** PDF baixado na página final e impresso sem cortes; atividade `encerrada` com carga horária; e-mails da rotina.
**Checkpoint:** export, prints (página de presença, certificado em PDF, e-mail), commit "onda 8".

---

## Onda 9: F14-B e consolidação

**Objetivo:** relatório diário de erros, revisão final e material de entrega.
**Depende de:** pelo menos uma das Ondas 2, 3, 4 ou 8 concluída; ideal todas.

| Tarefa | Descrição |
|---|---|
| W9.T1 | `montar-f14b.ts`: Schedule 08:00 → Postgres (incidentes 24 h) + nó n8n (execuções com erro) → Merge → Gemini (`gemini-3.8-flash`) → Discord → `relatorios_erros` |
| W9.T2 | Conferir que todo workflow tem o F14-A como Error workflow (`status.ts` lista os que faltam) |
| W9.T3 | Rodada de regressão: um cenário de sucesso e um de erro de cada fluxo; verificar `execucoes_log` e `incidentes` |
| W9.T4 | Export final de todos os workflows e `verificar-restauracao.ts` |
| W9.T5 | Organizar `assets/prints/` com nomes padronizados (`f01-01-canvas.png`, `av3-02-certificado.png` etc.) |
| W9.T6 | Rascunho do `README.md` do projeto com os itens exigidos pelo enunciado (problema, arquitetura, sistemas, função da IA, nós principais, como executar, evidências) |

**Verificação:** relatório diário no Discord; todos os workflows exportados e restauráveis; checklist dos 10 itens da Parte Prática por fluxo preenchido na seção 10.
**Checkpoint:** commit "onda 9".

A Parte Teórica, o roteiro e o vídeo do pitch ficam para um plano seguinte, depois que os fluxos estiverem prontos.

---

# **8. Protocolo de retomada**

Para continuar depois de qualquer interrupção:

1. Ler a seção 10 (Registro de execução) e identificar a primeira tarefa não concluída.
2. Subir a instância (`npm run n8n:start`) e rodar `npm run n8n:ping` e `npx tsx 02-trabalho-tecnico/n8n/status.ts`. O `status.ts` compara `.estado.json` com a instância e mostra divergências.
3. Rodar `npm test` em `scripts/02-trabalho-tecnico/n8n` para garantir que as libs continuam íntegras.
4. Reexecutar o `montar-*.ts` da onda em andamento. Como todos são idempotentes, isso deixa o workflow igual ao do código, sem duplicar.
5. Continuar pela tarefa pendente. Se uma onda estiver bloqueada por ação do usuário (👤), seguir para outra onda independente (seção 7) e registrar o bloqueio.

**Arquivos que guardam o estado:** `scripts/02-trabalho-tecnico/n8n/.estado.json` (IDs locais, não versionado), `scripts/02-trabalho-tecnico/n8n/.credenciais.json` (IDs de credenciais, não versionado), `n8n/workflows/manifesto.json` (versionado) e a seção 10 deste plano.

---

# **9. Riscos**

| Risco | Efeito | Mitigação |
|---|---|---|
| Nó ou operação esperada não existe na versão 2.43.8 (ex.: análise de documento no nó Google Gemini, Return Binary File) | Fluxo precisa de outra abordagem | Spike W1.T5 antes de qualquer fluxo; alternativas: HTTP Request direto à Gemini API; Drive com link de download |
| POST no Apps Script responde 302 e o cliente perde o corpo | Reserva ou inscrição falha | Teste W5.T6; se o nó HTTP não seguir, usar GET com parâmetros para leituras e `followRedirects` com método preservado, ou Apps Script retornando via `doGet` com payload codificado |
| Corrida em reserva e inscrição | Sala ou vaga duplicada | `LockService` no Apps Script (D3) e teste W5.T8 |
| Supabase pausa por inatividade | Log e F07 falham | F14-B diário mantém atividade; reativar antes da gravação |
| Custo do Gemini com loop de erro | Gasto inesperado | Alertas de orçamento, Retry no máximo 3×, Max Iterations nos agentes, teto de voltas no AV-1 |
| Botões de aprovação abrem `localhost` | Aprovação pelo celular não funciona | Aprovar no mesmo computador (Telegram Desktop e Gmail no navegador); ngrok só se for indispensável |
| Cópia da base `.n8n/` traz configuração do trabalho anterior | Workflows antigos ativos competem por caminhos de formulário | Desativar e arquivar na W1.T4; caminhos novos não colidem com os antigos |
| Porta 5678 ocupada pelo n8n do trabalho anterior | Instância não sobe | W1.T1 confere e pede para encerrar |

---

# **10. Registro de execução**

Atualizado pela execução ao fim de cada tarefa. Status: ⬜ pendente · 🔄 em andamento · ✅ concluída · ⛔ bloqueada (motivo na coluna de notas).

| Onda | Status | Início | Fim | Commit | Notas |
|---|---|---|---|---|---|
| 0. Preparação e cópia | ✅ implementada | 07/11 | 08/11 | d6bfe01 | Cópia de `.n8n/` (D1), n8n 2.43.8 local, gerador/validador/publicador em TypeScript |
| 1. Fundação e F14-A | ✅ implementada | 08/11 | 08/11 | dd25872 | SUB-LOG + F14-A; schema SQL do Supabase em `n8n/sql/001-schema.sql` |
| 2. F01 | ✅ implementada | 08/11 | 08/11 | 78f2773 | Inclui SETUP-GMAIL para descobrir IDs de marcadores |
| 3. F07 | ✅ implementada | 08/11 | 08/11 | 9facf68 | F07 v2 + F07-SLA; LLM trocado de OpenAI para Gemini |
| 4. F06 | ✅ implementada | 08/11 | 08/11 | 0b3294f, 3ec97a8 | Leitura da nota pelo Gemini (imagem/PDF) |
| 5. Base da Agenda | ✅ implementada | 08/11 | 08/11 | a5a3325 | Apps Script com LockService (D3) e simulação em memória |
| 6. AV-1 | ✅ implementada | 08/11 | 08/11 | e0a46b6 | AV-1 + AV-1R (revisão da coordenação) |
| 7. AV-2 | ✅ implementada | 08/11 | 08/11 | e007756 | |
| 8. AV-3 e AV-4 | ✅ implementada | 08/11 | 08/11 | e3174a0, a45a007 | Certificado PDF devolvido pelo Form completion |
| 9. F14-B e consolidação | ✅ implementada | 08/11 | 08/11 | 23097cb + commit de docs | README, `CONFIGURACAO.md`, `arquivar-anteriores.ts` |

"Implementada" significa: workflow gerado, validado estaticamente (`@n8n/workflow-sdk` + checagem de chaves desconhecidas), testes unitários passando e commit feito. **Nenhum fluxo foi publicado nem executado ainda**: isso depende das chaves (seção 4 de `CONFIGURACAO.md`) e da liberação para testes.

## 10.1 Resultado do spike de nós (W1.T5)

Conferido contra as definições de nós do n8n 2.43.8 instalado em `n8n/instancia/node_modules` (`scripts/02-trabalho-tecnico/n8n/ver-definicao.ts`).

| Nó | Tipo | Versão | Disponível | Observação |
|---|---|---|---|---|
| Form Trigger | `n8n-nodes-base.formTrigger` | 2.6 | ✅ | "Respond When" padrão; fluxo termina em nós Form completion |
| Form | `n8n-nodes-base.form` | 2.5 | ✅ | Páginas com `defineForm:'json'` para dropdowns dinâmicos; `returnBinary` no AV-3 |
| Gmail | `n8n-nodes-base.gmail` | 2.2 | ✅ | Envio e send-and-wait (aprovação) |
| Gmail Trigger | `n8n-nodes-base.gmailTrigger` | 1.4 | ✅ | |
| Telegram | `n8n-nodes-base.telegram` | 1.2 | ✅ | Send-and-wait para aprovação |
| Google Gemini | `@n8n/n8n-nodes-langchain.googleGemini` | 1.2 | ✅ | Análise de imagem/documento (F06) |
| Gemini Chat Model | `@n8n/n8n-nodes-langchain.lmChatGoogleGemini` | 1.2 | ✅ | |
| Groq Chat Model | `@n8n/n8n-nodes-langchain.lmChatGroq` | 1 | ✅ | Opcional; trocado por Gemini Flash-Lite se a credencial faltar |
| Basic LLM Chain | `@n8n/n8n-nodes-langchain.chainLlm` | 1.9 | ✅ | `needsFallback` com modelo reserva na entrada 1 |
| Structured Output Parser | `@n8n/n8n-nodes-langchain.outputParserStructured` | 1.3 | ✅ | |
| Sentiment Analysis | `@n8n/n8n-nodes-langchain.sentimentAnalysis` | 1.1 | ✅ | F07 |
| Information Extractor | `@n8n/n8n-nodes-langchain.informationExtractor` | 1.2 | ✅ | |
| Remove Duplicates | `n8n-nodes-base.removeDuplicates` | 2 | ✅ | |
| Crypto | `n8n-nodes-base.crypto` | 1 | ✅ | |
| Postgres | `n8n-nodes-base.postgres` | 2.6 | ✅ | `queryReplacement` + `jsonb_to_record` |
| Discord | `n8n-nodes-base.discord` | 2 | ✅ | Webhook com `operation:'sendLegacy'`; aviso do validador na whitelist |
| Error Trigger | `n8n-nodes-base.errorTrigger` | 1 | ✅ | |
| n8n | `n8n-nodes-base.n8n` | 1 | ✅ | F14-B |
| Convert to File | `n8n-nodes-base.convertToFile` | 1.1 | ✅ | |
| Execute Workflow | `n8n-nodes-base.executeWorkflow` | 1.3 | ✅ | Chamada do SUB-LOG |
| Execute Workflow Trigger | `n8n-nodes-base.executeWorkflowTrigger` | 1.1 | ✅ | |
| HTTP Request | `n8n-nodes-base.httpRequest` | 4.2 | ✅ | Notion, leitura de cards do Trello e Apps Script (`httpQueryAuth`) |
| Google Sheets | `n8n-nodes-base.googleSheets` | 4.5 | ✅ | |
| Google Drive | `n8n-nodes-base.googleDrive` | 3 | ✅ | |
| Trello | `n8n-nodes-base.trello` | 1 | ✅ | Criar, atualizar e comentar |
| Merge | `n8n-nodes-base.merge` | 3.2 | ✅ | |
| If | `n8n-nodes-base.if` | 2.3 | ✅ | |
| Switch | `n8n-nodes-base.switch` | 3.4 | ✅ | |
| Set | `n8n-nodes-base.set` | 3.4 | ✅ | |

## 10.2 Itens obrigatórios por fluxo (preenchido na Onda 9)

Legenda: ✅ implementado no workflow gerado (conferido nos JSONs de `n8n/workflows/`) · ⏳ depende de execução real (chaves + liberação de testes).

| Item | F01 | F06 | F07 | F14 (A+B) | AV-1 | AV-2 | AV-3 | AV-4 |
|---|---|---|---|---|---|---|---|---|
| Trigger | ✅ Gmail Trigger | ✅ Form Trigger | ✅ Form Trigger + Schedule (SLA) | ✅ Error Trigger + Schedule | ✅ Form Trigger | ✅ Form Trigger | ✅ Form Trigger | ✅ Schedule |
| Múltiplas etapas | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Dois ou mais serviços externos | ✅ Gmail, Gemini, Notion, Telegram | ✅ Gemini, BrasilAPI, Sheets, Drive, Telegram, Gmail | ✅ Gemini, Supabase, Trello, Discord, Gmail | ✅ Supabase, Telegram, Discord, Gemini, API n8n | ✅ Gemini, Sheets, Apps Script, Gmail | ✅ Gemini, Sheets, Apps Script, Gmail | ✅ Sheets, Apps Script, Gemini, Gmail | ✅ Apps Script, Sheets, Gemini, Gmail |
| Manipulação de dados | ✅ Code, Crypto, Remove Duplicates | ✅ Code, Set | ✅ Code, Crypto | ✅ Code, Merge | ✅ Code, Set | ✅ Code, Set | ✅ Code, Crypto, Convert to File | ✅ Code, Split Out, Aggregate |
| Condicionais | ✅ If, Switch | ✅ If, Switch | ✅ If, Switch | ✅ If, Switch | ✅ If, Switch | ✅ If, Switch | ✅ If | ✅ If |
| IA | ✅ Gemini (chain + parser) | ✅ Gemini (análise de documento) | ✅ Sentiment + Gemini | ✅ Gemini (B) | ✅ Gemini + Groq opcional | ✅ Gemini | ✅ Gemini | ✅ Gemini + Groq opcional |
| Persistência | ✅ Notion + SUB-LOG | ✅ Sheets + Drive | ✅ Supabase + Trello | ✅ Supabase | ✅ Planilha via Apps Script | ✅ Planilha via Apps Script | ✅ Planilha + PDF no Drive via Apps Script | ✅ Planilha via Apps Script |
| Tratamento de erros | ✅ errorWorkflow = F14-A, onError/retry em 12 nós | ✅ F14-A, 13 nós | ✅ F14-A, 18 nós (+3 no SLA) | ✅ A: 6 nós; B: F14-A, 7 nós | ✅ F14-A, 9 nós | ✅ F14-A, 10 nós | ✅ F14-A, 10 nós | ✅ F14-A, 8 nós |
| Evidência de execução | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ |
| Credenciais seguras | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

"Credenciais seguras": nenhum segredo aparece nos JSONs. Os workflows usam os marcadores `@@CRED:<chave>`, `@@WF:<código>` e `@@CFG:<ENV>`, que `publicar.ts` resolve na hora de publicar a partir de `scripts/.env` (gitignored) e de `scripts/02-trabalho-tecnico/n8n/.credenciais.json`. O token do Apps Script fica numa credencial `httpQueryAuth` do n8n.

## 10.3 Log de execução

**07/11/2026**
- Plano aprovado com as decisões D1–D8, sem alterações.
- Repositório git iniciado; commit do estado inicial (ce9c46e).

**08/11/2026**
- **Onda 0 (d6bfe01).** Cópia de `n8n/instancia/.n8n/` e dos artefatos do trabalho anterior (JSONs v1 em `n8n/workflows/referencia/`). n8n 2.43.8 instalado localmente. O npm avisou que scripts de instalação foram bloqueados (allow-scripts), mas os binários nativos de sqlite3 e isolated-vm estão presentes; a execução ainda não foi testada.
- **Desvio:** cada fluxo é definido em `scripts/02-trabalho-tecnico/n8n/workflows/<fluxo>.ts` e gerado por `gerar.ts`, em vez de um `montar-*.ts` por fluxo. Motivo: um único gerador com helpers (`lib/nos.ts`) gera JSON determinístico e permite validar tudo com o mesmo comando. `build-code-nodes.ts` foi substituído por `lib/bundle.ts`.
- **Desvio:** o validador estático é o `validateWorkflow` do `@n8n/workflow-sdk` com os schemas de nós da versão instalada, somado a uma checagem própria de chaves desconhecidas.
- **Ondas 1–4 (dd25872, 78f2773, 9facf68, 0b3294f).** SUB-LOG, F14-A, F01 (+SETUP-GMAIL), F07 v2 (+SLA) e F06.
- **Desvio:** o F07 deixou de usar OpenAI e passou a usar Gemini, conforme a preferência por Gemini faturado.
- **Desvio:** o Discord usa a credencial de webhook com `operation:'sendLegacy'`. O schema do validador não conhece essa operação, então o aviso foi colocado numa lista de exceções.
- **Desvio:** as leituras de Notion e de cards do Trello usam HTTP Request com credencial pré-definida; criar, atualizar e comentar no Trello usa o nó nativo v1.
- **Ondas 5–8 (a5a3325, e0a46b6, e007756, e3174a0, a45a007).** Apps Script `agenda-voluntaria.gs` com as ações ping, gerarGrade, reservar, revisar, inscrever, encerrar e certificado, todas as gravações sob LockService. Fluxos AV-1, AV-1R, AV-2, AV-3 e AV-4.
- **Desvio:** o Apps Script foi testado por uma simulação em memória (`tests/apps-script`, via `vm`), porque a implantação real depende da conta do usuário.
- **Desvio:** o token do Apps Script vai na query string, porque o Apps Script não lê cabeçalhos da requisição.
- **Desvio:** o Groq ficou opcional (só AV-1, AV-4 e F14-B, sem dados pessoais). Se a credencial `groq` não existir, `publicar.ts` troca esses nós por Gemini Flash-Lite.
- **Onda 9 (23097cb).** F14-B antecipado para a mesma rodada das demais ondas, já que não dependia de execução.
- **Consolidação.** `README.md` na raiz, `CONFIGURACAO.md` (guia de chaves e implantação) e `arquivar-anteriores.ts` (arquiva os workflows antigos da instância copiada antes de publicar).
- **Desvio:** os scripts `criar-cred-trello.ts`, `criar-cred-n8napi.ts` e `criar-cred-n8n-header.ts` foram removidos, porque gravavam o formato antigo do mapa de credenciais; `criar-credenciais.ts` cobre esses casos. Os scripts de Trello passaram a ler `TRELLO_*` do `.env`.
- **Verificação estática:** 13 workflows válidos, 51 testes passando, `tsc` sem erros, 58 nós Code e 299 expressões sem erro de sintaxe.
- **Bloqueio:** publicação e testes reais aguardam as chaves (`CONFIGURACAO.md`) e a liberação do usuário. A D8 (copiar segredos do `.env` antigo) não foi aplicada, porque depende de confirmação; `N8N_API_KEY` está vazia.
