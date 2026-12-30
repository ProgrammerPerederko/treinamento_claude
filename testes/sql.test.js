import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { avaliar, consultar } from '../js/sql.js';
import { EXERCICIOS_SQL } from '../conteudo/exercicios-sql.js';

const SQL = await createRequire(import.meta.url)('../vendor/sql-wasm.js')();
const ex = (id) => EXERCICIOS_SQL.find((x) => x.id === id);
const T = 'FROM entregas e JOIN transportadoras t ON t.id = e.transportadora_id';

// Gabarito escrito à mão, para um erro na solução não passar despercebido.
const GABARITO = {
  'sql-inicio#1': [[9, 510], [5, 480], [10, 210], [2, 200], [8, 175], [12, 160]],
  'sql-inicio#2': [[8], [11]],
  'sql-inicio#3': [[12, 2430, 202.5]],
  'sql-inicio#4': [['NorteCargo', 990, 2], ['Via Sul', 735, 4], ['Rápida Log', 705, 6]],
  'sql-meio#2': [['NorteCargo', 50], ['Rápida Log', 80], ['Via Sul', 100 / 3]],
  'sql-meio#6': [['NorteCargo', 990 / 170], ['Rápida Log', 705 / 152], ['Via Sul', 735 / 200]],
};
for (const [id, certo] of Object.entries(GABARITO)) {
  test(`gabarito de ${id}`, () => assert.deepEqual(consultar(SQL, ex(id).solucao)[0].linhas, certo));
}

for (const e of EXERCICIOS_SQL) {
  test(`${e.id}: a solução passa e o ponto de partida não`, () => {
    assert.equal(avaliar(SQL, e, e.solucao).certo, true);
    assert.equal(avaliar(SQL, e, e.inicial ?? 'SELECT ').certo, false);
  });
}

test('aceita outro jeito de escrever, com colunas em outra ordem', () => {
  assert.equal(avaliar(SQL, ex('sql-inicio#4'), `SELECT COUNT(*), SUM(valor_frete) x, t.uf, t.nome ${T} GROUP BY t.nome ORDER BY x DESC`).certo, true);
  assert.equal(avaliar(SQL, ex('sql-meio#2'), `SELECT t.nome, AVG(data_entrega <= data_prevista) ${T} WHERE data_entrega IS NOT NULL GROUP BY 1`).certo, true);
});

const erros = [
  ['sql-inicio#1', 'SELECT id, valor_frete FROM entregas WHERE valor_frete > 150 ORDER BY 2', /ordem/],
  ['sql-inicio#2', 'SELECT id FROM entregas WHERE data_entrega = NULL', /0 linhas/],
  ['sql-inicio#2', 'SELECT id FRO entregas', /perdeu perto|não existe/],
  ['sql-inicio#2', '', /Comece com SELECT/],
  ['sql-inicio#2', 'DELETE FROM entregas', /Comece com SELECT/],
  ['sql-inicio#2', 'WITH RECURSIVE a(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM a) SELECT x FROM a', /300 linhas/],
  ['sql-inicio#4', `SELECT t.nome, SUM(valor_frete) ${T} WHERE SUM(valor_frete) > 1`, /HAVING/],
  ['sql-meio#6', `SELECT t.nome, SUM(valor_frete) / SUM(peso_kg) ${T} GROUP BY t.nome`, /casas decimais/],
];
for (const [id, sql, motivo] of erros) {
  test(`explica o erro: ${sql.slice(0, 50) || 'vazio'}`, () => {
    const r = avaliar(SQL, ex(id), sql);
    assert.equal(r.certo, false);
    assert.match(r.motivo, motivo);
  });
}
