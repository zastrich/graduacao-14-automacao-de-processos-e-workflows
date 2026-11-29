/**
 * Script temporário: conecta ao Chrome já aberto (CDP porta 9222, usado pela automação de vídeo),
 * localiza a aba do Google Docs do Trabalho Teórico e baixa o PDF exportado para assets/trabalho/.
 *
 * Uso: npx tsx 03-trabalho-teorico/baixar-pdf-doc.ts
 */
import { chromium } from "playwright-core";
import * as fs from "node:fs";
import * as path from "node:path";

const DOC_ID = "1PJzVr5Rv5eL9ZeZ1NGLgOCPJ1GVXrjHtR5pnbip9Ar0";
const EXPORT_URL = `https://docs.google.com/document/d/${DOC_ID}/export?format=pdf`;
const DEST = path.resolve(
  __dirname,
  "..",
  "..",
  "assets",
  "trabalho",
  "TRABALHO - Automação de Processos e Workflows.docx.pdf"
);

async function main() {
  const browser = await chromium.connectOverCDP("http://localhost:9222");
  const contexts = browser.contexts();
  let page = null;
  for (const ctx of contexts) {
    for (const p of ctx.pages()) {
      if (p.url().includes(`/document/d/${DOC_ID}`)) {
        page = p;
        break;
      }
    }
    if (page) break;
  }
  if (!page) {
    throw new Error("Aba do Google Docs não encontrada no Chrome em 9222.");
  }

  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 60000 }),
    page.evaluate((url) => {
      const a = document.createElement("a");
      a.href = url;
      a.download = "trabalho.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }, EXPORT_URL),
  ]);

  await download.saveAs(DEST);
  console.log("PDF salvo em:", DEST);
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
