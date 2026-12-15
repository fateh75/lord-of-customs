import { modules, prefs, views } from './modules.js';
import { today } from './model.js';
export const shortcuts = {
  openOrders: ['Active orders', 'orders', o => !['Cancelled', 'Returned', 'Delivered'].includes(o.status)],
  refunds: ['Refunds due', 'orders', o => o.payment === 'Refund due'],
  paidReady: ['Paid and ready for confirmation', 'orders', o => o.status === 'New' && o.payment === 'Paid'],
  late: ['Overdue shipments', 'orders', o => o.due && o.due < today() && !['Cancelled', 'Returned', 'Delivered', 'Shipped'].includes(o.status)],
  gift: ['Gift wrapping queue', 'orders', o => o.gift > 0],
  missing: ['Shipped without tracking', 'orders', o => o.status === 'Shipped' && !o.tracking],
  music: ['Orders with music links', 'orders', o => o.items.some(x => x.link)],
  nfc: ['NFC programming queue', 'orders', o => o.items.some(x => x.align?.includes('NFC')) && !['Cancelled', 'Delivered'].includes(o.status)],
  uploads: ['Orders with uploaded art', 'orders', o => o.items.some(x => [x.front, x.back].some(i => i?.startsWith('/file/')))],
  back: ['Two-sided custom covers', 'orders', o => o.items.some(x => x.back && x.front !== x.back)],
  bulk: ['Bulk orders', 'orders', o => o.items.reduce((n, i) => n + i.qty, 0) >= 5],
  overduePrint: ['Overdue print jobs', 'jobs', j => j.due && j.due < today() && j.status !== 'Ready'],
  todayPrint: ['Print jobs due today', 'jobs', j => j.due === today()],
  low: ['Materials to reorder', 'materials', v => v.stock <= v.threshold],
  zero: ['Sold out', 'products', v => v.track && v.stock === 0],
  discount: ['Products on sale', 'products', v => v.mrp > v.price],
  missingCost: ['Missing unit costs', 'products', v => !v.cost],
  follow: ['Customers due for follow-up', 'contacts', v => v.due && v.due <= today()],
  bday: ['Birthdays this month', 'contacts', v => v.birthday?.slice(5, 7) === today().slice(5, 7)],
  bad: ['Low-rated reviews', 'reviews', v => +v.rating <= 3],
  expired: ['Expired coupons', 'codes', v => v.end && v.end < today()],
  upcoming: ['Upcoming coupons', 'codes', v => v.start && v.start > today()],
  latePO: ['Purchases overdue', 'purchases', v => v.due && v.due < today() && !['Received', 'Cancelled'].includes(v.status)],
  unanswered: ['Waiting for a response', 'inbox', v => v.status !== 'Done' && v.due && v.due <= today()]
};
export function actions(owner, reportNames) {
  let out = [];
  for (let [key, m] of Object.entries(modules)) {
    if (key === 'team' && !owner) continue;
    let add = (name, mode, value) => out.push({
      key,
      name,
      mode,
      value,
      group: m.title
    });
    if (!['orders', 'log'].includes(key)) add('Add ' + m.one, 'create');
    add('Browse ' + m.title.toLowerCase(), 'go');
    add('Export ' + m.title.toLowerCase() + ' as CSV', 'csv');
    for (let {
      key: f,
      type,
      label
    } of m.fields) {
      if (type.includes('|') || type === 'B') for (let val of type === 'B' ? ['true', 'false'] : type.split('|')) add(label + ' · ' + (val === 'true' ? 'Yes' : val === 'false' ? 'No' : val), 'filter', f + '~' + val);
    }
  }
  for (let [key, [name, k]] of Object.entries({
    ...views,
    ...shortcuts
  })) out.push({
    key,
    name,
    mode: 'go',
    group: modules[k].title
  });
  for (let name of reportNames) out.push({
    key: 'reports',
    name,
    mode: 'report',
    group: 'Reports'
  });
  if (owner) for (let [tab, fields] of Object.entries(prefs)) for (let f of fields) out.push({
    key: 'settings',
    mode: 'setting',
    value: tab,
    name: 'Edit ' + f.label,
    group: 'Settings'
  });
  return out;
}
