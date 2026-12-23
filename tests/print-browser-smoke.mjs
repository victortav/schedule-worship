// Execute com: node tests/print-browser-smoke.mjs <caminho-do-chrome-ou-edge>
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { spawn } from 'node:child_process';

const browser = process.argv[2];
if (!browser) throw new Error('Informe o caminho do Chrome ou Edge.');
const temp = await mkdtemp(join(tmpdir(), 'fermata-print-'));
const files = new Set(['/css/styles.css', '/js/views/imprimir.js', '/js/ui.js', '/js/chords.js']);
const mockApi = `
  const songs = [
    { id: 'a', title: 'Primeira música', artist: 'Grupo', music_key: 'C',
      chord_text: Array.from({length: 70}, () => 'C       G\u005cnLetra da primeira música').join('\u005cn') },
    { id: 'b', title: 'Segunda música', chord_text: 'G\u005cnLetra da segunda música' }
  ];
  export const fetchEvent = async () => ({ title: 'Evento de teste' });
  export const fetchEventSongs = async () => songs;
  export const fetchSong = async (_, id) => songs.find(s => s.id === id);
`;
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  try {
    if (path === '/') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(`<!doctype html><html><head><link rel="stylesheet" href="/css/styles.css"></head>
        <body><header class="topbar">Menu do aplicativo</header><main class="content" id="view"></main>
        <script type="module">
          import { Imprimir } from '/js/views/imprimir.js';
          window.ACTIVE_CHURCH_ID = 'church';
          await Imprimir.render(document.querySelector('#view'), location.hash.includes('evento-teste') ? 'evento-teste' : 'a');
        </script></body></html>`);
    } else if (path === '/js/api.js') {
      res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
      res.end(mockApi);
    } else if (files.has(path)) {
      res.setHeader('Content-Type', path.endsWith('.css') ? 'text/css' : 'text/javascript');
      res.end(await readFile(new URL('../web' + path, import.meta.url)));
    } else { res.writeHead(404).end(); }
  } catch { res.writeHead(500).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port;
try {
  for (const [name, hash, minPages] of [
    ['musica', '#/imprimir/a', 2],
    ['evento', '#/imprimir/evento-teste?tipo=evento', 3],
  ]) {
    const pdf = join(temp, name + '.pdf');
    await new Promise((resolve, reject) => {
      const process = spawn(browser, ['--headless', '--disable-gpu', '--no-first-run',
        '--no-pdf-header-footer', '--virtual-time-budget=5000',
        '--user-data-dir=' + join(temp, name), '--print-to-pdf=' + pdf, base + '/' + hash],
      { windowsHide: true, stdio: 'ignore' });
      process.on('error', reject);
      process.on('exit', code => code === 0 ? resolve() : reject(new Error('Navegador encerrou com código ' + code)));
    });
    const bytes = await readFile(pdf);
    assert.equal(bytes.subarray(0, 4).toString(), '%PDF');
    const pages = (bytes.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
    assert.ok(pages >= minPages, name + ': páginas encontradas ' + pages);
    console.log(name + ': PDF com ' + pages + ' páginas');
  }
} finally {
  server.close();
  if (dirname(resolve(temp)) !== resolve(tmpdir()) || !basename(temp).startsWith('fermata-print-')) {
    throw new Error('Diretório temporário inesperado.');
  }
  await rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
