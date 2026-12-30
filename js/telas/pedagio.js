import * as p from '../progresso.js';
import { FASES } from '../../conteudo/trilhas.js';
import { pracaDePedagio } from '../desenhos.js';
import { esc } from '../marcacao.js';

export function pedagio(ctx, fase) {
  const f = FASES.find((x) => x.nome === fase);
  if (!f) return null;
  const e = ctx.estado;
  const pago = p.pedagioPago(e, fase);
  const itens = e.pedagios[fase] ?? {};
  const n = Object.keys(itens).length;
  const html = `
<section class="ceu"><div class="faixa"><div class="miolo"><h1>${pago ? 'Cancela aberta' : 'Pague com projeto'}</h1><p>${pago ? `Você passou pelo pedágio da fase ${fase} e ganhou ${p.KM.pedagio} km.` : 'Para cada item, cole o link ou conte onde está. Com todos prontos, a cancela abre.'}</p></div></div>${pracaDePedagio(fase, pago)}</section>
<section class="faixa"><div class="miolo duas"><div class="maior"><h2>O que entregar</h2><p aria-live="polite">${n} de ${f.pedagio.length} prontos</p>
${f.pedagio.map((t, i) => `<form class="entrega ${itens[i] ? 'feito' : ''}" data-i="${i}"><label for="p${i}">${esc(t)}</label><div class="botoes"><input id="p${i}" value="${esc(itens[i] ?? '')}" placeholder="Link ou onde está" ${itens[i] ? 'readonly' : ''}>${pago ? '' : `<button class="botao claro">${itens[i] ? 'Desfazer' : 'Está pronto'}</button>`}</div></form>`).join('')}</div>
<aside class="menor amarelo"><h2>Antes de marcar, confira</h2><ul><li>Outra pessoa entenderia sem chamar você?</li><li>O que acontece se vier vazio, zero ou texto errado?</li><li>Tem algo aqui que ninguém pediu?</li></ul></aside></div></section>`;
  const ligar = (raiz) => { raiz.querySelectorAll('.entrega').forEach((form) => form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const i = Number(form.dataset.i);
    const campo = form.querySelector('input');
    const prova = campo.value.trim();
    if (!itens[i] && prova.length < 5) { campo.setCustomValidity('Conte onde está, para você achar depois.'); campo.reportValidity(); campo.addEventListener('input', () => campo.setCustomValidity(''), { once: true }); return; }
    ctx.mudar((x) => p.marcarPedagio(x, fase, i, itens[i] ? '' : prova, ctx.hoje));
  })); };
  return { titulo: `Pedágio: ${fase}`, html, ligar };
}
