import { seed, act, uid } from './model.js';
export const demo = !!window.LOC_PREVIEW;
export const art = k => window.ART?.[k] || k;
export const read = (key, init) => {
  try {
    return JSON.parse(localStorage.getItem('locv3:' + key)) ?? init;
  } catch {
    return init;
  }
};
export const write = (key, v) => {
  try {
    localStorage.setItem('locv3:' + key, JSON.stringify(v));
  } catch {}
};
let mem = {},
  store;
async function cache(k, v) {
  if (!store) store = new Promise(resolve => {
    try {
      let r = indexedDB.open('loc-v3', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('items');
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  let db = await store;
  if (!db) {
    if (v !== undefined) {
      mem[k] = v;
      write(k, v);
    }
    return structuredClone(mem[k] || read(k, null));
  }
  return new Promise((resolve, reject) => {
    let tx = db.transaction('items', v === undefined ? 'readonly' : 'readwrite'),
      o = tx.objectStore('items'),
      r = v === undefined ? o.get(k) : o.put(v, k);
    tx.oncomplete = () => resolve(r.result);
    tx.onabort = () => reject(Error('Device storage full.'));
  });
}
let queue = Promise.resolve();
export async function api(op, data = {}, signal) {
  if (demo) {
    let job = queue.then(async () => {
      let db = (await cache('state')) || seed(),
        rev = db.rev;
      let res = act(db, {
        ...data,
        op
      }, 'Owner', 'Preview');
      if (db.rev !== rev) await cache('state', db);
      return structuredClone(res);
    });
    queue = job.catch(() => {});
    return job;
  }
  let r = await fetch('/api', {
    method: 'POST',signal,
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      ...data,
      op
    })
  });
  let j;
  try { j = await r.json(); } catch { throw Error('Store API returned HTTP ' + r.status + ' instead of JSON. Please retry or contact the store.'); }
  if (!r.ok) throw Error(j.error || 'Request failed (HTTP ' + r.status + ').');
  return j;
}
export async function upload(file,signal) {
  if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 1024 * 1024) throw Error('Choose a JPG, PNG or WebP up to 1 MB.');
  let decoded = await createImageBitmap(file);
  decoded.close();
  if (demo) {
    let k = '/file/' + uid() + uid();
    await cache(k, file);
    window.ART[k] = URL.createObjectURL(file);
    return k;
  }
  let r = await fetch('/upload', {
    method: 'POST',signal,
    headers: {
      'X-Loc': '1'
    },
    body: file
  });
  if (!r.ok) throw Error('Upload failed. Please retry.');
  return (await r.json()).url;
}
export async function hydrate(obj) {
  if (!demo) return;
  let keys = new Set(JSON.stringify(obj).match(/\/file\/[a-f0-9]{32}/g) || []);
  for (let k of keys) if (!window.ART[k]) {
    let f = await cache(k);
    if (f) window.ART[k] = URL.createObjectURL(f);
  }
}
export const download = (file, data, type = 'text/plain') => {
  let a = document.createElement('a');
  a.download = file;
  a.href = URL.createObjectURL(new Blob([data], {
    type
  }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
export function csv(name, items) {
  let fields = [...new Set(items.flatMap(x => Object.keys(x)))];
  let str = x => {
    let s = typeof x === 'object' ? JSON.stringify(x) : String(x ?? '');
    return '"' + (/^[=+@\-\t\r]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"';
  };
  download(name + '.csv', '\uFEFF' + [fields, ...items.map(r => fields.map(f => r[f]))].map(row => row.map(str).join(',')).join('\r\n'), 'text/csv');
}
export const clip = async v => {
  try {
    await navigator.clipboard.writeText(v);
  } catch {
    prompt('Copy this text', v);
  }
};
