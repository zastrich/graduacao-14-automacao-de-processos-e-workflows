---
name: pitch-roteiro
description: Escreve o roteiro e os textos de narração do vídeo de pitch do trabalho (assets/roteiro/narracao.json e ROTEIRO-PITCH.md), com blocos de 15 a 40 s, ritmo de 2,35 palavras/s e cues de tela. Use quando o usuário pedir roteiro, script de fala, pitch ou ajuste de duração do vídeo, antes de gerar áudios e gravar telas.
---
# Skill: Roteiro do Vídeo de Pitch

**Descrição:** Escrever o roteiro e os textos de narração do vídeo de pitch de um trabalho da graduação, prontos para gerar os áudios (`pitch-audio-elevenlabs`) e gravar as telas (`pitch-video-ffmpeg`).

## Entradas

* Enunciado do trabalho em `assets/trabalho/*.pdf` (ler com `scripts/03-trabalho-teorico/read_pdf.ts`). Procure os critérios do vídeo: duração máxima, itens obrigatórios e pontuação.
* Roteiro de referência em `assets/roteiro/EXEMPLO/` (`ROTEIRO-PITCH.md`, `narracao.json`).
* O que foi construído no trabalho: README, `assets/trabalho/EVIDENCIAS-TESTES.md`, prints em `assets/prints/`.

## Regras de conteúdo

1. **Mostrar só o que foi feito neste trabalho.** Não inclua fluxos, telas ou dados herdados de trabalhos anteriores.
2. **Cobrir todos os itens que o enunciado exige.** No trabalho de Automação de Processos, por exemplo, eram: problema e processo, workflow construído, execução completa, sistemas integrados, onde e como a IA foi usada, tratamento de erros e resultado final.
3. **Usar números reais** de testes, defeitos corrigidos e execuções. Nada de impressões genéricas.
4. **Linguagem falada:** frases curtas, sem siglas difíceis de pronunciar, sem listas longas.
   * Escreva nomes técnicos como devem ser falados. Por exemplo, "n8n" vira **"ene oito ene"**, porque o ElevenLabs lê "n8n" errado.
   * Escreva os números por extenso quando houver risco de leitura errada.

## Tamanho

* Ritmo medido da voz clonada (velocidade 1.14): cerca de **2,35 palavras por segundo**.
* Planeje cerca de 90% do limite. Para 4:00, o alvo é **~3:30**, ou seja, cerca de 500 palavras somadas.
* Divida em **blocos de 15 a 40 s**, um por assunto. Cada bloco vira um mp3 e uma cena do vídeo.

## Saídas

### `assets/roteiro/narracao.json`

```json
[
  { "arquivo": "01-problema.mp3", "texto": "..." },
  { "arquivo": "02-arquitetura.mp3", "texto": "..." }
]
```

Os nomes dos arquivos são numerados na ordem do vídeo (`NN-assunto.mp3`).

### `assets/roteiro/ROTEIRO-PITCH.md`

* Cabeçalho com a duração total, o limite, a voz e o escopo.
* Tabela com: #, bloco, áudio, início e duração. Depois de gerar os áudios, atualize com as durações reais medidas pelo ffprobe.
* Para cada bloco:
  * **Narração:** o texto idêntico ao do `narracao.json`.
  * **Cue de tela:** o que aparece, em ordem. Use slide para conceitos (problema, arquitetura, resultado). Para os fluxos, use a execução real: formulário preenchido ao vivo, depois o resultado em cada sistema integrado (Notion, Trello, Gmail, planilha, Telegram, Discord, Supabase).
* Checklist de gravação: fluxos a ativar e depois desativar, abas que precisam estar logadas, não exibir segredos, cortar o loading.
* Linha final `**Link do vídeo publicado:**`, a preencher depois do upload.

## Verificação

* Some as palavras e divida por 2,35. O total deve ficar abaixo do limite, com folga.
* Confira que todo item obrigatório do enunciado aparece em algum bloco.
