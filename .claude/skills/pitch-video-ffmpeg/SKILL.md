---
name: pitch-video-ffmpeg
description: Grava as cenas do pitch no navegador já logado com playwright-core (screencast via CDP, não o MCP) e monta assets/video/pitch.mp4 com FFmpeg, sincronizando cada bloco ao seu áudio e sem telas de carregamento. Use quando o usuário pedir gravar telas, montar, renderizar ou regravar cenas do vídeo, ou verificar o vídeo final.
---
# Skill: Gravação de Telas e Montagem do Pitch com FFmpeg

**Descrição:** Gravar as cenas do roteiro no navegador já logado, com `playwright-core` e screencast, e montar o vídeo final com o FFmpeg. Cada bloco fica sincronizado com o seu áudio, e as telas de carregamento ficam fora do vídeo.

## Ferramentas

* **FFmpeg completo:** `scripts/04-video-pitch/video/ffmpeg/ffmpeg.exe` e `ffprobe.exe`, build gyan.dev essentials, pasta no `.gitignore`.
  * Se não existir, baixe:

    ```bash
    curl -L -o ff.zip https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip
    ```

  * Extraia e copie os dois `.exe` para `scripts/04-video-pitch/video/ffmpeg/`.
  * O ffmpeg que vem com o Playwright é mínimo e não serve.
* **playwright-core:** é devDependency em `scripts/`. Usa o Chromium em `C:/Users/zas/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe`.
* **Playwright MCP:** não grava vídeo. Use os scripts abaixo.

## Scripts (`scripts/04-video-pitch/video/`)

| Arquivo | Função |
|---|---|
| `lib.mts` | Conexão CDP (`conectar`), busca de aba por URL (`aba`), gravação de trecho (`clip`), `fixarJanela`, `rolar`, `css` |
| `verificar-logins.mts` | Abre cada ferramenta com o perfil salvo e tira print para conferir o login |
| `gravar.mts <cenas>` | Grava as cenas (`01` a `08`, mais regravações parciais como `05e` e `06x`) em `saida/clips/*.webm` |
| `montar.mts` | Gera `assets/video/pitch.mp4` a partir dos clipes e dos mp3 |
| `contato.sh <clipes>` | Monta uma folha de contato (`saida/contato.png`) para conferência visual |
| `slides/*.html` | Slides animados; a função `window.iniciar()` dispara as animações, sincronizadas com a narração |
| `gerar-nota.mts` | Gera comprovante fictício (png) para demonstração ao vivo |

Rode os comandos `npx tsx` a partir de `scripts/` (ex.: `npx tsx 04-video-pitch/video/gravar.mts 01 02`). `contato.sh` usa caminhos relativos e deve rodar dentro da pasta `video/`. O envio ao YouTube fica em `scripts/04-video-pitch/publicacao/` (`pitch-youtube`).
Use arquivos `.mts`: o `tsx` em modo CJS não aceita top-level await.

## Preparação do navegador

1. Abra o Chrome com porta de depuração e perfil dedicado (`scripts/04-video-pitch/video/.perfil`, no `.gitignore`), com as abas das ferramentas:

   ```bash
   "C:/Users/zas/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe" --remote-debugging-port=9222 --user-data-dir="<repo>/scripts/04-video-pitch/video/.perfil" --no-first-run <urls...>
   ```

2. O usuário faz login em todas as abas. Depois, rode `verificar-logins.mts` e confira cada print. Também confira se a conta e o recurso estão certos, por exemplo o banco no Notion e o chat do bot no Telegram. Peça ajuste ao usuário se algo estiver errado.
3. **Nunca recarregue todas as abas nem force o viewport com `setViewportSize`.**
   * Recarregar derrubou a sessão do Discord.
   * Forçar o viewport encolhe o conteúdo num canto do quadro.
   * Use `fixarJanela`, que redimensiona a janela via CDP até a área da página ficar em 16:9 (1586×893). A janela não pode estar maximizada.
4. Ative no n8n só os fluxos da demonstração ao vivo (`npx tsx 02-trabalho-tecnico/n8n/e2e.ts ativar <COD>`) e desative todos ao final (`ativar <COD> off`). SUB-LOG e F14-A ficam sempre ativos.

## Regra principal: sem telas de carregamento

* `clip(p, nome, fn)` grava só o que acontece dentro de `fn`. Navegação, `waitFor` e o processamento dos fluxos ficam sempre **fora** do `clip`.
* Os formulários do n8n terminam numa página de conclusão que o navegador às vezes não atualiza sozinho. Para isso existem dois helpers em `gravar.mts`:
  * `ouvirEnvio(p)` captura a `formWaitingUrl` da resposta do POST.
  * `concluirForm(p, envio, /padrão/)` espera fora da gravação e abre essa URL até aparecer o texto final, por exemplo `REC-\d+`, "Atividade agendada" ou "Pedido registrado".
* O screencast leva cerca de 1,2 s para parar. Por isso, os clipes que terminam num clique de envio mostram o botão girando no final.
  * Em `montar.mts`, marque esses clipes com `acao: true, rabo: 1.35`.
  * Clipes de ação sem spinner, como o clique no e-mail do Gmail, usam o padrão de 0,35 s.
* **Fluxos com aprovação humana (F06):** a página final só aparece depois da decisão. Grave a sequência envio → e-mail do gestor → clique em Aprovar → página final. Espere a chegada do e-mail fora da gravação.
* **Regra de duplicidade:** cada nova tentativa ao vivo precisa de dados novos (nome, e-mail alias e assunto), senão o fluxo responde "já registrada".
* Confirme o estado final no sistema antes de gravar o resultado. Exemplos: card já movido no Trello, mensagem já postada no Discord, linha nova na planilha (recarregue só essa aba, fora da gravação).

## Montagem (`npx tsx 04-video-pitch/video/montar.mts`)

* Cada bloco dura `duração do mp3 + 0,4 s`.
* Os clipes de ação mantêm a duração original, menos o rabo cortado.
* Os clipes passivos são encurtados proporcionalmente, com mínimo de 2,5 s, ou estendidos congelando o último quadro (`tpad=stop_mode=clone`).
* Normalização: 1920×1080, 30 fps, yuv420p, H.264 CRF 18. O áudio sai em AAC 192k, 48 kHz.
* A legenda com o nome do fluxo usa `drawtext` com `fontfile='C\:/Windows/Fonts/segoeuib.ttf'` (sem fontconfig no Windows) e aparece entre 0,3 s e 4,3 s do bloco.
* O vídeo final tem fade-in de 0,6 s e fade-out de 0,8 s, com `-movflags +faststart`.

## Verificação antes de entregar

1. Folha de contato de cada cena (`cd scripts/04-video-pitch/video && bash contato.sh saida/clips/04*.webm`). Leia o png e confira o conteúdo de cada clipe.
2. Quadros do mp4 final a cada bloco, e quadros 0,1 a 0,2 s antes e depois de cada corte de envio. Nenhum spinner pode aparecer.
3. A duração total precisa estar abaixo do limite do enunciado.
4. Áudio presente (`-af volumedetect`).
5. Fluxos desativados (`npx tsx 02-trabalho-tecnico/n8n/status.ts`).
6. Avise o usuário sobre os dados de teste criados durante as tentativas e sobre detalhes visíveis que ele queira regravar. A regravação é feita só da cena afetada, seguida de nova montagem.
