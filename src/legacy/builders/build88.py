# v99: even ground (no foundation blocks under the houses) and real roundabouts in Even Yehuda.
#  * ey_gy: the town's DEM keeps its big shape (300 m Gaussian) but only 10 % of the local bumps, so a house no longer stands on a slope.
#  * houses sit 0.15 m (was 0.3) above the highest ground under them, and an apron of the terrain material fills the ground up to the floor
#    over 2.4 m round every building (src/eyapron.js: window.__EYAP, used by groundY and the garden paths; src/eyrbt.js builds the meshes).
#  * every roundabout found in the road centrelines gets a real central island, truck apron, planting, splitter islands, give-way lines
#    and signs (src/eyrbt.js, window.__EYRBT).
import os, sys
D = os.path.dirname(os.path.abspath(__file__))
AP = open(os.path.join(D, 'eyapron.js'), encoding='utf8').read()
RB = open(os.path.join(D, 'eyrbt.js'), encoding='utf8').read()
R = [
 ("for(let i=0;i<raw.length;i++)H[i]=dm.h0+raw.charCodeAt(i)*dm.q;",
  "for(let i=0;i<raw.length;i++)H[i]=dm.h0+raw.charCodeAt(i)*dm.q;"
  "{const sg=15,r=38,w=[];for(let k=-r;k<=r;k++)w.push(Math.exp(-k*k/(2*sg*sg)));const T=new Float32Array(H.length);"
  "for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){let s=0,ws=0;for(let k=-r;k<=r;k++){const ii=i+k;if(ii<0||ii>=NX)continue;s+=H[j*NX+ii]*w[k+r];ws+=w[k+r]}T[j*NX+i]=s/ws}"
  "for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){let s=0,ws=0;for(let k=-r;k<=r;k++){const jj=j+k;if(jj<0||jj>=NZ)continue;s+=T[jj*NX+i]*w[k+r];ws+=w[k+r]}const L=s/ws;H[j*NX+i]=L+.1*(H[j*NX+i]-L)}}"),
 ("const KP=[4113.4+EYSH[0],-993.6+EYSH[1],42,35,null];", "const KP=[4113.4+EYSH[0],-993.6+EYSH[1],42,35,null];"),
 ("{const s=d<28?0:0;", None),
 ("h=KP[4]+(h-KP[4])*sm(0,28,d)}}", "h=KP[4]+(h-KP[4])*sm(0,28,d)}}if(window.__EYAP){const a=window.__EYAP(x,z);if(a>h)h=a}"),
 ("const base=flo+(b.k==='greenhouse'||b.k==='shed'?.05:.3),", "const base=flo+(b.k==='greenhouse'||b.k==='shed'?.05:.15),"),
 ("  const PLINTH=C('#b8b0a0'),PARA=C('#efece5');", AP + "  const PLINTH=C('#b8b0a0'),PARA=C('#efece5');"),
 ("  // ---------------------------------------------------------------- v94: traffic signs", RB + "  // ---------------------------------------------------------------- v94: traffic signs"),
 ("const MATS={asph:", "const MATS={apron:terrMat,asph:"),
 ("name!=='courtS'&&name!=='fringe'&&name!=='gpath';", "name!=='courtS'&&name!=='fringe'&&name!=='gpath'&&name!=='apron';"),
 ("ya=meshY(ax,az)+.1,yb=meshY(bx,bz)+.1;", "ya=Math.max(meshY(ax,az),__EYAP(ax,az))+.1,yb=Math.max(meshY(bx,bz),__EYAP(bx,bz))+.1;"),
 ("גרסה 98 · קירות טיח", "גרסה 99 · קרקע ישרה בלי בסיס בולט מתחת לבתים, כיכרות אמיתיות: אי מרכזי עם אבני שפה אדומות-לבנות, צמחייה, איי תנועה, קווי מסירת זכות קדימה ותמרורים · גרסה 98 · קירות טיח"),
 ("textContent='גרסה 98 · עולם פתוח", "textContent='גרסה 99 · עולם פתוח"),
 ("vb.textContent='גרסה 98'", "vb.textContent='גרסה 99'"),
]
R = [r for r in R if r[1] is not None and r[0] != r[1]]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
