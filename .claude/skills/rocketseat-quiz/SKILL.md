---
name: rocketseat-quiz
description: Fluxo e seletores para responder quizzes na plataforma Rocketseat (FTR) com o MCP Playwright: começar, capturar pergunta por snapshot, escolher alternativa por tecla numérica, confirmar, avançar, finalizar e continuar. Use quando o usuário pedir para fazer ou resolver um quiz da Rocketseat.
---
# Skill: Automação de Quizzes Rocketseat

Este documento descreve o fluxo para responder quizzes na plataforma Rocketseat usando as ferramentas MCP Playwright do Claude Code (servidor `playwright` em `.mcp.json`).

## Fluxo de Operação
```
1. mcp__playwright__browser_navigate  → URL do quiz
2. mcp__playwright__browser_click     → "Começar" (ou mcp__playwright__browser_press_key → "Enter")
3. LOOP para cada questão:
   a. mcp__playwright__browser_snapshot  → capturar pergunta e alternativas
   b. [LLM analisa e identifica resposta correta]
   c. mcp__playwright__browser_press_key → número da alternativa (1, 2, 3 ou 4)
   d. mcp__playwright__browser_press_key → "Enter" (confirmar)
   e. mcp__playwright__browser_press_key → "Enter" (próxima pergunta)
4. mcp__playwright__browser_click     → "Finalizar" (última questão)
5. mcp__playwright__browser_click     → "Continuar" (voltar ao curso)
```

## Seletores
| Elemento | Seletor |
|---|---|
| Botão Começar | `button:has-text("Começar")` |
| Texto da Pergunta | `main p` (primeiro parágrafo do main) |
| Alternativas | `[role="radiogroup"] div` ou botões numerados |
| Botão Confirmar | `button:has-text("Confirmar")` |
| Botão Próximo | `button:has-text("Próximo")` |
| Botão Finalizar | `button:has-text("Finalizar")` |
| Botão Continuar | `button:has-text("Continuar")` |

## Atalhos de Teclado
* Teclas `1` a `9`: selecionar alternativa correspondente.
* `Enter`: confirmar seleção / avançar para próxima / finalizar.

## Observações
* Sempre capture o snapshot antes de responder para garantir que o texto da pergunta está visível.
* Se o quiz usar navegação por clique (sem teclado), use `mcp__playwright__browser_click` na alternativa identificada no snapshot.
* Após finalizar, verifique com `mcp__playwright__browser_snapshot` se o resultado foi registrado corretamente antes de avançar.
