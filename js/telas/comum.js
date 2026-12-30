import { EXERCICIOS_SQL } from '../../conteudo/exercicios-sql.js';
import { lerPagina } from '../marcacao.js';

// Páginas que já têm texto em conteudo/paginas. Para abrir uma nova, crie o arquivo e ponha o id aqui.
export const COM_TEXTO = new Set(['git-e-github-inicio', 'sql-inicio', 'logica-inicio', 'python-inicio', 'power-bi-inicio', 'python-para-dados-inicio', 'estatistica-inicio', 'principios-de-software-inicio', 'engenharia-de-dados-inicio']);

const guardadas = new Map();
export async function lerConteudo(id) {
  if (!COM_TEXTO.has(id)) return null;
  if (!guardadas.has(id)) {
    const r = await fetch(`conteudo/paginas/${id}.md`);
    if (!r.ok) throw new Error(`Não achei o texto de ${id}`);
    guardadas.set(id, lerPagina(await r.text()));
  }
  return guardadas.get(id);
}
export const exerciciosDe = (id) => EXERCICIOS_SQL.filter((x) => x.pagina === id);
export async function nomePratica(pg, i) {
  return exerciciosDe(pg.id)[i]?.titulo ?? (await lerConteudo(pg.id))?.praticas[i]?.nome ?? `Prática ${i + 1}`;
}
export const premio = (titulo, texto, rota, rotulo) => `<div class="premio" role="status"><div><strong>${titulo}</strong><p>${texto}</p></div>${rota ? `<a class="botao escuro" href="${rota}">${rotulo}</a>` : ''}</div>`;
