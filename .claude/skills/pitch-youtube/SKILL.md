---
name: pitch-youtube
description: Publica o vídeo final do pitch (assets/video/pitch.mp4) no YouTube Studio via playwright-core seguindo o padrão do canal (título, descrição, não listado). Use quando o usuário pedir para subir, enviar ou publicar o vídeo no YouTube ou conferir os metadados do vídeo publicado.
---
# Skill: Envio do Vídeo de Pitch ao YouTube

**Descrição:** Enviar o vídeo final (`assets/video/pitch.mp4`) ao canal do usuário pelo YouTube Studio, seguindo o padrão dos vídeos anteriores do canal.

## Padrão do canal

Canal "Robert Schweppe", id `UCQXkziJHvG_ag1pWYOpvDCw`.

| Campo | Valor |
|---|---|
| Título | `Apresentação - <Nome da disciplina>` |
| Descrição (2 linhas) | `Graduação IA e Automação Digital - <N>º Semestre`<br>`Trabalho para a disciplina de <Nome da disciplina>` |
| Visibilidade | **Não listado** |
| Público | Não é conteúdo para crianças |
| Restrição de idade | Não |
| Categoria | Pessoas e blogs (padrão do canal) |
| Licença | Licença padrão do YouTube, incorporação permitida |
| Playlist, tags, idioma, miniatura | Nenhum (miniatura automática) |
| Comentários | Ativados, moderação básica |
| Uso de IA | Sem marcação, como nos vídeos anteriores |

* **Nome da disciplina:** use o nome que está no enunciado do trabalho.
* **Semestre:** confira a pasta do trabalho no Drive (por exemplo, "Semestre 3") ou a descrição do vídeo anterior.
* **Uso de IA:** a narração é voz clonada. Avise o usuário de que ele pode marcar "Sim" em Detalhes → Mostrar mais → Uso de IA. Não marque por conta própria.

**Antes de enviar, confirme o padrão no vídeo mais recente do canal.** O usuário pode ter mudado. Abra Studio → Conteúdo, depois o primeiro vídeo → Detalhes → Mostrar mais. Se algo divergir, siga o vídeo mais recente e avise.

## Execução

1. O usuário deixa o YouTube Studio logado no Chrome de gravação (porta 9222, perfil `scripts/04-video-pitch/video/.perfil`). Não faça login por ele.
2. Ajuste `DISCIPLINA` e o semestre em `scripts/04-video-pitch/publicacao/publicar-youtube.mts`. Depois, a partir de `scripts/`:

   ```bash
   npx tsx 04-video-pitch/publicacao/publicar-youtube.mts
   ```

   O script faz, nesta ordem:
   * abre `.../videos/upload?d=ud`
   * envia o arquivo
   * preenche título e descrição (a quebra de linha é `Shift+Enter`)
   * marca `VIDEO_MADE_FOR_KIDS_NOT_MFK`
   * avança 3 vezes com `#next-button`
   * marca `UNLISTED`
   * espera "Verificações concluídas"
   * clica em `#done-button` (Salvar)

   Os prints ficam em `scripts/04-video-pitch/video/saida/yt-*.png`.
3. Leia `yt-3-final.png`: o diálogo "Vídeo publicado" mostra o link `https://youtu.be/<id>`.
4. Confira o resultado com `npx tsx 04-video-pitch/publicacao/yt-conferir.mts`. Troque o id do vídeo no script antes de rodar. Ele imprime título, descrição, categoria, licença, visibilidade e público.
5. Registre o link em `assets/roteiro/ROTEIRO-PITCH.md` (`**Link do vídeo publicado:**`), marque o item do checklist e faça o commit.

## Cuidados

* Publicar é uma ação externa. Faça só quando o usuário pedir e envie uma única vez. Se o script falhar no meio, confira no Studio se já existe um rascunho antes de repetir, para não duplicar o vídeo.
* Nunca use visibilidade Pública sem pedido explícito.
* Se aparecer verificação de identidade ou CAPTCHA, pare e peça ao usuário.
