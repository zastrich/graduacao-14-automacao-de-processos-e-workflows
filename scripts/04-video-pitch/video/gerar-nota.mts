import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Users/zas/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe" });
const p = await b.newPage({ viewport: { width: 480, height: 360 } });
await p.setContent(`<body style="margin:0;background:#fff;font-family:'Courier New',monospace"><div style="margin:8px;border:1px dotted #555;height:246px;padding:14px 22px">
<div style="text-align:center"><div style="font-size:22px;font-weight:bold;margin-top:10px">HOTEL BOA ESTADIA LTDA</div>
<div style="font-size:14px;margin-top:8px">CNPJ: 06.990.590/0001-23</div><div style="font-size:14px;margin-top:6px">NOTA FISCAL DE SERVIÇO ELETRÔNICA</div></div>
<hr style="margin:10px 0 6px;border:0;border-top:1px solid #ccc"><div style="display:flex;justify-content:space-between;font-size:14px"><span>2 diárias superior</span><span>640,00</span></div>
<hr style="margin:6px 0;border:0;border-top:1px solid #ccc"><div style="display:flex;justify-content:space-between;font-size:18px;font-weight:bold;margin-top:12px"><span>TOTAL R$</span><span>640,00</span></div>
<div style="font-size:14px;margin-top:14px">Data de emissão: 04/11/2026</div></div></body>`);
await p.screenshot({ path: new URL("../../../n8n/dados/notas/hospedagem-640.png", import.meta.url).pathname.replace(/^\/(\w:)/, "$1") });
await b.close();
