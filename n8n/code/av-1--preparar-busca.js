// [AV-1] Voluntário: cadastrar atividade › Preparar busca
return [{ json: { ...$input.first().json, tentativa: $runIndex } }];
