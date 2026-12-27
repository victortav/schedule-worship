// Editor de texto com camada de destaque. O textarea mantém seleção e cursor nativos.
import { normalizarCifra, parseChord } from './chordpro.js';

export function mountChordEditor(container, initial, { onSave, onExit, transposeText, originalKey = '' }) {
  container.innerHTML = `
    <div class="chord-editor">
      <div class="chord-editor-tools">
        <button type="button" class="btn primary" data-save>Salvar</button>
        <button type="button" class="btn ghost" data-exit>Sair</button>
        <button type="button" class="btn ghost" data-brackets title="Inserir colchetes">[ ]</button>
        <label class="chord-key">Tom original
          <select data-key><option value="">Não definido</option>${['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'].map(k => `<option value="${k}">${k}</option>`).join('')}</select>
        </label>
        <label class="chord-key">Transpor para
          <select data-target><option value="">Escolher tom</option>${['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'].map(k => `<option value="${k}">${k}</option>`).join('')}</select>
        </label>
        <button type="button" class="btn ghost" data-transpose>Transpor texto</button>
        <button type="button" class="btn ghost" data-section="Intro">+ Intro</button>
        <button type="button" class="btn ghost" data-section="Verso">+ Verso</button>
        <button type="button" class="btn ghost" data-section="Pré-Refrão">+ Pré-Refrão</button>
        <button type="button" class="btn ghost" data-section="Refrão">+ Refrão</button>
        <button type="button" class="btn ghost" data-section="Ponte">+ Ponte</button>
        <button type="button" class="btn ghost" data-section="Solo">+ Solo</button>
        <span class="muted small" data-transpose-status role="status"></span>
      </div>
      <div class="chord-editor-area">
        <div class="chord-editor-mirror" aria-hidden="true"><pre></pre></div>
        <textarea aria-label="Cifra em texto" spellcheck="false" wrap="off"></textarea>
      </div>
      <button type="button" class="btn small ghost" data-toggle-raw>Importar / Converter Texto Bruto</button>
      <div class="chord-import chord-raw-import" data-raw-panel hidden>
        <label class="field"><span>Cole abaixo a cifra com os acordes acima da letra</span>
          <textarea data-raw-text rows="8" placeholder="G       D&#10;Grande é o Senhor"></textarea>
        </label>
        <button type="button" class="btn small ghost" data-convert-raw>Converter para ChordPro</button>
      </div>
    </div>`;
  const input = container.querySelector('textarea');
  const mirror = container.querySelector('.chord-editor-mirror');
  const pre = mirror.querySelector('pre');
  const save = container.querySelector('[data-save]');
  input.value = initial || '';
  container.querySelector('[data-key]').value = originalKey || '';
  function highlight() {
    pre.replaceChildren();
    const text = input.value;
    const pattern = /\[([^\]]+)\]/g;
    let last = 0;
    for (const match of text.matchAll(pattern)) {
      pre.append(document.createTextNode(text.slice(last, match.index)));
      if (parseChord(match[1])) {
        const mark = document.createElement('strong');
        mark.className = 'chord-mark';
        mark.textContent = match[0];
        pre.append(mark);
      } else pre.append(document.createTextNode(match[0]));
      last = match.index + match[0].length;
    }
    pre.append(document.createTextNode(text.slice(last) + ' '));
    syncScroll();
  }
  function syncScroll() {
    pre.style.transform = `translate(${-input.scrollLeft}px, ${-input.scrollTop}px)`;
  }
  input.addEventListener('input', highlight);
  input.addEventListener('scroll', syncScroll);
  container.querySelector('[data-brackets]').onclick = () => {
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const selected = input.value.slice(start, end);
    input.setRangeText('[' + selected + ']', start, end, 'end');
    input.setSelectionRange(start + 1, start + 1 + selected.length);
    input.focus();
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  container.querySelector('[data-transpose]').onclick = () => {
    const target = container.querySelector('[data-target]').value;
    if (!target) return;
    const source = container.querySelector('[data-key]').value;
    if (!source) {
      container.querySelector('[data-transpose-status]').textContent = 'Defina o tom original antes de transpor.';
      return;
    }
    try {
      input.value = transposeText(input.value, target, source);
      container.querySelector('[data-key]').value = target;
      container.querySelector('[data-transpose-status]').textContent = `Tom do texto alterado para ${target}.`;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    } catch {
      container.querySelector('[data-transpose-status]').textContent = 'Defina o tom original antes de transpor.';
    }
  };
  [...container.querySelectorAll('[data-section]')].forEach((button) => {
    button.onclick = () => {
      const at = input.selectionStart;
      const prefix = input.value && at > 0 && input.value[at - 1] !== '\n' ? '\n' : '';
      const snippet = prefix + `[${button.dataset.section}]\n`;
      input.setRangeText(snippet, at, at, 'end');
      input.focus();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
  });
  container.querySelector('[data-convert-raw]').onclick = () => {
    const raw = container.querySelector('[data-raw-text]').value;
    if (input.value.trim() && !confirm('Substituir a cifra atual pelo texto convertido?')) return;
    input.value = normalizarCifra(raw);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  };
  container.querySelector('[data-toggle-raw]').onclick = () => {
    const panel = container.querySelector('[data-raw-panel]');
    panel.hidden = !panel.hidden;
  };
  container.querySelector('[data-exit]').onclick = onExit;
  save.onclick = async () => {
    save.disabled = true;
    try { await onSave(input.value); }
    finally { save.disabled = false; }
  };
  highlight();
  input.focus();
  return { input, get key() { return container.querySelector('[data-key]').value; } };
}
