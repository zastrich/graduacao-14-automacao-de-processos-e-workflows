---
name: rocketseat-lesson
description: Seletores CSS e fluxo passo a passo para assistir aulas na plataforma Rocketseat (FTR) com o MCP Playwright: dar play no iframe do player, ajustar 2x, esperar T/2, marcar como assistida e ir ao próximo conteúdo. Use ao automatizar uma aula, interagir com o iframe do vídeo ou checar módulos concluídos.
---
# Skill: Automação de Aulas Rocketseat

Este documento descreve os seletores e o fluxo para assistir aulas na plataforma Rocketseat (FTR) usando as ferramentas MCP Playwright do Claude Code (servidor `playwright` em `.mcp.json`).

## 1. Seletores CSS Importantes

### Video Player (Iframe)
* **Iframe:** `iframe[title="Rocketseat Bunny Video"]`
* **Play/Pause:** `button[aria-label="Play"]`, `button[aria-label="Pause"]`
* **Settings:** `button[aria-label="Settings"]`
* **Playback Speed Menu:** `menuitem:has-text("Speed")`
* **Speed 2x Option:** `menuitemradio:has-text("2×")`

### Controle da Aula
* **Botão Marcar como Assistida:** `button:has-text("Marcar como assistida")`
* **Botão Próximo Conteúdo:** `button:has-text("Próximo conteúdo")`
* **Status Concluído:** Mudança de ícone/cor na sidebar (classe `.completed` ou `img[alt*="concluída"]`).

## 2. Fluxo de Operação (Fast-Track)
```
1. mcp__playwright__browser_navigate        → URL da aula
2. mcp__playwright__browser_wait_for        → text: "Marcar como assistida"
3. mcp__playwright__browser_snapshot        → mapear elementos do player
4. mcp__playwright__browser_evaluate        → entrar no contexto do iframe e clicar em Play
5. mcp__playwright__browser_evaluate        → abrir Settings → Speed → 2x
6. mcp__playwright__browser_wait_for        → time: T/2 segundos
7. mcp__playwright__browser_click           → "Marcar como assistida"
8. mcp__playwright__browser_click           → "Próximo conteúdo"
```

## 3. Interação com Iframe
O player de vídeo fica dentro de um iframe. Para interagir com ele, use `mcp__playwright__browser_evaluate`:
```javascript
// Exemplo: clicar no Play dentro do iframe
async (page) => {
  const frame = page.frame({ url: /bunny/ });
  await frame.click('button[aria-label="Play"]');
}
```

## 4. Cálculo de Tempo de Espera
* Obter duração $T$ da aula (ex: `22:45` = 1365 segundos).
* Calcular $E = T / 2$ (ex: 682 segundos).
* Usar `mcp__playwright__browser_wait_for` com `time: E`.

## 5. Identificação de Módulos Concluídos
* Módulo concluído: círculo/checkmark verde na sidebar.
* Seletor: `div:has(> img[alt*="concluída"])` ou verificar mudança de classe no container.
