// Render yoki oddiy server uchun. Vercel'da bu fayl ishlatilmaydi: api/ va public/ o'zi xizmat qiladi.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import config from '../api/config.js';
import order from '../api/order.js';
import setup from '../api/setup.js';
import telegram from '../api/telegram.js';
import { appUrl, setupBot } from '../lib/telegram.js';

const api = { '/api/config': config, '/api/order': order, '/api/setup': setup, '/api/telegram': telegram };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const root = join(import.meta.dirname, '..', 'public');

export const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (api[path]) return await api[path](req, res);
    const file = normalize(join(root, path === '/' ? 'index.html' : path));
    const info = file.startsWith(root + '/') && (await stat(file).catch(() => null));
    if (!info || !info.isFile()) {
      res.statusCode = 404;
      return res.end('Topilmadi');
    }
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    res.setHeader('Content-Length', info.size);
    res.setHeader('Cache-Control', /^\/(rasmlar|fonts)\//.test(path) ? 'public, max-age=604800' : 'no-cache');
    createReadStream(file).pipe(res);
  } catch (e) {
    console.error(e.message);
    if (!res.headersSent) res.statusCode = 400;
    res.end();
  }
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log('http://localhost:' + port);
  if (process.env.BOT_TOKEN && appUrl()) setupBot().then((r) => console.log('bot ulandi: @' + r.bot), (e) => console.error(e.message));
});
