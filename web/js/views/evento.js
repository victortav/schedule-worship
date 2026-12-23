// =====================================================================
// Detalhe do evento: status + repertório (picker: buscar/remover/ordenar)
// + participação + minha resposta + compartilhar (WhatsApp)
// =====================================================================
import {
  fetchEvent, fetchEventStatusById, fetchEventConfirmations, fetchMembers,
  isOnLeave, fetchInstruments, fetchMemberInstruments, fetchMyEventInstruments,
  fetchEventSongs, fetchSongs, adminSetEventSongs, updateEventNotes,
} from '../api.js';
import {
  $, esc, fmtWhen, relDay, statusBadge, statusReasons, avatar, instNames,
  confirmLabel, toast,
} from '../ui.js';
import { mountAnswer, shareEvent } from './_shared.js';
import { chordHref } from '../chord-navigation.js';

export const Evento = {
  async render(el, id) {
    const ME = window.ME;
    const churchId = window.ACTIVE_CHURCH_ID;
    const [event, st, conf, members, songs, allSongs] = await Promise.all([
      fetchEvent(id),
      fetchEventStatusById(id),
      fetchEventConfirmations(id),
      fetchMembers(churchId),
      fetchEventSongs(id),
      fetchSongs(churchId),
    ]);
    if (!event) {
      el.innerHTML =
        '<div class="empty big"><div class="big">🤔</div><p>Evento não encontrado.</p></div>';
      return;
    }

    const confMap = Object.fromEntries(conf.map((c) => [c.profile_id, c]));
    const [instruments, mi] = await Promise.all([fetchInstruments(), fetchMemberInstruments()]);
    const myInstruments = instruments.filter((i) => (mi[ME.id] || []).includes(i.id));
    const myConf = confMap[ME.id] || { status: 'pendente', instruments: [] };
    const myPicks = await fetchMyEventInstruments(ME, id);

    el.innerHTML = `
      <a href="#/calendario" class="muted small" style="text-decoration:none">‹ voltar</a>
      <div class="row" style="align-items:flex-start;gap:8px;margin-top:4px">
        <h1 class="grow" style="margin:0">${event.type === 'ensaio' ? '🎼' : '🎤'} ${esc(event.title)}</h1>
        <button class="btn small primary" id="ev-share">📤 Compartilhar</button>
      </div>
      <div class="muted">${fmtWhen(event.starts_at, event.ends_at)} · ${relDay(event.starts_at)}${
        event.location ? ' · 📍 ' + esc(event.location) : ''
      }</div>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">
        ${st ? statusBadge(st) : ''}
        ${st ? statusReasons(st).map((x) => `<span class="chip">${esc(x)}</span>`).join('') : ''}
        <span class="chip">✅ ${st ? st.confirmados : 0}/${st ? st.membros : 0} confirmados</span>
      </div>
      <section class="card"><strong>Descrição e avisos</strong><p data-notes></p>
        <button class="btn small ghost" data-edit-notes>Editar avisos</button><div data-notes-editor hidden></div></section>

      <h2 style="margin-top:20px">🎵 Repertório</h2>
      <div class="card" data-repertoire></div>

      <h2 style="margin-top:20px">Sua resposta</h2>
      <div class="card" id="ev-answer"></div>

      <h2 style="margin-top:20px">Participação</h2>
      <div class="card">
        ${members
          .map((m) => {
            const c = confMap[m.id] || { status: 'pendente', instruments: [] };
            const lic = isOnLeave(m.absences, event.starts_at);
            return `
            <div class="list-row">
              ${avatar(m.full_name)}
              <div class="grow">
                <strong>${esc(m.full_name)}</strong>
                ${lic ? '<span class="chip">🏖 de licença</span>' : ''}
                ${c.instruments.length ? `<div class="muted small">Tocando: ${esc(instNames(c.instruments))}</div>` : ''}
              </div>
              <span class="chip">${confirmLabel(c.status)}</span>
            </div>`;
          })
          .join('')}
      </div>`;

    const notes = $('[data-notes]', el);
    notes.textContent = event.notes || 'Sem avisos.';
    const notesEditor = $('[data-notes-editor]', el);
    $('[data-edit-notes]', el).onclick = () => {
      notesEditor.hidden = !notesEditor.hidden;
      if (notesEditor.hidden) return;
      notesEditor.innerHTML = '<textarea aria-label="Descrição e avisos" rows="4"></textarea><button class="btn primary small">Salvar avisos</button>';
      const input = $('textarea', notesEditor);
      input.value = event.notes || '';
      $('button', notesEditor).onclick = async () => {
        try {
          await updateEventNotes(id, input.value.trim() || null);
          event.notes = input.value.trim();
          notes.textContent = event.notes || 'Sem avisos.';
          notesEditor.hidden = true;
          toast('Avisos salvos');
        } catch { /* erro na API */ }
      };
    };
    const rep = $('[data-repertoire]', el);
    let selected = [...songs];
    let locked = true;
    function drawRepertoire() {
      rep.innerHTML = `
        <div class="row"><strong class="grow">Músicas do evento</strong>
          <button class="btn small ghost" data-lock title="Evita mover ou remover músicas por engano nesta tela" aria-pressed="${locked}">${locked ? '🔒 Cadeado ligado' : '🔓 Cadeado desligado'}</button></div>
        <div data-list></div>
        <label class="field"><span>Buscar música para adicionar</span><input data-search placeholder="Nome ou artista"></label>
          <div data-results></div><div class="form-actions">
          <button class="btn primary small" data-save>Salvar repertório</button>
          <button class="btn ghost small" data-print>Exportar em PDF</button></div>`;
      const list = $('[data-list]', rep);
      if (!selected.length) list.innerHTML = '<p class="muted">Nenhuma música selecionada.</p>';
      selected.forEach((song, index) => {
        const row = document.createElement('div');
        row.className = 'list-row';
        row.innerHTML = `<span class="muted">${index + 1}.</span>
          <a class="grow" href="${chordHref(song.id, id)}">${esc(song.title)}</a>
          <button class="btn small ghost" data-up ${locked || !index ? 'disabled' : ''}>↑</button>
          <button class="btn small ghost" data-down ${locked || index === selected.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="btn small danger" data-remove ${locked ? 'disabled' : ''}>Remover</button>`;
        list.append(row);
        const move = (to) => { [selected[index], selected[to]] = [selected[to], selected[index]]; drawRepertoire(); };
        $('[data-up]', row).onclick = () => move(index - 1);
        $('[data-down]', row).onclick = () => move(index + 1);
        $('[data-remove]', row).onclick = () => { selected.splice(index, 1); drawRepertoire(); };
      });
      $('[data-lock]', rep).onclick = () => {
        locked = !locked;
        drawRepertoire();
      };
      $('[data-print]', rep).onclick = () => {
        try {
          const key = 'fermata-print-' + id;
          sessionStorage.setItem(key, JSON.stringify({ event: { title: event.title }, songs: selected }));
          const tab = window.open('/app.html#/imprimir/' + encodeURIComponent(id) + '?tipo=evento&rascunho=1', '_blank');
          if (!tab) toast('Permita a abertura da página de impressão.', 'erro');
          setTimeout(() => sessionStorage.removeItem(key), 2000);
        } catch { toast('Não foi possível preparar a impressão.', 'erro'); }
      };
      const search = $('[data-search]', rep);
      const results = $('[data-results]', rep);
      search.oninput = () => {
        const q = search.value.trim().toLocaleLowerCase('pt-BR');
        results.replaceChildren();
        if (!q) return;
        allSongs.filter(s => !selected.some(x => x.id === s.id) && (s.title + ' ' + (s.artist || '')).toLocaleLowerCase('pt-BR').includes(q)).slice(0, 10).forEach(s => {
          const button = document.createElement('button');
          button.className = 'btn small ghost';
          button.textContent = '+ ' + s.title;
          button.onclick = () => { selected.push(s); drawRepertoire(); };
          results.append(button);
        });
      };
      $('[data-save]', rep).onclick = async (e) => {
        const button = e.currentTarget;
        button.disabled = true;
        try {
          const ids = selected.map(s => s.id);
          await adminSetEventSongs(id, ids);
          toast('Repertório salvo');
        }
        catch { /* erro na API */ }
        finally { button.disabled = false; }
      };
    }
    drawRepertoire();

    $('#ev-share', el).onclick = async () => {
      try {
        await shareEvent(id);
      } catch {
        /* toast na api */
      }
    };

    mountAnswer($('#ev-answer', el), ME, id, myInstruments, {
      status: myConf.status,
      picks: myPicks,
    });
  },
};
