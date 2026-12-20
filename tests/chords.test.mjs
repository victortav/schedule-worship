import test from 'node:test';
import assert from 'node:assert/strict';
import { isChordLine, parseChordLines } from '../web/js/chords.js';

test('reconhece linhas de acordes com baixos e extensões', () => {
  for (const line of ['G       D/F#', 'Am7  C  G', '| E7 | A7 |', 'F#m7 Bsus4']) {
    assert.equal(isChordLine(line), true, line);
  }
});

test('preserva letras, títulos de seção e linhas vazias', () => {
  for (const line of ['', '[Refrão]', 'Texto de exemplo', 'G luz da manhã']) {
    assert.equal(isChordLine(line), false, line);
  }
});

test('mantém os acordes acima de cada linha de letra', () => {
  assert.deepEqual(parseChordLines('G       D\nTexto de exemplo\nC\nOutra linha'), [
    { type: 'chord', text: 'G       D' },
    { type: 'lyric', text: 'Texto de exemplo' },
    { type: 'chord', text: 'C' },
    { type: 'lyric', text: 'Outra linha' },
  ]);
});

test('separa acordes entre colchetes e preserva títulos', () => {
  assert.deepEqual(parseChordLines('[Refrão]\r\n[G]Texto [D]seguinte'), [
    { type: 'lyric', text: '[Refrão]' },
    { type: 'chord', text: 'G     D' },
    { type: 'lyric', text: 'Texto seguinte' },
  ]);
});

test('reserva espaço para acordes ausentes', () => {
  assert.deepEqual(parseChordLines('Texto de exemplo'), [
    { type: 'chord', text: '' },
    { type: 'lyric', text: 'Texto de exemplo' },
  ]);
});
