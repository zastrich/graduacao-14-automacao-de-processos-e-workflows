import assert from 'node:assert/strict';
import { test } from 'node:test';
import { limparCorpo, normalizarEmail, validarClassificacao, ehUrgente } from '../regras/triagem-email.ts';

test('F01: limpa assinatura e citações', () => {
  const c = limparCorpo('Oi, o sistema caiu.\n\n> mensagem antiga\n--\nFulano\nTel 9999');
  assert.equal(c, 'Oi, o sistema caiu.');
});

test('F01: normaliza e valida e-mail', () => {
  const e = normalizarEmail({ id: 'm1', from: { value: [{ address: 'Cliente@X.com', name: 'Ana Souza' }] }, subject: 'Erro', text: 'O relatório não abre desde ontem.' });
  assert.equal(e.remetente, 'cliente@x.com');
  assert.ok(e.valido);
  assert.equal(normalizarEmail({ id: 'm2', from: { value: [{ address: 'x' }] }, text: 'oi' }).valido, false);
});

test('F01: saída inválida da IA vira padrão com revisão manual', () => {
  const c = validarClassificacao({ output: { categoria: 'Bug', prioridade: 'ALTA', sentimento: 'negativo', resumo: 'r' } }, 'ia');
  assert.equal(c.categoria, 'bug');
  assert.equal(c.revisao_manual, false);
  assert.ok(ehUrgente(c));
  const d = validarClassificacao({ output: { categoria: 'xpto' } }, 'ia');
  assert.equal(d.categoria, 'outros');
  assert.equal(d.revisao_manual, true);
});
