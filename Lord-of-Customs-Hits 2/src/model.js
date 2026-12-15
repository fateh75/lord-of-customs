import {hits} from './hits.js';
import {platform,artwork} from './music.js';
export const types = ['Polaroids', 'Notebooks'];
export const singular = ['Polaroid', 'Notebook'];
export const statuses = ['New', 'Confirmed', 'Design review', 'Printing', 'Packed', 'Shipped', 'Delivered', 'On hold', 'Cancelled', 'Returned'];
export const payments = ['Pending', 'Review UTR', 'Paid', 'Rejected', 'Refund due', 'Refunded'];
export const money = n => '₹' + Number(n || 0).toLocaleString('en-IN', {
  maximumFractionDigits: 2
});
export const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), n => n.toString(16).padStart(2, '0')).join('');
export const today = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export const img = n => 'print' + n + '.webp';
export const title = ['','Cheema Y • On repeat','Abhishek • 4','Mr. Abhishek Sharma','Karan Aujla • Live','Aujla Szn 1','Aujla Szn • Midnight','Diljit Dosanjh','Karan Aujla • For a Reason','Nirvair Pannu','Aujla • Lyrics','Aujla • Monochrome','Arjan Dhillon • Night Out','295','Cheema Y • Collage','Cheema Y • Anyway','Arjan Dhillon • Chobar','Arjan Dhillon • Raah Warga','A for Arjan','The Last Ride'];
export function seed() {
  let products = [];
  for (const [idx, num] of [[1,8],[0,5],[0,13],[1,7],[0,19],[1,2],[1,3],[0,4],[1,6],[1,9],[1,10],[0,11],[1,12],[1,14],[0,15],[1,16],[1,17],[0,18],[1,1]]) {
    let type = types[idx];
    products.push({
      id: 'LC' + idx + num,
      name: title[num],
      sku: 'LOC-' + idx + num,
      type,
      theme: ['','Cheema Y','Cricket','Cricket','Karan Aujla','Karan Aujla','Karan Aujla','Diljit Dosanjh','Karan Aujla','Nirvair Pannu','Karan Aujla','Karan Aujla','Arjan Dhillon','Sidhu Moose Wala','Cheema Y','Cheema Y','Arjan Dhillon','Arjan Dhillon','Arjan Dhillon','Sidhu Moose Wala'][num],
      image: img(num),
      price: [79, 249][idx],
      cost: 0,
      mrp: 0,
      stock: 0,
      threshold: 5,
      track: false,
      active: true,
      featured: products.length < 4,
      custom: true,
      rank: products.length,
      description: ['A white-bordered print with space for a photo, a title and a little note.', 'Make both covers your own. Pick your artwork, add a name and choose your pages.'][idx],
      options: ['Classic 3 × 4 in|0,Large 4 × 5 in|40', 'A4 · 160 pages|0,A4 · 200 pages|50'][idx]
    });
  }
  const [book,print]=products;
  products=products.map((p,i)=>({...book,id:'LC1'+p.image.slice(5,-5),sku:'LOC-1'+p.image.slice(5,-5),name:p.name,theme:p.theme,image:p.image,rank:110+i,featured:i===0}));
  for(const [n,name,theme] of [[4,'Midnight blue','Collage'],[5,'The Simpsons','Illustration'],[7,'Rewind','Music'],[8,'Sidhu • Red edition','Sidhu Moose Wala'],[9,'Cheema Y • Playlist','Cheema Y'],[13,'Karan • Fan edit','Karan Aujla'],[17,'Heart collage','Collage'],[18,'Moosetape','Sidhu Moose Wala']])
    products.push({...book,id:'NB'+n,sku:'NB-'+n,image:'n'+n+'.webp',name,theme,rank:100+n/20,featured:n===8});
  products.splice(1,0,...hits.map((r,i)=>({...print,name:r.name,theme:r.artist,image:r.image,id:'H'+i,sku:'H-'+i,hit:i,featured:i<3,rank:i,description:'A music Polaroid with cover art, track details and your choice of NFC destination.'})));
  return {
    rev: 0, hitsEdition:true,
    products,
    orders: [],
    contacts: [],
    codes: [],
    suppliers: [],
    purchases: [],
    materials: [],
    expenses: [],
    returns: [],
    jobs: [],
    tasks: [],
    inbox: [],
    reviews: [],
    subscribers: [],
    team: [],
    campaigns: [],
    log: [],
    templates: [],
    shipping: [],
    faqs: [{
      id: '1',
      name: 'Can I print my own photo?',
      answer: 'Yes. Choose Customize, pick a product and upload a JPG, PNG or WebP. Check the crop in the preview before adding it to your bag.',
      active: true
    }, {
      id: '2',
      name: 'How do music links work?',
      answer: 'Choose your music app and check the NFC destination. Paste a direct link for a specific song or album. If only a search is available, the tag opens those results. Photo designs can include a printed QR code.',
      active: true
    }, {
      id: '3',
      name: 'Can I customize both notebook covers?',
      answer: 'Yes. Switch between Front and Back in the studio to choose different artwork for each side.',
      active: true
    }],
    settings: {
      artists: 'Karan Aujla,Arjan Dhillon,Cheema Y,Diljit Dosanjh,The Weeknd',
      brand: 'Lord of Customs',
      announcement: 'Free shipping on orders above ₹499',
      instagram: 'lord_of_customs09',
      headline: 'Your music.',
      accent: 'Your way.',
      subtitle: 'Turn your favourite albums and photos into custom Polaroids and notebooks.',
      fee: 59,
      free: 499,
      upi: '',
      payee: 'Lord of Customs',
      open: true,
      manual: true,
      cod: false,
      codFee: 0,
      min: 0,
      max: 50,
      studio: true,
      showFaq: true,
      showReviews: true,
      newsletter: true,
      story: 'Lord of Customs started with a simple idea. Your notebook should feel as personal as your playlist. We make custom notebook covers and Polaroids for the music, cars and moments you keep coming back to.',
      support: '',
      shippingText: 'We confirm your design and dispatch estimate after you order.',
      policy: 'For changes or order issues, contact us on Instagram with your order number.',
      privacy: 'We use your contact details and artwork to prepare and deliver your order. Contact us to request removal.',
      codeText: '',
      giftFee: 30,
      gift: true,
      offer: '',
      delay: 3
    }
  };
}
export const options = p => String(p?.options || 'Standard').split(',').filter(x => x.trim()).map(x => {
  let [label, price] = x.split('|');
  return {
    label: label.trim(),
    price: Math.max(0, +price || 0)
  };
});
export const validLink = s => !s || /^https:\/\/(open\.spotify\.com|spotify\.link|music\.apple\.com|music\.youtube\.com|youtu\.be|www\.youtube\.com|youtube\.com)\/[\w\-./?=%&#_+~:]+$/i.test(s);
export const ensure = (ok, msg) => {
  if (!ok) throw Error(msg);
};
const cut = (s, l = 200) => String(s ?? '').trim().slice(0, l);
export const available = p => p.active && (!p.track || p.stock > 0);
export function quote(db, b, validate = false) {
  let s = db.settings,
    total = 0,
    counts = {},
    items = [];
  ensure(Array.isArray(b.items) && b.items.length && b.items.length <= 50, 'Check your bag.');
  for (let x of b.items) {
    let p = db.products.find(v => v.id === x.id && v.active && types.includes(v.type));
    ensure(p, 'A design in your bag is no longer available.');
    let o = options(p).find(o => o.label === x.option);
    ensure(o, 'Choose an available size for ' + p.name);
    ensure(Number.isInteger(x.qty) && x.qty > 0 && x.qty <= s.max, 'Check quantity for ' + p.name);
    counts[p.id] = (counts[p.id] || 0) + x.qty;
    ensure(!p.track || counts[p.id] <= p.stock, 'Only ' + p.stock + ' left for ' + p.name);
    let unit = +p.price + o.price;
    let d = {};
    for (let k of ['front', 'back', 'caption', 'artist', 'link', 'color', 'paper', 'note', 'font', 'frame', 'filter', 'align']) d[k] = cut(x[k], k === 'link' ? 450 : k === 'front'?1000:200);
    if (!d.front) d.front = p.image;
    ensure(validLink(d.link), 'Use a Spotify, Apple Music or YouTube link.');
    ensure([d.front, d.back].every(i => !i || (typeof window!=='undefined'&&window.LOC_PREVIEW&&artwork.test(i)) || /^(?:print(?:[1-9]|1[0-9])|h[a-f0-9]{4}|n[0-9]{1,2}|ghostface|snitches|lastride|moosetape)\.webp$|^\/file\/[a-f0-9]{32}$/.test(i)), 'Please upload your image again.');
    if (x.layout === 'album') {
      ensure(d.artist && d.caption && d.link && platform(d.link) === x.platform, 'Check artist, title and NFC destination.');
      ensure(/^#[0-9a-f]{6}$/i.test(d.frame), 'Choose a background colour.');
      Object.assign(d,{layout:'album',manualCover:!!x.manualCover,align:'NFC only',platform:x.platform,
        tracks:Array.isArray(x.tracks)?x.tracks.slice(0,100).map(v=>cut(v,120)):[],
        label:cut(x.label,120),date:cut(x.date,45),runtime:cut(x.runtime,45)});
    }
    if (!p.custom || !s.studio) {
      d = {
        front: p.image,
        back: p.type === types[1] ? p.image : '',
        paper: d.paper
      };
    }
    for (let k of ['zoom', 'backZoom', 'x', 'y', 'backX', 'backY']) d[k] = Math.min(k.endsWith('oom') ? 200 : 100, Math.max(k.endsWith('oom') ? 100 : 0, Number(x[k] ?? (k.endsWith('oom') ? 100 : 50))));
    items.push({
      ...d,
      name: p.name,
      id: p.id,
      sku: p.sku,
      type: p.type,
      cost: p.cost,
      qty: x.qty,
      option: o.label,
      unit
    });
    total += unit * x.qty;
  }
  let code = cut(b.code, 30).toUpperCase(),
    discount = 0;
  let rule = db.shipping.find(r => r.active && b.pin?.startsWith(r.name));
  if (validate) ensure(s.open && total >= s.min, s.open ? 'Minimum subtotal is ' + money(s.min) : 'Ordering is paused.');
  if (validate) ensure(!rule?.blocked, 'This PIN code is outside our delivery area.');
  let ship = +(rule?.fee ?? s.fee),
    free = +(rule?.free ?? s.free);
  if (free && total >= free) ship = 0;
  if (code) {
    let c = db.codes.find(c => c.name.toUpperCase() === code && c.active);
    ensure(c && (!c.start || c.start <= today()) && (!c.end || c.end >= today()) && (!c.limit || db.orders.filter(o => o.code === code && o.status !== 'Cancelled').length < c.limit), 'This code is unavailable.');
    ensure(!c.min || total >= c.min, 'Code needs a subtotal of ' + money(c.min));
    if (c.mode === 'Free shipping') ship = 0;else discount = Math.min(total, Math.round(c.mode === 'Percent' ? total * c.value / 100 : +c.value), +c.cap || total);
  }
  let gift = b.gift && s.gift ? +s.giftFee : 0,
    cod = b.method === 'COD' && s.cod ? +s.codFee : 0;
  return {
    items,
    subtotal: total,
    code,
    discount,
    ship,
    gift,
    cod,
    total: total - discount + ship + gift + cod
  };
}
export function storefront(db) {
  return {
    settings: db.settings,
    products: db.products.filter(p => p.active && types.includes(p.type)).map(({
      cost,
      supplier,
      internal,
      ...p
    }) => p),
    faqs: db.faqs.filter(x => x.active),
    reviews: db.reviews.filter(x => x.status === 'Published').map(({
      name,
      rating,
      message,
      product
    }) => ({
      name,
      rating,
      message,
      product
    }))
  };
}
export function adjust(db, o, sign) {
  for (let item of o.items) {
    let p = db.products.find(v => v.id === item.id);
    if (p?.track) {
      ensure(p.stock + sign * item.qty >= 0, 'Insufficient stock for ' + p.name);
      p.stock += sign * item.qty;
    }
  }
}
export const collections = ['products', 'orders', 'contacts', 'codes', 'suppliers', 'purchases', 'materials', 'expenses', 'returns', 'jobs', 'tasks', 'inbox', 'reviews', 'subscribers', 'team', 'campaigns', 'templates', 'shipping', 'faqs'];
export function act(db, b, role = '', who = 'Guest') {
  if(!db.hitsEdition){
    const fresh=seed().products;
    db.products=db.products.filter(p=>p.type!==types[0]);
    db.products.push(...fresh.filter(p=>!db.products.some(x=>x.id===p.id)));
    db.hitsEdition=true;
  }
  // Retain the original product IDs on existing stores so historical orders still resolve.
  for(const p of db.products){
    if(p.type==='Album magnets'){
      const target=seed().products.find(row=>row.image===p.image);
      if(target)Object.assign(p,{type:target.type,price:target.price,options:target.options,description:target.description});
      else p.active=false;
    }
  }
  for(const k of ['story','subtitle'])if(db.settings[k]?.includes(' and album magnets'))db.settings[k]=db.settings[k].replace(' and album magnets','').replace('Polaroids, notebooks','Polaroids and notebooks').replace('covers, photo prints','covers and photo prints');
  let s = db.settings,
    now = new Date().toISOString(),
    id = uid(),
    res = {},
    desc = '',
    owner = role === 'Owner',
    admin = owner || role === 'Manager';
  let order = () => {
    let o = db.orders.find(o => o.id === cut(b.id).toUpperCase() && o.phone === cut(b.phone));
    ensure(o, 'Check your order number and phone.');
    return o;
  };
  if (b.op === 'shop') return storefront(db);
  if (b.op === 'quote') {
    let {
      items,
      ...publicQuote
    } = quote(db, b);
    return publicQuote;
  }
  if (b.op === 'track') {
    let {
      id,
      status,
      payment,
      total,
      courier,
      tracking,
      history,
      date,
      method,
      publicNote
    } = order();
    return {
      id,
      status,
      payment,
      total,
      courier,
      tracking,
      history,
      date,
      method,
      publicNote
    };
  }
  if (b.op === 'utr') {
    let o = order();
    ensure(o.method === 'UPI' && ['Pending', 'Rejected'].includes(o.payment) && o.status !== 'Cancelled', 'Payment reference cannot be changed.');
    ensure(/^\d{12}$/.test(b.utr) && !db.orders.some(x => x.utr === b.utr), 'Enter a unique 12-digit UPI reference.');
    o.utr = b.utr;
    o.payment = 'Review UTR';
    desc = 'Reference submitted for ' + o.id;
  } else if (b.op === 'place') {
    let q = quote(db, b, true);
    ensure(typeof b.phone === 'string' && typeof b.pin === 'string', 'Check phone and PIN.');
    ensure(q.total === b.total, 'Price changed. Recheck the order summary.');
    ensure(/^\d{6}$/.test(b.pin) && /^[6-9]\d{9}$/.test(b.phone) && cut(b.name) && cut(b.address) && cut(b.city) && cut(b.state), 'Check the delivery details.');
    ensure(s.upi && b.method === 'UPI' || s.cod && b.method === 'COD' || s.manual && b.method === 'Confirm first', 'Select a payment option.');
    let o = {
      ...q,
      id: 'LOC-' + id.slice(0, 10).toUpperCase(),
      date: today(),
      created: now,
      name: cut(b.name),
      phone: b.phone,
      pin: b.pin,
      address: cut(b.address, 500),
      email: cut(b.email),
      state: cut(b.state),
      city: cut(b.city),
      message: cut(b.message),
      method: b.method,
      status: 'New',
      payment: 'Pending',
      history: [{
        date: now,
        status: 'New'
      }],
      priority: 'Normal'
    };
    adjust(db, o, -1);
    db.orders.unshift(o);
    if (!db.contacts.some(x => x.phone === o.phone)) db.contacts.unshift({
      id,
      name: o.name,
      phone: o.phone,
      email: o.email,
      city: o.city,
      address: o.address,
      state: o.state,
      pin: o.pin,
      tag: 'Customer',
      date: today()
    });
    desc = 'New order ' + o.id;
    res = {
      id: o.id,
      total: o.total,
      phone: o.phone,
      method: o.method
    };
  } else if (['inbox', 'reviews', 'subscribers'].includes(b.op)) {
    ensure(cut(b.email).includes('@') || b.op === 'reviews', 'Add a valid email.');
    if (b.op !== 'subscribers') ensure(cut(b.name) && cut(b.message), 'Add your name and message.');
    if (b.op === 'subscribers') ensure(!db.subscribers.some(r => r.email === cut(b.email)), 'Already subscribed.');
    db[b.op].unshift({
      id,
      date: today(),
      name: cut(b.name) || cut(b.email),
      email: cut(b.email),
      product: cut(b.product),
      rating: Math.max(1, Math.min(5, +b.rating || 5)),
      message: cut(b.message, 1000),
      status: 'New',
      active: true
    });
    desc = 'New submission · ' + b.op;
  } else {
    ensure(admin, 'Admin sign-in required.');
    if (b.op === 'admin') return {
      ...db,
      team: owner ? db.team : [],
      role
    };
    ensure(b.rev === db.rev, 'New changes arrived. Refresh the workspace and try again.');
    if (b.op === 'settings') {
      ensure(owner, 'Owner access required.');
      let next = {
        ...s,
        ...b.row
      };
      ensure(!next.upi || /^[\w.-]+@[\w.-]+$/.test(next.upi), 'Check the UPI ID.');
      ensure(!next.open || next.manual || next.cod || next.upi, 'Enable a payment method before opening.');
      ensure(next.max >= 1 && next.max <= 500 && Number.isInteger(next.max), "Set a whole-number quantity from 1 to 500.");
      db.settings = next;
      desc = 'Updated store settings';
    } else {
      let k = b.key;
      ensure(collections.includes(k) && (k !== 'team' || owner), 'Access denied.');
      ensure(['save', 'remove'].includes(b.op), 'Invalid action.');
      for (let row of b.rows) {
        let old = db[k].find(x => x.id === row.id);
        if (b.op === 'remove') {
          ensure(k !== 'orders', 'Cancel orders to keep the history.');
          db[k] = db[k].filter(x => x.id !== row.id);
          continue;
        }
        let r = {
          date: today(),
          ...old,
          ...row,
          id: old?.id || uid()
        };
        if (k === 'orders') {
          ensure(old && statuses.includes(r.status) && payments.includes(r.payment), 'Invalid order.');
          r = {
            ...old,
            ...Object.fromEntries(['status', 'priority', 'tracking', 'courier', 'payment', 'internal', 'publicNote', 'due', 'assignee', 'name', 'address', 'state', 'city', 'pin', 'phone', 'email'].map(x => [x, r[x] ?? '']))
          };
          if (old.status !== r.status) {
            if (old.status === 'Cancelled') adjust(db, old, -1);
            if (r.status === 'Cancelled') adjust(db, old, 1);
            r.history = [...old.history, {
              date: now,
              status: r.status
            }];
          }
        }
        if (k === 'products') ensure(types.includes(r.type) && r.name && r.image && r.price >= 0 && options(r).length && r.stock >= 0, 'Check name, cover, variants, price and stock.');
        if (k === 'team') ensure(r.email?.includes('@'), 'Enter a valid sign-in email.');
        if (k === 'codes') ensure(!db.codes.some(x => x.id !== r.id && x.name.toUpperCase() === r.name.toUpperCase()), 'Code already exists.');
        if (old) Object.assign(old, r);else db[k].unshift(r);
      }
      desc = (b.op === 'save' ? 'Saved ' : 'Removed ') + b.rows.length + ' · ' + k + ' · ' + (b.rows[0]?.name || b.rows[0]?.id || '');
    }
  }
  db.rev++;
  db.log.unshift({
    id: uid(),
    date: now,
    name: desc,
    actor: admin ? who : 'Storefront'
  });
  db.log = db.log.slice(0, 500);
  return res;
}

export function reprice(sel,key,value){
      return sel.map(r=>{
        const base=Math.max(+r.price,+r.mrp||0);
        if(key==='restore'||key==='price')return {...r,mrp:0,price:value||base};
        return {...r,mrp:base,price:key==='deal'?value:Math.max(1,Math.round(base*(100-value)/100))};
      });
}
