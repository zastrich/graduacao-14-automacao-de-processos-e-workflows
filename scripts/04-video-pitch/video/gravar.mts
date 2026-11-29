/**
 * Grava as cenas do pitch no navegador já logado (Chrome com --remote-debugging-port=9222).
 * Cada clipe só grava o trecho útil: carregamentos e esperas ficam fora de clip().
 * Uso: npx tsx 04-video-pitch/video/gravar.mts <cena...>   (01..08)
 */
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Page } from "playwright-core";
import { conectar, aba, clip, css, rolar, N8N, DIR, fixarJanela } from "./lib.mts";

const b = await conectar();
const ctx = b.contexts()[0];
console.log("janela", await fixarJanela(b));
const RAIZ = path.resolve(DIR, "..", "..", "..");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const CSS_DISCORD = `nav[aria-label*="ervidor"],nav[aria-label*="erver"],section[aria-label*="suário"],section[aria-label*="User area"]{display:none!important}`;
const CSS_TG = `#LeftColumn{display:none!important}`;

async function novaAba(url: string) { const p = await ctx.newPage(); await p.goto(url, { waitUntil: "networkidle" }).catch(() => {}); return p; }
async function frente(p: Page) { await p.bringToFront(); await sleep(800); }
async function passear(p: Page, pts: [number, number][], ms: number) {
  const por = ms / pts.length;
  for (const [x, y] of pts) { const t0 = Date.now(); await p.mouse.move(x, y, { steps: 30 }); const r = por - (Date.now() - t0); if (r > 0) await sleep(r); }
}
async function zoom(p: Page, x: number, y: number, passos: number, ms: number) {
  await p.mouse.move(x, y);
  await p.keyboard.down("Control");
  for (let i = 0; i < passos; i++) { await p.mouse.wheel(0, -60); await sleep(ms / passos); }
  await p.keyboard.up("Control");
}

async function slide(nome: string, seg: number) {
  const p = await novaAba(pathToFileURL(path.join(DIR, "slides", `${nome}.html`)).href);
  await frente(p);
  await clip(p, `${nome}-slide`, async () => {
    await sleep(300);
    await p.evaluate(() => (window as any).iniciar ? (window as any).iniciar() : document.body.classList.add("go"));
    await sleep(seg * 1000);
  });
  await p.close();
}

async function execucao(wf: string, exec: string, nome: string, seg: number) {
  const p = aba(b, "localhost:5678");
  await frente(p);
  await p.goto(`${N8N}/workflow/${wf}/executions/${exec}`, { waitUntil: "networkidle" }).catch(() => {});
  await sleep(4000);
  const fr = p.frames().find((f) => f !== p.mainFrame() && /demo|preview/i.test(f.url())) ?? p.mainFrame();
  const zin = fr.locator('[data-test-id="zoom-in-button"]').first();
  await zin.waitFor({ timeout: 30000 });
  await sleep(1500);
  const pane = p.locator(".vue-flow__transformationpane").first();
  for (let i = 0; i < 5; i++) { await zin.click(); await sleep(450); }
  await p.mouse.move(900, 500);
  const largura = await p.evaluate(() => { const ns = [...document.querySelectorAll(".vue-flow__node")].map((n) => n.getBoundingClientRect()); return Math.max(...ns.map((r) => r.right)) - Math.min(...ns.map((r) => r.left)); });
  const esquerda = await p.evaluate(() => Math.min(...[...document.querySelectorAll(".vue-flow__node")].map((n) => n.getBoundingClientRect().left)));
  await p.mouse.wheel(esquerda - 400, 0); await sleep(800);
  const total = Math.max(0, largura - 1000);
  await clip(p, nome, async () => {
    await sleep(700);
    const passos = Math.round(((seg - 1.4) * 1000) / 50);
    for (let i = 0; i < passos; i++) { await p.mouse.wheel(total / passos, 0); await sleep(42); }
    await sleep(700);
  });
  void pane;
}

async function gmailBusca(q: string) {
  const g = aba(b, "mail.google.com");
  await frente(g);
  await g.evaluate((h) => { location.hash = h; }, `#search/${encodeURIComponent(q)}`);
  await g.locator("tr.zA:visible").first().waitFor({ timeout: 30000 });
  await sleep(1500);
  await g.locator("tr.zA:visible").first().click();
  await g.waitForSelector("h2.hP", { timeout: 30000 });
  await sleep(2000);
  return g;
}

/** Captura a formWaitingUrl devolvida pelo POST do formulário. */
function ouvirEnvio(p: Page): Promise<string> {
  return p.waitForResponse((r) => r.request().method() === "POST" && /\/form(-waiting)?\//.test(r.url()), { timeout: 60000 })
    .then(async (r) => {
      const txt = await r.text().catch(() => "");
      console.log("POST", r.status(), r.url(), txt.slice(0, 200));
      try { return JSON.parse(txt).formWaitingUrl ?? ""; } catch { return ""; }
    }).catch((e) => { console.log("sem resposta do POST:", String(e).slice(0, 120)); return ""; });
}
/** Fora da gravação: espera a execução terminar e abre a página de conclusão até aparecer `padrao`. */
async function concluirForm(p: Page, envio: Promise<string>, padrao: RegExp, limite = 300000) {
  const url = await envio;
  console.log("formWaitingUrl:", url ? "ok" : "vazia");
  if (!url) { await p.screenshot({ path: path.join(DIR, "saida", "form-erro.png") }); throw new Error("sem formWaitingUrl"); }
  const t0 = Date.now();
  while (Date.now() - t0 < limite) {
    if (padrao.test(await p.evaluate(() => document.body.innerText).catch(() => ""))) break;
    await sleep(5000);
    if (!padrao.test(await p.evaluate(() => document.body.innerText).catch(() => ""))) { await p.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 }).catch(() => {}); await sleep(2500); }
  }
  if (!padrao.test(await p.evaluate(() => document.body.innerText))) { await p.screenshot({ path: path.join(DIR, "saida", "form-erro.png") }); throw new Error("conclusão não apareceu"); }
  await sleep(1500);
}

async function digitar(p: Page, sel: string, txt: string) { await p.locator(sel).click(); await p.locator(sel).pressSequentially(txt, { delay: 14 }); }

const cenas: Record<string, () => Promise<void>> = {
  "01": () => slide("01", 23.2),
  "02": () => slide("02", 26.0),

  "03": async () => {
    await execucao("FHidSYde5zkFgS88", "90", "03a-f01-exec", 9.5);
    const n = aba(b, "notion.");
    await frente(n);
    await css(n, ".notion-sidebar-container{display:none!important}");
    await sleep(1500);
    await clip(n, "03b-notion", async () => { await passear(n, [[300, 230], [700, 260], [1000, 300], [1250, 270]], 8500); });
    const t = aba(b, "web.telegram.org");
    await frente(t);
    await css(t, CSS_TG);
    await sleep(1500);
    await clip(t, "03c-telegram", async () => { await passear(t, [[600, 450], [700, 600], [760, 760]], 7500); });
    const g = await gmailBusca("\"SUP-20261123-90-4\"");
    await clip(g, "03d-gmail", async () => { await passear(g, [[500, 250], [700, 400], [800, 500]], 8500); });
  },

  "04": async () => {
    const titulo = "Plano premium ativado sem minha autorização";
    let envio!: Promise<string>;
    const f = await novaAba(`${N8N}/form/reclamacao-v2`);
    await frente(f);
    await clip(f, "04a-form", async () => {
      await sleep(500);
      await digitar(f, "#field-0", "Fernanda Ribeiro");
      await digitar(f, "#field-1", "robert.schweppe.189818+fribeiro@a.fecaf.com.br");
      await digitar(f, "#field-2", titulo);
      await digitar(f, "#field-3", "Apareceu na minha fatura um pacote premium que eu nunca contratei. Liguei duas vezes e ninguém resolveu. Estou indignada e quero o estorno hoje.");
      await sleep(400);
      envio = ouvirEnvio(f);
      await f.locator('button[type="submit"]').click();
      await sleep(300);
    });
    await concluirForm(f, envio, /REC-\d{6,}/);
    await clip(f, "04b-resposta", async () => { await sleep(3500); });
    await f.screenshot({ path: path.join(DIR, "saida", "f07-resposta.png") });
    const t = aba(b, "trello.com");
    await frente(t);
    await t.keyboard.press("Escape").catch(() => {});
    await t.reload({ waitUntil: "networkidle" }).catch(() => {});
    await sleep(3000);
    const card = t.getByText(titulo).first();
    await card.waitFor({ timeout: 60000 });
    await card.scrollIntoViewIfNeeded();
    await sleep(1500);
    const bb = await card.boundingBox();
    await clip(t, "04c-trello", async () => {
      await sleep(600);
      if (bb) await t.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 40 });
      await sleep(900);
      await card.click();
      await sleep(5000);
    });
    const d = aba(b, "discord.com");
    await frente(d);
    await css(d, CSS_DISCORD);
    await d.getByText(titulo).last().waitFor({ timeout: 60000 }).catch(() => {});
    await d.getByText(titulo).last().scrollIntoViewIfNeeded().catch(() => {});
    await sleep(1500);
    await clip(d, "04d-discord", async () => { await passear(d, [[700, 600], [800, 750], [850, 820]], 6500); });
    await t.keyboard.press("Escape").catch(() => {});
    await f.close();
  },

  "05": async () => {
    const COLAB = "Bruno Almeida";
    let envio!: Promise<string>;
    const f = await novaAba(`${N8N}/form/reembolso`);
    await frente(f);
    await clip(f, "05a-form", async () => {
      await sleep(400);
      await digitar(f, "#field-0", COLAB);
      await digitar(f, "#field-1", "robert.schweppe.189818+bruno@a.fecaf.com.br");
      await f.selectOption("#field-2", "Tecnologia"); await sleep(400);
      await f.selectOption("#field-3", "Hospedagem"); await sleep(400);
      await digitar(f, "#field-4", "Duas diárias na implantação em cliente");
      await f.setInputFiles("#field-5", path.join(RAIZ, "n8n", "dados", "notas", "hospedagem-640.png")); await sleep(900);
      envio = ouvirEnvio(f);
      await f.locator('button[type="submit"]').click();
      await sleep(300);
    });
    // Fora da gravação: espera o e-mail de aprovação chegar ao gestor.
    const url = await envio;
    console.log("formWaitingUrl:", url ? "ok" : "vazia");
    let g!: Page;
    for (let i = 0; i < 24; i++) {
      try {
        const x = await gmailBusca(`subject:"Aprovar reembolso" "${COLAB}" newer_than:1h`);
        const assunto = await x.locator("h2.hP:visible").first().innerText();
        if (/Aprovar reembolso/i.test(assunto) && assunto.includes(COLAB)) { g = x; break; }
        await x.goBack().catch(() => {});
      } catch { /* ainda não chegou */ }
      await sleep(10000);
    }
    if (!g) throw new Error("e-mail do gestor não chegou");
    const ap = g.locator('a:visible', { hasText: /^\s*Aprovar\s*$/i }).last();
    await ap.scrollIntoViewIfNeeded();
    await sleep(1200);
    const href = await ap.getAttribute("href");
    const bb = await ap.boundingBox();
    const novas = new Promise<Page | null>((r) => { ctx.once("page", (p) => r(p)); setTimeout(() => r(null), 8000); });
    await clip(g, "05b-gmail", async () => {
      await passear(g, [[700, 300], [800, 420]], 3200);
      if (bb) await g.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 40 });
      await sleep(1300);
      await ap.click();
      await sleep(500);
    });
    const aberta = await novas;
    if (aberta) await aberta.close().catch(() => {});
    else if (href) { const p = await ctx.newPage(); await p.goto(href).catch(() => {}); await sleep(2000); await p.close(); }
    // Fora da gravação: fluxo registra no Drive/planilha e libera a página final.
    await frente(f);
    await concluirForm(f, Promise.resolve(url), /Pedido registrado|Protocolo\s+RMB|situação/i);
    await clip(f, "05c-resposta", async () => { await sleep(3500); });
    await f.screenshot({ path: path.join(DIR, "saida", "f06-resposta.png") });
    const s = aba(b, "1JFKyJIyd0G8nQiatKZr9q0nsJqOsYAUEHcsepaRVcEc");
    await frente(s);
    await s.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await sleep(9000);
    await clip(s, "05d-planilha", async () => { await passear(s, [[400, 300], [900, 400]], 4500); });
    const dr = aba(b, "drive.google.com");
    await frente(dr);
    await dr.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await sleep(7000);
    await clip(dr, "05e-drive", async () => { await passear(dr, [[500, 300], [800, 380]], 3500); });
    await f.close();
  },

  "05e": async () => {
    const dr = aba(b, "drive.google.com");
    await frente(dr);
    await dr.getByText("Reembolsos", { exact: true }).first().dblclick();
    await sleep(6000);
    await clip(dr, "05e-drive", async () => { await passear(dr, [[600, 300], [900, 330], [1100, 360]], 4000); });
  },

  "06x": async () => {
    const s = aba(b, "1IHS7iBSYZVISaaONuxaNyDxNtCKcCvPl0qPZK6u4SmQ");
    await frente(s);
    await s.getByText("atividades", { exact: true }).last().click();
    await sleep(2500);
    await s.keyboard.press("Control+ArrowDown").catch(() => {});
    await sleep(2000);
    await clip(s, "06d-agenda", async () => { await passear(s, [[300, 400], [700, 450], [1100, 420]], 6500); });
    const i = await novaAba(`${N8N}/form/av-inscricao`);
    await frente(i);
    await sleep(1500);
    await i.screenshot({ path: path.join(DIR, "saida", "av2-form.png"), fullPage: true });
    await clip(i, "06e-inscricao", async () => { await passear(i, [[700, 250], [780, 420], [800, 560]], 4500); });
    await i.close();
  },

  "06": async () => {
    const d = new Date(Date.now() + 10 * 86400000);
    const iso = d.toISOString().slice(0, 10);
    let envio!: Promise<string>;
    const f = await novaAba(`${N8N}/form/av-voluntario`);
    await frente(f);
    await clip(f, "06a-form", async () => {
      await sleep(300);
      await digitar(f, "#field-0", "Lucas Ferreira");
      await digitar(f, "#field-1", "robert.schweppe.189818+lucas@a.fecaf.com.br");
      await digitar(f, "#field-2", "Oficina de robótica com sucata");
      await digitar(f, "#field-3", "Montagem de pequenos robôs com material reciclado, com noções de circuitos.");
      await f.selectOption("#field-4", { index: 1 }); await sleep(250);
      await f.selectOption("#field-5", { index: 2 }); await sleep(250);
      await digitar(f, "#field-6", "12");
      await f.locator("#field-7").fill(iso); await sleep(300);
      await f.selectOption("#field-8", { index: 2 }); await sleep(250);
      await f.locator('[id="option0_field-9"]').check({ force: true }).catch(() => f.locator('label[for="option0_field-9"]').click());
      await sleep(400);
      envio = ouvirEnvio(f);
      await f.locator('button[type="submit"]').click();
      await sleep(300);
    });
    await concluirForm(f, envio, /Escolha a sala e o horário|Sem horários|Não foi possível/i);
    await f.screenshot({ path: path.join(DIR, "saida", "av1-horarios.png"), fullPage: true });
    if (!/Escolha a sala/i.test(await f.evaluate(() => document.body.innerText))) throw new Error("AV-1 não ofereceu horários");
    let envio2!: Promise<string>;
    await clip(f, "06b-horarios", async () => {
      await sleep(1200);
      const sel = f.locator("select:visible").first();
      if (await sel.count()) { await sel.selectOption({ index: 1 }); } else { await f.locator("input[type=radio]").first().check({ force: true }); }
      await sleep(1500);
      envio2 = ouvirEnvio(f);
      await f.locator('button[type="submit"]').click();
      await sleep(300);
    });
    await concluirForm(f, envio2, /Atividade agendada|Não foi possível reservar/i);
    await f.screenshot({ path: path.join(DIR, "saida", "av1-final.png"), fullPage: true });
    await clip(f, "06c-final", async () => { await sleep(3500); });
    const s = aba(b, "1IHS7iBSYZVISaaONuxaNyDxNtCKcCvPl0qPZK6u4SmQ");
    await frente(s);
    await s.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await sleep(9000);
    await clip(s, "06d-agenda", async () => { await passear(s, [[400, 300], [800, 420], [1100, 380]], 7500); });
    const i = await novaAba(`${N8N}/form/av-inscricao`);
    await frente(i);
    await clip(i, "06e-inscricao", async () => { await passear(i, [[700, 300], [800, 500]], 4500); });
    await i.close();
    const c = await novaAba(pathToFileURL(path.join(RAIZ, "assets", "prints", "certificado-voluntario-exemplo.png")).href);
    await frente(c);
    await css(c, "body{background:#0b1023!important;display:flex;align-items:center;justify-content:center;height:100vh;margin:0}img{max-height:92vh;max-width:92vw;box-shadow:0 10px 40px #000}");
    await sleep(1000);
    await clip(c, "06f-certificado", async () => { await sleep(6000); });
    await c.close();
    await f.close();
  },

  "07": async () => {
    await execucao("EMyLS1gdOK92xZZi", "56", "07a-f14a-exec", 7);
    const s = aba(b, "supabase.com");
    await frente(s);
    await s.getByText("incidentes", { exact: true }).first().click();
    await s.waitForSelector('[role="grid"], .rdg', { timeout: 30000 });
    await sleep(2500);
    await clip(s, "07b-supabase", async () => { await passear(s, [[600, 300], [900, 360], [1200, 330]], 7000); });
    const t = aba(b, "web.telegram.org");
    await frente(t); await css(t, CSS_TG); await sleep(1200);
    await clip(t, "07c-telegram", async () => { await passear(t, [[500, 220], [650, 300]], 4500); });
    const d = aba(b, "discord.com");
    await frente(d); await css(d, CSS_DISCORD);
    const alvo = d.getByText(/Tend[êe]ncia/).last();
    for (let i = 0; i < 15 && !(await alvo.count()); i++) { await d.mouse.move(900, 450); await d.mouse.wheel(0, -1500); await sleep(800); }
    await alvo.scrollIntoViewIfNeeded().catch(() => {});
    await d.mouse.move(900, 450); await d.mouse.wheel(0, 250); await sleep(1500);
    await clip(d, "07d-discord", async () => { await sleep(500); await passear(d, [[700, 300], [900, 420], [900, 600]], 5500); });
  },

  "08": async () => {
    const p = aba(b, "localhost:5678");
    await frente(p);
    await p.goto(`${N8N}/home/workflows`, { waitUntil: "networkidle" }).catch(() => {});
    await p.waitForSelector('[data-test-id="resources-list-item"], [data-test-id="workflow-card"]', { timeout: 30000 }).catch(() => {});
    await sleep(2000);
    await clip(p, "08a-n8n-lista", async () => { await rolar(p, 6000, 500, '[data-test-id="resources-list-wrapper"]'); await sleep(1000); });
    await slide("08", 8.6);
  },
};

for (const c of process.argv.slice(2)) { console.log("cena", c); await cenas[c](); console.log("ok", c); }
await b.close();
