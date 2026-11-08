/**
 * Simula o Apps Script da Agenda Voluntária em memória (SpreadsheetApp, Utilities,
 * LockService etc. falsos) para conferir as regras de reserva, inscrição e encerramento
 * sem publicar nada no Google. O certificado (Docs/Drive) não é simulado.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GS = fs.readFileSync(path.resolve(__dirname, '..', '..', 'apps-script', 'agenda-voluntaria.gs'), 'utf8');

class Aba {
  dados: string[][] = [];
  constructor(public nome: string) {}
  getLastRow() { return this.dados.length; }
  getLastColumn() { return Math.max(0, ...this.dados.map((l) => l.length)); }
  getMaxRows() { return Math.max(1000, this.dados.length); }
  getDataRange() { return this.getRange(1, 1, Math.max(this.dados.length, 1), Math.max(this.getLastColumn(), 1)); }
  appendRow(l: unknown[]) { this.dados.push(l.map((v) => String(v ?? ''))); }
  setFrozenRows() { return this; }
  getRange(r: number, c: number, nr = 1, nc = 1) {
    const aba = this;
    const garantir = () => { while (aba.dados.length < r + nr - 1) aba.dados.push([]); };
    const rng: any = {
      getDisplayValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => aba.dados[r - 1 + i]?.[c - 1 + j] ?? '')),
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => aba.dados[r - 1 + i]?.[c - 1 + j] ?? '')),
      setValues: (v: unknown[][]) => { garantir(); v.forEach((l, i) => l.forEach((x, j) => { (aba.dados[r - 1 + i] ??= [])[c - 1 + j] = String(x ?? ''); })); return rng; },
      setValue: (x: unknown) => { garantir(); (aba.dados[r - 1] ??= [])[c - 1] = String(x ?? ''); },
      setNumberFormat: () => rng,
      setFontWeight: () => rng,
    };
    return rng;
  }
}

function fmt(d: Date, tz: string, padrao: string): string {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz === 'UTC' ? 'UTC' : 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)!.value.replace('24', '00');
  return padrao
    .replace("'T'", 'T')
    .replace('yyyy', g('year'))
    .replace('MM', g('month'))
    .replace('dd', g('day'))
    .replace('HH', g('hour'))
    .replace('mm', g('minute'))
    .replace('ss', g('second'))
    .replace('XXX', tz === 'UTC' ? 'Z' : '-03:00');
}

function ambiente(agora: Date) {
  const abas = new Map<string, Aba>();
  const props = new Map<string, string>([['API_TOKEN', 'tok']]);
  const ss = {
    getSheetByName: (n: string) => abas.get(n) ?? null,
    insertSheet: (n: string) => { const a = new Aba(n); abas.set(n, a); return a; },
    getSheets: () => [...abas.values()],
    deleteSheet: () => {},
  };
  const RealDate = Date;
  class DataFixa extends RealDate {
    constructor(...a: any[]) { super(...(a.length ? a : [agora.getTime()]) as []); }
    static now() { return agora.getTime(); }
  }
  const ctx: Record<string, unknown> = {
    Date: DataFixa,
    console,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, flush: () => {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k: string) => props.get(k) ?? null, setProperty: (k: string, v: string) => props.set(k, v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    ContentService: { createTextOutput: (t: string) => ({ setMimeType: () => ({ texto: t }) }), MimeType: { JSON: 'json' } },
    Session: { getScriptTimeZone: () => 'America/Sao_Paulo' },
    Logger: { log: () => {} },
    Utilities: {
      formatDate: (d: Date, tz: string, p: string) => fmt(d, tz, p),
      computeDigest: (_a: unknown, t: string) => [...createHash('sha256').update(t, 'utf8').digest()].map((b) => (b > 127 ? b - 256 : b)),
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      getUuid: () => '00000000-0000-4000-8000-000000000000',
      base64Encode: (b: number[]) => Buffer.from(b).toString('base64'),
    },
  };
  vm.createContext(ctx);
  vm.runInContext(GS, ctx);
  (ctx.configurarPlanilha as () => void)();
  (ctx.carregarAlunosFicticios as () => void)();
  const chamar = (corpo: Record<string, unknown>) => JSON.parse((ctx.doPost as any)({ parameter: { token: 'tok' }, postData: { contents: JSON.stringify(corpo) } }).texto);
  return { chamar, abas, ctx };
}

test('Apps Script: token obrigatório e ping', () => {
  const { ctx, chamar } = ambiente(new Date('2026-11-09T12:00:00Z'));
  const r = JSON.parse((ctx.doPost as any)({ parameter: { token: 'x' }, postData: { contents: '{"acao":"ping"}' } }).texto);
  assert.equal(r.erro, 'nao_autorizado');
  assert.equal(chamar({ acao: 'ping' }).ok, true);
});

test('Apps Script: grade sem duplicar, reserva, conflito e antecedência', () => {
  const { chamar, abas } = ambiente(new Date('2026-11-09T12:00:00Z')); // segunda
  const g1 = chamar({ acao: 'gerarGrade', semanas: 2 });
  assert.equal(g1.ok, true);
  assert.equal(g1.criados, 10 * 4 * 20); // 10 dias úteis × 4 salas × 20 slots
  assert.equal(chamar({ acao: 'gerarGrade', semanas: 2 }).criados, 0);
  const base = { acao: 'reservar', titulo: 'Violão', descricao: 'd', voluntario_nome: 'Carlos', voluntario_email: 'c@x.com', vagas_max: 2, publico: 'todos' };
  const ids = ['2026-11-17_S1_0900', '2026-11-17_S1_0930'];
  const r1 = chamar({ ...base, slot_ids: ids });
  assert.equal(r1.ok, true, JSON.stringify(r1));
  assert.match(r1.atividade_id, /^ATV-/);
  assert.equal(r1.hora_fim, '10:00');
  assert.equal(chamar({ ...base, slot_ids: ['2026-11-17_S1_0930', '2026-11-17_S1_1000'] }).erro, 'slot_ocupado');
  assert.equal(chamar({ ...base, slot_ids: ['2026-11-12_S2_0900'] }).erro, 'antecedencia_insuficiente');
  assert.equal(chamar({ ...base, slot_ids: ['2026-11-17_S2_0900', '2026-11-17_S2_1000'] }).erro, 'slots_nao_consecutivos');
  const slots = abas.get('slots')!.dados;
  assert.equal(slots.filter((l) => l[5] === 'reservado').length, 2);
  return r1;
});

test('Apps Script: inscrição com vagas, espera, duplicidade e encerramento', () => {
  const e = ambiente(new Date('2026-11-09T12:00:00Z'));
  e.chamar({ acao: 'gerarGrade', semanas: 2 });
  const r = e.chamar({ acao: 'reservar', titulo: 'Violão', descricao: 'd', voluntario_nome: 'Carlos', voluntario_email: 'c@x.com', vagas_max: 2, publico: 'todos', slot_ids: ['2026-11-17_S1_0900'] });
  const insc = (m: string) => e.chamar({ acao: 'inscrever', atividade_id: r.atividade_id, matricula: m });
  assert.equal(insc('M0001').status, 'confirmada');
  assert.equal(insc('M0001').erro, 'ja_inscrito');
  assert.equal(insc('M0002').status, 'confirmada');
  const espera = insc('M0003');
  assert.equal(espera.status, 'espera');
  assert.equal(espera.posicao_espera, 1);
  const atv = e.abas.get('atividades')!.dados[1];
  const cab = e.abas.get('atividades')!.dados[0];
  assert.equal(atv[cab.indexOf('status')], 'lotada');
  assert.equal(atv[cab.indexOf('inscritos')], '2');
  // encerrar antes da aula: recusado
  assert.equal(e.chamar({ acao: 'encerrar', atividade_id: r.atividade_id, codigo: r.codigo_gestao, email: 'c@x.com', presentes: ['M0001'] }).erro, 'ainda_nao_aconteceu');
  // depois da aula
  const depois = ambiente(new Date('2026-11-17T14:00:00Z'));
  depois.abas.forEach((a, n) => { a.dados = e.abas.get(n)!.dados.map((l) => [...l]); });
  assert.equal(depois.chamar({ acao: 'encerrar', atividade_id: r.atividade_id, codigo: 'ERRADO', email: 'c@x.com', presentes: [] }).erro, 'codigo_invalido');
  const fim = depois.chamar({ acao: 'encerrar', atividade_id: r.atividade_id, codigo: r.codigo_gestao.toLowerCase(), email: 'C@x.com', presentes: ['M0001'] });
  assert.equal(fim.ok, true, JSON.stringify(fim));
  assert.equal(fim.carga_horaria_min, 30);
  assert.equal(depois.chamar({ acao: 'encerrar', atividade_id: r.atividade_id, codigo: r.codigo_gestao, email: 'c@x.com', presentes: [] }).erro, 'ja_encerrada');
});

test('Apps Script: revisão cancelada libera os slots', () => {
  const e = ambiente(new Date('2026-11-09T12:00:00Z'));
  e.chamar({ acao: 'gerarGrade', semanas: 2 });
  const r = e.chamar({ acao: 'reservar', titulo: 'X', descricao: 'd', voluntario_nome: 'A', voluntario_email: 'a@x.com', vagas_max: 5, publico: 'todos', adequado: false, motivo_ia: 'vago', slot_ids: ['2026-11-18_S3_1400'] });
  assert.equal(r.status, 'em_revisao');
  assert.equal(e.chamar({ acao: 'inscrever', atividade_id: r.atividade_id, matricula: 'M0001' }).erro, 'atividade_indisponivel');
  assert.equal(e.chamar({ acao: 'revisar', atividade_id: r.atividade_id, aprovado: false }).status, 'cancelada');
  const linha = e.abas.get('slots')!.dados.find((l) => l[0] === '2026-11-18_S3_1400')!;
  assert.equal(linha[5], 'livre');
});
