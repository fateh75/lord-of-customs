export function drawAlbum(ctx,d,image){
 const {width:w,height:h}=ctx.canvas;
 ctx.save();
 ctx.fillStyle=d.frame||'#ffffff';
 ctx.fillRect(0,0,w,h);
 const hex=(d.frame||'#ffffff').slice(1);
 const dark=[.299,.587,.114].reduce((s,v,i)=>s+v*parseInt(hex.slice(2*i,2*i+2),16),0)<140;
 const ink=dark?'#ffffff':'#101010';
 const inset=Math.min(w/736,h/985);
 ctx.translate((w-736*inset)/2,(h-985*inset)/2);
 ctx.scale(inset,inset);
 const crop= 
 d.front==='print5.webp'?[119/720,117/1018,502/720,502/1018]:[0,0,1,1];
 let colors=d.front==='print5.webp'?['#a68d7d','#5a595a','#772422','#24262b']:['#bababa','#777777','#c80000','#101010'];
 ctx.save();
 ctx.beginPath();ctx.rect(48,17,640,668);ctx.clip();
 if(image){
   const [x,y,a,b]=crop.map((v,i)=>v*(i%2?image.naturalHeight:image.naturalWidth));
   const scale=Math.max(640/a,668/b)*(d.zoom||100)/100;
   ctx.drawImage(image,x,y,a,b,48+(640-a*scale)*(d.x??50)/100,17+(668-b*scale)*(d.y??50)/100,a*scale,b*scale);
   if(d.front!=='print5.webp'&&!/^https/.test(d.front)){
    try{
      const sm=document.createElement('canvas');sm.width=sm.height=8;let m=sm.getContext('2d');m.drawImage(image,0,0,8,8);
      const bytes=m.getImageData(0,0,8,8).data;
      let rgb=Array.from({length:64},(_,i)=>[...bytes.slice(i*4,i*4+3)]).sort((a,b)=>b[0]+b[1]+b[2]-a[0]-a[1]-a[2]);
      colors=[rgb[4],rgb[24],rgb.slice().sort((a,b)=>Math.max(...b)-Math.min(...b)-Math.max(...a)+Math.min(...a))[0],rgb[59]].map(c=>'rgb('+c.join(',')+')');
    }catch{}
   }
 }else{
   ctx.fillStyle=dark?'#fff2':'#0001';ctx.fillRect(48,17,640,668);
   ctx.fillStyle=ink;ctx.font='bold 30px Arial';ctx.textAlign='center';ctx.fillText('Choose a cover',368,365);
 }
 ctx.restore();
 ctx.fillStyle=ink;
 function write(str,x,y,size,width,bold=false,spread=0,right=false){
   if(!str)return;
   ctx.font=(bold?'900 ':'400 ')+size+'px '+(bold?'"Arial Black",Arial':'Arial');
   ctx.textAlign=right?'right':'left';
   if('letterSpacing' in ctx)ctx.letterSpacing=spread+'px';
   ctx.fillText(str,x,y,width);
 }
 const name=(d.caption||'Song / album').toUpperCase(),artist=(d.artist||'Artist').toUpperCase();
 write(name,49,744,43,640,true,4);
 write(artist,50,804,32,449,false,8);
 ctx.beginPath();ctx.arc(522,792,5,0,Math.PI*2);ctx.fill();
 colors.forEach((color,i)=>{ctx.fillStyle=color;ctx.fillRect(549+i*34,780,34,25)});
 ctx.fillStyle=ink;ctx.fillRect(50,816,636,1.6);
 let tracks=d.tracks?.length?d.tracks:[d.caption].filter(Boolean);
 const columns=tracks.length>14?3:2,rows=Math.max(4,Math.ceil(tracks.length/columns)),step=Math.min(28,138/rows);
 tracks.forEach((t,i)=>write((i+1)+'.  '+t,50+Math.floor(i/rows)*460/columns,844+i%rows*step,Math.min(15,step*.86),444/columns,false,.55));
 const info=[['Release date',d.date],['Run time',d.runtime],['Released by',d.label||d.artist]].filter(x=>x[1]);
 info.forEach(([k,v],i)=>{write(k,685,844+48*i,15,167,false,.7,true);write(v,685,861+48*i,15,167,false,.55,true)});
 ctx.restore();
}
