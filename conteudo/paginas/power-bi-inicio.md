# Power BI: início
Todo relatório passa por quatro etapas: **conectar** nas fontes, **limpar** no Power Query, **modelar** as relações e **mostrar** nos visuais. Quase todo número errado nasce na limpeza ou no modelo, não no gráfico.

## Importar e conectar fontes
**Import** copia os dados para dentro do arquivo, compactados. É rápido e aceita todos os recursos, mas só mostra dado novo depois de atualizar. É a escolha padrão.

**DirectQuery** não copia. Cada clique vira uma consulta no banco. Serve para volume muito grande ou dado quase em tempo real, mas depende da velocidade do banco e tem limitações.

**Como escolher:** comece com Import. Mude só se tiver um motivo concreto, como volume que não cabe ou necessidade de dado do momento.

**Dica para arquivos:** conecte na pasta, e não em um arquivo só. Quando chegar o arquivo do mês seguinte, ele entra sozinho.
?: Quando vale a pena trocar Import por DirectQuery?
=: Quando o volume não cabe na memória ou quando o dado precisa ser do momento. No resto, Import é mais rápido e tem todos os recursos.

## Power Query
É a cozinha dos dados. Cada clique vira uma etapa gravada, e na próxima atualização todas rodam de novo na mesma ordem.

**Ordem que funciona bem:** remover colunas que não usa, filtrar linhas, corrigir tipos, limpar textos e só então juntar tabelas.

**Tipos:** defina data, número e texto em toda coluna. Número guardado como texto não soma. Em data brasileira, use Alterar Tipo com Localidade para 03/04 não virar 4 de março.

- **Mesclar (merge):** traz colunas de outra tabela por uma chave, como o JOIN do SQL.
- **Acrescentar (append):** empilha linhas de tabelas com as mesmas colunas, como janeiro sobre fevereiro.
- **Transformar colunas em linhas (unpivot):** quando a planilha tem uma coluna por mês, vira duas colunas, Mês e Valor. É o formato que permite filtrar e somar.

! Remover Duplicados olha só as colunas selecionadas. E o Power Query diferencia maiúsculas e espaços: "Via Sul" e "via sul " são diferentes. Padronize antes.
?: Qual é a diferença entre mesclar e acrescentar?
=: Mesclar traz colunas de outra tabela por uma chave, como um JOIN. Acrescentar empilha linhas de tabelas com as mesmas colunas.

## Relacionamentos
A relação diz como o filtro de uma tabela chega em outra.

**Um para muitos** é o normal: uma transportadora tem várias entregas. O lado "um" precisa ter a chave sem repetição.

**Direção do filtro:** vai do lado "um" para o "muitos". Ao clicar em Via Sul, a tabela de entregas é filtrada. Deixe em direção única. A direção dupla cria caminhos ambíguos e números difíceis de explicar.

**Muitos para muitos** costuma indicar que falta uma tabela no meio com valores únicos.

! Se o mesmo total se repete em todas as linhas do visual, a relação está errada: o filtro não está chegando.
?: Para que lado o filtro anda, e como perceber que uma relação está errada?
=: Do lado um para o lado muitos. Se o mesmo total se repete em todas as linhas do visual, o filtro não está chegando.

## Visuais e formatação
Comece pela pergunta, e não pelo gráfico:

- **Como mudou no tempo?** Linha.
- **Quem é maior?** Barras horizontais, ordenadas.
- **Qual é o número agora?** Cartão, com a meta ou o período anterior ao lado.
- **Preciso do valor exato?** Tabela ou matriz.
- **Existe relação entre duas medidas?** Dispersão.

**Pizza** só com duas ou três fatias. Nosso olho compara mal ângulos.

**Boa página:** números principais no topo, tendência no meio, detalhe embaixo. Uma cor para destacar e cinza para o resto. O título diz a conclusão: "Via Sul atrasa 2 em cada 3 entregas" é melhor que "Entregas por transportadora".
?: Como você escolhe o gráfico, e o que o título deve dizer?
=: Pela pergunta: linha para tempo, barras para comparar, cartão para o número de agora. O título diz a conclusão, não só o assunto.

## Medida ou coluna calculada
**Coluna calculada** é calculada linha a linha na atualização e fica guardada. Use quando precisa filtrar ou agrupar por ela.

```dax
Situação = IF(ISBLANK(entregas[data_entrega]), "Pendente",
  IF(entregas[data_entrega] > entregas[data_prevista], "Atrasada", "No prazo"))
```

**Medida** é calculada na hora, conforme os filtros da tela. Use para qualquer total, média ou percentual.

```dax
Frete Total = SUM(entregas[valor_frete])
Frete Médio = AVERAGE(entregas[valor_frete])
```

**A mesma medida dá resultados diferentes:** 2.430 no total e 735 quando você clica em Via Sul. Isso é o contexto de filtro, a ideia mais importante do Power BI.

! Percentual em coluna calculada é erro clássico: somar ou tirar média de percentuais das linhas dá um número errado. Na dúvida, medida.
?: Por que percentual tem que ser medida?
=: Porque a medida divide os totais do filtro atual. Em coluna, você acaba somando ou tirando média de percentuais das linhas, e o número sai errado.

## Práticas
* Modelo estrela | Importe as três tabelas da base de treino, crie um calendário e ligue tudo. | Entregas no centro, com relações de um para muitos.
* Cartões do topo | Crie medidas de quantidade de entregas, frete total e frete médio. | 12, 2.430 e 202,50.
* Limpeza no Power Query | Bagunce uma cópia dos dados e trate tipos, espaços e duplicados. | A consulta atualiza sem erro ao trocar o arquivo.
