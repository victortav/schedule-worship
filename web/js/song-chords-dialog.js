import { updateSongChords, fetchSongEditorNames } from './api.js';
import { importChordText } from './chords.js';
import { mountChordEditor } from './chord-editor.js';
import { renderChordPro, normalizarCifra, normalizeKey, transposeChordPro } from './chordpro.js';
import { $, esc, toast } from './ui.js';

export function openSongChords(song, { onSaved, startEditing = false } = {}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'chord-dialog';
  dialog.innerHTML = `
    <div class="row"><h2 class="grow">${esc(song.title)}</h2><button class="btn ghost" data-close>Fechar</button></div>
    <p class="muted small" data-meta></p><div data-content></div>
    <div class="form-actions" data-actions></div>`;
  document.body.append(dialog);
  const content = $('[data-content]', dialog);
  const actions = $('[data-actions]', dialog);
  const meta = $('[data-meta]', dialog);
  let hasChanges = false;
  const updated = song.updated_at ? new Date(song.updated_at).toLocaleString('pt-BR') : '';
  function showMeta(name) {
    meta.textContent = [song.artist, song.music_key && 'Tom: ' + song.music_key,
      song.updated_by && 'Última edição por: ' + name, updated].filter(Boolean).join(' · ');
  }
  showMeta(song.updated_by);
  if (song.updated_by) {
    fetchSongEditorNames([song.updated_by]).then((names) => {
      showMeta(names[song.updated_by] || song.updated_by);
    }).catch(() => {});
  }
  function mayDiscard() {
    return !hasChanges || confirm('Sair sem salvar as alterações?');
  }
  $('[data-close]', dialog).onclick = () => { if (mayDiscard()) dialog.close(); };
  dialog.addEventListener('cancel', (event) => { if (!mayDiscard()) event.preventDefault(); });
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  function view() {
    actions.replaceChildren();
    renderChordPro(content, normalizarCifra(song.chord_text));
    actions.innerHTML = '<button class="btn primary" data-edit-text>Editar cifra</button>';
    $('[data-edit-text]', actions).onclick = edit;
  }
  function edit() {
    actions.replaceChildren();
    content.innerHTML = '<div data-editor></div><details class="chord-import"><summary>Importar de URL</summary><label class="field"><span>URL</span><input type="url" placeholder="https://..."></label><button class="btn small ghost" data-import>Importar texto</button><p role="status" class="muted small"></p></details>';
    const editorState = mountChordEditor($('[data-editor]', content), normalizarCifra(song.chord_text), {
      originalKey: normalizeKey(song.music_key) || '',
      transposeText: (text, target) => transposeChordPro(text, target, editorState.key),
      onExit: () => { if (mayDiscard()) { hasChanges = false; view(); } },
      onSave: async (value) => {
        try {
          await updateSongChords(song.id, normalizarCifra(value) || null, editorState.key);
        } catch {
          toast('Não foi possível salvar a cifra.', 'erro');
          return;
        }
        song.chord_text = normalizarCifra(value) || null;
        song.music_key = editorState.key || null;
        hasChanges = false;
        toast('Cifra salva');
        dialog.close();
        await onSaved?.();
      },
    });
    const input = editorState.input;
    input.addEventListener('input', () => { hasChanges = input.value !== normalizarCifra(song.chord_text || '') || editorState.key !== (normalizeKey(song.music_key) || ''); });
    content.querySelector('[data-key]').addEventListener('change', () => {
      hasChanges = input.value !== normalizarCifra(song.chord_text || '') || editorState.key !== (normalizeKey(song.music_key) || '');
    });
    const button = $('[data-import]', content);
    const status = $('[role=status]', content);
    button.onclick = async () => {
      button.disabled = true;
      status.textContent = 'Lendo página…';
      try {
        const value = normalizarCifra(await importChordText($('.chord-import input', content).value.trim()));
        if (input.value && !confirm('Substituir o texto atual pela cifra importada?')) {
          status.textContent = 'Importação cancelada.';
          return;
        }
        input.value = value;
        input.dispatchEvent(new Event('input'));
        status.textContent = 'Texto importado. Revise antes de salvar.';
      } catch (error) {
        status.textContent = error.message;
      } finally {
        button.disabled = false;
      }
    };
  }
  if (startEditing) edit(); else view();
  dialog.showModal();
  if (startEditing) dialog.querySelector('textarea')?.focus();
  return dialog;
}
