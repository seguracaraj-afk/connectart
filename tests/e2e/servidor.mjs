// Servidor estático mínimo que sirve out/ bajo la misma ruta que GitHub Pages (p. ej. /connectart/).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const [port = '4173', base = '/connectart'] = process.argv.slice(2);
const root = join(process.cwd(), 'out');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8' };

createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!url.startsWith(base)) { res.writeHead(302, { location: `${base}/` }); return res.end(); }
  let file = normalize(join(root, url.slice(base.length)));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); }
  catch { file = join(root, '404.html'); res.statusCode = 404; }
  try { const body = await readFile(file); res.setHeader('content-type', types[extname(file)] || 'application/octet-stream'); res.end(body); }
  catch { res.writeHead(404); res.end('No encontrado'); }
}).listen(Number(port), () => console.log(`Sirviendo out/ en http://localhost:${port}${base}/`));
