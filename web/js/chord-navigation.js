export function chordHref(songId, eventId) {
  return '#/cifra/' + encodeURIComponent(songId) + (eventId ? '?evento=' + encodeURIComponent(eventId) : '');
}

export function chordNavigation(songs, songId) {
  const index = songs.findIndex((song) => String(song.id) === String(songId));
  return {
    previous: index > 0 ? songs[index - 1] : null,
    next: index >= 0 && index < songs.length - 1 ? songs[index + 1] : null,
  };
}
