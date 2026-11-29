import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardsAbertos, cardsForaDoSla, lerDecisao, lerFormulario, sentimentoDe } from '../regras/reclamacoes.ts';

const L = { n1: 'L1', n2: 'L2', n3: 'L3', concluido: 'LC' };

test('F07: valida formulário e gera hash normalizado', () => {
  const r = lerFormulario({ Nome: 'Ana', 'E-mail': 'ANA@X.COM', Assunto: 'Erro', Descrição: 'Não consigo exportar o relatório mensal.' }, '2026-11-08T10:00:00Z', 7);
  assert.ok(r.valido);
  assert.equal(r.protocolo, 'REC-20261108-7');
  assert.match(r.texto_hash, /^ana@x\.com\|erro\|nao consigo/);
  assert.equal(lerFormulario({ Nome: 'A', 'E-mail': 'a@x.com', Assunto: 'Erro', Descrição: 'curto' }, '2026-11-08', 1).valido, false);
});

test('F07: decisão "em_andamento" só vale com card existente', () => {
  const abertos = cardsAbertos([{ id: 'c1', name: 'Bug export', idList: 'L3' }, { id: 'atual', idList: 'L1' }, { id: 'c2', idList: 'LC' }], 'atual', L);
  assert.deepEqual(abertos.map((c) => c.id), ['c1']);
  assert.equal(lerDecisao({ output: { decisao: 'em_andamento', card_relacionado: 'c1' } }, abertos, L, 'neutro', 'ia').lista_destino, 'L3');
  assert.equal(lerDecisao({ output: { decisao: 'em_andamento', card_relacionado: 'zz' } }, abertos, L, 'neutro', 'ia').decisao, 'humano');
  const p = lerDecisao({}, abertos, L, 'muito_negativo', 'padrao');
  assert.equal(p.lista_destino, 'L2');
  assert.ok(p.alertar);
});

test('F07: sentimento e SLA', () => {
  assert.equal(sentimentoDe({ sentimentAnalysis: { category: 'Muito negativo' } }), 'muito_negativo');
  const agora = new Date('2026-11-10T12:00:00Z');
  const s = cardsForaDoSla([{ id: 'a', name: 'A', dateLastActivity: '2026-11-07T12:00:00Z' }, { id: 'b', name: 'B', dateLastActivity: '2026-11-10T10:00:00Z' }], agora, 48);
  assert.deepEqual(s.map((c) => c.id), ['a']);
});
