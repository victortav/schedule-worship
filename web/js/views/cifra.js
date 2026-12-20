import { fetchSong } from '../api.js';
import { $, esc } from '../ui.js';
import { renderChords } from '../chords.js';
import { openSongChords } from '../song-chords-dialog.js';

export const Cifra = {
  async render(el, id) {
    const song = await fetchSong(window.ACTIVE_CHURCH_ID, id);
    if (!song) {
      el.innerHTML = '<div class="empty"><p>Cifra não encontrada.</p><a href="#/repertorio/musicas">Voltar ao repertório</a></div>';
      return;
    }
    el.innerHTML = `
      <a class="muted small" href="#/repertorio/musicas">‹ Lista de músicas</a>
      <div class="row"><h1 class="grow">${esc(song.title)}</h1><button class="btn primary" data-edit>Editar cifra</button></div>
      <p class="muted">${esc(song.artist || '')}${song.music_key ? ' · Tom: ' + esc(song.music_key) : ''}</p>
      <div class="card" data-sheet></div>`;
    renderChords($('[data-sheet]', el), song.chord_text);
    $('[data-edit]', el).onclick = () => openSongChords(song, {
      startEditing: true,
      onSaved: () => Cifra.render(el, id),
    });
  },
};
