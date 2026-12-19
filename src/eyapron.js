  // v99: height of the filled ground round each building (see eyrbt.js); built lazily on the first call, after every b.base is known
  {const sm_=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
    let APG=null;const APW=6,BNK=1.6;// v108: a level garden terrace out to 6 m (bank over the last 1.6 m), cut sharp at the sidewalk (the garden wall retains it)
    const pdist=(P,x,z)=>{if(pip(P,x,z))return 0;let d=1e9;for(let i=0,n=P.length;i<n;i++){const q=segD(x,z,P[i],P[(i+1)%n]);if(q[0]<d)d=q[0]}return d};
    // paving = the 2 m road/sidewalk raster, closed over the one-pixel gaps between road and sidewalk (no terrace there)
    const PV_=(x,z)=>mask(x,z)&3,pave=(x,z)=>PV_(x,z)||PV_(x-1.7,z)&&PV_(x+1.7,z)||PV_(x,z-1.7)&&PV_(x,z+1.7)||PV_(x-1.2,z-1.2)&&PV_(x+1.2,z+1.2)||PV_(x-1.2,z+1.2)&&PV_(x+1.2,z-1.2);
    let busy=false;const apF=(x,z)=>{if(!APG){if(!BL.length||BL[BL.length-1].base===undefined)return -1e9;APG=new Map();for(const b of BL){if(!b.base||b.cust||b.k==='greenhouse'||!b.P)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of b.P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
          b.bbA=[x0-APW,x1+APW,z0-APW,z1+APW];for(let i=Math.floor(b.bbA[0]/20);i<=Math.floor(b.bbA[1]/20);i++)for(let j=Math.floor(b.bbA[2]/20);j<=Math.floor(b.bbA[3]/20);j++){const k=i*100003+j;let L=APG.get(k);if(!L)APG.set(k,L=[]);L.push(b)}}}
      const L=APG.get(Math.floor(x/20)*100003+Math.floor(z/20));if(!L)return -1e9;let best=-1e9,g=null;
      for(const b of L){const bb=b.bbA;if(x<bb[0]||x>bb[1]||z<bb[2]||z>bb[3])continue;const top=b.base-.08;if(top<=best)continue;const d=pdist(b.P,x,z);if(d<=0)return -1e9;if(d>=APW)continue;
        if(g===null){if(pave(x,z))return -1e9;g=meshY0(x,z)}if(top<=g)continue;const h=top-(top-g)*sm_(APW-BNK,APW,d);if(h>best)best=h}return best};
    window.__EYAP=(x,z)=>{if(busy)return -1e9;busy=true;try{return apF(x,z)}finally{busy=false}};
  }
