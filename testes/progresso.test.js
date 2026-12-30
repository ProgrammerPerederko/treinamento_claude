import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from '../js/progresso.js';

const D = '2026-12-30';
const novo = p.estadoInicial;
const git = p.paginaPorId('git-e-github-inicio');

test('a rota tem 38 paradas e 5.970 km', () => {
  assert.equal(p.PAGINAS.length, 38);
  assert.equal(new Set(p.PAGINAS.map((x) => x.id)).size, 38);
  assert.equal(p.KM_DA_ROTA, 5970);
});

test('tópico só rende km na primeira vez no mesmo dia', () => {
  let e = p.avaliarTopico(novo(), git.id, 0, 'quase', 'texto', D);
  e = p.avaliarTopico(e, git.id, 0, 'bem', 'texto', D);
  assert.equal(p.kmTotal(e), 10);
  assert.equal(e.topicos['git-e-github-inicio:0'].volta, '2027-01-06');
});

test('não lembrar não rende km, mas agenda para amanhã', () => {
  const e = p.avaliarTopico(novo(), git.id, 0, 'nao', 'texto', D);
  assert.equal(p.kmTotal(e), 0);
  assert.equal(p.revisoesDoDia(e, D).length, 0);
  assert.equal(p.revisoesDoDia(e, '2026-12-31').length, 1);
});

test('revisão rende km só depois da data marcada', () => {
  let e = p.avaliarTopico(novo(), git.id, 0, 'bem', 'texto', D);
  assert.equal(p.kmTotal(p.avaliarTopico(e, git.id, 0, 'bem', 'x', '2027-01-05')), 10);
  e = p.avaliarTopico(e, git.id, 0, 'bem', 'x', '2027-01-06');
  assert.equal(p.kmTotal(e), 20);
});

test('abrir a solução tira o km do dia, e não o do dia seguinte', () => {
  let e = p.verSolucao(novo(), 'sql-inicio#1', D);
  e = p.concluirPratica(e, 'sql-inicio', 'sql-inicio#1', 'x', D);
  assert.equal(p.kmTotal(e), 0);
  e = p.concluirPratica(e, 'sql-inicio', 'sql-inicio#1', 'x', '2026-12-31');
  assert.equal(p.kmTotal(e), 20);
  assert.equal(p.kmTotal(p.concluirPratica(e, 'sql-inicio', 'sql-inicio#1', 'x', '2027-01-01')), 20);
});

test('dominar a página exige tudo e paga uma vez', () => {
  let e = novo();
  git.topicos.forEach((_, i) => { e = p.avaliarTopico(e, git.id, i, i ? 'bem' : 'quase', 'x', D); });
  p.idsPraticas(git).forEach((id) => { e = p.concluirPratica(e, git.id, id, 'x', D); });
  assert.equal(p.dominada(e, git), false);
  e = p.avaliarTopico(e, git.id, 0, 'bem', 'x', D);
  assert.equal(p.dominada(e, git), true);
  assert.equal(p.kmTotal(e), p.kmDaPagina(git));
  assert.equal(p.paginaAtual(e).id, 'sql-inicio');
});

test('sequência aceita uma folga por semana', () => {
  const com = (...dias) => ({ eventos: dias.map((dia) => ({ dia, km: 10 })) });
  assert.equal(p.sequencia(com(), D), 0);
  assert.equal(p.sequencia(com(D, '2026-12-29', '2026-12-27', '2026-12-26'), D), 4);
  assert.equal(p.sequencia(com(D, '2026-12-28', '2026-12-26'), D), 2);
  assert.equal(p.sequencia(com(D, '2026-12-27'), D), 1);
  assert.equal(p.sequencia(com('2026-12-29', '2026-12-28'), D), 2);
});

test('pedágio paga quando todos os itens têm prova, uma vez só', () => {
  let e = novo();
  for (let i = 0; i < 5; i += 1) e = p.marcarPedagio(e, 'Base', i, 'link', D);
  assert.equal(p.kmTotal(e), 200);
  assert.equal(p.marcarPedagio(e, 'Base', 0, '', D), e);
});

test('trocar prêmio gasta o saldo e mantém o total', () => {
  let e = p.concluirPratica(novo(), 'sql-inicio', 'sql-inicio#1', 'x', D);
  e = p.criarPremio(e, 'Jogo', 20);
  const { id } = e.premios[0];
  e = p.trocarPremio(e, id, D);
  assert.equal(p.saldo(e), 0);
  assert.equal(p.kmTotal(e), 20);
  assert.equal(p.trocarPremio(e, id, D), e);
});

test('cópia do progresso vai e volta, e arquivo estranho é recusado', () => {
  const e = p.avaliarTopico(novo(), git.id, 0, 'bem', 'x', D);
  assert.deepEqual(p.lerCopia(JSON.stringify(e)), e);
  for (const ruim of ['', '{}', 'null', '[]', '{"versao":1}', JSON.stringify({ ...e, eventos: [{ km: 'x', dia: D }] })]) assert.throws(() => p.lerCopia(ruim), /cópia válida/);
});
