# Engenharia de dados: início
O analista responde perguntas com dados. O engenheiro garante que esses dados cheguem certos, na hora e sempre do mesmo jeito. Em empresa menor, é comum uma pessoa fazer os dois papéis.

## ETL e ELT
São as três etapas de levar dado de um lugar para outro:

- **Extrair (E):** buscar na fonte, que pode ser API, banco, planilha ou arquivo.
- **Transformar (T):** limpar, corrigir tipos, juntar e aplicar regras.
- **Carregar (L, de load):** gravar no destino.

**ETL** transforma antes de gravar. Faz sentido quando o destino é limitado ou quando dado sensível não pode chegar lá, como CPF.

**ELT** grava o dado cru e transforma dentro do banco de análise, com SQL. Ficou comum na nuvem, porque guardar é barato e o banco tem muita força para processar.

**A grande vantagem do ELT:** o dado cru continua guardado. Se a regra estava errada, você corrige e refaz sem buscar tudo de novo na fonte, que pode nem ter mais o histórico.

**O que separa um script de um pipeline:**

- **Repetível:** rodar duas vezes não duplica dados. O nome disso é idempotência.
- **Observável:** registra quantas linhas entraram e saíram, e avisa quando falha.
- **Recuperável:** se quebrar no meio, dá para continuar ou refazer.
- **Desconfiado:** confere o dado antes de publicar. Se ontem vieram 50 mil linhas e hoje vieram 12, algo deu errado.

**Batch ou streaming?** Batch processa em lotes, como todo dia às 6h. Streaming processa cada evento na hora. Batch resolve a maioria dos casos e é muito mais simples. Pergunte: que decisão muda se o dado chegar em um minuto e não amanhã?
?: Qual é a vantagem de guardar o dado cru, e o que é idempotência?
=: Com o dado cru, você corrige a regra e refaz sem voltar à fonte. Idempotência é poder rodar de novo sem duplicar nem mudar o resultado.

## OLTP e OLAP
São dois tipos de banco para dois trabalhos diferentes.

**OLTP, o banco da operação,** roda por trás do sistema. Grava o pedido, atualiza o status, busca um cliente. São muitas operações pequenas ao mesmo tempo, e cada uma toca poucas linhas. Exemplos: Postgres, MySQL e SQL Server.

**OLAP, o banco da análise,** responde "qual foi o frete por mês e região nos últimos três anos?". São poucas consultas, mas cada uma lê milhões de linhas. Exemplos: BigQuery, Snowflake e DuckDB.

**A diferença está em como guardam:**

- **Por linha (comum no OLTP):** os dados de uma entrega ficam juntos. Ótimo para abrir um pedido inteiro.
- **Por coluna (comum no OLAP):** todos os fretes ficam juntos. Para somar o frete, o banco lê só aquela coluna, que também comprime muito melhor.

**A organização também muda:** no OLTP, cada informação fica em um lugar só, para não gerar contradição. No OLAP, aceita-se repetir informação para fazer menos joins e ler mais rápido.

**Por que não analisar direto no sistema?** Uma consulta pesada pode deixar o sistema lento para quem está trabalhando. E ele costuma guardar só o estado atual, sem o histórico.

**No começo, um Postgres faz os dois papéis sem problema.** Separe quando o volume ou a lentidão pedirem.
?: Por que guardar por coluna acelera uma soma?
=: O banco lê só a coluna somada, e não a linha inteira. Como os valores são parecidos, ela também comprime melhor e há menos dado para ler.

## Práticas
* Caminho dos dados | Desenhe o caminho dos dados do Radar de Pontualidade, da fonte até o painel. | Extração, carga e transformação estão marcadas.
* Três checagens | Escreva três checagens que você faria antes de publicar os dados do dia. | Cada uma diz o que fazer quando falha.
* OLTP ou OLAP | Classifique: o app do banco, um painel de vendas do ano, o sistema do salão e uma análise de voos de cinco anos. | OLTP, OLAP, OLTP e OLAP.
