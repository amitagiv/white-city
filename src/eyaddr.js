  // ---------------------------------------------------------------- v77: house-number plates (שלט מספר בית) next to every front door in Even Yehuda:
  // the standard blue lit plate with the number and the street name (EYBIZ.H = [building, street, number], tools/evenyehuda/biz.py).
  {const T0=performance.now(),ios=window.__MT0==='1',NW=ios?128:256,NH=ios?20:40,NC=8,NS=EYBIZ.NS,NR=Math.ceil(NS.length/NC);
    const nc=cvs(NW*NC,NH*NR),ng=nc.getContext('2d');ng.fillStyle='#173a8a';ng.fillRect(0,0,nc.width,nc.height);ng.fillStyle='#ffffff';ng.textAlign='center';ng.textBaseline='middle';ng.direction='rtl';
    NS.forEach((n,i)=>{const x=(i%NC)*NW,y=Math.floor(i/NC)*NH;let fs=NH*.72;ng.font=`bold ${fs}px Arial, sans-serif`;while(ng.measureText(n).width>NW*.92&&fs>8){fs-=1;ng.font=`bold ${fs}px Arial, sans-serif`}ng.fillText(n,x+NW/2,y+NH*.54)});
    const NUMS=[...new Set(EYBIZ.H.map(h=>h[2]))],UW=ios?64:128,UH=ios?40:80,UC=16,UR=Math.ceil(NUMS.length/UC),ui=new Map(NUMS.map((n,i)=>[n,i]));
    const uc=cvs(UW*UC,UH*UR),ug=uc.getContext('2d');ug.fillStyle='#173a8a';ug.fillRect(0,0,uc.width,uc.height);ug.fillStyle='#ffffff';ug.textAlign='center';ug.textBaseline='middle';
    NUMS.forEach((n,i)=>{const x=(i%UC)*UW,y=Math.floor(i/UC)*UH;ug.font=`bold ${UH*.8}px Arial, sans-serif`;ug.fillText(n,x+UW/2,y+UH*.56)});
    const mk=(c)=>{const t=ctex(c);t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,emissive:C('#ffffff'),emissiveMap:t,emissiveIntensity:.15,roughness:.35})};
    const mN=mk(nc),mU=mk(uc);N3.eyplate=[mN,mU];
    const A=[[],[],[],[]],B_=[[],[],[],[]];// pos,uv,nrm,idx for name / number
    const quad=(L,cx,cy,cz,nx,nz,w,h,u0,v0,u1,v1)=>{const[P,U,N,I]=L,rx=nz,rz=-nx,k=P.length/3;
      for(const[a,b,u,v]of[[-1,-1,u0,v0],[1,-1,u1,v0],[1,1,u1,v1],[-1,1,u0,v1]]){P.push(cx+rx*a*w/2,cy+b*h/2,cz+rz*a*w/2);N.push(nx,0,nz);U.push(u,v)}I.push(k,k+1,k+2,k,k+2,k+3)};
    const DG=Array.from({length:10},()=>[]);let n=0;const FR=C('#e9ecef');
    for(const[bi,si,num]of EYBIZ.H){const b=BL[bi];if(!b||b.de===undefined||!b.dn||b.pit)continue;const P=b.P,a=P[b.de],c=P[(b.de+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<1.6)continue;
      const[nx,nz]=b.dn,dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,t0=((b.door[0]-a[0])*dx+(b.door[1]-a[1])*dz),side=t0+1.17<L-.3?1:-1,t=Math.max(.3,Math.min(L-.3,t0+side*1.17));
      const px=a[0]+dx*t+nx*.035,pz=a[1]+dz*t+nz*.035,y=b.base+(b.k==='apartments'?2.35:1.95),ry=Math.atan2(nx,nz);
      // plate body: white frame + blue face, number on top, street name below (text reads left-to-right from outside)
      tb(px,pz,'det').box(px-nx*.02,y-.2,pz-nz*.02,.46,.4,.04,ry,FR);
      const ix=ui.get(num),u0=(ix%UC)/UC,v1=1-Math.floor(ix/UC)/UR;quad(B_,px+nx*.005,y+.05,pz+nz*.005,nx,nz,.38,.21,u0,v1-1/UR,u0+1/UC,v1);{const s=String(num);if(/^\d+$/.test(s)&&!window.__ULTRA)for(let i=0;i<s.length;i++){const o=(i-(s.length-1)/2)*.0934*1.131;DG[+s[i]].push([px+nx*.005+nz*o,y+.0375,pz+nz*.005-nx*o,ry])}}
      const s0=(si%NC)/NC,w1=1-Math.floor(si/NC)/NR;quad(A,px+nx*.005,y-.12,pz+nz*.005,nx,nz,.42,.09,s0,w1-1/NR,s0+1/NC,w1);n++}
    for(const[L,m]of[[A,mN],[B_,mU]]){if(!L[3].length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L[0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute(L[1],2));g.setAttribute('normal',new THREE.Float32BufferAttribute(L[2],3));g.setIndex(L[3]);g.computeBoundingSphere();
      const me=new THREE.Mesh(g,m);me.userData.ey=1;scene.add(me);DET.push(me)}
    // v157: raised metal digits on the plates
    {const dm=new THREE.MeshStandardMaterial({color:C('#f4f5f6'),roughness:.35,metalness:.2});DG.forEach((l,i)=>{if(!l.length)return;const g=SLD.glyphs(String(i),.168,1,.012,'Arial, sans-serif');if(!g)return;INAME='house_digit';inst(g,dm,l,o=>TR(o[0],o[1],o[2],0,o[3],0,1.131,1,1),false).userData.ey=1})}
    console.log('EY house plates',n,Math.round(performance.now()-T0),'ms')}
