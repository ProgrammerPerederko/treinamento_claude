// Lê as páginas de conteudo/paginas e transforma em HTML.
// Formato: "## " abre um tópico, "?:" é a pergunta, "=:" a resposta e "* Nome | tarefa | confere se" uma prática.
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Guarda os trechos de código antes de tratar o negrito, para um não atrapalhar o outro.
const linha = (t) => {
  const codigos = [];
  return esc(t.replace(/`([^`]+)`/g, (_, c) => `\u0000${codigos.push(c) - 1}\u0000`))
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codigos[i])}</code>`);
};

export function paraHtml(texto) {
  return texto.trim().split(/(```[\s\S]*?```)/).map((b) => {
    if (b.startsWith('```')) return `<pre><code>${esc(b.replace(/^```\w*\n/, '').replace(/\n?```$/, ''))}</code></pre>`;
    return b.trim().split(/\n\s*\n/).filter(Boolean).map((p) => {
      const ls = p.trim().split('\n');
      if (ls.every((l) => l.startsWith('- '))) return `<ul>${ls.map((l) => `<li>${linha(l.slice(2))}</li>`).join('')}</ul>`;
      if (p.startsWith('! ')) return `<p class="aviso">${linha(p.slice(2).replace(/\n/g, ' '))}</p>`;
      return `<p>${linha(ls.join(' '))}</p>`;
    }).join('');
  }).join('');
}

export function lerPagina(md) {
  const [, resto] = md.replace(/\r/g, '').match(/^# .+\n([\s\S]*)$/);
  const [abertura, ...partes] = resto.split(/^## /m);
  const pagina = { abertura: abertura.trim(), topicos: [], praticas: [] };
  for (const parte of partes) {
    const fim = parte.indexOf('\n');
    const titulo = parte.slice(0, fim).trim();
    const corpo = parte.slice(fim + 1);
    if (titulo === 'Práticas') {
      pagina.praticas = corpo.split('\n').filter((l) => l.startsWith('* ')).map((l) => { const [nome, tarefa, confere] = l.slice(2).split(' | '); return { nome, tarefa, confere }; });
    } else {
      pagina.topicos.push({
        titulo,
        texto: corpo.replace(/^[?=]: .*$/gm, '').trim(),
        pergunta: corpo.match(/^\?: (.+)$/m)?.[1] ?? '',
        resposta: corpo.match(/^=: (.+)$/m)?.[1] ?? '',
      });
    }
  }
  return pagina;
}
