import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { seed, types, options, act } from '../src/model.js';
import { modules, views } from '../src/modules.js';
import { actions, shortcuts } from '../src/tools.js';
globalThis.window = {
  LOC_PREVIEW: true,
  ART: {}
};
globalThis.location = {
  hash: ''
};
let result = await build({
  stdin: {
    contents: "export {App} from './src/store.jsx';export {Studio} from './src/ui.jsx';export {default as Admin,reports} from './src/admin.jsx'",
    resolveDir: process.cwd()
  },
  external: ['react', 'react-dom/client'],
  platform: 'node',
  bundle: true,
  format: 'cjs',
  write: false
});
let mod = {};
new Function('module', 'require', result.outputFiles[0].text)(mod, createRequire(import.meta.url));
let {
  App,
  Studio,
  Admin,
  reports
} = mod.exports;
const db = seed();
db.role = 'Owner';
test('home and shop components render', () => {
  let html = renderToStaticMarkup(h(App));
  assert.match(html, /Customize yours/);
  assert.match(html, /Shop by category/);
  location.hash = '#shop';
  assert.match(renderToStaticMarkup(h(App)), /All products/);
});
for (let type of types) test(type + ' studio with NFC destination', () => {
  let p = db.products.find(p => p.type === type),
    html = renderToStaticMarkup(h(Studio, {
      s: db.settings,
      products: db.products,
      initial: {
        ...p,
        link: 'https://open.spotify.com/track/test',
        front: p.image,
        caption: 'Test song'
      }
    }));
  assert.match(html, /Live preview/);
  assert.match(html, /Add to cart/);
  assert.match(html, /Test song/);
});
test('all admin screens, records and reports render', () => {
  let p = db.products[0];
  act(db, {
    op: 'place',
    items: [{
      id: p.id,
      option: options(p)[0].label,
      qty: 1,
      front: p.image
    }],
    name: 'Test',
    method: 'Confirm first',
    pin: '140603',
    phone: '9999999999',
    address: 'Address',
    city: 'Chandigarh',
    state: 'Chandigarh',
    total: 308
  });
  let pages = ['home', 'settings', 'reports', 'backup', ...Object.keys(modules), ...Object.keys(views), ...Object.keys(shortcuts)];
  for (let initialScreen of pages) {
    let html = renderToStaticMarkup(h(Admin, {
      initialDb: db,
      initialScreen
    }));
    assert.match(html, /workspace/);
    if (modules[initialScreen] && initialScreen !== 'log') {
      let row = db[initialScreen][0] || {
        id: 'example',
        name: 'Test'
      };
      let panel = renderToStaticMarkup(h(Admin, {
        initialDb: db,
        initialScreen,
        initialDraft: {
          key: initialScreen,
          row
        }
      }));
      assert.match(panel, /role="dialog"/);
    }
  }
  let names = Object.keys(reports(db)),
    list = actions(true, names);
  console.log('Checked', pages.length, 'pages,', list.length, 'shortcuts,', names.length, 'reports');
  assert(list.every(a => pages.includes(a.key)));
  assert(list.length > 200);
  assert.equal(names.length, 20);
});
test('visible shop covers, separate landing page and two categories only',()=>{
 location.hash='';
 const home=renderToStaticMarkup(h(App));
 assert.match(home,/hero-products/);
 assert.doesNotMatch(home,/album magnet/i);
 location.hash='#shop';
 const shop=renderToStaticMarkup(h(App));
 assert.equal((shop.match(/class="product-cover /g)||[]).length,127);
 for(const x of db.products)assert(shop.includes('<img src="'+x.image+'"'));
 const studio=renderToStaticMarkup(h(Studio,{s:db.settings,products:db.products,initial:{id:db.products[1].id}}));
 assert.match(studio,/Snitches Get Stitches by Sidhu Moose Wala/);
 assert.doesNotMatch(shop+studio,/album magnet/i);
 assert.deepEqual(types,['Polaroids','Notebooks']);
});
test('Luxury shows its release',()=>{
 const product=db.products.find(x=>x.name==='Luxury');
 const html=renderToStaticMarkup(h(Studio,{s:db.settings,products:db.products,initial:{id:product.id,catalog:true}}));
 assert.match(html,/Luxury by Cheema Y/);
 assert.match(html,/3:14/);
 assert.doesNotMatch(html,/<div hidden/);
});
test('Mac client can upload a personal image',async t=>{
 const win=globalThis.window;
 globalThis.window={LOC_PREVIEW:false};
 globalThis.createImageBitmap=async()=>({close(){}});
 try{
  const {upload}=await import('../src/client.js?upload');
  t.mock.method(globalThis,'fetch',async (path,opt)=>{
   assert.equal(path,'/upload');
   assert.equal(opt.headers['X-Loc'],'1');
   assert.equal(opt.body.type,'image/webp');
   return Response.json({url:'/file/new'});
  });
  assert.equal(await upload(new Blob(['test'],{type:'image/webp'})),'/file/new');
 }finally{globalThis.window=win;delete globalThis.createImageBitmap}
});
