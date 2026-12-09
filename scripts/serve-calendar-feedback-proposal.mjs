// Review-only local design resources. No app, credentials or journal files served.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const root = new URL('../docs/design/calendar-feedback-2026-12-09/', import.meta.url);
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/proposal.css', ['proposal.css', 'text/css; charset=utf-8']],
  ['/proposal.js', ['proposal.js', 'text/javascript; charset=utf-8']],
  ['/assets/brand/icon.svg', ['../../../assets/brand/icon.svg', 'image/svg+xml']],
]);
const server = createServer(async (req, res) => {
  const file = files.get(new URL(req.url, 'http://127.0.0.1').pathname);
  if (!file || req.method !== 'GET') {
    res.writeHead(404).end();
    return;
  }
  try {
    res
      .writeHead(200, {
        'Content-Type': file[1],
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      })
      .end(await readFile(new URL(file[0], root)));
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(4186, '127.0.0.1', () =>
  console.log('Calendar feedback proposal: http://127.0.0.1:4186/'),
);
