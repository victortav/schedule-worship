// Cifras em texto monoespaçado, com acordes na linha acima da letra.
const chord = /^[A-G](?:#|b)?(?:(?:maj|min|dim|aug|sus|add|m|M|°|ø)?[0-9]*(?:M)?(?:sus[24]|add[0-9]+|[#b][0-9]+|\([#b0-9,+]+\))?)(?:\/[A-G](?:#|b)?)?$/;

export function isChordLine(line) {
  const tokens = line.trim().split(/\s+/).filter(Boolean);
  const notes = tokens.filter((token) => !/^[|:]+$/.test(token));
  return notes.length > 0 && notes.every((token) => chord.test(token));
}

// Classifica linhas sem alterar o conteúdo digitado.
export function parseChordLines(text) {
  return String(text ?? '').split(/\r\n|\n|\r/).map((line) => ({
    type: isChordLine(line) ? 'chord' : 'lyric',
    text: line,
  }));
}

// Quebra pares de acordes e letra nas mesmas colunas. Acordes entre
// colchetes e títulos permanecem inteiros em linhas avulsas.
export function wrapChordLines(text, columns) {
  const width = Math.max(8, Math.floor(columns) || 80);
  const lines = String(text ?? '').split(/\r\n|\n|\r/);
  const output = [];
  const section = /^\s*\[[^\]]+\]\s*$/;
  function wrapStandalone(line) {
    let start = 0;
    while (line.length - start > width) {
      let end = start + width;
      while (end > start && !/\s/.test(line[end - 1])) end--;
      if (end === start) {
        end = start + width;
        while (end < line.length && !/\s/.test(line[end])) end++;
        if (end < line.length) end++;
      }
      output.push(line.slice(start, end));
      start = end;
    }
    output.push(line.slice(start));
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const next = lines[i + 1];
    if (isChordLine(line) && next !== undefined && next.trim() &&
        !isChordLine(next) && !section.test(next)) {
      let start = 0;
      const length = Math.max(line.length, next.length);
      const chordRanges = [...line.matchAll(/\S+/g)].map(m => [m.index, m.index + m[0].length]);
      while (length - start > width) {
        let end = start + width;
        const safe = (p) => !chordRanges.some(([a, b]) => a < p && p < b);
        while (end > start + 1 && (!safe(end) || !/\s/.test(next[end - 1] || ' '))) end--;
        if (end <= start + 1) {
          end = start + width;
          while (end < length && !safe(end)) end++;
        }
        output.push(line.slice(start, end), next.slice(start, end));
        start = end;
      }
      output.push(line.slice(start), next.slice(start));
      i++;
      continue;
    }
    if (section.test(line) || isChordLine(line)) {
      wrapStandalone(line);
      continue;
    }
    const atoms = line.match(/\[[^\]\n]*\]|[\s\S]/g) || [];
    let chunk = '';
    let size = 0;
    for (const atom of atoms) {
      const inside = atom.startsWith('[') && atom.endsWith(']') ? atom.slice(1, -1) : null;
      const count = inside !== null && chord.test(inside) ? inside.length : atom.length;
      if (size && size + count > width) {
        output.push(chunk);
        chunk = '';
        size = 0;
      }
      chunk += atom;
      size += count;
    }
    output.push(chunk);
  }
  return output.join('\n');
}

// Separa trechos para exibição e remove colchetes apenas de acordes válidos.
export function splitChordText(text) {
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(/\[[^\]\n]+\]|[^\s\[\]]+/g)) {
    const token = match[0];
    const bracketed = token.startsWith('[') && token.endsWith(']');
    const note = bracketed ? token.slice(1, -1) : token;
    if (!chord.test(note) || (!bracketed && /^[AE]$/.test(note))) continue;
    if (match.index > end) parts.push({ type: 'lyric', text: text.slice(end, match.index) });
    parts.push({ type: 'chord', text: note });
    end = match.index + token.length;
  }
  if (end < text.length) parts.push({ type: 'lyric', text: text.slice(end) });
  return parts;
}

export function renderChords(container, text) {
  container.replaceChildren();
  if (!text) {
    container.textContent = 'Esta música ainda não tem cifra.';
    return;
  }
  const pre = document.createElement('pre');
  pre.className = 'chord-sheet';
  parseChordLines(text).forEach((line, index) => {
    if (index) pre.append(document.createTextNode('\n'));
    const parts = line.type === 'chord' ? [line] : splitChordText(line.text);
    for (const part of parts) {
      const span = document.createElement('span');
      span.className = part.type === 'chord' ? 'chord-line' : 'lyric-line';
      span.textContent = part.text;
      pre.append(span);
    }
  });
  container.append(pre);
}

// Ajusta a fonte e quebra linhas em conjunto quando a largura exige.
export function mountResponsiveChords(container, text) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  let lastWidth = 0;
  function draw() {
    if (!container.isConnected) { observer.disconnect(); return; }
    const width = container.clientWidth;
    if (!width || width === lastWidth) return;
    lastWidth = width;
    const style = getComputedStyle(container);
    const available = width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 4;
    const longest = Math.max(1, ...parseChordLines(text).map(({ text: line }) =>
      splitChordText(line).reduce((n, part) => n + part.text.length, 0)));
    let size = 18;
    const measure = () => {
      context.font = `700 ${size}px ui-monospace, Consolas, monospace`;
      return context.measureText('M').width;
    };
    while (size > 12 && measure() * longest > available) size--;
    const columns = Math.max(8, Math.floor(available / measure()));
    renderChords(container, wrapChordLines(text, columns));
    const sheet = container.querySelector('.chord-sheet');
    if (sheet) {
      sheet.style.fontSize = size + 'px';
      sheet.style.whiteSpace = 'pre';
      sheet.style.overflowWrap = 'normal';
    }
  }
  const observer = new ResizeObserver(draw);
  observer.observe(container);
  draw();
  return () => observer.disconnect();
}
// A leitura depende de o servidor de origem permitir acesso pelo navegador.
export async function importChordText(address) {
  let url;
  try {
    url = new URL(address);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error();
  } catch {
    throw new Error('Informe uma URL HTTP ou HTTPS válida.');
  }
  let response;
  try {
    response = await fetch(url.href, { credentials: 'omit' });
  } catch {
    throw new Error('O site não permitiu a leitura pelo navegador. Copie e cole a cifra no campo de texto.');
  }
  if (!response.ok) throw new Error('Não foi possível ler a página. Copie e cole a cifra.');
  const body = await response.text();
  const type = response.headers.get('content-type') || '';
  let result = body;
  if (type.includes('html') || /^\s*<!doctype html|^\s*<html/i.test(body)) {
    const doc = new DOMParser().parseFromString(body, 'text/html');
    result = [...doc.querySelectorAll('pre')].map((pre) => pre.textContent).join('\n\n');
    if (!result.trim()) throw new Error('A página não contém cifra em bloco de texto. Copie e cole a cifra.');
  }
  if (!result.trim()) throw new Error('A página está vazia. Copie e cole a cifra.');
  return result;
}
