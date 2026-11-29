import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  atividadesDisponiveis,
  avisosDoDia,
  camposEscolhaHorario,
  hojeSP,
  idade,
  idDaOpcao,
  janelaEscolhida,
  matriculasPresentes,
  montarJanelas,
  normalizarData,
  ordenarComRecomendacoes,
  validarAluno,
  validarEncerramento,
  validarPedidoAtividade,
} from '../regras/agenda.ts';

const HOJE = '2026-11-09'; // segunda

function grade(data: string, sala: string, de = '08:00', ate = '12:00', ocupados: string[] = []) {
  const out = [];
  const [h0, m0] = de.split(':').map(Number);
  const [h1] = ate.split(':').map(Number);
  for (let m = h0 * 60 + m0; m + 30 <= h1 * 60; m += 30) {
    const hi = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const hf = `${String(Math.floor((m + 30) / 60)).padStart(2, '0')}:${String((m + 30) % 60).padStart(2, '0')}`;
    const id = `${data}_${sala.replace('Sala ', 'S')}_${hi.replace(':', '')}`;
    out.push({ slot_id: id, data, hora_inicio: hi, hora_fim: hf, sala, status: ocupados.includes(hi) ? 'reservado' : 'livre' });
  }
  return out;
}

const FORM = {
  'Nome completo': 'Carlos Pereira',
  'E-mail': 'carlos@example.com',
  'Título da atividade': 'Violão para iniciantes',
  'Descrição da atividade': 'Primeiros acordes, ritmo e uma música simples. Traga seu violão se tiver.',
  Público: 'Adolescentes (12 a 17 anos)',
  Duração: '1 hora',
  'Número máximo de alunos': '10',
  'Data desejada': '2026-11-17',
  Período: 'Manhã',
  'Termo de voluntariado': ['Li e aceito'],
};

test('AV-1: antecedência mínima de 7 dias', () => {
  assert.ok(validarPedidoAtividade(FORM, HOJE).valido);
  const cedo = validarPedidoAtividade({ ...FORM, 'Data desejada': '2026-11-15' }, HOJE);
  assert.equal(cedo.valido, false);
  assert.match(cedo.motivo_invalido, /7 dias/);
  assert.equal(validarPedidoAtividade({ ...FORM, 'Data desejada': '2026-11-16' }, HOJE).valido, true);
  assert.equal(validarPedidoAtividade({ ...FORM, 'Número máximo de alunos': '40' }, HOJE).valido, false);
});

test('AV-1: janelas só com slots consecutivos e livres na mesma sala', () => {
  const p = validarPedidoAtividade(FORM, HOJE); // 2 slots, manhã, a partir de 17/11
  const slots = [...grade('2026-11-17', 'Sala 1', '08:00', '10:00', ['08:30']), ...grade('2026-11-17', 'Sala 2', '08:00', '09:00'), ...grade('2026-11-12', 'Sala 3')];
  const j = montarJanelas(slots, p, HOJE);
  assert.ok(j.length > 0);
  for (const x of j) {
    assert.equal(x.slot_ids.length, 2);
    assert.ok(x.data >= '2026-11-17');
  }
  // Sala 1 08:00–09:00 não pode (08:30 ocupado); Sala 1 09:00–10:00 pode; Sala 2 08:00–09:00 pode
  const rotulos = j.map((x) => `${x.sala} ${x.hora_inicio}`);
  assert.ok(!rotulos.includes('Sala 1 08:00'));
  assert.ok(rotulos.includes('Sala 1 09:00'));
  assert.ok(rotulos.includes('Sala 2 08:00'));
  assert.deepEqual(janelaEscolhida(j[1].rotulo, j), j[1]);
  const campos = camposEscolhaHorario(j, { titulo_publico: 'T', descricao_publica: 'D', adequado: true, motivo: '' }, 0) as any[];
  assert.equal(campos[1].fieldOptions.values.length, j.length);
});

test('AV-1: período da tarde exclui manhã', () => {
  const p = { ...validarPedidoAtividade(FORM, HOJE), periodo: 'tarde' as const };
  const j = montarJanelas(grade('2026-11-17', 'Sala 1', '08:00', '16:00'), p, HOJE);
  assert.ok(j.every((x) => x.hora_inicio >= '12:00'));
});

test('AV-2: valida aluno e filtra por idade, conflito e inscrição existente', () => {
  const alunos = [{ matricula: 'M0001', data_nascimento: '2012-05-10', ativo: 'sim', nome_social: 'Ana' }];
  const v = validarAluno({ Matrícula: 'm0001', 'Data de nascimento': '2012-05-10', 'Autorização do responsável': ['ok'] }, alunos);
  assert.ok(v.ok);
  assert.equal(validarAluno({ Matrícula: 'M0001', 'Data de nascimento': '2012-05-11', 'Autorização do responsável': ['ok'] }, alunos).ok, false);
  assert.equal(validarAluno({ Matrícula: 'M0001', 'Data de nascimento': '2012-05-10' }, alunos).ok, false);
  const base = { titulo_publico: 'X', descricao_publica: '', categoria: 'musica', sala: 'Sala 1', vagas_max: 10, inscritos: 2, status: 'aberta' };
  const ativs = [
    { ...base, atividade_id: 'ATV-1', publico: 'adolescentes_12_17', data: '2026-11-20', hora_inicio: '09:00', hora_fim: '10:00' },
    { ...base, atividade_id: 'ATV-2', publico: 'criancas_6_11', data: '2026-11-20', hora_inicio: '14:00', hora_fim: '15:00' },
    { ...base, atividade_id: 'ATV-3', publico: 'todos', data: '2026-11-21', hora_inicio: '09:30', hora_fim: '10:30' },
    { ...base, atividade_id: 'ATV-4', publico: 'todos', data: '2026-11-21', hora_inicio: '10:00', hora_fim: '11:00' },
  ];
  const ops = atividadesDisponiveis(ativs, [{ atividade_id: 'ATV-3', status: 'confirmada' }], v.aluno, HOJE);
  assert.deepEqual(ops.map((o) => o.atividade_id), ['ATV-1']); // ATV-2 idade, ATV-3 já inscrito, ATV-4 conflito
  assert.equal(idDaOpcao(ops[0].rotulo), 'ATV-1');
  const ord = ordenarComRecomendacoes(ops, { output: { recomendadas: [{ atividade_id: 'ATV-1', motivo: 'm' }] } });
  assert.ok(ord[0].rotulo.startsWith('⭐'));
  assert.equal(idDaOpcao(ord[0].rotulo), 'ATV-1');
});

test('AV-3: encerramento só depois do fim, com código e e-mail', () => {
  const a = { atividade_id: 'ATV-1', voluntario_email: 'v@x.com', codigo_gestao_hash: 'h', status: 'aberta', data: '2026-11-20', hora_fim: '10:00' };
  assert.equal(validarEncerramento({ 'E-mail': 'v@x.com' }, a, 'h', '2026-11-20T09:59').ok, false);
  assert.ok(validarEncerramento({ 'E-mail': 'V@x.com' }, a, 'h', '2026-11-20T10:00').ok);
  assert.equal(validarEncerramento({ 'E-mail': 'v@x.com' }, a, 'errado', '2026-11-21T10:00').ok, false);
  assert.equal(validarEncerramento({ 'E-mail': 'v@x.com' }, { ...a, status: 'encerrada' }, 'h', '2026-11-21T10:00').ok, false);
  assert.deepEqual(matriculasPresentes(['Ana [M0001]', 'Bruno [M0002]']), ['M0001', 'M0002']);
});

test('AV-4: avisos de lembrete, sem inscritos e encerramento pendente', () => {
  const ativs = [
    { atividade_id: 'A', titulo: 'T', status: 'aberta', data: '2026-11-11', hora_inicio: '09:00', sala: 'Sala 1', inscritos: 1, voluntario_email: 'v@x.com' },
    { atividade_id: 'B', titulo: 'U', status: 'aberta', data: '2026-11-12', hora_inicio: '09:00', sala: 'Sala 2', inscritos: 0, voluntario_email: 'v@x.com' },
    { atividade_id: 'C', titulo: 'V', status: 'lotada', data: '2026-11-06', hora_inicio: '09:00', sala: 'Sala 3', inscritos: 5, voluntario_email: 'v@x.com' },
  ];
  const insc = [{ atividade_id: 'A', matricula: 'M1', status: 'confirmada' }];
  const alunos = [{ matricula: 'M1', nome_social: 'Ana', responsavel_email: 'r@x.com' }];
  const tipos = avisosDoDia(ativs, insc, alunos, HOJE, 'http://x').map((a) => a.tipo).sort();
  assert.deepEqual(tipos, ['encerrar_pendente', 'lembrete_responsavel', 'lembrete_voluntario', 'sem_inscritos']);
});

test('datas e idade', () => {
  assert.equal(normalizarData('17/11/2026'), '2026-11-17');
  assert.equal(normalizarData('11/17/2026'), '2026-11-17');
  assert.equal(idade('2012-11-20', '2026-11-19'), 13);
  assert.match(hojeSP(new Date('2026-11-10T02:00:00Z')), /^2026-11-09$/);
});
