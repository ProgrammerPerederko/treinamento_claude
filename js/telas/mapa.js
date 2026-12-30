import * as p from '../progresso.js';
import { FASES } from '../../conteudo/trilhas.js';
import { esc } from '../marcacao.js';
import { COM_TEXTO } from './comum.js';

const ALTURA = 162;
const TOPO = 78;
// A estrada junta as 38 paradas e um pedágio no fim de cada fase.
const NOS = FASES.flatMap((f) => [...p.PAGINAS.filter((x) => x.fase === f.nome), { pedagio: true, fase: f.nome, itens: f.pedagio }]);
let area = 'tudo';
let escolhido = null;

/** Posições e desenho da estrada em zigue-zague para uma largura. */
export function tracar(largura, total) {
  const lado = largura < 520 ? 34 : 58;
  const colunas = Math.max(3, Math.floor((largura - lado * 2) / 94));
  const passo = (largura - lado * 2) / colunas;
  const pontos = Array.from({ length: total }, (_, i) => {
    const l = Math.floor(i / colunas);
    const c = i % colunas;
    return { x: lado + passo * ((l % 2 ? colunas - 1 - c : c) + 0.5), y: TOPO + l * ALTURA };
  });
  const caminho = (ate) => {
    let d = `M${pontos[0].x} ${TOPO}`;
    const ultima = Math.floor(ate / colunas);
    for (let l = 0; l < ultima; l += 1) {
      const y = TOPO + l * ALTURA;
      const s = l % 2 ? -1 : 1;
      const x = s > 0 ? largura - lado : lado;
      const r = Math.min(lado - 16, 40);
      const fora = x + s * r;
      d += ` L${x} ${y} Q${fora} ${y} ${fora} ${y + r} L${fora} ${y + ALTURA - r} Q${fora} ${y + ALTURA} ${x} ${y + ALTURA}`;
    }
    return `${d} L${pontos[ate].x} ${pontos[ate].y}`;
  };
  return { passo, pontos, caminho, altura: pontos.at(-1).y + 100 };
}

function painel(e, n) {
  if (n.pedagio) {
    return `<div class="cartao-topo escuro"><div>Projeto que fecha a fase</div><h2>Pedágio: ${n.fase}</h2></div><div class="cartao-corpo"><strong>${p.pedagioPago(e, n.fase) ? 'Pago' : `Vale ${p.KM.pedagio} km`}</strong><ul class="pontos">${n.itens.map((t, i) => `<li class="${e.pedagios[n.fase]?.[i] ? 'feito' : ''}">${esc(t)}</li>`).join('')}</ul><a class="botao" href="#/pedagio/${n.fase}">Abrir o pedágio</a></div>`;
  }
  return `<div class="cartao-topo ${n.area}"><div>Parada ${n.numero}, fase ${n.fase}</div><h2>${esc(n.nome)}: ${esc(n.nivel)}</h2></div><div class="cartao-corpo"><strong>${p.dominada(e, n) ? 'Dominada' : `Vale até ${p.kmDaPagina(n)} km`}</strong><ul class="pontos">${n.topicos.map((t, i) => `<li class="${e.topicos[p.chaveTopico(n.id, i)]?.nota === 'bem' ? 'feito' : ''}">${esc(t)}</li>`).join('')}</ul>${COM_TEXTO.has(n.id) ? '' : '<p>O texto desta parada ainda não foi escrito.</p>'}<a class="botao" href="#/pagina/${n.id}">Abrir a parada</a></div>`;
}

export function mapa({ estado: e }) {
  const atual = p.paginaAtual(e);
  const iAtual = NOS.indexOf(NOS.find((n) => n.id === atual.id));
  const html = `
<section class="faixa ceu"><div class="miolo lado-a-lado"><div><h1>Da base ao avançado</h1><p>São ${p.KM_DA_ROTA.toLocaleString('pt-BR')} km de estrada, com 38 paradas e 5 pedágios.</p></div>
<div class="filtros" role="group" aria-label="Filtrar por área">${[['tudo', 'Tudo'], ['dados', 'Dados'], ['dev', 'Desenvolvimento']].map(([v, t]) => `<button data-area="${v}">${t}</button>`).join('')}</div></div></section>
<section class="faixa campo"><div class="miolo duas mapa"><div class="maior estrada" id="estrada"></div><aside class="menor cartao" id="painel" aria-live="polite"></aside></div></section>`;

  const ligar = (raiz) => {
    const el = raiz.querySelector('#estrada');
    const lado = raiz.querySelector('#painel');
    escolhido ??= iAtual;
    const desenhar = () => {
      const w = Math.round(el.clientWidth);
      if (!w) return;
      const { passo, pontos, caminho, altura } = tracar(w, NOS.length);
      const foco = document.activeElement?.dataset?.no;
      el.style.height = `${altura}px`;
      el.innerHTML = `<svg aria-hidden="true" width="${w}" height="${altura}"><path d="${caminho(NOS.length - 1)}" stroke="#343B41" stroke-width="30"/>${iAtual > 0 ? `<path d="${caminho(iAtual)}" stroke="#0A4DA3" stroke-width="30"/>` : ''}<path d="${caminho(NOS.length - 1)}" stroke="#FFC72C" stroke-width="4" stroke-dasharray="14 13" stroke-linecap="butt"/></svg>${NOS.map((n, i) => {
        const feito = n.pedagio ? p.pedagioPago(e, n.fase) : p.dominada(e, n);
        const fora = area !== 'tudo' && n.area !== area;
        const abre = i === 0 || NOS[i - 1].pedagio;
        const nome = n.pedagio ? 'Pedágio' : n.nome;
        const nivel = feito ? (n.pedagio ? 'pago' : 'dominada') : i === iAtual ? 'você está aqui' : n.pedagio ? n.fase : n.nivel;
        return `<div class="no ${fora ? 'apagado' : ''}" style="left:${pontos[i].x - passo / 2}px;top:${pontos[i].y}px;width:${passo}px">${abre ? `<b class="fase">${n.fase}</b>` : ''}<button data-no="${i}" class="${n.pedagio ? 'pedagio' : n.area} ${feito ? 'feito' : ''} ${i === iAtual ? 'aqui' : ''}" aria-pressed="${i === escolhido}" aria-label="${n.pedagio ? `Pedágio da fase ${n.fase}` : `Parada ${n.numero}, ${esc(n.nome)}, ${nivel}`}">${feito ? '✓' : n.pedagio ? 'P' : n.numero}</button><strong>${esc(nome)}</strong><span>${nivel}</span></div>`;
      }).join('')}`;
      if (foco) el.querySelector(`[data-no="${foco}"]`)?.focus({ preventScroll: true });
      lado.innerHTML = painel(e, NOS[escolhido]);
      raiz.querySelectorAll('[data-area]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.area === area));
    };
    el.addEventListener('click', (ev) => {
      const i = ev.target.dataset.no;
      if (i === undefined) return;
      const n = NOS[i];
      escolhido = Number(i);
      // No celular o painel fica longe do dedo, então a parada abre direto.
      if (window.innerWidth < 900) location.hash = n.pedagio ? `#/pedagio/${n.fase}` : `#/pagina/${n.id}`;
      else desenhar();
    });
    raiz.querySelector('.filtros').addEventListener('click', (ev) => { if (ev.target.dataset.area) { area = ev.target.dataset.area; desenhar(); } });
    let larg = 0;
    const ro = new ResizeObserver(() => { if (el.clientWidth !== larg) { larg = el.clientWidth; desenhar(); } });
    ro.observe(el);
    return () => ro.disconnect();
  };
  return { titulo: 'Mapa', html, ligar };
}
