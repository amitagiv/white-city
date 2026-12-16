// v85: road traffic never parks itself at the end of a route: near the end it turns into another lane that starts there (straight on,
// left or right at random; a U-turn only when nothing else connects). Cars stop only behind other cars and, rarely, for a few seconds.
function nextLn(c,a){const L=a.L,e=L[L.length-1],S=(window.__LIFE&&__LIFE.lanes({x:e.x,z:e.z}))||LANES;let best=null,bs=-1e9,rev=null,rs=-1e9;
  for(const L2 of S){if(L2===L||L2.length<10)continue;if(L2.bb&&(e.x<L2.bb[0]-14||e.x>L2.bb[1]+14||e.z<L2.bb[2]-14||e.z>L2.bb[3]+14))continue;
    for(let j=0;j<L2.length-8;j++){const p=L2[j],d=Math.hypot(p.x-e.x,p.z-e.z);if(d>13)continue;const rm=L2[L2.length-1].s-p.s;if(rm<45)continue;
      const dh=Math.abs(wrap(p.hd-e.hd)),sc=-d*1.5-dh*3+Math.random()*7;if(dh<2.0){if(sc>bs){bs=sc;best={L:L2,k:j}}}else if(sc>rs){rs=sc;rev={L:L2,k:j}}}}
  return best||rev}
