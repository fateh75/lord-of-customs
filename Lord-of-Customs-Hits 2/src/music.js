import {hits} from './hits.js';
export const apps=['Spotify','Apple Music','YouTube Music'];
export const library=[
 {artist:'Sidhu Moose Wala',name:'Snitches Get Stitches',kind:'Album',image:'snitches.webp',tracks:['Aj Kal Ve','Baapu','When I Am Gone','Pittal','Boss','GOAT','Roti Chaldi','Confession'],date:'16 Sep 2020',runtime:'22 minutes',label:'Sidhu Moose Wala',links:{'Apple Music':'https://music.apple.com/us/album/snitches-get-stitches/1826784675','YouTube Music':'https://music.youtube.com/watch?v=r2zFQos5gHw'}},
 {artist:'Karan Aujla',name:'Aujla Szn 1',kind:'Album',image:'print5.webp',tracks:['Ashke','Real Bad Man','Straight Up','Rap Killa','Aujla Szn'],date:'25 Sep 2026',runtime:'18 min 45 sec',label:'Karan Aujla Music'},
 {artist:'Sidhu Moose Wala',name:'295',kind:'Song',image:'moosetape.webp',date:'17 May 2021',runtime:'4 min 30 sec',label:'Sidhu Moose Wala',tracks:['295'],links:{'Apple Music':'https://music.apple.com/us/song/295/1826848930',Spotify:'https://open.spotify.com/track/5ira9VcDBJhaEVSrbHOlIK'}},
 {artist:'Sidhu Moose Wala',name:'The Last Ride',kind:'Song',image:'lastride.webp',date:'15 May 2022',runtime:'4 min 22 sec',label:'Sidhu Moose Wala',tracks:['The Last Ride'],links:{'Apple Music':'https://music.apple.com/us/song/the-last-ride/1826785702'}},
 {artist:'Arjan Dhillon',name:'Chobar',kind:'Album',image:'print16.webp'},
 {artist:'Cheema Y',name:'Anyway',kind:'Song',image:'print15.webp'},
 {artist:'Karan Aujla',name:'For a Reason',kind:'Song',image:'print8.webp'},
 {artist:'Diljit Dosanjh',name:'G.O.A.T.',kind:'Album',image:'print7.webp'},
 {artist:'Nirvair Pannu',name:'Nirvair Ness',kind:'Album',image:'print9.webp'},
 {artist:'Sidhu Moose Wala',name:'Ghostface Killah',kind:'Song',image:'ghostface.webp',date:'21 Sep 2026',runtime:'2 min 17 sec',label:'Sidhu Moose Wala',tracks:['Ghostface Killah'],links:{'Apple Music':'https://music.apple.com/us/song/ghostface-killah/6814478957','YouTube Music':'https://music.youtube.com/watch?v=Pq7UxbWeRU0'}},
 {artist:'Sidhu Moose Wala',name:'Moosetape',kind:'Album',image:'moosetape.webp',date:'17 May 2021',runtime:'1 hr 37 min',label:'Sidhu Moose Wala',links:{'Apple Music':'https://music.apple.com/us/album/moosetape/1826848583'},tracks:['Moosetape (Intro)',"Bitch I'm Back",'Burberry','Racks and Rounds','US','Moosedrilla','Boo Call (Skit)','Brown Shortie','Aroma','Real One (Skit)','GOAT','Sidhu Son','Chacha Huu (Skit)','Me and My Girlfriend','These Days','Ultimatum (Intro)','Signed to God','Regret','Pind Hood Damn Good','Malwa Block','B & W','Celebrity Killer','Invincible','Amli Talk (Skit)','G-Shit','Built Different','Trial Day (Skit)','Calaboose','Facts (Skit)','295','IDGAF','Power']}
];
library.push(...hits);
export const normal=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
export const canonicalArtist=s=>normal(s)==='sidhumoosewala'?'Sidhu Moose Wala':String(s||'').trim();
export function canonicalTitle(artist,title){
 const v=normal(title);
 if(normal(artist)==='sidhumoosewala'&&['ghostfacekilla','ghostfacekillah'].includes(v))return 'Ghostface Killah';
 return String(title||'').trim()
}
export function rank(list,artist,title){
 const a=normal(artist),t=normal(canonicalTitle(artist,title));
 if(!a||!t)return [];
 const score=(s,q)=>s===q?100:s.startsWith(q)?60:s.includes(q)?35:0;
 return list.map(x=>{let v=score(normal(x.artist),a),u=score(normal(x.name),t);
 return {x,n:u&&v?u*2+v+(x.kind==='Song'?1:0):0}}).filter(x=>x.n).sort((a,b)=>b.n-a.n).map(x=>x.x);
}
export function platform(url){
 try{
 const u=new URL(url);
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.pathname==='/')return '';
 return ({'open.spotify.com':apps[0],'spotify.link':apps[0],'music.apple.com':apps[1],'music.youtube.com':apps[2]})[u.hostname]||''
 }catch{return ''}
}
export function searchLink(app,artist,name){
 const q=encodeURIComponent((artist+' '+name).trim()).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29');
 return ['https://open.spotify.com/search/','https://music.apple.com/in/search?term=','https://music.youtube.com/search?q='][apps.indexOf(app)]+q;
}
export const isSearch=u=>/\/search[/?]/.test(u);
export const artwork=/^https:\/\/is[0-9]+(?:-ssl)?\.mzstatic\.com\/image\/[\w\-./%]+$/;
const length=ms=>ms?(Math.floor(ms/60000)+' min '+Math.floor(ms/1000%60)+' sec'):'';
const memo=new Map();
// Apple's cross-origin callback transport for downloaded file previews.
function previewRequest(url,signal){
 return new Promise((resolve,reject)=>{
  const callback='locMusic'+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
  const node=document.createElement('script');
  function cleanup(){
    node.remove();delete window[callback];clearTimeout(timer);
    signal?.removeEventListener('abort',cancel)
  }
  function cancel(){cleanup();reject(Error('Music lookup unavailable'))}
  const timer=setTimeout(cancel,6000);
  if(signal?.aborted)return cancel();
  signal?.addEventListener('abort',cancel,{once:true});
  window[callback]=value=>{cleanup();resolve(value)};
  node.onerror=cancel;
  node.src=url+'&callback='+callback;
  document.head.append(node);
 });
}
async function request(url,signal){
 let old=memo.get(url);
 if(old&&Date.now()<old.expiry)return old.value;
 if(typeof window!=='undefined'&&window.LOC_PREVIEW&&url.startsWith('https://itunes.apple.com/')){
   const value=await previewRequest(url,signal);
   if(memo.size>150)memo.delete(memo.keys().next().value);
   memo.set(url,{value,expiry:Date.now()+900000});
   return value;
 }
 const r=await fetch(url,{signal,redirect:'error'});
 if(!r.ok) throw Error('Catalogue unavailable');
 const value=await r.json();
 if(memo.size>150)memo.delete(memo.keys().next().value);
 memo.set(url,{value,expiry:Date.now()+900000});
 return value;
}
export function parseRows(rows){
 return (rows||[]).filter(x=>x.artistName&&artwork.test(x.artworkUrl100)&&platform(x.trackViewUrl||x.collectionViewUrl)==='Apple Music').map(x=>({
 name:(x.trackName||x.collectionName||'').replace(/ - (Single|EP)$/i,''),
 artist:x.artistName,kind:x.trackName?'Song':'Album',id:x.collectionId,
 image:x.artworkUrl100.replace('100x100bb','1000x1000bb'),
 date:x.releaseDate?new Date(x.releaseDate).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}):'',
 runtime:length(x.trackTimeMillis),label:(x.copyright||'').replace(/^[℗©]\s*\d{4}\s*/,'')||'',
 tracks:x.trackName?[x.trackName]:[],links:{'Apple Music':x.trackViewUrl||x.collectionViewUrl}
 }));
}
export async function catalogue(op,{artist='',title='',id,url,country='in'},signal=AbortSignal.timeout(6500)){
 country=/^[a-z]{2}$/.test(country)?country:'in';
 artist=canonicalArtist(artist);
 title=canonicalTitle(artist,title);
 const get=path=>request('https://itunes.apple.com/'+path,signal);
 const search=async term=>{
   const parts=await Promise.allSettled(['song','album'].map(entity=>get('search?country=in&media=music&entity='+entity+'&limit=15&term='+encodeURIComponent(term))));
   if(parts.every(p=>p.status==='rejected'))throw Error('Catalogue unavailable');
   return parseRows(parts.flatMap(p=>p.value?.results||[]));
 };
 if(op==='artists'){
   if(typeof artist!=='string'||artist.trim().length<2)return [];
   const data=await get('search?country=in&media=music&entity=musicArtist&limit=7&term='+encodeURIComponent(artist.slice(0,80)));
   return data.results.map(x=>x.artistName).filter(Boolean);
 }
 if(op==='release'){
   if(!/^\d{1,16}$/.test(id))throw Error('Invalid album');
   const all=(await get('lookup?country='+country+'&entity=song&limit=100&id='+id)).results;
   const rows=all.filter(x=>x.trackName);
   const label=all.find(x=>x.copyright)?.copyright?.replace(/^[℗©]\s*\d{4}\s*/,'');
   return {tracks:rows.map(x=>x.trackName),runtime:length(rows.reduce((sum,x)=>sum+(+x.trackTimeMillis||0),0)),...(label?{label}:{})};
 }
 if(op==='links'){
   if(!platform(url)||url.length>450||isSearch(url))throw Error('Invalid platform');
   const r=await request('https://api.song.link/v1-alpha.1/links?userCountry=IN&url='+encodeURIComponent(url),signal);
   const links={};
   ['spotify','appleMusic','youtubeMusic'].forEach((key,i)=>{
     const link=r.linksByPlatform?.[key]?.url;
     if(platform(link)===apps[i])links[apps[i]]=link;
   });
   return links;
 }
 if(op==='autofill'){
   const app=platform(url);
   if(!app||url.length>450||isSearch(url))throw Error('Paste a music link.');
   let u=new URL(url);
   if(app===apps[1]){
    const n=u.searchParams.get('i')||u.pathname.split('/').pop();
    if(!/^\d{1,16}$/.test(n))throw Error('Use a song or album link.');
    const region=u.pathname.split('/')[1];
    const code=/^[a-z]{2}$/.test(region)?region:'in';
    return parseRows((await get('lookup?country='+code+'&id='+n)).results).map(x=>({...x,country:code}));
   }
   if(app===apps[2])u.hostname='www.youtube.com';
   let data=await request((app===apps[0]?'https://open.spotify.com/oembed?url=':'https://www.youtube.com/oembed?format=json&url=')+encodeURIComponent(u.href),signal);
   if(!data.title)return [];
   return search(data.title.slice(0,120));
 }
 if(typeof artist!=='string'||typeof title!=='string'||!artist.trim()||!title.trim())return [];
 const rows=await search((artist.trim()+' '+title.trim()).slice(0,180));
 const matches=rank(rows,artist,title);
 const preset=rank(library,artist,title).find(x=>!x.image&&x.links?.['Apple Music']&&normal(x.name)===normal(title));
 if(preset&&!matches.some(x=>normal(x.name)===normal(title))){
   const id=preset.links['Apple Music'].split('/').pop();
   try{
    const extra=parseRows((await get('lookup?country=us&id='+id)).results);
    matches.unshift(...rank(extra,artist,title));
   }catch{}
 }
 return matches.slice(0,9);
}
