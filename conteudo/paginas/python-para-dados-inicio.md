# Python para dados: início
pandas é a biblioteca que trabalha com tabelas em Python. A tabela se chama DataFrame, e cada coluna é uma Series. Pense em uma planilha que você controla por código: dá para repetir, testar e colocar no Git.

## Arquivos CSV, Excel e JSON
```python
import pandas as pd
df = pd.read_csv("entregas.csv", sep=";", decimal=",", encoding="utf-8")
df = pd.read_excel("entregas.xlsx", sheet_name="Base")
df = pd.read_json("entregas.json")
```

**Separador:** CSV brasileiro costuma usar ponto e vírgula, porque a vírgula já é decimal. Se tudo caiu em uma coluna só, o separador está errado.

**Encoding** é a tabela que transforma bytes em letras. Se aparecer "SÃ£o Paulo" ou der UnicodeDecodeError, o arquivo está em outra codificação. Tente `encoding="latin-1"` ou `encoding="cp1252"`.

**Código com zero na frente:** CEP e código de produto viram número e perdem o zero. Leia como texto: `dtype={"cep": str}`.

**Gravar:** `df.to_csv("saida.csv", index=False)`. O index=False evita uma coluna extra com a numeração.

**Sempre olhe antes de mexer:** `df.head()` mostra as primeiras linhas, `df.shape` o tamanho, `df.info()` os tipos e os vazios, e `df.describe()` o resumo dos números.
?: O que fazer quando o texto vem com letras estranhas ou tudo cai em uma coluna só?
=: Letras estranhas indicam encoding errado: tente latin-1 ou cp1252. Tudo em uma coluna indica separador errado: tente ponto e vírgula.

## Seleção e filtro
`df["valor_frete"]` devolve uma coluna. `df[["id", "valor_frete"]]` devolve uma tabela com duas.

**loc usa nomes, e iloc usa posições:**

```python
df.loc[df["id"] == 5, "valor_frete"]   # o frete da entrega 5
df.iloc[0]                             # a primeira linha
```

**Filtro combinado:**

```python
filtro = (df["valor_frete"] > 150) & (df["transportadora_id"] == 2)
caros = df[filtro]
```

Na base de treino, dá 3 linhas. Use & para "e", | para "ou" e ~ para "não". Os parênteses são obrigatórios, e escrever `and` no lugar de & dá erro.

**Por dentro:** a comparação cria uma lista de True e False, uma para cada linha, e o DataFrame fica com as True. Isso se chama máscara.

**Outros filtros:** `df["uf"].isin(["SP", "PR"])` e `df["valor_frete"].between(100, 200)`.

! Alterar um pedaço filtrado não muda o original. Para mudar o original, use df.loc[filtro, "faixa"] = "alta". Para trabalhar em separado, use df[filtro].copy().
?: Qual é a diferença entre loc e iloc, e por que o filtro usa & com parênteses?
=: Loc busca por nome ou condição, e iloc por posição. O & compara linha a linha, e os parênteses garantem que cada comparação seja feita antes.

## Limpeza
**Textos:** `df["nome"].str.strip().str.title()` tira espaços e padroniza as maiúsculas.

**Números:** `pd.to_numeric(df["frete"], errors="coerce")` transforma o que não é número em vazio. Depois conte quantos viraram vazio, para não perder dado sem perceber.

**Datas:** `pd.to_datetime(df["data"], format="%d/%m/%Y", errors="coerce")`. Informe o formato para 03/04 não virar 4 de março.

**Vazios:** `df.isna().sum()` conta por coluna. Depois decida:

- **Tirar a linha** (dropna), se ela não serve sem aquele dado.
- **Preencher** (fillna), se existe um valor que faz sentido.
- **Deixar vazio**, se o vazio é informação. Na base, entrega sem data não é erro, é entrega pendente.

**Duplicados:** `df.duplicated(subset=["id"]).sum()` conta, e `df.drop_duplicates(subset=["id"], keep="last")` remove.

! A ordem importa: padronize os textos antes de procurar duplicados. " Via Sul" e "via sul " só viram iguais depois da limpeza.

**Hábito de profissional:** anote quantas linhas entraram, quantas saíram e por quê. É a primeira coisa que vão perguntar.
?: Quando você não deve preencher um valor vazio?
=: Quando o vazio é informação. Uma entrega sem data está pendente. Preencher com zero estragaria a análise.

## Práticas
* Ler sem quebrar | Leia um CSV e avise de forma clara se ele não existir ou estiver vazio. | Os dois casos mostram mensagem, sem traceback para o usuário.
* Filtrar pendentes | Com a base de treino em pandas, mostre só as entregas sem data. | 8 e 11.
