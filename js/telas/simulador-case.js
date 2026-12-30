// Mostra em qual condição do CASE cada entrega da base de treino para.
const ENTREGAS = [[1, '2026-01-08', '2026-01-07'], [2, '2026-01-15', '2026-01-18'], [3, '2026-01-14', '2026-01-14'], [4, '2026-01-24', '2026-01-23'], [5, '2026-02-10', '2026-02-15'], [6, '2026-02-07', '2026-02-09'], [7, '2026-02-14', '2026-02-13'], [8, '2026-02-22', null], [9, '2026-03-09', '2026-03-09'], [10, '2026-03-09', '2026-03-12'], [11, '2026-03-12', null], [12, '2026-03-19', '2026-03-18']];

export function passos([, prevista, entrega], comNull) {
  const testes = [
    { codigo: "WHEN data_entrega IS NULL THEN 'pendente'", vale: comNull && entrega === null, fora: !comNull, nome: 'pendente' },
    { codigo: "WHEN data_entrega > data_prevista THEN 'atrasada'", vale: entrega !== null && entrega > prevista, desconhecido: entrega === null, nome: 'atrasada' },
    { codigo: "ELSE 'no prazo'", vale: true, nome: 'no prazo' },
  ];
  const parou = testes.findIndex((t) => t.vale);
  return { situacao: testes[parou].nome, linhas: testes.map((t, i) => ({ codigo: t.codigo, para: i === parou, fora: t.fora, nota: t.fora ? 'removido' : i === parou ? 'para aqui' : i > parou ? 'nem é testado' : t.desconhecido ? 'desconhecido, segue' : 'falso, segue' })) };
}

const br = (d) => (d ? d.split('-').reverse().join('/') : 'NULL, ainda não chegou');

export const simuladorCase = {
  html: `<h2>Siga uma entrega</h2><p>Escolha uma entrega e veja onde ela para. Depois, tire o teste de NULL e olhe as entregas 8 e 11.</p><div class="duas simulador"><div class="menor"><div class="numeros" role="group" aria-label="Entregas">${ENTREGAS.map(([id]) => `<button data-id="${id}" aria-pressed="false">${id}</button>`).join('')}</div><p id="datas"></p><button class="botao claro" id="tirar" aria-pressed="false">Tirar o teste de NULL</button></div><div class="maior quadro" id="caminho" aria-live="polite"></div></div>`,
  ligar(raiz) {
    let id = 8;
    let comNull = true;
    const pintar = () => {
      const entrega = ENTREGAS.find((x) => x[0] === id);
      const r = passos(entrega, comNull);
      const errado = !comNull && entrega[2] === null;
      raiz.querySelectorAll('.numeros button').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.id) === id));
      raiz.querySelector('#datas').textContent = `Prevista: ${br(entrega[1])}. Entrega: ${br(entrega[2])}.`;
      raiz.querySelector('#tirar').textContent = comNull ? 'Tirar o teste de NULL' : 'Colocar o teste de NULL de volta';
      raiz.querySelector('#caminho').innerHTML = `<code>CASE</code>${r.linhas.map((l) => `<div class="condicao ${l.para ? 'para' : ''} ${l.fora ? 'fora' : ''}"><code>${l.codigo.replace('>', '&gt;')}</code><strong>${l.nota}</strong></div>`).join('')}<code>END AS situacao</code><p><strong>Entrega ${id}: ${r.situacao}${errado ? ', e está errado' : ''}</strong></p>${errado ? '<p>Ela ainda não chegou, mas cai no ELSE. O relatório mostraria um prazo que não existe.</p>' : ''}`;
    };
    raiz.querySelector('.numeros').addEventListener('click', (ev) => { if (ev.target.dataset.id) { id = Number(ev.target.dataset.id); pintar(); } });
    raiz.querySelector('#tirar').addEventListener('click', () => { comNull = !comNull; pintar(); });
    pintar();
  },
};
