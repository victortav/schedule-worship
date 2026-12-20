// Cifras em texto monoespaçado, com acordes na linha acima da letra.
const chord = /^[A-G](?:#|b)?(?:(?:maj|min|dim|aug|sus|add|m|M|°|ø)?[0-9]*(?:sus[24]|add[0-9]+|\([#b0-9,]+\))?)(?:\/[A-G](?:#|b)?)?$/;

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
