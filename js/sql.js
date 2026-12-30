// Roda o SQL no navegador (SQLite) e confere a resposta comparando resultados, não o texto da consulta.
import { BASE_TREINO } from '../conteudo/base-treino.js';

const LIMITE = 300; // corta consultas que devolvem linhas sem fim

/** Cada consulta usa um banco novo, então um DELETE nunca estraga a base. */
export function consultar(SQL, sql) {
  const db = new SQL.Database();
  try {
    db.run(BASE_TREINO);
    const saidas = [];
    for (const st of db.iterateStatements(sql)) {
      const linhas = [];
      while (linhas.length < LIMITE && st.step()) linhas.push(st.get());
      const colunas = st.getColumnNames();
      if (colunas.length) saidas.push({ colunas, linhas });
    }
    return saidas;
  } finally {
    db.close();
  }
}

/** Junta os resultados que têm o mesmo número de colunas do último. */
export function juntar(saidas) {
  const ultima = saidas.at(-1);
  return ultima && { colunas: ultima.colunas, linhas: saidas.filter((s) => s.colunas.length === ultima.colunas.length).flatMap((s) => s.linhas) };
}

function igual(certo, dado, percentual) {
  if (certo === null || dado === null) return certo === dado;
  if (typeof certo === 'number') {
    if (dado === '') return false;
    const n = typeof dado === 'number' ? dado : Number(String(dado).replace('%', '').replace(',', '.'));
    if (Number.isNaN(n)) return false;
    return Math.abs(certo - n) < 0.06 || (Boolean(percentual) && Math.abs(certo - n * 100) < 0.06);
  }
  return String(certo).trim().toLowerCase() === String(dado).trim().toLowerCase();
}

/** Procura, para cada coluna esperada, uma coluna da pessoa com os mesmos valores. Nome e posição não importam. */
export function combina(certas, dadas, { ordenado = false, percentual = false } = {}) {
  const casa = (c, d, mapa) => mapa.every((col, j) => igual(c[j], d[col], percentual));
  const confere = (mapa) => {
    if (ordenado) return certas.every((c, i) => casa(c, dadas[i], mapa));
    const resto = [...dadas];
    return certas.every((c) => {
      const k = resto.findIndex((d) => casa(c, d, mapa));
      if (k < 0) return false;
      resto.splice(k, 1);
      return true;
    });
  };
  const buscar = (mapa) => {
    if (!confere(mapa)) return false;
    if (mapa.length === certas[0].length) return true;
    return dadas[0].some((_, col) => !mapa.includes(col) && buscar([...mapa, col]));
  };
  return buscar([]);
}

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/** Devolve { certo, motivo, resultado }. O motivo explica o que faltou. */
export function avaliar(SQL, ex, sql) {
  let saidas;
  try { saidas = consultar(SQL, sql); } catch (erro) { return { certo: false, quebrou: true, motivo: traduzir(erro.message), resultado: null }; }
  const resultado = ex.varias ? juntar(saidas) : saidas.at(-1);
  const falta = (motivo) => ({ certo: false, motivo, resultado });
  if (!resultado) return falta('A consulta não devolveu nenhuma tabela. Comece com SELECT.');

  let certas = consultar(SQL, ex.solucao).flatMap((s) => s.linhas);
  if (ex.colunas) certas = certas.map((l) => ex.colunas.map((c) => l[c]));
  const { linhas } = resultado;

  if (linhas.length !== certas.length) {
    return falta(`${linhas.length === 1 ? 'Veio' : 'Vieram'} ${plural(linhas.length, 'linha', 'linhas')}, e o esperado ${certas.length === 1 ? 'é 1' : `são ${certas.length}`}. ${linhas.length > certas.length ? 'Falta filtrar ou agrupar.' : 'Algum filtro ou JOIN está tirando linhas demais.'}`);
  }
  if (resultado.colunas.length < certas[0].length) {
    return falta(`A quantidade de linhas está certa, mas faltam colunas: o pedido usa ${certas[0].length} e a sua consulta trouxe ${resultado.colunas.length}.`);
  }
  if (combina(certas, linhas, ex)) return { certo: true, motivo: '', resultado };
  if (ex.ordenado && combina(certas, linhas, { ...ex, ordenado: false })) return falta('Os valores estão certos. Falta só a ordem pedida.');
  const cortadas = certas.map((l) => l.map((v) => (typeof v === 'number' ? Math.trunc(v) : v)));
  if (combina(cortadas, linhas)) return falta('Quase. O banco dividiu inteiro por inteiro e jogou fora as casas decimais. Multiplique por 1.0 antes de dividir.');
  return falta('A quantidade de linhas bate, mas algum valor está diferente. Compare a tabela com o pedido.');
}

export function traduzir(msg) {
  const regras = [
    [/no such column: (.+)/, (x) => `A coluna ${x} não existe nessas tabelas. Confira o nome em Base de treino.`],
    [/no such table: (.+)/, (x) => `A tabela ${x} não existe. Use entregas, transportadoras ou clientes.`],
    [/ambiguous column name: (.+)/, (x) => `A coluna ${x} existe em mais de uma tabela. Diga qual, como t.nome ou e.id.`],
    [/near "(.+?)": syntax error/, (x) => `O banco se perdeu perto de "${x}". Procure uma vírgula sobrando ou faltando logo antes.`],
    [/incomplete input/, () => 'A consulta terminou antes da hora. Falta fechar um parêntese ou completar a última cláusula.'],
    [/misuse of (?:window|aggregate)/, () => 'SUM, COUNT e AVG não funcionam no WHERE, que roda antes de agrupar. Use HAVING ou uma CTE.'],
    [/no such function: (.+)/, (x) => `O SQLite não tem a função ${x}.`],
  ];
  for (const [padrao, texto] of regras) { const m = msg.match(padrao); if (m) return texto(m[1]); }
  return `O banco respondeu: ${msg}`;
}

let motor;
/** Baixa o SQLite só quando alguém abre um exercício. */
export function abrirBanco() {
  motor ??= new Promise((ok, falha) => {
    const s = document.createElement('script');
    s.src = 'vendor/sql-wasm.js';
    s.onload = () => window.initSqlJs({ locateFile: (f) => `vendor/${f}` }).then(ok, falha);
    s.onerror = () => falha(new Error('Não foi possível baixar o banco.'));
    document.head.append(s);
  }).catch((e) => { motor = undefined; throw e; });
  return motor;
}
