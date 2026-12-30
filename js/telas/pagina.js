// A parada (lista de tópicos e práticas), a leitura de um tópico e as práticas feitas no computador.
import * as p from '../progresso.js';
import { esc, paraHtml } from '../marcacao.js';
import { COM_TEXTO, lerConteudo, nomePratica, premio } from './comum.js';
import { simuladorCase } from './simulador-case.js';

const NOTA = { bem: 'expliquei bem', quase: 'quase', nao: 'não lembrei' };
const br = (dia) => dia.split('-').reverse().join('/');
const MIN_TEXTO = 20;

export async function pagina({ estado: e }, id) {
  const pg = p.paginaPorId(id);
  if (!pg) return null;
  const texto = await lerConteudo(id);
  const pratica = id.startsWith('sql-') || Boolean(texto);
  const nomes = await Promise.all(Array.from({ length: pg.praticas }, (_, i) => nomePratica(pg, i)));
  const topicos = pg.topicos.map((t, i) => {
    const t0 = e.topicos[p.chaveTopico(id, i)];
    const dentro = `<strong>${esc(t)}</strong><span>${t0 ? `${NOTA[t0.nota]}, volta em ${br(t0.volta)}` : texto ? 'ainda não lido' : 'texto por escrever'}</span>`;
    return `<li class="${t0?.nota === 'bem' ? 'feito' : ''}">${texto ? `<a href="#/topico/${id}/${i}">${dentro}</a>` : `<div>${dentro}</div>`}<b>${t0 ? '' : `+${p.KM.topico} km`}</b></li>`;
  }).join('');
  const praticas = nomes.map((n, i) => {
    const feita = e.praticas[p.idsPraticas(pg)[i]];
    const dentro = `<strong>${esc(n)}</strong><span>${feita ? `feita em ${br(feita.dia)}` : 'por fazer'}</span>`;
    return `<li class="${feita ? 'feito' : ''}">${pratica ? `<a href="#/pratica/${id}/${i + 1}">${dentro}</a>` : `<div>${dentro}</div>`}<b>${feita ? '' : `+${p.KM.pratica} km`}</b></li>`;
  }).join('');
  const html = `
<section class="faixa cabeca ${pg.area}"><div class="miolo"><div>Parada ${pg.numero} de 38, fase ${pg.fase}</div><h1>${esc(pg.nome)}: ${esc(pg.nivel)}</h1>
<p>${p.dominada(e, pg) ? 'Página dominada. As revisões continuam aparecendo no início.' : `Vale até ${p.kmDaPagina(pg)} km. Para dominar, explique bem todos os tópicos e faça todas as práticas.`}</p></div></section>
<section class="faixa"><div class="miolo">
${texto ? `<div class="texto">${paraHtml(texto.abertura)}</div>` : `<p class="aviso">O texto desta parada ainda não foi escrito. ${pratica ? 'As práticas já funcionam.' : 'Por enquanto, ela só mostra o caminho.'}</p>`}
<div class="duas"><div class="metade"><h2>Tópicos</h2><ul class="linhas">${topicos}</ul></div><div class="metade"><h2>Práticas</h2><ul class="linhas">${praticas}</ul></div></div>
<p><a href="https://app.notion.com/p/${pg.notion}" target="_blank" rel="noreferrer">Abrir esta página no Notion</a></p></div></section>`;
  return { titulo: `${pg.nome}: ${pg.nivel}`, html };
}

export async function topico(ctx, id, n) {
  const pg = p.paginaPorId(id);
  const i = Number(n);
  const t = (await lerConteudo(id))?.topicos[i];
  if (!pg || !t) return null;
  const chave = p.chaveTopico(id, i);
  const antes = ctx.estado.topicos[chave];
  const revisao = antes && antes.volta <= ctx.hoje;
  const simulador = id === 'sql-inicio' && i === 3 ? simuladorCase : null;
  const corpo = `<div class="texto">${paraHtml(t.texto)}</div>${simulador ? simulador.html : ''}`;
  const html = `
<section class="faixa cabeca ${pg.area}"><div class="miolo"><div><a href="#/pagina/${id}">${esc(pg.nome)}: ${esc(pg.nivel)}</a>, tópico ${i + 1} de ${pg.topicos.length}</div><h1>${esc(t.titulo)}</h1></div></section>
<section class="faixa"><div class="miolo">${revisao ? `<details><summary>Tente explicar antes de reler. Mostrar o texto</summary>${corpo}</details>` : corpo}</div></section>
<section class="faixa cinza"><div class="miolo estreito"><h2>Agora explique sem olhar</h2>
<label for="explica">${esc(t.pergunta)}</label>
<textarea id="explica" rows="5" placeholder="Escreva como se explicasse para um colega"></textarea>
<button class="botao" id="comparar" disabled>Comparar com a resposta</button>
<div id="depois" aria-live="polite"></div></div></section>`;

  const ligar = (raiz) => {
    simulador?.ligar(raiz);
    const campo = raiz.querySelector('#explica');
    const botao = raiz.querySelector('#comparar');
    const depois = raiz.querySelector('#depois');
    campo.addEventListener('input', () => { botao.disabled = campo.value.trim().length < MIN_TEXTO; });
    botao.addEventListener('click', () => {
      botao.hidden = true;
      depois.innerHTML = `<div class="resposta"><p><strong>Uma boa resposta:</strong> ${esc(t.resposta)}</p>${antes?.texto ? `<p><strong>Da última vez você escreveu:</strong> ${esc(antes.texto)}</p>` : ''}<p><strong>Como foi?</strong></p><div class="botoes"><button class="botao claro" data-nota="nao">Não lembrei</button><button class="botao claro" data-nota="quase">Quase</button><button class="botao claro" data-nota="bem">Expliquei bem</button></div></div>`;
      depois.querySelector('.botoes').addEventListener('click', (ev) => {
        const { nota } = ev.target.dataset;
        if (!nota) return;
        const kmAntes = p.kmTotal(ctx.estado);
        ctx.mudar((e) => p.avaliarTopico(e, id, i, nota, campo.value.trim(), ctx.hoje), { redesenhar: false });
        campo.readOnly = true;
        const ganho = p.kmTotal(ctx.estado) - kmAntes;
        const passo = p.proximosPassos(ctx.estado, pg);
        const [rota, rotulo] = passo.pratica !== null ? [`#/pratica/${id}/${passo.pratica + 1}`, 'Praticar agora'] : [`#/pagina/${id}`, 'Voltar para a parada'];
        const fecho = p.dominada(ctx.estado, pg) && ganho >= p.KM.pagina ? 'Página dominada, ' : '';
        depois.innerHTML = premio(ganho ? `${fecho}mais ${ganho} km`.replace(/^./, (c) => c.toUpperCase()) : nota === 'nao' ? 'Sem problema, você volta nele' : 'Anotado', `Este tópico volta em ${br(ctx.estado.topicos[chave].volta)}.`, rota, rotulo);
      });
    });
  };
  return { titulo: t.titulo, html, ligar };
}

/** Práticas feitas fora do site. A pessoa confere sozinha e deixa uma prova. */
export async function praticaLivre(ctx, id, n) {
  const pg = p.paginaPorId(id);
  const i = Number(n) - 1;
  if (!pg || !COM_TEXTO.has(id)) return null;
  const x = (await lerConteudo(id)).praticas[i];
  if (!x) return null;
  const chave = p.idsPraticas(pg)[i];
  const feita = ctx.estado.praticas[chave];
  const html = `
<section class="faixa cabeca ${pg.area}"><div class="miolo"><div><a href="#/pagina/${id}">${esc(pg.nome)}: ${esc(pg.nivel)}</a>, prática ${i + 1} de ${pg.praticas}</div><h1>${esc(x.nome)}</h1><p>${esc(x.tarefa)}</p></div></section>
<section class="faixa"><div class="miolo estreito"><p class="aviso"><strong>Confere se:</strong> ${esc(x.confere)}</p>
${feita ? `${premio('Prática feita', `Concluída em ${br(feita.dia)}.`, `#/pagina/${id}`, 'Voltar para a parada')}<p style="white-space:pre-wrap"><strong>Sua prova:</strong> ${esc(feita.prova)}</p>`
    : `<h2>Deixe a prova</h2><label for="prova">Cole o link do commit ou conte em uma frase o que deu certo. Serve para você mostrar depois.</label><textarea id="prova" rows="3"></textarea><button class="botao" id="concluir" disabled>Conferi e está certo</button>`}</div></section>`;
  const ligar = (raiz) => {
    const campo = raiz.querySelector('#prova');
    if (!campo) return;
    const botao = raiz.querySelector('#concluir');
    campo.addEventListener('input', () => { botao.disabled = campo.value.trim().length < 10; });
    botao.addEventListener('click', () => ctx.mudar((e) => p.concluirPratica(e, id, chave, campo.value.trim(), ctx.hoje)));
  };
  return { titulo: x.nome, html, ligar };
}
