/**
 * Monta o vídeo do pitch a partir dos clipes gravados (saida/clips) e das narrações (assets/roteiro/audio).
 * Cada bloco dura exatamente o áudio + RESPIRO. Clipes de ação (terminam num envio) só perdem o rabo
 * com o botão carregando; os demais são encurtados ou estendidos (congelando o último quadro).
 * Uso: npx tsx 04-video-pitch/video/montar.mts   → assets/video/pitch.mp4
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const DIR = import.meta.dirname;
const RAIZ = path.resolve(DIR, "..", "..", "..");
const FF = path.join(DIR, "ffmpeg", "ffmpeg.exe");
const FP = path.join(DIR, "ffmpeg", "ffprobe.exe");
const CLIPS = path.join(DIR, "saida", "clips");
const TMP = path.join(DIR, "saida", "montagem");
const AUDIO = path.join(RAIZ, "assets", "roteiro", "audio");
const SAIDA = path.join(RAIZ, "assets", "video", "pitch.mp4");
const RESPIRO = 0.4;
const RABO_ACAO = 0.35;
const MIN_PASSIVO = 2.5;
const FONTE = "C\\:/Windows/Fonts/segoeuib.ttf";
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(path.dirname(SAIDA), { recursive: true });

interface Clip { nome: string; acao?: boolean; rabo?: number }
interface Bloco { audio: string; legenda?: string; clips: Clip[] }

const BLOCOS: Bloco[] = [
  { audio: "01-problema", clips: [{ nome: "01-slide" }] },
  { audio: "02-arquitetura", clips: [{ nome: "02-slide" }] },
  { audio: "03-suporte", legenda: "F01 · Suporte por e-mail com IA", clips: [{ nome: "03a-f01-exec" }, { nome: "03b-notion" }, { nome: "03c-telegram" }, { nome: "03d-gmail" }] },
  { audio: "04-reclamacoes", legenda: "F07 · Triagem de reclamações", clips: [{ nome: "04a-form", acao: true, rabo: 1.35 }, { nome: "04b-resposta" }, { nome: "04c-trello" }, { nome: "04d-discord" }] },
  { audio: "05-reembolso", legenda: "F06 · Reembolso com leitura de nota", clips: [{ nome: "05a-form", acao: true, rabo: 1.35 }, { nome: "05b-gmail", acao: true }, { nome: "05c-resposta" }, { nome: "05d-planilha" }, { nome: "05e-drive" }] },
  { audio: "06-agenda", legenda: "Agenda Voluntária · AV-1 a AV-4", clips: [{ nome: "06a-form", acao: true, rabo: 1.35 }, { nome: "06b-horarios", acao: true, rabo: 1.35 }, { nome: "06c-final" }, { nome: "06d-agenda" }, { nome: "06e-inscricao" }, { nome: "06f-certificado" }] },
  { audio: "07-erros", legenda: "F14 · Central de erros", clips: [{ nome: "07a-f14a-exec" }, { nome: "07b-supabase" }, { nome: "07c-telegram" }, { nome: "07d-discord" }] },
  { audio: "08-resultado", clips: [{ nome: "08a-n8n-lista" }, { nome: "08-slide" }] },
];

function ff(args: string[]) {
  const r = spawnSync(FF, ["-v", "error", "-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg falhou: ${r.stderr}\n${args.join(" ")}`);
}
function duracao(arq: string): number {
  const r = spawnSync(FP, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], { encoding: "utf8" });
  const d = parseFloat(r.stdout);
  if (Number.isFinite(d)) return d;
  // webm do screencast pode vir sem duração no cabeçalho: conta pelo último pacote
  const r2 = spawnSync(FP, ["-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time", "-of", "csv=p=0", arq], { encoding: "utf8" });
  return Math.max(...r2.stdout.trim().split(/\r?\n/).map(Number).filter(Number.isFinite));
}

/** Define a duração final de cada clipe do bloco. */
function planejar(bloco: Bloco, alvo: number) {
  const base = bloco.clips.map((c) => {
    const d = duracao(path.join(CLIPS, c.nome + ".webm"));
    return { ...c, orig: d, dur: c.acao ? d - (c.rabo ?? RABO_ACAO) : d };
  });
  let soma = base.reduce((s, c) => s + c.dur, 0);
  const passivos = base.filter((c) => !c.acao);
  if (soma > alvo) {
    let excesso = soma - alvo;
    for (let k = 0; k < 5 && excesso > 0.01; k++) {
      const ajustaveis = passivos.filter((c) => c.dur > MIN_PASSIVO + 0.01);
      const folga = ajustaveis.reduce((s, c) => s + (c.dur - MIN_PASSIVO), 0);
      if (folga <= 0) break;
      for (const c of ajustaveis) { const corte = Math.min(c.dur - MIN_PASSIVO, (excesso * (c.dur - MIN_PASSIVO)) / folga); c.dur -= corte; }
      soma = base.reduce((s, c) => s + c.dur, 0);
      excesso = soma - alvo;
    }
    if (excesso > 0.01) throw new Error(`bloco ${bloco.audio}: clipes de ação passam do áudio em ${excesso.toFixed(2)}s`);
  } else if (soma < alvo) {
    const falta = alvo - soma;
    const alvos = passivos.length ? passivos : base;
    const tot = alvos.reduce((s, c) => s + c.dur, 0);
    for (const c of alvos) c.dur += (falta * c.dur) / tot;
  }
  return base;
}

const VF = "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,fps=30,format=yuv420p";
const blocosMp4: string[] = [];
let inicio = 0;
for (const [i, bloco] of BLOCOS.entries()) {
  const mp3 = path.join(AUDIO, bloco.audio + ".mp3");
  const alvo = duracao(mp3) + RESPIRO;
  const plano = planejar(bloco, alvo);
  const partes: string[] = [];
  for (const c of plano) {
    const out = path.join(TMP, `${c.nome}.mp4`);
    const extra = Math.max(0, c.dur - c.orig);
    const filtro = `${VF}${extra > 0 ? `,tpad=stop_mode=clone:stop_duration=${extra.toFixed(3)}` : ""}`;
    ff(["-i", path.join(CLIPS, c.nome + ".webm"), "-vf", filtro, "-t", c.dur.toFixed(3), "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", out]);
    partes.push(out);
  }
  const lista = path.join(TMP, `lista-${i}.txt`);
  fs.writeFileSync(lista, partes.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"));
  const video = path.join(TMP, `bloco-${i}-v.mp4`);
  ff(["-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", video]);
  const out = path.join(TMP, `bloco-${i}.mp4`);
  const lt = bloco.legenda
    ? `drawbox=x=0:y=ih-150:w=iw:h=90:color=black@0.55:t=fill:enable='between(t,0.3,4.3)',drawtext=fontfile='${FONTE}':text='${bloco.legenda.replace(/:/g, "\\:")}':x=60:y=h-128:fontsize=44:fontcolor=white:enable='between(t,0.3,4.3)'`
    : "null";
  ff(["-i", video, "-i", mp3, "-filter_complex", `[0:v]${lt}[v];[1:a]apad=whole_dur=${alvo.toFixed(3)},aresample=48000[a]`, "-map", "[v]", "-map", "[a]", "-t", alvo.toFixed(3), "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-c:a", "aac", "-b:a", "192k", out]);
  console.log(`${bloco.audio.padEnd(16)} início ${inicio.toFixed(1).padStart(6)}s  duração ${alvo.toFixed(2)}s  clipes: ${plano.map((c) => `${c.nome}=${c.dur.toFixed(1)}`).join(" ")}`);
  inicio += alvo;
  blocosMp4.push(out);
}
const listaFinal = path.join(TMP, "lista-final.txt");
fs.writeFileSync(listaFinal, blocosMp4.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"));
const bruto = path.join(TMP, "pitch-bruto.mp4");
ff(["-f", "concat", "-safe", "0", "-i", listaFinal, "-c", "copy", bruto]);
const total = duracao(bruto);
ff(["-i", bruto, "-vf", `fade=t=in:st=0:d=0.6,fade=t=out:st=${(total - 0.8).toFixed(2)}:d=0.8`, "-af", `afade=t=out:st=${(total - 0.8).toFixed(2)}:d=0.8`, "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", SAIDA]);
console.log(`\nVídeo final: ${SAIDA} (${duracao(SAIDA).toFixed(2)}s)`);
