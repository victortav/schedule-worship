// Editor de texto com camada de destaque. O textarea mantém seleção e cursor nativos.
export function mountChordEditor(container, initial, { onSave, onExit }) {
  container.innerHTML = `
    <div class="chord-editor">
      <div class="chord-editor-tools">
        <button type="button" class="btn primary" data-save>Salvar</button>
        <button type="button" class="btn ghost" data-exit>Sair</button>
        <button type="button" class="btn ghost" data-brackets title="Inserir colchetes">[ ]</button>
      </div>
      <div class="chord-editor-area">
        <div class="chord-editor-mirror" aria-hidden="true"><pre></pre></div>
        <textarea aria-label="Cifra em texto" spellcheck="false" wrap="off"></textarea>
      </div>
    </div>`;
  const input = container.querySelector('textarea');
  const mirror = container.querySelector('.chord-editor-mirror');
  const pre = mirror.querySelector('pre');
  const save = container.querySelector('[data-save]');
  input.value = initial || '';
  function highlight() {
    pre.replaceChildren();
    const text = input.value;
    const pattern = /\[[A-G](?:#|b)?(?:maj|min|dim|aug|sus|add|m|M|°|ø)?[0-9]*(?:sus[24]|add[0-9]+|\([#b0-9,]+\))?(?:\/[A-G](?:#|b)?)?\]/g;
    let last = 0;
    for (const match of text.matchAll(pattern)) {
      pre.append(document.createTextNode(text.slice(last, match.index)));
      const mark = document.createElement('strong');
      mark.className = 'chord-mark';
      mark.textContent = match[0];
      pre.append(mark);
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
  container.querySelector('[data-exit]').onclick = onExit;
  save.onclick = async () => {
    save.disabled = true;
    try { await onSave(input.value); }
    finally { save.disabled = false; }
  };
  highlight();
  input.focus();
  return input;
}
