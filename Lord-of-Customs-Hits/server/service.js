import {googleReleases} from './google.js';
import { catalogue } from '../src/music.js';
import { act, seed, ensure, uid, validLink } from '../src/model.js';
export const json = (body, status = 200, headers = {}) => Response.json(body, {
  status,
  headers: {
    'Cache-Control': 'no-store',
    ...headers
  }
});
const asset = /^https:\/\/is[0-9]+(?:-ssl)?\.mzstatic\.com\/image\/[\w\-./%]+$/;
export async function music(term) {
  term = String(term).trim().slice(0, 240);
  let signal = AbortSignal.timeout(7000);
  if (/^https:\/\//i.test(term)) {
    ensure(validLink(term), 'Unsupported link');
    let u = new URL(term);
    if (u.hostname === 'music.apple.com') {
      let id = u.searchParams.get('i') || u.pathname.split('/').pop();
      ensure(/^\d+$/.test(id), 'Try a song title instead.');
      let r = await fetch('https://itunes.apple.com/lookup?country=in&id=' + id, {
        signal
      });
      return format((await r.json()).results);
    }
    let service = u.hostname === 'open.spotify.com' ? 'https://open.spotify.com/oembed?url=' : 'https://www.youtube.com/oembed?format=json&url=';
    if (u.hostname === 'music.youtube.com') u.hostname = 'www.youtube.com';
    let meta = await (await fetch(service + encodeURIComponent(u.href), {
      signal
    })).json();
    term = String(meta.title || '').slice(0, 120);
  }
  let r = await fetch('https://itunes.apple.com/search?media=music&country=in&limit=12&term=' + encodeURIComponent(term), {
    signal
  });
  return format((await r.json()).results);
}
function format(list) {
  return list.map(x => ({
    name: x.trackName || x.collectionName,
    artist: x.artistName,
    image: x.artworkUrl100?.replace('100x100bb', '600x600bb'),
    link: x.trackViewUrl || x.collectionViewUrl
  })).filter(x => asset.test(x.image) && validLink(x.link));
}
export function mime(data) {
  let a = new Uint8Array(data);
  if (a[0] === 255 && a[1] === 216 && a[2] === 255) return 'image/jpeg';
  if (a[0] === 137 && a[1] === 80 && a[2] === 78 && a[3] === 71) return 'image/png';
  if (a[0] === 82 && a[1] === 73 && a[2] === 70 && a[3] === 70 && a[8] === 87 && a[9] === 69 && a[10] === 66 && a[11] === 80) return 'image/webp';
  return '';
}
async function storeFile(io, data) {
  ensure(data.byteLength <= 1048576 && mime(data), 'Invalid image. Use PNG, JPG or WebP up to 1 MB.');
  let id = uid() + uid();
  await io.put(id, data, mime(data));
  return json({
    url: '/file/' + id
  });
}
export async function serve(req, io) {
  try {
    let u = new URL(req.url),
      path = u.pathname;
    if (req.method === 'GET') {
      if (/^\/file\/[a-f0-9]{32}$/.test(path)) {
        let f = await io.get(path.slice(6));
        if (!f) return new Response('Missing', {
          status: 404
        });
        return new Response(f.body, {
          headers: {
            'Content-Type': f.mime,
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'private, max-age=3600',
            'Content-Security-Policy': "default-src 'none'",
            'Cross-Origin-Resource-Policy': 'same-origin'
          }
        });
      }
      return io.static(req);
    }
    ensure(req.method === 'POST' && (!req.headers.get('origin') || req.headers.get('origin') === u.origin), 'Request origin mismatch.');
    if (path === '/upload' && req.headers.get('x-loc') === '1') {
      ensure(+req.headers.get('content-length') <= 1048576, 'File too large.');
      return await storeFile(io, await req.arrayBuffer());
    }
    ensure(path === '/api' && req.headers.get('content-type')?.startsWith('application/json'), 'Invalid request.');
    let text = await req.text();
    ensure(text.length < 512000, 'Request too large.');
    let b = JSON.parse(text);
    if(b.op==='googleMusic')return json(await googleReleases(b,io.searchKey));
    if (['findMusic','links','autofill','release','artists'].includes(b.op)) return json(await catalogue(b.op,b));
    if (b.op === 'music') return json(await music(b.term));
    if (b.op === 'cover') {
      ensure(asset.test(b.url), 'Invalid cover.');
      const urls=[...new Set([b.url,b.url.replace(/\d+x\d+bb(?=\.|$)/,'600x600bb')])];
      let data;
      for(const url of urls) {
        try {
          const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(7000)});
          if(!r.ok || Number(r.headers.get('content-length'))>1048576) { await r.body?.cancel(); continue; }
          const reader=r.body?.getReader(); if(!reader) continue;
          let chunks=[],size=0;
          while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1048576){await reader.cancel();break;}chunks.push(value);}
          if(size>1048576)continue;
          const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
          if(mime(bytes)){data=bytes.buffer;break;}
        }catch{}
      }
      ensure(data,'Could not download the official cover within 1 MB. Choose another cover or upload an image.');
      return await storeFile(io,data);
    }
    if (b.op === 'login') {
      ensure(io.login, 'Use ChatGPT sign-in.');
      return io.login(b.key);
    }
    for (let n = 0; n < 3; n++) {
      let db = (await io.read()) || seed(),
        rev = db.rev;
      let {
        role,
        who
      } = await io.identity(db);
      let result = act(db, b, role, who);
      if (db.rev === rev || (await io.save(db, rev))) return json(result);
    }
    return json({
      error: 'Another change arrived. Try again.'
    }, 409);
  } catch (e) {
    return json({
      error: e.message || 'Unable to complete the request.'
    }, 400);
  }
}
