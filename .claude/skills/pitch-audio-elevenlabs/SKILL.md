---
name: pitch-audio-elevenlabs
description: Gera os mp3 da narração do vídeo de pitch a partir de assets/roteiro/narracao.json com a voz clonada no ElevenLabs, usando scripts/04-video-pitch/audio/gerar-narracao.ts. Use quando o usuário pedir áudios, narração, voz, correção de pronúncia ou regeneração de um bloco do pitch.
---
# Skill: Narração do Pitch com ElevenLabs

**Descrição:** Gerar os mp3 da narração a partir de `assets/roteiro/narracao.json` com a voz clonada do usuário no ElevenLabs.

## Configuração

* **Script:** `scripts/04-video-pitch/audio/gerar-narracao.ts`. Rode a partir de `scripts/` com `npx tsx 04-video-pitch/audio/gerar-narracao.ts`. Os caminhos de `--roteiro=` e `--saida=` são relativos à raiz do repo, então o cwd não importa para eles.
* **Chave:** `ELEVENLABS_API_KEY` em `scripts/.env`. Nunca imprima a chave nem a grave em arquivos versionados.
* **Padrões do script:**

  | Parâmetro | Valor |
  |---|---|
  | Voz | clonada "Zas", id `VJoiH1lGUvdp6veWvREc` |
  | Modelo | `eleven_multilingual_v2` |
  | Velocidade | 1.14 |
  | stability | 0.4 |
  | similarity | 0.8 |
  | style | 0.05 |
  | Formato | `mp3_44100_128` |

* **Saída:** `assets/roteiro/audio/NN-assunto.mp3`. Os `*.mp3` estão no `.gitignore`.

## Comandos

```bash
# todos os blocos do roteiro
npx tsx 04-video-pitch/audio/gerar-narracao.ts

# um bloco só (para corrigir pronúncia sem gastar cota com os outros)
npx tsx 04-video-pitch/audio/gerar-narracao.ts --arquivo=02-arquitetura.mp3 --texto="..."

# outro roteiro ou outra pasta
npx tsx 04-video-pitch/audio/gerar-narracao.ts --roteiro=assets/roteiro/narracao.json --saida=assets/roteiro/audio
```

Outras flags: `--voice=`, `--model=`, `--speed=` (0.7 a 1.2), `--stability=`, `--similarity=`, `--style=`, `--format=`.

## Cuidados

* **Cota:** o plano Starter tem cerca de 66 mil caracteres por mês. Regenere só o bloco que mudou, usando `--arquivo` + `--texto`.
* **Pronúncia:** se o usuário apontar uma palavra lida errado, reescreva-a foneticamente.
  * Exemplo: "n8n" era lido como "natu enen"; escrevendo "ene oito ene", ficou certo.
  * Ao corrigir um bloco, atualize o texto também no `narracao.json` e no `ROTEIRO-PITCH.md`, para os três ficarem iguais.
* **Duração real:** meça com o ffprobe, não pelo tamanho do arquivo:

  ```bash
  scripts/04-video-pitch/video/ffmpeg/ffprobe.exe -v error -show_entries format=duration -of csv=p=0 assets/roteiro/audio/01-problema.mp3
  ```

* Se a soma passar do limite do vídeo menos ~10 s (cerca de 0,4 s de respiro por bloco), encurte os textos e gere de novo só os blocos alterados.
* **Declaração no YouTube:** a voz é sintética (clonada). Avise o usuário sobre a pergunta "Uso de IA" no momento do upload.
