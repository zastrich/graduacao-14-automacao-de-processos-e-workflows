import { conectar } from "./lib.mts";
const b = await conectar();
const p = b.contexts()[0].pages().find((x) => x.url().includes("drive.google.com"))!;
await p.bringToFront();
const itens = await p.evaluate(() => [...document.querySelectorAll("[data-id]")].map((e) => ({ id: e.getAttribute("data-id"), t: (e as HTMLElement).innerText.split("\n")[0] })).filter((x) => x.id && x.id.length > 20));
console.log(JSON.stringify(itens, null, 1));
await b.close();
