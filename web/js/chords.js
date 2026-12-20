// Cifras em texto monoespaçado, com acordes na linha acima da letra.
const chord = /^[A-G](?:#|b)?(?:(?:maj|min|dim|aug|sus|add|m|M|°|ø)?[0-9]*(?:sus[24]|add[0-9]+|\([#b0-9,]+\))?)(?:\/[A-G](?:#|b)?)?$/;

export function isChordLine(line) {
  const tokens = line.trim().split(/\s+/).filter(Boolean);
  const notes = tokens.filter((token) => !/^[|:]+$/.test(token));
  return notes.length > 0 && notes.every((token) => chord.test(token));
}

// Converte [G]Palavra em duas linhas, mantendo a posição das palavras.
export function expandInlineChords(line) {
  const pattern = /\[([^\]]+)\]/g;
  let lyric = '';
  let chords = '';
  let previous = 0;
  let found = false;
  for (const match of line.matchAll(pattern)) {
    if (!chord.test(match[1])) continue;
    lyric += line.slice(previous, match.index);
    const position = Math.max(lyric.length, chords.length ? chords.length + 1 : 0);
    chords = chords.padEnd(position, ' ') + match[1];
    previous = match.index + match[0].length;
    found = true;
  }
  if (!found) return null;
  lyric += line.slice(previous);
  return lyric.trim() ? [chords, lyric] : [chords];
}

export function parseChordLines(text) {
  const result = [];
  for (const line of String(text ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    const expanded = expandInlineChords(line);
    const lines = expanded || [line];
    for (const part of lines) {
      result.push({ type: isChordLine(part) ? 'chord' : 'lyric', text: part });
    }
  }
  // Reserva uma linha de acordes para letras sem cifra informada.
  const paired = [];
  for (const line of result) {
    const section = /^\s*(?:\[[^\]]+\]|(?:intro|verso|refrão|ponte|coda)\s*:?\s*)$/i.test(line.text);
    if (line.type === 'lyric' && line.text.trim() && !section && paired.at(-1)?.type !== 'chord') {
      paired.push({ type: 'chord', text: '' });
    }
    paired.push(line);
  }
  return paired;
}

export function renderChords(container, text) {
  container.replaceChildren();
  if (!text?.trim()) {
    container.textContent = 'Esta música ainda não tem cifra.';
    return;
  }
  const pre = document.createElement('pre');
  pre.className = 'chord-sheet';
  for (const line of parseChordLines(text)) {
    const span = document.createElement('span');
    span.className = line.type === 'chord' ? 'chord-line' : 'lyric-line';
    span.textContent = line.text || ' ';
    pre.append(span);
  }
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
