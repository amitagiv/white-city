/* ---------- layered textures (albedo + normal + roughness + emissive) ---------- */
function canvasTex(c,srgb,repeat){const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
function normalFrom(hc,str){
  const S=hc.width,H=hc.height,src=hc.getContext('2d').getImageData(0,0,S,H).data,c=document.createElement('canvas');c.width=S;c.height=H;const g=c.getContext('2d'),im=g.createImageData(S,H),d=im.data;
  for(let y=0;y<H;y++)for(let x=0;x<S;x++){const l=src[(y*S+(x+S-1)%S)*4],r=src[(y*S+(x+1)%S)*4],u=src[(((y+H-1)%H)*S+x)*4],b=src[(((y+1)%H)*S+x)*4];let nx=(l-r)*str/255,ny=(b-u)*str/255;const q=1/Math.sqrt(nx*nx+ny*ny+1),k=(y*S+x)*4;d[k]=(nx*q*.5+.5)*255;d[k+1]=(ny*q*.5+.5)*255;d[k+2]=(q*.5+.5)*255;d[k+3]=255}
  g.putImageData(im,0,0);return c;
}
function layers(S,fillA,fillH,rough,metal,paint){
  const m=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c},A=m(),H=m(),R=m(),E=m();
  const a=A.getContext('2d'),h=H.getContext('2d'),r=R.getContext('2d'),e=E.getContext('2d');
  const rc=(ro,me)=>'rgb(0,'+(ro*255|0)+','+(me*255|0)+')',hc=v=>'rgb('+v+','+v+','+v+')';
  a.fillStyle=fillA;a.fillRect(0,0,S,S);h.fillStyle=hc(fillH);h.fillRect(0,0,S,S);r.fillStyle=rc(rough,metal);r.fillRect(0,0,S,S);e.fillStyle='#000';e.fillRect(0,0,S,S);
  const box=(x,y,w,q,ca,ch,ro,me)=>{if(ca){a.fillStyle=ca;a.fillRect(x,y,w,q)}if(ch!==undefined&&ch!==null){h.fillStyle=hc(ch);h.fillRect(x,y,w,q)}if(ro!==undefined){r.fillStyle=rc(ro,me||0);r.fillRect(x,y,w,q)}};
  paint({a,h,r,e,box,S,rc,hc});return{A,H,R,E};
}
const GLASSC=['#2c4753','#28404d','#334f5a','#2a4a50'];
function paneGlass(g,x,y,w,h,k){const gr=g.createLinearGradient(x,y,x+w*.6,y+h);gr.addColorStop(0,'#5f8798');gr.addColorStop(.35,k||spick(GLASSC));gr.addColorStop(1,'#1c2f38');g.fillStyle=gr;g.fillRect(x,y,w,h)}
function facade(style){
  const S=1024,n=8,q=S/n,lit=[];
  const L=layers(S,'#ffffff',150,style===2?.3:.9,0,({a,h,e,box,r,rc})=>{
    for(let i=0;i<900;i++){const v=sr();a.fillStyle=v<.5?'rgba(120,118,108,'+sr()*.05+')':'rgba(255,255,255,'+sr()*.05+')';a.fillRect(sr()*S,sr()*S,sr()*60,sr()*30)}
    if(style!==2)for(let i=0;i<9000;i++){h.fillStyle='rgba('+(sr()<.5?'0,0,0':'255,255,255')+','+sr()*.1+')';h.fillRect(sr()*S,sr()*S,2,2)}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const X=x*q,Y=y*q;let w=null;
      if(style===0){ // ribbon windows with deep reveal
        box(X,Y+30,q,58,'#d9ddd8',120);box(X,Y+36,q,48,null,40,.12,.35);paneGlass(a,X,Y+36,q,48);
        box(X,Y+36,5,48,'#e9ece8',110,.6);box(X+62,Y+36,4,48,'#dfe3df',100,.6);box(X,Y+58,q,3,'#dfe3df',100,.6);
        a.fillStyle='rgba(8,20,28,.5)';a.fillRect(X,Y+36,q,9);box(X,Y+22,q,9,'#f6f6f2',215);box(X,Y+86,q,6,'#eceae2',205);
        const v=sr();if(v<.3){a.fillStyle='rgba(240,236,222,.75)';a.fillRect(X+6,Y+37,54*sr(),46)}else if(v<.45){a.fillStyle='rgba(226,232,232,.5)';a.fillRect(X+8,Y+37,50,20)}
        if(Math.random()<.42){const sc=['#cfcac0','#b9bdb8','#d8d2c4','#9fa7a3','#e2ddd2'][Math.floor(Math.random()*5)],sh=6+Math.random()*40,sw=Math.random()<.5?q:62,ox=sw<q&&Math.random()<.5?66:0;a.fillStyle=sc;a.fillRect(X+ox,Y+36,sw,sh);for(let k=3;k<sh;k+=4){a.fillStyle='rgba(0,0,0,.13)';a.fillRect(X+ox,Y+36+k,sw,1.4)}h.fillStyle='rgb(150,150,150)';h.fillRect(X+ox,Y+36,sw,sh);a.fillStyle='rgba(60,60,55,.5)';a.fillRect(X+ox,Y+36+sh-2,sw,2)}
        w=[X+6,Y+38,56,44];
        if(sr()<.6)w[2]=118;
      }else if(style===1){
        box(X+20,Y+16,88,98,'#e6e2d6',205);box(X+26,Y+22,76,86,'#cfc9ba',60);box(X+31,Y+27,66,76,null,40,.12,.35);paneGlass(a,X+31,Y+27,66,76);
        box(X+62,Y+27,4,76,'#f0ede4',110,.6);box(X+31,Y+60,66,3,'#f0ede4',110,.6);a.fillStyle='rgba(8,20,28,.45)';a.fillRect(X+31,Y+27,66,10);
        box(X+14,Y+112,100,8,'#f2efe6',225);a.fillStyle='rgba(60,60,50,.16)';a.fillRect(X+18,Y+120,92,7);
        const sh=sr();if(sh<.62){const hh=14+sr()*60,col=spick(['#8fa9a0','#c7c2b2','#a9c0c6','#d6cfc0']);box(X+31,Y+27,66,hh,col,140,.7);for(let k=4;k<hh;k+=6){a.fillStyle='rgba(0,0,0,.14)';a.fillRect(X+31,Y+27+k,66,2);h.fillStyle='rgb(90,90,90)';h.fillRect(X+31,Y+27+k,66,2)}}
        w=[X+32,Y+28,64,74];
      }else if(style===2){
        const b=.8+sr()*.4;a.fillStyle='rgb('+(58*b|0)+','+(104*b|0)+','+(128*b|0)+')';a.fillRect(X,Y,q,q);r.fillStyle=rc(.07+sr()*.07,.75);r.fillRect(X,Y,q,q);h.fillStyle='rgb(110,110,110)';h.fillRect(X,Y,q,q);
        const gr=a.createLinearGradient(X,Y,X+q,Y+q);gr.addColorStop(0,'rgba(255,255,255,.2)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,10,20,.22)');a.fillStyle=gr;a.fillRect(X,Y,q,q);
        box(X,Y,q,16,'#8c9aa0',190,.35,.6);box(X,Y+14,q,3,'#3b474c',60,.5,.4);box(X,Y,6,q,'#b9c4c8',215,.3,.7);box(X+64,Y,3,q,'#7f8d93',170,.35,.6);
        w=[X+10,Y+22,q-14,q-30];
      }else if(style===3){
        for(let k=0;k<4;k++)for(let m=0;m<3;m++){const bx=X+m*44-(k%2?20:0),v=sr()*.14;a.fillStyle='rgba('+(sr()<.5?'120,86,44':'255,244,214')+','+v+')';a.fillRect(bx,Y+k*32,43,31);h.fillStyle='rgb('+(140+sr()*50|0)+',0,0)';const hv=140+sr()*50|0;h.fillStyle='rgb('+hv+','+hv+','+hv+')';h.fillRect(bx+1,Y+k*32+1,42,30)}
        a.strokeStyle='rgba(104,76,42,.4)';h.strokeStyle='rgb(70,70,70)';a.lineWidth=2;h.lineWidth=3;for(let k=0;k<4;k++)for(let m=0;m<4;m++){const bx=X+m*44-(k%2?20:0);a.strokeRect(bx,Y+k*32,44,32);h.strokeRect(bx,Y+k*32,44,32)}
        const arch=(g,c,ix,top,wd,bt)=>{g.fillStyle=c;g.beginPath();g.arc(X+64,Y+top+wd/2,wd/2,PI,0);g.rect(X+64-wd/2,Y+top+wd/2,wd,bt-top-wd/2);g.fill()};
        arch(a,'#f1e4c6',0,20,76,112);arch(h,'rgb(215,215,215)',0,20,76,112);const wc=spick(['#2d6f86','#31464c','#3f7a6a','#7a4a2c']);
        arch(a,wc,0,30,56,106);arch(h,'rgb(60,60,60)',0,30,56,106);arch(r,rc(.45,.05),0,30,56,106);
        a.fillStyle='rgba(0,0,0,.35)';a.fillRect(X+62,Y+34,4,72);for(let k=62;k<104;k+=7){a.fillStyle='rgba(0,0,0,.2)';a.fillRect(X+38,Y+k,52,2)}a.fillStyle='rgba(10,26,32,.75)';a.beginPath();a.arc(X+64,Y+57,22,PI,0);a.fill();
        box(X+28,Y+108,72,7,'#e8d8b4',225);w=[X+42,Y+60,44,42];
      }else{ // office: concrete grid
        box(X,Y,q,q,'#dfe1df',175);box(X+14,Y+18,q-28,q-34,'#7b8488',60);box(X+20,Y+22,q-40,q-46,null,35,.1,.5);paneGlass(a,X+20,Y+22,q-40,q-46,'#31505f');box(X+62,Y+22,4,q-46,'#4b575c',80,.4,.5);
        a.fillStyle='rgba(5,14,20,.5)';a.fillRect(X+20,Y+22,q-40,12);box(X,Y+116,q,6,'#f1f2f0',235);box(X+4,Y,6,q,'#eef0ee',230);
        w=[X+21,Y+24,q-42,q-50];
      }
      if(sr()<(style===2||style===4?.46:.4))lit.push([w,spick(['#ffcf88','#ffe0a8','#ffbf6a','#e8f1ff','#ffd79a'])]);
    }
    for(const[w,c]of lit){e.globalAlpha=.45+sr()*.55;const gr=e.createLinearGradient(0,w[1],0,w[1]+w[3]);gr.addColorStop(0,c);gr.addColorStop(1,'#8a5a26');e.fillStyle=gr;e.fillRect(...w);e.globalAlpha=.5;e.fillStyle='#000';if(sr()<.5)e.fillRect(w[0],w[1],w[2]*(.12+sr()*.25),w[3]);if(sr()<.35)e.fillRect(w[0]+w[2]*sr()*.7,w[1]+w[3]*.45,w[2]*.16,w[3]*.55)}
    e.globalAlpha=1;
  });
  const R=canvasTex(L.R,false,true);
  return new THREE.MeshStandardMaterial({map:canvasTex(L.A,true,true),normalMap:canvasTex(normalFrom(L.H,style===2?1.6:2.6),false,true),roughnessMap:R,metalnessMap:R,roughness:1,metalness:1,emissiveMap:canvasTex(L.E,true,true),emissive:0xffffff,emissiveIntensity:0,vertexColors:true,envMapIntensity:style===2?1.15:.5});
}
const FAC=[0,1,2,3,4].map(facade);
function ground(S,fill,paint,str){const L=layers(S,fill,128,.9,0,paint);return{map:canvasTex(L.A,true,true),normalMap:canvasTex(normalFrom(L.H,str),false,true)}}
const grain=(g,h,S,n,cols,sz)=>{for(let i=0;i<n;i++){g.fillStyle=spick(cols);g.fillRect(sr()*S,sr()*S,sz,sz);const v=sr()*255|0;h.fillStyle='rgba('+v+','+v+','+v+',.35)';h.fillRect(sr()*S,sr()*S,sz,sz)}};
const gAsphalt=ground(512,'#57595c',({a,h})=>{grain(a,h,512,16000,['rgba(120,122,126,.3)','rgba(30,32,36,.3)','rgba(150,150,150,.16)'],1.6);
  for(let i=0;i<26;i++){a.fillStyle='rgba(38,40,44,'+(.06+sr()*.1)+')';a.beginPath();a.ellipse(sr()*512,sr()*512,20+sr()*60,12+sr()*40,sr()*3,0,7);a.fill()}
  for(let i=0;i<9;i++){a.strokeStyle='rgba(30,31,34,.6)';h.strokeStyle='rgb(40,40,40)';a.lineWidth=1.4;h.lineWidth=2;a.beginPath();h.beginPath();let x=sr()*512,y=sr()*512;a.moveTo(x,y);h.moveTo(x,y);for(let k=0;k<9;k++){x+=srr(-26,26);y+=srr(-26,26);a.lineTo(x,y);h.lineTo(x,y)}a.stroke();h.stroke()}
  a.fillStyle='rgba(44,46,50,.5)';a.fillRect(300,60,130,90);a.strokeStyle='rgba(25,26,28,.6)';a.strokeRect(300,60,130,90)},1.1);
const gPave=ground(512,'#bdb9ae',({a,h})=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const ox=(y%2)*32,v=182+sr()*34|0,X=x*64+ox-32;a.fillStyle='rgb('+v+','+(v-3)+','+(v-13)+')';h.fillStyle='rgb('+(175+sr()*40|0)+',0,0)';const hv=170+sr()*40|0;h.fillStyle='rgb('+hv+','+hv+','+hv+')';for(const o of[0,512]){a.fillRect(X+o+1.5,y*64+1.5,61,61);h.fillRect(X+o+3,y*64+3,58,58)}}grain(a,h,512,9000,['rgba(90,84,72,.14)','rgba(255,255,250,.14)'],2);
  for(let i=0;i<22;i++){a.fillStyle='rgba(70,64,54,.1)';a.beginPath();a.arc(sr()*512,sr()*512,3+sr()*16,0,7);a.fill()}},1.8);
const gSand=ground(512,'#e8d5a6',({a,h})=>{grain(a,h,512,22000,['rgba(255,246,214,.35)','rgba(160,132,84,.2)'],1.6);for(let i=0;i<120;i++){const x=sr()*512,y=sr()*512,w=40+sr()*80;for(const o of[-512,0,512]){h.strokeStyle='rgba(255,255,255,.35)';h.lineWidth=5;h.beginPath();h.moveTo(x+o,y);h.quadraticCurveTo(x+o+w/2,y-10,x+o+w,y);h.stroke();a.strokeStyle='rgba(150,122,76,.14)';a.lineWidth=3;a.beginPath();a.moveTo(x+o,y+4);a.quadraticCurveTo(x+o+w/2,y-6,x+o+w,y+4);a.stroke()}}},1.5);
const gGrass=ground(512,'#648f45',({a,h})=>{for(let i=0;i<16000;i++){const x=sr()*512,y=sr()*512,l=3+sr()*7;a.strokeStyle=spick(['rgba(150,192,92,.4)','rgba(58,98,42,.45)','rgba(104,150,66,.5)','rgba(178,186,98,.22)']);a.lineWidth=1.2;a.beginPath();a.moveTo(x,y);a.lineTo(x+srr(-2,2),y-l);a.stroke();h.fillStyle='rgba(255,255,255,.1)';h.fillRect(x,y,1.5,l)}for(let i=0;i<60;i++){a.fillStyle=spick(['#f3f0d8','#f2d25a','#d9a7c7']);a.fillRect(sr()*512,sr()*512,2.2,2.2)}},1.3);
const gTile=ground(256,'#eeeae0',({a,h})=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=(x+y)%2;a.fillStyle=v?'#f4f1e8':'#dcd8cc';a.fillRect(x*64+1,y*64+1,62,62);h.fillStyle='rgb(190,190,190)';h.fillRect(x*64+2,y*64+2,60,60)}},1);
const gWood=ground(512,'#b98d5c',({a,h})=>{for(let k=0;k<8;k++){const v=sr()*.16;a.fillStyle='rgba('+(sr()<.5?'70,42,18':'255,226,180')+','+v+')';a.fillRect(0,k*64,512,63);for(let i=0;i<26;i++){a.strokeStyle='rgba(84,54,26,'+(.05+sr()*.13)+')';a.lineWidth=1+sr()*2;const y=k*64+sr()*64;a.beginPath();a.moveTo(0,y);a.bezierCurveTo(160,y+srr(-5,5),340,y+srr(-5,5),512,y);a.stroke()}a.fillStyle='rgba(40,24,10,.55)';a.fillRect(0,k*64+62,512,2);h.fillStyle='rgb(40,40,40)';h.fillRect(0,k*64+61,512,3)}},1.2);
// water normals
const waterTex=(()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,S,S);for(let i=0;i<420;i++){const x=sr()*S,y=sr()*S,r=8+sr()*30,l=sr()<.5;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,l?'rgba(255,255,255,.16)':'rgba(0,0,0,.16)');gr.addColorStop(1,l?'rgba(255,255,255,0)':'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}return canvasTex(normalFrom(c,3.2),false,true)})();
waterTex.repeat.set(150,150);
const softTex=tex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const leafTex=tex(256,256,g=>{g.clearRect(0,0,256,256);for(let i=0;i<150;i++){const a=sr()*7,r=Math.sqrt(sr())*104,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,s=13+sr()*15;g.save();g.translate(x,y);g.rotate(sr()*7);const v=sr();g.fillStyle=v<.35?'#4c7a35':v<.7?'#699a45':v<.9?'#86b457':'#a5c468';g.beginPath();g.ellipse(0,0,s,s*.42,0,0,7);g.fill();g.strokeStyle='rgba(30,60,20,.35)';g.lineWidth=1;g.beginPath();g.moveTo(-s,0);g.lineTo(s,0);g.stroke();g.restore()}});
const frondTex=tex(128,512,g=>{g.clearRect(0,0,128,512);for(let y=506;y>8;y-=7){const t=1-y/512,w=58*Math.sin(Math.min(1,(t+.06)*1.6)*PI*.5)*(1-t*t*.75);for(const s of[-1,1]){g.strokeStyle=spick(['#54863a','#6d9d47','#477332','#86ad52']);g.lineWidth=5;g.beginPath();g.moveTo(64,y);g.quadraticCurveTo(64+s*w*.5,y-14,64+s*w,y-26);g.stroke()}}g.strokeStyle='#8a8f4c';g.lineWidth=6;g.beginPath();g.moveTo(64,512);g.lineTo(64,10);g.stroke()});
const railTex=tex(128,128,g=>{g.clearRect(0,0,128,128);g.fillStyle='#3a4449';g.fillRect(0,4,128,10);g.fillRect(0,112,128,8);for(let x=4;x<128;x+=16)g.fillRect(x,4,5,112)},true);
const SIGNS=['פלאפל מזל','מכולת שושי','קיוסק 24','בורקס של אמא','מספרת דני','פיצוחי השוק','קפה נמל','סטודיו כחול','חומוס ים','גלידה גל','ספרי לבנה','דגי הרציף','אופניים','מאפיית לחם','פרחי נעמי','בית מרקחת','צילום מהיר','מוזיקה ישנה','תיקון נעליים','חייט השכונה'];
const signTex=tex(1024,512,g=>{const cols=['#b8392c','#1d6f86','#e9a23b','#2f5d3a','#513a72','#f3f0e6','#22333b','#c2527a'];for(let k=0;k<20;k++){const x=(k%4)*256,y=Math.floor(k/4)*64;const c=cols[k%8];g.fillStyle=c;g.fillRect(x,y,256,64);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.strokeRect(x+5,y+5,246,54);g.fillStyle=c==='#f3f0e6'||c==='#e9a23b'?'#1d2a2e':'#fff';g.font='800 36px Assistant, Arial';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText(SIGNS[k],x+128,y+34,236)}
  const big=[['הכול בכלים','#4b2f7a'],['בית חולים','#f4f4f2'],['משטרת העיר','#1f3f7a'],['מוסך הכחול','#0f7377']];big.forEach(([t,c],k)=>{const x=(k%2)*512,y=320+Math.floor(k/2)*96;g.fillStyle=c;g.fillRect(x,y,512,96);g.fillStyle=k===1?'#c22f2f':'#fff';g.font='800 60px Assistant, Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+256,y+52,480)})});
const signUV=k=>[(k%4)/4+.002,1-(Math.floor(k/4)+1)/8+.003,(k%4+1)/4-.002,1-Math.floor(k/4)/8-.003];
const bigUV=k=>[(k%2)/2+.002,1-(320+(Math.floor(k/2)+1)*96)/512+.003,(k%2+1)/2-.002,1-(320+Math.floor(k/2)*96)/512-.003];
// closed storefronts, 4 variants side by side
const frontTex=tex(1024,256,g=>{for(let k=0;k<4;k++){const x=k*256;g.fillStyle='#20343c';g.fillRect(x,0,256,256);
  if(k<3){const gr=g.createLinearGradient(x,0,x,256);gr.addColorStop(0,'#7d6b4c');gr.addColorStop(1,'#3a3328');g.fillStyle=gr;g.fillRect(x+10,10,236,236);for(let s=0;s<3;s++){g.fillStyle='#59482f';g.fillRect(x+14,78+s*62,160,6);for(let i=0;i<7;i++){const hh=18+sr()*30;g.fillStyle=spick(['#d9483b','#2b7f9e','#f2eee2','#e8b23f','#4f8a5f','#b06aa0','#ee8fa0']);g.fillRect(x+18+i*22,78+s*62-hh,15,hh)}}
    g.fillStyle=k===0?'#6d3d2a':'#2b4a52';g.fillRect(x+182,16,62,230);g.fillStyle='#4d707c';g.fillRect(x+190,26,46,130);g.fillStyle='#e0c060';g.fillRect(x+190,176,7,22);g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(x+20,240);g.lineTo(x+110,14);g.lineTo(x+150,14);g.lineTo(x+60,240);g.fill();g.strokeStyle='#d9d4c4';g.lineWidth=8;g.strokeRect(x+6,6,244,246);g.fillStyle='#d9d4c4';g.fillRect(x+176,6,6,246)}
  else{for(let y=0;y<256;y+=12){g.fillStyle=y%24?'#9aa3a6':'#868f92';g.fillRect(x+8,y,240,12);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+8,y+10,240,2)}g.font='800 44px Assistant,Arial';g.fillStyle='rgba(200,70,60,.55)';g.textAlign='center';g.fillText('סגור',x+128,140)}}});
const frontUV=k=>[k/4+.004,.01,(k+1)/4-.004,.99];

