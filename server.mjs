import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = process.cwd();
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg'
};

createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  const pathname = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const filePath = normalize(join(root, pathname));

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  try {
    const body = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': types[extname(filePath)] ?? 'text/plain; charset=utf-8' });
    response.end(body);
  } catch {
    try {
      const body = await readFile(join(filePath, 'index.html'));
      response.writeHead(200, { 'Content-Type': types['.html'] });
      response.end(body);
    } catch {
      response.writeHead(404);
      response.end('Not found');
    }
  }
}).listen(4173, '127.0.0.1', () => {
  console.log('Portfolio preview running at http://127.0.0.1:4173');
});
