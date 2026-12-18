import sys, os
TR = open(os.path.join(os.path.dirname(__file__), 'ext', 'eytrees.js'), encoding='utf8').read()
A1 = "  for(const t of TREES)trees.push(t);for(const p of PALMS)palms.push(p);for(const q of BUSH)bushes.push(q);"
TREEJS = ("  // v69: inside the town every tree is the real one, traced from aerial imagery (position + crown radius); random garden/street/park trees go\n"
  "  {" + TR + "const T=EYTR.t;{let w=0;for(const t of TREES)if(!inEY(t[0],t[1]))TREES[w++]=t;TREES.length=w}{let w=0;for(const t of PALMS)if(!inEY(t[0],t[1]))PALMS[w++]=t;PALMS.length=w}"
  "{let w=0;for(const q of BUSH)if(!inEY(q[0],q[2]))BUSH[w++]=q;BUSH.length=w}let n=0,np=0;"
  "for(let i=0;i<T.length;i+=3){const x=B[0]+T[i]/10,z=B[2]+T[i+1]/10,r=T[i+2]/10;if(LITE&&r<2.4&&hs(x,z)<.55)continue;const h=hs(x*1.7,z*.3);"
  "if(r>1.6&&r<3.2&&h<.1){PALMS.push([x,z,Math.min(1.3,.75+r*.12),meshY(x,z)]);np++}else TREES.push([x,z,Math.max(.5,Math.min(2.7,r/2.75))]);n++}"
  "const Bb=EYTR.b;for(let i=0;i<Bb.length;i+=3){const x=B[0]+Bb[i]/10,z=B[2]+Bb[i+1]/10,r=Bb[i+2]/10;BUSH.push([x,meshY(x,z)+.3,z,Math.min(1.4,r*.9)])}"
  "console.log('EY aerial trees',n,'palms',np,'bushes',Bb.length/3)}\n")
# v69: the game always starts at מרכז קרסו in Even Yehuda (in front of the shops, facing the centre), not in Tel Aviv.
R = [
 (A1, TREEJS + A1),
 ("const a=(window.__SHOWSPAWN&&__SHOWSPAWN())||curb(3,5,-4);",
  "const a=(window.__EYSPAWN&&__EYSPAWN())||(window.__SHOWSPAWN&&__SHOWSPAWN())||curb(3,5,-4);"),
 ("$('bstart').onclick=()=>startGame(null);",
  "window.__EYSPAWN=()=>{try{if(location.hash==='#test'&&!/[?&]ey\\b/.test(location.search))return null;const b=window.__EYC&&__EYC.BL[1115];if(!b||!b.door||!b.dn)return null;"
  "const x=b.door[0]+b.dn[0]*12+b.dn[1]*3,z=b.door[1]+b.dn[1]*12-b.dn[0]*3;window.__SHOWYAW=Math.atan2(-b.dn[0],-b.dn[1]);try{localStorage.setItem('wc-show45','1')}catch(e){}"
  "setTimeout(()=>{try{toast('אבן יהודה','מרכז קרסו · כיכר המייסדים',5)}catch(e){}},900);return{x,z}}catch(e){return null}};"
  "$('bstart').onclick=()=>startGame(null);"),
 ("גרסה 68 · החנויות של 2026", "גרסה 69 · מתחילים תמיד במרכז קרסו באבן יהודה · החנויות של 2026"),
 ("textContent='גרסה 68 · עולם פתוח", "textContent='גרסה 69 · עולם פתוח"),
 ("vb.textContent='גרסה 68'", "vb.textContent='גרסה 69'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
