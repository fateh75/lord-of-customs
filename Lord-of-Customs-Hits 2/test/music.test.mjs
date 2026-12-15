import {test} from 'node:test';
import assert from 'node:assert/strict';
import {library,apps,searchLink,platform,rank,catalogue,parseRows,isSearch} from '../src/music.js';
import {seed,quote,act,options,types} from '../src/model.js';
import {serve} from '../server/service.js';
import {drawAlbum} from '../src/print.js';
import {existsSync} from 'node:fs';
const song={artistName:'Example Artist',trackName:'The Song',trackViewUrl:'https://music.apple.com/in/album/example/123?i=456',artworkUrl100:'https://is1-ssl.mzstatic.com/image/thumb/example/100x100bb.jpg',collectionId:123,trackTimeMillis:142000};
const album={...song,trackName:null,collectionName:'The Album',collectionViewUrl:'https://music.apple.com/in/album/example/123',trackViewUrl:null};
test('local prefix ranking, artist isolation and all bundled studio images',()=>{
 assert.equal(rank(library,'sidh','29')[0].name,'295');
 assert.equal(rank(library,'Karan','aujla')[0].name,'Aujla Szn 1');
 assert.equal(rank(library,'Arjan','295').length,0);
 assert.equal(rank(library,'Sidhu Moosewala','snit')[0].name,'Snitches Get Stitches');
 const db=seed();
 assert.equal(new Set(db.products.map(p=>p.image)).size,98);
 for(const x of [...db.products,...library])if(x.image&&!x.image.startsWith('https:'))assert(existsSync('public/'+x.image));
});
test('trusted catalogue images and link types only',()=>{
 assert.equal(parseRows([song])[0].image.endsWith('/1000x1000bb.jpg'),true);
 assert.equal(parseRows([{...song,artworkUrl100:'https://example.org/image.png'}]).length,0);
 assert.equal(platform('https://open.spotify.com.fake/track/123'),'');
 assert.equal(platform('https://music.youtube.com@fake.invalid/watch?v=abc'),'');
 for(const app of apps){
  const link=searchLink(app,'Artist & Co','ਇੱਕ');
  assert.equal(platform(link),app);
  assert(isSearch(link));
 }
});
test('live API contract, release data, artist suggestions, links and cache using provider fixtures',async t=>{
 let calls=0;
 t.mock.method(globalThis,'fetch',async href=>{
  calls++;
  const u=new URL(href);
  if(u.hostname==='api.song.link')return Response.json({linksByPlatform:{spotify:{url:'https://open.spotify.com/track/test'},youtubeMusic:{url:'https://example.org'}}});
  const entity=u.searchParams.get('entity');
  return Response.json({results:entity==='album'?[album]:entity==='musicArtist'?[{artistName:song.artistName}]:[song]})
 });
 async function query(op,body){
   const req=new Request('https://shop.test/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...body})});
   const res=await serve(req,{});
   assert.equal(res.status,200);
   return res.json()
 }
 const data={artist:'Example Artist',title:'The'};
 const result=await query('findMusic',data);
 assert.equal(result.length,2);
 assert.deepEqual(result.map(x=>x.kind).sort(),['Album','Song']);
 await query('findMusic',data);
 assert.equal(calls,2);
 assert.deepEqual(await query('artists',data),['Example Artist']);
 assert.deepEqual(await query('release',{id:123}),{runtime:'2 min 22 sec',tracks:['The Song']});
 assert.deepEqual(await query('links',{url:song.trackViewUrl}),{Spotify:'https://open.spotify.com/track/test'});
 assert.equal((await query('autofill',{url:song.trackViewUrl}))[0].name,'The Song');
 await assert.rejects(catalogue('release',{id:'invalid'}));
});
test('poster renderer paints cover, title, colour blocks and numbered tracks',()=>{
 let labels=[],photos=[],boxes=[];
 const ctx={canvas:{width:1200,height:1600},save(){},restore(){},translate(){},scale(){},beginPath(){},rect(){},clip(){},arc(){},fill(){},fillRect(...args){boxes.push([this.fillStyle,...args])},fillText(s){labels.push(s)},drawImage(...args){photos.push(args)}};
 const x=library[1];
 drawAlbum(ctx,{...x,caption:x.name,front:x.image,frame:'#252525'},{naturalWidth:720,naturalHeight:1018});
 assert.equal(photos.length,1);
 assert.equal(boxes[0][0],'#252525');
 assert(labels.includes(x.name.toUpperCase()));
 assert(labels.includes('5.  Aujla Szn'));
 assert(labels.includes('Run time'));
 assert(labels.includes(x.date));
});
for (const type of types) test(type+' album order keeps proofs, colour, artwork and each NFC app',()=>{
 const db=seed(),p=db.products.find(x=>x.type===type);
 for(const app of apps){
  const item={id:p.id,option:options(p)[0].label,qty:1,layout:'album',artist:'Karan Aujla',caption:'Aujla Szn 1',front:'print5.webp',frame:'#b6d9ff',platform:app,link:searchLink(app,'Karan Aujla','Aujla Szn 1'),tracks:library[1].tracks,runtime:'18 min 45 sec',date:'25 Sep 2026',label:'Karan Aujla Music'};
  if(type==='Notebooks')Object.assign(item,{back:'print19.webp',paper:'Grid'});
  const payload={op:'place',items:[item],name:'Test',method:'Confirm first',pin:'140603',phone:'9999999999',address:'Address',city:'Chandigarh',state:'Chandigarh'};
  act(db,{...payload,total:quote(db,payload).total});
  const stored=db.orders[0].items[0];
  for(const k of Object.keys(item))assert.deepEqual(stored[k],item[k]);
  assert.equal(stored.align,'NFC only');
  assert.throws(()=>quote(db,{items:[{...item,platform:'invalid'}]}));
  assert.throws(()=>quote(db,{items:[{...item,frame:'blue'}]}));
 }
});
import {googleReleases} from '../server/google.js';
test('screenshot spelling loads the official offline cover and saves album details',()=>{
 const row=rank(library,'Sidhu moosewala','ghostface killa')[0];
 assert.equal(row.name,'Ghostface Killah');
 assert.equal(row.image,'ghostface.webp');
 assert.equal(row.runtime,'2 min 17 sec');
 assert.equal(library[0].tracks.length,8);
 const db=seed(),p=db.products.find(x=>x.type===types[0]);
 for(const x of library.filter(r=>!r.image.startsWith('print'))){
 const item={id:p.id,option:options(p)[0].label,qty:1,layout:'album',artist:x.artist,caption:x.name,front:x.image,frame:'#ffffff',platform:'Apple Music',link:x.links['Apple Music'],tracks:x.tracks,runtime:x.runtime,date:x.date,label:x.label};
 const checked=quote(db,{items:[item]});
 assert.equal(checked.items[0].front,x.image);
 assert.deepEqual(checked.items[0].tracks,x.tracks)
 }
});
test('Google results feed only official Apple IDs into catalogue lookup',async t=>{
 const input={artist:'Sidhu moosewala',title:'ghostface killa'};
 const link='https://music.apple.com/us/song/ghostface-killah/6814478957';
 let calls=0;
 t.mock.method(globalThis,'fetch',async href=>{
   calls++;
   const u=new URL(href);
   if(u.hostname==='serpapi.com'){
    assert.match(u.searchParams.get('q'),/Sidhu Moose Wala Ghostface Killah/);
    return Response.json({organic_results:[{link:'https://example.com/us/album/fake/123'},{link}]});
   }
   assert.equal(u.hostname,'itunes.apple.com');
   assert.equal(u.searchParams.get('id'),'6814478957');
   return Response.json({results:[{...song,trackName:'Ghostface Killah',artistName:'Sidhu Moose Wala & MXRCI',trackViewUrl:link,releaseDate:'2026-09-21',trackTimeMillis:137000}]});
 });
 assert.deepEqual(await googleReleases(input,''),[]);
 const rows=await googleReleases(input,'fixture');
 assert.equal(rows[0].source,'Google');
 assert.equal(rows[0].runtime,'2 min 17 sec');
 assert.equal(rows[0].country,'us');
 assert.deepEqual(await googleReleases(input,'fixture'),rows);
 assert.equal(calls,2);
});
