// Liga tudo: guarda o progresso, escolhe a tela pelo endereço e desenha.
import * as p from './progresso.js';
import { inicio } from './telas/inicio.js';
import { mapa } from './telas/mapa.js';
import { pagina, topico, praticaLivre } from './telas/pagina.js';
import { exercicio } from './telas/exercicio.js';
import { pedagio } from './telas/pedagio.js';
import { recompensas } from './telas/recompensas.js';

const CHAVE = 'rota38';
const palco = document.querySelector('#conteudo');
const aviso = document.querySelector('#aviso');

function avisar(texto) { aviso.textContent = texto; aviso.hidden = !texto; }

function carregar() {
  let guardado;
  try { guardado = localStorage.getItem(CHAVE); } catch { avisar('Este navegador bloqueou o armazenamento. Seu progresso some ao fechar a página.'); }
  if (!guardado) return p.estadoInicial();
  try { return p.lerCopia(guardado); } catch {
    // Não apaga o que estava salvo: guarda ao lado para dar para recuperar.
    try { localStorage.setItem(`${CHAVE}-com-defeito`, guardado); } catch { /* sem espaço */ }
    avisar('O progresso salvo está com defeito. Comecei um novo e guardei o antigo neste navegador.');
    return p.estadoInicial();
  }
}

const ctx = {
  estado: carregar(),
  get hoje() { return p.diaDe(); },
  mudar(fn, { redesenhar = true } = {}) {
    ctx.estado = fn(ctx.estado);
    try { localStorage.setItem(CHAVE, JSON.stringify(ctx.estado)); } catch { avisar('Não consegui salvar. Baixe uma cópia do progresso em Recompensas.'); }
    topo();
    if (redesenhar) desenhar();
  },
};

const ROTAS = [
  [/^\/$/, 'inicio', inicio],
  [/^\/mapa$/, 'mapa', mapa],
  [/^\/estudar$/, 'estudar', (c) => pagina(c, p.paginaAtual(c.estado).id)],
  [/^\/pagina\/([\w-]+)$/, 'estudar', pagina],
  [/^\/topico\/([\w-]+)\/(\d+)$/, 'estudar', topico],
  [/^\/pratica\/([\w-]+)\/(\d+)$/, 'estudar', (c, id, n) => (id.startsWith('sql-') ? exercicio : praticaLivre)(c, id, n)],
  [/^\/pedagio\/([\wÀ-ú]+)$/, 'mapa', pedagio],
  [/^\/recompensas$/, 'recompensas', recompensas],
];

const naoAchei = () => ({ titulo: 'Página não encontrada', html: '<section class="faixa"><div class="miolo"><h1>Essa estrada não existe</h1><p>O endereço está errado ou mudou.</p><a class="botao" href="#/">Voltar ao início</a></div></section>' });

function topo(secao) {
  document.querySelector('#km').textContent = `${p.kmTotal(ctx.estado).toLocaleString('pt-BR')} km`;
  if (!secao) return;
  document.querySelectorAll('.topo nav a').forEach((a) => { if (a.dataset.secao === secao) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}

let limpar;
let desenho = 0;
async function desenhar() {
  const vez = ++desenho;
  let caminho = '/';
  try { caminho = decodeURIComponent(location.hash.slice(1)) || '/'; } catch { /* endereço malformado */ }
  let achou = null;
  let secao = '';
  for (const [padrao, s, tela] of ROTAS) { const m = caminho.match(padrao); if (m) { achou = () => tela(ctx, ...m.slice(1)); secao = s; break; } }
  let tela;
  try { tela = (achou && await achou()) || naoAchei(); } catch (erro) {
    console.error(erro);
    tela = { titulo: 'Erro', html: '<section class="faixa"><div class="miolo"><h1>Não consegui abrir esta tela</h1><p>Confira a conexão e recarregue a página. Seu progresso está salvo.</p></div></section>' };
  }
  if (vez !== desenho) return; // a pessoa já foi para outra tela
  limpar?.();
  palco.innerHTML = tela.html;
  document.title = `${tela.titulo} | Rota 38`;
  topo(secao || 'nenhuma');
  limpar = tela.ligar?.(palco);
}

window.addEventListener('hashchange', async () => {
  if (location.hash === '#conteudo') { palco.focus(); return; }
  await desenhar();
  window.scrollTo(0, 0);
  palco.focus({ preventScroll: true });
});
// Outra aba salvou: usa o progresso mais novo em vez de sobrescrever.
window.addEventListener('storage', (e) => { if (e.key === CHAVE) { ctx.estado = carregar(); topo(); if (!palco.contains(document.activeElement) || !/^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName)) desenhar(); } });

desenhar();
