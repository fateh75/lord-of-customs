import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes } from 'node:crypto';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { serve, mime, json } from './server/service.js';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root = fileURLToPath(new URL('.', import.meta.url));
export function app(dir, admin) {
  mkdirSync(dir + '/uploads', {
    recursive: true,
    mode: 0o700
  });
  const db = new DatabaseSync(dir + '/store.sqlite');
  db.exec('CREATE TABLE IF NOT EXISTS store (id INTEGER PRIMARY KEY, rev INTEGER, content TEXT)');
  db.prepare('INSERT OR IGNORE INTO store VALUES(1,0,NULL)').run();
  const sessions = new Map();
  return async req => {
    let token = req.headers.get('cookie')?.match(/(?:^|; *)locsession=([a-f0-9]+)/)?.[1];
    return serve(req, {
      searchKey:process.env.SERPAPI_KEY,
      identity() {
        return sessions.get(token) > Date.now() ? {
          role: 'Owner',
          who: 'Owner'
        } : {};
      },
      login(key) {
        if (!admin || key !== admin) return json({
          error: 'Check the local server key.'
        }, 403);
        let t = randomBytes(32).toString('hex');
        sessions.set(t, Date.now() + 28800000);
        return json({
          ok: true
        }, 200, {
          'Set-Cookie': 'locsession=' + t + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800'
        });
      },
      read() {
        return JSON.parse(db.prepare('SELECT content FROM store WHERE id=1').get().content);
      },
      save(obj, rev) {
        return db.prepare('UPDATE store SET content=?,rev=? WHERE id=1 AND rev=?').run(JSON.stringify(obj), obj.rev, rev).changes === 1;
      },
      put(id, data) {
        writeFileSync(dir + '/uploads/' + id, new Uint8Array(data), {
          mode: 0o600,
          flag: 'wx'
        });
      },
      get(id) {
        let p = dir + '/uploads/' + id;
        if (existsSync(p)) {
          let body = readFileSync(p);
          return {
            body,
            mime: mime(body)
          };
        }
      },
      static(r) {
        let p = new URL(r.url).pathname;
        if (p === '/') p = '/index.html';
        if (!/^\/(index\.html|(?:print(?:[1-9]|1[0-9])|h[a-f0-9]{4}|n[0-9]{1,2}|ghostface|snitches|lastride|moosetape)\.webp)$/.test(p)) return new Response('Not found', {
          status: 404
        });
        let html = p.endsWith('html');
        return new Response(readFileSync(root + 'dist/client' + p), {
          headers: {
            'Content-Type': html ? 'text/html; charset=utf-8' : 'image/webp',
            'Cache-Control': html ? 'no-cache' : 'public, max-age=86400',
            'Referrer-Policy': 'no-referrer',
            'X-Frame-Options': 'DENY',
            'X-Content-Type-Options': 'nosniff'
          }
        });
      }
    });
  };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let port = Number(process.env.PORT || 4173),
    key = process.env.LOC_ADMIN_KEY || randomBytes(18).toString('base64url');
  let handler = app(root + 'data', key),
    base = 'http://127.0.0.1:' + port;
  let rate = new Map();
  createServer(async (req, res) => {
    try {
      let now = Date.now(),
        ip = req.socket.remoteAddress;
      let slot = rate.get(ip);
      if (!slot || slot.until < now) {
        slot = {
          n: 0,
          until: now + 60000
        };
        rate.set(ip, slot);
      }
      if (req.method === 'POST' && ++slot.n > 150) {
        res.writeHead(429);
        res.end('Slow down');
        return;
      }
      let buf = [],
        len = 0;
      for await (let chunk of req) {
        len += chunk.length;
        if (len > 8388608) throw Error('Too large');
        buf.push(chunk);
      }
      let r = await handler(new Request(base + req.url, {
        method: req.method,
        headers: req.headers,
        body: buf.length ? Buffer.concat(buf) : undefined
      }));
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(Buffer.from(await r.arrayBuffer()));
    } catch {
      res.writeHead(400);
      res.end('Bad request');
    }
  }).listen(port, '127.0.0.1', () => {
    console.log('Lord of Customs · ' + base + '\nAdmin panel · ' + base + '/#admin');
    if (!process.env.LOC_ADMIN_KEY) console.log('Owner key for this session (keep private) · ' + key);
  });
}
