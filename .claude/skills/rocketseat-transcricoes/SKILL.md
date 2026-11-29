---
name: rocketseat-transcricoes
description: Captura as transcrições de todas as aulas de uma disciplina da Faculdade de Tecnologia Rocketseat (ftr.rocketseat.com.br) via MCP Playwright e gera um Markdown por módulo em assets/transcrição/, usando scripts/01-estudo/capturar-transcricoes.ts e formatar-transcricao.ts. Use quando o usuário pedir transcrições, material de estudo das aulas ou resumo de uma disciplina da FTR.
---
# Captura de transcrições da Rocketseat (FTR)

Instruções para capturar as transcrições de todas as aulas de uma disciplina
da plataforma Faculdade de Tecnologia Rocketseat (`ftr.rocketseat.com.br`),
usando o **MCP Playwright** configurado em `.mcp.json` (servidor `playwright`) no Claude Code.

Script relacionado: `scripts/01-estudo/capturar-transcricoes.ts` (captura) e
`scripts/01-estudo/formatar-transcricao.ts` (formatação em Markdown).

## Pré-requisitos
1. O navegador do MCP Playwright deve estar aberto e o usuário **logado** na
   FTR. Se não estiver logado, navegue até `https://ftr.rocketseat.com.br` e
   aguarde o login manual do usuário antes de continuar.
2. Confirme a disciplina alvo. No topo de `scripts/01-estudo/capturar-transcricoes.ts`
   ajuste, se necessário:
   - `JOURNEY_SLUG` (ex.: `produtividade-e-gestao-do-tempo`)
   - `DISCIPLINA` (nome legível, ex.: `Produtividade e Gestão do Tempo`)

## Como o script funciona (contexto técnico descoberto)
- A transcrição de cada aula vem do endpoint interno:
  `GET https://skylab-api.rocketseat.com.br/lessons/{lessonId}/transcription`
  → JSON `[{ start, end, text }, ...]`.
- A autenticação é `authorization: Bearer <token>` + `tenant-id`. O token fica
  no cookie `skylab_next_access_token_v4`. O app injeta esses headers via
  interceptor, então um `fetch` manual sem os headers retorna 401.
- O `lessonId` (UUID) **não** está exposto em href, `localStorage` ou
  `__NEXT_DATA__`, apenas no estado interno do React. Por isso a captura é
  feita **espiando a resposta** que o próprio app dispara ao abrir a aba
  "Transcrição" (`page.on('response')`), em vez de refazer a requisição.
- Fluxo por aula (validado): abrir a sala → clicar no botão da aula na sidebar
  → clicar na aba "Transcrição" → capturar a resposta 200 de `/transcription`.
- A estrutura de módulos vem de
  `GET /v2/journeys/{JOURNEY_SLUG}/details/progress/temp`. Os slugs das salas
  são resolvidos pelos links `/sala/...` da página `/conteudos`.

## Como executar (passo a passo do agente)
O script **não** roda com `node`/`ts-node`. O corpo executável é a função
`run(page)` de `scripts/01-estudo/capturar-transcricoes.ts`, que roda dentro do
navegador logado do MCP.

1. Leia o conteúdo de `scripts/01-estudo/capturar-transcricoes.ts`.
2. Chame a ferramenta `mcp__playwright__browser_run_code_unsafe` passando uma
   função `async (page) => { ... }` que contenha o corpo de `run` (ou que
   importe/cole as funções `run` e `capturarTranscricaoDaAula`) e retorne o
   objeto `ResultadoCaptura`.
   - Dica: para disciplinas grandes (ex.: módulo com 19 aulas), execute
     **um módulo por vez** para evitar timeouts, acumulando os resultados.
3. Com o `ResultadoCaptura` em mãos, gere um arquivo Markdown por módulo
   usando `gerarArquivos()` de `scripts/01-estudo/formatar-transcricao.ts` (ou aplique a
   mesma formatação) e grave em `assets/transcrição/`.

## Saída esperada
- Pasta: `assets/transcrição/` (na raiz do projeto).
- Um arquivo Markdown por módulo, nomeado `NN-slug-do-modulo.md`
  (ex.: `01-gestao-do-tempo-e-produtividade.md`).
- Cada arquivo contém: nome da disciplina, identificação do módulo, e, por
  aula, título + duração + texto transcrito corrido.

## Restrições
- Não tentar logar automaticamente; aguardar o login do usuário.
- Se aparecer CAPTCHA ou verificação de identidade, interromper e pedir ajuda.
- Não refazer `fetch` manual da transcrição (retorna 401); usar a captura de
  resposta via UI.
