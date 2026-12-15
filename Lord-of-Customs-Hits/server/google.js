import {catalogue,canonicalArtist,canonicalTitle,rank,normal} from '../src/music.js';

// Only use release identifiers from Google's Apple Music results. Never use
// untrusted thumbnails or forward arbitrary URLs to the image download route.
const cache=new Map();
let recent=[];
export async function googleReleases({artist,title},key,signal=AbortSignal.timeout(6000)){
 if(!key)return [];
 artist=canonicalArtist(artist).slice(0,80);
 title=canonicalTitle(artist,title).slice(0,100);
 if(normal(artist).length<2||!normal(title))return [];
 const term=artist+' '+title+' site:music.apple.com';
 const hit=cache.get(term);
 if(hit&&hit.until>Date.now())return hit.list;
 recent=recent.filter(t=>t>Date.now()-60000);
 if(recent.length>=12)return [];
 recent.push(Date.now());
 const q=new URLSearchParams({engine:'google',q:term,gl:'in',hl:'en',api_key:key});
 const response=await fetch('https://serpapi.com/search.json?'+q,{signal,redirect:'error'});
 if(!response.ok)throw Error('Search unavailable');
 const data=await response.json();
 const releases=new Map();
 for(const item of data.organic_results||[]){
   try{
    const u=new URL(item.link);
    if(u.origin!=='https://music.apple.com'||!/^\/[a-z]{2}\/(album|song)\//.test(u.pathname))continue;
    const id=u.searchParams.get('i')||u.pathname.split('/').pop();
    if(!/^\d{1,16}$/.test(id)||releases.has(id))continue;
    releases.set(id,u.href);
    if(releases.size===3)break;
   }catch{}
 }
 const found=await Promise.allSettled([...releases.values()].map(url=>catalogue('autofill',{url},signal)));
 const list=rank(found.flatMap(r=>r.value||[]),artist,title).map(row=>({...row,source:'Google'}));
 if(cache.size>=300)cache.delete(cache.keys().next().value);
 cache.set(term,{until:Date.now()+3600000,list});
 return list;
}
