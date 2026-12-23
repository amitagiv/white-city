  // ---------------------------------------------------------------- v67: the real shops of המרכז של קרסו (B1115) and קניון אבן יהודה (B1267).
  // Each shop (names from OpenStreetMap / Overture, positions projected from the POI onto the shop glass and spread along it) gets
  // its own glass door, a lit brand fascia sign, a hanging blade sign under the gallery, category street furniture (parasols in the
  // brand colour, barber pole, ATM, flower buckets, trolleys, film posters) and a walk-in interior (ESHOP in the INT scope).
  {const T0=performance.now(),P2=Math.PI/2;
    const SH=[
      [1115,'סטופמרקט','super','#d71920','#ffffff','סופרמרקט','stop',30.0,0.0],
      [1115,'סופר-פארם','pharm','#ffffff','#d1131f','פארם','sp',26.6,13.9],
      [1115,'מכבי שירותי בריאות','clinic','#00539b','#ffffff','מרפאה','maccabi',17.0,24.7],
      [1115,'בוטיק המייסדות','fashion','#f3ede4','#4a3b2f','אופנה ואקססוריז','',3.6,29.8],
      [1115,'בוטיק סנטרל','bakery','#1f1f1f','#e8d6a8','מאפייה וקונדיטוריה','',-10.6,28.1],
      [1115,'Bouquet בוקה','cafe','#f2e3c6','#7a3b1e','בית קפה · קומה עליונה','',-22.5,19.9],
      [1115,'סימאקי סושי','rest','#111111','#e63946','סושי בר','sushi',-29.1,7.2],
      [1115,'שוק הרצל','deli','#2e7d32','#fff8e1','מעדנייה ושוק','',-29.1,-7.2],
      [1115,'הקולה בעיר','deli','#7b1e1e','#fff3df','מעדנייה','',-22.5,-19.9],
      [1115,'ליטל סיסטר','pizza','#c62828','#ffffff','פיצה · האחות הקטנה','',-10.6,-28.1],
      [1115,'פלאפל בריבוע','rest','#2e7d32','#ffd54f','פלאפל','fast',3.6,-29.8],
      [1115,'Starving','rest','#1a1a1a','#ffb300','המבורגר','fast',17.0,-24.7],
      [1115,'אמא אלופה','rest','#f4b400','#3a1d00','אוכל ביתי','fast',26.6,-13.9],
      [1267,'קולנוע לב','cinema','#141414','#e2231a','קולנוע · 3 אולמות','',30.0,0.0],
      [1267,'LIFT','gym','#0d0d0d','#c6ff00','חדר כושר · סטודיו · בית קפה','',23.0,19.3],
      [1267,'בית מרקחת','pharm','#0f766e','#ffffff','בית מרקחת','',5.2,29.5],
      [1267,'מכבסה','laundry','#1e88e5','#ffffff','מכבסה וניקוי יבש','',-15.0,26.0],
      [1267,'מרכז דיאליזה','clinic','#e0f2f1','#00796b','מרפאה','',-28.2,10.3],
      [1267,'מרפאת שיניים ד"ר ביאדסה','clinic','#e0f2f1','#00796b','מרפאת שיניים','',-28.2,-10.3],
      [1267,'The Barber Club','barber','#1b1b1b','#d4af37','מספרה','',-15.0,-26.0],
      [1267,'תולעת ספרים','books','#f2e8cf','#6a3e1f','חנות ספרים','',5.2,-29.5],
      [1267,'צמרות פרדסיה','office','#5d4037','#f5e6c8','נדל"ן','estate',23.0,-19.3]];
    SH.push(...EYBIZ.S);
    const chk=(P,it)=>{let Q=P;for(let k=0;k<it;k++){const o=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}Q=o}return Q};
    const cum=Q=>{const c=[0];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];c.push(c[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}return c};
    const proj=(Q,c,x,z)=>{let bd=1e9,bs=0;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;bs=c[i]+t*(c[i+1]-c[i])}}return bs};
    const at=(Q,c,s)=>{const Lp=c[c.length-1];s=((s%Lp)+Lp)%Lp;let i=0;while(i<Q.length-1&&c[i+1]<s)i++;const a=Q[i],b=Q[(i+1)%Q.length],L=c[i+1]-c[i]||1,t=(s-c[i])/L,[nx,nz]=outN(a,b);
      // smooth the normal over neighbouring segments (chaikin corners)
      return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,nx,nz,(b[0]-a[0])/L,(b[1]-a[1])/L]};
    const cd=(a,b,Lp)=>{let d=((b-a)%Lp+Lp)%Lp;if(d>Lp/2)d-=Lp;return d};
    // sign atlas
    const ios_=window.__MT0==='1',CW=ios_?256:512,CH=ios_?56:112,COLS=8,ROWS=Math.ceil(SH.length/COLS),atl=document.createElement('canvas');atl.width=CW*COLS;atl.height=CH*ROWS;const g=atl.getContext('2d');
    SH.forEach((S,i)=>{const x=(i%COLS)*CW,y=Math.floor(i/COLS)*CH,[,name,,bg,fg,sub]=S;g.fillStyle=bg;g.fillRect(x,y,CW,CH);g.strokeStyle=fg;g.globalAlpha=.55;g.lineWidth=3;g.strokeRect(x+6,y+6,CW-12,CH-12);g.globalAlpha=1;
      g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let fs=Math.round(58*CH/112);g.font=`bold ${fs}px Arial, sans-serif`;let mw=g.measureText(name).width;if(mw>CW*.88){fs=Math.floor(fs*CW*.88/mw);g.font=`bold ${fs}px Arial, sans-serif`}g.fillText(name,x+CW/2,y+CH*.43);
      g.globalAlpha=.8;g.font=`bold ${Math.round(22*CH/112)}px Arial, sans-serif`;g.fillText(sub,x+CW/2,y+CH*.8);g.globalAlpha=1});
    const tex=new THREE.CanvasTexture(atl);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=8;
    const sMat=new THREE.MeshStandardMaterial({map:tex,emissive:C('#ffffff'),emissiveMap:tex,emissiveIntensity:.3,roughness:.45,metalness:0});N3.k_sign=sMat;
    const SP=[],SU=[],SN=[],SI=[];
    const quad=(i,cx,cy,cz,mx,mz,w,h)=>{const rx=mz,rz=-mx,k=SP.length/3,u0=(i%COLS)/COLS,u1=u0+1/COLS,v1=1-Math.floor(i/COLS)/ROWS,v0=v1-1/ROWS;
      for(const[a,b,u,v]of[[-1,-1,u0,v0],[1,-1,u1,v0],[1,1,u1,v1],[-1,1,u0,v1]]){SP.push(cx+rx*a*w/2,cy+b*h/2,cz+rz*a*w/2);SN.push(mx,0,mz);SU.push(u,v)}SI.push(k,k+1,k+2,k,k+2,k+3)};
    const EXT=[],GLW=[],POS=[];const xb=(w,h,d,x,y,z,ry,c,L)=>(L||EXT).push({g:new THREE.BoxGeometry(w,h,d),m:TR(x,y+h/2,z,0,ry,0),c:C(c)});
    const xc=(rt,rb,h,x,y,z,c,seg,L)=>(L||EXT).push({g:new THREE.CylinderGeometry(rt,rb,h,seg||10),m:T_(x,y+h/2,z),c:C(c)});
    const MET=C('#2f3236');let nS=0;
    /*@include src/mallx.js*/    const EYMY_=meshY,UPS=new Set(['סופר-פארם','מכבי שירותי בריאות','Bouquet בוקה']);// v108: what you see through the Karaso shop glass: partitions, ceiling light panels and a fit-out per category (shelves full of stock, counters, racks, tables)
    const fitOut=(px,pz,nx,nz,tx,tz,y,H,cat,v,bg,fg)=>{const ry=Math.atan2(nx,nz),P_=(d,t)=>[px-nx*d+tx*t,pz-nz*d+tz*t];let s=Math.floor(Math.abs(px*13.7+pz*7.1))%9973+1;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
      const PR=['#d23c2c','#2f7d4a','#e0a526','#2d5c9e','#f2f2f2','#8a3f8f','#e86a1c','#4aa3a1','#f4d03f','#c2185b'];
      for(const sd of[-1,1]){const[x,z]=P_(2.75,sd*3.15);xb(.14,H,4.7,x,y,z,ry,'#ece8e0')}
      for(const t of[-1.5,1.5])for(const d of[1.5,3.6]){const[x,z]=P_(d,t);xb(1.25,.04,.55,x,y+H-.05,z,ry,'#fff7e6',GLW)}
      const shelf=(d,t,len,h,along,col)=>{const[x,z]=P_(d,t),r2=along?ry+Math.PI/2:ry;xb(len,.08,.62,x,y,z,r2,'#3b3e42');xb(len,h,.06,x,y,z,r2,col);
        for(let lv=0;lv<4;lv++){const yy=y+.15+lv*(h-.2)/4;xb(len,.03,.6,x,yy,z,r2,'#d9d6cf');const k=Math.max(3,Math.round(len/.32));
          for(let q=0;q<k;q++){const o=-len/2+(q+.5)*len/k,ph=.16+r()*.16,c=PR[Math.floor(r()*PR.length)];for(const sd of[-1,1]){const wx=x+(along?(-nx*o):(tx*o))+(along?tx*sd*.18:nx*sd*.18),wz=z+(along?(-nz*o):(tz*o))+(along?tz*sd*.18:nz*sd*.18);xb(len/k-.04,ph,.22,wx,yy+.03,wz,r2,c)}}}};
      if(cat==='super'||cat==='pharm'||cat==='deli'||cat==='books'||cat==='photo'){const sc=cat==='pharm'?'#f4f4f2':cat==='deli'?'#6b4a32':'#c9ccce';
        for(const t of[-1.2,1.2])shelf(2.9,t,3.0,1.55,1,sc);shelf(4.55,0,5.6,2.0,0,sc);
        {const[x,z]=P_(1.0,-2.2);xb(1.4,1.0,.6,x,y,z,ry+Math.PI/2,cat==='pharm'?'#ffffff':'#4b4f54');xb(1.45,.05,.65,x,y+1.0,z,ry+Math.PI/2,'#2b2e31');xb(.3,.25,.05,x,y+1.05,z,ry,'#1b1b1b')}
        if(cat==='deli'){const[x,z]=P_(1.3,1.0);xb(2.2,.9,.8,x,y,z,ry,'#efe9dd');xb(2.2,.4,.7,x,y+.9,z,ry,'#cfe8f0');for(let q=0;q<8;q++){const[a,b2]=P_(1.3,.1+q*.25);xb(.2,.06,.3,a,y+.92,b2,ry,PR[q%PR.length])}}}
      else if(cat==='cafe'||cat==='rest'||cat==='pizza'||cat==='bakery'||cat==='grill'||cat==='bar'||cat==='patis'){
        {const[x,z]=P_(4.1,0);xb(4.6,1.05,.75,x,y,z,ry,cat==='pizza'?'#7b3b2a':'#5a3b28');xb(4.7,.06,.82,x,y+1.05,z,ry,'#e9e5db');xb(4.4,.4,.55,x-nx*-.05,y+1.11,z,ry,'#d6eef5');
          for(let q=0;q<10;q++){const[a,b2]=P_(4.1,-2+q*.44);xb(.32,.08,.32,a,y+1.13,b2,ry,['#c58a4a','#e9c46a','#a8692f','#f4a261','#e76f51'][q%5])}
          const[mx,mz]=P_(4.95,0);xb(3.6,.9,.05,mx,y+2.3,mz,ry,bg,GLW);xb(3.2,.08,.06,mx+nx*.01,y+2.5,mz+nz*.01,ry,fg,GLW);xb(3.2,.08,.06,mx+nx*.01,y+2.8,mz+nz*.01,ry,fg,GLW)
          if(cat==='pizza'){const[ox,oz]=P_(4.85,1.7);xc(.75,.85,1.4,ox,y,oz,'#8c3b23',14);xc(.3,.3,.9,ox,y+1.4,oz,'#555',10)}else{const[cx_,cz_]=P_(4.4,-1.6);xb(.6,.55,.5,cx_,y+1.11,cz_,ry,'#b8bec4')}}
        for(const t of[-1.6,1.6]){const[x,z]=P_(1.7,t);xc(.36,.36,.04,x,y+.74,z,'#f1efe9',14);xc(.04,.04,.74,x,y,z,'#2c2f31',6);for(const sd of[-1,1]){const cx_=x+tx*sd*.62,cz_=z+tz*sd*.62;xb(.4,.04,.4,cx_,y+.45,cz_,ry,'#6b4a32');xb(.04,.45,.4,cx_+tx*sd*.2,y+.47,cz_+tz*sd*.2,ry,'#6b4a32')}
          xc(.02,.02,H-2.1,x,y+2.1,z,'#222',5);xc(.04,.22,.25,x,y+1.85,z,'#2b2b2b',12);xc(.08,.08,.08,x,y+1.78,z,'#ffe2a8',8,GLW)}}
      else if(cat==='fashion'||cat==='sport'||cat==='shoes'){for(const t of[-1.3,1.3]){const[x,z]=P_(2.6,t);xb(.04,1.5,2.6,x,y,z,ry,'#9aa1a7');xb(.03,.03,2.6,x,y+1.5,z,ry,'#9aa1a7');
          for(let q=0;q<11;q++){const[a,b2]=P_(1.45+q*.22,t);xb(.5,.85,.06,a,y+.6,b2,ry+Math.PI/2,PR[Math.floor(r()*PR.length)])}}
        {const[x,z]=P_(.9,0);xc(.2,.22,.04,x,y,z,'#d8d8d8',12);xc(.02,.02,.9,x,y,z,'#9aa1a7',6);xc(.17,.13,.72,x,y+.95,z,'#c9ada7',12);xc(.1,.1,.2,x,y+1.67,z,'#e8d8c8',10)}
        shelf(4.55,0,5.6,2.0,0,'#efe9dd')}
      else if(cat==='clinic'||cat==='bank'||cat==='office'||cat==='estate'||cat==='dent'){const[x,z]=P_(3.6,0);xb(3.0,1.1,.8,x,y,z,ry,'#ffffff');xb(3.1,.05,.9,x,y+1.1,z,ry,bg);
        for(let q=0;q<5;q++){const[a,b2]=P_(1.0+q*.62,-2.4);xb(.48,.45,.48,a,y,b2,ry,'#7d8a96');xb(.48,.45,.06,a-tx*.21,y+.45,b2-tz*.21,ry+Math.PI/2,'#7d8a96')}
        const[px2,pz2]=P_(.9,2.2);xc(.2,.16,.4,px2,y,pz2,'#e9e5db',10);xc(.35,.1,.8,px2,y+.4,pz2,'#3f7a3a',8)}
      else shelf(4.55,0,5.6,2.0,0,'#efe9dd')};

    for(const bi of[1115,1267,...EYBIZB]){const b=BL[bi];if(!b||b.de===undefined||b.strip)continue;const kar=bi===1115&&b.cust;
     for(const UPp of kar&&b.kG1?[0,1]:[0]){const meshY=UPp?(()=>b.kY1):EYMY_;
      const Q=kar?(UPp?b.kG1:chk(inset(chk(b.P,2),1.2),1)):b.P,c=cum(Q),Lp=c[c.length-1],y=UPp?b.kY1:b.base;
      const list=SH.map((S,i)=>[S,i]).filter(q=>q[0][0]===bi&&(!kar||!b.kG1||UPS.has(q[0][1])===!!UPp));
      const ban=[proj(Q,c,b.door[0],b.door[1])];
      if(kar){let best=-1,bl=0;const P=b.P;for(let i=0;i<P.length;i++){if(i===b.de)continue;const a=P[i],q=P[(i+1)%P.length],L=Math.hypot(q[0]-a[0],q[1]-a[1]);if(L>bl){bl=L;best=i}}
        if(best>=0){const a=P[best],q=P[(best+1)%P.length];ban.push(proj(Q,c,(a[0]+q[0])/2,(a[1]+q[1])/2))}}
      // short building edges (< 3.5 m) carry no shop glass on the mall
      const okS=s=>{if(kar)return true;const p=at(Q,c,s);let i=0;while(i<Q.length-1&&c[i+1]<((s%Lp)+Lp)%Lp)i++;return c[i+1]-c[i]>4.2};
      let S_=list.map(([S])=>proj(Q,c,b.cx+S[7],b.cz+S[8]));const gap=kar?6.4:6.0;
      {const ord=S_.map((v,i)=>[v,i]).sort((p,q)=>p[0]-q[0]||p[1]-q[1]).map(q=>q[1]);let u=ord.map(i=>S_[i]);
        for(let it=0;it<300;it++){for(let k=0;k<u.length;k++){const nx_=k+1<u.length?u[k+1]:u[0]+Lp,d=nx_-u[k];if(d<gap&&u.length>1){const m=(gap-d)/2;u[k]-=m;if(k+1<u.length)u[k+1]+=m;else u[0]+=m}}
          for(let k=0;k<u.length;k++){for(const sb of ban){const d=cd(sb,u[k],Lp);if(Math.abs(d)<3.4)u[k]+=(d>=0?1:-1)*.3}if(!okS(u[k]))u[k]+=.3}}
        ord.forEach((i,k)=>S_[i]=u[k])}
      list.forEach(([S,si],j)=>{const[px,pz,nx,nz,tx_,tz_]=at(Q,c,S_[j]),ry=Math.atan2(nx,nz),[,name,cat,bg,fg,sub,v]=S;nS++;if(bi===1267){if(!MALL_SH.some(q=>q.name===name))MALL_SH.push({cat,name,bg,fg,sub,v});return}
        const G=tb(px,pz,'det'),Gg=tb(px,pz,'k_glass');
        // door: frame, two glass leaves with steel pull bars and a brand-colour band
        G.box(px+nx*.06,y,pz+nz*.06,2.05,2.85,.12,ry,MET);Gg.box(px+nx*.13,y+.04,pz+nz*.13,1.86,2.72,.03,ry,WHITE);G.box(px+nx*.135,y+2.72,pz+nz*.135,1.9,.1,.04,ry,MET);G.box(px+nx*.135,y,pz+nz*.135,.06,2.75,.05,ry,MET);
        for(const s of[-1,1]){G.box(px+nx*.18+tx_*s*.16,y+.7,pz+nz*.18+tz_*s*.16,.03,1.2,.03,ry,C('#c9ced2'));G.box(px+nx*.15+tx_*s*.5,y+1.18,pz+nz*.15+tz_*s*.5,.8,.09,.035,ry,C(bg))}
        // fascia sign + light box
        const sy=kar?y+(UPp?3.12:4.05):bi===1267?y+3.35:y+Math.min(3.5,Math.max(3.0,b.h-.45)),sw=kar?3.9:bi===1267?3.3:3.5,shh=kar?.5:bi===1267?.44:.72,so=kar?.18:.17;G.box(px+nx*(so-.06),sy-shh/2-.05,pz+nz*(so-.06),sw+.12,shh+.1,.08,ry,C(bg));quad(si,px+nx*so,sy,pz+nz*so,nx,nz,sw,shh);
        // blade sign hanging from the gallery slab (Karaso) / from the wall (mall)
        {const bo=kar?2.3:.75,by=kar?y+(UPp?2.55:3.2):y+2.65,bx=px+nx*bo+tx_*1.2,bz=pz+nz*bo+tz_*1.2;quad(si,bx+tx_*.025,by,bz+tz_*.025,tx_,tz_,.95,.42);quad(si,bx-tx_*.025,by,bz-tz_*.025,-tx_,-tz_,.95,.42);
          xb(.04,.5,.98,bx,by-.25,bz,ry,bg);if(kar){for(const s of[-1,1])xb(.02,y+(UPp?3.4:4.4)-(by+.21),.02,bx+nx*s*.4,by+.21,bz+nz*s*.4,ry,'#2f3236')}else xb(.04,.04,.8,px+nx*.4+tx_*1.2,by+.23,pz+nz*.4+tz_*1.2,ry,'#2f3236')}
        const out=(o,t)=>{if(UPp)o=Math.min(o,2.7);return[px+nx*o+tx_*t,pz+nz*o+tz_*t]};if(kar)fitOut(px,pz,nx,nz,tx_,tz_,y,UPp?2.9:3.8,cat,v,bg,fg);const fo=kar?1.5:.5;
        if(cat==='cafe'||cat==='rest'||cat==='pizza'){for(const t of[-1.9,1.9]){const[x,z]=out(kar?4.4:3.0,t);if(mask(x,z)&5||window.__KPIT&&__KPIT(x,z))continue;const gy=meshY(x,z);
            xc(.38,.38,.04,x,gy+.72,z,'#e8e4da',16);xc(.03,.03,.72,x,gy,z,'#2c2f31',6);for(const s of[-1,1]){const cx=x+tx_*s*.7,cz=z+tz_*s*.7;xb(.42,.05,.42,cx,gy+.44,cz,ry,'#3d3a36');xb(.05,.45,.42,cx+tx_*s*.2,gy+.46,cz+tz_*s*.2,ry+P2,'#3d3a36')}
            xc(.025,.025,2.3,x,gy,z,'#d9d9d9',6);EXT.push({g:new THREE.CylinderGeometry(.08,1.35,.42,8),m:T_(x,gy+2.36,z),c:C(bg==='#1f1f1f'||bg==='#2b2b2b'?'#efe6d2':bg)})}}
if(cat==='bakery'){{const[x,z]=out(fo+.5,1.6);if(!(mask(x,z)&1)){const gy=meshY(x,z);for(const s of[-1,1])xb(.05,.55,.05,x+tx_*s*.25,gy,z+tz_*s*.25,ry,'#3b2a20');xb(.6,.75,.03,x,gy+.3,z,ry,'#1f1f1f');xb(.5,.6,.01,x+nx*.02,gy+.38,z+nz*.02,ry,'#2e3b2e')}}
          for(let k=0;k<2;k++){const[x,z]=out(fo+.2,-1.5-k*.7);xb(.55,.3,.38,x,y,z,ry,'#a87b4f');for(let q=0;q<5;q++)EXT.push({g:new THREE.SphereGeometry(.1,8,5),m:TR(x+tx_*(-.2+q*.1),y+.34,z+tz_*(-.2+q*.1),0,q,0,1.4,.7,1),c:C(['#c58a4a','#a8692f','#d9a35e'][q%3])})}
          for(const t of[-2.4,2.4]){const[x,z]=out(kar?4.4:2.8,t);if(mask(x,z)&5)continue;const gy=meshY(x,z);xc(.33,.33,.03,x,gy+.72,z,'#f1efe9',16);xc(.03,.03,.72,x,gy,z,'#2c2f31',6);for(const s of[-1,1]){const cx=x+tx_*s*.64,cz=z+tz_*s*.64;xb(.42,.04,.42,cx,gy+.44,cz,ry,'#8a6a48');for(const u of[-1,1])for(const w of[-1,1])xb(.03,.44,.03,cx+tx_*u*.18+nx*w*.18,gy,cz+tz_*u*.18+nz*w*.18,ry,'#2f3236');for(const w of[-1,1])xb(.03,.42,.03,cx+tx_*s*.2+nx*w*.18,gy+.46,cz+tz_*s*.2+nz*w*.18,ry,'#2f3236');for(const h of[.6,.76])xb(.03,.1,.42,cx+tx_*s*.2,gy+h,cz+tz_*s*.2,ry+P2,'#8a6a48')}}}
        if(cat==='grill'){for(const t of[-2.2,0,2.2]){const[x,z]=out(kar?4.2:2.6,t);if(mask(x,z)&5)continue;const gy=meshY(x,z);xb(.9,.04,.7,x,gy+.72,z,ry,'#ffffff');for(const[a,b]of[[.4,.3],[-.4,.3],[.4,-.3],[-.4,-.3]])xb(.04,.72,.04,x+tx_*a+nx*b,gy,z+tz_*a+nz*b,ry,'#d9d9d9');
            for(const s of[-1,1]){const cx=x+nx*s*.6,cz=z+nz*s*.6;xb(.42,.04,.42,cx,gy+.44,cz,ry,'#e8e8e8');xb(.42,.42,.04,cx+nx*s*.2,gy+.46,cz+nz*s*.2,ry,'#e8e8e8')}}
          {const[x,z]=out(fo,-1.7);xb(1.0,.9,.06,x,y+2.3,z,ry,bg)}}
        if(cat==='bar'){for(const t of[-2.0,2.0]){const[x,z]=out(kar?4.0:2.4,t);if(mask(x,z)&5)continue;const gy=meshY(x,z);xc(.36,.32,1.0,x,gy,z,'#6b4226',14);xc(.38,.38,.05,x,gy+.18,z,'#2b2b2b',14);xc(.38,.38,.05,x,gy+.8,z,'#2b2b2b',14);xc(.44,.44,.04,x,gy+1.0,z,'#3b2a20',14)}
          for(let i=0;i<16;i++){const t=-3.2+i*.43,[x,z]=out(.35+Math.sin(i*.8)*.05,t);EXT.push({g:new THREE.SphereGeometry(.04,6,4),m:T_(x,y+2.95-Math.abs(Math.sin(i*.7))*.12,z),c:C('#ffd27a')});GLW.push({g:new THREE.SphereGeometry(.035,6,4),m:T_(x,y+2.94-Math.abs(Math.sin(i*.7))*.12,z),c:C('#ffd27a')})}}
        if(v==='cart'){const[x,z]=out(fo+2.6,0);const gy=meshY(x,z);xb(2.2,1.0,1.1,x,gy+.35,z,ry,bg);xb(2.3,.06,1.2,x,gy+1.35,z,ry,'#d8c9a8');for(const s of[-1,1])for(const q of[-1,1])xc(.22,.22,.08,x+tx_*s*.8+nx*q*.56,gy+.14,z+tz_*s*.8+nz*q*.56,'#1b1b1b',12);
          xb(.5,.45,.4,x-tx_*.5,gy+1.38,z-tz_*.5,ry,'#b8bec4');xc(.05,.05,1.3,x+tx_*.9,gy+1.4,z+tz_*.9,'#e8e8e8',6);EXT.push({g:new THREE.CylinderGeometry(.06,1.25,.38,8),m:T_(x+tx_*.9,gy+2.85,z+tz_*.9),c:C(fg)});
          for(const t of[-2.6,2.6]){const[a,b]=out(fo+3.0,t);const g2=meshY(a,b);xb(1.6,.05,.7,a,g2+.72,b,ry,'#a87b4f');for(const s of[-1,1])xb(1.6,.05,.3,a+nx*s*.6,g2+.42,b+nz*s*.6,ry,'#a87b4f');for(const s of[-1,1])xb(.06,.72,.6,a+tx_*s*.7,g2,b+tz_*s*.7,ry,'#6b4a2e')}}
        if(v==='garden'){for(const t of[-3,0,3]){const[x,z]=out(fo+3.5,t);if(mask(x,z)&5)continue;const gy=meshY(x,z);xb(1.8,.06,.8,x,gy+.72,z,ry,'#c9a173');for(const s of[-1,1])xb(1.8,.05,.32,x+nx*s*.7,gy+.42,z+nz*s*.7,ry,'#c9a173');for(const s of[-1,1])xb(.06,.72,.7,x+tx_*s*.8,gy,z+tz_*s*.8,ry,'#7a5232');
            for(let q=0;q<5;q++)EXT.push({g:new THREE.SphereGeometry(.1,6,4),m:T_(x+tx_*(-.8+q*.4)+nx*1.2,gy+.18,z+tz_*(-.8+q*.4)+nz*1.2),c:C(['#e63946','#ffb703','#ffffff','#c77dff','#fb8500'][q])})}}
        if(cat==='barber'){const[x,z]=out(fo-.3,1.35);for(let i=0;i<9;i++)xc(.08,.08,.09,x,y+1.4+i*.09,z,['#c1121f','#ffffff','#1d4ed8'][i%3],12);xc(.1,.1,.06,x,y+1.34,z,'#c0c0c0',12);xc(.1,.1,.06,x,y+2.21,z,'#c0c0c0',12);xb(.06,.06,.3,x-nx*.15,y+1.8,z-nz*.15,ry,'#c0c0c0')}
        if(cat==='bank'){const[x,z]=out(.2,-1.55);xb(.85,2.2,.3,x,y,z,ry,'#d9dcdf');xb(.5,.36,.03,x+nx*.16,y+1.3,z+nz*.16,ry,'#3a78c2',GLW);xb(.6,.1,.2,x+nx*.2,y+1.0,z+nz*.2,ry,'#2b2e31');xb(.85,.18,.32,x,y+2.2,z,ry,bg);
          const[x2,z2]=out(.2,-2.5);xb(.85,2.2,.3,x2,y,z2,ry,'#d9dcdf');xb(.5,.36,.03,x2+nx*.16,y+1.3,z2+nz*.16,ry,'#3a78c2',GLW);xb(.6,.1,.2,x2+nx*.2,y+1.0,z2+nz*.2,ry,'#2b2e31');xb(.85,.18,.32,x2,y+2.2,z2,ry,bg)}
        if(cat==='pharm'||cat==='clinic'&&v==='maccabi'){const[x,z]=out(.9,-1.3),cc=cat==='pharm'?'#16a34a':'#00539b';xb(.05,.05,.6,px+nx*.3+tx_*-1.3,y+3.0,pz+nz*.3+tz_*-1.3,ry,'#2f3236');xb(.12,.6,.2,x,y+2.6,z,ry,cc,GLW);xb(.12,.2,.6,x,y+2.8,z,ry,cc,GLW)}
        if(cat==='florist'){const FL=['#e63946','#ffafcc','#ffb703','#ffffff','#c77dff','#fb8500'];for(let k=0;k<6;k++){const[x,z]=out(fo,(k<3?-1:1)*(1.3+(k%3)*.45));xc(.16,.13,.3,x,y-.02,z,'#9aa1a7',10);
            for(let q=0;q<7;q++){const a=q/7*6.28;EXT.push({g:new THREE.SphereGeometry(.07,6,4),m:T_(x+Math.cos(a)*.1,y+.5+(q%2)*.08,z+Math.sin(a)*.1),c:C(FL[(k+q)%FL.length])})}xc(.1,.12,.25,x,y+.26,z,'#3f7a3a',8)}}
        if(cat==='super'){for(let k=0;k<6;k++){const[x,z]=out(fo+.2,2.2+k*.28);xb(.55,.42,.85,x,y+.5,z,ry+P2,'#b8bec4');xb(.55,.03,.03,x,y+.95,z,ry,bg);for(const s of[-1,1])xc(.05,.05,.5,x+tx_*s*.3,y,z+tz_*s*.3,'#555',6)}
          for(let k=0;k<3;k++){const[x,z]=out(fo+.4,-1.8-k*.8),cc=['#e63946','#ffb703','#8ac926'][k];xb(.6,.35,.45,x,y,z,ry,'#8a6a4a');for(let q=0;q<8;q++)EXT.push({g:new THREE.SphereGeometry(.07,6,4),m:T_(x+tx_*(-.2+(q%4)*.13),y+.4,z+tz_*(-.2+(q%4)*.13)+(q>3?.1:-.1)*nz),c:C(cc)})}}
        if(cat==='cinema')for(const s of[-1,1]){const[x,z]=out(.12,s*1.9);xb(1.1,1.62,.1,x,y+.7,z,ry,'#c0a878');POS.push([x+nx*.06,y+1.51,z+nz*.06,nx,nz,s>0?0:1])}
        if(cat==='fashion'){const[x,z]=out(fo,-1.6);xc(.2,.2,.03,x,y,z,'#d8d8d8',14);xc(.02,.02,.9,x,y,z,'#9aa1a7',6);EXT.push({g:new THREE.CylinderGeometry(.17,.13,.7,12),m:TR(x,y+1.25,z,0,ry,0,1,1,.7),c:C(v==='sport'?'#f97316':'#c9ada7')});EXT.push({g:new THREE.SphereGeometry(.11,12,10),m:T_(x,y+1.73,z),c:C('#f1ede6')})}
        const tx=px+nx*(kar?2.15:1.0),tz=pz+nz*(kar?2.15:1.0);
        LIVE_ADD.push({kind:'eshop',k:'eshop',x:b.cx,z:b.cz,w:10,d:10,y:UPp?y:GY(tx,tz),up:UPp,floors:1,style:1,nx,nz,fx:px,fz:pz,tx,tz,seed:Math.floor(hs(px,pz)*1e6),ent:true,ey:1,bi,name,sh:{cat,name,bg,fg,sub,v}})});if(bi===1267)MALLX(b,Q,c,y)}}
    if(SI.length){const g_=new THREE.BufferGeometry();g_.setAttribute('position',new THREE.Float32BufferAttribute(SP,3));g_.setAttribute('normal',new THREE.Float32BufferAttribute(SN,3));g_.setAttribute('uv',new THREE.Float32BufferAttribute(SU,2));g_.setIndex(SI);g_.computeBoundingSphere();
      const m=new THREE.Mesh(g_,sMat);m.userData.ey=1;scene.add(m)}
    if(EXT.length){const m=new THREE.Mesh(merge(EXT),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}));m.castShadow=true;m.receiveShadow=true;m.userData.ey=1;scene.add(m)}
    if(GLW.length){const m=new THREE.Mesh(merge(GLW),new THREE.MeshBasicMaterial({vertexColors:true}));m.userData.ey=1;scene.add(m)}
    if(POS.length){const pc=document.createElement('canvas');pc.width=512;pc.height=384;const q=pc.getContext('2d');
      [['הים הלבן','#0b3d91','#f8f4e3'],['קיץ במושבה','#d9822b','#2b1d0e']].forEach(([t,bg,fg],k)=>{const x=k*256;const gr=q.createLinearGradient(0,0,0,384);gr.addColorStop(0,bg);gr.addColorStop(1,'#000');q.fillStyle=gr;q.fillRect(x,0,256,384);
        q.fillStyle=fg;q.globalAlpha=.85;q.beginPath();q.arc(x+128,150,62,0,6.283);q.fill();q.globalAlpha=1;q.fillStyle='#111';q.fillRect(x+60,190,136,40);q.fillStyle=fg;q.textAlign='center';q.font='bold 34px Arial';q.fillText(t,x+128,290);q.font='bold 18px Arial';q.fillText('עכשיו בקולנוע לב',x+128,330)});
      const pt=new THREE.CanvasTexture(pc);pt.encoding=THREE.sRGBEncoding;const P_=[],U_=[],N_=[],I_=[];
      for(const[x,y,z,nx,nz,k]of POS){const rx=nz,rz=-nx,b0=P_.length/3,u0=k*.5,u1=u0+.5;for(const[a,bb,u,v]of[[-1,-1,u0,0],[1,-1,u1,0],[1,1,u1,1],[-1,1,u0,1]]){P_.push(x+rx*a*.48,y+bb*.72,z+rz*a*.48);N_.push(nx,0,nz);U_.push(u,v)}I_.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}
      const g_=new THREE.BufferGeometry();g_.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g_.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));g_.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g_.setIndex(I_);
      const m=new THREE.Mesh(g_,new THREE.MeshBasicMaterial({map:pt}));m.userData.ey=1;scene.add(m)}
    console.log('EY shops',nS,'signs',SI.length/6,Math.round(performance.now()-T0),'ms')}
