import * as p from '../progresso.js';
import { DESENHO_PLACA } from '../desenhos.js';
import { esc } from '../marcacao.js';

const num = (n) => n.toLocaleString('pt-BR');

export function recompensas(ctx) {
  const { estado: e, hoje } = ctx;
  const placas = p.PLACAS.map((x) => ({ ...x, tem: x.ganhou(e, hoje) }));
  const n = placas.filter((x) => x.tem).length;
  const saldo = p.saldo(e);
  const html = `
<section class="faixa ceu"><div class="miolo"><h1>${n === 0 ? 'Sua primeira placa está perto' : n === 1 ? '1 placa conquistada' : `${n} placas conquistadas`}</h1><p>Cada placa marca algo que você já sabe fazer.</p>
<ul class="placas">${placas.map((x) => `<li class="${x.tem ? '' : 'falta'}">${DESENHO_PLACA[x.id]}<strong>${x.nome}</strong><span>${x.tem ? 'Conquistada' : x.como}</span></li>`).join('')}</ul></div></section>
<section class="faixa"><div class="miolo duas"><div class="maior"><h2>${num(saldo)} km para trocar</h2><p>Você escolhe os prêmios e quanto cada um custa. Trocar não diminui o seu avanço no mapa.</p>
${e.premios.length ? `<ul class="linhas">${e.premios.map((x) => `<li><div><strong>${esc(x.nome)}</strong><div class="barra"><i style="width:${Math.min(100, (Math.max(0, saldo) / x.custo) * 100)}%"></i></div></div><b>${num(x.custo)} km</b><button class="botao claro" data-trocar="${x.id}" ${x.custo > saldo ? 'disabled' : ''}>${x.custo > saldo ? `Faltam ${num(x.custo - saldo)}` : 'Trocar'}</button><button class="so-texto" data-apagar="${x.id}" aria-label="Apagar ${esc(x.nome)}">Apagar</button></li>`).join('')}</ul>` : '<p class="nota">Nenhum prêmio ainda. Crie o primeiro abaixo, como uma noite de jogo por 150 km.</p>'}
<form id="novo" class="botoes"><label>Prêmio <input name="nome" required maxlength="60"></label><label>Custo em km <input name="custo" type="number" min="10" max="10000" step="10" value="150" required></label><button class="botao">Criar prêmio</button></form>
${e.trocas.length ? `<h2>Trocas feitas</h2><ul>${e.trocas.map((x) => `<li>${esc(x.nome)}, ${num(x.custo)} km, em ${esc(x.dia.split('-').reverse().join('/'))}</li>`).join('')}</ul>` : ''}</div>
<aside class="menor"><h2>Como rodar mais</h2><table class="amarelo"><tbody>${[['Ler um tópico e explicar', p.KM.topico], ['Revisar no dia marcado', p.KM.revisao], ['Acertar uma prática', p.KM.pratica], ['Dominar uma página', p.KM.pagina], ['Passar por um pedágio', p.KM.pedagio]].map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b} km</td></tr>`).join('')}</tbody></table>
<h2>Seu progresso</h2><p>Ele fica só neste navegador. Baixe uma cópia para não perder ou para levar a outro aparelho.</p><div class="botoes"><button class="botao claro" id="baixar">Baixar cópia</button><label class="botao claro">Usar uma cópia<input id="subir" type="file" accept="application/json,.json" hidden></label></div><p id="copia" role="status"></p></aside></div></section>`;

  const ligar = (raiz) => {
    raiz.addEventListener('click', clique);
    function clique(ev) {
      const { trocar, apagar } = ev.target.dataset;
      if (trocar) ctx.mudar((x) => p.trocarPremio(x, trocar, ctx.hoje));
      if (apagar) ctx.mudar((x) => p.apagarPremio(x, apagar));
      if (ev.target.id === 'baixar') {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(ctx.estado, null, 2)], { type: 'application/json' }));
        a.download = `rota-38-${ctx.hoje}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
      }
    }
    raiz.querySelector('#novo').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const d = new FormData(ev.target);
      const nome = d.get('nome').trim();
      if (nome) ctx.mudar((x) => p.criarPremio(x, nome, Number(d.get('custo'))));
    });
    raiz.querySelector('#subir').addEventListener('change', async (ev) => {
      const aviso = raiz.querySelector('#copia');
      try {
        const novo = p.lerCopia(await ev.target.files[0].text());
        if (window.confirm(`Trocar o progresso atual (${num(p.kmTotal(ctx.estado))} km) pela cópia (${num(p.kmTotal(novo))} km)?`)) ctx.mudar(() => novo);
      } catch (erro) { aviso.textContent = erro.message; }
      ev.target.value = '';
    });
    return () => raiz.removeEventListener('click', clique);
  };
  return { titulo: 'Recompensas', html, ligar };
}
