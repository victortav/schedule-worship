import { fetchEvent, fetchEventSongs, fetchSong } from '../api.js';
import { $, esc } from '../ui.js';
import { renderChords, wrapChordLines } from '../chords.js';

export const Imprimir = {
  async render(el, id) {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const eventMode = params.get('tipo') === 'evento';
    let draft = null;
    if (eventMode && params.get('rascunho') === '1') {
      try { draft = JSON.parse(sessionStorage.getItem('fermata-print-' + id) || 'null'); } catch { /* indisponível */ }
    }
    const [heading, songs] = draft ? [draft.event, draft.songs] : eventMode
      ? await Promise.all([fetchEvent(id), fetchEventSongs(id)])
      : [null, [await fetchSong(window.ACTIVE_CHURCH_ID, id)].filter(Boolean)];
    const eventId = params.get('evento');
    const back = eventMode ? '#/evento/' + encodeURIComponent(id) : '#/cifra/' + encodeURIComponent(id) +
      (eventId ? '?evento=' + encodeURIComponent(eventId) : '');
    el.innerHTML = `
      <div class="print-controls row">
        <a class="btn ghost" href="${back}">Voltar</a>
        <button class="btn primary" data-print>Imprimir / Salvar PDF</button>
      </div>
      <div class="print-document">
        ${eventMode && params.get('rascunho') === '1' && !draft ? '<p>Rascunho indisponível. Exibindo repertório salvo.</p>' : ''}
        ${heading ? `<h1>${esc(heading.title)}</h1>` : ''}
        ${songs.length ? '' : '<p>Nenhuma cifra encontrada.</p>'}
        <div data-sheets></div>
      </div>`;
    const sheets = $('[data-sheets]', el);
    for (const song of songs) {
      const section = document.createElement('section');
      section.className = 'print-song';
      const titleTag = eventMode ? 'h2' : 'h1';
      section.innerHTML = `<${titleTag}>${esc(song.title)}</${titleTag}>
        <p class="print-song-meta">${esc(song.artist || '')}${song.music_key ? ' · Tom: ' + esc(song.music_key) : ''}</p>
        <div data-sheet></div>`;
      renderChords($('[data-sheet]', section), song.chord_text ? wrapChordLines(song.chord_text, 80) : '');
      sheets.append(section);
    }
    $('[data-print]', el).onclick = () => window.print();
  },
};
