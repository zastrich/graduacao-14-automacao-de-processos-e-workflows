# **Graduação IA e Automação Digital**

## _Trabalho para a disciplina de Automação de Processos e Workflows_

### **AI Workflow: automações inteligentes de ponta a ponta com n8n**

> **Rascunho.** A implementação está pronta e validada estaticamente; faltam a configuração das chaves, a rodada de testes, os prints e o vídeo. Status por fluxo em `assets/trabalho/PLANO-IMPLEMENTACAO.md` (seção 10).

## O problema

Solicitações chegam por e-mail, formulários e outros sistemas e precisam ser analisadas, classificadas, encaminhadas e registradas à mão. Com mais volume, surgem retrabalho, duplicidade, atrasos e perda de histórico. O projeto automatiza cinco processos reais no n8n, com IA em todos eles, integrações com serviços externos e tratamento de erros pensado para produção.

## Os fluxos

| Código | Processo | Gatilho | Integrações | IA (Gemini) |
|---|---|---|---|---|
| F01 | Triagem de e-mails de suporte | Gmail (polling) | Gmail, Notion (API HTTP), Telegram, Supabase | Classifica, prioriza, analisa sentimento e resume |
| F06 | Reembolso com leitura de nota fiscal | Formulário com upload | Gemini (imagem/PDF), BrasilAPI, Gmail (aprovação do gestor e avisos), Google Drive, Google Sheets | Lê o comprovante e devolve JSON; a decisão é por regra ou do gestor |
| F07 | Triagem de reclamações v2 (evolução do trabalho anterior) | Formulário | Trello, Supabase, Discord, Gmail | Sentimento + decisão de encaminhamento com contexto dos chamados abertos |
| F14 | Central de erros e relatório diário | Error Trigger / Schedule | Supabase, Telegram, Discord, API do n8n | Análise das causas e ações sugeridas |
| AV | Agenda Voluntária de uma instituição social | Formulários + Schedule | Google Sheets, Google Apps Script (reserva, inscrição, PDF), Gmail | Revisa e divulga atividades, recomenda turmas, resume relatos |

**Agenda Voluntária:** uma instituição que atende crianças, adolescentes órfãos e famílias de baixa renda divulga 4 salas em slots de 30 minutos. O voluntário escolhe sala e horário com pelo menos 7 dias de antecedência e define o número de vagas (AV-1); os alunos se inscrevem até lotar, com lista de espera (AV-2); depois da aula o voluntário registra a presença e baixa o certificado em PDF (AV-3); uma rotina diária envia lembretes e resume a agenda para a coordenação (AV-4).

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

**Padrões aplicados em todos os fluxos:** log de cada execução (`execucoes_log`), Error workflow central com alerta agrupado, Retry On Fail e saída de erro nos nós externos, validação da entrada logo após o gatilho, bloqueio de duplicidade (hash), credenciais só no cofre do n8n, IA com saída estruturada e modelo de reserva, e decisão final humana nos casos críticos.

## Como foi construído

Os workflows são definidos em TypeScript (`scripts/n8n/workflows/`), gerados como JSON (`n8n/workflows/`), conferidos com o validador oficial do n8n (`@n8n/workflow-sdk`) e publicados pela API pública do n8n. As regras de negócio dos Code nodes ficam em `scripts/n8n/regras/` com testes automatizados.

## Como executar

Guia completo: [`assets/trabalho/CONFIGURACAO.md`](assets/trabalho/CONFIGURACAO.md).

```bash
cd scripts
npm install
npm run n8n:install        # n8n 2.43.8 do projeto
npm run n8n:start          # em outro terminal
npm run n8n:credenciais    # após preencher scripts/.env
npm run n8n:sql
npm run n8n:publicar
```

Verificações sem instância: `npm run n8n:validar`, `npm run test:n8n`.

## Estrutura

```text
.
├── assets/trabalho/        # enunciado, planejamento, plano de implementação e guia de configuração
├── n8n/
│   ├── instancia/          # n8n 2.43.8 (dados .n8n/ fora do Git)
│   ├── workflows/          # JSON gerado de cada workflow + manifesto; referencia/ = trabalho anterior
│   ├── code/               # JavaScript dos Code nodes (gerado das regras em TypeScript)
│   ├── sql/                # schema do Supabase
│   └── dados/              # dados fictícios e cabeçalhos de planilha
└── scripts/
    ├── apps-script/        # Apps Script da Agenda Voluntária
    └── n8n/
        ├── workflows/      # definição dos fluxos
        ├── regras/         # regras de negócio (testadas)
        ├── lib/            # construtor de workflows, nós, credenciais, publicação
        └── tests/
```

## Evidências

_(a preencher após a rodada de testes: prints do canvas, execuções com sucesso e com erro tratado, Notion, Trello, Sheets, Telegram, Discord, e-mails e certificado.)_

## Autor

**Robert Fernando Schweppe** — Graduação em IA e Automação Digital, UniFECAF.
