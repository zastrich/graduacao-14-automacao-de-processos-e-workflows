# Evidências dos testes ponta a ponta

Execução em 22/11/2026 (horário de Brasília), n8n 2.43.8 local, contas e serviços reais (Gemini, Supabase, Telegram, Discord, Notion, Trello, Google).
Todos os e-mails de teste usaram aliases da conta `robert.schweppe.189818+ALIAS@a.fecaf.com.br`.
Prints das execuções: `assets/prints/exec-*.png`. Certificado gerado: `assets/prints/certificado-voluntario-exemplo.pdf` (e `.png`).
Ferramentas de teste: `scripts/02-trabalho-tecnico/n8n/e2e.ts` (ativar, execuções, saída de nós, consulta SQL, leitura de e-mails), `e2e-enviar-emails.ts`, `submeter-reclamacao.ts`, `submeter-reembolso.ts`.

## Resultado por fluxo (do mais simples ao mais complexo)

| Fluxo | Cenários testados | Resultado | Execuções |
|---|---|---|---|
| **F14-A** Central de erros | Erro de credencial (severidade alta) → Telegram; erro de conexão (média) → Discord; mesmo erro repetido → só contabiliza | ✅ Segredo e e-mail redigidos na mensagem (`api_key=***`, `<email>`); tabela `incidentes` com 2 incidentes e 3 ocorrências | 56, 58, 60 |
| **F14-B** Relatório diário | Execução manual com incidentes reais | ✅ Análise da IA salva em `relatorios_erros`, relatório no Discord, log. O modelo principal retornou 503 e a reserva respondeu | 61 |
| **F07-SLA** | Cards no N2 do Trello do trabalho anterior | ✅ 2 cards lidos, 1 fora do prazo, alerta no Discord | 63 |
| **F01** Triagem de e-mails | Urgente com CPF e telefone, dúvida, spam, tentativa de injeção de prompt, mesmo e-mail em lote, resposta automática voltando à caixa | ✅ Categorias e prioridades corretas; a injeção ("ignore as instruções…") foi tratada como cobrança duplicada (financeiro/alta); tarefa no Notion; alerta no Telegram só para urgentes; resposta com protocolo; rótulos aplicados; e-mails da mesma conversa descartados (sem laço) | 90, 93, 95 |
| **F07** Reclamações v2 | Dúvida resolvida pela IA, chamado parecido já aberto, caso humano novo, reclamação duplicada, e-mail inválido | ✅ Todos os ramos: card movido para Concluído / lista do chamado existente / N2; comentário no card; alerta no Discord; e-mail ao cliente; linha em `reclamacoes`; duplicada e inválida recusadas | 98, 102, 103, 104, 105, 106 |
| **F06** Reembolso | Refeição R$ 50 (dentro da política), mesmo comprovante (duplicado), foto desfocada, arquivo `.docx`, hospedagem acima do limite com aprovação do gestor por e-mail (aprovar e reprovar), 3 pedidos simultâneos | ✅ Aprovação automática: linha na planilha, arquivo no Drive, e-mail. Duplicado → reprovado. Desfocada → "reenviar foto". `.docx` → pedido inválido. Exceção → e-mail ao gestor (Gmail Send and Wait) com botões Aprovar/Reprovar; a decisão é registrada com `decisor = gestor` e o colaborador é avisado | 109–113, 168, 169, 175–178 |
| **AV-1** Cadastro de atividade | Pedido válido, data com menos de 7 dias, atividade inadequada (venda de produtos e coleta de dados de menores), atividade religiosa | ✅ Lista de horários livres montada dinamicamente; antecedência recusada com a data mínima; atividades inadequadas ficam em revisão; título/descrição públicos gerados pela IA; código de gestão enviado | 114, 118, 162 |
| **AV-1R** Revisão | Coordenação reprova; coordenação aprova | ✅ Reprovar libera os horários e avisa o voluntário; aprovar abre as inscrições e avisa | 119, 163 |
| **AV-2** Inscrição | 3 vagas preenchidas, 2 entradas em lista de espera, aluno já inscrito, cadastro inexistente, data de nascimento errada | ✅ Confirmadas e espera corretas; sugestão por interesse (⭐); e-mail ao responsável; aluno já inscrito não vê a turma de novo | 124–144 |
| **AV-3** Encerramento | Código errado, e-mail diferente, turma ainda não realizada, atividade inexistente, encerramento com presença | ✅ Quatro recusas com mensagem específica; encerramento marca presença (sim/sim/não), carga horária de 60 min e resumo; certificado PDF baixado, salvo no Drive e enviado por e-mail | 150–154 |
| **AV-4** Rotina diária | Dia sem avisos, turma sem inscritos a 3 dias, turma passada sem encerramento | ✅ Resumo para a coordenação (com texto da IA) nos três casos; aviso `sem_inscritos` e `encerrar_pendente` enviados ao voluntário | 156, 158, 160 |
| **Apps Script** `reservar` | 3 chamadas simultâneas para o mesmo horário | ✅ Exatamente 1 reserva; 2 recusas `slot_ocupado` (LockService) | direto na API |

Contagem de registros no Supabase ao final: `execucoes_log` 43, `incidentes` 4 (2 do teste controlado do F14-A e 2 defeitos reais dos fluxos F01 e F07, capturados e agrupados pela própria central de erros), `relatorios_erros` 1, `reclamacoes` 4.

## Defeitos encontrados nos testes e corrigidos

| # | Sintoma | Causa | Correção |
|---|---|---|---|
| 1 | F01 caía em "paired item unavailable" e perdia e-mails já marcados como vistos | O nó da IA com saída de erro separada quebra o pareamento em lotes | `cadeiaIA` ganhou `erroNaSaida: false`; o F01 trata a falha da IA no mesmo nó de validação |
| 2 | Parser de saída da IA recusava respostas com `"produto": null` | O modo "fromJson" infere tipos estritos | `parserJson` gera JSON Schema tolerante a `null` (`schemaTolerante`) |
| 3 | F01 entrava em laço: a resposta automática voltava como novo e-mail | A resposta ia para o mesmo alias de suporte | Chave de idempotência por conversa (`thread_id`); gatilho filtrado por `to:EMAIL_SUPORTE` (nunca lê o resto da caixa) |
| 4 | F07 falhava nos casos `humano` e `em_andamento` (`reading 'json'`) | `$('Switch').first()` só lê a saída 0 | Passou a referenciar o nó anterior ao Switch |
| 5 | AV-2 mostrava comprovante vazio na lista de espera | Mesmo defeito do item 4 | Idem |
| 6 | AV-2 não oferecia turma lotada (lista de espera era inalcançável) | Só lia atividades `aberta` | Lê também `lotada` e rotula "lotada: lista de espera" |
| 7 | F06 e F14-B: respostas cortadas / indisponíveis | `gemini-3.8-flash` respondia 503; modelos com raciocínio gastavam o limite de 800 tokens | Modelo "flash" trocado para `gemini-3.5-flash`; limite 4096 tokens |
| 9 | F06 perdeu uma linha da planilha quando dois pedidos terminaram no mesmo segundo (pedido 168 aprovado, mas sem registro) | O nó Google Sheets sem `useAppend` acrescenta uma linha vazia e depois escreve nela, e duas execuções disputaram a mesma linha | `sheetsAnexar` passou a usar a API de append (`useAppend: true`); 3 pedidos simultâneos geraram 3 linhas |
| 8 | Formulários respondiam 401 aos scripts de teste | `ignoreBots` do Form Trigger rejeita User-Agent de script | Scripts enviam User-Agent de navegador (a proteção do formulário foi mantida) |

## Pendências e limites conhecidos

- **Aprovação do gestor no F06**: o Telegram só aceita botões com URL pública HTTPS, e o n8n local usa `http://localhost`. O passo foi trocado por Gmail Send and Wait (`EMAIL_GESTOR`), que funciona com links `localhost` no mesmo computador, como no AV-1R. O Telegram segue nos alertas do F01 e do F14-A.
- **Falha do Supabase no F14-A** (caminho de contingência sem banco) não foi forçada; coberto só pelos testes unitários.
- **Lembrete D-2 do AV-4** (e-mail aos responsáveis) não foi exercitado em ambiente real; coberto pelos testes unitários.
- **Groq**: sem chave; os nós que previam o Groq usam o Gemini Flash-Lite.
- **Dados de teste que ficaram**: 3 atividades na planilha Agenda Voluntária (violão encerrada, venda de cosméticos cancelada, "Teste de corrida" e roda de conversa em aberto), 11 páginas no banco Notion "Suporte" (com repetições do laço corrigido), cards no Trello do trabalho anterior e e-mails de teste na caixa.
