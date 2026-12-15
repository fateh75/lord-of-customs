import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Heart, Search, ShoppingBag, UserRound, ChevronDown, ChevronRight, ChevronLeft, Sparkles, Menu, Instagram, Truck, Package, PenLine, X, Trash2, Check, Music2, Camera, WandSparkles, LockKeyhole } from 'lucide-react';
import { Brand, Icon, Layer, Mock, Catalog, Studio, Qty, QR } from './ui.jsx';
import { api, art, read, write, hydrate, demo, clip } from './client.js';
import { seed, storefront, money, types, img, options, available, uid } from './model.js';
import Admin from './admin.jsx';
const slides = [['', '', 0], ['Your photos.', 'On repeat.', 0], ['Your notes.', 'Your rules.', 1]];
function Hero({
  s,
  shop,
  design
}) {
  let [i, go] = useState(0);
  return <section className={'hero slide' + i}><div className="noise" /><div className="bound hero-inner">
<div className="hero-copy" key={i}><h1>{slides[i][0] || s.headline}<br /><em>{slides[i][1] || s.accent}</em></h1><p>{[s.subtitle, 'Give your camera roll a place on your wall. Add a caption or a song to each print.', 'Create a notebook with custom front and back covers, your name and your favourite artwork.'][i]}</p>
<div className="row actions"><button className="btn yellow" onClick={() => design(types[slides[i][2]])}><WandSparkles />Customize yours</button><button className="btn ghost" onClick={() => shop(i ? types[slides[i][2]] : 'All')}>Shop {i === 1 ? 'Polaroids' : i === 2 ? 'notebooks' : 'all'}</button></div></div>
<div className="artwork"><div className="halftone" /><div className="orbit" /><div key={i} className="hero-products">
 {[[7,8,13],[19,13,5],[2,7,16]][i].map((n,j)=><div key={n} className={'hero-item item-'+j}><Mock p={{type:types[i===1||(i===0&&j===2)?0:1], image:img(n),name:'Lord of Customs artwork'}} d={i===1||(i===0&&j===2)?{caption:({19:'The Last Ride',13:'295',5:'Aujla Szn 1'})[n],artist:n===5?'Karan Aujla':'Sidhu Moose Wala'}:{}}/></div>)}
 </div><svg className="doodle" viewBox="0 0 700 490" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M55 58L23 39M72 43L64 13M45 78L10 77M624 413l26 4m-32 12 15 18m-34-11 3 23" stroke="#ffdf30" strokeWidth="7" /><path d="M634 30Q634 66 667 65Q635 71 635 104Q630 72 602 70Q631 64 634 30ZM684 85q0 17 14 16-15 4-14 20-4-17-17-18 17-4 17-18ZM28 231q2 28 23 29-24 4-23 31-3-26-26-27 24-5 26-33Z" fill="#fff" stroke="#fff" strokeWidth="2" /></svg></div>
<div className="slider">{slides.map((_, n) => <button key={n} aria-label={'Slide ' + (n + 1)} className={i === n ? 'current' : ''} onClick={() => go(n)} />)}</div><div className="controls"><Icon label="Previous slide" onClick={() => go((i + 2) % 3)}><ChevronLeft /></Icon><Icon label="Next slide" onClick={() => go((i + 1) % 3)}><ChevronRight /></Icon></div></div></section>;
}
function Categories({
  shop
}) {
  return <div className="category-grid">{types.map((t, i) => <button className={'cat cat' + i} key={t} onClick={() => shop(t)}><h3>{t}</h3><span>Shop now</span><div className="samples">{[[19,13],[8,7]][i].map((n, j) => <div key={n}><Mock p={{
            type: t,
            image: img(n)
          }} d={!i ? {
            caption: j ? '295' : 'The Last Ride',
            artist: 'Sidhu Moose Wala'
          } : {}} /></div>)}</div></button>)}</div>;
}
function Contact({
  kind,
  notify,
  close,
  products
}) {
  return <form className="stack" onSubmit={async e => {
    e.preventDefault();
    try {
      await api(kind, Object.fromEntries(new FormData(e.currentTarget)));
      close();
      notify(kind === 'reviews' ? 'Review sent for moderation.' : 'We received your message.');
    } catch (e) {
      notify(e.message);
    }
  }}><label>Name<input required name="name" /></label><label>Email<input name="email" required type="email" /></label>{kind === 'reviews' && <div className="duo"><label>Product<select name="product">{products.map(p => <option key={p.id}>{p.name} · {p.type}</option>)}</select></label><label>Rating<select name="rating">{[5, 4, 3, 2, 1].map(n => <option key={n}>{n}</option>)}</select></label></div>}<label>Message<textarea name="message" required rows="4" maxLength="900" /></label><button className="btn">Submit</button></form>;
}
function Delivery({
  s,
  items,
  code,
  done,
  notify,
  back
}) {
  let [q, set] = useState(null),
    [pin, change] = useState(''),
    [method, pay] = useState(s.upi ? 'UPI' : s.manual ? 'Confirm first' : 'COD'),
    [gift, wrap] = useState(false),
    [pending, wait] = useState(false),
    [err, error] = useState('');
  useEffect(() => {
    let alive = true;
    set(null);
    api('quote', {
      items,
      code,
      pin,
      method,
      gift
    }).then(v => {
      if (alive) {
        set(v);
        error('');
      }
    }).catch(e => {
      if (alive) error(e.message);
    });
    return () => {
      alive = false;
    };
  }, [pin, method, gift]);
  async function submit(e) {
    e.preventDefault();
    wait(true);
    try {
      let data = Object.fromEntries(new FormData(e.currentTarget));
      let o = await api('place', {
        ...data,
        items,
        code,
        pin,
        method,
        gift,
        total: q.total
      });
      done(o);
    } catch (e) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  return <form className="stack" onSubmit={submit}><button className="under" type="button" onClick={back}>Edit bag</button>{demo && <small>Local preview only. Use sample details. No order or payment will be sent.</small>}
{[['name', 'Full name', 'phone', 'Mobile number'], ['email', 'Email', 'pin', 'PIN code'], ['address', 'Delivery address'], ['city', 'City', 'state', 'State'], ['message', 'Order note or gift message (optional)']].map(([k, l, k2, l2]) => <div key={k} className={k2 ? 'duo' : ''}><label>{l}<input type={k === 'email' ? 'email' : 'text'} name={k} required={k !== 'message'} /></label>{k2 && <label>{l2}<input name={k2} required pattern={k2 === 'phone' ? '[6-9][0-9]{9}' : k2 === 'pin' ? '[0-9]{6}' : undefined} maxLength={k2 === 'pin' ? 6 : k2 === 'phone' ? 10 : 80} onChange={e => k2 === 'pin' && change(e.target.value)} /></label>}</div>)}
{s.gift && <label className="check"><input type="checkbox" checked={gift} onChange={e => wrap(e.target.checked)} />Gift wrap · {money(s.giftFee)}</label>}
<label>Payment<select value={method} onChange={e => pay(e.target.value)}>{s.upi && <option>UPI</option>}{s.manual && <option value="Confirm first">Confirm with the studio before paying</option>}{s.cod && <option value="COD">Cash on delivery</option>}</select></label>
<p className="fine">{s.shippingText}</p>{q && <Totals q={q} />}<small>{err || s.privacy}</small><button className="btn blue" disabled={!q || pending || !s.open}>{!s.open ? 'Orders paused' : pending ? 'Submitting…' : demo ? 'Place test order' : 'Place order'}</button></form>;
}
function Totals({
  q
}) {
  return <div className="totals">{[['Subtotal', q.subtotal], ['Discount', -q.discount], ['Shipping', q.ship], ['Gift wrap', q.gift], ['COD fee', q.cod], ['Total', q.total]].map(([k, n]) => !!n || ['Shipping', 'Total'].includes(k) ? <div className="between" key={k}>{k}<span>{money(n)}</span></div> : null)}</div>;
}
function Track({
  receipt,
  orders,
  notify,
  s
}) {
  let [o, set] = useState(receipt),
    [phone, num] = useState(receipt?.phone),
    [id, change] = useState('');
  async function lookup(id, phone) {
    try {
      set(await api('track', {
        id,
        phone
      }));
      num(phone);
    } catch (e) {
      notify(e.message);
    }
  }
  let link = 'upi://pay?pa=' + encodeURIComponent(s.upi) + '&pn=' + encodeURIComponent(s.payee) + '&am=' + o?.total + '&cu=INR&tn=' + o?.id;
  return <div className="stack">{o ? <><div className="callout"><b>{o.id}</b><p>{o.status || 'Order received'} · {money(o.total)}</p>{demo && <small>This is a local test order.</small>}</div>
<p>Payment · {o.payment || 'Pending'} ({o.method})</p>
{o.method === 'UPI' && s.upi && !['Review UTR', 'Paid', 'Refunded', 'Refund due'].includes(o.payment) && o.status !== 'Cancelled' && <form className="stack" onSubmit={async e => {
        e.preventDefault();
        try {
          await api('utr', {
            id: o.id,
            phone,
            utr: e.target.utr.value
          });
          lookup(o.id, phone);
        } catch (e) {
          notify(e.message);
        }
      }}>{!demo ? <><QR value={link} size={180} includeMargin /><a href={link} className="btn">Pay {money(o.total)} by UPI</a><small>{s.payee} · {s.upi}</small></> : <small>Payments are disabled in preview.</small>}<label>12-digit UTR<input name="utr" pattern="[0-9]{12}" required /></label><button className="btn">Submit reference</button></form>}
{o.method === 'Confirm first' && <p>Wait for confirmation from the studio before paying. Keep your order number handy.</p>}
{o.publicNote && <p>{o.publicNote}</p>}{o.tracking && <div><b>{o.courier} · {o.tracking}</b>{o.courier === 'Delhivery' && <a className="btn" href={'https://www.delhivery.com/track/package/' + encodeURIComponent(o.tracking)} target="_blank">Track shipment</a>}</div>}
{o.history?.map((h, i) => <div key={i} className="between"><b>{h.status}</b><small>{new Date(h.date).toLocaleDateString('en-IN')}</small></div>)}<button className="btn outline" onClick={() => lookup(o.id, phone)}>Refresh status</button><button className="under" onClick={() => set(null)}>Find another order</button></> : <><form className="stack" onSubmit={e => {
        e.preventDefault();
        lookup(id, e.target.phone.value);
      }}><label>Order number<input required placeholder="LOC-…" value={id} onChange={e => change(e.target.value)} /></label><label>Mobile number<input name="phone" required pattern="[0-9]{10}" /></label><button className="btn blue">Track order</button></form>{orders.length > 0 && <h3>On this device</h3>}{orders.map(a => <button key={a.id} className="between line" onClick={() => lookup(a.id, a.phone)}>{a.id}<span>{money(a.total)}</span></button>)}</>}</div>;
}
export function App() {
  let [db, setDb] = useState(storefront(seed())),
    [modal, M] = useState(''),
    [start, S] = useState({}),
    [cat, C] = useState('All'),
    [q, Q] = useState(''),
    [sort, Sort] = useState('Featured'),
    [theme, T] = useState('All themes'),
    [page, P] = useState(location.hash.slice(1) || 'home'),
    [bag, B] = useState(read('bag', [])),
    [likes, L] = useState(read('likes', [])),
    [orders, O] = useState(read('orders', [])),
    [receipt, R] = useState(null),
    [msg, N] = useState(''),
    [quote, A] = useState(null),
    [code, D] = useState(''),
    [issue, E] = useState(''),
    [menu, U] = useState(false);
  let {
    products,
    settings: s
  } = db;
  function notify(x) {
    N(x);
    clearTimeout(window.notice);
    window.notice = setTimeout(() => N(''), 3600);
  }
  async function refresh() {
    try {
      let res = await api('shop');
      await hydrate([res, read('bag', [])]);
      setDb(res);
    } catch (e) {
      notify('Unable to load the latest catalogue.');
    }
  }
  useEffect(() => {
    refresh();
    let fn = () => {
      P(location.hash.slice(1) || 'home');
      M('');
      U(false);
      window.scrollTo(0, 0);
      refresh();
    };
    window.addEventListener('hashchange', fn);
    return () => window.removeEventListener('hashchange', fn);
  }, []);
  useEffect(() => {
    write('bag', bag);
    write('likes', likes);
    write('orders', orders);
  }, [bag, likes, orders]);
  useEffect(() => {
    let current = true;
    A(null);
    E('');
    if (bag.length) api('quote', {
      items: bag,
      code
    }).then(a => {
      if (current) A(a);
    }).catch(e => {
      if (current) E(e.message);
    });
    return () => {
      current = false;
    };
  }, [bag, code, db]);
  let go = path => {
    M('');
    U(false);
    location.hash = path;
    window.scrollTo(0, 0);
  };
  let shop = (t = 'All', term = '') => {
    C(t);
    Q(term);
    T('All themes');
    go('shop');
  };
  let open = (p,catalog=true) => {
    S({
      id: p.id, catalog,
      option: options(p)[0]?.label
    });
    M('Customize');
    U(false);
  };
  let design = t => {
    let p = products.find(a => a.type === t && a.custom && available(a)) || products.find(available);
    if (p) open(p,false);else shop();
  };
  let toggle = id => L(likes.includes(id) ? likes.filter(x => x !== id) : [...likes, id]);
  let filtered = products.filter(p => (cat === 'All' || p.type === cat) && (theme === 'All themes' || p.theme === theme) && [p.name, p.theme, p.type, p.sku].join(' ').toLowerCase().includes(q.toLowerCase())).sort((a, b) => sort === 'Lowest price' ? a.price - b.price : sort === 'Highest price' ? b.price - a.price : sort === 'Name' ? a.name.localeCompare(b.name) : a.rank - b.rank);
  let catalog = list => list.length ? <Catalog {...{
    list,
    open,
    likes,
    toggle
  }} /> : <div className="empty"><p>No matching designs yet.</p><button className="btn" onClick={() => shop()}>See all designs</button></div>;
  let close = () => M(''),
    track = () => {
      R(null);
      M('Track order');
      U(false);
    };
  let insta = 'https://www.instagram.com/' + s.instagram + '/';
  let nav = <><button onClick={() => U(!menu)}>Shop <ChevronDown size={15} /></button><button onClick={() => design(types[0])}>Customize <Sparkles size={16} /></button><button onClick={track}>Track order</button><button onClick={() => {
      U(false);
      M('Our story');
    }}>Our story</button></>;
  let drop = <div className="stack">{['All', ...types].map(t => <button className="between" key={t} onClick={() => shop(t)}>{t === 'All' ? 'Shop all' : t}<ChevronRight size={16} /></button>)}</div>;
  let toast = msg && <div className="toast" role="status">{msg}</div>;
  if (page === 'admin') return <><Admin notify={notify} leave={() => go('home')} />{toast}</>;
  return <>
{s.announcement && <div className="announcement"><Truck size={16} />{s.announcement}</div>}
<header><div className="bound between"><span className="mobile"><Icon label="Menu" onClick={() => M('Menu')}><Menu /></Icon></span><Brand name={s.brand} onClick={() => go('home')} /><nav>{nav}</nav><div className="row utilities"><Icon label="Search" onClick={() => {
            Q('');
            M('Search');
          }}><Search /></Icon><Icon label="Favourites" onClick={() => M('Favourites')}><Heart />{likes.length > 0 && <i>{likes.length}</i>}</Icon><Icon label="Account" onClick={() => M('Account')}><UserRound /></Icon><Icon label="Bag" onClick={() => M('Your bag')}><ShoppingBag /><i>{bag.reduce((a, b) => a + b.qty, 0)}</i></Icon></div>{menu && <div className="drop">{drop}</div>}</div></header>
<main onClick={() => U(false)}>{page === 'shop' ? <section className="bound section"><button className="under" onClick={() => go('home')}>Home</button><h2 className="display">{cat === 'All' ? 'All products' : cat}</h2><div className="toolbar"><div className="tabs">{['All', ...types].map(t => <button key={t} className={t === cat ? 'selected' : ''} onClick={() => C(t)}>{t}</button>)}</div><input placeholder="Search designs" value={q} onChange={e => Q(e.target.value)} /><select aria-label="Theme" value={theme} onChange={e => T(e.target.value)}>{['All themes', ...new Set(products.map(a => a.theme))].map(t => <option key={t}>{t}</option>)}</select><select aria-label="Sort" value={sort} onChange={e => Sort(e.target.value)}>{['Featured', 'Lowest price', 'Highest price', 'Name'].map(t => <option key={t}>{t}</option>)}</select></div>{catalog(filtered)}</section> : <>
<Hero s={s} shop={shop} design={design}/>
<section className="bound section"><div className="between heading"><h2 className="display">Shop by category</h2><button className="under" onClick={() => shop()}>View all products</button></div><Categories shop={shop} /></section>
<section className="bound section"><div className="between heading"><h2 className="display">Studio picks</h2><button className="under" onClick={() => shop()}>Shop all</button></div>{catalog(products.filter(p => p.featured).sort((a, b) => a.rank - b.rank).slice(0, 8))}</section>
<section className="process"><div className="bound"><h2 className="display">Make it yours</h2><div className="thirds">{[[Camera, 'Pick your artwork', 'Choose a design, upload a photo or use your own album cover.'], [Music2, 'Add a personal touch', 'Choose where the NFC tag opens, or add a QR code in Photo design.'], [Package, 'Check the preview', 'Review your design, add it to your bag and choose how to pay.']].map(([Ic, t, d]) => <div key={t}><Ic size={36} /><h3>{t}</h3><p>{d}</p></div>)}</div><button className="btn yellow" onClick={() => design(types[0])}>Start designing</button></div></section>
{s.showReviews && db.reviews.length > 0 && <section className="bound section"><h2 className="display">Reviews</h2><div className="thirds">{db.reviews.map((r, i) => <div key={i}>{'★'.repeat(r.rating)}<p>{r.message}</p><small>{r.name} · {r.product}</small></div>)}</div></section>}
{s.showFaq && <section className="bound section faq"><h2 className="display">Questions</h2><div>{db.faqs.map(a => <details key={a.id}><summary>{a.name}</summary><p>{a.answer}</p></details>)}</div></section>}</>}
</main>
<footer><div className="bound"><div className="foot"><div><Brand name={s.brand} onClick={() => go('home')} /><a href={insta} target="_blank" rel="noreferrer"><Instagram size={18} /> @{s.instagram}</a></div><div><b>Shop</b>{types.map(t => <button key={t} onClick={() => shop(t)}>{t}</button>)}<button onClick={track}>Track order</button></div><div><b>Support</b>{['Contact', 'Write a review', 'Shipping & returns', 'Privacy'].map(k => <button key={k} onClick={() => M(k)}>{k}</button>)}</div>{s.newsletter && <form onSubmit={async e => {
            e.preventDefault();
            let f = e.target;
            try {
              await api('subscribers', {
                email: f.email.value
              });
              notify('You’re on the list.');
              f.reset();
            } catch (e) {
              notify(e.message);
            }
          }}><b>New designs & offers</b><div className="row"><input name="email" type="email" placeholder="Email address" required /><button className="btn yellow">Join</button></div></form>}</div><div className="between fine"><span>© {new Date().getFullYear()} {s.brand}</span><button onClick={() => go('admin')}><LockKeyhole size={14} /> Admin panel</button></div></div></footer>
{modal && <Layer key={modal} title={modal} close={close} wide={['Customize', 'Search', 'Favourites'].includes(modal)} side={['Your bag', 'Checkout', 'Menu', 'Track order', 'Order received', 'Account'].includes(modal)}>
{modal === 'Menu' && <div className="stack">{drop}<button onClick={() => design(types[0])}>Customize</button><button onClick={track}>Track order</button>{['Favourites', 'Our story', 'Account', 'Contact'].map(k => <button key={k} onClick={() => M(k)}>{k}</button>)}</div>}
{modal === 'Account' && <div className="stack"><button className="btn" onClick={track}>My orders</button><button className="btn outline" onClick={() => M('Favourites')}>Favourites ({likes.length})</button><button className="under" onClick={() => go('admin')}>Open admin panel</button>{!demo && location.hostname !== '127.0.0.1' && <a href="/signin-with-chatgpt?return_to=/" target="_top">Sign in with ChatGPT</a>}</div>}
{modal === 'Customize' && <Studio initial={start} edit={!!start.uid} {...{
        products,
        notify,
        s
      }} add={lines => {
        B(start.uid ? bag.map(b => b.uid === start.uid ? lines[0] : b) : [...bag, ...lines]);
        M('Your bag');
      }} />}
{modal === 'Search' && <div className="stack"><input autoFocus placeholder="Search by product, design or theme" value={q} onChange={e => Q(e.target.value)} />{catalog(products.filter(p => (p.name + p.type + p.theme).toLowerCase().includes(q.toLowerCase())).slice(0, 8))}</div>}
{modal === 'Favourites' && catalog(products.filter(p => likes.includes(p.id)))}
{modal === 'Your bag' && (!bag.length ? <div className="empty"><ShoppingBag size={40} /><h3>Your bag is empty</h3><button className="btn blue" onClick={() => shop()}>Explore products</button></div> : <div className="stack">
{bag.map(x => {
          let p = products.find(v => v.id === x.id);
          return <div key={x.uid} className="cartline">{p && <Mock p={p} d={x} />}<div className="grow"><div className="between"><b>{p?.name || 'Unavailable'}</b><Icon label="Remove" onClick={() => B(bag.filter(a => a.uid !== x.uid))}><Trash2 /></Icon></div><small>{p?.type} · {x.option} {x.paper} {x.caption} {x.platform && ' · NFC · '+x.platform}</small><div className="between"><Qty n={x.qty} set={n => B(bag.map(a => a.uid === x.uid ? {
                  ...a,
                  qty: n
                } : a))} max={s.max} />{p && <button className="under" onClick={() => {
                  S(x);
                  M('Customize');
                }}>Edit</button>}<b>{money((+p?.price + (options(p).find(b => b.label === x.option)?.price || 0)) * x.qty)}</b></div></div></div>;
        })}
{code ? <button className="under" onClick={() => D('')}>Remove {code}</button> : <form className="row" onSubmit={e => {
          e.preventDefault();
          D(e.target.code.value.trim());
        }}><input placeholder="Discount code" name="code" /><button className="btn outline">Apply</button></form>}
{issue && <small>{issue}</small>}{quote && <Totals q={quote} />}<button className="btn blue" disabled={!quote || !s.open} onClick={() => M('Checkout')}>{s.open ? 'Checkout' : 'Orders paused'}</button><button className="under" onClick={close}>Continue shopping</button></div>)}
{modal === 'Checkout' && <Delivery s={s} items={bag} code={code} notify={notify} back={() => M('Your bag')} done={o => {
        O([o, ...orders]);
        R(o);
        B([]);
        D('');
        M('Order received');
        refresh();
      }} />}
{['Track order', 'Order received'].includes(modal) && <Track {...{
        receipt,
        orders,
        notify,
        s
      }} />}
{modal === 'Our story' && <div className="stack"><p>{s.story}</p><a className="under" href={insta}>@{s.instagram}</a></div>}
{modal === 'Shipping & returns' && <><p>{s.shippingText}</p><p>{s.policy}</p></>}{modal === 'Privacy' && <p>{s.privacy}</p>}
{['Contact', 'Write a review'].includes(modal) && <><Contact kind={modal === 'Contact' ? 'inbox' : 'reviews'} {...{
          notify,
          close,
          products
        }} /><p><a href={insta} target="_blank">Instagram · @{s.instagram}</a> {s.support}</p></>}
</Layer>}{toast}</>;
}
if (typeof document !== 'undefined') createRoot(document.getElementById('root')).render(<App />);
