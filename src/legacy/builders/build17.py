import sys
FJ=open('forest.js').read()
GY=r"""const FRR=105,FRL={x:-35,z:640,r:30},FRH=[{x:45,z:628}];
function frShore(x,z){const a=Math.atan2(z-600,x);return 205+12*Math.sin(a*3+.7)+8*Math.sin(a*5+2)+5*Math.sin(a*11)}
function inTown(x,z,p){p=p||0;return x>-75-p&&x<75+p&&z>392-p&&z<492+p}
function forestY(x,z){
  if(Math.abs(x)<7.2&&z>284&&z<394){const t=(z-286)/106;return .15+6.5*Math.sin(PI*Math.min(1,Math.max(0,t)))}
  const r=Math.hypot(x,z-600);if(r>255)return null;const sh=frShore(x,z);let h=r<sh-20?.15:r<sh?.12:.12-(r-sh)*.07;
  let f=smooth(sh-22,sh-70,r);const tw=inTown(x,z,0)?1:inTown(x,z,24)?.6:0;f*=1-tw;if(Math.abs(x)<14&&z<500)f*=smooth(0,30,Math.abs(x)-6);
  const hn=Math.sin(x*.035)*Math.cos(z*.031)+.6*Math.sin(x*.071+z*.052+1.3);const dh=Math.hypot(x-FRH[0].x,z-FRH[0].z);
  h+=f*(Math.max(0,hn+.9)*1.6+(dh<62?9*.5*(1+Math.cos(PI*dh/62)):0));
  const ld=Math.hypot(x-FRL.x,z-FRL.z);if(ld<FRL.r+8){const t=Math.min(1,ld/FRL.r);const bed=-.75-2.6*(1-t*t);h=ld<FRL.r?bed:lerp(-.75,h,(ld-FRL.r)/8)}
  return h}
"""
R=[
("const rt=new THREE.WebGLMultisampleRenderTarget(4,4,o);rt.samples=4;","const rt=new THREE.WebGLMultisampleRenderTarget(4,4,o);rt.samples=4;rt.depthTexture=new THREE.DepthTexture(4,4);rt.depthTexture.type=THREE.UnsignedIntType;"),
("function groundY(x,z){",GY+"function groundY(x,z){"),
("  {const iy=islandY(x,z);if(iy!==null){const d=isleD(x,z);return Math.max(iy,d<292?.1:.1-(d-292)*.055)}}","  {const iy=islandY(x,z);if(iy!==null){const d=isleD(x,z);return Math.max(iy,d<292?.1:.1-(d-292)*.055)}}\n  {const fy=forestY(x,z);if(fy!==null){const d=isleD(x,z);return Math.max(fy,d<292?.1:.1-(d-292)*.055)}}"),
("// building ledges: a slim cornice band at every floor line",FJ+"\n// building ledges: a slim cornice band at every floor line"),
("const li=d<40?0:d<115?1:2,G=treeIM[t.v];","if(d>560)continue;const li=d<40?0:d<115?1:2,G=treeIM[t.v];"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build17 ok')
