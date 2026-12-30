# Python: início
Python é lido quase como texto e tem bibliotecas prontas para dados, web e automação. O recuo faz parte da linguagem: é ele que diz o que está dentro do if, do for ou da função.

## Tipos e coleções
**Tipos simples:** int (12), float (202.5), str ("Via Sul"), bool (True ou False) e None (sem valor).

- **Lista:** ordenada e pode mudar. `fretes = [120, 200, 90]`
- **Tupla:** ordenada e não muda. `ponto = (10, 20)`
- **Dicionário:** liga chave a valor. `uf = {"Via Sul": "PR"}`
- **Conjunto:** sem repetição e sem ordem garantida. `set([1, 1, 2])` vira `{1, 2}`

**Acesso:** `fretes[0]` é o primeiro, `fretes[-1]` é o último e `fretes[0:2]` pega o 0 e o 1, sem o 2.

**Dicionário sem quebrar:** `uf["Outra"]` dá KeyError, mas `uf.get("Outra", "sem UF")` devolve o padrão.

**Procurar é mais rápido em dicionário e conjunto.** Na lista, o Python olha item por item. Com milhares de itens, a diferença aparece.

! b = a não copia a lista, só dá outro nome a ela. Mudou b, mudou a. Para copiar, use b = a.copy().
?: Quando usar lista, dicionário e conjunto? E por que b = a não copia?
=: Lista para sequência, dicionário para buscar por chave e conjunto para tirar repetição. Com b = a, os dois nomes apontam para a mesma lista.

## Laços e compreensões
```python
for i, frete in enumerate(fretes, start=1):
    print(i, frete)

for nome, valor in zip(nomes, valores):
    print(nome, valor)

for nome, estado in uf.items():
    print(nome, estado)
```

enumerate entrega a posição junto com o item. zip anda em duas listas ao mesmo tempo e para na menor. items percorre chave e valor do dicionário.

**Compreensão de lista** cria uma lista em uma linha:

```python
altos = [f for f in fretes if f > 100]
```

Leia assim: "f para cada f em fretes, se f for maior que 100". O resultado é `[120, 200]`. Se precisar de dois ifs e dois fors, um laço comum fica mais fácil de ler.

**break** sai do laço, e **continue** pula para a próxima volta.

! Remover itens da lista enquanto percorre a mesma lista pula elementos. Crie uma lista nova.
?: O que enumerate e zip fazem, e quando uma compreensão deixa de valer a pena?
=: Enumerate dá a posição junto com o item, e zip percorre duas listas ao mesmo tempo. A compreensão atrapalha quando acumula vários ifs e fors.

## Erros e exceções
Exceção é o Python avisando que não consegue continuar. O texto do erro se chama traceback: **leia de baixo para cima**. A última linha diz o tipo e o motivo, e as de cima dizem onde foi.

```python
def ler_valor(texto):
    try:
        return float(texto)
    except ValueError:
        raise ValueError(f"Valor inválido: {texto!r}") from None
```

**try** tenta. **except** trata um erro específico. **else** roda se deu tudo certo. **finally** roda sempre, e serve para fechar recursos.

! Nunca escreva except: pass. O programa segue com dado errado e ninguém fica sabendo. Trate só o erro que você espera.

**Exceção própria** deixa o problema com nome:

```python
class PlanilhaVaziaError(Exception):
    pass
```

- **NameError:** o nome não existe.
- **TypeError:** tipo errado, como somar texto e número.
- **KeyError:** a chave não existe.
- **IndexError:** a posição não existe.
- **AttributeError:** o objeto não tem aquilo, muitas vezes porque é None.
?: Como ler um traceback, e por que except: pass é perigoso?
=: De baixo para cima: a última linha traz o tipo e o motivo, e as de cima mostram onde foi. O except: pass esconde o erro e o programa segue com dado errado.

## Ambientes e pacotes
Dois projetos podem precisar de versões diferentes da mesma biblioteca. O ambiente virtual dá uma caixa separada para cada um.

```
python -m venv .venv                        cria o ambiente
.venv\Scripts\activate                      ativa no Windows
source .venv/bin/activate                   ativa no Linux e no Mac
python -m pip install pandas                instala dentro dele
python -m pip freeze > requirements.txt     anota as versões
python -m pip install -r requirements.txt   recria em outra máquina
```

**Por que `python -m pip`?** Garante que o pacote vai para o Python que você está usando. Isso resolve o famoso "instalei, mas ele diz que não existe".

A pasta .venv vai no .gitignore, e o requirements.txt vai para o repositório.
?: Para que serve o ambiente virtual, e o que vai para o repositório?
=: Para cada projeto ter suas versões sem brigar com os outros. O requirements.txt vai para o repositório, e a pasta .venv fica no .gitignore.

## Práticas
* Classificar atraso | Função que recebe data prevista e data de entrega e devolve no prazo, atrasada ou pendente. | Entregas 1, 2 e 8 dão no prazo, atrasada e pendente.
* Contar palavras | Receba um texto e devolva um dicionário com a contagem, sem diferenciar maiúsculas. | "Sol sol lua" devolve sol 2 e lua 1.
* Converter valor brasileiro | Transforme um texto como "1.234,56" em número e trate texto inválido. | Devolve 1234.56, e "abc" gera um erro claro.
