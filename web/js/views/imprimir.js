import { fetchEvent, fetchEventSongs, fetchSong } from '../api.js';
import { $, esc } from '../ui.js';
import { renderChordPro, normalizarCifra, normalizeKey, transposeChordPro } from '../chordpro.js';

export const Imprimir = {
  async render(el, id) {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    const eventMode = params.get('tipo') === 'evento';
    let draft = null;
    if (eventMode && params.get('rascunho') === '1') {
      try { draft = JSON.parse(sessionStorage.getItem('fermata-print-' + id) || 'null'); } catch { /* indisponível */ }
    }
    const eventId = params.get('evento');
    let heading;
    let songs;
    if (draft) [heading, songs] = [draft.event, draft.songs];
    else if (eventMode) [heading, songs] = await Promise.all([fetchEvent(id), fetchEventSongs(id)]);
    else {
      heading = null;
      const song = await fetchSong(window.ACTIVE_CHURCH_ID, id);
      songs = song ? [song] : [];
      if (eventId && song) {
        const eventSong = (await fetchEventSongs(eventId)).find((item) => item.id === id);
        if (eventSong) songs[0] = { ...song, music_key_override: eventSong.music_key_override };
      }
    }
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
      const originalKey = normalizeKey(song.music_key);
      const eventKey = normalizeKey(song.music_key_override);
      const effectiveKey = eventKey || originalKey;
      let chordText = normalizarCifra(song.chord_text || '');
      if (eventKey && originalKey && eventKey !== originalKey) {
        chordText = transposeChordPro(chordText, eventKey, originalKey);
      }
      section.innerHTML = `<${titleTag}>${esc(song.title)}</${titleTag}>
        <p class="print-song-meta">${esc(song.artist || '')}${effectiveKey ? ' · Tom: ' + esc(effectiveKey) : ''}</p>
        <div data-sheet></div>`;
      const sheet = $('[data-sheet]', section);
      if (song.chord_text) renderChordPro(sheet, chordText);
      else sheet.textContent = 'Esta música ainda não tem cifra.';
      sheets.append(section);
    }
    $('[data-print]', el).onclick = () => window.print();
  },
};
