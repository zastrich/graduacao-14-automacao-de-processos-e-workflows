---
name: browser-navigation
description: Como usar as ferramentas do MCP Playwright (mcp__playwright__browser_*) no Claude Code para abrir páginas, aguardar login manual do usuário, tirar snapshot/screenshot e interagir com elementos e iframes. Use sempre que a tarefa exigir controlar o navegador (Trello, Miro, Rocketseat, YouTube Studio etc.).
---
# Skill: Navegação pelo Navegador no Claude Code

Este documento descreve como utilizar as ferramentas MCP Playwright (servidor `playwright`, configurado em `.mcp.json`) para acessar páginas web e interagir com elementos diretamente.

## 1. Ferramentas Disponíveis
No Claude Code, o controle de navegador é feito via MCP Playwright. As ferramentas são chamadas diretamente, sem necessidade de subagente intermediário:

| Ferramenta | Uso |
|---|---|
| `mcp__playwright__browser_navigate` | Navegar para uma URL |
| `mcp__playwright__browser_snapshot` | Capturar estado de acessibilidade do DOM |
| `mcp__playwright__browser_take_screenshot` | Tirar screenshot da página |
| `mcp__playwright__browser_click` | Clicar em elemento |
| `mcp__playwright__browser_type` | Digitar em campo |
| `mcp__playwright__browser_press_key` | Pressionar tecla |
| `mcp__playwright__browser_wait_for` | Aguardar texto aparecer/desaparecer |
| `mcp__playwright__browser_find` | Buscar elemento no snapshot |
| `mcp__playwright__browser_evaluate` | Executar JavaScript na página |
| `mcp__playwright__browser_select_option` | Selecionar opção em dropdown |

## 2. Fluxo para Aguardar Login Manual
Quando o acesso requer intervenção do usuário para login:
1. Navegar para a URL com `mcp__playwright__browser_navigate`.
2. Usar `mcp__playwright__browser_wait_for` com texto indicativo de sessão ativa (ex: `"Marcar como assistida"`, `"Módulos"`, `"Progresso"`).
3. Após detecção, tirar screenshot com `mcp__playwright__browser_take_screenshot` para confirmar o estado logado.
4. Prosseguir com a automação.

## 3. Exemplo de Fluxo de Acesso
```
1. mcp__playwright__browser_navigate → URL do curso
2. mcp__playwright__browser_wait_for → text: "Marcar como assistida"  (aguarda login)
3. mcp__playwright__browser_take_screenshot → confirma dashboard carregada
4. mcp__playwright__browser_snapshot → mapeia elementos da sidebar
```

## 4. Boas Práticas
* Sempre tire um snapshot antes de interagir para confirmar que os elementos esperados estão presentes.
* Use `mcp__playwright__browser_find` para localizar elementos pelo texto antes de usar seletores CSS.
* Se um elemento estiver dentro de um iframe, use `mcp__playwright__browser_evaluate` para interagir com o contexto do iframe.
