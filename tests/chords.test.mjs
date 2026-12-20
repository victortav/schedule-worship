import test from 'node:test';
import assert from 'node:assert/strict';
import { isChordLine } from '../web/js/chords.js';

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
