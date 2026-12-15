import { test } from 'node:test';
import assert from 'node:assert/strict';
import { act, seed, options, quote, types, validLink } from '../src/model.js';
import { modules } from '../src/modules.js';
import { app } from '../start.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const item = (p, n = 1) => ({
  id: p.id,
  qty: n,
  option: options(p)[0].label,
  front: p.image
let customer = {
  name: 'Example',
  address: '123 Test',
  city: 'City',
  state: 'Punjab',
  phone: '9000000000',
  pin: '140603',
  method: 'Confirm first'
let place = (d, p = {}) => {
  let b = {
    op: 'place',
    items: [item(d.products[0])],
    ...p
  return act(d, {
    ...b,
    total: quote(d, b).total
const save = (d, key, row, role = 'Owner') => act(d, {
  op: 'save',
  key,
  rows: [row],
  rev: d.rev
}, role);
test('private fields and permissions', () => {
  assert.throws(() => save(d, 'team', {
    email: 'fake@example.com'
    op: 'settings',
    row: {
      upi: 'a@b'
  assert(!('cost' in act(d, {
  }).products[0]));
  assert(!('items' in act(d, {
    op: 'quote',
    items: [item(d.products[0])]
  })));
test('all product lines and variants', () => {
  for (let p of d.products) {
    for (let v of options(p)) {
      let x = {
        option: v.label,
        caption: 'Example',
        back: 'print4.webp',
        link: 'https://open.spotify.com/track/test',
        x: 0
      };
      let o = place(d, {
        items: [x]
      });
      assert.equal(d.orders[0].items[0].x, 0);
      assert.equal(d.orders[0].items[0].back, x.back);
      assert.equal(o.total, p.price + v.price + d.settings.fee);
  }
  assert.equal(d.contacts.length, 1);
test('coupon caps, dates, uses, free shipping and zone blocks', () => {
    name: 'SALE',
    mode: 'Percent',
    value: 25,
    cap: 30,
    limit: 1
    code: 'sale',
    items: [item(d.products[0], 3)]
  assert.equal(o.total, 717);
    code: 'sale'
    name: 'OLD',
    end: '2023-01-01'
    code: 'old'
  save(d, 'shipping', {
    name: '140',
    blocked: true
  assert.throws(() => place(d));
test('stock reservation, cancellation, restoration, duplicate lines', () => {
  p.track = true;
  p.stock = 3;
    items: [item(p, 2), item(p, 2)]
    status: 'Cancelled'
  assert.equal(p.stock, 3);
    status: 'Packed'
  assert.equal(d.orders[0].history.length, 3);
test('UPI and tracking verification', () => {
  d.settings.upi = 'user@upi';
    id: o.id,
    phone: '0000000000'
    utr: 'invalid'
  let t = act(d, {
    ...o
  assert.equal(t.payment, 'Review UTR');
  assert(!t.address);
  let o2 = place(d, {
    ...o2,
test('prices, stock, payment methods, URL and quantity validation', () => {
    items: [item(p)],
    total: 1,
    op: 'place'
  for (let x of [{
    qty: 0
    qty: 1.5
    qty: 100
    link: 'javascript:foo'
    front: '/private'
    option: 'missing'
  }]) assert.throws(() => place(d, {
    items: [{
      ...item(p),
      ...x
    }]
    method: 'COD'
  assert(validLink('https://music.youtube.com/watch?v=123'));
  assert(validLink('https://music.apple.com/in/album/track/123?i=456'));
test('contact, moderation and newsletter', () => {
    op: 'reviews',
    rating: 5,
    message: 'Thanks',
    name: 'Shopper'
  }).reviews.length, 0);
  save(d, 'reviews', {
    ...d.reviews[0],
    status: 'Published'
  }).reviews.length, 1);
test('stale changes are not applied', () => {
    op: 'save',
    key: 'faqs',
    rows: []
  }, 'Owner'));
for (let k of Object.keys(modules).filter(k => !['orders', 'log'].includes(k))) test(k + ' create, edit and delete', () => {
    n = d[k].length;
  let r = {
    name: 'Demo',
    email: 'demo@example.org',
    image: 'print1.webp',
    type: types[0],
    price: 129,
    stock: 10,
    options: 'Custom|0'
  save(d, k, r);
  assert.equal(d[k].length, n + 1);
  save(d, k, {
    ...d[k][0],
    name: 'Edited'
  assert.equal(d[k][0].name, 'Edited');
    op: 'remove',
    rev: d.rev,
    key: k,
    rows: [d[k][0]]
  }, 'Owner');
  assert.equal(d[k].length, n);
test('SQLite persistence, image bytes, account checks and API', async t => {
  let dir = fs.mkdtempSync(path.join(os.tmpdir(), 'loc-test-'));
  t.after(() => fs.rmSync(dir, {
    recursive: true,
    force: true
  let handler = app(dir, 'sample'),
    req = (b, cookie = '') => handler(new Request('http://localhost/api', {
        'Content-Type': 'application/json',
        cookie
      body: JSON.stringify(b)
    }));
  let web = await handler(new Request('http://localhost/'));
  assert((await web.text()).includes('Lord of Customs'));
  })).status, 400);
  let auth = await req({
      op: 'login',
      key: 'sample'
    }),
    cookie = auth.headers.get('set-cookie').split(';')[0];
  }, cookie)).status, 200);
  let buf = fs.readFileSync('public/print5.webp'),
    upload = await handler(new Request('http://localhost/upload', {
        'X-Loc': '1'
      body: buf
    })),
    {
      url
    } = await upload.json();
  assert.deepEqual(Buffer.from(await (await handler(new Request('http://localhost' + url))).arrayBuffer()), buf);
  let p = seed().products[0],
    order = await req({
      op: 'place',
      ...customer,
      items: [{
        front: url
      }],
      total: 308
    });
  assert.equal(order.status, 200);
  handler = app(dir, 'new');
  let track = await req({
    ...(await order.json())
  assert.equal((await track.json()).status, 'New');
  }, cookie)).status, 400);
test('HTML contains a syntactically complete application with all images', () => {
  let h = fs.readFileSync('preview/Lord-of-Customs.html', 'utf8');
  new Function(h.slice(h.indexOf('<script>') + 8, h.lastIndexOf('</script>')));
  assert.equal((h.match(/data:image\/webp;base64/g) || []).length, 102);
import {reprice} from '../src/model.js';
test('catalogue migration, single sale, full sale and restore',()=>{
 const d=seed();delete d.hitsEdition; d.products=[d.products[0],{id:'legacy',type:types[0]}]; d.orders=[{id:'old'}];
 act(d,{op:'shop'});assert.equal(d.orders[0].id,'old');
 assert.equal(d.products.filter(p=>p.type===types[0]).length,100);
 const prices=d.products.map(p=>p.price);
 const update=(rows,key,v)=>act(d,{op:'save',key:'products',rev:d.rev,rows:reprice(rows,key,v)},'Owner');
 const p=d.products.find(p=>p.type===types[0]);
 update([p],'deal',59);
 assert.equal(quote(d,{items:[item(p)]}).subtotal,59);
 update(d.products,'percent',20);
 assert.equal(quote(d,{items:[item(p)]}).subtotal,63);
 assert.equal(d.products.filter(p=>p.mrp>p.price).length,127);
 update(d.products,'restore',0);assert.deepEqual(d.products.map(p=>p.price),prices);
 for(const x of d.products)assert.equal(quote(d,{items:[item(x)]}).subtotal,x.price);
