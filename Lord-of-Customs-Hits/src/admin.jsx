import {reprice} from './model.js';
import { shortcuts, actions } from './tools.js';
import { proof } from './proof.js';
import React, { useState as state, useEffect as effect } from 'react';
import { LayoutDashboard, ShoppingBag, Printer, Undo2, ListChecks, Package, Boxes, Truck, ClipboardList, Users, Mail, Star, Send, Ticket, Radio, Copy, HelpCircle, Wallet, MapPin, Shield, History, Settings, BarChart3, Database, Search, RefreshCw, Plus, Download, Store, Menu, X, ChevronRight, CircleCheck, Check, Trash2, FileText, Layers, Lock } from 'lucide-react';
import { Layer, Brand, Icon, Upload, Mock } from './ui.jsx';
import { api, art, hydrate, clip, csv, download, demo, read, write } from './client.js';
import { uid, types, img, money, statuses, payments, today } from './model.js';
import { modules, views, prefs } from './modules.js';
let icons = [ShoppingBag, Printer, Undo2, ListChecks, Package, Boxes, Truck, ClipboardList, Users, Mail, Star, Send, Ticket, Radio, Copy, HelpCircle, Wallet, MapPin, Shield, History];
const sum = (arr, f) => arr.reduce((v, x) => v + (+f(x) || 0), 0);
const fmt = (v, k) => typeof v === 'boolean' ? v ? 'Yes' : 'No' : ['price', 'total', 'fee', 'cost', 'budget', 'amount', 'sales', 'spend', 'profit', 'subtotal', 'discount', 'valueInStock', 'ship'].includes(k) ? money(v) : String(v ?? '—');
let initial = k => Object.fromEntries(modules[k].fields.map(({
  key,
  type
}) => [key, type === 'B' ? ['active', 'custom'].includes(key) : type === 'N' ? {
  qty: 1,
  threshold: 5
}[key] || 0 : type.includes('|') ? type.split('|')[0] : key === 'date' ? today() : key === 'options' ? 'Standard|0' : '']));
function Form({
  fields,
  row,
  set,
  notify
}) {
  return <div className="formgrid">{fields.map(({
      key: k,
      type: t,
      label: l
    }) => {
      let props = {
        value: row[k] ?? '',
        onChange: e => set({
          ...row,
          [k]: t === 'B' ? e.target.checked : t === 'N' ? +e.target.value : e.target.value
        })
      };
      if (t === 'I') return <div className="full row" key={k}>{row[k] && <img className="thumb" src={art(row[k])} />}<Upload label={l} onChange={url => set({
          ...row,
          [k]: url
        })} notify={notify} />{row[k] && <Icon label="Clear image" onClick={() => set({
          ...row,
          [k]: ''
        })}><X /></Icon>}</div>;
      return <label key={k} className={t === 'A' ? 'full' : t === 'B' ? 'check' : ''}>{t === 'B' ? <><input type="checkbox" checked={!!row[k]} onChange={props.onChange} />{l}</> : <>{l}{t === 'A' ? <textarea rows={3} {...props} /> : t.includes('|') ? <select {...props}>{t.split('|').map(x => <option key={x}>{x}</option>)}</select> : <input {...props} maxLength={k === 'headline' || k === 'accent' ? 13 : 220} required={t === '!' || t === 'N'} type={{
            N: 'number',
            D: 'date',
            E: 'email'
          }[t] || 'text'} min={k === 'max' ? 1 : 0} step="any" />}</>}</label>;
    })}</div>;
}
function Table({
  rows,
  cols,
  select,
  ids,
  open,
  sort,
  fields = []
}) {
  return <div className="scroll"><table><thead><tr>{select && <th><input aria-label="Select displayed" type="checkbox" checked={!!rows.length && rows.every(r => ids.includes(r.id))} onChange={e => select(e.target.checked ? rows.map(x => x.id) : [])} /></th>}{cols.map(k => <th key={k}><button onClick={() => sort?.(k)}>{fields.find(f => f.key === k)?.label || k.replace(/[A-Z]/g, x => ' ' + x)}</button></th>)}{open && <th />}</tr></thead><tbody>{rows.map((r, i) => <tr key={r.id || i} onClick={() => open?.(r)}>{select && <td onClick={e => e.stopPropagation()}><input type="checkbox" aria-label={'Select ' + r.name} checked={ids.includes(r.id)} onChange={e => select(e.target.checked ? [...ids, r.id] : ids.filter(id => id !== r.id))} /></td>}{cols.map(k => <td key={k}>{k === 'name' && r.image && <img src={art(r.image)} className="thumb" />}<span className={['status', 'active', 'payment', 'priority'].includes(k) ? 'pill ' + String(r[k]).split(' ')[0] : ''}>{fmt(r[k], k)}</span></td>)}{open && <td><button aria-label="Open record"><ChevronRight size={18} /></button></td>}</tr>)}</tbody></table>{!rows.length && <div className="empty"><Layers /><p>No records here yet.</p></div>}</div>;
}
function Metrics({
  db,
  go
}) {
  let sales = db.orders.filter(o => o.status !== 'Cancelled'),
    paid = sales.filter(o => o.payment === 'Paid');
  return <div className="grid metrics">{[['Paid sales', money(sum(paid, o => o.total)), 'reports'], ['Open orders', sales.filter(o => !['Delivered', 'Returned'].includes(o.status)).length, 'orders'], ['Awaiting verification', db.orders.filter(views.proof[2]).length, 'proof'], ['Low stock', db.products.filter(views.stock[2]).length, 'stock']].map(([k, v, target]) => <button key={k} onClick={() => go(target)}><small>{k}</small><strong>{v}</strong></button>)}</div>;
}
export function reports(db, start = '', end = '') {
  let range = r => (!start || r.date >= start) && (!end || r.date <= end);
  let orders = db.orders.filter(range),
    good = orders.filter(r => r.status !== 'Cancelled'),
    paid = good.filter(r => r.payment === 'Paid'),
    items = paid.flatMap(o => o.items),
    cost = sum(items, i => i.cost * i.qty),
    sales = sum(paid, o => o.total),
    exp = db.expenses.filter(r => range(r) && r.payment === 'Paid'),
    spend = sum(exp, r => r.amount);
  function group(arr, f) {
    return [...new Set(arr.map(f))].map(key => [key, arr.filter(x => f(x) === key)]);
  }
  let ordersBy = (k, list = paid) => group(list, x => x[k] || 'Unspecified').map(([name, a]) => ({
    name,
    orders: a.length,
    sales: sum(a, x => x.total),
    discount: sum(a, x => x.discount),
    ship: sum(a, x => x.ship)
  })).sort((a, b) => b.sales - a.sales);
  let byItem = k => group(items, x => x[k]).map(([name, a]) => ({
    name,
    units: sum(a, x => x.qty),
    subtotal: sum(a, x => x.qty * x.unit),
    cost: sum(a, x => x.qty * x.cost)
  }));
  let stock = arr => arr.map(p => ({
    name: p.name,
    stock: p.stock,
    valueInStock: p.cost * p.stock,
    toReorder: Math.max(0, p.threshold - p.stock)
  }));
  return {
    'Summary': [{
      sales,
      orders: paid.length,
      average: money(sales / (paid.length || 1)),
      cost,
      spend,
      profit: sales - cost - spend
    }],
    'Daily sales': ordersBy('date'),
    'Top designs': byItem('name'),
    'Product lines': byItem('type'),
    'Sizes': byItem('option'),
    'SKUs': byItem('sku'),
    'Customer spend': ordersBy('phone'),
    'Repeat buyers': ordersBy('phone').filter(x => x.orders > 1),
    'Cities': ordersBy('city'),
    'States': ordersBy('state'),
    'PIN codes': ordersBy('pin'),
    'Payment methods': ordersBy('method'),
    'Coupon use': ordersBy('code', good.filter(x => x.code)),
    'Shipping': ordersBy('courier'),
    'Order stages': group(orders, o => o.status).map(([name, r]) => ({
      name,
      orders: r.length,
      amount: sum(r, x => x.total)
    })),
    'Outstanding': good.filter(o => ['Pending', 'Rejected', 'Review UTR'].includes(o.payment)).map(({
      id,
      name,
      total,
      payment
    }) => ({
      id,
      name,
      total,
      payment
    })),
    'Spending': group(exp, x => x.category).map(([name, a]) => ({
      name,
      spend: sum(a, x => x.amount)
    })),
    'Inventory': stock(db.products.filter(p => p.track)),
    'Supplies': stock(db.materials),
    'Refunds': orders.filter(o => o.payment.startsWith('Refund')).map(({
      id,
      name,
      total,
      payment
    }) => ({
      id,
      name,
      total,
      payment
    }))
  };
}
function Reports({
  db,
  selected
}) {
  let [start, a] = state(''),
    [end, b] = state(''),
    [name, c] = state(selected || 'Summary'),
    all = reports(db, start, end),
    rows = all[name];
  return <div className="stack"><div className="toolbar"><label>Report<select value={name} onChange={e => c(e.target.value)}>{Object.keys(all).map(k => <option key={k}>{k}</option>)}</select></label><label>From<input type="date" value={start} onChange={e => a(e.target.value)} /></label><label>To<input type="date" value={end} onChange={e => b(e.target.value)} /></label><button className="btn" onClick={() => csv(name, rows)} disabled={!rows.length}>Export CSV</button></div><Table rows={rows} cols={Object.keys(rows[0] || {})} /><small>Sales use paid, non-cancelled orders. Profit is an estimate after recorded product costs and paid expenses. Enter expenses separately from unit costs. Stock reports show current levels.</small></div>;
}
function OrderInfo({
  o,
  create,
  db,
  notify
}) {
  return <><div className="callout"><b>{o.id} · {money(o.total)}</b><p>{o.method} · {o.payment} {o.utr && '· UTR ' + o.utr}</p><small>{o.date} · {o.phone} · {o.email}</small><p>{o.address}, {o.city}, {o.state} {o.pin}</p>{o.message && <p>Note · {o.message}</p>}</div>
<div className="tabs noPrint"><button onClick={() => window.print()}>Print order</button><button onClick={() => {
        clip([o.name, o.address, o.city, o.state, o.pin, o.phone].join(', '));
        notify('Address copied');
      }}>Copy address</button><button onClick={() => create('returns', {
        name: o.name,
        order: o.id,
        amount: o.total
      })}>Start return</button><button onClick={() => create('expenses', {
        name: 'Delivery ' + o.id,
        order: o.id,
        category: 'Shipping'
      })}>Log cost</button></div>
{o.items.map((i, n) => <div key={n} className="line stack"><div className="row"><div className="smallpic"><Mock p={i} d={i} /></div>{i.back && <div className="smallpic"><Mock p={i} d={i} back /></div>}<div><b>{i.qty} × {i.name} · {money(i.unit * i.qty)}</b><p>{i.type} · {i.option} {i.paper}</p><small>{i.caption} {i.artist}</small><p>{i.align} {i.platform} {i.link?.includes('/search')?'· Search results':''} {i.note}</p></div></div>{i.link && <a href={i.link} target="_blank" rel="noreferrer">{i.link}</a>}<div className="tabs noPrint"><button onClick={() => proof(i).catch(() => notify("Unable to render this file."))}>Front PNG</button>{i.back && <button onClick={() => proof(i, true).catch(() => notify("Unable to render this file."))}>Back PNG</button>}<a className="under" href={art(i.front)} download={o.id + '-' + n + '-front'}>Front file</a>{i.back && <a className="under" href={art(i.back)} download={o.id + '-' + n + '-back'}>Back file</a>}<button onClick={() => download(o.id + '-' + n + '.json', JSON.stringify(i, null, 2))}>Design specs</button><button onClick={() => create('jobs', {
          order: o.id,
          name: i.name + ' · ' + i.type,
          qty: i.qty,
          image: i.front,
          internal: [i.option, i.paper, i.caption, i.artist, i.note, i.link].filter(Boolean).join(' · ')
        })}>Queue print</button></div></div>)}
<div>Products {money(o.subtotal)} · Discount {money(o.discount)} {o.code} · Shipping {money(o.ship)} · Gift {money(o.gift)} · COD {money(o.cod)}</div>
<details className="noPrint"><summary>Order history</summary>{o.history.map((h, i) => <p key={i}>{new Date(h.date).toLocaleString()} · {h.status}</p>)}</details></>;
}
export default function Admin({
  notify,
  leave,
  initialDb,
  initialScreen = "home",
  initialDraft
}) {
  let [db, set] = state(initialDb),
    [failure, fail] = state(''),
    [screen, show] = state(initialScreen),
    [filter, F] = state(''),
    [order, O] = state(''),
    [q, Q] = state(''),
    [ids, pick] = state([]),
    [draft, D] = state(initialDraft),
    [drawer, menu] = state(false),
    [limit, L] = state(40),
    [saving, wait] = state(false),
    [tab, T] = state('Storefront'),
    [cfg, C] = state(initialDb?.settings),
    [range, G] = state(''),
    [change, H] = state('');
  let activeView = views[screen] || shortcuts[screen],
    k = activeView?.[1] || screen,
    m = modules[k];
  let [finder, find] = state(false),
    [term, search] = state(''),
    [report, selectReport] = state('Summary');
  async function load() {
    try {
      let d = await api('admin');
      await hydrate(d);
      set(d);
      C(d.settings);
      fail('');
    } catch (e) {
      fail(e.message);
    }
  }
  effect(() => {
    load();
  }, []);
  function go(a) {
    menu(false);
    show(a);
    F('');
    O('');
    Q('');
    pick([]);
    D(null);
    L(40);
    G('');
    H('');
    window.scrollTo(0, 0);
  }
  async function mutate(op, key, rows, action) {
    if (saving) return;
    wait(true);
    try {
      await api(op, {
        key,
        rows,
        row: rows?.[0],
        rev: db.rev
      });
      await load();
      D(null);
      pick([]);
      notify('Changes saved.');
      action?.();
    } catch (e) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  let save = (key, rows) => mutate('save', key, rows);
  function create(key, props = {}) {
    D({
      key,
      row: {
        ...initial(key),
        ...props,
        id: undefined
      }
    });
  }
  let edit = (row, key = k) => D({
    key,
    row
  });
  let remove = (key, rows) => {
    if (confirm('Remove ' + rows.length + ' record(s)? This cannot be undone.')) mutate('remove', key, rows);
  };
  if (failure) return <div className="empty"><Lock /><h2>Store management</h2><p>{failure}</p>{!demo && <>{location.hostname !== '127.0.0.1' ? <a className="btn" target="_top" href="/signin-with-chatgpt?return_to=%2F%23admin">Sign in with ChatGPT</a> : <form className="row" onSubmit={async e => {
        e.preventDefault();
        try {
          await api('login', {
            key: e.target.key.value
          });
          load();
        } catch (e) {
          notify(e.message);
        }
      }}><input type="password" name="key" placeholder="Local server key" /><button className="btn">Unlock</button></form>}</>}<button onClick={leave}>Back to store</button></div>;
  if (!db) return <div className="empty">Loading workspace…</div>;
  let owner = db.role === 'Owner',
    groups = {
      Workspace: [['home', 'Overview', LayoutDashboard], ['reports', 'Reports', BarChart3]]
    };
  Object.entries(modules).forEach(([key, v], i) => {
    if (key === 'team' && !owner) return;
    (groups[v.group] ??= []).push([key, v.title, icons[i]]);
  });
  groups.System.push(['backup', 'Data exports', Database]);
  if (owner) groups.System.push(['settings', 'Settings', Settings]);
  let rows = m ? db[k].filter(r => (!activeView || activeView[2](r)) && (!q || JSON.stringify(Object.values(r)).toLowerCase().includes(q.toLowerCase())) && (!filter || String(r[filter.split('~')[0]]) === filter.split('~')[1]) && (!range || r.date >= range)) : [];
  if (order) rows.sort((a, b) => String(a[order.replace('-', '')] ?? '').localeCompare(String(b[order.replace('-', '')] ?? ''), 'en', {
    numeric: true
  }) * (order.startsWith('-') ? -1 : 1));
  let sel = rows.filter(a => ids.includes(a.id)),
    mkey = draft?.key,
    fields = modules[mkey]?.fields,
    r = draft?.row;
  let bulk = m?.fields.filter(f => f.type === 'B' || f.type.includes('|')) || [];
  let name = activeView?.[0] || m?.title || groups.Workspace.concat(groups.System).find(x => x[0] === screen)?.[1];
  function apply() {
    let [key, v] = change.split('~');
    if (!key) return;
    if(k==='products'&&['price','deal','percent','restore'].includes(key)){
      const value=key==='restore'?0:Number(prompt({price:'New regular price in ₹ (ends sale)',deal:'Sale price in ₹',percent:'Percentage off regular price'}[key]));
      if(key!=='restore'&&(!Number.isSafeInteger(value)||value<1||key==='percent'&&value>=100))return notify('Enter a positive whole number. Discounts must be under 100%.');
      const next=reprice(sel,key,value);
      if(next.some(r=>r.mrp&&r.price>=r.mrp))return notify('Sale must reduce every selected price.');
      if(confirm('Update '+next.length+' products? First item ₹'+sel[0].price+' → ₹'+next[0].price))return save(k,next);
      return;
    }
    let patch = {
      [key]: v === 'true' ? true : v === 'false' ? false : v
    };
    if (key === 'stock' || key === 'price') {
      let val = prompt(key === 'price' ? 'New unit price in ₹' : 'Add or subtract units');
      if (!val || !Number.isInteger(+val)) return;
      return save(k, sel.map(r => ({
        ...r,
        [key]: key === 'stock' ? r.stock + +val : +val
      })));
    }
    save(k, sel.map(r => ({
      ...r,
      ...patch
    })));
  }
  let shortcutsList = actions(owner, Object.keys(reports({
    ...db,
    orders: [],
    materials: [],
    products: [],
    expenses: []
  })));
  function launch(a) {
    find(false);
    search('');
    if (a.mode === 'csv') {
      if (!db[a.key].length) return notify('No records to export.');
      return csv(a.key, db[a.key]);
    }
    go(a.key);
    if (a.mode === 'create') create(a.key);
    if (a.mode === 'filter') F(a.value);
    if (a.mode === 'report') selectReport(a.name);
    if (a.mode === 'setting') {
      T(a.value);
      requestAnimationFrame(() => {
        let input = Array.from(document.querySelectorAll('.formgrid label')).find(el => el.textContent.trim() === a.name.slice(5))?.querySelector('input,textarea');
        input?.focus();
      });
    }
  }
  return <div className="admin"><aside className={drawer ? 'open' : ''}><div className="between"><Brand onClick={leave} /><span className="mobile"><Icon label="Close" onClick={() => menu(false)}><X /></Icon></span></div>{Object.entries(groups).map(([g, links]) => <div key={g}><small>{g}</small>{links.map(([a, l, I]) => <button key={a} className={a === k ? 'current' : ''} onClick={() => go(a)}><I />{l}{a === 'orders' && <b>{db.orders.filter(o => o.status === 'New').length}</b>}</button>)}</div>)}</aside>
<div className="workspace"><div className="between atop"><div className="row"><span className="mobile"><Icon label="Open navigation" onClick={() => menu(true)}><Menu /></Icon></span><strong>{demo ? 'Local preview' : db.role} / Admin</strong></div><div className="row"><Icon label="Find tools" onClick={() => find(true)}><Search /></Icon><Icon label="Refresh" onClick={load}><RefreshCw /></Icon><button className="btn outline" onClick={leave}><Store /> Storefront</button></div></div>
<div className="desk stack"><div className="between"><h1>{name}</h1>{m && !['orders', 'log'].includes(k) && <button className="btn blue" onClick={() => create(k)}><Plus />Add {m.one}</button>}</div>
{screen === 'home' && <>
{demo && <div className="callout">This preview saves changes on this device. Test orders stay here.</div>}
<button className="findtools" onClick={() => find(true)}><Search size={19} />Find an action, filter or report <b>{shortcutsList.length} shortcuts</b></button><Metrics {...{
            db,
            go
          }} />
<div className="tabs">{Object.entries(views).map(([a, [l, key, test]]) => <button key={a} onClick={() => go(a)}>{l} · {db[key].filter(test).length}</button>)}</div>
<div className="paper stack"><div className="between"><h3>Recent orders</h3><button className="under" onClick={() => go('orders')}>All orders</button></div>{db.orders.length ? <Table rows={db.orders.slice(0, 6)} cols={modules.orders.cols} open={o => edit(o, 'orders')} /> : <div className="empty"><ShoppingBag /><b>No orders yet</b><small>New orders will appear here with the artwork and delivery details.</small></div>}</div>
<div className="duo"><div className="paper stack"><h3>Shortcuts</h3>{['products', 'codes', 'tasks', 'expenses', 'jobs'].map(a => <button className="between line" key={a} onClick={() => create(a)}>Add {modules[a].one}<Plus size={17} /></button>)}</div><div className="paper stack"><h3>Activity</h3>{!db.log.length && <small>Saved changes will show here.</small>}{db.log.slice(0, 6).map(v => <div key={v.id}><b>{v.name}</b><br /><small>{v.actor} · {new Date(v.date).toLocaleString()}</small></div>)}</div></div></>}
{m && <>
{k === 'team' && <small>Active managers can manage customer, order and catalogue records. Site access must also be granted separately. The local server uses the owner key.</small>}
{k === 'orders' && <div className="tabs">{['orders', 'unpaid', 'proof', 'packing'].map(a => <button key={a} className={a === screen ? 'selected' : ''} onClick={() => go(a)}>{views[a]?.[0] || 'All orders'}</button>)}</div>}
<div className="toolbar"><input placeholder={'Search ' + m.title.toLowerCase()} value={q} onChange={e => {
              Q(e.target.value);
              pick([]);
            }} />{bulk.length > 0 && <select aria-label="Filter" value={filter} onChange={e => {
              F(e.target.value);
              pick([]);
            }}><option value="">All filters</option>{bulk.map(f => <optgroup key={f.key} label={f.label}>{(f.type === 'B' ? ['true', 'false'] : f.type.split('|')).map(v => <option key={v} value={f.key + '~' + v}>{f.label} · {v}</option>)}</optgroup>)}</select>}<label>Since<input type="date" value={range} onChange={e => G(e.target.value)} /></label><button className="btn outline" disabled={!rows.length} onClick={() => csv(k, sel.length ? sel : rows)}><Download />CSV</button><button className="under" onClick={() => go(screen)}>Reset</button></div>
{k==="products"&&rows.length>0&&<button className="under" onClick={()=>pick(rows.map(x=>x.id))}>Select all matching products ({rows.length})</button>}
{sel.length > 0 && <div className="toolbar callout"><b>{sel.length} selected</b>{(bulk.length > 0 || k === 'materials') && <><select value={change} onChange={e => H(e.target.value)}><option value="">Bulk update</option>{k === 'products' && <><option value="price">Set regular price</option><option value="deal">Set sale price</option><option value="percent">Sale · % off</option><option value="restore">End sale</option></>}{['products', 'materials'].includes(k) && <option value="stock">Adjust stock</option>}{bulk.map(f => <optgroup key={f.key} label={f.label}>{(f.type === 'B' ? ['true', 'false'] : f.type.split('|')).map(v => <option key={v} value={f.key + '~' + v}>{f.label} · {v}</option>)}</optgroup>)}</select><button className="btn" disabled={!change || saving} onClick={apply}>Apply</button></>}{k !== 'orders' && <button className="under" onClick={() => remove(k, sel)}>Delete</button>}<button className="under" onClick={() => pick([])}>Clear</button></div>}
<Table rows={rows.slice(0, limit)} fields={m.fields} cols={m.cols} ids={ids} select={k !== 'log' ? pick : null} sort={v => O(order === v ? '-' + v : v)} open={k !== 'log' ? a => edit(a) : null} /><small>{rows.length} records · Sort by clicking a column</small>{rows.length > limit && <button className="btn" onClick={() => L(limit + 40)}>Load more</button>}</>}
{screen === 'reports' && <Reports db={db} selected={report} key={report} />}
{screen === 'settings' && <form className="paper stack" onSubmit={e => {
          e.preventDefault();
          mutate('settings', 'settings', [cfg]);
        }}><div className="tabs">{Object.keys(prefs).map(a => <button key={a} type="button" className={tab === a ? 'selected' : ''} onClick={() => T(a)}>{a}</button>)}</div><Form fields={prefs[tab]} row={cfg} set={C} notify={notify} /><button className="btn blue" disabled={saving}>Save settings</button></form>}
{screen === 'backup' && <div className="paper stack"><h3>Export business data</h3><p>Exports include private customer information. Store them securely. Download artwork separately from individual orders.</p><button className="btn" onClick={() => download('store-' + today() + '.json', JSON.stringify(db, null, 2), 'application/json')}>Export JSON</button>{Object.entries(modules).filter(([key]) => db[key].length).map(([key, v]) => <button className="line between" key={key} onClick={() => csv(key, db[key])}>{v.title} · CSV <Download size={17} /></button>)}</div>}
</div></div>
{finder && <Layer title="Find a tool" close={() => find(false)}><div className="stack"><input autoFocus value={term} onChange={e => search(e.target.value)} placeholder="Try UTR, NFC, print, customer or stock…" />{shortcutsList.filter(a => term.toLowerCase().trim().split(/ +/).every(word => (a.group + ' ' + a.name).toLowerCase().includes(word))).map((a, i) => <button key={i} className="line between" onClick={() => launch(a)}><span>{a.name}</span><small>{a.group}</small></button>)}</div></Layer>}
{draft && <Layer title={(r.id ? 'Edit ' : 'Add ') + modules[mkey].one} close={() => D(null)} side><div className="stack">
{mkey === 'orders' && <OrderInfo {...{
          o: r,
          db,
          notify,
          create
        }} />}
{mkey === 'contacts' && <div className="callout">Orders · {db.orders.filter(o => o.phone === r.phone).length} / Paid · {money(sum(db.orders.filter(o => o.phone === r.phone && o.payment === 'Paid'), o => o.total))}</div>}
{mkey === 'codes' && <small>Redemptions · {db.orders.filter(o => o.code === r.name.toUpperCase() && o.status !== 'Cancelled').length}</small>}
<form className="stack noPrint" onSubmit={e => {
          e.preventDefault();
          save(mkey, [r]);
        }}><Form {...{
            fields,
            row: r,
            set: row => D({
              ...draft,
              row
            }),
            notify
          }} /><button className="btn blue" disabled={saving}>Save {modules[mkey].one}</button></form>
<div className="tabs noPrint">{r.id && mkey !== 'orders' && <><button onClick={() => create(mkey, {
              ...r,
              name: r.name + ' copy',
              active: false
            })}>Duplicate</button><button onClick={() => remove(mkey, [r])}>Delete</button></>}{r.message && <button onClick={() => {
            clip(r.message);
            notify('Copied');
          }}>Copy message</button>}{r.email && <a className="under" href={'mailto:' + encodeURIComponent(r.email)}>Email</a>}{r.image && <a className="under" download={r.name} href={art(r.image)}>Download file</a>}</div></div></Layer>}</div>;
}
