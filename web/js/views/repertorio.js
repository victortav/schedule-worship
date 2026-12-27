// =====================================================================
// Repertório: biblioteca de músicas da igreja + associação por evento
// Aberto a QUALQUER membro. Biblioteca paginada (10) + ordenação por nome.
// Associação por evento: busca dinâmica + lista (remover/reordenar).
// =====================================================================
import {
  fetchSongs, adminCreateSong, adminUpdateSong, adminDeleteSong,
  fetchUpcomingEvents,
} from '../api.js';
import { $, $$, esc, fmtWhen, relDay, toast } from '../ui.js';
import { importChordText } from '../chords.js';
import { chordHref } from '../chord-navigation.js';
import { normalizarCifra, transposeChordPro, normalizeKey } from '../chordpro.js';

const PAGE_SIZE = 10;
let sortMode = 'title_asc';
let page = 1;

const CMP = {
  title_asc: (a, b) => a.title.localeCompare(b.title, 'pt-BR'),
  title_desc: (a, b) => b.title.localeCompare(a.title, 'pt-BR'),
  artist_asc: (a, b) =>
    (a.artist || '').localeCompare(b.artist || '', 'pt-BR') || a.title.localeCompare(b.title, 'pt-BR'),
};

export const Repertorio = {
  async render(el, requestedSection) {
    const section = ['adicionar', 'musicas', 'eventos'].includes(requestedSection) ? requestedSection : 'musicas';
    const churchId = window.ACTIVE_CHURCH_ID;
    const [songs, events] = await Promise.all([
      section === 'adicionar' ? Promise.resolve([]) : fetchSongs(churchId),
      section === 'eventos' ? fetchUpcomingEvents(churchId) : Promise.resolve([]),
    ]);

    el.innerHTML = `
      <h1>Repertório <span class="muted small">⛪ ${esc(window.ACTIVE_CHURCH?.name || '')}</span></h1>
      <p class="muted">Biblioteca de músicas da igreja e o que vai ser tocado em cada evento.</p>
      <nav class="repertoire-nav" aria-label="Seções do repertório">
        ${[['adicionar', 'Adicionar música'], ['musicas', 'Lista de músicas'], ['eventos', 'Repertório por eventos']].map(([key, label]) =>
          `<a class="btn small ${section === key ? 'primary' : 'ghost'}" href="#/repertorio/${key}" ${section === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
      </nav>
      ${section === 'adicionar' ? `
      <h2>Adicionar música</h2>
      <div class="card">
        <div class="form-grid">
          <label class="field"><span>Música</span><input id="sg-title" placeholder="Nome da música"></label>
          <label class="field"><span>Artista</span><input id="sg-artist" placeholder="Nome do artista"></label>
          <label class="field"><span>Tom original</span><select id="sg-key"><option value="">Não definido</option>${['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'].map(k => `<option value="${k}">${k}</option>`).join('')}</select></label>
          <label class="field full"><span>Link (letra/cifra)</span><input id="sg-link" placeholder="https://..."></label>
          <label class="field full"><span>Cifra em ChordPro</span><textarea id="sg-chords" class="chord-input" rows="8" placeholder="Ex.: [G]Grande é o Se[D/F#]nhor"></textarea></label>
          <div class="field full sg-chord-tools">
            <div class="chord-editor-tools"><label class="chord-key">Transpor para <select id="sg-target-key"><option value="">Escolher tom</option>${['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'].map(k => `<option value="${k}">${k}</option>`).join('')}</select></label>
              <button type="button" class="btn small ghost" data-sg-transpose>Transpor texto</button>
              ${['Intro','Verso','Pré-Refrão','Refrão','Ponte','Solo'].map(name => `<button type="button" class="btn small ghost" data-sg-section="${name}">+ ${name}</button>`).join('')}
            </div>
            <button type="button" class="btn small ghost" data-sg-toggle-raw>Importar / Converter Texto Bruto</button>
            <div class="chord-import chord-raw-import" data-sg-raw-panel hidden>
              <label class="field"><span>Cole acordes acima da letra</span><textarea data-sg-raw rows="8"></textarea></label>
              <button type="button" class="btn small ghost" data-sg-convert>Converter para ChordPro</button>
            </div>
          </div>
          <div class="field full" data-import-new></div>
        </div>
        <div class="form-actions"><button class="btn primary" id="sg-add">Adicionar música</button></div>
      </div>` : ''}

      ${section === 'musicas' ? `
      <h2>Lista de músicas</h2>
      <div class="row" style="justify-content:space-between;align-items:center;margin:14px 0 6px">
        <span class="muted small" id="rp-count"></span>
        <select id="rp-sort" class="btn small">
          <option value="title_asc">Nome (A–Z)</option>
          <option value="title_desc">Nome (Z–A)</option>
          <option value="artist_asc">Artista (A–Z)</option>
        </select>
      </div>
      <div id="rp-songlist"></div>
      <div class="pager" id="rp-pager"></div>` : ''}

      ${section === 'eventos' ? `<h2>Repertório por eventos</h2><div id="rp-events"></div>` : ''}`;

    const songList = $('#rp-songlist', el);
    const pager = $('#rp-pager', el);
    const count = $('#rp-count', el);
    const sortSel = $('#rp-sort', el);
    if (sortSel) sortSel.value = sortMode;

    // ------------------- Biblioteca (paginada) -------------------
    function renderSongs() {
      const sorted = [...songs].sort(CMP[sortMode] || CMP.title_asc);
      const total = sorted.length;
      const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      if (page > pages) page = pages;
      if (page < 1) page = 1;
      const slice = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

      songList.innerHTML = '';
      if (!slice.length) songList.innerHTML = '<p class="muted small">Nenhuma música cadastrada.</p>';
      for (const s of slice) {
        const row = document.createElement('div');
        row.className = 'list-row';
        row.innerHTML = `
          <div class="grow">
            <strong><a href="${chordHref(s.id)}">${esc(s.title)}</a></strong>
            <div class="muted small">${esc(s.artist || '—')}${s.music_key ? ' · Tom: ' + esc(s.music_key) : ''}${
              s.link ? ` · <a href="${esc(s.link)}" target="_blank" rel="noopener">link</a>` : ''
            }</div>
          </div>
          <button class="btn small ghost" data-chords>Cifra</button>
          <button class="btn small ghost" data-edit="${s.id}">editar</button>
          <button class="btn small danger" data-del="${s.id}">excluir</button>`;
        songList.appendChild(row);
        $('[data-chords]', row).onclick = () => { location.hash = chordHref(s.id); };

        $(`[data-del="${s.id}"]`, row).onclick = async () => {
          if (!confirm(`Excluir "${s.title}"?`)) return;
          try {
            await adminDeleteSong(s.id);
            toast('Música excluída');
            this.render(el, section);
          } catch {
            /* toast na api */
          }
        };
        $(`[data-edit="${s.id}"]`, row).onclick = async () => {
          const title = prompt('Nome da música:', s.title || '');
          if (title === null || !title.trim()) return;
          const artist = prompt('Artista:', s.artist || '');
          if (artist === null) return;
          const key = prompt('Tom:', s.music_key || '');
          if (key === null) return;
          const link = prompt('Link (letra/cifra):', s.link || '');
          if (link === null) return;
          try {
            await adminUpdateSong(s.id, {
              title: title.trim(),
              artist: artist.trim() || null,
              music_key: key.trim() || null,
              link: link.trim() || null,
            });
            toast('Música atualizada');
            this.render(el, section);
          } catch {
            /* toast na api */
          }
        };
      }

      count.textContent = `${total} música${total === 1 ? '' : 's'}`;
      pager.innerHTML = `
        <button class="btn small ghost" id="rp-prev" ${page <= 1 ? 'disabled' : ''}>‹</button>
        <span class="muted small">página ${page} de ${pages}</span>
        <button class="btn small ghost" id="rp-next" ${page >= pages ? 'disabled' : ''}>›</button>`;
      $('#rp-prev', el).onclick = () => {
        if (page > 1) {
          page--;
          renderSongs();
        }
      };
      $('#rp-next', el).onclick = () => {
        if (page < pages) {
          page++;
          renderSongs();
        }
      };
    }

    if (sortSel) sortSel.onchange = () => {
      sortMode = sortSel.value;
      page = 1;
      renderSongs();
    };

    function mountImport(box, input) {
      box.innerHTML = '<label class="field"><span>Importar de URL</span><input type="url" placeholder="https://..."></label><button type="button" class="btn small ghost">Importar texto</button><p class="muted small" role="status"></p>';
      const address = $('input', box);
      const button = $('button', box);
      const status = $('[role=status]', box);
      button.onclick = async () => {
        button.disabled = true;
        status.textContent = 'Lendo página…';
        try {
          const value = await importChordText(address.value.trim());
          if (input.value && !confirm('Substituir o texto atual pela cifra importada?')) {
            status.textContent = 'Importação cancelada.';
            return;
          }
          input.value = normalizarCifra(value);
          input.dispatchEvent(new Event('input'));
          status.textContent = 'Texto importado. Revise antes de salvar.';
        } catch (error) {
          status.textContent = error.message;
        } finally {
          button.disabled = false;
        }
      };
    }
    if (section === 'adicionar') {
      mountImport($('[data-import-new]', el), $('#sg-chords', el));
      const chordInput = $('#sg-chords', el);
      $('[data-sg-toggle-raw]', el).onclick = () => {
        const panel = $('[data-sg-raw-panel]', el);
        panel.hidden = !panel.hidden;
      };
      $('[data-sg-convert]', el).onclick = () => {
        const raw = $('[data-sg-raw]', el).value;
        if (chordInput.value.trim() && !confirm('Substituir a cifra atual pelo texto convertido?')) return;
        chordInput.value = normalizarCifra(raw);
      };
      $('[data-sg-transpose]', el).onclick = () => {
        const source = normalizeKey($('#sg-key', el).value);
        const target = $('#sg-target-key', el).value;
        if (!source || !target) return toast('Defina o tom original e o tom de destino.', 'erro');
        try {
          chordInput.value = transposeChordPro(normalizarCifra(chordInput.value), target, source);
          $('#sg-key', el).value = target;
        }
        catch { toast('Não foi possível transpor esta cifra.', 'erro'); }
      };
      $$('[data-sg-section]', el).forEach((button) => {
        button.onclick = () => {
          const at = chordInput.selectionStart;
          const prefix = chordInput.value && at > 0 && chordInput.value[at - 1] !== '\n' ? '\n' : '';
          chordInput.setRangeText(prefix + `[${button.dataset.sgSection}]\n`, at, at, 'end');
          chordInput.focus();
        };
      });
    }

    if (section === 'adicionar') $('#sg-add', el).onclick = async () => {
      const title = $('#sg-title', el).value.trim();
      if (!title) return toast('Informe o nome da música.', 'erro');
      try {
        await adminCreateSong(churchId, {
          title,
          artist: $('#sg-artist', el).value.trim() || null,
          music_key: $('#sg-key', el).value.trim() || null,
          link: $('#sg-link', el).value.trim() || null,
          chord_text: normalizarCifra($('#sg-chords', el).value) || null,
        });
        toast('Música adicionada');
        location.hash = '#/repertorio/musicas';
      } catch {
        /* toast na api */
      }
    };

    if (section === 'musicas') renderSongs();

    // ------------------- Repertório por evento (picker) -------------------
    if (section !== 'eventos') return;
    const evBox = $('#rp-events', el);
    if (!events.length) evBox.innerHTML = '<p class="muted small">Nenhum evento futuro.</p>';
    for (const ev of events) {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="row">
          <div class="grow">
            <strong>${ev.type === 'ensaio' ? '🎼' : '🎤'} ${esc(ev.title)}</strong>
            <div class="muted small">${fmtWhen(ev.starts_at, ev.ends_at)} · ${relDay(ev.starts_at)}</div>
          </div>
          <a class="btn small ghost" href="#/evento/${ev.id}">Abrir repertório</a>
        </div>`;
      evBox.appendChild(card);
    }
  },
};
