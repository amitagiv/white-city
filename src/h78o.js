// v165: ההדרים 78 (B1220) from the video of its inside: the shared plan. Frame: u along the house (the one-storey living wing at -u), v across (front door at -v),
// metres from the middle of the whole outline (house + wing = the old outline b.o0). OPS = openings [u,v on the wall line, floor, kind]: the same list makes the
// windows outside (ey3d.js) and the holes inside (inplace.js). KIND: w, h, middle above the floor.
const H78O=window.H78O={id:1220,pre:'h78',fc:'#4a3024',rev:'#ece6d8',wing:-1,UD:-2.35,K:{w:{w:1.2,h:1.35,y:1.62},k:{w:1.25,h:1.15,y:1.72},t:{w:.95,h:1.6,y:1.6},d:{w:2.3,h:2.2,y:1.12,door:1},s:{w:1.9,h:2.15,y:1.1,door:1}},
  OPS:[[1,3.93,0,'d'],[4.9,3.93,0,'k'],[-5.5,3.93,0,'t'],[-7.45,1.45,0,'s'],[-7.45,-1.75,0,'d'],[-5.4,-3.93,0,'w'],[3.1,-3.93,0,'w'],[.7,3.93,1,'w'],[1.4,-3.93,1,'w'],[5.6,-3.93,1,'w']],
  frame(b){if(b._f78)return b._f78;const Q=b.o0.P,O=[b.o0.cx,b.o0.cz];let du=b.cx-O[0],dv=b.cz-O[1],best=0,ang=0;for(let i=0;i<Q.length;i++){const a=Q[i],c=Q[(i+1)%Q.length],x=c[0]-a[0],z=c[1]-a[1],l=Math.hypot(x,z);if(l>best){best=l;const s=x*du+z*dv<0?-1:1;ang=Math.atan2(z*s,x*s)}}
    const ca=Math.cos(ang),sa=Math.sin(ang);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const q of Q){const u=(q[0]-O[0])*ca+(q[1]-O[1])*sa,v=-(q[0]-O[0])*sa+(q[1]-O[1])*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    const cu=(u0+u1)/2,cv=(v0+v1)/2,Ox=O[0]+cu*ca-cv*sa,Oz=O[1]+cu*sa+cv*ca;return b._f78={ang,ca,sa,Ox,Oz,RW:(u1-u0)/2,RD:(v1-v0)/2,toW:(u,v)=>[Ox+u*ca-v*sa,Oz+u*sa+v*ca]}}};
// the wing gets its real gable roof (the photo from above reads it as flat): [angle, [[x,z,w,d,gable both ends + ridge along w,pitch]], pits, grey]
if(typeof EYSHP!=='undefined'){const r=EYSHP.X.find(q=>q[10]===1220);if(r){H78O.wing=r[9];EYSHP.S[r[9]]=[253,[[27229,26561,51,79,7,.36]],[],0]}EYFACT[1220]={d:'#6b3f22',bal:0}}
