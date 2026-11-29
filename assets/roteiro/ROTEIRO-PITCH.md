# Roteiro do Vídeo de Pitch: Automação de Processos e Workflows

**Duração total:** 3:33 (213,2 s; limite do trabalho: 4:00)
**Vídeo montado:** `assets/video/pitch.mp4` (1920×1080, 30 fps, H.264 + AAC). Gravado com `scripts/04-video-pitch/video/gravar.mts` e montado com `scripts/04-video-pitch/video/montar.mts`.
**Narração:** voz clonada (ElevenLabs, `eleven_multilingual_v2`, velocidade 1.14), arquivos em `assets/roteiro/audio/`, textos em `assets/roteiro/narracao.json`.
**Escopo:** apenas os fluxos criados neste trabalho (F01, F07, F06, Agenda Voluntária, F14). Os fluxos do trabalho anterior não aparecem.

| # | Bloco | Áudio | Início | Duração |
|---|-------|-------|--------|---------|
| 1 | Problema e processos | 01-problema.mp3 | 0:00 | 23,2 s |
| 2 | Arquitetura | 02-arquitetura.mp3 | 0:23 | 26,1 s |
| 3 | F01 Suporte por e-mail | 03-suporte.mp3 | 0:49 | 35,0 s |
| 4 | F07 Reclamações | 04-reclamacoes.mp3 | 1:24 | 23,1 s |
| 5 | F06 Reembolso | 05-reembolso.mp3 | 1:47 | 27,1 s |
| 6 | Agenda Voluntária | 06-agenda.mp3 | 2:14 | 37,4 s |
| 7 | F14 Central de erros | 07-erros.mp3 | 2:52 | 24,9 s |
| 8 | Resultado | 08-resultado.mp3 | 3:17 | 16,4 s |

Durações reais da montagem: áudio medido com ffprobe + 0,4 s de respiro por bloco. As telas de carregamento das ações ao vivo (envio de formulário, processamento do fluxo, abertura de páginas) ficaram fora dos clipes.

---

## 1. Problema e processos (0:00 a 0:23)

**Narração:** "Toda organização tem processos em que alguém lê uma mensagem, decide, copia dados para outra ferramenta e avisa uma terceira pessoa. É lento e não deixa rastro. Neste trabalho eu automatizei cinco processos no n8n: suporte por e-mail, reclamações, reembolsos, uma agenda de voluntários e a central que vigia os erros de todos eles."

**Cue de tela:** slide com o problema (ler, decidir, copiar, avisar) e, ao final, os cinco processos em cartões. Lower-third: "Automação de Processos e Workflows | UniFECAF".

## 2. Arquitetura (0:23 a 0:48)

**Narração:** "A arquitetura se repete em todos os fluxos. Um gatilho recebe o evento. Um nó de código valida os dados. O Gemini classifica, lê imagens ou resume. Regras em código decidem, e as integrações agem: Gmail, Notion, Trello, Telegram, Discord, Google Planilhas e Drive. Tudo é registrado no Supabase, e qualquer falha cai na central de erros. As credenciais ficam só no n8n."

**Cue de tela:** diagrama em slide: Gatilho, Validação, IA (Gemini), Regras, Integrações, Supabase, Central de erros. Destacar cada etapa no momento em que é citada. Mostrar a tela de credenciais do n8n no fim.

## 3. F01 Suporte por e-mail (0:48 a 1:23)

**Narração:** "No suporte, o n8n lê a caixa de e-mail a cada minuto e descarta mensagens repetidas. O Gemini devolve categoria, prioridade e um resumo sem dados pessoais. Spam recebe um rótulo, o resto vira tarefa no Notion, urgentes disparam alerta no Telegram, e o cliente recebe a resposta com protocolo. Testei até um e-mail mandando a IA ignorar as regras: ele foi tratado como o que era, uma cobrança duplicada. Se a IA falha, o e-mail vai para revisão manual."

**Cue de tela:**
1. Canvas da execução do F01 no n8n (`assets/prints/exec-f01.png` ou execução real), passando pelos nós.
2. Banco "Suporte" no Notion com as tarefas criadas.
3. Alerta no Telegram (bot `@automacao_unifecaf_zas_bot`).
4. Resposta com protocolo na caixa do Gmail.
5. Destaque do e-mail de injeção de prompt tratado como "cobrança duplicada".

## 4. F07 Reclamações (1:23 a 1:46)

**Narração:** "Na triagem de reclamações, o formulário cria um card no Trello. O Gemini avalia o sentimento e compara com os chamados abertos. Dúvida simples é resolvida e fechada, problema já conhecido é ligado ao chamado existente, e caso grave vai para atendimento humano, com alerta no Discord. Cada decisão fica no card, no Supabase e no e-mail do cliente."

**Cue de tela:**
1. Formulário `/form/reclamacao-v2` sendo preenchido e enviado (rápido).
2. Execução no n8n com o ramo escolhido.
3. Card no Trello com o comentário da decisão.
4. Alerta no canal do Discord.

## 5. F06 Reembolso (1:46 a 2:13)

**Narração:** "No reembolso, o colaborador envia a foto ou o PDF da nota. O Gemini lê CNPJ, data e valor, e a BrasilAPI confere o emitente. A política é aplicada por regra, não pela IA: dentro do limite, aprova na hora, comprovante repetido é reprovado, e acima do limite o gestor decide por e-mail, com botões de aprovar e reprovar. Tudo vai para o Drive e a planilha, e o colaborador é avisado."

**Cue de tela:**
1. Formulário `/form/reembolso` com nota fictícia (`n8n/dados/notas/`).
2. Canvas da execução com a leitura da nota e a consulta à BrasilAPI.
3. E-mail do gestor com os botões Aprovar e Reprovar.
4. Planilha de Reembolsos e pasta no Drive.

## 6. Agenda Voluntária (2:13 a 2:50)

**Narração:** "O quarto processo é uma agenda de voluntários, com quatro salas e horários de trinta minutos. O voluntário cadastra a atividade, a IA verifica se ela é adequada para crianças, e o fluxo oferece só horários livres, com sete dias de antecedência. A reserva passa por um Apps Script com trava: em um teste, três pedidos para o mesmo horário geraram uma única reserva. Os alunos se inscrevem com sugestões por interesse e lista de espera. Depois da aula, o voluntário registra a presença e baixa o certificado em PDF."

**Cue de tela:**
1. Formulário `/form/av-voluntario` (cadastro da atividade).
2. Execuções AV-1 e AV-1R no n8n (validação da IA e horários livres).
3. Planilha Agenda com a reserva criada; trecho do Apps Script com a trava (`LockService`).
4. Formulário `/form/av-inscricao` e execução AV-2/AV-3.
5. Formulário `/form/av-encerrar` e o certificado (`assets/prints/certificado-voluntario-exemplo.png`).

## 7. F14 Central de erros (2:50 a 3:14)

**Narração:** "Falhas acontecem, o importante é não perdê-las. Todo fluxo aponta para a central de erros, que remove segredos, classifica a causa, agrupa erros iguais e avisa uma vez por hora: grave no Telegram, o restante no Discord. Um relatório diário é escrito pela IA. Quando o modelo principal do Gemini ficou fora do ar, o fluxo usou o modelo reserva sozinho."

**Cue de tela:**
1. Execuções F14-A (registro) e F14-B (alerta e relatório).
2. Tabela de erros no Supabase com erros agrupados.
3. Mensagem de alerta no Telegram e no Discord.
4. Nó com o modelo reserva em uso.

## 8. Resultado (3:14 a 3:29)

**Narração:** "O resultado: treze workflows publicados, cinquenta e um testes automatizados e nove defeitos encontrados e corrigidos em execuções reais. A IA classifica e lê, o código decide, e uma pessoa aprova o que é crítico. Obrigado!"

**Cue de tela:** lista de workflows publicados no n8n, depois slide final com os números (13 workflows, 51 testes, 9 defeitos corrigidos) e o link do repositório.

---

## Checklist de gravação

- [ ] n8n em `http://localhost:5678` com SUB-LOG e F14-A ativos.
- [ ] Ativar F07, F06 e AV-1 só durante a gravação ao vivo, e desativar depois.
- [ ] Abas logadas: n8n, Notion (Suporte), Trello, Gmail, Telegram Web, Discord, Google Planilhas (Agenda e Reembolsos), Drive, Supabase.
- [ ] Formulários abertos com User-Agent de navegador (`ignoreBots` ativo).
- [ ] Não exibir chaves, tokens nem a tela de `.env`.
- [ ] Cada cena cortada ou estendida para a duração do seu áudio.
- [ ] Vídeo final com no máximo 4:00.
- [x] Publicar no YouTube, Loom ou Drive e preencher o link abaixo.

**Link do vídeo publicado:** https://youtu.be/c3SkA3wx-i0 (YouTube, não listado)
