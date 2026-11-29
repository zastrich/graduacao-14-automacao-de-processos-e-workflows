/** Abre cada ferramenta com o perfil salvo e tira um print para conferir o login. */
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
const CHROME = "C:/Users/zas/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe";
const PERFIL = path.resolve(import.meta.dirname, ".perfil");
const SAIDA = path.resolve(import.meta.dirname, "saida");
fs.mkdirSync(SAIDA, { recursive: true });
const ALVOS: [string, string][] = [
  ["n8n", "http://localhost:5678/home/workflows"],
  ["notion", "https://www.notion.so/"],
  ["trello", "https://trello.com/b/5zoqg2e0/sistema-de-exemplo"],
  ["gmail", "https://mail.google.com/mail/u/0/#inbox"],
  ["telegram", "https://web.telegram.org/a/"],
  ["discord", "https://discord.com/channels/@me"],
  ["agenda", "https://docs.google.com/spreadsheets/d/1IHS7iBSYZVISaaONuxaNyDxNtCKcCvPl0qPZK6u4SmQ/edit"],
  ["reembolsos", "https://docs.google.com/spreadsheets/d/1JFKyJIyd0G8nQiatKZr9q0nsJqOsYAUEHcsepaRVcEc/edit"],
  ["drive", "https://drive.google.com/drive/folders/1QUFS53RPser7LtZ4me0b8MmHXXUunkwn"],
  ["supabase", "https://supabase.com/dashboard/project/utffbljcrzbritpjknmi/editor"],
];
const ctx = await chromium.launchPersistentContext(PERFIL, {
  executablePath: CHROME, headless: false, viewport: { width: 1600, height: 900 },
});
for (const [nome, url] of ALVOS) {
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 }).catch(() => {});
  await p.waitForTimeout(9000);
  await p.screenshot({ path: path.join(SAIDA, `verif-${nome}.png`) }).catch(() => {});
  console.log(nome, "|", p.url().slice(0, 100), "|", (await p.title().catch(() => "")).slice(0, 60));
}
await ctx.close();
