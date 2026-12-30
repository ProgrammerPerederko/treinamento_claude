import * as p from '../progresso.js';
import { abrirBanco, avaliar, consultar } from '../sql.js';
import { TABELAS } from '../../conteudo/base-treino.js';
import { esc } from '../marcacao.js';
import { exerciciosDe, premio } from './comum.js';

const rascunhos = new Map(); // o que foi digitado, enquanto a aba está aberta
const valor = (v) => (v === null ? '<td class="nulo">vazio</td>' : `<td>${esc(typeof v === 'number' ? v.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: Math.abs(v) >= 1000 }) : v)}</td>`);
const tabela = (titulo, r) => (r?.linhas.length ? `<p><strong>${titulo}: ${r.linhas.length} ${r.linhas.length === 1 ? 'linha' : 'linhas'}</strong></p><div class="rola" tabindex="0" role="region" aria-label="${titulo}"><table><thead><tr>${r.colunas.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.linhas.map((l) => `<tr>${l.map(valor).join('')}</tr>`).join('')}</tbody></table></div>` : '');

export function exercicio(ctx, id, n) {
  const pg = p.paginaPorId(id);
  const lista = exerciciosDe(id);
  const i = Number(n) - 1;
  const ex = lista[i];
  if (!pg || !ex) return null;
  const feita = (x) => Boolean(ctx.estado.praticas[x.id]);
  const niveis = [['sql-inicio', 'SQL: início'], ['sql-meio', 'SQL: meio'], ['sql-avancado', 'SQL: avançado']];
  const html = `
<section class="faixa cabeca dados"><div class="miolo">
<div class="lado-a-lado"><nav class="abas" aria-label="Página de SQL">${niveis.map(([pid, nome]) => `<a href="#/pratica/${pid}/1" ${pid === id ? 'aria-current="page"' : ''}>${nome}</a>`).join('')}</nav>
<nav class="bolas" aria-label="Exercícios">${lista.map((x, j) => `<a href="#/pratica/${id}/${j + 1}" aria-label="Exercício ${j + 1}, ${esc(x.titulo)}${feita(x) ? ', feito' : ''}" ${j === i ? 'aria-current="page"' : ''} class="${feita(x) ? 'feito' : ''}">${feita(x) && j !== i ? '✓' : j + 1}</a>`).join('')}</nav></div>
<h1>${esc(ex.titulo)}</h1><p>${esc(ex.pedido)}</p></div></section>
<section class="faixa"><div class="miolo duas">
<div class="maior"><div class="editor"><label for="consulta">Sua consulta</label>
<textarea id="consulta" rows="8" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(rascunhos.get(ex.id) ?? ex.inicial ?? 'SELECT ')}</textarea>
<div class="botoes"><button class="botao" id="rodar" disabled>Abrindo o banco…</button><button class="botao vazado" id="ajuda">Quero uma dica</button><span>Ctrl + Enter também roda</span></div></div>
<div id="dica" aria-live="polite"></div>
<div id="saida" aria-live="polite"><p class="nota">O resultado aparece aqui. Errar não tira quilômetros: você recebe uma explicação do que faltou.</p></div></div>
<aside class="menor"><h2>Base de treino</h2>${Object.entries(TABELAS).map(([nome, campos], j) => `<details ${j === 0 ? 'open' : ''}><summary><code>${nome}</code></summary><dl>${campos.map((c) => `<div><dt><code>${c.campo}</code></dt><dd>${esc(c.exemplo)}</dd></div>`).join('')}</dl><button class="botao claro" data-tabela="${nome}" disabled>Ver todas as linhas</button></details>`).join('')}</aside>
</div></section>`;

  const ligar = (raiz) => {
    let SQL;
    let vivo = true;
    const q = (s) => raiz.querySelector(s);
    const campo = q('#consulta');
    const rodarBt = q('#rodar');
    const ajuda = q('#ajuda');
    const saida = q('#saida');

    const abrir = () => abrirBanco().then((s) => {
      if (!vivo) return;
      SQL = s;
      rodarBt.disabled = false;
      rodarBt.textContent = 'Rodar consulta';
      raiz.querySelectorAll('[data-tabela]').forEach((b) => { b.disabled = false; });
    }, () => {
      if (!vivo) return;
      rodarBt.disabled = false;
      rodarBt.textContent = 'Tentar de novo';
      saida.innerHTML = '<p class="erro">O banco não carregou. Confira a conexão e tente de novo.</p>';
    });
    abrir();

    const rodar = () => {
      if (!SQL) { abrir(); return; }
      const r = avaliar(SQL, ex, campo.value);
      if (!r.certo) {
        saida.innerHTML = `<div class="erro"><strong>${r.quebrou ? 'O banco não entendeu' : 'Ainda não bate'}</strong><p>${esc(r.motivo)}</p></div>${tabela('Seu resultado', r.resultado)}`;
        return;
      }
      const antes = p.kmTotal(ctx.estado);
      const jaFeita = feita(ex);
      ctx.mudar((e) => p.concluirPratica(e, id, ex.id, campo.value.trim(), ctx.hoje), { redesenhar: false });
      const ganho = p.kmTotal(ctx.estado) - antes;
      const titulo = ganho ? `Certo, mais ${ganho} km` : jaFeita ? 'Certo de novo' : 'Certo, sem km hoje';
      const texto = !ganho && !jaFeita ? 'Você abriu a solução hoje. Refaça amanhã sem olhar para ganhar os quilômetros.' : `Para pensar: ${ex.reflexao}`;
      const fim = i === lista.length - 1;
      saida.innerHTML = premio(titulo, esc(texto), fim ? `#/pagina/${id}` : `#/pratica/${id}/${i + 2}`, fim ? 'Voltar para a parada' : 'Próximo exercício') + tabela('Seu resultado', r.resultado);
    };

    rodarBt.addEventListener('click', rodar);
    campo.addEventListener('input', () => rascunhos.set(ex.id, campo.value));
    campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); rodar(); } });

    let nivel = 0;
    ajuda.addEventListener('click', () => {
      nivel = (nivel + 1) % 3;
      ajuda.textContent = ['Quero uma dica', feita(ex) ? 'Ver solução' : 'Ver solução, sem km hoje', 'Fechar solução'][nivel];
      q('#dica').innerHTML = ['', `<p class="aviso"><strong>Dica:</strong> ${esc(ex.dica)}</p>`, `<div class="aviso"><strong>Uma solução possível</strong><pre><code>${esc(ex.solucao)}</code></pre>Copie digitando, não colando.</div>`][nivel];
      if (nivel === 2) ctx.mudar((e) => p.verSolucao(e, ex.id, ctx.hoje), { redesenhar: false });
    });
    raiz.querySelector('aside').addEventListener('click', (ev) => {
      const nome = ev.target.dataset.tabela;
      if (nome && SQL) { saida.innerHTML = tabela(`Tabela ${nome}`, consultar(SQL, `SELECT * FROM ${nome}`)[0]); saida.scrollIntoView({ block: 'nearest' }); }
    });
    return () => { vivo = false; };
  };
  return { titulo: ex.titulo, html, ligar };
}
