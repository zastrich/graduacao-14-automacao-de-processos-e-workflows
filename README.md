
# **Graduação IA e Automação Digital - 3º Semestre**

## _Trabalho para a disciplina de Automação de Processos e Workflows_

### **AI Workflow: automações inteligentes de ponta a ponta com n8n**

Cinco processos reais automatizados no n8n, com IA (Gemini) em todos eles, integrações com serviços externos e tratamento de erros pensado para produção. São 13 workflows publicados, 51 testes automatizados das regras de negócio e uma rodada de testes ponta a ponta com contas reais. Essa rodada encontrou 9 defeitos, e todos foram corrigidos.

## Vídeo de demonstração (Pitch)

[![Assista ao vídeo](https://img.youtube.com/vi/c3SkA3wx-i0/maxresdefault.jpg)](https://youtu.be/c3SkA3wx-i0)

## O Problema

Solicitações chegam por e-mail, formulários e outros sistemas. Alguém precisa ler cada uma, decidir o que fazer, copiar os dados para outra ferramenta e avisar outra pessoa. Com mais volume surgem retrabalho, duplicidade, atrasos e perda de histórico. Quando uma automação falha, ninguém fica sabendo.

## A Solução

1. **Um padrão único em todos os fluxos.** A cadeia é sempre a mesma: gatilho, validação da entrada, IA, regras de negócio, integrações, log e central de erros.
2. **A IA classifica e lê, e o código decide.** O Gemini classifica, analisa sentimento, lê imagens e PDFs e resume, sempre com saída estruturada e modelo de reserva. As decisões de política (limites, prazos, duplicidade) ficam em regras testadas.
3. **Uma pessoa aprova o que é crítico.** Reembolsos acima do limite vão para o gestor decidir por e-mail. Atividades sensíveis para crianças passam pela coordenação.
4. **Nada se perde.** Cada execução é registrada no Supabase. As falhas caem numa central que remove segredos, agrupa erros iguais e alerta uma vez por hora.
5. **Credenciais só no cofre do n8n.** Nenhuma chave aparece no código nem nos JSONs dos workflows.

## Os fluxos

| Código | Processo | Gatilho | Integrações | IA (Gemini) |
|---|---|---|---|---|
| F01 | Triagem de e-mails de suporte | Gmail (polling) | Gmail, Notion (API HTTP), Telegram, Supabase | Classifica, prioriza, analisa sentimento e resume sem dados pessoais |
| F06 | Reembolso com leitura de nota fiscal | Formulário com upload | Gemini (imagem/PDF), BrasilAPI, Gmail (aprovação do gestor e avisos), Google Drive, Google Sheets | Lê o comprovante e devolve JSON; a decisão é por regra ou do gestor |
| F07 | Triagem de reclamações v2 (+ F07-SLA) | Formulário / Schedule | Trello, Supabase, Discord, Gmail | Sentimento e decisão de encaminhamento com o contexto dos chamados abertos |
| F14 | Central de erros (F14-A) e relatório diário (F14-B) | Error Trigger / Schedule | Supabase, Telegram, Discord, API do n8n | Análise das causas e ações sugeridas |
| AV | Agenda Voluntária de uma instituição social (AV-1, AV-1R, AV-2, AV-3, AV-4) | Formulários + Schedule | Google Sheets, Google Apps Script (reserva, inscrição, PDF), Google Drive, Gmail | Revisa e divulga atividades, recomenda turmas e resume relatos |

Workflows de apoio: **SUB-LOG** (registro de cada execução no Supabase) e **SETUP-GMAIL** (criação dos rótulos do F01).

**Agenda Voluntária:** uma instituição que atende crianças, adolescentes órfãos e famílias de baixa renda divulga 4 salas em horários de 30 minutos.
- **AV-1:** o voluntário escolhe sala e horário com pelo menos 7 dias de antecedência e define o número de vagas.
- **AV-1R:** a coordenação revisa as atividades que a IA marcou como sensíveis.
- **AV-2:** os alunos se inscrevem, com sugestões por interesse, até lotar. Depois disso, entram na lista de espera.
- **AV-3:** depois da aula, o voluntário registra a presença e baixa o certificado em PDF.
- **AV-4:** uma rotina diária envia lembretes e resume a agenda para a coordenação.

## Arquitetura

```mermaid
flowchart LR
  subgraph N8N["n8n 2.43.8 local"]
    F01["F01 Triagem e-mails"]
    F06["F06 Reembolso"]
    F07["F07 Reclamações v2"]
    AV["AV-1 a AV-4 Agenda"]
    SUB["SUB Registrar log"]
    F14["F14-A/B Central de erros"]
  end
  F01 --> SUB
  F06 --> SUB
  F07 --> SUB
  AV --> SUB
  SUB --> SB["Supabase (logs, incidentes, reclamações)"]
  F01 -.->|"erro"| F14
  F06 -.->|"erro"| F14
  F07 -.->|"erro"| F14
  AV -.->|"erro"| F14
  F14 --> SB
  AV --> GAS["Apps Script (trava, PDF)"]
  N8N --> GEM["Gemini API"]
```

Fluxo de dados: evento (e-mail, formulário, agenda) → validação e bloqueio de duplicidade (hash) → IA com saída estruturada → regras de negócio → ações nos sistemas integrados → log no Supabase → central de erros em caso de falha.

**Padrões aplicados em todos os fluxos:**
- log de cada execução (`execucoes_log`)
- Error workflow central com alerta agrupado
- Retry On Fail e saída de erro nos nós externos
- validação da entrada logo após o gatilho
- bloqueio de duplicidade (hash)
- credenciais só no cofre do n8n
- IA com saída estruturada e modelo de reserva
- decisão final humana nos casos críticos

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Orquestração | n8n 2.43.8 (instância local do projeto) |
| IA | Google Gemini (modelo principal + reserva), via nós LangChain do n8n |
| Definição dos workflows | TypeScript (`tsx`) → JSON, conferido com `@n8n/workflow-sdk` |
| Regras de negócio | TypeScript transpilado para os Code nodes, com testes (`node --test`) |
| Banco de dados | Supabase (Postgres): `execucoes_log`, `incidentes`, `relatorios_erros`, `reclamacoes` |
| Agenda Voluntária | Google Sheets + Google Apps Script (LockService para reservas, geração de PDF) |
| Testes ponta a ponta | Scripts TypeScript (`scripts/02-trabalho-tecnico/n8n/e2e.ts`, `submeter-*.ts`) |
| Vídeo de pitch | ElevenLabs (narração), playwright-core (gravação de tela), FFmpeg (montagem) |

## Integrações / Ferramentas

| Integração | Protocolo | Autenticação | Função |
|---|---|---|---|
| Gmail | Nós Gmail do n8n (incl. Send and Wait) | OAuth (`{{GOOGLE_OAUTH_CLIENT_ID}}`, `{{GOOGLE_OAUTH_CLIENT_SECRET}}`) | Entrada do suporte, respostas, avisos e aprovação do gestor |
| Google Sheets / Drive | Nós Google do n8n | OAuth (mesma credencial) | Planilhas de reembolsos e da agenda; comprovantes e certificados |
| Google Apps Script | Web App (HTTP) | Token (`{{APPS_SCRIPT_TOKEN}}`) | Reserva com trava, inscrição e PDF do certificado |
| Gemini | Nós LangChain do n8n | Chave (`{{GEMINI_API_KEY}}`) | Classificação, sentimento, leitura de comprovantes e resumos |
| Notion | API REST (HTTP Request) | Token (`{{NOTION_TOKEN}}`) | Tarefas do suporte no banco "Suporte" |
| Trello | Nó Trello do n8n | Chave + token (`{{TRELLO_API_KEY}}`, `{{TRELLO_TOKEN}}`) | Cards das reclamações por nível (N1, N2, N3, Concluído) |
| Telegram | Bot API | Token (`{{TELEGRAM_BOT_TOKEN}}`) | Alertas urgentes do suporte e erros graves |
| Discord | Webhook | URL (`{{DISCORD_WEBHOOK_URL}}`) | Alertas de reclamações, SLA, erros e relatório diário |
| Supabase | Postgres | Connection string (`{{SUPABASE_DB_URL}}`) | Logs, incidentes, relatórios e reclamações |
| BrasilAPI | REST público | — | Conferência do CNPJ do emitente da nota |
| API do n8n | REST | Chave (`{{N8N_API_KEY}}`) | Publicação dos workflows e dados do relatório de erros |

## Screenshots

### F01 · Triagem de e-mails de suporte

![Execução do F01 triando 4 e-mails: urgente, dúvida, spam e tentativa de injeção de prompt](assets/prints/exec-f01-triagem-4-emails.png)

### F07 · Triagem de reclamações v2

![Execução do F07: caso novo encaminhado para atendimento humano (N2) com alerta no Discord](assets/prints/exec-f07-novo-humano.png)

![Execução do F07-SLA: alerta de reclamações paradas no N2 há mais de 48 horas](assets/prints/exec-f07-sla.png)

### F06 · Reembolso com leitura de nota fiscal

![Execução do F06: comprovante lido pelo Gemini, CNPJ conferido e aprovação automática dentro da política](assets/prints/exec-f06-aprovado-automatico.png)

### Agenda Voluntária

![AV-1: cadastro de atividade com revisão da IA e escolha de horário livre](assets/prints/exec-av1-cadastro-atividade.png)

![AV-1R: revisão da coordenação aprovando a atividade](assets/prints/exec-av1r-revisao-aprovada.png)

![AV-2: inscrição de aluno entrando na lista de espera de uma turma lotada](assets/prints/exec-av2-lista-de-espera.png)

![AV-3: encerramento da turma com presença e geração do certificado](assets/prints/exec-av3-encerramento-certificado.png)

![AV-4: rotina diária com lembretes e resumo para a coordenação](assets/prints/exec-av4-rotina-diaria.png)

![Certificado em PDF gerado pelo Apps Script para o voluntário](assets/prints/certificado-voluntario-exemplo.png)

### F14 · Central de erros

![F14-A: erro de severidade alta registrado, com segredos removidos e alerta no Telegram](assets/prints/exec-f14a-erro-alta.png)

![F14-B: relatório diário de erros escrito pela IA e enviado ao Discord](assets/prints/exec-f14b-relatorio.png)

## Resultados dos testes

Os testes ponta a ponta foram executados em 22/11/2026 com contas e serviços reais. O detalhamento por fluxo, com os números das execuções, está em [`assets/trabalho/EVIDENCIAS-TESTES.md`](assets/trabalho/EVIDENCIAS-TESTES.md).

- **F01:** uma tentativa de injeção de prompt ("ignore as instruções…") foi tratada como o que era, uma cobrança duplicada (financeiro, alta). Respostas automáticas que voltavam à caixa foram descartadas, sem laço.
- **F06:** os cenários testados foram aprovação automática, comprovante duplicado reprovado, foto desfocada (pedido de reenvio), formato inválido e exceção decidida pelo gestor por e-mail (aprovar e reprovar). Três pedidos simultâneos geraram três linhas na planilha.
- **F07:** todos os ramos foram testados: resolvido pela IA, ligado a um chamado existente, atendimento humano, duplicado e inválido.
- **Apps Script:** três reservas simultâneas para o mesmo horário geraram exatamente uma reserva e duas recusas (`slot_ocupado`).
- **F14:** segredos e e-mails aparecem redigidos nos alertas. Quando o modelo principal do Gemini respondeu 503, o modelo reserva assumiu sozinho.
- **9 defeitos encontrados e corrigidos:** pareamento de itens em lote, parser rígido com `null`, laço de respostas no F01, referência ao Switch, lista de espera inalcançável, limite de tokens do modelo, corrida no append do Google Sheets e outros. A tabela completa está nas evidências.

## Como foi construído

Os workflows são definidos em TypeScript (`scripts/02-trabalho-tecnico/n8n/workflows/`) e gerados como JSON (`n8n/workflows/`). Depois são conferidos com o validador oficial do n8n (`@n8n/workflow-sdk`) e publicados pela API pública do n8n. As regras de negócio dos Code nodes ficam em `scripts/02-trabalho-tecnico/n8n/regras/`, com testes automatizados.

## Como Executar

Guia completo: [`assets/trabalho/CONFIGURACAO.md`](assets/trabalho/CONFIGURACAO.md).

```bash
cd scripts
npm install
npm run n8n:install        # n8n 2.43.8 do projeto
npm run n8n:start          # em outro terminal
npm run n8n:credenciais    # após preencher scripts/.env
npm run n8n:sql            # schema do Supabase
npm run n8n:publicar       # gera, valida e publica os workflows
```

1. **Subir o n8n:** `npm run n8n:install` e `npm run n8n:start` (http://localhost:5678).
2. **Preencher os segredos** em `scripts/.env`, que fica fora do Git:

   ```bash
   N8N_API_KEY={{N8N_API_KEY}}
   GEMINI_API_KEY={{GEMINI_API_KEY}}
   SUPABASE_DB_URL={{SUPABASE_DB_URL}}
   GOOGLE_OAUTH_CLIENT_ID={{GOOGLE_OAUTH_CLIENT_ID}}
   GOOGLE_OAUTH_CLIENT_SECRET={{GOOGLE_OAUTH_CLIENT_SECRET}}
   NOTION_TOKEN={{NOTION_TOKEN}}
   TRELLO_API_KEY={{TRELLO_API_KEY}}
   TRELLO_TOKEN={{TRELLO_TOKEN}}
   TELEGRAM_BOT_TOKEN={{TELEGRAM_BOT_TOKEN}}
   DISCORD_WEBHOOK_URL={{DISCORD_WEBHOOK_URL}}
   APPS_SCRIPT_URL={{APPS_SCRIPT_URL}}
   APPS_SCRIPT_TOKEN={{APPS_SCRIPT_TOKEN}}
   ```

3. **Criar as credenciais no n8n:** `npm run n8n:credenciais`. Elas ficam só no cofre do n8n.
4. **Aplicar o schema do Supabase:** `npm run n8n:sql`.
5. **Publicar os workflows:** `npm run n8n:publicar`. Depois, rode o SETUP-GMAIL uma vez para criar os rótulos.

Verificações sem instância: `npm run n8n:validar` e `npm run test:n8n`.

## Estrutura

```text
.
├── README.md                 # este arquivo
├── assets/
│   ├── trabalho/             # enunciado, planejamento, plano, configuração e evidências dos testes
│   ├── prints/               # 13 prints das execuções + certificado de exemplo (PDF e PNG)
│   ├── roteiro/              # ROTEIRO-PITCH.md e narracao.json do vídeo
│   └── video/                # pitch.mp4 (fora do Git; publicado no YouTube)
├── n8n/
│   ├── instancia/            # n8n 2.43.8 (dados .n8n/ fora do Git)
│   ├── workflows/            # JSON gerado de cada workflow + manifesto; referencia/ = trabalho anterior
│   ├── code/                 # JavaScript dos Code nodes (gerado das regras em TypeScript)
│   ├── sql/                  # schema do Supabase
│   └── dados/                # dados fictícios (comprovantes de teste) e cabeçalhos de planilha
└── scripts/                  # organizado pelas fases da disciplina
    ├── 01-estudo/            # transcrição das aulas (capturar-transcricoes, formatar-transcricao, gerar-markdown)
    ├── 02-trabalho-tecnico/
    │   ├── apps-script/      # Apps Script da Agenda Voluntária
    │   └── n8n/
    │       ├── workflows/    # definição dos fluxos em TypeScript
    │       ├── regras/       # regras de negócio (testadas)
    │       ├── lib/          # construtor de workflows, nós, credenciais, publicação
    │       ├── e2e.ts        # testes ponta a ponta
    │       └── tests/        # testes automatizados
    ├── 03-trabalho-teorico/  # read_pdf.ts, populate-doc.gs (gera o Google Docs), baixar-pdf-doc.ts
    └── 04-video-pitch/
        ├── audio/            # gerar-narracao.ts (narração com ElevenLabs)
        ├── video/            # gravação de tela (playwright-core) e montagem (FFmpeg)
        └── publicacao/       # publicar-youtube.mts e yt-conferir.mts (YouTube Studio)
```

Documentos relacionados:

- Guia de configuração: [`assets/trabalho/CONFIGURACAO.md`](assets/trabalho/CONFIGURACAO.md)
- Evidências dos testes: [`assets/trabalho/EVIDENCIAS-TESTES.md`](assets/trabalho/EVIDENCIAS-TESTES.md)
- Planejamento dos fluxos: [`assets/trabalho/PLANEJAMENTO-FLUXOS.md`](assets/trabalho/PLANEJAMENTO-FLUXOS.md)
- Roteiro do pitch: [`assets/roteiro/ROTEIRO-PITCH.md`](assets/roteiro/ROTEIRO-PITCH.md)
- Vídeo: <https://youtu.be/c3SkA3wx-i0>

## Autor

**Robert Fernando Schweppe** — Graduação em IA e Automação Digital, UniFECAF.
