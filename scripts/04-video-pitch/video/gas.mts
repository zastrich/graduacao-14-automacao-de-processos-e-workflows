import { conectar } from "./lib.mts";
const cmd = process.argv[2];
const b = await conectar();
const ctx = b.contexts()[0];
const p = ctx.pages().find((x) => x.url().includes("script.google.com/home/projects"))!;
await p.bringToFront();
if (cmd === "log") {
  console.log((await p.evaluate(() => document.body.innerText)).split("Registro de execução").slice(-1)[0].slice(0, 800));
}
if (cmd === "populate") {
  await p.locator("[role=listbox][aria-label*=função]").click();
  await p.waitForTimeout(1500);
  await p.getByRole("option", { name: "populateDocument" }).click();
  await p.waitForTimeout(1000);
  await p.getByRole("button", { name: /Executar/ }).first().click();
  await p.waitForTimeout(25000);
  console.log((await p.evaluate(() => document.body.innerText)).split("Registro de execução").slice(-1)[0].slice(0, 1000));
}
await p.screenshot({ path: "04-video-pitch/video/saida/gas2.png" });
await b.close();
