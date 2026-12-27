import { fetchSong, fetchSongs, fetchEventSongs, updateSongChords, updateEventSongKey } from '../api.js';
import { $, esc, toast } from '../ui.js';
import { importChordText } from '../chords.js';
import { mountChordEditor } from '../chord-editor.js';
import { chordHref, chordNavigation } from '../chord-navigation.js';
import { renderChordPro, transposeChordPro, normalizarCifra, normalizeKey } from '../chordpro.js';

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
      <div class="row"><h1 class="grow">${esc(song.title)}</h1></div>
      <p class="muted">${esc(song.artist || '')}${song.music_key ? ' · Tom original: ' + esc(song.music_key) : ''}</p>
      <div class="chord-toolbar" role="toolbar" aria-label="Controles da cifra">
        <div class="chord-toolbar-group" aria-label="Transpor tom">
          <button class="btn small ghost" data-tone-down title="Tom abaixo" aria-label="Diminuir um semitom">−</button>
          <select data-view-key title="Tom atual" aria-label="Tom atual">${['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'].map(k => `<option value="${k}">${k}</option>`).join('')}</select>
          <button class="btn small ghost" data-tone-up title="Tom acima" aria-label="Aumentar um semitom">+</button>
        </div>
        <span class="toolbar-divider" aria-hidden="true"></span>
        <button class="btn small ghost" data-voice title="Mostrar só a letra" aria-label="Mostrar só a letra">♫</button>
        <button class="btn small ghost" data-font-down title="Diminuir fonte" aria-label="Diminuir fonte">A−</button>
        <button class="btn small ghost" data-font-up title="Aumentar fonte" aria-label="Aumentar fonte">A+</button>
        ${eventId ? '<button class="btn small ghost" data-save-key title="Salvar este tom para o repertório" aria-label="Salvar este tom para o repertório">▣</button>' : ''}
        <span class="toolbar-spacer"></span>
        <a class="btn small ghost toolbar-action" data-export title="Exportar para PDF" aria-label="Exportar para PDF" href="#/imprimir/${encodeURIComponent(id)}${eventId ? '?evento=' + encodeURIComponent(eventId) : ''}">⤓ PDF</a>
        <button class="btn small primary toolbar-action" data-edit title="Editar cifra" aria-label="Editar cifra">✎</button>
      </div>
      <div class="card cifra-reading" data-sheet></div>`;
    const sheet = $('[data-sheet]', el);
    const baseText = normalizarCifra(song.chord_text || '');
    const contextSong = list.find((s) => s.id === id);
    const tones = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
    const originalKey = normalizeKey(song.music_key) || 'C';
    const savedEventKey = normalizeKey(contextSong?.music_key_override);
    let currentKey = savedEventKey || originalKey;
    let displayText = baseText;
    if (savedEventKey && savedEventKey !== originalKey) {
      displayText = transposeChordPro(baseText, savedEventKey, originalKey);
    }
    let fontSize = 16;
    const keySelect = $('[data-view-key]', el);
    keySelect.value = currentKey;
    const draw = () => { renderChordPro(sheet, displayText); sheet.style.fontSize = fontSize + 'px'; };
    draw();
    keySelect.onchange = () => {
      try {
        const targetKey = keySelect.value;
        displayText = transposeChordPro(displayText, targetKey, currentKey);
        currentKey = targetKey;
        draw();
      }
      catch { toast('Não foi possível determinar o tom original.', 'erro'); }
    };
    const stepTone = (step) => {
      const next = (tones.indexOf(currentKey) + step + 12) % 12;
      keySelect.value = tones[next];
      keySelect.dispatchEvent(new Event('change'));
    };
    $('[data-tone-down]', el).onclick = () => stepTone(-1);
    $('[data-tone-up]', el).onclick = () => stepTone(1);
    $('[data-voice]', el).onclick = (e) => {
      sheet.classList.toggle('voice-mode');
      const label = sheet.classList.contains('voice-mode') ? 'Mostrar cifras' : 'Mostrar só a letra';
      e.currentTarget.title = label;
      e.currentTarget.setAttribute('aria-label', label);
    };
    $('[data-font-down]', el).onclick = () => { fontSize = Math.max(12, fontSize - 1); draw(); };
    $('[data-font-up]', el).onclick = () => { fontSize = Math.min(28, fontSize + 1); draw(); };
    $('[data-save-key]', el)?.addEventListener('click', async () => {
      try {
        await updateEventSongKey(eventId, id, currentKey);
        toast('Tom salvo neste evento');
      } catch (error) {
        if (error?.message?.startsWith('A coluna de tom por evento')) toast(error.message, 'erro');
      }
    });
    $('[data-edit]', el).onclick = () => {
      $('[data-edit]', el).hidden = true;
      $('[data-export]', el).hidden = true;
      sheet.innerHTML = '<div data-editor></div><details class="chord-import"><summary>Importar de URL</summary><label class="field"><span>URL</span><input type="url"></label><button class="btn small ghost">Importar texto</button><p role="status"></p></details>';
      const cleanup = () => {
        document.removeEventListener('click', guardLink, true);
        window.removeEventListener('beforeunload', guardUnload);
        window.removeEventListener('hashchange', guardHash, true);
      };
      const originalHash = location.hash;
      const originalText = baseText;
      const originalEditorKey = normalizeKey(song.music_key) || '';
      const hasEditorChanges = () => editorState.input.value !== originalText || editorState.key !== originalEditorKey;
      const guardUnload = (e) => { if (hasEditorChanges()) { e.preventDefault(); e.returnValue = ''; } };
      const discard = () => !hasEditorChanges() || confirm('Descartar alterações da cifra?');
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
      const editorState = mountChordEditor($('[data-editor]', sheet), baseText, {
        originalKey: normalizeKey(song.music_key) || '',
        transposeText: (text, target) => transposeChordPro(text, target, editorState.key),
        onExit: () => { if (discard()) { cleanup(); this.render(el, id); } },
        onSave: async (value) => {
          try {
            await updateSongChords(id, normalizarCifra(value) || null, editorState.key);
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
          const value = normalizarCifra(await importChordText($('input', details).value.trim()));
          if (editorState.input.value && !confirm('Substituir o texto atual?')) return;
          editorState.input.value = normalizarCifra(value);
          editorState.input.dispatchEvent(new Event('input'));
          status.textContent = 'Texto importado. Revise antes de salvar.';
        } catch (error) { status.textContent = error.message; }
      };
    };
  },
};
