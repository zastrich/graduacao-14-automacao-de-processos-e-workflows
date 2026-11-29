# Apps Script da Agenda Voluntária

Código em `agenda-voluntaria.gs` (manifesto em `appsscript.json`). Ele fica **vinculado à planilha "Agenda Voluntária"** e é publicado como app da Web, chamado pelos fluxos AV-1 a AV-4 do n8n.

## O que ele faz

| Ação (`acao`) | Usada por | Faz |
|---|---|---|
| `ping` | teste | Confere token e fuso |
| `gerarGrade` | AV-4 (segundas) | Cria os slots de 30 min das 4 salas para as próximas semanas, sem duplicar |
| `reservar` | AV-1 | Sob trava: confere antecedência (7 dias) e se os slots seguem livres e consecutivos; grava a atividade e devolve o código de gestão (só o hash fica na planilha) |
| `revisar` | AV-1R | Abre as inscrições ou cancela a atividade (libera os slots) |
| `inscrever` | AV-2 | Sob trava: confere matrícula, idade, duplicidade, conflito de horário e vagas; grava `confirmada` ou `espera` |
| `encerrar` | AV-3 | Confere código de gestão, e-mail e horário de término; marca presença e carga horária |
| `certificado` | AV-3 | Copia o modelo do Docs, troca os marcadores, gera o PDF na pasta "Certificados" e devolve o arquivo em base64 |

A trava (`LockService`) impede que dois voluntários reservem a mesma sala ou que dois alunos peguem a última vaga ao mesmo tempo. As regras foram simuladas em `scripts/02-trabalho-tecnico/n8n/tests/apps-script.test.ts`.

## Passo a passo (uma vez)

1. Crie uma planilha no Google Sheets chamada **Agenda Voluntária** (com a mesma conta Google das credenciais do n8n).
2. Na planilha: **Extensões → Apps Script**. Apague o conteúdo de `Código.gs` e cole todo o `agenda-voluntaria.gs`.
3. Em **Configurações do projeto** (engrenagem), marque *Mostrar arquivo de manifesto "appsscript.json"*; abra o `appsscript.json` no editor e substitua pelo conteúdo do arquivo deste diretório.
4. No editor, selecione a função **`configurarPlanilha`** e clique em **Executar**. Autorize o acesso. Ela cria as abas `slots`, `atividades`, `alunos`, `inscricoes` e `config` e gera o `API_TOKEN`. Veja o token em **Execuções → registro** (ou em Configurações do projeto → Propriedades do script).
5. Execute **`criarModeloCertificado`**: cria o documento modelo e a pasta "Certificados - Agenda Voluntária" no Drive e guarda os IDs nas propriedades. Se quiser, edite o visual do modelo mantendo os marcadores `{{nome}}`, `{{papel}}`, `{{atividade}}`, `{{data}}`, `{{sala}}`, `{{carga}}`, `{{instituicao}}`, `{{emissao}}`, `{{codigo}}`.
6. Execute **`carregarAlunosFicticios`** (20 alunos fictícios de 6 a 17 anos, matrículas M0001 a M0020).
7. Na aba `config`, preencha `EMAIL_COORDENACAO` e, se quiser, o nome da instituição e o horário da grade.
8. **Implantar → Nova implantação → App da Web**: *Executar como: Eu*; *Quem pode acessar: Qualquer pessoa*. Copie a URL (termina em `/exec`).
9. Em `scripts/.env`: `SHEET_AGENDA_ID` (ID na URL da planilha), `APPS_SCRIPT_URL` (passo 8), `APPS_SCRIPT_TOKEN` (passo 4), `EMAIL_COORDENACAO`.
10. Teste: `cd scripts && npm run n8n:testar-apps-script` (ping) e `npm run n8n:testar-apps-script -- grade 4` (gera a grade).

Ao alterar o código depois: **Implantar → Gerenciar implantações → editar → Nova versão** (a URL continua a mesma).

## Cotas que importam (conta pessoal)

250 documentos criados por dia (cada certificado cria um documento temporário) e 6 minutos por execução. Fonte: [Quotas for Google Services](https://developers.google.com/apps-script/guides/services/quotas).
