  // ---------------------------------------------------------------- v86: כפר הנוער הדסים — the walk from the school gate to the class
  // Paving (herringbone bricks, grey pavers, crazy flagstones, red square pavers), lawns, planters, the stone wall, benches, picnic tables,
  // the wooden deck, deck planters with young trees, the tree island, light-blue prefabs, concrete blocks, the village sign on the turquoise
  // wall, the narrow path by the bar fence, steps, and the class (E: inside). Everything is built from the video frames; positions follow the
  // real campus on the aerial (reference only).
  try{const T0=performance.now();
    const HG={};const hg=k=>HG[k]||(HG[k]={p:[],n:[],u:[],c:[],i:[]});
    const v3=(g,x,y,z,nx,ny,nz,u,v,c)=>{g.p.push(x,y,z);g.n.push(nx,ny,nz);g.u.push(u,v);g.c.push(c.r,c.g,c.b);return g.p.length/3-1};
    const quad=(g,a,b,c_,d,n,col,uv)=>{const k=v3(g,a[0],a[1],a[2],n[0],n[1],n[2],uv[0],uv[1],col);v3(g,b[0],b[1],b[2],n[0],n[1],n[2],uv[2],uv[3],col);v3(g,c_[0],c_[1],c_[2],n[0],n[1],n[2],uv[4],uv[5],col);v3(g,d[0],d[1],d[2],n[0],n[1],n[2],uv[6],uv[7],col);g.i.push(k,k+1,k+2,k,k+2,k+3)};
    // box: centre x,z, bottom y, size w(x) h d(z), rotation ry
    const box=(k,x,y,z,w,h,d,ry,col,us)=>{const g=hg(k),c=C(col),ca=Math.cos(ry||0),sa=Math.sin(ry||0),U=us||1;
      const P=(lx,ly,lz)=>[x+lx*ca+lz*sa,y+ly,z-lx*sa+lz*ca],N=(nx,ny,nz)=>[nx*ca+nz*sa,ny,-nx*sa+nz*ca],hw=w/2,hd=d/2;
      const F=[[[-hw,0,hd],[hw,0,hd],[hw,h,hd],[-hw,h,hd],[0,0,1],w,h],[[hw,0,-hd],[-hw,0,-hd],[-hw,h,-hd],[hw,h,-hd],[0,0,-1],w,h],
        [[hw,0,hd],[hw,0,-hd],[hw,h,-hd],[hw,h,hd],[1,0,0],d,h],[[-hw,0,-hd],[-hw,0,hd],[-hw,h,hd],[-hw,h,-hd],[-1,0,0],d,h],
        [[-hw,h,hd],[hw,h,hd],[hw,h,-hd],[-hw,h,-hd],[0,1,0],w,d]];
      for(const f of F)quad(g,P(...f[0]),P(...f[1]),P(...f[2]),P(...f[3]),N(...f[4]),c,[0,0,f[5]/U,0,f[5]/U,f[6]/U,0,f[6]/U])};
    const cyl=(k,x,y,z,r0,r1,h,col,seg)=>{const g=hg(k),c=C(col),S=seg||10;for(let s=0;s<S;s++){const a=s/S*PI*2,b=(s+1)/S*PI*2;
      quad(g,[x+Math.cos(a)*r0,y,z+Math.sin(a)*r0],[x+Math.cos(b)*r0,y,z+Math.sin(b)*r0],[x+Math.cos(b)*r1,y+h,z+Math.sin(b)*r1],[x+Math.cos(a)*r1,y+h,z+Math.sin(a)*r1],[Math.cos((a+b)/2),0,Math.sin((a+b)/2)],c,[s/S,0,(s+1)/S,0,(s+1)/S,1,s/S,1]);
      const k0=v3(g,x,y+h,z,0,1,0,.5,.5,c);v3(g,x+Math.cos(b)*r1,y+h,z+Math.sin(b)*r1,0,1,0,0,0,c);v3(g,x+Math.cos(a)*r1,y+h,z+Math.sin(a)*r1,0,1,0,1,0,c);g.i.push(k0,k0+1,k0+2)}};
    const Y=(x,z)=>{const t=meshY(x,z),q=HADS(x,z);return q!==null&&q-.19>t?q-.19:t};
    // ground paving that follows the terrain: rectangle (centre, size, angle), 0.5 m cells, world-space UVs
    const PAVED=[];
    const pave=(k,cx,cz,w,d,ang,lift,col,uvS)=>{const g=hg(k),c=C(col||'#ffffff'),ca=Math.cos(ang),sa=Math.sin(ang),nx=Math.max(1,Math.ceil(w/.6)),nz=Math.max(1,Math.ceil(d/.6)),L=lift||.19,S=uvS||2;
      PAVED.push({cx,cz,ca,sa,hw:w/2,hd:d/2,L});const k0=g.p.length/3;
      for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const lx=-w/2+w*i/nx,lz=-d/2+d*j/nz,x=cx+lx*ca+lz*sa,z=cz-lx*sa+lz*ca;v3(g,x,Y(x,z)+L,z,0,1,0,x/S,z/S,c)}
      for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=k0+j*(nx+1)+i,b=a+1,cc=a+nx+1,dd=cc+1;g.i.push(a,cc,b,b,cc,dd)}};
    // a straight strip from (x0,z0) to (x1,z1)
    const path=(k,x0,z0,x1,z1,w,lift,col,uvS)=>{const L=Math.hypot(x1-x0,z1-z0);pave(k,(x0+x1)/2,(z0+z1)/2,w,L,Math.atan2(x1-x0,z1-z0),lift,col,uvS)};
    const onPaved=(x,z,m)=>PAVED.some(p=>{const dx=x-p.cx,dz=z-p.cz,lx=dx*p.ca-dz*p.sa,lz=dx*p.sa+dz*p.ca;return Math.abs(lx)<p.hw+(m||0)&&Math.abs(lz)<p.hd+(m||0)});
    // ---------------------------------------------------------------- textures (drawn, 2 m tiles)
    const cv=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c},R=(()=>{let s=86;return()=>(s=s*16807%2147483647)/2147483647})();
    const jit=(b,a)=>{const v=Math.round((R()-.5)*a);return Math.max(0,Math.min(255,b+v))};
    const rgb=(h,a)=>{const n=parseInt(h.slice(1),16),l=jit(0+128,a)-128,c=v=>Math.max(0,Math.min(255,Math.round(v+l)));return'rgb('+c(n>>16&255)+','+c(n>>8&255)+','+c(n&255)+')'};// one brightness step for all three channels: no purple or green bricks
    const speck=(g,N,n,a)=>{const d=g.getImageData(0,0,N,N),q=d.data;for(let i=0;i<q.length;i+=4){const v=(R()-.5)*a;q[i]+=v;q[i+1]+=v;q[i+2]+=v}g.putImageData(d,0,0)};
    const herr=(cols,mort)=>{const N=512,c=cv(N),g=c.getContext('2d'),u=N/20;g.fillStyle=mort;g.fillRect(0,0,N,N);
      const br=(x,y,w,h)=>{for(const ox of[-N,0,N])for(const oy of[-N,0,N]){g.fillStyle=rgb(cols[Math.floor(R()*cols.length)],12);g.fillRect(x*u+ox+1.3,y*u+oy+1.3,w*u-2.6,h*u-2.6)}};
      for(let s=-24;s<24;s++)for(let t=-12;t<12;t++){const x=s+2*t,y=s-2*t;if(x<-3||x>21||y<-3||y>21)continue;br(x,y,2,1);br(x,y+1,1,2)}
      speck(g,N,N,22);return ctex(c,true)};
    const rows=(cols,mort,bw,bh,bond)=>{const N=512,c=cv(N),g=c.getContext('2d');g.fillStyle=mort;g.fillRect(0,0,N,N);const u=N/2;
      for(let y=0,r=0;y<N;y+=bh*u,r++)for(let x=-(bond&&r%2?bw*u/2:0);x<N;x+=bw*u){g.fillStyle=rgb(cols[Math.floor(R()*cols.length)],18);g.fillRect(x+1.4,y+1.4,bw*u-2.8,bh*u-2.8);if(x+bw*u>N){g.fillRect(x-N+1.4,y+1.4,bw*u-2.8,bh*u-2.8)}}
      speck(g,N,N,18);return ctex(c,true)};
    const crazy=(cols,mort,n,wall)=>{const N=512,c=cv(N),g=c.getContext('2d'),pts=[];for(let i=0;i<n;i++)pts.push([R()*N,R()*N,cols[Math.floor(R()*cols.length)]]);
      const id=g.createImageData(N,N),q=id.data,cc=pts.map(p=>{const n_=parseInt(p[2].slice(1),16),v=(R()-.5)*26;return[(n_>>16&255)+v,(n_>>8&255)+v,(n_&255)+v]}),m=parseInt(mort.slice(1),16),M=[m>>16&255,m>>8&255,m&255];
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){let b1=1e12,b2=1e12,bi=0;for(let k=0;k<pts.length;k++){let dx=Math.abs(x-pts[k][0]),dy=Math.abs(y-pts[k][1]);if(dx>N/2)dx=N-dx;if(dy>N/2)dy=N-dy;const d=wall?dx*dx*.55+dy*dy*1.6:dx*dx+dy*dy;if(d<b1){b2=b1;b1=d;bi=k}else if(d<b2)b2=d}
        const e=Math.sqrt(b2)-Math.sqrt(b1),o=(y*N+x)*4,col=e<(wall?4.5:3.2)?M:cc[bi],sh=e<7?.9:1;q[o]=col[0]*sh;q[o+1]=col[1]*sh;q[o+2]=col[2]*sh;q[o+3]=255}
      g.putImageData(id,0,0);speck(g,N,N,20);return ctex(c,true)};
    const grassT=(()=>{const N=256,c=cv(N),g=c.getContext('2d');g.fillStyle='#5f7d36';g.fillRect(0,0,N,N);for(let i=0;i<5000;i++){g.strokeStyle=rgb(['#6f8f3c','#4f6b2c','#8a9a4a','#7d8a3f','#5d7a33'][i%5],30);g.lineWidth=1;const x=R()*N,y=R()*N;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*3,y-2-R()*5);g.stroke()}
      for(let i=0;i<40;i++){g.fillStyle='rgba(120,90,50,'+(.1+R()*.15)+')';g.beginPath();g.arc(R()*N,R()*N,4+R()*12,0,7);g.fill()}return ctex(c,true)})();
    const dirtT=(()=>{const N=256,c=cv(N),g=c.getContext('2d');g.fillStyle='#8d6a55';g.fillRect(0,0,N,N);for(let i=0;i<2600;i++){g.fillStyle=rgb(['#9c765f','#7f5f4d','#a98570','#735848'][i%4],30);g.fillRect(R()*N,R()*N,1+R()*3,1+R()*3)}
      for(let i=0;i<90;i++){g.fillStyle='rgba(90,110,50,'+(.15+R()*.25)+')';g.beginPath();g.arc(R()*N,R()*N,2+R()*6,0,7);g.fill()}return ctex(c,true)})();
    const sandT=(()=>{const N=256,c=cv(N),g=c.getContext('2d');g.fillStyle='#c49a68';g.fillRect(0,0,N,N);for(let i=0;i<3000;i++){g.fillStyle=rgb(['#d2aa78','#b88a5a','#a87c50','#dcb88a'][i%4],26);g.fillRect(R()*N,R()*N,1+R()*2,1+R()*2)}
      for(let i=0;i<60;i++){g.fillStyle='rgba(60,45,30,'+(.25+R()*.3)+')';g.fillRect(R()*N,R()*N,2+R()*6,1)}return ctex(c,true)})();
    const T={
      herr:herr(['#64403a','#69443d','#5d3b35','#6c4840','#5a3934','#66423b','#6f4b42'],'#4a3a35'),
      herrD:herr(['#654741','#6a4b44','#5f433d','#6f5049','#5c413b','#684a43','#634640'],'#4d3f3a'),
      grey:rows(['#6f6c69','#77736f','#65625f','#7d7975','#5f5c5a','#837e78'],'#4d4a47',.2,.1,1),
      redsq:rows(['#86594f','#8d6055','#7d5249','#946a5e','#7f5a51'],'#6a5048',.2,.2,0),
      crazy:crazy(['#6f6e6c','#7d7b78','#62615f','#858380','#6a6865','#8d4b45','#7a7672','#59585a'],'#4a4745',26,0),
      cream:crazy(['#e3cfae','#d9c19c','#ead8b8','#d4b994','#e8d3b0'],'#bca582',18,0),
      wallS:crazy(['#d7bf8f','#cdb07c','#e1cc9e','#c7a774','#d9c49a','#b89a6c'],'#8f7b5f',34,1),
      grass:grassT,dirt:dirtT,sand:sandT};
    const M={};for(const k in T)M[k]=new THREE.MeshStandardMaterial({map:T[k],roughness:k==='grass'?.95:.85,metalness:0});for(const k of['herr','herrD','redsq'])M[k].color.setRGB(.94,1.02,.98);
    M.col=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:0});
    M.dirt.color.setRGB(.5,.56,.6);M.sand.color.setRGB(.72,.78,.84);
    M.metal=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,vertexColors:true,roughness:.45,metalness:.6});
    M.wood=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0,map:(()=>{const N=256,c=cv(N),g=c.getContext('2d');g.fillStyle='#cfc4b4';g.fillRect(0,0,N,N);
      for(let y=0;y<N;y+=2){g.fillStyle='rgba(80,50,30,'+(R()*.18)+')';g.fillRect(0,y,N,1+R()*1.5)}for(let i=0;i<14;i++){g.strokeStyle='rgba(60,40,25,.35)';g.beginPath();g.ellipse(R()*N,R()*N,6+R()*8,2+R()*2,0,0,7);g.stroke()}return ctex(c,true)})()});
    // long-leaf plants (clivia / agapanthus / dianella), as crossed cards with alpha
    const leafT=(()=>{const N=256,c=cv(N),g=c.getContext('2d');for(let i=0;i<80;i++){const x=N/2+(R()-.5)*90,bend=(R()-.5)*190,len=N*(.45+R()*.5);g.strokeStyle=rgb(['#35602a','#41702f','#2a5023','#4d7a35','#5a8540','#30592a'][i%6],18);g.lineWidth=1.6+R()*2.4;g.lineCap='round';
      g.beginPath();g.moveTo(x,N);g.quadraticCurveTo(x+bend*.3,N-len*.6,x+bend,N-len);g.stroke()}const t=ctex(c,false);return t})();
    M.leaf=new THREE.MeshStandardMaterial({map:leafT,alphaTest:.45,transparent:false,side:THREE.DoubleSide,roughness:.8});
    const redLeafT=(()=>{const N=128,c=cv(N),g=c.getContext('2d');for(let i=0;i<22;i++){const x=N/2,a=(i/22-.5)*2.6;g.strokeStyle=rgb(['#8a1f3a','#a0284a','#6e1730','#b83256'][i%4],20);g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x,N*.85);g.lineTo(x+Math.sin(a)*N*.45,N*.85-Math.cos(a)*N*.75);g.stroke()}return ctex(c,false)})();
    M.redleaf=new THREE.MeshStandardMaterial({map:redLeafT,alphaTest:.45,side:THREE.DoubleSide,roughness:.8});
    const card=(k,x,y,z,w,h,rot)=>{const g=hg(k),c=C('#ffffff');for(let q=0;q<3;q++){const a=(rot||0)+q*PI/3,dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2;quad(g,[x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],[-Math.sin(a),0,Math.cos(a)],c,[0,1,1,1,1,0,0,0])}};
    const bed=(x0,z0,x1,z1,dens,kind)=>{if(typeof bushes!=='undefined'){/* v157: real shrubs instead of leaf cards */for(let x=x0+.35;x<x1;x+=.8)for(let z=z0+.3;z<z1;z+=.8){const px=x+(R()-.5)*.3,pz=z+(R()-.5)*.3;bushes.push([px,Y(px,pz)+.12,pz,.34+R()*.16])}return}for(let x=x0;x<x1;x+=1/dens)for(let z=z0;z<z1;z+=1/dens){const px=x+R()*.4/dens,pz=z+R()*.4/dens,s=.6+R()*.5;card(kind||'leaf',px,Y(px,pz)+.02,pz,.9*s,.75*s,R()*3)}};
    // ---------------------------------------------------------------- furniture makers
    const bench=(x,z,ry,col,back)=>{const y=Y(x,z),ca=Math.cos(ry),sa=Math.sin(ry),L=(lx,lz)=>[x+lx*ca+lz*sa,z-lx*sa+lz*ca];
      for(const s of[-.75,.75]){const p=L(s,0);box('metal',p[0],y,p[1],.06,.44,.46,ry,'#2c2c2c')}
      for(let k=0;k<3;k++){const p=L(0,-.18+k*.15);box('wood',p[0],y+.42,p[1],1.8,.04,.12,ry,col)}
      if(back!==0)for(let k=0;k<2;k++){const p=L(0,.26);box('wood',p[0],y+.6+k*.17,p[1],1.8,.12,.04,ry,col)}
      const p=L(0,0);obb(p[0],p[1],-ry,.95,.3,.8,y)};
    const ptable=(x,z,ry,col)=>{const y=Y(x,z),ca=Math.cos(ry),sa=Math.sin(ry),L=(lx,lz)=>[x+lx*ca+lz*sa,z-lx*sa+lz*ca];
      box('wood',x,y+.72,z,1.9,.05,.8,ry,col);for(const s of[-1,1]){const p=L(0,s*.72);box('wood',p[0],y+.43,p[1],1.9,.05,.3,ry,col);for(const e of[-.8,.8]){const q=L(e,s*.35);box('wood',q[0],y,q[1],.06,.72,.06,ry,col)}}
      obb(x,z,-ry,1,.9,.8,y)};
    const blockB=(x,z,ry,w)=>{const y=Y(x,z);box('wood',x,y,z,w||2.2,.42,.5,ry,'#c98d4f');box('col',x,y,z,(w||2.2)-.3,.06,.46,ry,'#5a4a3a');obb(x,z,-ry,(w||2.2)/2,.28,.45,y)};
    const youngTree=(x,y,z,s)=>{s=s||1;if(typeof trees!=='undefined'){trees.push([x,z,.4*s]);return}cyl('col',x,y,z,.05*s,.035*s,2.6*s,'#5b4a3d',6);for(let k=0;k<5;k++){const a=R()*6.3,r=.35*s,h=(1.9+R()*.9)*s;card('leafT',x+Math.cos(a)*r,y+h,z+Math.sin(a)*r,1*s,.9*s,R()*3)}};
    M.leafT=new THREE.MeshStandardMaterial({map:(()=>{const N=128,c=cv(N),g=c.getContext('2d');for(let i=0;i<70;i++){g.fillStyle=rgb(['#4c7a32','#5d8f3a','#3e6a2b','#6c9b45'][i%4],24);g.beginPath();g.ellipse(10+R()*108,10+R()*108,5,9,R()*3,0,7);g.fill()}return ctex(c,false)})(),alphaTest:.45,side:THREE.DoubleSide,roughness:.8});
    const deckBox=(x,z,w,d,ry,tree)=>{const y=Y(x,z);box('wood',x,y,z,w,.48,d,ry,'#7a3f2e');box('col',x,y+.48,z,w-.12,.02,d-.12,ry,'#5c4033');if(tree)youngTree(x,y+.5,z,1);obb(x,z,-ry,w/2,d/2,.5,y)};
    const rail=(x0,z0,x1,z1,col,h)=>{const L=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(z1-z0,x1-x0),y0=Y(x0,z0),y1=Y(x1,z1),H=h||.95;
      box('metal',(x0+x1)/2,(y0+y1)/2+H-.03,(z0+z1)/2,L,.05,.05,-ry,col);for(let t=0;t<=L+.01;t+=Math.max(.8,L/Math.ceil(L/1.4))){const x=x0+(x1-x0)*t/L,z=z0+(z1-z0)*t/L;box('metal',x,Y(x,z),z,.05,H,.05,0,col)}};
    const barFence=(x0,z0,x1,z1,h)=>{const L=Math.hypot(x1-x0,z1-z0),ry=-Math.atan2(z1-z0,x1-x0);for(let t=0;t<=L;t+=.13){const x=x0+(x1-x0)*t/L,z=z0+(z1-z0)*t/L;box('metal',x,Y(x,z),z,.025,h,.025,0,'#6b7176')}
      for(const yy of[.12,h-.12]){const x=(x0+x1)/2,z=(z0+z1)/2;box('metal',x,Y(x,z)+yy,z,L,.05,.04,ry,'#5d6368')}for(let t=0;t<=L;t+=2.4){const x=x0+(x1-x0)*t/L,z=z0+(z1-z0)*t/L;box('metal',x,Y(x,z),z,.08,h+.05,.08,0,'#565c60')}
      obb((x0+x1)/2,(z0+z1)/2,ry,L/2,.08,h,Y((x0+x1)/2,(z0+z1)/2))};
    const steps=(x,z,ry,w,n,dy,tread)=>{const ca=Math.cos(ry),sa=Math.sin(ry),T_=tread||.34;for(let k=0;k<n;k++){const lz=k*T_,px=x+lz*sa,pz=z+lz*ca,y0=Y(px,pz)+.19;box('col',px,y0,pz,w,.025,T_-.02,ry,k%2?'#8f8d89':'#9a9893');box('col',px-T_*.45*sa,y0+.005,pz-T_*.45*ca,w,.026,.05,ry,'#4e4c4a')}};
    // ---------------------------------------------------------------- the route (game coordinates, on the real footprints)
    // S1: from the gate north along the big lawn (herringbone with a cream edge on the lawn side), benches and trees on the lawn
    const GATE=[2386.5,-7553];
    path('herr',2386.5,-7553,2386.8,-7613,3.2);path('cream',2384.65,-7553,2384.95,-7613,.5,.2);
    for(const z of[-7566,-7580,-7594])if(!(paveAt(2383.2,z)&1))bench(2383.2,z,PI/2,'#7b3a2c');
    for(const[x,z]of[[2372,-7575],[2358,-7598],[2349,-7570],[2376,-7600]])trees.push([x,z,.9]);
    for(const s of[-1,1]){const x=GATE[0]+s*2.2;box('col',x,Y(x,GATE[1]),GATE[1],.5,2.2,.5,0,'#e9e6de');obb(x,GATE[1],0,.25,.25,2.2,Y(x,GATE[1]))}
    box('metal',GATE[0]+4.4,Y(GATE[0]+4.4,GATE[1])+.05,GATE[1]-.1,4,1.6,.06,0,'#2f5d3e');
    signMeshG(['כפר הנוער הדסים','בית הספר'],3.6,.9,GATE[0],Y(GATE[0],GATE[1])+2.6,GATE[1]+.02,0,'#1f4e79','#ffffff');
    // S2: between the long white building and the solar building: long-leaf plants on the left, the low yellow stone wall on the right
    path('herrD',2387.4,-7613,2387.4,-7650,3);
    pave('dirt',2384.4,-7630,1.8,34,0,.2,'#ffffff',2);bed(2383.6,-7646,2385.2,-7613,2.2);
    box('col',2385.4,Y(2385.4,-7630)+.18,-7630,.12,.24,34,0,'#d8c9a8');
    {const X=2389.6,g=hg('wallS'),c=C('#ffffff');for(let z=-7647;z<-7613;z+=1){const ya=Y(X,z),yb=Y(X,z+1);quad(g,[X,ya,z],[X,yb,z+1],[X,yb+.85,z+1],[X,ya+.85,z],[-1,0,0],c,[z/1.6,0,(z+1)/1.6,0,(z+1)/1.6,.85/1.6,z/1.6,.85/1.6])}
      const y=Y(X,-7630);box('col',X+.25,y+.85,-7630,.55,.08,34,0,'#cdbb94');box('col',X+.25,y,-7630,.5,.85,34,0,'#bfa77c');obb(X+.25,-7630,0,.3,17,.9,y)}
    cyl('metal',2385.8,Y(2385.8,-7635),-7635.6,.04,.04,1,'#8b8f93',6);box('col',2385.8,Y(2385.8,-7635)+.55,-7635.6,.2,.12,.12,0,'#c0392b');
    // S3: the red-earth corner with picnic tables and the wooden deck, then the flagstone path west, a lawn strip, mint benches
    pave('dirt',2374,-7640.5,16,7,0,.15,'#ffffff',3);
    for(const[x,z,c]of[[2378,-7639,'#9fd2dc'],[2381.5,-7642,'#a9d8c4']])ptable(x,z,0,c);
    path('crazy',2389,-7649,2362,-7649,2.6,.2);
    bench(2370,-7651.3,PI,'#a8d5b8');bench(2377,-7651.3,PI,'#a8d5b8');
    {const x=2369,z=-7639.8,y=Y(x,z);box('wood',x,y,z,4.4,.38,3.6,0,'#8a5a3e');for(let k=0;k<12;k++)box('col',x-2.1+k*.37,y+.38,z,.02,.005,3.5,0,'#4f3424');obb(x,z,0,2.2,1.8,.4,y);
      ptable(x,z+.2,0,'#b07a4a');for(const[dx,dz]of[[-2.1,-1.7],[2.1,-1.7],[-2.1,1.7],[2.1,1.7]])box('metal',x+dx,y,z+dz,.1,2.4,.1,0,'#7a2f2a');box('metal',x,y+2.35,z-1.7,4.3,.1,.1,0,'#7a2f2a');box('metal',x,y+2.35,z+1.7,4.3,.1,.1,0,'#7a2f2a');
      cyl('col',x-2.7,y,z+1.6,.25,.28,.8,'#e8641e',10)}
    // S4: steps with red handrails into the herringbone plaza with wooden deck planters and young trees
    pave('herr',2348.5,-7649,25,6.2,0,.19,'#ffffff');pave('herr',2341.8,-7641,13.5,10,0,.19,'#ffffff');
    rail(2362.3,-7650.5,2360.8,-7650.5,'#8a2b24');rail(2362.3,-7647.5,2360.8,-7647.5,'#8a2b24');
    deckBox(2354,-7650,2.6,2.2,0,1);deckBox(2344,-7649.5,2.4,2.4,0,1);deckBox(2340,-7639,2.6,2.6,0,1);
    blockB(2349,-7647,0);blockB(2345.5,-7641,PI/2);
    // S5: the grey yard, a cream flagstone tree island with a round white planter, red cordylines and a light pole, wooden benches
    pave('grey',2321.5,-7659.5,29,9,0,.19,'#ffffff');pave('grey',2325.5,-7668.5,21,9,0,.195,'#ffffff');
    {const x=2326,z=-7666,y=Y(x,z);pave('cream',x,z,6,4.5,.35,.205,'#ffffff');cyl('col',x-1,y+.2,z+.3,1,1,.55,'#ededea',20);pave('dirt',x-1,z+.3,1.7,1.7,0,.76,'#ffffff',1);
      bed(x-1.7,z-.3,x-.3,z+.9,3);for(let k=0;k<3;k++)card('redleaf',x-1.2+k*.4,y+.75,z+.1+k*.2,.8,.8,R()*3);youngTree(x+1.6,y+.2,z-1,1.1);
      cyl('metal',x+.6,y,z+1.6,.09,.07,6.5,'#7c8387',8);box('metal',x+.6,y+6.4,z+1.25,.25,.12,.7,0,'#5d6367');obb(x-1,z+.3,0,1,1,.6,y)}
    blockB(2331,-7671,0,2.6);blockB(2312,-7660,0,2.6);
    for(let x=2316;x<2322;x+=1.8)barFence(x,-7672.6,x+1.7,-7672.6,1.1);
    // S6: red herringbone around the light-blue prefab, white concrete blocks with flowers, an overhead line pole
    pave('herr',2290.5,-7652,33,24,0,.19,'#ffffff');
    for(const[x,z,r]of[[2286,-7660,0],[2301,-7661,.4],[2304,-7645,.2]]){const y=Y(x,z);box('col',x,y,z,1.3,.62,.65,r,'#efefec');pave('dirt',x,z,1.1,.45,r,.64,'#ffffff',1);for(let k=0;k<3;k++)bushes.push([x-.4+k*.4,y+.72,z,.2]);obb(x,z,-r,.65,.33,.62,y)}
    {const x=2277,z=-7645,y=Y(x,z);box('col',x,y,z,.3,8.2,.3,0,'#9b9893');box('col',x,y+7.6,z,1.6,.12,.12,0,'#6b6863')}
    // S7: the village sign on the turquoise wall, then the narrow brick path north by the grey bar fence, bushes and palms on the left
    {const x=2279.5,z=-7664.3,y=Y(x,z);const c=document.createElement('canvas');c.width=512;c.height=640;const g=c.getContext('2d');
      g.fillStyle='#fbf8f1';g.fillRect(0,0,512,640);g.strokeStyle='#e0782c';g.lineWidth=14;g.strokeRect(14,14,484,612);g.strokeStyle='#2b6aa8';g.lineWidth=5;g.strokeRect(34,34,444,572);
      g.fillStyle='#e0782c';g.font='bold 62px Arial';g.textAlign='center';g.direction='rtl';g.fillText('כפר הנוער',256,118);g.fillStyle='#2b6aa8';g.font='bold 86px Arial';g.fillText('הדסים',256,205);
      g.strokeStyle='#2b6aa8';g.lineWidth=6;for(let k=0;k<3;k++){g.beginPath();g.moveTo(110,262+k*16);g.bezierCurveTo(200,236+k*16,312,288+k*16,402,262+k*16);g.stroke()}
      g.fillStyle='#6b4a2f';g.fillRect(246,420,20,140);for(let i=0;i<34;i++){const a=R()*6.3,r=R()*120;g.fillStyle=['#3d8a3a','#58a845','#2f6f30'][i%3];g.beginPath();g.ellipse(256+Math.cos(a)*r*1.1,410+Math.sin(a)*r*.62,26,15,a,0,7);g.fill()}
      for(let i=0;i<12;i++){const a=R()*6.3,r=R()*100;g.fillStyle='#f08a24';g.beginPath();g.arc(256+Math.cos(a)*r*1.1,410+Math.sin(a)*r*.6,12,0,7);g.fill()}
      const m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.875),new THREE.MeshStandardMaterial({map:ctex(c,false),roughness:.7}));m.position.set(x,y+2.4,z+.08);scene.add(m);
      box('col',x,y+.9,z+.04,2.45,3,.04,0,'#ffffff');bed(x-2,z+.4,x+2,z+1.4,2.5)}
    // v146: the path stays level on a terrace (retaining walls down to the ground on both sides), as in the video
    path('herrD',2269.6,-7661.5,2269.6,-7692,2.8);
    {const wall=(x,z0,z1,c,top)=>{const g=hg('col'),cl=C(c);for(let z=z0;z>z1+.01;z-=1){const zb=Math.max(z1,z-1),ya=(HADS(x,Math.max(z1,z))||HADT.y0)+top,yb=(HADS(x,zb)||HADT.y1)+top,ga=meshY0(x-.3,z)-.3,gb=meshY0(x-.3,zb)-.3;for(const s of[-1,1]){const X=x+s*.09;const A=[X,Math.min(ga,ya),z],B_=[X,Math.min(gb,yb),zb],D=[X,yb,zb],E=[X,ya,z];if(s>0)quad(g,A,B_,D,E,[1,0,0],cl,[0,0,1,0,1,1,0,1]);else quad(g,B_,A,E,D,[-1,0,0],cl,[0,0,1,0,1,1,0,1])}quad(g,[x-.09,ya,z],[x+.09,ya,z],[x+.09,yb,zb],[x-.09,yb,zb],[0,1,0],cl,[0,0,1,0,1,1,0,1])}};
      wall(2266.4,-7662,-7692,'#c9bda6',.06);wall(2273.35,-7662,-7692,'#86c9c2',.32);
      pave('dirt',2272.2,-7676.8,2.3,30.4,0,.17,'#ffffff',2);
      // twelve red brick steps down to the lower yard between stepped turquoise walls, a dark handrail on the right wall
      const g=hg('redsq'),w=C('#ffffff'),X0=2268.2,X1=2271;for(let k=0;k<HADT.n;k++){const y1=HADT.y1-k*HADT.r,y0=y1-HADT.r,z=HADT.z1-k*HADT.tr,zb=z-HADT.tr;
        quad(g,[X1,y0,z],[X0,y0,z],[X0,y1,z],[X1,y1,z],[0,0,-1],w,[0,0,1.4,0,1.4,.08,0,.08]);
        if(k<HADT.n-1){quad(g,[X0,y0,z],[X1,y0,z],[X1,y0,zb],[X0,y0,zb],[0,1,0],w,[0,0,1.4,0,1.4,.16,0,.16]);box('col',2269.6,y0+.001,z-.03,2.8,.004,.05,0,'#5b3a33')}
        for(const s of[-1,1])box('col',2269.6+s*1.52,Math.min(meshY0(2269.6,zb),45.3)-.2,z-HADT.tr/2,.24,y1+.42-(Math.min(meshY0(2269.6,zb),45.3)-.2),HADT.tr+.002,0,'#86c9c2')}
      for(const s of[-1,1])obb(2269.6+s*1.52,HADT.z1-HADT.n*HADT.tr/2,0,.12,HADT.n*HADT.tr/2,HADT.y1+.5,44);
      const za=HADT.z1,ze=za-HADT.n*HADT.tr;for(const[z,y]of[[za-.1,HADT.y1],[(za+ze)/2,(HADT.y1+45.54)/2],[ze+.1,45.54]])box('metal',2271.05,y+.2,z,.045,.85,.045,0,'#1f1f1f');
      {const a=[2271.05,HADT.y1+1.05,za-.05],b=[2271.05,45.54+1.05,ze+.05],g2=hg('metal'),c=C('#1f1f1f');for(const o of[-.03,.03])quad(g2,[a[0]+o,a[1]-.05,a[2]],[b[0]+o,b[1]-.05,b[2]],[b[0]+o,b[1],b[2]],[a[0]+o,a[1],a[2]],[Math.sign(o),0,0],c,[0,0,1,0,1,1,0,1]);quad(g2,[a[0]-.03,a[1],a[2]],[a[0]+.03,a[1],a[2]],[b[0]+.03,b[1],b[2]],[b[0]-.03,b[1],b[2]],[0,1,0],c,[0,0,1,0,1,1,0,1])}
      path('herrD',2269.6,ze+.02,2269.6,-7697.1,2.8,.2)}
    for(let z=-7681;z<-7665;z+=1.7)barFence(2273.2,z,2273.2,z+1.6,1.7);
    pave('dirt',2267.3,-7678,1.6,20,0,.17,'#ffffff',2);
    for(const z of[-7689.6,-7680,-7671])palms.push([2266.9,z,.7+R()*.3,Y(2266.9,z)]);
    cyl('col',2269.4,Y(2269.4,-7696.4)+.2,-7696.4,.38,.38,.01,'#5f584f',16);
    // S8: the lower path west along the class: red square pavers with grey concrete kerbs, sandy beds with trees, orange benches
    path('herrD',2272.6,-7698.9,2242,-7699.5,4.4);
    for(const s of[-1,1]){const L=30;for(let t=0;t<L;t+=1){const x=2272-t,z=-7698.9-.6*t/L+s*2.25;if(s>0&&x>2267.6)continue;box('col',x-.5,Y(x-.5,z)+.14,z,1.02,.14,.14,0,'#8f8d88')}}
    pave('sand',2254,-7694.3,22,3.6,0,.14,'#ffffff',2);
    for(const x of[2262,2253,2245])trees.push([x,-7694.5,.7]);
    bench(2258,-7696.6,PI,'#d9772a');bench(2249,-7696.6,PI,'#d9772a');
    // the campus lawns: watered grass in the video, but the orthophoto classes do not reach this corner, so paint them (hard surfaces lie on top)
    {const g2=groundC.getContext('2d'),GR_=groundC.__GR||3,q=(x0,x1,z0,z1,c,a)=>{g2.globalAlpha=a;g2.fillStyle=c;g2.fillRect((x0-B[0])/GR_,(z0-B[2])/GR_,(x1-x0)/GR_,(z1-z0)/GR_)};g2.save();
      q(2222,2300,-7716,-7600,'#5f7f3c',.85);q(2300,2412,-7690,-7552,'#5f7f3c',.8);for(let i=0;i<46;i++){const x=2224+R()*180,z=-7712+R()*155;q(x,x+3+R()*7,z,z+3+R()*6,R()<.5?'#6d8a44':'#8f8a55',.35)}g2.restore();groundT.needsUpdate=true}
    // no trees or bushes on the paths
    if(typeof trees!=='undefined'){let w=0;for(const t of trees)if(!onPaved(t[0],t[1],.8))trees[w++]=t;trees.length=w}
    if(typeof bushes!=='undefined'){let w=0;for(const q of bushes)if(!onPaved(q[0],q[2],.3))bushes[w++]=q;bushes.length=w}
    if(typeof palms!=='undefined'){let w=0;for(const q of palms)if(!onPaved(q[0],q[1],.6))palms[w++]=q;palms.length=w}
    // the class: E at its door opens the classroom
    {const b=BL[3298];if(b){let D=LIVE_ADD.find(d=>Math.hypot(d.x-b.cx,d.z-b.cz)<1.5);let dx=2258,dz=-7701.5,nx=0,nz=1,bd=1e9;
      {const P=b.P,px=2258,pz=-7699;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ex=c[0]-a[0],ez=c[1]-a[1],l2=ex*ex+ez*ez;if(l2<1)continue;let t=((px-a[0])*ex+(pz-a[1])*ez)/l2;t=Math.max(.15,Math.min(.85,t));const qx=a[0]+ex*t,qz=a[1]+ez*t,d=Math.hypot(px-qx,pz-qz);if(d<bd){bd=d;dx=qx;dz=qz;[nx,nz]=outN(a,c)}}}
      if((2258-dx)*nx+(-7699-dz)*nz<0){nx=-nx;nz=-nz}
      const ry=Math.atan2(nx,nz);
      if(!D){D={x:b.cx,z:b.cz,w:30,d:12,floors:1,style:1,nx,nz,fx:dx,fz:dz,seed:3298,ey:1};LIVE_ADD.push(D)}
      Object.assign(D,{k:'class',kind:'class',name:'הכיתה · כפר הנוער הדסים',nx,nz,fx:dx,fz:dz,tx:dx+nx*1.1,tz:dz+nz*1.1,y:Y(dx,dz+1.1)});
      {const yb=Y(dx+nx*.8,dz+nz*.8)+.1,o=(k)=>[dx+nx*k,dz+nz*k];let q;
      q=o(.6);box('col',q[0],yb-.25,q[1],2.2,.27,1.2,ry,'#bdb9b0');
      q=o(.1);box('col',q[0],yb,q[1],1.75,2.55,.16,ry,'#d8d8d4');
      q=o(.2);box('col',q[0],yb+.02,q[1],1.35,2.32,.06,ry,'#3f5468');
      for(let k=0;k<3;k++){q=o(.235);box('col',q[0]+Math.cos(ry)*(-.3+k*.3),yb+1.45,q[1]-Math.sin(ry)*(-.3+k*.3),.22,.5,.02,ry,'#a9c3d6')}
      q=o(.25);box('metal',q[0]+Math.cos(ry)*.5,yb+1.05,q[1]-Math.sin(ry)*.5,.14,.04,.06,ry,'#c9c9c9');
      q=o(.65);box('col',q[0],yb+2.7,q[1],2.4,.1,1.2,ry,'#e9e9e6');
      signMeshG(['הכיתה'],1.2,.32,dx+nx*.22,yb+3.0,dz+nz*.22,ry,'#ffffff','#2b4a6e')}
      window.__HADC=[dx+nx*3,dz+nz*3]}}
    // ---------------------------------------------------------------- merge
    for(const k in HG){const G=HG[k];if(!G.i.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(G.c,3));g.setIndex(G.i);g.computeBoundingSphere();
      const mat=M[k]||M.col;if(k==='wood'||k==='col'||k==='metal')mat.vertexColors=true;const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=!/^(herr|herrD|grey|redsq|crazy|cream|grass|dirt|sand|wallS)$/.test(k);m.userData.ey=1;m.name='had_'+k;scene.add(m)}
    for(let z=-7685;z<-7664;z+=1.05)bushes.push([2267.1+R()*.35,Y(2267.2,z)+.42,z,.55+R()*.4]);for(const[x,z]of[[2262.5,-7690],[2258,-7688.6],[2253,-7689.6],[2247,-7688.8],[2262,-7684]])bushes.push([x,Y(x,z)+.5,z,.8+R()*.5]);window.__HADGY=(x,z)=>{const q=HADS(x,z);if(q!==null)return q;let h=-1e9,y=null;for(const p of PAVED){const dx=x-p.cx,dz=z-p.cz;if(Math.abs(dx*p.ca-dz*p.sa)>p.hw||Math.abs(dx*p.sa+dz*p.ca)>p.hd)continue;if(y===null)y=Y(x,z);if(p.L<.3&&y+p.L>h)h=y+p.L}return h};window.__HAD={GATE,ms:Math.round(performance.now()-T0)};console.log('Hadassim built',window.__HAD.ms,'ms')
  }catch(e){console.error('Hadassim',e)}
