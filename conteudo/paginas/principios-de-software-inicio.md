# Princípios de software: início
Código é escrito uma vez e lido muitas, até por você daqui a seis meses. Os princípios servem para o código ser fácil de entender e de mudar. Não são leis: são respostas para dores que se repetem.

## Código limpo
Compare o mesmo código em duas versões. Primeiro, a ruim:

```python
def calc(d1, d2):
    x = (d2 - d1).days
    if x > 0:
        return x
    else:
        return 0
```

Agora, a boa:

```python
def dias_atraso(prevista, entrega):
    if entrega is None:
        return None
    return max((entrega - prevista).days, 0)
```

A segunda diz o que faz só pelo nome e ainda trata a entrega pendente, que quebraria a primeira.

- **Nomes:** variável é substantivo (`total_frete`), função é ação (`calcular_total`) e booleano parece pergunta (`esta_atrasada`).
- **Funções curtas:** uma função faz uma coisa.
- **Saia cedo:** trate os casos especiais no começo com return.
- **Números mágicos:** `if dias > PRAZO_MAXIMO_DIAS` explica, `if dias > 7` não.

**Comentários:** o código mostra o que faz, e o comentário explica o porquê. "Soma 1 ao contador" é inútil. "A transportadora envia a data em UTC, por isso tiramos 3 horas" vale ouro.

**Regra do escoteiro:** deixe o arquivo um pouco melhor do que encontrou.
?: O que um bom comentário diz, e o que um bom nome evita?
=: O comentário explica o porquê, que o código não mostra. Um bom nome evita comentário que só repete o que o código faz.

## DRY, KISS e YAGNI
**DRY, não se repita:** cada regra deve morar em um lugar só. Se o cálculo de atraso está em três arquivos e a regra muda, você vai esquecer um.

! DRY é sobre a mesma regra, e não sobre linhas parecidas. Desconto de cliente e desconto de fornecedor podem ter a mesma conta hoje e mudar por motivos diferentes amanhã. Espere a terceira repetição antes de extrair.

**KISS, mantenha simples:** entre duas soluções que resolvem, escolha a mais fácil de entender.

**YAGNI, você não vai precisar disso:** não construa hoje para um futuro imaginado. "E se um dia tiver 10 idiomas?" Quando tiver, você faz, e com informação melhor.

**Os três se equilibram:** DRY demais fere o KISS, porque cria abstrações difíceis de seguir. Quando brigarem, prefira a clareza.

**Exceção ao YAGNI:** segurança, backup e testes não são "para o futuro". Faça desde o começo.

**Para revisar seu código, pergunte:**

- Outra pessoa entenderia sem me chamar?
- Se essa regra mudar, em quantos lugares eu mexo?
- O que acontece se vier vazio, zero ou texto errado?
- Tem algo aqui que ninguém pediu?
?: Quando duas linhas iguais não ferem o DRY? Dê também um exemplo seu de YAGNI.
=: Quando representam regras diferentes, que podem mudar por motivos diferentes. YAGNI é não construir o que ninguém pediu, como suporte a dez idiomas em um site só em português.

## Práticas
* Melhorar uma função | Escolha uma função do Doctor Excel, melhore os nomes e divida em partes menores. | O resultado continua o mesmo.
* Uma regra, um lugar | Ache no mesmo projeto uma regra repetida e deixe em um lugar só. | Mudar a regra mexe em um arquivo.
* O que ninguém usa | Ache algo que você construiu e nunca usou, e decida se apaga. | Você sabe dizer por que ficou ou saiu.
