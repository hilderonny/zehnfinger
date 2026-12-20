// Static server for app/ under /zehnfinger/, like GitHub Pages. Usage: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../app/', import.meta.url));
const BASE = '/zehnfinger/';
const TYPES = /** @type {Record<string, string>} */ ({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
});

/** @param {number} port @returns {Promise<import('node:http').Server>} */
export function serve(port) {
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url ?? '/', 'http://x').pathname);
    if (path === '/zehnfinger') return void response.writeHead(301, { location: BASE }).end();
    if (!path.startsWith(BASE)) return void response.writeHead(404).end('Not found (outside /zehnfinger/)');
    let file = normalize(path.slice(BASE.length));
    if (file.startsWith('..')) return void response.writeHead(403).end();
    if (file === '.' || file.endsWith('/')) file = join(file, 'index.html');
    try {
      const body = await readFile(join(ROOT, file));
      response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      response.writeHead(404).end('Not found');
    }
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 8080);
  await serve(port);
  console.log(`http://localhost:${port}/zehnfinger/`);
}
