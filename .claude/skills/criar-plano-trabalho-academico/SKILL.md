---
name: criar-plano-trabalho-academico
description: Cria o plano de trabalho de um trabalho acadêmico: lê os PDFs do enunciado com scripts/03-trabalho-teorico/read_pdf.ts, extrai objetivos e requisitos e gera src/plano-trabalho.md. Use quando o usuário pedir plano, planejamento ou escopo de um trabalho final ou da graduação a partir de PDFs em assets/trabalho ou assets/material.
---
# Skill: Criação de Plano de Trabalho Acadêmico

**Descrição:** Capacidade de acessar materiais em formato PDF, extrair conteúdo e criar um planejamento detalhado para a execução do trabalho acadêmico.

## Instruções

1. **Acessar e Ler os Materiais (PDF):**
   * Verifique os arquivos PDF disponíveis no diretório `/assets/trabalho` ou `/assets/material`.
   * Utilize o script Node.js localizado em `/scripts/03-trabalho-teorico/read_pdf.ts` para ler o conteúdo dos arquivos PDF.
   * Exemplo de execução: `npx tsx scripts/03-trabalho-teorico/read_pdf.ts assets/trabalho/nome_do_arquivo.pdf`
   * Se as dependências não estiverem instaladas, execute `npm install` dentro de `/scripts/` primeiro.

2. **Análise do Conteúdo Extraído:**
   * Sintetize os objetivos principais do trabalho a partir do texto extraído.
   * Identifique os requisitos obrigatórios, temas centrais e orientações fornecidas no documento.
   * Divida o escopo do trabalho em etapas lógicas e acionáveis.

3. **Criação do Plano de Trabalho:**
   * Com base na análise, crie e estruture o arquivo `/src/plano-trabalho.md`.
   * O planejamento deve conter, no mínimo, as seguintes seções:
     * **Objetivo:** Visão geral e propósito do trabalho.
     * **Escopo e Requisitos:** Lista clara do que deve ser desenvolvido e entregue.
     * **Etapas de Execução:** Passos organizados de forma sequencial (ex: Pesquisa, Prototipação, Desenvolvimento, Revisão).
     * **Recursos e Ferramentas:** O que será necessário para concluir as atividades.

4. **Saída Esperada:**
   * O arquivo `/src/plano-trabalho.md` devidamente preenchido e formatado em Markdown, servindo como guia claro para a execução do trabalho.
