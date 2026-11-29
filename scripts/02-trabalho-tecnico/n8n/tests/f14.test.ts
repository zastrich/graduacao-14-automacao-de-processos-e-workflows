import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classificar, normalizarErro, redigir } from '../regras/classificar-erro.ts';

test('F14: redige segredos e e-mails', () => {
  const t = redigir('Bearer abc.def api_key=XYZ123 contato fulano@x.com AIzaSyA1234567890abcdefghijk');
  assert.doesNotMatch(t, /abc\.def|XYZ123|fulano@x\.com|AIzaSyA1234567890/);
});

test('F14: classifica causas', () => {
  assert.equal(classificar('Request failed with status code 401').causa, 'credencial');
  assert.equal(classificar('429 Too Many Requests').severidade, 'baixa');
  assert.equal(classificar('ECONNREFUSED 127.0.0.1').causa, 'indisponibilidade');
  assert.equal(classificar('402 Payment Required').causa, 'saldo');
});

test('F14: normaliza o item do Error Trigger', () => {
  const n = normalizarErro({ workflow: { id: '1', name: '[F01] X' }, execution: { id: '9', url: 'http://u', lastNodeExecuted: 'Notion', error: { message: 'timeout of 30000ms exceeded' } } });
  assert.equal(n.no, 'Notion');
  assert.equal(n.causa, 'timeout');
  assert.match(n.base_assinatura, /\[F01\] X\|Notion\|timeout/);
});
