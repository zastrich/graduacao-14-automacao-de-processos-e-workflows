/**
 * Envia assets/video/pitch.mp4 ao YouTube Studio (aba já logada no Chrome com porta 9222),
 * seguindo o padrão dos vídeos anteriores do canal: título, descrição, não é para crianças, não listado.
 * Uso: npx tsx 04-video-pitch/publicacao/publicar-youtube.mts
 */
import path from "node:path";
import { conectar, DIR } from "../video/lib.mts";

const DISCIPLINA = "Automação de Processos e Workflows";
const TITULO = `Apresentação - ${DISCIPLINA}`;
const DESCRICAO = `Graduação IA e Automação Digital - 3º Semestre\nTrabalho para a disciplina de ${DISCIPLINA}`;
const VIDEO = path.resolve(DIR, "..", "..", "..", "assets", "video", "pitch.mp4");
const CANAL = "UCQXkziJHvG_ag1pWYOpvDCw";
const shot = (n: string) => path.join(DIR, "saida", `yt-${n}.png`);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const b = await conectar();
const p = b.contexts()[0].pages().find((x) => x.url().includes("studio.youtube.com"))!;
await p.bringToFront();
await p.goto(`https://studio.youtube.com/channel/${CANAL}/videos/upload?d=ud`, { waitUntil: "domcontentloaded" });
const input = p.locator('ytcp-uploads-file-picker input[type="file"], input[type="file"][name="Filedata"]').first();
await input.waitFor({ state: "attached", timeout: 60000 });
await input.setInputFiles(VIDEO);
console.log("arquivo enviado ao formulário de upload");

const titulo = p.locator("#title-textarea #textbox").first();
await titulo.waitFor({ timeout: 120000 });
await sleep(2500);
await titulo.click();
await p.keyboard.press("Control+A");
await p.keyboard.press("Delete");
await titulo.pressSequentially(TITULO, { delay: 10 });
const desc = p.locator("#description-textarea #textbox").first();
await desc.click();
await p.keyboard.press("Control+A");
await p.keyboard.press("Delete");
const [l1, l2] = DESCRICAO.split("\n");
await desc.pressSequentially(l1, { delay: 10 });
await p.keyboard.press("Shift+Enter");
await desc.pressSequentially(l2, { delay: 10 });
await p.locator('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]').first().click();
await sleep(800);
await p.screenshot({ path: shot("1-detalhes") });
console.log("título:", await titulo.innerText());
console.log("descrição:", JSON.stringify(await desc.innerText()));

for (let i = 0; i < 3; i++) { await p.locator("#next-button").click(); await sleep(2500); }
await p.locator('tp-yt-paper-radio-button[name="UNLISTED"]').first().click();
await sleep(1500);
const link = await p.locator(".video-url-fadeable a, a.ytcp-video-info").first().innerText().catch(() => "");
console.log("link:", link);
await p.screenshot({ path: shot("2-visibilidade") });

// Espera o envio terminar antes de salvar
for (let i = 0; i < 120; i++) {
  const st = await p.locator(".progress-label, ytcp-video-upload-progress").first().innerText().catch(() => "");
  if (i % 6 === 0) console.log("progresso:", st.replace(/\s+/g, " ").slice(0, 100));
  if (/conclu|verifica|processa|checks complete|upload complete/i.test(st) && !/Enviando|Uploading/i.test(st)) break;
  await sleep(5000);
}
await p.locator("#done-button").click();
await sleep(5000);
await p.screenshot({ path: shot("3-final") });
console.log("dialog:", (await p.locator("ytcp-uploads-still-processing-dialog, ytcp-video-share-dialog, tp-yt-paper-dialog").first().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 300));
await b.close();
