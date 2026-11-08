// [F01] Triagem de e-mails de suporte › Guardar link da tarefa
const base = $('Montar tarefa do Notion').item.json; const { notion_body, ...resto } = base; return { json: { ...resto, notion_url: $json.url ?? '' } };
