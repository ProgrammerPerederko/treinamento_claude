// Regras do jogo: km, sequência, revisões, placas e prêmios.
// Só funções puras: recebem o estado e devolvem outro, sem tocar na tela.
// Assim dá para testar tudo sem abrir o navegador.
import { FASES } from '../conteudo/trilhas.js';

export const KM = { topico: 10, revisao: 10, pratica: 20, pagina: 50, pedagio: 200 };
export const DIAS_PARA_VOLTAR = { nao: 1, quase: 3, bem: 7 };
export const PAGINAS = FASES.flatMap((f) => f.paginas.map((p) => ({ ...p, fase: f.nome })));
PAGINAS.forEach((p, i) => { p.numero = i + 1; });
export const paginaPorId = (id) => PAGINAS.find((p) => p.id === id);

const DIA_MS = 86400000;
const dois = (n) => String(n).padStart(2, '0');

/** Data local no formato 2026-12-30. Não usa UTC, para o dia virar à meia-noite de quem estuda. */
export const diaDe = (d = new Date()) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
const emMs = (dia) => { const [a, m, d] = dia.split('-').map(Number); return Date.UTC(a, m - 1, d); };
export const somarDias = (dia, n) => new Date(emMs(dia) + n * DIA_MS).toISOString().slice(0, 10);
export const diasEntre = (a, b) => Math.round((emMs(b) - emMs(a)) / DIA_MS);

export function estadoInicial() {
  return {
    versao: 1,
    eventos: [], // { tipo, id, km, dia }: tudo que rendeu km, na ordem
    topicos: {}, // 'pagina:indice' -> { nota, volta, texto }
    praticas: {}, // id -> { dia, prova }
    vistas: {}, // id do exercício -> dia em que a solução foi aberta
    pedagios: {}, // fase -> { indice: prova }
    premios: [],
    trocas: [], // { nome, custo, dia }
  };
}

const registrar = (e, tipo, id, km, dia) => ({ ...e, eventos: [...e.eventos, { tipo, id, km, dia }] });
const jaGanhou = (e, tipo, id) => e.eventos.some((x) => x.tipo === tipo && x.id === id);

export const chaveTopico = (paginaId, i) => `${paginaId}:${i}`;
export const idsPraticas = (p) => Array.from({ length: p.praticas }, (_, i) => `${p.id}#${i + 1}`);

export const kmTotal = (e) => e.eventos.reduce((s, x) => s + x.km, 0);
export const kmDoDia = (e, dia) => e.eventos.filter((x) => x.dia === dia).reduce((s, x) => s + x.km, 0);
export const saldo = (e) => kmTotal(e) - e.trocas.reduce((s, x) => s + x.custo, 0);
export const kmDaPagina = (p) => p.topicos.length * KM.topico + p.praticas * KM.pratica + KM.pagina;
export const KM_DA_ROTA = PAGINAS.reduce((s, p) => s + kmDaPagina(p), 0) + FASES.length * KM.pedagio;

/** Uma página é dominada quando todo tópico foi bem explicado e toda prática foi feita. */
export function paginaCompleta(e, p) {
  return p.topicos.every((_, i) => e.topicos[chaveTopico(p.id, i)]?.nota === 'bem')
    && idsPraticas(p).every((id) => e.praticas[id]);
}
export const dominada = (e, p) => jaGanhou(e, 'pagina', p.id);

function premiarPagina(e, paginaId, dia) {
  const p = paginaPorId(paginaId);
  if (!p || dominada(e, p) || !paginaCompleta(e, p)) return e;
  return registrar(e, 'pagina', p.id, KM.pagina, dia);
}

/** Guarda a explicação de um tópico. Ganha km na primeira vez e nas revisões feitas no dia certo ou depois. */
export function avaliarTopico(e, paginaId, i, nota, texto, dia) {
  const id = chaveTopico(paginaId, i);
  const antes = e.topicos[id];
  const lembrou = nota !== 'nao';
  let novo = { ...e, topicos: { ...e.topicos, [id]: { nota, texto, volta: somarDias(dia, DIAS_PARA_VOLTAR[nota]) } } };
  if (lembrou && !jaGanhou(e, 'topico', id)) novo = registrar(novo, 'topico', id, KM.topico, dia);
  else if (lembrou && antes && antes.volta <= dia) novo = registrar(novo, 'revisao', id, KM.revisao, dia);
  return premiarPagina(novo, paginaId, dia);
}

/** Conclui uma prática. Quem abriu a solução hoje precisa refazer em outro dia para ganhar. */
export function concluirPratica(e, paginaId, id, prova, dia) {
  if (e.praticas[id] || e.vistas[id] === dia) return e;
  const novo = registrar({ ...e, praticas: { ...e.praticas, [id]: { dia, prova } } }, 'pratica', id, KM.pratica, dia);
  return premiarPagina(novo, paginaId, dia);
}
export const verSolucao = (e, id, dia) => (e.praticas[id] ? e : { ...e, vistas: { ...e.vistas, [id]: dia } });

export function marcarPedagio(e, fase, i, prova, dia) {
  const f = FASES.find((x) => x.nome === fase);
  if (!f || jaGanhou(e, 'pedagio', fase)) return e;
  const itens = { ...e.pedagios[fase] };
  if (prova) itens[i] = prova; else delete itens[i];
  const novo = { ...e, pedagios: { ...e.pedagios, [fase]: itens } };
  return f.pedagio.every((_, k) => itens[k]) ? registrar(novo, 'pedagio', fase, KM.pedagio, dia) : novo;
}
export const pedagioPago = (e, fase) => jaGanhou(e, 'pedagio', fase);

/** Dias estudados em sequência. Uma folga a cada sete dias não zera, mas também não conta. */
export function sequencia(e, hoje) {
  const dias = new Set(e.eventos.map((x) => x.dia));
  let total = 0;
  let ultimaFolga = null;
  for (let i = 0; ; i += 1) {
    const dia = somarDias(hoje, -i);
    if (dias.has(dia)) total += 1;
    else if (i > 0) {
      if (ultimaFolga !== null && i - ultimaFolga < 7) break;
      if (!dias.has(somarDias(dia, -1))) break;
      ultimaFolga = i;
    }
  }
  return total;
}

export function revisoesDoDia(e, hoje) {
  return Object.entries(e.topicos)
    .filter(([, t]) => t.volta <= hoje)
    .sort((a, b) => a[1].volta.localeCompare(b[1].volta))
    .map(([id, t]) => { const [paginaId, i] = id.split(':'); return { paginaId, i: Number(i), volta: t.volta }; });
}

/** Primeira página, na ordem da rota, que ainda não foi dominada. */
export const paginaAtual = (e) => PAGINAS.find((p) => !dominada(e, p)) ?? PAGINAS.at(-1);

/** Próximo passo da página: lê um tópico antes de praticar, e alterna os dois. */
export function proximosPassos(e, p) {
  const leituras = p.topicos.map((_, i) => i).filter((i) => !e.topicos[chaveTopico(p.id, i)]);
  const praticas = idsPraticas(p).map((id, i) => ({ id, i })).filter(({ id }) => !e.praticas[id]);
  return { leitura: leituras[0] ?? null, pratica: praticas[0]?.i ?? null };
}

const feita = (e, ...ids) => ids.every((id) => e.praticas[id]);
const bem = (e, pagina, i) => e.topicos[chaveTopico(pagina, i)]?.nota === 'bem';
export const PLACAS = [
  { id: 'commit', nome: 'Primeiro commit', como: 'Explique bem o que é um commit', ganhou: (e) => bem(e, 'git-e-github-inicio', 0) },
  { id: 'conflito', nome: 'Conflito resolvido', como: 'Resolva um conflito de propósito', ganhou: (e) => feita(e, 'git-e-github-inicio#2') },
  { id: 'par', nome: 'Par perfeito', como: 'Explique bem INNER e LEFT JOIN', ganhou: (e) => bem(e, 'sql-inicio', 2) },
  { id: 'cabeca', nome: 'Sem consultar', como: 'Domine uma página inteira', ganhou: (e) => PAGINAS.some((p) => dominada(e, p)) },
  { id: 'semana', nome: 'Semana cheia', como: 'Estude 7 dias em sequência', ganhou: (e, hoje) => maiorSequencia(e, hoje) >= 7 },
  { id: 'janela', nome: 'Janela aberta', como: 'Use ROW_NUMBER e LAG', ganhou: (e) => feita(e, 'sql-meio#5', 'sql-avancado#1') },
  { id: 'camadas', nome: 'Bronze, prata e ouro', como: 'Domine Engenharia de dados: meio', ganhou: (e) => dominada(e, paginaPorId('engenharia-de-dados-meio')) },
  { id: 'pedagio', nome: 'Pedágio da Base', como: 'Entregue o projeto da fase 1', ganhou: (e) => pedagioPago(e, 'Base') },
];
function maiorSequencia(e) {
  return [...new Set(e.eventos.map((x) => x.dia))].reduce((m, d) => Math.max(m, sequencia({ eventos: e.eventos.filter((x) => x.dia <= d) }, d)), 0);
}

export const criarPremio = (e, nome, custo) => ({ ...e, premios: [...e.premios, { id: `p${Date.now()}`, nome, custo }] });
export const apagarPremio = (e, id) => ({ ...e, premios: e.premios.filter((p) => p.id !== id) });
export function trocarPremio(e, id, dia) {
  const p = e.premios.find((x) => x.id === id);
  if (!p || p.custo > saldo(e)) return e;
  return { ...e, trocas: [...e.trocas, { nome: p.nome, custo: p.custo, dia }] };
}

/** Confere um arquivo de cópia antes de aceitar. Lança erro com o motivo. */
export function lerCopia(texto) {
  let d;
  try { d = JSON.parse(texto); } catch { throw new Error('O arquivo não é uma cópia válida da Rota 38.'); }
  const objeto = (x) => x && typeof x === 'object' && !Array.isArray(x);
  const ok = objeto(d) && d.versao === 1
    && ['topicos', 'praticas', 'vistas', 'pedagios'].every((k) => objeto(d[k]))
    && Array.isArray(d.eventos) && d.eventos.every((x) => objeto(x) && Number.isFinite(x.km) && /^\d{4}-\d\d-\d\d$/.test(x.dia))
    && [d.premios, d.trocas].every((l) => Array.isArray(l) && l.every((x) => objeto(x) && Number.isFinite(x.custo)));
  if (!ok) throw new Error('O arquivo não é uma cópia válida da Rota 38.');
  return { ...estadoInicial(), ...d };
}
