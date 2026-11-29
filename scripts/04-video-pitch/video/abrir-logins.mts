/**
 * Abre o navegador com perfil dedicado (scripts/04-video-pitch/video/.perfil) e as abas das
 * ferramentas mostradas no pitch, para o usuário fazer login uma única vez.
 * A sessão fica salva no perfil e é reutilizada pelo gravador.
 * Uso: npx tsx 04-video-pitch/video/abrir-logins.mts   (feche a janela ao terminar)
 */
import { chromium } from "playwright-core";
import path from "node:path";

export const CHROME = "C:/Users/zas/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe";
export const PERFIL = path.resolve(import.meta.dirname, ".perfil");

const URLS = [
  "http://localhost:5678",
  "https://www.notion.so/",
  "https://trello.com/",
  "https://mail.google.com/",
  "https://web.telegram.org/",
  "https://discord.com/channels/@me",
  "https://docs.google.com/spreadsheets/d/1IHS7iBSYZVISaaONuxaNyDxNtCKcCvPl0qPZK6u4SmQ/edit",
  "https://docs.google.com/spreadsheets/d/1JFKyJIyd0G8nQiatKZr9q0nsJqOsYAUEHcsepaRVcEc/edit",
  "https://drive.google.com/drive/folders/1QUFS53RPser7LtZ4me0b8MmHXXUunkwn",
  "https://supabase.com/dashboard/project/utffbljcrzbritpjknmi/editor",
];

const ctx = await chromium.launchPersistentContext(PERFIL, {
  executablePath: CHROME,
  headless: false,
  viewport: null,
  args: ["--start-maximized"],
});
const first = ctx.pages()[0] ?? (await ctx.newPage());
await first.goto(URLS[0]).catch(() => {});
for (const u of URLS.slice(1)) {
  const p = await ctx.newPage();
  p.goto(u).catch(() => {});
}
console.log("Navegador aberto. Faça login em todas as abas e feche a janela ao terminar.");
await new Promise<void>((r) => ctx.on("close", () => r()));
