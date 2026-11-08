import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aplicarPolitica, cnpjValido, interpretarLeitura, numero, tamanhoEmBytes, validarPedido } from '../regras/reembolso.ts';

const FORM = { Nome: 'Ana Lima', 'E-mail corporativo': 'ana@empresa.com', 'Centro de custo': 'Comercial', Categoria: 'Refeição', 'Descrição da despesa': 'almoço' };
const IMG = { comprovante: { mimeType: 'image/jpeg', fileSize: '1.2 MB', fileName: 'nota.jpg', fileExtension: 'jpeg' } };

test('F06: valida pedido e arquivo', () => {
  const p = validarPedido(FORM, IMG, '2026-11-08T12:00:00Z', 5);
  assert.ok(p.valido);
  assert.equal(p.categoria_declarada, 'refeicao');
  assert.equal(p.tipo_arquivo, 'imagem');
  assert.equal(p.extensao, 'jpg');
  assert.equal(validarPedido(FORM, { a: { mimeType: 'application/msword', fileSize: 100 } }, '2026-11-08', 1).valido, false);
  assert.equal(tamanhoEmBytes('350 kB'), 358400);
});

test('F06: interpreta leitura do Gemini com cercas e vírgula decimal', () => {
  const l = interpretarLeitura({ content: '```json\n{"legivel":true,"cnpj_emitente":"11.222.333/0001-81","razao_social":"Rest","data_emissao":"2026-11-03","valor_total":"74,90","categoria_inferida":"refeição","confianca":0.9}\n```' });
  assert.equal(l.valor_total, 74.9);
  assert.equal(l.cnpj_emitente, '11222333000181');
  assert.equal(l.categoria_inferida, 'refeicao');
  assert.ok(l.legivel);
  assert.equal(numero('1.234,56'), 1234.56);
  assert.ok(cnpjValido('11222333000181'));
});

test('F06: política dentro, exceção e violação', () => {
  const p = validarPedido(FORM, IMG, '2026-11-08T12:00:00Z', 5);
  const base = { legivel: true, cnpj_emitente: '11222333000181', razao_social: 'R', data_emissao: '2026-11-03', valor_total: 50, categoria_inferida: 'refeicao' as const, confianca: 0.9 };
  const ativa = { cnpj: '11222333000181', descricao_situacao_cadastral: 'ATIVA' };
  assert.equal(aplicarPolitica(p, base, [], ativa, '2026-11-08').resultado, 'dentro');
  assert.equal(aplicarPolitica(p, { ...base, valor_total: 600 }, [], ativa, '2026-11-08').resultado, 'excecao');
  const dup = [{ protocolo: 'X', chave: '11222333000181|2026-11-03|50.00', status: 'aprovado' }];
  assert.equal(aplicarPolitica(p, base, dup, ativa, '2026-11-08').resultado, 'violacao');
  assert.equal(aplicarPolitica(p, base, [], {}, '2026-11-08').resultado, 'excecao');
});
