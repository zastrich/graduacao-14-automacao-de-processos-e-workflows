import { chromium, type Browser, type Page } from "playwright-core";
import path from "node:path";
import fs from "node:fs";

export const DIR = import.meta.dirname;
export const CLIPS = path.join(DIR, "saida", "clips");
fs.mkdirSync(CLIPS, { recursive: true });

export async function conectar(): Promise<Browser> {
  return chromium.connectOverCDP("http://localhost:9222");
}
export function aba(b: Browser, trecho: string): Page {
  const p = b.contexts().flatMap((c) => c.pages()).find((x) => x.url().includes(trecho));
  if (!p) throw new Error("aba não encontrada: " + trecho);
  return p;
}
/** Grava apenas o trecho executado por fn. Esperas de loading ficam FORA de clip(). */
export async function clip(p: Page, nome: string, fn: () => Promise<void>) {
  const arq = path.join(CLIPS, nome + ".webm");
  await p.bringToFront();
  await p.screencast.start({ path: arq, size: { width: 1920, height: 1080 } });
  try { await fn(); } finally { await p.screencast.stop(); }
  return arq;
}

export const W = 1600, H = 900;
export const N8N = "http://localhost:5678";
export const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Navega e espera tudo carregar FORA da gravação. */
export async function preparar(p: Page, url: string, pronto?: string | (() => Promise<void>)) {
  await p.bringToFront();
  if (url) await p.goto(url, { waitUntil: "domcontentloaded" });
  if (typeof pronto === "string") await p.waitForSelector(pronto, { timeout: 45000 });
  else if (pronto) await pronto();
  await p.waitForTimeout(1500);
}
export async function css(p: Page, regras: string) { await p.addStyleTag({ content: regras }); }
/** Rolagem suave: dura `ms` e percorre `px` pixels no elemento (ou na janela). */
export async function rolar(p: Page, ms: number, px: number, seletor?: string) {
  const passos = Math.max(1, Math.round(ms / 50));
  for (let i = 0; i < passos; i++) {
    await p.evaluate(([s, d]) => { const el = s ? document.querySelector(s as string) : document.scrollingElement; (el as HTMLElement | null)?.scrollBy(0, d as number); }, [seletor ?? "", px / passos] as const);
    await p.waitForTimeout(50);
  }
}
export async function mover(p: Page, pts: [number, number][], ms: number) {
  const t = ms / pts.length;
  for (const [x, y] of pts) { await p.mouse.move(x, y, { steps: 25 }); await p.waitForTimeout(Math.max(0, t - 500)); }
}

/** Ajusta a janela até a área da página ficar em 16:9 (1586x892). */
export async function fixarJanela(b: Browser) {
  const bs = await b.newBrowserCDPSession();
  const { targetInfos } = (await bs.send("Target.getTargets")) as any;
  const t = targetInfos.find((t: any) => t.type === "page");
  const { windowId } = (await bs.send("Browser.getWindowForTarget", { targetId: t.targetId })) as any;
  const p = b.contexts()[0].pages().find((x) => x.url().includes("localhost:5678"))!;
  await p.bringToFront();
  let h = 1043;
  for (let i = 0; i < 3; i++) {
    await bs.send("Browser.setWindowBounds", { windowId, bounds: { windowState: "normal" } });
    await bs.send("Browser.setWindowBounds", { windowId, bounds: { left: 40, top: 10, width: 1600, height: h } });
    await new Promise((r) => setTimeout(r, 800));
    const [iw, ih] = await p.evaluate(() => [innerWidth, innerHeight]);
    const alvo = Math.round((iw * 9) / 16);
    if (Math.abs(ih - alvo) <= 1) return [iw, ih];
    h += alvo - ih;
  }
  return p.evaluate(() => [innerWidth, innerHeight]);
}
