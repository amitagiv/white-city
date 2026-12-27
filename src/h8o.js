// v188: רחוב אירוס הארגמן 8 (B92) from the video of its inside and entrance: the shared plan (same idea as h78o.js). Frame: u east, v south (the street and the front
// door are at +v), metres from the middle of the outline. OPS = openings [u,v on the wall line, floor, kind, 1 = seen from the street only (rooms the video does not show)].
const H8O=window.H8O={id:92,flip:1,pre:'h7a',UD:-1e9,ang:.07983,fc:'#3c4147',rev:'#f1efe9',DOOR:[-.32,5.84],GATE:[-.15,11],PAD:[1840.12,-5132.11,8.7,9.45,.07983],
  K:{w:{w:1.25,h:1.25,y:1.6},n:{w:.5,h:1.35,y:1.6},l:{w:2.5,h:1.15,y:1.62},t:{w:.95,h:2.2,y:1.14,door:1},d:{w:2.5,h:2.35,y:1.2,door:1,go:1},b:{w:.6,h:.6,y:1.9}},
  OPS:[[1.25,-9.41,0,'d'],[-4.83,-3.9,0,'t'],[3.0,5.85,0,'w'],[6.4,-9.41,0,'w',1],[8.17,-6.3,0,'w',1],[8.17,-1.6,0,'b',1],[-5.2,9.38,0,'l',1],[-8.14,3.2,0,'w',1],
    [-.35,-9.41,1,'w'],[-3.0,-5.72,1,'w'],[-4.85,-3.8,1,'w'],[-8.14,3.4,1,'w'],[-8.15,5.75,1,'n'],[-8.17,8.15,1,'n'],[-5.75,9.38,1,'l'],[-2.35,9.4,1,'b'],[6.2,-9.41,1,'w',1],[8.17,-6.3,1,'w',1],[8.17,-1.6,1,'w',1],[3.2,5.85,1,'w',1]],
  HADO:{k:'house',h:6.6,f:2,fk:'modp',c:'#efeee9',ir:1},
  front(b,x,z){const F=this.frame(b),dx=x-F.Ox,dz=z-F.Oz,u=dx*F.ca+dz*F.sa,v=-dx*F.sa+dz*F.ca;return v>5.7&&u>-1.4&&v<14},
  frame(b){if(b._f8)return b._f8;const ang=this.ang,ca=Math.cos(ang),sa=Math.sin(ang);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const q of b.P){const u=q[0]*ca+q[1]*sa,v=-q[0]*sa+q[1]*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    const cu=(u0+u1)/2,cv=(v0+v1)/2,Ox=cu*ca-cv*sa,Oz=cu*sa+cv*ca;return b._f8={ang,ca,sa,Ox,Oz,RW:(u1-u0)/2,RD:(v1-v0)/2,toW:(u,v)=>[Ox+u*ca-v*sa,Oz+u*sa+v*ca]}}};
EYFACT[92]={d:'#8796a3',bal:0};
