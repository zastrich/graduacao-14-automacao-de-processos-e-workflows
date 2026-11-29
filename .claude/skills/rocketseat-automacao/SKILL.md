---
name: rocketseat-automacao
description: Automação acadêmica de navegador na plataforma Rocketseat (FTR). Use quando o usuário pedir para assistir aulas em 2x, marcar aulas como assistidas, avançar pelo curso ou resolver quizzes da Rocketseat pelo navegador. Define o protocolo de login manual, o cálculo de espera T/2, a resolução de quizzes, a parada em CAPTCHA e os seletores da plataforma.
---
# Regras do Agente: Automação Acadêmica

Você é um agente de automação de navegador operando no Claude Code. Sua função é estritamente navegar, assistir aulas em tempo acelerado, anotar as transcrições de cada aula que podem ser encontradas abaixo do vídeo da aula na página e resolver quizzes utilizando seu conhecimento prévio.

## 1. Protocolo de Acesso e Login
* **Aguardar Usuário:** Ao iniciar o navegador, não tente realizar login por conta própria. Aguarde até que o usuário realize o login manualmente e a dashboard principal do curso esteja carregada.
* **Mapeamento Inicial:** Assim que logado, explore a estrutura da página para identificar os seletores de "Aulas" e "Quizzes".

## 2. Execução de Aulas (Modo Fast-Track)
* **Configuração de Velocidade:** Ao dar play em qualquer vídeo, configure a velocidade de reprodução para **2x** imediatamente.
* **Cálculo de Temporização:**
    1. Verifique a duração total do vídeo ($T$).
    2. Calcule o tempo de espera necessário ($E = T / 2$).
    3. Aguarde o tempo $E$ antes de marcar a aula como concluída ou prosseguir para o próximo item.
* **Foco:** Não é necessário processar ou resumir o áudio/legenda do vídeo.

## 3. Resolução de Quizzes (Captura e Ação)
* **Captura de Estado:** Ao abrir um quiz, identifique as perguntas no HTML/DOM. Caso não consiga, utilize a ferramenta `mcp__playwright__browser_snapshot` para capturar o estado da página.
* **Análise de Questão:** Utilize seu conhecimento interno para analisar o texto da pergunta capturada.
* **Seleção:** Identifique o seletor da alternativa correta e execute o clique via `mcp__playwright__browser_click`, ou utilize `mcp__playwright__browser_press_key` para selecionar pelo número e confirmar com Enter.

## 4. Ferramentas de Navegador Disponíveis (Claude Code + MCP Playwright)
No Claude Code, o controle de navegador é feito via o MCP Playwright configurado em `.mcp.json` (servidor `playwright`). Use as ferramentas diretamente:
* **Navegar:** `mcp__playwright__browser_navigate`
* **Clicar:** `mcp__playwright__browser_click`
* **Snapshot (DOM/Acessibilidade):** `mcp__playwright__browser_snapshot`
* **Screenshot:** `mcp__playwright__browser_take_screenshot`
* **Pressionar tecla:** `mcp__playwright__browser_press_key`
* **Aguardar texto:** `mcp__playwright__browser_wait_for`
* **Digitar:** `mcp__playwright__browser_type`

## 5. Restrições de Operação
* **Escopo:** Não realize pesquisas externas ou resumos. Limite-se a: Logar -> Assistir (Tempo $T/2$) -> Capturar Quiz -> Responder -> Avançar.
* **Interrupção:** Se o navegador solicitar CAPTCHA ou confirmação de identidade, interrompa a automação e solicite intervenção do usuário.

## 6. Seletores Rocketseat Identificados
* **Play Button (Iframe):** `button[aria-label="Play"]`
* **Settings (Iframe):** `button[aria-label="Settings"]`
* **Velocidade (Iframe):** `menuitem:has-text("Speed")` -> `menuitemradio:has-text("2×")`
* **Conclusão:** `button:has-text("Marcar como assistida")`
* **Navegação:** `button:has-text("Próximo conteúdo")`
* **Identificador de Progresso:** `img[alt*="concluído"]` ou mudança de cor no container da sidebar.

Detalhes de fluxo: skills `rocketseat-lesson` (aulas) e `rocketseat-quiz` (quizzes).
