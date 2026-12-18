import sys
# v83: lawns are a shell-textured grass carpet (evenyehuda.js EYGR, no grass cards), garden walls/fences/hedges are solid (OBB) with an open
#  gate at every front door, rounder Rocketbox avatars (Phong tessellation in rbload.js decode), skin with a thin oily clearcoat + pore
#  micro-normals on desktop (this file).
PORE = r"""
const RBPORE=(()=>{let T=null;return()=>{if(T)return T;const N=512,h=new Float32Array(N*N);let sd=12345;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  for(let k=0;k<N*N;k++)h[k]=r()*.18;
  for(let i=0;i<14000;i++){const x=r()*N|0,y=r()*N|0,R=r()<.85?1:2,d=.6+r()*.8;for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const q=((y+b+N)%N)*N+((x+a+N)%N),f=1-Math.hypot(a,b)/(R+.6);if(f>0)h[q]-=d*f}}
  for(let i=0;i<900;i++){let x=r()*N,y=r()*N;const an=r()*6.28,L=6+r()*20;for(let s=0;s<L;s++){x+=Math.cos(an);y+=Math.sin(an)*.4;const q=((y|0)%N+N)%N*N+((x|0)%N+N)%N;h[q]-=.35}}
  const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x,dx=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N],dy=h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x];let nx=-dx,ny=-dy,nz=1.2;const l=1/Math.hypot(nx,ny,nz);
    im.data[k*4]=(nx*l*.5+.5)*255;im.data[k*4+1]=(ny*l*.5+.5)*255;im.data[k*4+2]=(nz*l*.5+.5)*255;im.data[k*4+3]=255}
  g.putImageData(im,0,0);T=new THREE.CanvasTexture(c);T.wrapS=T.wrapT=THREE.RepeatWrapping;return T}})();
"""
R = [
 ("function mats(P,M){", PORE + "function mats(P,M){"),
 ("const sk=(o,hd)=>{const m=new THREE.MeshStandardMaterial(Object.assign({skinning:true,morphTargets:true,metalness:0,envMapIntensity:.3},o));",
  "const sk=(o,hd)=>{const PH=hd&&!window.__LITE&&window.__MT0!=='1';const m=new (PH?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)(Object.assign({skinning:true,morphTargets:true,metalness:0,envMapIntensity:.3},PH?{clearcoat:.16,clearcoatRoughness:.42,clearcoatNormalMap:RBPORE(),clearcoatNormalScale:new THREE.Vector2(.7,.7)}:{},o));"),
 ("גרסה 82 · עצים ושיחים אמיתיים יותר · דשא אמיתי וצפוף עם כתמי אדמה · דשא שגולש על שפת המדרכה · ",
  "גרסה 83 · הקרקע עצמה היא דשא צפוף · אי אפשר לעבור דרך גדרות וחומות · דמויות מפורטות יותר · "),
 ("textContent='גרסה 82 · עולם פתוח", "textContent='גרסה 83 · עולם פתוח"),
 ("vb.textContent='גרסה 82'", "vb.textContent='גרסה 83'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
