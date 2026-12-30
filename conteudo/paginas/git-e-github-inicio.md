# Git e GitHub: início
Git guarda o histórico do seu projeto no seu computador. GitHub é um site que hospeda uma cópia desse histórico, para você ter backup, mostrar seu trabalho e colaborar. Dá para usar Git sem GitHub.

## Commits e histórico
Um commit é uma foto do projeto em um momento, com autor, data e mensagem. O arquivo passa por três lugares até chegar lá:

- **Pasta de trabalho:** onde você edita.
- **Área de preparação (staging):** o que você escolheu para o próximo commit.
- **Repositório:** o histórico já gravado.

```
git init                 cria o repositório na pasta
git status               mostra o que mudou e em qual lugar está
git add app.py           leva o arquivo para a preparação
git commit -m "Corrige cálculo do atraso"
git log --oneline        lista os commits, um por linha
git diff                 o que mudou e ainda não foi preparado
git diff --staged        o que vai entrar no commit
```

**Por que existe a preparação?** Para separar assuntos. Se você corrigiu um erro e também mexeu no visual, faça dois commits. Fica fácil entender e desfazer um só.

**Boa mensagem** diz o que o commit faz, no presente e de forma específica. "Corrige média quando há nulos" ajuda, "ajustes" não.

**.gitignore** lista o que o Git deve ignorar, como `.env` (senhas), `.venv/` e `__pycache__/`.

! O .gitignore só vale para o que ainda não foi gravado. Se uma senha já entrou em um commit, ela continua no histórico. Troque a senha.
?: Quais são os três lugares por onde um arquivo passa até virar histórico, e para que serve o do meio?
=: Pasta de trabalho, área de preparação e repositório. A preparação deixa você escolher o que entra em cada commit, para separar assuntos diferentes.

## Repositório remoto
Remoto é a cópia que fica em outro lugar. O nome padrão dela é origin.

```
git clone ENDERECO              baixa um projeto com todo o histórico
git remote add origin ENDERECO  liga sua pasta a um repositório vazio
git push -u origin main         envia e grava a ligação
git fetch                       busca as novidades sem mexer nos arquivos
git pull                        busca e já junta na sua branch
```

**fetch ou pull?** Use fetch quando quiser olhar antes, e pull quando quiser atualizar direto.

**Push recusado** quase sempre quer dizer que o remoto tem commits que você não tem. Faça pull, resolva o que aparecer e envie de novo.

! Não use --force em branch que outras pessoas usam. Ele pode apagar o trabalho delas.

**README** é a capa do projeto. Diga qual problema resolve, como rodar e mostre um resultado.
?: Qual é a diferença entre fetch e pull, e o que fazer quando o push é recusado?
=: Fetch só busca as novidades, e pull busca e já junta na sua branch. Push recusado costuma indicar commits novos no remoto: faça pull, resolva e envie de novo.

## Branches e merge
Branch é uma linha de trabalho separada. Por dentro, é só um marcador que aponta para um commit, por isso criar uma é instantâneo. Você experimenta sem quebrar a main.

```
git switch -c corrige-atraso   cria a branch e entra nela
git switch main                volta para a main
git merge corrige-atraso       traz o trabalho para a branch atual
git branch -d corrige-atraso   apaga a branch já juntada
```

**Dois tipos de merge:** se a main não andou, o Git só avança o marcador (fast-forward). Se as duas andaram, ele cria um commit de merge que une as linhas.

**Conflito** acontece quando as duas branches mudaram o mesmo trecho. O Git não adivinha e marca o arquivo assim:

```
<<<<<<< HEAD
sua versão
=======
versão da outra branch
>>>>>>> corrige-atraso
```

Edite até ficar como deveria, apague as três marcas, rode `git add` no arquivo e depois `git commit`. Para desistir, `git merge --abort`.

**O dia a dia:** switch na main, pull, branch nova, commits pequenos, push, pull request e merge.
?: Por que um conflito acontece e como você resolve?
=: As duas branches mudaram o mesmo trecho e o Git não sabe qual vale. Você edita o arquivo, apaga as marcas, roda git add e depois git commit.

## Práticas
* Primeiro fluxo | Crie repositório, branch, dois commits e um pull request. | O PR tem descrição e só o que interessa.
* Conflito de propósito | Altere a mesma linha em duas branches e resolva. | O arquivo final não tem marcadores de conflito.
