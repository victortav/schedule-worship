import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../web/js/api.js', import.meta.url), 'utf8');
const isolated = source.replace("import { supabase } from './client.js';", 'const supabase = { from: (...args) => globalThis.printTestClient.supabase.from(...args) };')
  .replace("import { toast } from './ui.js';", 'const toast = () => {};');
const api = await import(`data:text/javascript;base64,${Buffer.from(isolated).toString('base64')}`);

test('repertório para impressão preserva posição e campos da cifra', async () => {
  const rows = [{ id: 'b', title: 'B', chord_text: 'G\nLetra B' }, { id: 'a', title: 'A', chord_text: 'C\nLetra A' }];
  globalThis.printTestClient = { supabase: { from(table) {
    if (table === 'event_songs') return { select: () => ({ eq: () => ({ order: () => ({ data: [
      { song_id: 'a', position: 1 }, { song_id: 'b', position: 2 }, { song_id: 'missing', position: 3 },
    ], error: null }) }) }) };
    return { select: () => ({ in: () => ({ data: rows, error: null }) }) };
  } } };
  const result = await api.fetchEventSongs('event');
  assert.deepEqual(result.map((song) => [song.id, song.position, song.chord_text]), [
    ['a', 1, 'C\nLetra A'], ['b', 2, 'G\nLetra B'],
  ]);
});

test('repertório vazio não consulta músicas', async () => {
  globalThis.printTestClient = { supabase: { from(table) {
    assert.equal(table, 'event_songs');
    return { select: () => ({ eq: () => ({ order: () => ({ data: [], error: null }) }) }) };
  } } };
  assert.deepEqual(await api.fetchEventSongs('empty'), []);
});
