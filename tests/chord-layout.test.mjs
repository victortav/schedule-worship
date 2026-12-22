import test from 'node:test';
import assert from 'node:assert/strict';
import { wrapChordLines, splitChordText } from '../web/js/chords.js';

test('quebra acordes e letras nas mesmas colunas', () => {
  const wrapped = wrapChordLines('C       G       Am\none two three four five', 8);
  assert.equal(wrapped, 'C       \none two \nG     \nthree \n  Am\nfour \n\nfive');
  const lines = wrapped.split('\n');
  assert.equal(lines[2].indexOf('G'), 0);
  assert.equal(lines[4].indexOf('Am'), 2);
});

test('preserva marcações e títulos durante a quebra de linhas mistas', () => {
  const wrapped = wrapChordLines('[Refrão]\n[C]uma linha bastante longa [D/F#]aqui', 12);
  assert.ok(wrapped.startsWith('[Refrão]\n'));
  assert.ok(wrapped.includes('[C]'));
  assert.ok(wrapped.includes('[D/F#]'));
  assert.equal(wrapped.split('\n').slice(1).join(''), '[C]uma linha bastante longa [D/F#]aqui');
  const visible = splitChordText('[D/F#]aqui').map(part => part.text).join('');
  assert.equal(visible, 'D/F#aqui');
});

test('quebra linhas avulsas de acordes sem partir os acordes', () => {
  const wrapped = wrapChordLines('Cmaj7 D/F# Am7 Gsus4 Em', 10);
  assert.deepEqual(wrapped.split(/\s+/).filter(Boolean), ['Cmaj7', 'D/F#', 'Am7', 'Gsus4', 'Em']);
  assert.ok(wrapped.split('\n').every(line => line.length <= 10));
});
