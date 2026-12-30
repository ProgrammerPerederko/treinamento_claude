# SQL: início
SQL é a linguagem para conversar com bancos de dados. Você descreve o resultado que quer, e o banco decide como buscar. Os dados ficam em tabelas: cada linha é um registro (uma entrega) e cada coluna é uma característica dele (valor, peso, data).

## SELECT, WHERE e ORDER BY
SELECT escolhe as colunas, FROM diz a tabela, WHERE filtra as linhas, ORDER BY ordena e LIMIT corta a quantidade.

```sql
SELECT id, valor_frete AS frete
FROM entregas
WHERE valor_frete > 150 AND transportadora_id = 2
ORDER BY frete DESC
LIMIT 3;
```

O resultado são as entregas 10 (210), 2 (200) e 8 (175). O AS dá um apelido à coluna, e DESC ordena do maior para o menor.

**O segredo é a ordem de execução.** Você escreve SELECT primeiro, mas o banco segue esta ordem: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. Por isso o apelido funciona no ORDER BY, mas em muitos bancos não funciona no WHERE: naquele momento ele ainda não existe.

- `IN (1, 2)` filtra por uma lista.
- `BETWEEN 100 AND 200` filtra uma faixa, com as pontas incluídas.
- `LIKE 'Via%'` acha textos que começam com Via.

! Misturar AND e OR sem parênteses dá resultado errado, porque o AND é avaliado antes. Escreva (a OR b) AND c.
?: Em que ordem o banco executa a consulta, e o que isso muda no uso de um apelido?
=: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY e LIMIT. O apelido nasce no SELECT, então serve no ORDER BY, mas em muitos bancos não serve no WHERE.

## Agregações e GROUP BY
Agregação transforma várias linhas em um número: COUNT conta, SUM soma, AVG tira a média, MIN e MAX pegam os extremos. GROUP BY faz isso separado por grupo.

```sql
SELECT transportadora_id, COUNT(*) AS qtd, SUM(valor_frete) AS total
FROM entregas
WHERE valor_frete > 100
GROUP BY transportadora_id
HAVING COUNT(*) >= 2;
```

**WHERE ou HAVING?** WHERE filtra linhas antes de agrupar. HAVING filtra grupos depois de agrupar.

**COUNT(*) ou COUNT(coluna)?** O primeiro conta todas as linhas, e o segundo ignora as vazias. Na base, `COUNT(*)` dá 12 e `COUNT(data_entrega)` dá 10, porque duas entregas estão pendentes.

**Regra de ouro:** toda coluna do SELECT que não está dentro de uma agregação precisa estar no GROUP BY.
?: Qual é a diferença entre WHERE e HAVING?
=: WHERE filtra linhas antes de agrupar. HAVING filtra os grupos já formados, então pode usar SUM e COUNT.

## JOINs
JOIN junta tabelas por uma chave em comum. A tabela entregas guarda só o número do cliente, e o nome está em clientes.

```sql
SELECT c.nome, e.id
FROM clientes c
LEFT JOIN entregas e ON e.cliente_id = c.id;
```

- **INNER JOIN:** só o que tem par dos dois lados. Aqui dá 12 linhas.
- **LEFT JOIN:** tudo da tabela da esquerda, com vazio onde não há par. Aqui dá 13 linhas, porque a Oficina Dois aparece mesmo sem entrega.
- **RIGHT JOIN:** o mesmo pela direita.
- **FULL JOIN:** tudo dos dois lados.

**Truque de entrevista:** para achar quem não tem par, use LEFT JOIN e filtre `WHERE e.id IS NULL`.

! Um filtro no WHERE sobre a tabela da direita apaga as linhas sem par e transforma o LEFT em INNER. E juntar por uma chave repetida multiplica linhas e infla as somas. Confira a quantidade de linhas antes e depois.
?: Quando o LEFT JOIN traz mais linhas que o INNER JOIN?
=: Quando existe registro na tabela da esquerda sem par na direita. O LEFT mantém esse registro com vazio, e o INNER tira.

## NULL e CASE WHEN
NULL significa "não sei". Não é zero nem texto vazio. Comparar qualquer coisa com o desconhecido também dá desconhecido, por isso `= NULL` nunca encontra nada. Use `IS NULL` ou `IS NOT NULL`. Para trocar o vazio por outro valor, use `COALESCE(coluna, 0)`.

CASE WHEN cria categorias, como um "se, então":

```sql
SELECT id, CASE
  WHEN data_entrega IS NULL THEN 'pendente'
  WHEN data_entrega > data_prevista THEN 'atrasada'
  ELSE 'no prazo' END AS situacao
FROM entregas;
```

O banco testa de cima para baixo e para na primeira condição verdadeira. Sem o teste de NULL, a entrega pendente cairia em "no prazo".

! AVG ignora NULL. A média de 10, 20 e NULL é 15, e não 10.
?: Por que = NULL não funciona, e o que o CASE faz quando duas condições são verdadeiras?
=: Comparar com o desconhecido dá desconhecido, então nenhuma linha passa. O CASE para na primeira condição verdadeira, de cima para baixo.

## Datas e textos
Aqui cada banco tem suas funções.

- **Mês no SQLite:** `strftime('%Y-%m', data_pedido)`
- **Mês no Postgres:** `date_trunc('month', data_pedido)`
- **Dias entre datas no SQLite:** `julianday(data_entrega) - julianday(data_prevista)`
- **Dias entre datas no Postgres:** `data_entrega - data_prevista`

Na entrega 5, a diferença dá 5 dias.

**Textos:** TRIM tira espaços das pontas, UPPER e LOWER mudam a caixa, REPLACE troca pedaços e `||` junta textos.

**Boa prática:** guarde datas no formato ano-mês-dia. Assim a ordem alfabética é igual à ordem do tempo.
?: Por que guardar datas como ano-mês-dia, e como você calcula dias de atraso no SQLite?
=: Porque ordenar o texto já ordena no tempo. No SQLite, use julianday da entrega menos julianday da data prevista.

## INSERT, UPDATE e DELETE
```sql
INSERT INTO clientes (id, nome, cidade) VALUES (6, 'Bar Céu', 'Santos');
UPDATE clientes SET cidade = 'Guarujá' WHERE id = 6;
DELETE FROM clientes WHERE id = 6;
```

! UPDATE ou DELETE sem WHERE altera a tabela inteira. É o maior perigo do SQL.

Antes de alterar, rode um SELECT com o mesmo WHERE e veja quais linhas serão atingidas. Em dado importante, abra uma transação com BEGIN, confira e só então use COMMIT. Se deu errado, ROLLBACK desfaz.
?: Que cuidados você toma antes de rodar um UPDATE em dado importante?
=: Rodar um SELECT com o mesmo WHERE para ver as linhas atingidas, abrir uma transação com BEGIN, conferir e só então dar COMMIT. Se deu errado, ROLLBACK.
