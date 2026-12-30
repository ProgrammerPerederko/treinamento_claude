# Estatística e análise: início
Estatística descritiva resume muitos números em poucos, sem enganar quem lê. KPI liga esses números a uma decisão. Um sem o outro vira painel bonito que ninguém usa.

## Medidas descritivas
Vamos usar os 12 fretes da base de treino, em ordem: 90, 95, 110, 120, 130, 150, 160, 175, 200, 210, 480 e 510.

- **Média:** soma tudo e divide pela quantidade. Dá 202,50.
- **Mediana:** o valor do meio. Com 12 valores, é a média do 6º e do 7º: (150 + 160) / 2 = 155.
- **Desvio padrão:** o quanto os valores se espalham em torno da média. É cerca de 142, muito alto perto de uma média de 202,50.
- **Percentil:** o percentil 90 é o valor abaixo do qual estão 90% dos casos.
- **Quartis:** dividem os dados em quatro partes. O primeiro é 117,50 e o terceiro é 202,50.

**Por que média e mediana são tão diferentes?** Os fretes de 480 e 510 puxam a média para cima. Nove das doze entregas custaram menos que a "média". A mediana descreve melhor a entrega típica.

**Percentil é ótimo para prazo:** "90% das entregas chegam em até 8 dias" ajuda mais o cliente do que "a média é 5 dias".

**Outlier** é um valor muito fora do padrão. Uma regra comum usa a distância entre os quartis: 202,50 menos 117,50 dá 85. O limite de cima é 202,50 mais 1,5 vez 85, que dá 330. Então 480 e 510 são outliers.

! Outlier não é sinônimo de erro. Os dois são da NorteCargo, para um cliente de Belém, e são as cargas mais pesadas da base. Investigue antes de apagar.

**Cuidado com média de médias:** se uma filial tem 1.000 entregas e outra tem 10, a média das duas médias está errada. Volte aos totais e divida.
?: Quando a mediana é melhor que a média, e por que não apagar um outlier sem investigar?
=: Quando há valores extremos que puxam a média. O outlier pode ser real e explicar o negócio, como as cargas pesadas para Belém.

## Perguntas de negócio e KPIs
KPI é um número que alguém usa para decidir. Se o número mudar e ninguém fizer nada diferente, ele é só curiosidade.

**Antes de calcular, responda cinco perguntas:**

- Quem vai usar?
- Que decisão essa pessoa toma?
- Qual é a fórmula exata?
- Qual é a meta, e comparada com o quê?
- De onde vem o dado e quando ele atualiza?

**Exemplo, Taxa no Prazo (OTD):** entregas concluídas até a data prevista, dividido por entregas concluídas. Na base, 6 de 10, ou 60%. A decisão é renegociar ou trocar a transportadora.

**As armadilhas:** a entrega pendente conta? Se ela já passou do prazo e fica de fora, a taxa parece melhor do que é. Chegar no mesmo dia é no prazo? Dia corrido ou útil? Escreva a regra junto do número.

**O número geral esconde:** 60% no total, mas 80% na Rápida Log e 33,3% na Via Sul. Sempre quebre por uma dimensão antes de concluir.

! Amostra pequena engana. A Via Sul tem só 3 entregas concluídas, e uma a mais muda tudo. Mostre a quantidade ao lado do percentual.

**Dois tipos de indicador:** o de resultado conta o que já aconteceu (atrasos do mês), e o de tendência avisa antes (pedidos parados há mais de 2 dias). Um bom painel tem os dois.
?: O que falta para um número virar KPI?
=: Alguém que use o número para decidir, com fórmula escrita, meta, fonte e frequência de atualização claras.

## Práticas
* Média contra mediana | Compare a média e a mediana do frete na base de treino e explique por que são diferentes. | 202,50 e 155, por causa dos fretes de 480 e 510.
* Só a Rápida Log | Faça o mesmo só com as entregas da Rápida Log. | Média 117,50 e mediana 115.
* Um KPI seu | Escolha um número do seu dia a dia na logística e responda às cinco perguntas. | Outra pessoa entenderia a regra sem perguntar.
