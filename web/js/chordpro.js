// ChordPro e compatibilidade com o texto legado do Fermata.
// A renderização usa textContent, sem interpretar texto da cifra como HTML.
const NOTE_TO_PC = new Map([
  ['C', 0], ['B#', 0], ['C#', 1], ['Db', 1], ['D', 2], ['D#', 3], ['Eb', 3],
  ['E', 4], ['Fb', 4], ['E#', 5], ['F', 5], ['F#', 6], ['Gb', 6], ['G', 7],
  ['G#', 8], ['Ab', 8], ['A', 9], ['A#', 10], ['Bb', 10], ['B', 11], ['Cb', 11],
]);
const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const UI_KEYS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb']);

const linesOf = (text) => String(text ?? '').replace(/[\u200B\uFEFF]/g, '').replace(/\r\n?/g, '\n').split('\n');

export function parseChord(value) {
  const match = /^([A-G](?:#|b)?)(.*)$/.exec(String(value).trim());
  if (!match || !NOTE_TO_PC.has(match[1])) return null;
  const quality = /^(?:(?:maj|min|m|M|dim|aug|sus[24]?|add\d+|°|ø)?\d*(?:M)?(?:sus[24])?(?:[#b]\d+)*(?:\([#b0-9,/.]+\))?|\+)?$/;
  let depth = 0;
  let slash = -1;
  for (let i = 0; i < match[2].length; i++) {
    if (match[2][i] === '(') depth++;
    else if (match[2][i] === ')') depth = Math.max(0, depth - 1);
    else if (match[2][i] === '/' && depth === 0) slash = i;
  }
  const suffix = slash < 0 ? match[2] : match[2].slice(0, slash);
  const bass = slash < 0 ? null : match[2].slice(slash + 1);
  if (!quality.test(suffix) || (bass && !NOTE_TO_PC.has(bass))) return null;
  return { root: match[1], quality: suffix, bass };
}

function chordTokens(line) {
  const matches = [...line.matchAll(/\S+/g)];
  const chords = matches.filter(({ 0: value }) => !/^[|:]+$/.test(value));
  return chords.length && chords.every(({ 0: value }) => parseChord(value)) ? chords : null;
}

function nearestWord(line, position) {
  const starts = [...line.matchAll(/\S+/g)].map((match) => match.index);
  if (!starts.length) return Math.min(position, line.length);
  return starts.reduce((best, start) =>
    Math.abs(start - position) < Math.abs(best - position) ? start : best, starts[0]);
}

function sectionName(line) {
  const match = /^\s*\[([^\]]+)\]\s*$/.exec(line);
  return match && !parseChord(match[1]) ? match[1].trim() : null;
}

/** Converte pares de linhas com acordes sobre letra em marcações ChordPro. */
export function normalizarCifra(raw) {
  const lines = linesOf(raw);
  const result = [];
  for (let i = 0; i < lines.length; i++) {
    const chords = chordTokens(lines[i]);
    const lyric = lines[i + 1];
    if (chords && lyric !== undefined && lyric.trim() && !sectionName(lyric)) {
      const anchors = chords.map(({ 0: chord, index }) => ({
        chord,
        position: nearestWord(lyric, index),
      })).sort((a, b) => a.position - b.position);
      let cursor = 0;
      let converted = '';
      for (const anchor of anchors) {
        const at = Math.max(cursor, anchor.position);
        converted += lyric.slice(cursor, at) + `[${anchor.chord}]`;
        cursor = at;
      }
      result.push(converted + lyric.slice(cursor));
      i++;
    } else if (chords) {
      result.push(chords.map(({ 0: chord }) => `[${chord}]`).join(' '));
    } else result.push(lines[i]);
  }
  return result.join('\n');
}

export function parseChordPro(text) {
  const blocks = [];
  for (const source of linesOf(text)) {
    const section = sectionName(source);
    if (section !== null) {
      blocks.push({ type: 'section', name: section });
      continue;
    }
    const comment = /^\{\s*(?:comment|c)(?::\s*([^}]*))?\s*\}$/i.exec(source.trim());
    if (comment) {
      if (comment[1]?.trim()) blocks.push({ type: 'comment', text: comment[1].trim() });
      continue;
    }
    const environment = /^\{\s*(start_of|end_of)_([a-z0-9_]+)(?:\s*:\s*([^}]*))?\s*\}$/i.exec(source.trim());
    if (environment) {
      const [, action, rawName, rawLabel] = environment;
      if (action.toLowerCase() === 'end_of') {
        blocks.push({ type: 'section_end', name: rawName.toLowerCase() });
      } else {
        const name = rawName.toLowerCase();
        const defaults = {
          chorus: 'Refrão', verse: 'Verso', bridge: 'Ponte', tab: 'Tab', grid: 'Acordes',
          soc: 'Refrão', sov: 'Verso', sob: 'Ponte', sot: 'Tab', sog: 'Acordes',
        };
        const label = rawLabel?.trim().replace(/^label\s*=\s*["']?/, '').replace(/["']$/, '').trim();
        const title = label || defaults[name] || name.replaceAll('_', ' ').replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
        blocks.push({ type: 'section', name: title, environment: name });
      }
      continue;
    }
    const directive = /^\{\s*([^}:]+)(?::\s*([^}]*))?\s*\}$/.exec(source.trim());
    if (directive) {
      const name = directive[1].toLowerCase();
      const sectionNames = {
        soc: 'Refrão', start_of_chorus: 'Refrão', sov: 'Verso', start_of_verse: 'Verso',
        sob: 'Ponte', start_of_bridge: 'Ponte',
      };
      const ending = /^(?:eoc|end_of_chorus|eov|end_of_verse|eob|end_of_bridge)$/;
      if (ending.test(name)) {
        const environmentName = { eoc: 'chorus', eov: 'verse', eob: 'bridge' }[name] || name.replace(/^end_of_/, '');
        blocks.push({ type: 'section_end', name: environmentName });
        continue;
      }
      if (sectionNames[name]) {
        const environmentName = { soc: 'chorus', sov: 'verse', sob: 'bridge' }[name] || name.replace(/^start_of_/, '');
        blocks.push({ type: 'section', name: directive[2]?.trim() || sectionNames[name], environment: environmentName });
        continue;
      }
      if (/^(?:title|t|subtitle|st|artist|key|tempo|capo)$/.test(name)) continue;
    }
    const tokens = [];
    let cursor = 0;
    const inlineDirective = /\[([^\]]+)\]|\{\s*(?:comment|c):\s*([^}]*)\}/gi;
    for (const match of source.matchAll(inlineDirective)) {
      if (match.index > cursor) tokens.push({ type: 'lyric', text: source.slice(cursor, match.index) });
      if (match[2] !== undefined) {
        tokens.push({ type: 'comment', text: match[2].trim() });
      } else {
        tokens.push(parseChord(match[1])
          ? { type: 'chord', text: match[1] }
          : { type: 'lyric', text: match[0] });
      }
      cursor = match.index + match[0].length;
    }
    if (cursor < source.length || !tokens.length) tokens.push({ type: 'lyric', text: source.slice(cursor) });
    blocks.push({ type: 'line', tokens });
  }
  return blocks;
}

function renderLine(doc, block) {
  const row = doc.createElement('div');
  row.className = 'chordpro-line';
  if (block.tokens.every((token) => token.type === 'chord' ||
      (token.type === 'lyric' && /^\s*$/.test(token.text)))) row.classList.add('chordpro-instrumental');
  let chord = null;
  let lyricText = '';
  const appendChordPair = () => {
    if (chord === null) return;
    const pair = doc.createElement('span');
    pair.className = 'chordpro-pair';
    const chordNode = doc.createElement('span');
    chordNode.className = 'chord';
    chordNode.textContent = chord;
    const lyricNode = doc.createElement('span');
    lyricNode.className = 'lyric';
    lyricNode.textContent = lyricText;
    pair.append(chordNode, lyricNode);
    row.append(pair);
    chord = null;
    lyricText = '';
  };
  for (const token of block.tokens) {
    if (token.type === 'chord') {
      appendChordPair();
      chord = token.text;
    } else if (token.type === 'comment') {
      appendChordPair();
      const comment = doc.createElement('span');
      comment.className = 'chordpro-comment';
      comment.textContent = token.text;
      row.append(comment);
    } else if (chord !== null) lyricText += token.text;
    else {
      const lyricNode = doc.createElement('span');
      lyricNode.className = 'lyric';
      lyricNode.textContent = token.text;
      row.append(lyricNode);
    }
  }
  appendChordPair();
  return row;
}

/** Renderiza linha, acorde, letra e seção em elementos/classes separados. */
export function renderChordPro(container, text) {
  container.replaceChildren();
  const doc = container.ownerDocument;
  const sections = [];
  for (const block of parseChordPro(text)) {
    if (block.type === 'section') {
      const section = doc.createElement('section');
      section.className = 'chordpro-section';
      section.dataset.section = block.environment || '';
      const heading = doc.createElement('h3');
      heading.className = 'chordpro-section-title';
      heading.textContent = block.name;
      section.append(heading);
      container.append(section);
      sections.push({ name: block.environment || '', element: section });
    } else if (block.type === 'section_end') {
      const index = sections.findLastIndex((entry) => entry.name === block.name);
      if (index >= 0) sections.splice(index, 1);
    } else if (block.type === 'comment') {
      const comment = doc.createElement('p');
      comment.className = 'chordpro-comment';
      comment.textContent = block.text;
      const section = sections.at(-1)?.element;
      (section || container).append(comment);
    } else {
      const section = sections.at(-1)?.element;
      (section || container).append(renderLine(doc, block));
    }
  }
  return container;
}

function rootOf(key) {
  const match = /^([A-G](?:#|b)?)(?:m)?$/i.exec(String(key ?? '').trim());
  if (!match) return null;
  const root = match[1][0].toUpperCase() + match[1].slice(1);
  return NOTE_TO_PC.has(root) ? root : null;
}

/** Converte enharmônicos e tonalidades menores para a lista cromática da UI. */
export function normalizeKey(key) {
  const root = rootOf(key);
  if (!root) return null;
  const pitch = NOTE_TO_PC.get(root);
  return UI_KEYS[pitch];
}

/** Transpõe por semitons inteiros ou para um tom, preservando qualidade/baixo. */
export function transposeChordPro(text, amountOrKey, sourceKey = null) {
  let delta = amountOrKey;
  let targetRoot = null;
  if (typeof amountOrKey === 'string') {
    targetRoot = rootOf(amountOrKey);
    if (!targetRoot) throw new Error('Tom inválido.');
    const sourceRoot = rootOf(sourceKey) ||
      [...String(text).matchAll(/\[([A-G](?:#|b)?)/g)].map((match) => rootOf(match[1])).find(Boolean);
    if (!sourceRoot) throw new Error('Informe o tom de origem para transpor a cifra.');
    delta = (NOTE_TO_PC.get(targetRoot) - NOTE_TO_PC.get(sourceRoot) + 12) % 12;
  }
  if (!Number.isInteger(delta)) throw new TypeError('Informe semitons inteiros ou um tom de destino.');
  if (delta % 12 === 0) return String(text);
  const flat = targetRoot ? FLAT_KEYS.has(targetRoot) : /(?:Bb|Eb|Ab|Db|Gb|Cb)/.test(String(text));
  const names = flat ? FLAT : SHARP;
  const moved = (note) => names[(NOTE_TO_PC.get(note) + delta % 12 + 12) % 12];
  return String(text).replace(/\[([^\]]+)\]/g, (whole, value) => {
    const chord = parseChord(value);
    if (!chord) return whole;
    return `[${moved(chord.root)}${chord.quality}${chord.bass ? `/${moved(chord.bass)}` : ''}]`;
  });
}
