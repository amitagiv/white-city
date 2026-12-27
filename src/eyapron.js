  // v99: height of the filled ground round each building (see eyrbt.js); built lazily on the first call, after every b.base is known
  {const sm_=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
    let APG=null;const APW=6,BNK=2.6;// v108: a level garden terrace out to 6 m (bank over the last 1.6 m), cut sharp at the sidewalk (the garden wall retains it)
    const pdist=(P,x,z)=>{if(pip(P,x,z))return 0;let d=1e18;for(let i=0,n=P.length;i<n;i++){const a=P[i],c=P[(i+1)%n],ex=c[0]-a[0],ez=c[1]-a[1],l2=ex*ex+ez*ez;let t=l2>0?((x-a[0])*ex+(z-a[1])*ez)/l2:0;t=t<0?0:t>1?1:t;const dx=x-a[0]-ex*t,dz=z-a[1]-ez*t,q=dx*dx+dz*dz;if(q<d)d=q}return Math.sqrt(d)};// v112: allocation-free
    // paving = the 2 m road/sidewalk raster, closed over the one-pixel gaps between road and sidewalk (no terrace there)
    const PV_=(x,z)=>mask(x,z)&3,pave=(x,z)=>PV_(x,z)||HADHARD(x,z)||PV_(x-1.7,z)&&PV_(x+1.7,z)||PV_(x,z-1.7)&&PV_(x,z+1.7)||PV_(x-1.2,z-1.2)&&PV_(x+1.2,z+1.2)||PV_(x-1.2,z+1.2)&&PV_(x+1.2,z-1.2);
    let busy=false;const apF=(x,z)=>{if(!APG){if(!BL.length||BL[BL.length-1].base===undefined)return -1e9;APG=new Map();for(const b of BL){if(!b.base||b.cust||b.k==='greenhouse'||!b.P)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of b.P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
          b.bbA=[x0-APW,x1+APW,z0-APW,z1+APW];for(let i=Math.floor(b.bbA[0]/20);i<=Math.floor(b.bbA[1]/20);i++)for(let j=Math.floor(b.bbA[2]/20);j<=Math.floor(b.bbA[3]/20);j++){const k=i*100003+j;let L=APG.get(k);if(!L)APG.set(k,L=[]);L.push(b)}}}
      const L=APG.get(Math.floor(x/20)*100003+Math.floor(z/20));if(!L)return -1e9;let best=-1e9,g=null,cap=1e9;/* v146: a neighbour's terrace never climbs over this house's own floor and front door */
      for(const b of L){const bb=b.bbA;if(x<bb[0]||x>bb[1]||z<bb[2]||z>bb[3])continue;const top=b.base-.08,d=pdist(b.P,x,z);if(d<=0)return -1e9;if(d>=APW)continue;if(b.i===H8O.id&&H8O.front(b,x,z))continue;/* v188: steps go down there, no garden terrace */{const c=top+Math.max(0,d-(b.i===H8O.id?5:2.2));if(c<cap)cap=c}if(top<=best)continue;
        if(g===null){if(pave(x,z))return -1e9;g=meshY0(x,z)}if(top<=g)continue;const h=top-(top-g)*sm_(APW-BNK,APW,d);if(h>best)best=h}
      // v128: no cliffs. The yard is raised at most 1.1 m above the natural ground (a house on a slope shows its stone plinth instead of
      //  sitting on a 2-3 m mound) and slopes down to the sidewalk/road level over the last 4.5 m before the paving (max ~1:2.5)
      if(best>cap)best=cap;if(best>-1e8&&g!==null&&best>g){let pd=4.5;for(const r of[.6,1.2,1.8,2.4,3.2,4,4.5]){if(r>=pd)break;for(let a=0;a<8;a++){const an=a*.7854+r;if(pave(x+Math.cos(an)*r,z+Math.sin(an)*r)){pd=r;break}}}
        const lim=1.1*sm_(0,4.5,pd);if(best-g>lim)best=g+lim}
      return best};
    // v112: cached on a 0.5 m lattice and interpolated (exact at the lattice points; next to a paving cut-off, where a corner is -1e9, the exact value)
    const TL=new Map(),CS=.5,TS=32,TW=TS+1;let lT=null,lK=NaN;
    const corner=(T,ti,tj,li,lj)=>{const o=lj*TW+li;let v=T[o];if(v!==v){v=apF((ti*TS+li)*CS,(tj*TS+lj)*CS);T[o]=v}return v};
    window.__EYAP=(x,z)=>{if(busy)return -1e9;busy=true;try{if(!APG)return apF(x,z);const fi=x/CS,fj=z/CS,i=Math.floor(fi),j=Math.floor(fj),u=fi-i,v=fj-j,ti=Math.floor(i/TS),tj=Math.floor(j/TS),k=(ti+4000)*10000+tj+4000;
      let T=k===lK?lT:TL.get(k);if(!T){if(TL.size>600){const o=TL.keys().next().value;T=TL.get(o);TL.delete(o)}else T=new Float32Array(TW*TW);T.fill(NaN);TL.set(k,T)}/* v192: the oldest square is used again */lT=T;lK=k;const li=i-ti*TS,lj=j-tj*TS;
      const a=corner(T,ti,tj,li,lj),b=corner(T,ti,tj,li+1,lj),c=corner(T,ti,tj,li,lj+1),d=corner(T,ti,tj,li+1,lj+1);if(a<-1e8||b<-1e8||c<-1e8||d<-1e8){if(a<-1e8&&b<-1e8&&c<-1e8&&d<-1e8)return -1e9;return apF(x,z)}
      return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v}finally{busy=false}};
  }
