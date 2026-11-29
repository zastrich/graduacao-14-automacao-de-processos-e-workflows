import { conectar } from "./lib.mts";
const b = await conectar();
const p = b.contexts()[0].pages().find((x) => x.url().includes("script.google.com/home/projects"))!;
await p.bringToFront();
const itens = await p.evaluate(() => [...document.querySelectorAll("[role=combobox],[role=listbox],[aria-haspopup],button")].map((e) => `${e.tagName}|${e.getAttribute("role")}|${(e as HTMLElement).innerText.slice(0, 40).replace(/\n/g, " ")}|${e.getAttribute("aria-label") ?? ""}`).filter((s) => /Documento|funç|Execut|Select/i.test(s)));
console.log(itens.join("\n"));
await b.close();
