import React, { useState as state, useEffect as effect } from 'react';
import { QRCodeSVG as QR } from '@rc-component/qrcode/es/QRCodeSVG';
import { Plus, Minus, X, Heart, Upload as UploadIcon, Music2, RotateCcw, Search, ShoppingBag, Check, LoaderCircle } from 'lucide-react';
import { money, uid, types, singular, options, img, available, validLink } from './model.js';
import { art, upload, api, demo } from './client.js';
export { QR };
export function Brand({
  name = 'Lord of Customs',
  onClick
}) {
  return <button className="brand" onClick={onClick}><svg viewBox="0 0 46 38" width="39" fill="currentColor"><path d="M1 6l13 9L23 0l9 15L45 6l-6 23H7zM8 32h30l-1 4H9z" /></svg><span>{name}</span></button>;
}
export function Icon({
  label,
  children,
  onClick,
  ...props
}) {
  return <button type="button" className="icon" onClick={onClick} aria-label={label} title={label} {...props}>{children}</button>;
}
export function Qty({
  n,
  set,
  max = 50
}) {
  return <div className="qty"><Icon label="Decrease" onClick={() => set(Math.max(1, n - 1))}><Minus /></Icon>{n}<Icon label="Increase" onClick={() => set(Math.min(max, n + 1))}><Plus /></Icon></div>;
}
export function Layer({
  children,
  title,
  close,
  wide = false,
  side = false
}) {
  effect(() => {
    let old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    let key = e => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener('keydown', key);
    };
  }, []);
  return <div className={'veil ' + (side ? 'side' : '')} onMouseDown={e => {
    if (e.target === e.currentTarget) close();
  }}><section className={'panel ' + (wide ? 'wide' : '')} role="dialog" aria-modal="true" aria-label={title}><div className="between paneltop"><h2>{title}</h2><Icon label="Close" onClick={close}><X /></Icon></div>{children}</section></div>;
}
export function Mock({
  p,
  d = {},
  back = false, onImageError
}) {
  let type = p.type || d.type,
    book = type === types[1],
    pol = type === types[0],
    key = back ? 'back' : 'front',
    src = art(d[key] || d.front || p.image);
  if (!back && d.layout==='album') return <AlbumPreview onError={onImageError} d={d} book={book} pol={pol}/>;
  let zoom = (back ? d.backZoom : d.zoom) || 100,
    align = (back ? d.backX : d.x) ?? 50,
    top = (back ? d.backY : d.y) ?? 50;
  let caption = !back && d.caption,
    subtitle = !back && d.artist,
    link = !back && d.align !== "NFC only" && d.link;
  return <div className={'mock ' + (book ? 'book' : pol ? 'pol' : 'mag') + (back ? ' reverse' : '')} style={{
    background: d.frame || 'white',
    aspectRatio: pol ? d.option?.startsWith('Large') ? '.8' : '.75' : book ? '.7' : '1'
  }}>
<div className="photo"><img alt={p.name || 'Artwork'} src={src} style={{
        transform: 'scale(' + zoom / 100 + ')',
        objectPosition: align + '% ' + top + '%',
        transformOrigin: align + '% ' + top + '%',
        filter: d.filter || 'none'
      }} /></div>
{(pol || caption || subtitle || link) && !back && <div className={'inscription ' + (!pol ? 'over' : '')} style={{
      color: d.color || (pol ? 'black' : 'white'),
      fontFamily: d.font || 'inherit'
    }}><div><b style={{
          fontSize: Math.min(8, (link ? 93 : 132) / Math.max(1, caption?.length || 0)) + 'cqw'
        }}>{caption}</b><small style={{
          fontSize: Math.min(5.5, (link ? 98 : 134) / Math.max(1, subtitle?.length || 0)) + 'cqw'
        }}>{subtitle}</small></div>{link && validLink(link) && <QR value={link} size={128} includeMargin />}</div>}
{book && <div className="rings" />}</div>;
}
import {hits} from './hits.js';
export function Catalog({
  list,
  open,
  likes,
  toggle
}) {
  return <div className="grid products">{list.map(p => <article key={p.id} className="pcard"><div className="productpic"><button className={'product-cover '+(p.type===types[1]?'cover-notebook':'cover-polaroid')} onClick={()=>open(p)} aria-label={'Design '+p.name}>
  <img src={art(p.image)} alt={p.name} ref={el=>{if(el&&p.hit!=null&&!el.dataset.ready){el.dataset.ready='1';const pic=new Image();pic.onload=()=>{if(el.isConnected)el.src=pic.src};pic.src=hits[p.hit].large.replace('1000x1000','300x300')}}} loading="eager" decoding="sync" width="360" height="480"/>
  {p.type===types[1]&&<span className="rings"/>}
  {p.type===types[0]&&<span className="printtype"><strong>{p.name}</strong><span>{p.theme}</span><small>{hits[p.hit]?.runtime}　 ░▒▓█</small></span>}
  </button>
  <svg className="notes" viewBox="0 0 300 320" aria-hidden="true">
  <text x="8" y="36">{p.type===types[0]?'NFC music':'Front + back'}</text><text x="150" y="58" textAnchor="middle">{p.type===types[0]?'← 3 inches →':'← A4 →'}</text>
  <text transform="translate(249 160) rotate(90)" textAnchor="middle">{p.type===types[0]?'← 4 inches →':'160 / 200 pages'}</text>
  <text x="12" y="305">{p.type===types[0]?'Custom colour':'Choose your pages'}</text>
  <path d="M32 44C30 80 58 62 49 51S32 87 76 95l-8 -8m8 8-11 3M35 287Q36 249 76 229l-12 1m12 -1-6 10" fill="none" stroke="currentColor"/></svg>
  {+p.mrp>p.price&&<span className="saletag">Sale</span>}
  <Icon label={likes.includes(p.id) ? 'Remove from favourites' : 'Save design'} onClick={() => toggle(p.id)}><Heart fill={likes.includes(p.id) ? '#111' : 'none'} /></Icon>{!available(p) && <span className="badge">Sold out</span>}</div><button className="between prodtitle" onClick={() => open(p)}><b>{p.name}</b><b>{money(p.price)} {+p.mrp>p.price&&<del>{money(p.mrp)}</del>}</b></button><div className="between muted"><span>{singular[types.indexOf(p.type)]} · {p.theme}</span></div></article>)}</div>;
}
export function Upload({
  onChange,
  notify,
  label = 'Upload image',
  many = false
}) {
  let [busy, set] = state(false);
  return <label className="upload">{busy ? <LoaderCircle /> : <UploadIcon />}{busy ? 'Adding…' : label}<input hidden type="file" multiple={many} accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e => {
      let files = Array.from(e.target.files);
      e.target.value = '';
      if (!files.length) return;
      set(true);
      try {
        let urls = [];
        for (let f of files.slice(0, 12)) urls.push(await upload(f));
        onChange(many ? urls : urls[0]);
      } catch (err) {
        notify(err.message);
      } finally {
        set(false);
      }
    }} /></label>;
}
export {Studio} from './studio.jsx';
export function PhotoStudio({
  products,
  initial,
  add,
  notify,
  s,
  edit
}) {
  let [p, setP] = state(products.find(x => x.id === initial.id) || products[0]),
    [back, flip] = state(false),
    [d, set] = state({
      qty: 1,
      ...initial
    }),
    [search, query] = state(''),
    [results, found] = state([]),
    [wait, busy] = state(false),
    [extra, more] = state([]);
  if (!p) return <p>No designs available.</p>;
  let book = p.type === types[1],
    key = back ? 'back' : 'front',
    z = back ? 'backZoom' : 'zoom',
    x = back ? 'backX' : 'x',
    y = back ? 'backY' : 'y',
    v = options(p),
    o = v.find(a => a.label === d.option) || v[0];
  function update(patch) {
    set(old => ({
      ...old,
      ...patch
    }));
  }
  let field = (k, label, placeholder = '', max = 42) => <label>{label}<input maxLength={max} placeholder={placeholder} value={d[k] || ''} onChange={e => update({
      [k]: e.target.value
    })} /></label>;
  let pick = (k, label, list) => <label>{label}<select value={d[k] || list[0][0]} onChange={e => update({
      [k]: e.target.value
    })}>{list.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></label>;
  let choose = q => {
    setP(q);
    flip(false);
    more([]);
    set({
      ...d,
      front: q.image,
      back: '',
      option: options(q)[0].label,
      qty: 1,
      paper: '',
      color: '',
      align: '',
      zoom: 100,
      x: 50,
      y: 50,
      backZoom: 100,
      backX: 50,
      backY: 50
    });
  };
  async function lookup(chosen) {
    try {
      busy(true);
      let term = chosen || search.trim() || d.link || [d.caption, d.artist].filter(Boolean).join(' ');
      if (!term) return notify('Enter a song or album first.');
      let data;
      if (validLink(term)) update({
        link: term
      });
      if (demo) {
        if (validLink(term)) {
          update({
            link: term
          });
          if (term.includes("music.apple.com")) term = decodeURIComponent(term.split("/").at(-2)).replaceAll("-", " ");else {
            let u = new URL(term);
            if (u.hostname === 'music.youtube.com') u.hostname = 'www.youtube.com';
            let endpoint = u.hostname === 'open.spotify.com' ? 'https://open.spotify.com/oembed?url=' : 'https://www.youtube.com/oembed?format=json&url=';
            let meta = await (await fetch(endpoint + encodeURIComponent(u.href), {
              signal: AbortSignal.timeout(6000)
            })).json();
            term = meta.title;
            update({
              caption: term.slice(0, 32)
            });
          }
        }
        let res = await fetch('https://itunes.apple.com/search?media=music&country=in&limit=10&term=' + encodeURIComponent(term), {
          signal: AbortSignal.timeout(8000)
        });
        data = (await res.json()).results.map(a => ({
          image: a.artworkUrl100?.replace('100x100bb', '600x600bb'),
          name: a.trackName,
          artist: a.artistName,
          link: a.trackViewUrl
        })).filter(a => a.image && validLink(a.link));
      } else data = await api('music', {
        term
      });
      found(data);
      if (chosen) update({
        artist: chosen
      });
      if (!data.length) notify('No cover found. Try another search or upload your own.');
    } catch (e) {
      notify('Search unavailable. Upload your own cover or choose a design.');
    } finally {
      busy(false);
    }
  }
  return <div className="studio"><div className="studio-left"><div className="stage"><Mock p={p} d={d} back={back} /><span>Live preview</span></div>{book && <div className="tabs"><button className={!back ? 'selected' : ''} onClick={() => flip(false)}>Front</button><button className={back ? 'selected' : ''} onClick={() => flip(true)}>Back</button></div>}<p className="fine">Check the crop and spelling before ordering. Your design will be printed as shown.</p>{extra.length > 0 && <div className="choices">{extra.map(i => <button key={i} onClick={() => more(extra.filter(a => a !== i))} title="Remove photo"><img src={art(i)} />×</button>)}</div>}</div>
<div className="stack"><div className="tabs">{types.map(t => <button key={t} disabled={!products.some(a => a.type === t)} className={p.type === t ? 'selected' : ''} onClick={() => choose(products.find(a => a.type === t))}>{t}</button>)}</div>
<div><div className="between"><h3>{p.name}</h3><b>{money(+p.price + o.price)}</b></div><p className="fine">{p.description}</p></div>
<label>Choose a design</label><div className="choices">{products.filter(a => a.type === p.type).map(a => <button key={a.id} className={(back ? d.back === a.image : a.id === p.id) ? 'chosen' : ''} title={a.name} onClick={() => {
          if (back) update({
            back: a.image
          });else choose(a);
        }}><img src={art(a.image)} alt={a.name} /></button>)}</div>
{p.custom && s.studio && <>
{!back && <details className="albumsearch"><summary><span><Music2 size={17} /> Find a song or album</span></summary><div className="mini stack"><div className="row"><input value={search} onChange={e => query(e.target.value)} placeholder="Song, album, artist or music link" onKeyDown={e => {
                if (e.key === "Enter") lookup();
              }} /><button className="btn" onClick={() => lookup()}>{wait ? 'Searching…' : 'Find'}</button></div><div className="artists">{(s.artists || "").split(",").filter(Boolean).map(a => <button key={a} onClick={() => {
                query(a.trim());
                lookup(a.trim());
              }}>{a.trim()}</button>)}</div><div className="cover-result">{results.map(a => <button key={a.image + a.name} title={a.name} onClick={async () => {
                try {
                  let url;
                  if (demo) {
                    let blob = await (await fetch(a.image)).blob();
                    url = await upload(blob);
                  } else url = (await api('cover', {
                    url: a.image
                  })).url;
                  update({
                    front: url,
                    artist: a.artist.slice(0, 36),
                    caption: a.name.slice(0, 32),
                    link: (search && validLink(search) ? search : d.link) || a.link
                  });
                } catch {
                  notify('Unable to load this cover.');
                }
              }}><img src={a.image} alt={a.name} /><span>{a.name}</span><small>{a.artist}</small></button>)}</div></div></details>}
<Upload label={book ? 'Upload ' + key + ' cover' : p.type === types[0] && !edit ? 'Upload photos · up to 12' : 'Upload artwork'} many={p.type === types[0] && !edit} notify={notify} onChange={a => {
          if (Array.isArray(a)) {
            more(a.slice(1));
            a = a[0];
          }
          update({
            [key]: a,
            [z]: 100,
            [x]: 50,
            [y]: 50
          });
        }} />
<details><summary>Adjust crop and filter</summary><div className="stack mini">{[[z, 'Zoom', 100, 200], [x, 'Horizontal', 0, 100], [y, 'Vertical', 0, 100]].map(([k, l, min, max]) => <label key={k}>{l}<input type="range" min={min} max={max} value={d[k] ?? (k === z ? 100 : 50)} onChange={e => update({
                [k]: +e.target.value
              })} /></label>)}{pick('filter', 'Filter', [['none', 'Original'], ['grayscale(1)', 'Black & white'], ['sepia(.6)', 'Vintage'], ['contrast(1.3)', 'High contrast']])}<button className="outline btn" onClick={() => update({
              [z]: 100,
              [x]: 50,
              [y]: 50,
              filter: 'none'
            })}><RotateCcw />Reset crop</button></div></details>
{!back && <>
<div className="duo">{field('caption', book ? 'Name or title' : 'Song or caption', 'Your title', 32)}{field('artist', book ? 'Class or subtitle' : 'Artist or note', 'Optional', 36)}</div>
{field('link', 'Music link · optional', 'Spotify, Apple Music or YouTube', 220)}
{d.link && validLink(d.link) && <small>A scannable music QR code is included on your print.</small>}
{d.link && !validLink(d.link) && <small>Paste a full https music link.</small>}

<div className="row">{pick('font', 'Lettering', [['Arial', 'Classic'], ['Georgia', 'Serif'], ['Impact', 'Bold'], ['cursive', 'Handwritten']])}<label>Text<input type="color" value={d.color || (p.type === types[0] ? '#111111' : '#ffffff')} onChange={e => update({
                color: e.target.value
              })} /></label>{p.type === types[0] && <label>Border<input type="color" value={d.frame || '#ffffff'} onChange={e => update({
                frame: e.target.value
              })} /></label>}</div>
</>}{field('note', 'Print instructions', 'Optional details for our studio', 190)}
</>}
<div className="duo">{pick('option', book ? 'Size & pages' : 'Size', v.map(a => [a.label, a.label + ' · ' + money(+p.price + a.price)]))}{book && pick('paper', 'Paper', [['Ruled', 'Ruled'], ['Plain', 'Plain'], ['Grid', 'Grid']])}</div>
<div className="row"><Qty n={d.qty} set={qty => update({
          qty
        })} max={s.max} /><button className="btn blue grow" disabled={!available(p)} onClick={() => {
          if (!validLink(d.link)) return notify('Check your music link.');
          let lines = [d.front || p.image, ...extra].map(front => ({
            ...d,
            front,
            id: p.id,
            option: o.label,
            uid: uid(),
            back: book ? d.back || front : '',
            align: d.link ? 'QR code' : '',
            paper: book ? d.paper || 'Ruled' : ''
          }));
          add(lines);
        }}>{available(p) ? (edit ? 'Save changes' : 'Add to bag') + ' · ' + money((+p.price + o.price) * d.qty * (extra.length + 1)) : 'Sold out'}</button></div>
<a className="fine" href={'https://www.instagram.com/' + s.instagram + '/'} target="_blank" rel="noreferrer">More customizations? DM us on Instagram.</a></div></div>;
}
import {drawAlbum} from './print.js';
function AlbumPreview({d,book,pol,onError}){
 const canvas=React.useRef(null), [loaded,setLoaded]=state(null);
 const src=art(d.front);
 effect(()=>{
   if(!src)return;
   let im=new Image(),alive=true;
   im.onload=()=>{if(alive)setLoaded({src,im})};
   im.onerror=()=>{if(alive){setLoaded(null);onError?.(d.front)}};
   im.src=src;
   return ()=>{alive=false};
 },[src]);
 const w=book?840:pol?d.option?.startsWith('Large')?960:900:1200;
 effect(()=>{drawAlbum(canvas.current.getContext('2d'),d,loaded?.src===src?loaded?.im:null)},[d,loaded,src,w]);
 return <div className={'mock albumprint '+(book?'book':pol?'pol':'mag')} style={{aspectRatio:w/1200,background:d.frame}}><canvas ref={canvas} width={w} height={1200} aria-label={d.caption+' by '+d.artist}/>{book&&<div className="rings"/>}</div>
}
