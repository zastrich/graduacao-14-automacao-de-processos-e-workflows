import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Workflow, uuidDeterministico, cfg } from '../lib/wf.ts';
import { add, cadeiaIA } from '../lib/nos.ts';
import { resolver } from '../publicar.ts';
import { codigoDe } from '../lib/bundle.ts';
import { WORKFLOWS } from '../workflows/index.ts';

test('uuidDeterministico é estável e tem formato v4', () => {
  const a = uuidDeterministico('x');
  assert.equal(a, uuidDeterministico('x'));
  assert.match(a, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.notEqual(a, uuidDeterministico('y'));
});

test('Workflow liga nós, registra subnós e usa o F14-A como Error workflow', () => {
  const wf = new Workflow('TESTE', '[TESTE] x');
  const a = add(wf, 'A', 'manual', {});
  const ia = cadeiaIA(wf, 'IA', { prompt: '=x', sistema: 'y', exemploSaida: { ok: true } });
  wf.liga(a, ia);
  const j = wf.json();
  assert.equal(j.settings.errorWorkflow, '@@WF:F14-A');
  assert.ok(j._meta.dependeDe.includes('F14-A'));
  assert.equal(j.connections['IA · Gemini'].ai_languageModel[0][0].index, 0);
  assert.equal(j.connections['IA · Gemini reserva'].ai_languageModel[0][0].index, 1);
  assert.equal(j.nodes.find((n) => n.name === 'IA')!.parameters.needsFallback, true);
  assert.throws(() => wf.liga('A', 'inexistente'));
});

test('resolver substitui placeholders e lista pendências', () => {
  const wf = new Workflow('TESTE', '[TESTE] y');
  add(wf, 'G', 'gemini', { modelName: cfg('MODELO') }, { credenciais: ['gemini'] });
  const p = { credenciais: new Set<string>(), variaveis: new Set<string>(), workflows: new Set<string>() };
  const ok = resolver(wf.json(), { gemini: { id: 'C1' } }, { 'F14-A': 'W1' }, { MODELO: 'models/x' }, p) as any;
  assert.equal(ok.nodes[0].credentials.googlePalmApi.id, 'C1');
  assert.equal(ok.nodes[0].parameters.modelName, 'models/x');
  assert.equal(ok.settings.errorWorkflow, 'W1');
  assert.equal(p.credenciais.size + p.variaveis.size + p.workflows.size, 0);
  const p2 = { credenciais: new Set<string>(), variaveis: new Set<string>(), workflows: new Set<string>() };
  resolver(wf.json(), {}, {}, {}, p2);
  assert.deepEqual([...p2.credenciais], ['gemini']);
  assert.deepEqual([...p2.variaveis], ['MODELO']);
  assert.deepEqual([...p2.workflows], ['F14-A']);
});

test('codigoDe gera JS sem import/export e executável', () => {
  const js = codigoDe(['classificar-erro.ts'], 'return redigir("token=abc123 Bearer xyz");');
  assert.doesNotMatch(js, /^\s*(import|export)\s/m);
  const r = new Function(js)();
  assert.equal(r, 'token=*** Bearer ***');
});

test('todos os workflows geram JSON com nomes únicos e conexões válidas', () => {
  const codigos = new Set<string>();
  for (const f of WORKFLOWS) {
    const j = f();
    assert.ok(!codigos.has(j._meta.codigo), `código duplicado ${j._meta.codigo}`);
    codigos.add(j._meta.codigo);
    const nomes = new Set(j.nodes.map((n) => n.name));
    for (const [de, porTipo] of Object.entries(j.connections)) {
      assert.ok(nomes.has(de));
      for (const saidas of Object.values(porTipo)) for (const s of saidas) for (const c of s) assert.ok(nomes.has(c.node), `${j._meta.codigo}: ${de} → ${c.node}`);
    }
  }
});
