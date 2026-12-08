// Serve only the approved-to-review fictional design resources on loopback.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const root = new URL('../docs/design/report-review-2026-12-08/', import.meta.url);
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/proposal.css', ['proposal.css', 'text/css; charset=utf-8']],
  ['/proposal.js', ['proposal.js', 'text/javascript; charset=utf-8']],
  ['/sample-reports.js', ['sample-reports.js', 'text/javascript; charset=utf-8']],
  ['/assets/brand/icon.svg', ['../../../assets/brand/icon.svg', 'image/svg+xml']],
]);
const server = createServer(async (req, res) => {
  const file = files.get(new URL(req.url, 'http://127.0.0.1').pathname);
  if (!file || req.method !== 'GET') {
    res.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(new URL(file[0], root));
    res
      .writeHead(200, {
        'Content-Type': file[1],
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      })
      .end(content);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(Number(process.env.PORT || 4184), '127.0.0.1', () =>
  console.log('Doctor-summary proposal: http://127.0.0.1:' + server.address().port),
);
