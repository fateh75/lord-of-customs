import { serve } from './service.js';
import { ownerHash } from './owner.js';
export default {
  async fetch(req, env) {
    let email = req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
    let user = req.headers.get('oai-authenticated-user-id');
    let owner = email && user && Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email))), n => n.toString(16).padStart(2, '0')).join('') === ownerHash;
    let db = env.DB,
      store = env.BUCKET;
    return serve(req, {
      searchKey:env.SERPAPI_KEY,
      identity(d) {
        return owner ? {
          role: 'Owner',
          who: 'Owner'
        } : user && email && d.team.some(x => x.active && x.email?.toLowerCase() === email) ? {
          role: 'Manager',
          who: email
        } : {};
      },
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
      put(id, data, mime) {
        return store.put(id, data, {
          httpMetadata: {
            contentType: mime
          }
        });
      },
      async get(id) {
        let f = await store.get(id);
        return f && {
          body: f.body,
          mime: f.httpMetadata.contentType
        };
      },
      static(r) {
        return env.ASSETS.fetch(r);
      }
    });
  }
};
