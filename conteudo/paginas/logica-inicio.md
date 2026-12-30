# Lógica e fundamentos: início
Programar é dividir um problema em passos tão claros que uma máquina consegue seguir. A linguagem muda, mas o raciocínio é o mesmo em Python, Java ou SQL. Por isso esta parada vale mais do que decorar comandos.

## Variáveis, condições e laços
**Variável** é um nome que aponta para um valor. Escolha nomes que digam o que é: `dias_atraso` é melhor que `x`.

**Condição** escolhe um caminho:

```python
if dias_atraso > 3:
    print("Avisar o cliente")
elif dias_atraso > 0:
    print("Acompanhar")
else:
    print("Tudo certo")
```

Só um caminho roda: o primeiro que for verdadeiro. Se você testar `> 0` antes, o aviso de mais de 3 dias nunca aparece.

**Laço** repete. Use for quando sabe sobre o que repetir, e while quando repete até algo acontecer.

```python
total = 0
for frete in [120, 200, 90]:
    total = total + frete
```

Acompanhe na mão: total começa em 0, vira 120, depois 320 e termina em 410. Isso se chama teste de mesa, e é a melhor forma de achar erro.

! Erros comuns: while que nunca muda a condição, confundir = (guardar) com == (comparar) e errar por um, já que a contagem começa em zero.

**Como atacar um problema:** escreva a entrada, escreva a saída, resolva um caso pequeno no papel, anote os passos em português e só então programe.
?: Por que a ordem das condições importa, e o que é um teste de mesa?
=: Só roda o primeiro caminho verdadeiro, então um teste mais amplo no começo esconde os outros. Teste de mesa é acompanhar na mão o valor das variáveis, passo a passo.

## Funções
Função é um bloco com nome que recebe dados, faz uma tarefa e devolve um resultado.

```python
def custo_por_quilo(frete, peso):
    if peso <= 0:
        raise ValueError("O peso deve ser maior que zero")
    return frete / peso
```

**Parâmetro** é o nome na definição (frete), e **argumento** é o valor na chamada (480).

**return não é print.** O print mostra na tela, e o return entrega o valor para outra parte do programa usar. Função sem return devolve None.

**Escopo:** variável criada dentro da função só existe ali. Isso evita que uma parte do programa estrague a outra.

**Uma tarefa por função:** se para descrever você precisa dizer "e", ela provavelmente deveria ser duas.
?: Qual é a diferença entre return e print?
=: Print só mostra na tela. Return entrega o valor para o programa usar. Uma função sem return devolve None.

## Como a internet funciona
Quando você digita um endereço, acontece isto:

- O navegador pergunta ao DNS qual é o número (IP) daquele nome. O DNS funciona como uma agenda de contatos.
- Ele abre uma conexão com esse IP. No HTTPS, os dois combinam uma criptografia para ninguém ler no caminho.
- Ele envia um pedido HTTP, por exemplo `GET /entregas`.
- O servidor processa, muitas vezes consulta um banco, e devolve um código e um conteúdo.
- O navegador desenha a página e faz novos pedidos para imagens, estilos e scripts.

**Cliente** é quem pede, e **servidor** é quem responde. Seu script em Python também é cliente quando chama uma API.

**Códigos de resposta:** 200 deu certo, 301 mudou de endereço, 400 pedido errado, 401 falta se identificar, 403 sem permissão, 404 não existe, 500 erro no servidor. Regra rápida: 4xx é problema no pedido, 5xx é problema no servidor.
?: O que acontece entre digitar um endereço e a página abrir? E o que separa um 404 de um 500?
=: DNS descobre o IP, a conexão é aberta, o pedido HTTP vai, o servidor responde e o navegador desenha. No 404 o pedido aponta para algo que não existe, e no 500 o servidor falhou.

## Terminal
O terminal faz por texto o que você faria com o mouse, e dá para repetir e automatizar. Estes comandos servem para Linux, Mac e Git Bash no Windows:

```
pwd                    mostra em qual pasta você está
ls -la                 lista tudo, até os arquivos ocultos
cd projeto             entra na pasta (cd .. volta uma)
mkdir dados            cria uma pasta
cp a.txt b.txt         copia
mv a.txt b.txt         move ou renomeia
cat arquivo.txt        mostra o conteúdo
grep "erro" app.log    procura um texto no arquivo
```

! O comando rm apaga sem passar pela lixeira. Confira a pasta com pwd antes.

**Caminho absoluto** começa na raiz e vale de qualquer lugar. **Caminho relativo** parte da pasta atual, por isso o script funciona em uma pasta e quebra em outra.

**Variável de ambiente** é uma configuração que fica fora do código, como a senha do banco. Assim o segredo não vai para o GitHub.

**Permissões:** no Linux, cada arquivo diz quem pode ler (r), escrever (w) e executar (x).
?: Por que um script pode funcionar em uma pasta e quebrar em outra?
=: Porque caminho relativo parte da pasta atual. Se você roda de outro lugar, o arquivo não está mais ali. O caminho absoluto vale de qualquer lugar.

## Práticas
* Maior valor | Escreva uma função que recebe uma lista e devolve o maior valor, sem usar max. | Funciona com números negativos e com um item só.
* Um pedido de verdade | Aperte F12 no navegador, vá em Rede, recarregue um site e ache um pedido com código 200. | Você sabe dizer o endereço, o método e o código.
* Só pelo terminal | Crie uma pasta e um arquivo, copie e renomeie a cópia. | ls mostra os dois arquivos com nomes diferentes.
