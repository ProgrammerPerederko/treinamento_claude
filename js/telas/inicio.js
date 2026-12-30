import * as p from '../progresso.js';
import { FASES } from '../../conteudo/trilhas.js';
import { PAISAGEM } from '../desenhos.js';
import { esc } from '../marcacao.js';
import { nomePratica } from './comum.js';

async function tarefas(e, hoje) {
  const lista = p.revisoesDoDia(e, hoje).slice(0, 2).map(({ paginaId, i }) => {
    const pg = p.paginaPorId(paginaId);
    return { nome: `Revisar: ${pg.topicos[i]}`, detalhe: `${pg.nome}, explique antes de reler`, km: p.KM.revisao, rota: `#/topico/${paginaId}/${i}`, acao: 'Revisar' };
  });
  const atual = p.paginaAtual(e);
  const passo = p.proximosPassos(e, atual);
  if (passo.leitura !== null) lista.push({ nome: `Ler: ${atual.topicos[passo.leitura]}`, detalhe: `${atual.nome}, tópico ${passo.leitura + 1} de ${atual.topicos.length}`, km: p.KM.topico, rota: `#/topico/${atual.id}/${passo.leitura}`, acao: 'Ler o tópico' });
  if (passo.pratica !== null) lista.push({ nome: `Praticar: ${await nomePratica(atual, passo.pratica)}`, detalhe: `${atual.nome}, prática ${passo.pratica + 1} de ${atual.praticas}`, km: p.KM.pratica, rota: `#/pratica/${atual.id}/${passo.pratica + 1}`, acao: 'Praticar' });
  if (!lista.length) lista.push({ nome: `Revisar a parada: ${atual.nome}`, detalhe: 'Explique de novo o que não ficou firme', km: p.KM.pagina, rota: `#/pagina/${atual.id}`, acao: 'Abrir a parada' });
  return { atual, lista };
}

export async function inicio({ estado: e, hoje }) {
  const { atual, lista } = await tarefas(e, hoje);
  const [primeira] = lista;
  const dias = p.sequencia(e, hoje);
  const kmHoje = p.kmDoDia(e, hoje);
  const ponteiro = Math.min(dias, 7) / 7;
  const ang = Math.PI * (1 - ponteiro);
  const ponto = (r) => `${(140 + r * Math.cos(ang)).toFixed(1)} ${(135 - r * Math.sin(ang)).toFixed(1)}`;
  const html = `
<section class="heroi">${PAISAGEM}<div class="miolo">
  <div class="placa-grande">
    <div>Parada ${atual.numero} de 38, ${esc(atual.nome)}: ${esc(atual.nivel)}</div>
    <h1>${esc(primeira.nome.replace(/^[^:]+: /, ''))}</h1>
    <p>${esc(primeira.detalhe)}</p>
    <a class="botao" href="${primeira.rota}">${primeira.acao}</a> <strong>Vale ${primeira.km} km</strong>
  </div><div class="postes" aria-hidden="true"><i></i><i></i></div>
</div></section>
<section class="faixa"><div class="miolo duas">
  <div class="maior"><h2>Para hoje</h2>
    <ul class="linhas">${lista.map((t) => `<li><a href="${t.rota}"><strong>${esc(t.nome)}</strong><span>${esc(t.detalhe)}</span></a><b>+${t.km} km</b></li>`).join('')}</ul>
    <p><strong>${kmHoje ? `${kmHoje} km rodados hoje` : 'Nada rodado hoje ainda. Um tópico já conta.'}</strong></p>
  </div>
  <div class="menor amarelo"><h2>${dias === 1 ? '1 dia seguido' : `${dias} dias seguidos`}</h2>
    <svg role="img" aria-label="Tanque em ${Math.min(dias, 7)} de 7 dias" viewBox="0 0 280 150"><path d="M30 135A110 110 0 0 1 250 135" fill="none" stroke="#fff" stroke-width="22"/>${dias ? `<path d="M30 135A110 110 0 0 1 ${ponto(110)}" fill="none" stroke="#20262B" stroke-width="22"/>` : ''}<path d="M140 135L${ponto(86)}" stroke="#C2410C" stroke-width="7" stroke-linecap="round"/><circle cx="140" cy="135" r="12" fill="#20262B"/></svg>
    <p>${dias >= 7 ? 'Tanque cheio.' : 'Sete dias enchem o tanque e rendem a placa Semana cheia.'} Você tem uma folga por semana sem perder a sequência.</p>
  </div>
</div></section>
<section class="faixa cinza"><div class="miolo">
  <div class="lado-a-lado"><h2>${p.kmTotal(e).toLocaleString('pt-BR')} de ${p.KM_DA_ROTA.toLocaleString('pt-BR')} km rodados</h2><a href="#/mapa">Ver o mapa inteiro</a></div>
  <div class="fases">${FASES.map((f) => { const ps = p.PAGINAS.filter((x) => x.fase === f.nome); const n = ps.filter((x) => p.dominada(e, x)).length; return `<div><div class="barra"><i style="width:${(n / ps.length) * 100}%"></i></div><strong>${f.nome}</strong><span>${n} de ${ps.length} dominadas</span></div>`; }).join('')}</div>
</div></section>`;
  return { titulo: 'Início', html };
}
