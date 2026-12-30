# Rota 38

Treinamento de dados e desenvolvimento em 38 paradas, da base ao avançado. Você lê um tópico, explica com suas palavras, pratica e ganha quilômetros.

## O que já funciona

- **Fase Base completa:** 9 páginas, 31 tópicos e 28 práticas.
- **16 exercícios de SQL** que rodam no navegador, com explicação do erro. A correção compara o resultado, então vale qualquer jeito certo de escrever.
- **Revisão espaçada:** o tópico volta em 1, 3 ou 7 dias, conforme você se saiu.
- **Recompensas:** km, sequência de dias, placas, pedágios (projetos) e prêmios que você define.

As paradas 10 a 38 aparecem no mapa, mas o texto delas ainda não foi escrito.

## Como rodar

Precisa de Python 3 para servir os arquivos. Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia módulos em `file://`.

```bash
git clone https://github.com/ProgrammerPerederko/treinamento_claude.git
cd treinamento_claude
python -m http.server 8000
```

Abra http://localhost:8000. Para os testes, com Node 22: `npm test`.

## Como está organizado

| Pasta | O que tem |
|---|---|
| `conteudo/` | Textos, trilhas, base de treino e exercícios. Dá para mudar sem mexer no código. |
| `js/progresso.js` | As regras do jogo. Só funções puras, por isso é fácil de testar. |
| `js/sql.js` | Roda e corrige o SQL. |
| `js/telas/` | Uma tela por arquivo. |
| `testes/` | Regras, gabaritos e conteúdo. |
| `vendor/` | SQLite para navegador (sql.js) e a fonte Overpass, com as licenças. |

Não há framework nem etapa de build: o que está aqui é o que o navegador lê.

## Como escrever uma parada nova

1. Crie `conteudo/paginas/<id>.md`, com o mesmo id de `conteudo/trilhas.js`.
2. Use `## ` para cada tópico, `?: ` para a pergunta, `=: ` para a resposta e `! ` para um alerta.
3. Em `## Práticas`, escreva `* Nome | tarefa | confere se`.
4. Ponha o id em `COM_TEXTO`, em `js/telas/comum.js`, e rode `npm test`.

## Seu progresso

Fica só no seu navegador. Em Recompensas, dá para baixar uma cópia e usar em outro aparelho.
