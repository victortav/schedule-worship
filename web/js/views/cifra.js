import { fetchSong, fetchSongs, fetchEventSongs, updateSongChords } from '../api.js';
import { $, esc, toast } from '../ui.js';
import { mountResponsiveChords, importChordText } from '../chords.js';
import { mountChordEditor } from '../chord-editor.js';
import { chordHref, chordNavigation } from '../chord-navigation.js';

export const Cifra = {
  async render(el, id) {
    const eventId = new URLSearchParams(location.hash.split('?')[1] || '').get('evento');
    const church = window.ACTIVE_CHURCH_ID;
    const [song, list] = await Promise.all([
      fetchSong(church, id),
      eventId ? fetchEventSongs(eventId) : fetchSongs(church),
    ]);
    const back = eventId ? '#/evento/' + encodeURIComponent(eventId) : '#/repertorio/musicas';
    if (!song) {
      el.innerHTML = `<p>Cifra não encontrada.</p><a href="${back}">Voltar</a>`;
      return;
    }
    const { previous, next } = chordNavigation(list, id);
    const link = (s) => chordHref(s.id, eventId);
    const nav = `<nav class="cifra-nav" aria-label="Navegação de cifras">
      ${previous ? `<a class="btn ghost" href="${link(previous)}">‹ Anterior</a>` : '<button class="btn ghost" disabled>‹ Anterior</button>'}
      <a class="btn ghost" href="${back}">Voltar</a>
      ${next ? `<a class="btn ghost" href="${link(next)}">Próxima ›</a>` : '<button class="btn ghost" disabled>Próxima ›</button>'}
    </nav>`;
    el.innerHTML = `${nav}
      <div class="row"><h1 class="grow">${esc(song.title)}</h1><a class="btn ghost" data-export href="#/imprimir/${encodeURIComponent(id)}${eventId ? '?evento=' + encodeURIComponent(eventId) : ''}">Exportar para PDF</a><button class="btn primary" data-edit>Editar cifra</button></div>
      <p class="muted">${esc(song.artist || '')}${song.music_key ? ' · Tom: ' + esc(song.music_key) : ''}</p>
      <div class="card cifra-reading" data-sheet></div>`;
    const sheet = $('[data-sheet]', el);
    const stopReading = mountResponsiveChords(sheet, song.chord_text);
    $('[data-edit]', el).onclick = () => {
      stopReading();
      $('[data-edit]', el).hidden = true;
      $('[data-export]', el).hidden = true;
      sheet.innerHTML = '<div data-editor></div><details class="chord-import"><summary>Importar de URL</summary><label class="field"><span>URL</span><input type="url"></label><button class="btn small ghost">Importar texto</button><p role="status"></p></details>';
      const cleanup = () => {
        document.removeEventListener('click', guardLink, true);
        window.removeEventListener('beforeunload', guardUnload);
        window.removeEventListener('hashchange', guardHash, true);
      };
      const originalHash = location.hash;
      const guardUnload = (e) => { if (editor.value !== (song.chord_text || '')) { e.preventDefault(); e.returnValue = ''; } };
      const discard = () => editor.value === (song.chord_text || '') || confirm('Descartar alterações da cifra?');
      const guardLink = (e) => {
        const link = e.target.closest('a[href^="#/"]');
        if (!link || link.hash === location.hash) return;
        if (!discard()) { e.preventDefault(); e.stopPropagation(); }
        else cleanup();
      };
      const guardHash = (e) => {
        if (!discard()) {
          history.replaceState(null, '', originalHash);
          e.stopImmediatePropagation();
          return;
        }
        cleanup();
      };
      const editor = mountChordEditor($('[data-editor]', sheet), song.chord_text, {
        onExit: () => { if (discard()) { cleanup(); this.render(el, id); } },
        onSave: async (value) => {
          try {
            await updateSongChords(id, value || null);
            cleanup();
            toast('Cifra salva');
            await this.render(el, id);
          } catch { toast('Não foi possível salvar a cifra.', 'erro'); }
        },
      });
      document.addEventListener('click', guardLink, true);
      window.addEventListener('beforeunload', guardUnload);
      window.addEventListener('hashchange', guardHash, true);
      const details = $('.chord-import', sheet);
      $('button', details).onclick = async () => {
        const status = $('[role=status]', details);
        status.textContent = 'Lendo página…';
        try {
          const value = await importChordText($('input', details).value.trim());
          if (editor.value && !confirm('Substituir o texto atual?')) return;
          editor.value = value;
          editor.dispatchEvent(new Event('input'));
          status.textContent = 'Texto importado. Revise antes de salvar.';
        } catch (error) { status.textContent = error.message; }
      };
    };
  },
};
