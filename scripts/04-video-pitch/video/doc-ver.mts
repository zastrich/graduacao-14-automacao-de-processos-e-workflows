import { conectar } from "./lib.mts";
const ID = "1PJzVr5Rv5eL9ZeZ1NGLgOCPJ1GVXrjHtR5pnbip9Ar0";
const b = await conectar();
const ctx = b.contexts()[0];
let p = ctx.pages().find((x) => x.url().includes(`document/d/${ID}`));
if (!p) { p = await ctx.newPage(); await p.goto(`https://docs.google.com/document/d/${ID}/edit`, { waitUntil: "domcontentloaded" }); }
await p.bringToFront();
await p.waitForTimeout(9000);
const sc = ".kix-appview-editor";
console.log(await p.title(), await p.evaluate((s) => (document.querySelector(s) as HTMLElement).scrollHeight, sc));
await p.evaluate((s) => (document.querySelector(s) as HTMLElement).scrollTo(0, 0), sc);
const prefixo = process.argv[2] ?? "novo";
for (let i = 0; i < 60; i++) {
  await p.screenshot({ path: `04-video-pitch/video/saida/${prefixo}-${String(i).padStart(2, "0")}.png` });
  const fim = await p.evaluate((s) => { const e = document.querySelector(s) as HTMLElement; const a = e.scrollTop; e.scrollBy(0, e.clientHeight - 60); return e.scrollTop === a; }, sc);
  await p.waitForTimeout(600);
  if (fim) break;
}
await b.close();
