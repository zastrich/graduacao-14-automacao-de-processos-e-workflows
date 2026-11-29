---
name: study-material
description: Estuda e analisa materiais de disciplinas (MD, TXT, PDF via scripts/03-trabalho-teorico/read_pdf.ts) extraindo tema, conceitos-chave, definições, exemplos e aplicações. Use quando o usuário pedir para ler, estudar, analisar ou resumir um material em assets/material, assets/trabalho ou indicado por ele.
---
# Skill: Estudo de Conteúdo

**Descrição:** Capacidade de ler e analisar materiais de disciplinas para extrair informações relevantes.

## Instruções

1. **Ler o Material:**
   * Identifique o arquivo a ser estudado em `/assets/material` ou `/assets/trabalho`, ou conforme indicado pelo usuário.
   * Leia o conteúdo completo do arquivo com a ferramenta `read_file`.
   * Para arquivos PDF, execute o script: `npx tsx scripts/03-trabalho-teorico/read_pdf.ts <caminho-do-arquivo>`.

2. **Análise Inicial:**
   * Identifique o título e o tema principal.
   * Liste os tópicos abordados.

3. **Extração de Informações:**
   * **Conceitos-Chave:** O que é fundamental entender?
   * **Definições:** Como os termos técnicos são definidos?
   * **Exemplos:** Que casos práticos são citados?
   * **Aplicações:** Onde esse conhecimento é aplicado?

4. **Saída Esperada:**
   * Uma análise estruturada contendo os pontos acima, pronta para ser usada na geração de resumos, planos de trabalho ou respostas a quizzes.
