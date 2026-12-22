import test from 'node:test';
import assert from 'node:assert/strict';
import { chordHref, chordNavigation } from '../web/js/chord-navigation.js';

test('links preservam o evento de origem quando informado', () => {
  assert.equal(chordHref('song-1'), '#/cifra/song-1');
  assert.equal(chordHref('song-1', 'event-2'), '#/cifra/song-1?evento=event-2');
  assert.equal(chordHref('a/b', 'e f'), '#/cifra/a%2Fb?evento=e%20f');
});

test('anterior e próxima seguem a sequência do repertório', () => {
  const songs = [{ id: 'b' }, { id: 'a' }, { id: 'c' }];
  assert.deepEqual(chordNavigation(songs, 'a'), { previous: songs[0], next: songs[2] });
  assert.deepEqual(chordNavigation(songs, 'b'), { previous: null, next: songs[1] });
  assert.deepEqual(chordNavigation(songs, 'c'), { previous: songs[1], next: null });
  assert.deepEqual(chordNavigation(songs, 'missing'), { previous: null, next: null });
  assert.deepEqual(chordNavigation([], 'a'), { previous: null, next: null });
});
