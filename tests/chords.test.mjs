import test from 'node:test';
import assert from 'node:assert/strict';
import { isChordLine, parseChordLines, splitChordText } from '../web/js/chords.js';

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

test('preserva as linhas e os espaços sem reorganizar', () => {
  const source = 'G       D\r\nTexto de exemplo\r\n\r\nC';
  assert.deepEqual(parseChordLines(source).map((line) => line.text), [
    'G       D', 'Texto de exemplo', '', 'C',
  ]);
});

test('destaca acordes em linha sem alterar o texto', () => {
  const source = 'Texto  Am segue D/F# [G] aqui';
  const parts = splitChordText(source);
  assert.equal(parts.map((part) => part.text).join(''), 'Texto  Am segue D/F# G aqui');
  assert.deepEqual(parts.filter((part) => part.type === 'chord').map((part) => part.text), ['Am', 'D/F#', 'G']);
  assert.equal(splitChordText('A vida E bela').some((part) => part.type === 'chord'), false);
  const inline = splitChordText('[C]Texto[G]seguinte');
  assert.equal(inline.map((part) => part.text).join(''), 'CTextoGseguinte');
  assert.deepEqual(inline.filter((part) => part.type === 'chord').map((part) => part.text), ['C', 'G']);
  assert.equal(splitChordText('[Refrão] [D/F#]').map((part) => part.text).join(''), '[Refrão] D/F#');
});
