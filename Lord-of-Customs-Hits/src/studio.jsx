import React,{useState,useEffect,useId} from 'react';
import {ChevronRight,ChevronLeft,ArrowRight,Check,Music2,ExternalLink,Maximize2,X} from 'lucide-react';
import {Mock,PhotoStudio,Qty,Upload} from './ui.jsx';
import {api,art,demo,upload} from './client.js';
import {types,singular,options,money,available,validLink,uid} from './model.js';
import {apps,library,rank,normal,canonicalArtist,canonicalTitle,platform,searchLink,isSearch,catalogue} from './music.js';

const colours=['#ffffff','#171717','#e8d7bf','#bfa59b','#ffd5de','#ffe679','#c9e8ce','#b6d9ff','#d7c6ff'];
const examples=[0,9,2,3];
const lookup=(op,data,signal)=>{
 const timeout=AbortSignal.timeout(7800);
 const guard=typeof AbortSignal.any==='function'?AbortSignal.any([timeout,signal]):signal;
 return demo?catalogue(op,data,guard):api(op,data,guard)
};
function delayed(ms,task){
 const c=new AbortController();
 const t=setTimeout(()=>task(c.signal),ms);
 const limit=setTimeout(()=>c.abort(),9000);
 return ()=>{clearTimeout(t);clearTimeout(limit);c.abort()};
}
const same=(x,y)=>normal(x.artist)===normal(y.artist)&&normal(x.name)===normal(y.name);
function Badge({i}){
 return i===0?<svg width="18" viewBox="0 0 20 20" aria-hidden><circle fill="#20db68" cx="10" cy="10" r="10"/><path d="M3 7q8-3 14 1M4 10q6-2 12 1M5 13q5-1.5 10 1" stroke="black" fill="none" strokeLinecap="round" strokeWidth="1.6"/></svg>:i===1?<Music2 className="appleico" size={18}/>:<svg width="18" viewBox="0 0 20 20" aria-hidden><circle fill="#f11322" cx="10" cy="10" r="10"/><circle fill="none" stroke="white" cx="10" cy="10" r="6.5"/><path fill="white" d="M8 6.5l6 3.5-6 3.5z"/></svg>
}
import {hits} from './hits.js';
const releaseFor=p=>Number.isInteger(p?.hit)?hits[p.hit]:p&&library.find(row=>row.image===p.image||(normal(p.name)===normal(row.name)&&normal(p.theme)===normal(row.artist)));
export function Studio(props){
 const {initial={},products,s,edit}=props;
 const p=products.find(x=>x.id===initial.id)||products.find(x=>x.custom&&available(x))||products[0];
 const [photo,setPhoto]=useState(Boolean((initial.catalog&&(p.type===types[1]||!releaseFor(p)))||edit&&initial.layout!=='album'));
 if(!p)return <p>No designs available.</p>;
 if(!p.custom||!s.studio)return <PhotoStudio {...props}/>;
 return <div className="designer">
 <div className="layout-switch">{['Album print','Photo design'].map((a,i)=><button key={a} aria-pressed={photo===!!i} onClick={()=>setPhoto(!!i)}>{a}</button>)}</div>
 <div hidden={photo}><Album {...props} initial={initial} product={p} active={!photo}/></div>
 {photo&&<PhotoStudio {...props} initial={initial.layout==='album'?{id:p.id,front:initial.front,qty:initial.qty,option:initial.option,caption:initial.caption,artist:initial.artist,link:initial.link}:initial}/>}
 </div>;
}
function Album({product,products,s,notify,add,initial,edit,active}){
 const list=useId(),start=(initial.catalog&&releaseFor(product))||library[0],saved=initial.layout==='album';
 const [id,setId]=useState(product.id),[variant,size]=useState(initial.option),[qty,count]=useState(initial.qty||1);
 const [artist,singer]=useState(initial.artist??start.artist),[title,song]=useState(initial.caption??start.name);
 const [app,choose]=useState(initial.platform||platform(initial.link)||apps[0]),[url,paste]=useState(initial.link||'');
 const [custom,cover]=useState(saved&&!initial.manualCover?'':initial.front||''),[back,reverse]=useState(initial.back||''),[flip,turn]=useState(false),[paper,pages]=useState(initial.paper||'Ruled');
 const [frame,paint]=useState(initial.frame||colours[0]),[pos,move]=useState({zoom:initial.zoom||100,x:initial.x??50,y:initial.y??50});
 const [pick,select]=useState(saved?{...initial,name:title,image:initial.manualCover?'':initial.front}:initial.catalog&&start.large?start:null);
 const [found,results]=useState([]),[artists,suggest]=useState([]),[busy,wait]=useState(false),[saving,save]=useState(false),[expanded,expand]=useState(false);
 const [release,details]=useState(null),[links,resolve]=useState(null),[linkRows,candidates]=useState([]),[message,info]=useState('');
 const [google,setGoogle]=useState([]),[failed,badImage]=useState(''),[unreachable,setUnavailable]=useState(false);
 const [focus,field]=useState(''),[auto,autoFill]=useState(false);
 const p=products.find(x=>x.id===id)||product,book=p.type===types[1],opts=options(p),o=opts.find(x=>x.label===variant)||opts[0];
 const current={name:canonicalTitle(artist,title),artist:canonicalArtist(artist)};
 const local=rank(library.filter(x=>!x.image||!x.image.startsWith('print')||products.some(p=>p.image===x.image)),artist,title);
 const localBest=local.find(x=>same(x,current));
 const remote=rank([...google,...found],artist,title).filter(x=>x.image!==failed);
 const exactRelease=remote.find(x=>normal(x.name)===normal(current.name)&&(!localBest||!localBest.date||!x.date||localBest.date===x.date));
 const cached=!!localBest&&!localBest.image.startsWith("print")&&localBest.image!==failed;
 const match=pick||(cached&&localBest)||exactRelease||localBest||remote[0]||local[0];
 const equivalent=match&&local.find(x=>normal(x.name)===normal(match.name)&&(!x.date||!match.date||x.date===match.date));
 const front=custom||[match?.large,match?.image,equivalent?.image].find(v=>v&&v!==failed)||'';
 const apple=match?.links?.[apps[1]]||equivalent?.links?.[apps[1]];
 const collection=match?.kind?match.id:null;
 const exact=!!match&&normal(match.name)===normal(current.name);
 const direct=exact&&(match.links?.[app]||equivalent?.links?.[app]||(links&&links.key===apple&&links.data[app]));
 const link=url||direct||searchLink(app,artist,current.name);
 const invalid=!!url&&(!validLink(url)||platform(url)!==app);
 const trackData=collection&&release?.key===collection?release.data:null;
 const design={layout:'album',manualCover:!!custom,platform:app,align:'NFC only',artist:current.artist,caption:exact?match.name:current.name,front,frame,option:o.label,link,...pos,
   date:match?.date||equivalent?.date||'',runtime:(match?.kind==='Album'&&trackData?.runtime)||match?.runtime||equivalent?.runtime||'',label:trackData?.label||match?.label||equivalent?.label||'',
   tracks:match?.kind==='Album'&&trackData?.tracks?.length?trackData.tracks:match?.tracks?.length?match.tracks:equivalent?.tracks||[],paper:book?paper:'',back:book?back:'',qty,id:p.id};
 const googleURL='https://www.google.com/search?q='+encodeURIComponent(current.artist+' '+current.name+' official album site:music.apple.com');
  useEffect(()=>{
   if(focus!=='artist'||artist.trim().length<2)return;
   return delayed(135,async signal=>{try{const rows=await lookup('artists',{artist},signal);if(!signal.aborted)suggest(rows)}catch{}});
 },[artist,focus]);
 useEffect(()=>{
   if(!active||cached||!artist.trim()||!title.trim()||pick){wait(false);return}
   wait(true);setUnavailable(false);
   return delayed(125,async signal=>{
     try{const rows=await lookup('findMusic',{artist,title},signal);if(!signal.aborted)results(rows)}
     catch{if(!signal.aborted)setUnavailable(true)}finally{if(!signal.aborted)wait(false)}
   })
 },[artist,title,pick,active,cached]);
 useEffect(()=>{
   if(!active||cached||demo||!artist.trim()||!title.trim()||pick||book)return;
   return delayed(475,async signal=>{
     try{const rows=await lookup('googleMusic',{artist,title},signal);if(!signal.aborted)setGoogle(rows)}catch{}
   });
 },[artist,title,pick,book,active,cached]);
 useEffect(()=>{
   if(!collection)return;
   return delayed(30,async signal=>{try{const data=await lookup('release',{id:collection,country:match?.country},signal);if(!signal.aborted)details({key:collection,data})}catch{}});
 },[collection,match?.country]);
 useEffect(()=>{
   if(!active||!apple||url||!exact||app===apps[1]||direct)return;
   return delayed(90,async signal=>{try{const data=await lookup('links',{url:apple},signal);if(!signal.aborted)resolve({key:apple,data})}catch{}});
 },[apple,app,url,exact,active]);
 useEffect(()=>{
   if(!auto||!url||invalid||isSearch(url))return;
   info('Looking up this link…');
   return delayed(170,async signal=>{
    try{
     const rows=await lookup('autofill',{url},signal);
     if(signal.aborted)return;
     if(rows.length===1||app===apps[1]&&rows.length){apply(rows[0]);info('Details filled from your link.')}
     else if(rows.length){candidates(rows.slice(0,5));info('Choose the matching release below.')}
     else info('Link saved. Enter the artist and title above.')
    }catch{if(!signal.aborted)info('Link saved. Enter the artist and title above.')}
   });
 },[url,auto,invalid]);
 useEffect(()=>{
  if(!expanded)return;
  const close=e=>{if(e.key==='Escape')expand(false)};
  window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)
 },[expanded]);
 function changeURL(v,shouldLookup=true){paste(v);autoFill(shouldLookup);info('');candidates([]);if(platform(v))choose(platform(v))}
 function clear(){select(null);results([]);setGoogle([]);badImage('');turn(false);if(!auto&&url)changeURL('')}
 function apply(row){
   singer(row.artist);song(row.name);select(row);results([]);setGoogle([]);badImage('');candidates([]);info('');autoFill(false);field('');turn(false)
 }
 const index=examples.findIndex(i=>same(library[i],current));
 function cycle(i){
   const row=library[examples[(i+examples.length)%examples.length]];
   clear();singer(row.artist);song(row.name);cover('');changeURL('');move({zoom:100,x:50,y:50})
 }
 async function submit(e){
   e.preventDefault();
   if(!design.artist||!design.caption)return notify('Enter an artist and song or album.');
   if(invalid||!validLink(link))return notify('Check the music link.');
   if(!custom&&!exact&&front)return notify("Choose the matching release or finish typing its title.");
   if(!front)return notify('Choose a cover or upload an image.');
   save(true);
   try{
     let key=front;
     if(/^https:/.test(front)){
       if(demo){
          try{key=await upload(await (await fetch(front,{signal:AbortSignal.timeout(8000)})).blob())}
          catch{key=match?.large?match.image:front}
       }else {
          try { key=(await api('cover',{url:front})).url; }
          catch (err) {
            const fallback=[match?.image,equivalent?.image].find(v=>typeof v==='string' && /^(?:print(?:[1-9]|1[0-9])|h[a-f0-9]{4}|n[0-9]{1,2}|ghostface|snitches|lastride|moosetape)\.webp$/.test(v));
            if(!fallback) throw err;
            key=fallback;
            notify('Using the saved catalogue cover.');
          }
        }
     }
     add([{...design,uid:initial.uid||uid(),front:key}])
   }catch(err){notify(err?.message || 'Could not save that cover. Upload your own image or try again.')}
   finally{save(false)}
 }
 const artistOptions=[...new Set([...artists,...library.map(x=>x.artist),...(s.artists||'').split(',').map(x=>x.trim())])].filter(Boolean);
 const rows=[...remote,...local.filter(x=>x.image&&x.image!==failed)].filter((x,i,a)=>a.findIndex(y=>same(x,y)&&x.kind===y.kind&&x.image===y.image)===i);
 const preview=<Mock p={p} d={design} onImageError={badImage} back={book&&flip&&!!back}/>;
 const status=custom?'Your image':front&&!exact?'Suggested cover':front?(front.startsWith('print')?'Studio artwork':match?.source==='Google'?'Google · Official cover':'Official cover'):busy?'Finding cover…':'Choose an image';
 const cards=items=><div className="matches">{items.map((r,i)=><button key={i} type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>apply(r)}><img src={art(r.image)} alt=""/><span><b>{r.name}</b><small>{r.artist} · {r.kind} {r.date}</small></span></button>)}</div>;
 return <div className="album-grid">
  <div className="preview-col">
   <div className="preview-stage">
    <div className="fig">FIG. 0{Math.max(0,index)+1}</div><button type="button" className="enlarge" onClick={()=>expand(true)} aria-label="Enlarge preview"><Maximize2 size={17}/></button>
    <button className="roundnav prev" type="button" aria-label="Previous design" onClick={()=>cycle(index-1)}><ChevronLeft/></button>
    <div className="object" onClick={()=>expand(true)}>{preview}</div>
    <button className="roundnav next" type="button" aria-label="Next design" onClick={()=>cycle(index+1)}><ChevronRight/></button>
    <div className="live"><i/>Live preview</div>
   </div>
   <div className="indicators">{examples.map((n,i)=><button key={n} type="button" aria-label={'Preview '+library[n].name} aria-pressed={index===i} onClick={()=>cycle(i)}/>)}</div>
   <div className="underpreview"><span className={front?'found':''} role="status">{front&&<Check size={15}/>}{status}</span>{book&&back&&<button type="button" className="under" onClick={()=>turn(!flip)}>Show {flip?'front':'back'}</button>}</div>
   {expanded&&<div className="fullview" onClick={()=>expand(false)}><button aria-label="Close preview"><X/></button>{preview}</div>}
  </div>
  <form className="album-box" onSubmit={submit}>
   <div className="album-head"><h2>Customize your album</h2><strong>{money((+p.price+o.price)*qty)}</strong></div>
   <div className="product-pills">{types.map((t,i)=>{
    const a=products.find(x=>x.custom&&available(x)&&x.type===t);
    return a&&<button type="button" key={t} aria-pressed={t===p.type} onClick={()=>{setId(a.id);size('');turn(false);count(1)}}>{singular[i]}</button>
   })}</div>
   <div className="app-pills"><b>App version (NFC)</b>{apps.map((a,i)=><button key={a} type="button" aria-pressed={a===app} onClick={()=>{if(app!==a)changeURL('');choose(a)}}><Badge i={i}/>{a}</button>)}</div>
   <label><span>01. Artist name <em>*</em></span>
    <input required maxLength={80} list={list} value={artist} placeholder="e.g. Sidhu Moose Wala" onFocus={e=>{field('artist');e.target.select()}} onBlur={()=>field('')} onChange={e=>{clear();suggest([]);singer(e.target.value)}}/>
   </label>
   <datalist id={list}>{artistOptions.map(a=><option key={a} value={a}/>)}</datalist>
   <div className="searcharea" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))field('')}}><label><span>02. Song or album name <em>*</em></span>
    <input required autoComplete="off" maxLength={100} value={title} placeholder="e.g. Snitches Get Stitches" onFocus={e=>{field('song');e.target.select()}} onChange={e=>{clear();song(e.target.value)}}/>
   </label>
   {focus==='song'&&!!rows.length&&cards(rows.slice(0,6))}
   {artist.trim()&&title.trim()&&<div className="linkline" aria-live="polite">
 {busy&&!front?'Looking for the official cover…':front&&!exact&&!custom?'Suggested release · '+match.name:front?(design.caption+' · '+[design.date,design.runtime].filter(Boolean).join(' · ')).replace(/ · $/,''):unreachable?'Music search is offline. Upload a cover or try again.':failed?'The cover failed to load. Choose another result or upload an image.':'No match yet. Check the spelling or upload a cover.'}
 <a href={googleURL} target="_blank" rel="noreferrer">Search Google <ExternalLink size={12}/></a>
 </div>}</div>
   <div><label><span>03. Music link <small>(optional)</small></span>
    <input type="url" value={url} maxLength={450} placeholder={'Paste a '+app+' link'} onChange={e=>changeURL(e.target.value.trim())}/>
   </label>
   {invalid?<small className="bad">Use a Spotify, Apple Music or YouTube Music link.</small>:<div className="linkline">{message||'Paste a direct link to set the NFC destination.'} {artist.trim()&&title.trim()&&<a href={link} target="_blank" rel="noreferrer">{isSearch(link)?'Opens '+app+' search':'Test '+app+' link'} <ExternalLink size={12}/></a>}</div>}
   {!!linkRows.length&&cards(linkRows)}</div>
   <div><b className="fieldtitle">04. Upload your own image <small>(optional)</small></b>
    <div className="dropimage"><Upload notify={notify} label={custom?'Replace image':'Choose image'} onChange={v=>{cover(v);turn(false);move({zoom:100,x:50,y:50})}}/>
    {custom?<button type="button" className="under" onClick={()=>{cover('');select(null);move({zoom:100,x:50,y:50})}}>Use auto cover</button>:<small>JPG, PNG or WebP · up to 1 MB</small>}</div>
    <details className="artpicker"><summary>Studio artwork &amp; crop</summary>
     <div className="choices">{[...new Set(products.map(x=>x.image))].map(img=><button key={img} type="button" onClick={()=>{cover(img);turn(false)}}><img src={art(img)} alt={products.find(x=>x.image===img).name}/></button>)}</div>
     {['zoom','x','y'].map((k,i)=><label key={k}>{['Zoom','Horizontal','Vertical'][i]}<input type="range" min={i?0:100} max={i?100:200} value={pos[k]} onChange={e=>move({...pos,[k]:+e.target.value})}/></label>)}
    </details>
   </div>
   <div><b className="fieldtitle">Background colour</b><div className="swatches">{colours.map(c=><button key={c} type="button" aria-pressed={frame===c} aria-label={'Background '+c} style={{background:c,color:c==='#171717'?'white':'black'}} onClick={()=>{paint(c);turn(false)}}>{frame===c&&<Check size={18}/>}</button>)}<label title="Custom colour"><input type="color" aria-label="Custom colour" value={frame} onChange={e=>{paint(e.target.value);turn(false)}}/></label></div></div>
   <div className="sizepick"><select aria-label="Product size" value={o.label} onChange={e=>size(e.target.value)}>{opts.map(a=><option key={a.label}>{a.label}</option>)}</select>
   {book&&<select aria-label="Paper" value={paper} onChange={e=>pages(e.target.value)}>{['Ruled','Plain','Grid'].map(v=><option key={v}>{v}</option>)}</select>}</div>
   {book&&<div className="dropimage"><Upload notify={notify} label={back?'Replace back':'Upload back cover'} onChange={v=>{reverse(v);turn(true)}}/>{back?<button className="under" type="button" onClick={()=>{reverse('');turn(false)}}>Remove back</button>:<small>Optional · leave blank for a plain back</small>}</div>}
   <div className="buyline"><Qty n={qty} set={count} max={Math.min(s.max,p.track?p.stock:s.max)}/><button className="addcart" disabled={saving||!available(p)}>{saving?'Saving…':!available(p)?'Sold out':edit?'Save changes':'Add to cart'}<ArrowRight/></button></div>
   <small className="footnote">Check the spelling, crop and NFC link before ordering.</small>
  </form>
 </div>
}
