import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { lerPagina, paraHtml } from '../js/marcacao.js';
import { PAGINAS, paginaPorId } from '../js/progresso.js';
import { COM_TEXTO, exerciciosDe } from '../js/telas/comum.js';
import { passos } from '../js/telas/simulador-case.js';
import { tracar } from '../js/telas/mapa.js';

const pasta = new URL('../conteudo/paginas/', import.meta.url);
const arquivos = readdirSync(pasta).map((f) => f.replace('.md', ''));

test('a lista de páginas com texto bate com os arquivos', () => assert.deepEqual([...COM_TEXTO].sort(), arquivos.sort()));

for (const id of arquivos) {
  test(`${id}: texto completo e igual à trilha`, () => {
    const pg = paginaPorId(id);
    const c = lerPagina(readFileSync(new URL(`${id}.md`, pasta), 'utf8'));
    assert.deepEqual(c.topicos.map((t) => t.titulo), pg.topicos);
    for (const t of c.topicos) {
      assert.ok(t.pergunta && t.resposta && t.texto.length > 200, t.titulo);
      const html = paraHtml(t.texto);
      assert.doesNotMatch(html.replace(/<(pre|code)>[\s\S]*?<\/\1>/g, ''), /\*\*|`|^! /m, t.titulo);
    }
    if (!exerciciosDe(id).length) { assert.equal(c.praticas.length, pg.praticas); c.praticas.forEach((x) => assert.ok(x.tarefa && x.confere, x.nome)); }
  });
}

test('as páginas de SQL têm o número de exercícios da trilha', () => PAGINAS.filter((x) => x.id.startsWith('sql-')).forEach((x) => assert.equal(exerciciosDe(x.id).length, x.praticas)));

test('o texto não deixa passar HTML', () => assert.equal(paraHtml('<img src=x> `<b>` **a**'), '<p>&#60;img src=x&#62; <code>&#60;b&#62;</code> <strong>a</strong></p>'));

test('sem o teste de NULL, a pendente vira no prazo', () => {
  assert.equal(passos([8, '2026-02-22', null], true).situacao, 'pendente');
  assert.equal(passos([8, '2026-02-22', null], false).situacao, 'no prazo');
  assert.equal(passos([2, '2026-01-15', '2026-01-18'], true).situacao, 'atrasada');
});

test('a estrada cabe na largura', () => { for (const w of [320, 700, 1160]) { const t = tracar(w, 43); assert.ok(t.pontos.every((x) => x.x > 0 && x.x < w)); assert.doesNotMatch(t.caminho(42), /NaN|undefined/); } });
