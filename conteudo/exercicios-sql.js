// Exercícios de SQL. A resposta certa é o resultado da consulta em "solucao".
// ordenado: a ordem das linhas conta. colunas: posições da solução que são conferidas.
// percentual: aceita 0,8 ou 80. varias: junta o resultado de mais de uma consulta.
export const EXERCICIOS_SQL = [
  {
    id: 'sql-inicio#1',
    pagina: 'sql-inicio',
    titulo: 'Fretes caros',
    pedido: 'Liste o id e o valor das entregas com frete acima de 150, do maior para o menor.',
    ordenado: true,
    solucao: `SELECT id, valor_frete
FROM entregas
WHERE valor_frete > 150
ORDER BY valor_frete DESC;`,
    dica: 'WHERE filtra as linhas e ORDER BY com DESC coloca o maior primeiro.',
    reflexao: 'Por que a entrega 4, de 150, ficou de fora?',
  },
  {
    id: 'sql-inicio#2',
    pagina: 'sql-inicio',
    titulo: 'Ainda na estrada',
    pedido: 'Quais entregas ainda não têm data de entrega? Mostre o id.',
    solucao: `SELECT id
FROM entregas
WHERE data_entrega IS NULL;`,
    dica: 'NULL significa "não sei". Para encontrar o vazio, use IS NULL.',
    reflexao: 'Por que = NULL nunca encontra nada?',
  },
  {
    id: 'sql-inicio#3',
    pagina: 'sql-inicio',
    titulo: 'Resumo geral',
    pedido: 'Em uma linha só, mostre a quantidade de entregas, a soma e a média do frete.',
    solucao: `SELECT COUNT(*) AS qtd, SUM(valor_frete) AS soma, AVG(valor_frete) AS media
FROM entregas;`,
    dica: 'Três agregações no mesmo SELECT: COUNT(*), SUM e AVG.',
    reflexao: 'Por que COUNT(data_entrega) daria 10, e não 12?',
  },
  {
    id: 'sql-inicio#4',
    pagina: 'sql-inicio',
    titulo: 'Frete por transportadora',
    pedido: 'Mostre o nome, o frete total e a quantidade de entregas de cada transportadora, da mais cara para a mais barata.',
    ordenado: true,
    inicial: `SELECT t.nome
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
`,
    solucao: `SELECT t.nome, SUM(e.valor_frete) AS total, COUNT(*) AS qtd
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
GROUP BY t.nome
ORDER BY total DESC;`,
    dica: 'O JOIN já está pronto. Some e conte no SELECT, e separe por nome com GROUP BY.',
    reflexao: 'Por que a Serra Express não aparece?',
  },
  {
    id: 'sql-inicio#5',
    pagina: 'sql-inicio',
    titulo: 'Quem nunca apareceu',
    pedido: 'Encontre o nome dos clientes e das transportadoras que não têm nenhuma entrega. Podem ser duas consultas.',
    varias: true,
    solucao: `SELECT c.nome
FROM clientes c
LEFT JOIN entregas e ON e.cliente_id = c.id
WHERE e.id IS NULL;

SELECT t.nome
FROM transportadoras t
LEFT JOIN entregas e ON e.transportadora_id = t.id
WHERE e.id IS NULL;`,
    dica: 'LEFT JOIN mantém quem não tem par. Depois, filtre onde e.id é NULL. Faça para clientes e para transportadoras.',
    reflexao: 'O que mudaria com INNER JOIN?',
  },
  {
    id: 'sql-inicio#6',
    pagina: 'sql-inicio',
    titulo: 'Só as grandes',
    pedido: 'Mostre o nome e o frete total das transportadoras que somam mais de 720.',
    inicial: `SELECT t.nome
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
`,
    solucao: `SELECT t.nome, SUM(e.valor_frete) AS total
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
GROUP BY t.nome
HAVING SUM(e.valor_frete) > 720;`,
    dica: 'O filtro é sobre o grupo já somado, então ele vai no HAVING.',
    reflexao: 'Por que esse filtro não pode ir no WHERE?',
  },
  {
    id: 'sql-meio#1',
    pagina: 'sql-meio',
    titulo: 'Movimento por mês',
    pedido: 'Mostre a quantidade de entregas e o frete total de cada mês do pedido.',
    colunas: [0,1],
    solucao: `SELECT COUNT(*) AS qtd, SUM(valor_frete) AS total, strftime('%Y-%m', data_pedido) AS mes
FROM entregas
GROUP BY strftime('%Y-%m', data_pedido);`,
    dica: 'No SQLite, strftime(\'%Y-%m\', data_pedido) devolve o mês. Agrupe por ele.',
    reflexao: 'Por que guardar datas como ano-mês-dia ajuda?',
  },
  {
    id: 'sql-meio#2',
    pagina: 'sql-meio',
    titulo: 'Taxa no prazo',
    pedido: 'Só com as entregas concluídas, mostre o nome da transportadora e o percentual entregue no prazo.',
    percentual: true,
    inicial: `SELECT t.nome
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
`,
    solucao: `SELECT t.nome,
  100.0 * SUM(CASE WHEN e.data_entrega <= e.data_prevista THEN 1 ELSE 0 END) / COUNT(*) AS taxa
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
WHERE e.data_entrega IS NOT NULL
GROUP BY t.nome;`,
    dica: 'Conte 1 para cada entrega no prazo com CASE WHEN e divida pelo total. Use 100.0 para não perder as casas decimais.',
    reflexao: 'A Via Sul só tem 3 entregas concluídas. Dá para confiar nesse número?',
  },
  {
    id: 'sql-meio#3',
    pagina: 'sql-meio',
    titulo: 'Acima da média',
    pedido: 'Quais entregas têm frete maior que a média geral? Mostre o id, usando uma subconsulta.',
    solucao: `SELECT id
FROM entregas
WHERE valor_frete > (SELECT AVG(valor_frete) FROM entregas);`,
    dica: 'Coloque a consulta da média entre parênteses, no lugar do número.',
    reflexao: 'Por que só 3 das 12 passam da média?',
  },
  {
    id: 'sql-meio#4',
    pagina: 'sql-meio',
    titulo: 'Dias de atraso',
    pedido: 'Com uma CTE, mostre o id e os dias de atraso, só das entregas atrasadas.',
    inicial: `WITH atrasos AS (
  SELECT id
  FROM entregas
)
SELECT *
FROM atrasos;`,
    solucao: `WITH atrasos AS (
  SELECT id, julianday(data_entrega) - julianday(data_prevista) AS dias
  FROM entregas
)
SELECT id, dias
FROM atrasos
WHERE dias > 0;`,
    dica: 'julianday(data_entrega) - julianday(data_prevista) dá a diferença em dias.',
    reflexao: 'Por que as entregas pendentes não aparecem aqui?',
  },
  {
    id: 'sql-meio#5',
    pagina: 'sql-meio',
    titulo: 'Maior frete de cada cliente',
    pedido: 'Mostre o id e o valor da entrega mais cara de cada cliente, com ROW_NUMBER.',
    solucao: `WITH fila AS (
  SELECT id, valor_frete,
    ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY valor_frete DESC) AS posicao
  FROM entregas
)
SELECT id, valor_frete
FROM fila
WHERE posicao = 1;`,
    dica: 'Numere as entregas de cada cliente, da mais cara para a mais barata, e fique só com a número 1.',
    reflexao: 'Por que GROUP BY com MAX não traria o id com segurança?',
  },
  {
    id: 'sql-meio#6',
    pagina: 'sql-meio',
    titulo: 'Custo por quilo',
    pedido: 'Mostre o nome da transportadora e o frete total dividido pelo peso total.',
    inicial: `SELECT t.nome
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
`,
    solucao: `SELECT t.nome, 1.0 * SUM(e.valor_frete) / SUM(e.peso_kg) AS custo
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
GROUP BY t.nome;`,
    dica: 'Some primeiro, divida depois. Multiplique por 1.0 para manter os decimais.',
    reflexao: 'Por que tirar a média dos custos de cada entrega daria outro número?',
  },
  {
    id: 'sql-avancado#1',
    pagina: 'sql-avancado',
    titulo: 'Intervalo entre pedidos',
    pedido: 'Para o Mercado Lua, calcule os dias desde o pedido anterior, na ordem das datas.',
    ordenado: true,
    colunas: [0],
    solucao: `SELECT julianday(e.data_pedido) - julianday(LAG(e.data_pedido) OVER (ORDER BY e.data_pedido)) AS dias, e.data_pedido
FROM entregas e
JOIN clientes c ON c.id = e.cliente_id
WHERE c.nome = 'Mercado Lua'
ORDER BY e.data_pedido;`,
    dica: 'LAG(data_pedido) OVER (ORDER BY data_pedido) traz a data da linha anterior.',
    reflexao: 'Por que a primeira linha fica vazia?',
  },
  {
    id: 'sql-avancado#2',
    pagina: 'sql-avancado',
    titulo: 'Frete acumulado',
    pedido: 'Mostre o frete de cada mês e o acumulado até ele, na ordem do tempo.',
    ordenado: true,
    colunas: [0,1],
    solucao: `WITH mensal AS (
  SELECT strftime('%Y-%m', data_pedido) AS mes, SUM(valor_frete) AS total
  FROM entregas
  GROUP BY 1
)
SELECT total, SUM(total) OVER (ORDER BY mes) AS acumulado, mes
FROM mensal
ORDER BY mes;`,
    dica: 'Some por mês em uma CTE. Depois, SUM(total) OVER (ORDER BY mes) acumula.',
    reflexao: 'Qual é a diferença entre OVER e GROUP BY?',
  },
  {
    id: 'sql-avancado#3',
    pagina: 'sql-avancado',
    titulo: 'Crescimento mensal',
    pedido: 'Mostre a variação percentual do frete de cada mês contra o mês anterior.',
    ordenado: true,
    percentual: true,
    colunas: [0],
    solucao: `WITH mensal AS (
  SELECT strftime('%Y-%m', data_pedido) AS mes, SUM(valor_frete) AS total
  FROM entregas
  GROUP BY 1
)
SELECT 100.0 * (total - LAG(total) OVER (ORDER BY mes)) / LAG(total) OVER (ORDER BY mes) AS variacao, mes
FROM mensal
ORDER BY mes;`,
    dica: 'Variação é (atual menos anterior) dividido pelo anterior. LAG traz o anterior.',
    reflexao: 'O que os 59,8% de fevereiro escondem?',
  },
  {
    id: 'sql-avancado#4',
    pagina: 'sql-avancado',
    titulo: 'Mês em colunas',
    pedido: 'Conte as entregas por transportadora, com uma coluna para janeiro, uma para fevereiro e uma para março.',
    inicial: `SELECT t.nome
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
`,
    solucao: `SELECT t.nome,
  SUM(CASE WHEN strftime('%m', e.data_pedido) = '01' THEN 1 ELSE 0 END) AS jan,
  SUM(CASE WHEN strftime('%m', e.data_pedido) = '02' THEN 1 ELSE 0 END) AS fev,
  SUM(CASE WHEN strftime('%m', e.data_pedido) = '03' THEN 1 ELSE 0 END) AS mar
FROM entregas e
JOIN transportadoras t ON t.id = e.transportadora_id
GROUP BY t.nome;`,
    dica: 'Uma soma com CASE WHEN para cada mês. Conte 1 quando o mês bate e 0 quando não bate.',
    reflexao: 'Quando esse formato atrapalha mais do que ajuda?',
  },
];
