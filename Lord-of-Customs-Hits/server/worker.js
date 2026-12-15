import { serve } from './service.js';
const enc = new TextEncoder();
const hex = bytes => Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2,'0')).join('');
async function equal(a,b) {
  const x = new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(a)));
  const y = new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(b)));
  let d=0; for(let i=0;i<x.length;i++) d |= x[i]^y[i]; return d===0;
}
async function sign(password, message) {
  const key=await crypto.subtle.importKey('raw',enc.encode(password),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',key,enc.encode(message)));
}
const cookie = (value, age) => `__Host-loc_session=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`;
const reply = (body,status=200,session) => Response.json(body,{status,headers:{'Cache-Control':'no-store',...(session?{'Set-Cookie':session}:{})}});
export default {
  async fetch(req, env) {
    const db=env.DB, password=env.ADMIN_PASSWORD;
    const u=new URL(req.url);
    const token=req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-loc_session=([^;]+)/)?.[1] || '';
    const [expires,nonce,signature]=token.split('.');
    const owner=!!(password && /^\d+$/.test(expires||'') && +expires>Date.now() && /^[a-f0-9]{32}$/.test(nonce||'') && /^[a-f0-9]{64}$/.test(signature||'') && await equal(signature,await sign(password,expires+'.'+nonce)));
    if(req.method==='POST' && u.pathname==='/logout') {
      if(req.headers.get('Origin')!==u.origin) return reply({error:'Invalid origin'},403);
      return reply({ok:true},200,cookie('',0));
    }
    if(req.method==='POST' && ['/api','/upload'].includes(u.pathname) && req.headers.get('Origin')!==u.origin) return reply({error:'Invalid origin'},403);
    return serve(req, {
      searchKey:env.SERPAPI_KEY,
      async login(key) {
        if(!password || password.length<16) return reply({error:'Admin password must be configured with at least 16 characters.'},503);
        const now=Date.now(), client=req.headers.get('CF-Connecting-IP')||'unknown';
        const r=await db.prepare('INSERT INTO login_limits(client,attempts,expires) VALUES (?,1,?) ON CONFLICT(client) DO UPDATE SET attempts=CASE WHEN expires<=? THEN 1 ELSE attempts+1 END, expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING attempts').bind(client,now+900000,now,now).first();
        if(r.attempts>5) return reply({error:'Too many attempts. Try again in 15 minutes.'},429);
        if(typeof key!=='string' || key.length>1024 || !(await equal(key,password))) return reply({error:'Incorrect password.'},401);
        const expiry=now+28800000, nonce=hex(crypto.getRandomValues(new Uint8Array(16))), message=expiry+'.'+nonce;
        return reply({ok:true},200,cookie(message+'.'+await sign(password,message),28800));
      },
      identity() {return owner?{role:'Owner',who:'Owner'}:{};},
      async read() {
        let r = await db.prepare('SELECT payload FROM shop_parts ORDER BY part').all();
        return r.results.length ? JSON.parse(r.results.map(x => x.payload).join('')) : null;
      },
      async save(d, rev) {
        let content = JSON.stringify(d),
          parts = content.match(/[\s\S]{1,19000}/gu);
        let statements = [db.prepare('INSERT INTO shop_revisions (rev) VALUES (?)').bind(rev + 1), db.prepare('DELETE FROM shop_parts'), ...parts.map((s, i) => db.prepare('INSERT INTO shop_parts(part,payload) VALUES (?,?)').bind(i, s))];
        try {
          await db.batch(statements);
          return true;
        } catch (e) {
          if (/unique/i.test(e.message)) return false;
          throw e;
        }
      },
      async put(id,data,mime) {
        if(data.byteLength>1048576) throw Error('Image exceeds 1 MB.');
        await db.prepare('INSERT INTO shop_images(id,mime,payload) VALUES (?,?,?)').bind(id,mime,Array.from(new Uint8Array(data))).run();
      },
      async get(id) {
        const f=await db.prepare('SELECT mime,payload FROM shop_images WHERE id=?').bind(id).first();
        return f && {body:new Uint8Array(f.payload),mime:f.mime};
      },
      static(r) {
        return env.ASSETS.fetch(r);
      }
    });
  }
};
