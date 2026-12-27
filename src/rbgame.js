/* ---------- assign the avatars to the game's looks ---------- */
// v140: new people (tools/chars): P1-P5 = the player's five outfits, M/F = townspeople, C1-C3 = police
const RB_M=['M01','M02','M03','M04','M05','M06','M07','M08','M09','M10','M11','M12','M13','M14'],RB_F=['F01','F02','F03','F04','F05','F06','F07','F08','F09','F10','F11','F12','F13','F14'],RB_P=['P1','P2','P3','P4','P5'];
{let a=0,b=0;LK.ped.forEach(i=>{LOOKS[i].rbn=LOOKS[i].def.sex==='f'?RB_F[b++%RB_F.length]:RB_M[a++%RB_M.length]});
 LK.cop.forEach((i,k)=>LOOKS[i].rbn=LOOKS[i].def.sex==='f'?'C3':k%2?'C2':'C1');
 LK.thug.forEach((i,k)=>LOOKS[i].rbn=['M05','M12','M07'][k%3]);
 LK.clerk.forEach((i,k)=>LOOKS[i].rbn=LOOKS[i].def.sex==='f'?['F11','F08','F03'][k%3]:['M02','M13','M14'][k%3]);
 LK.player.forEach((i,k)=>LOOKS[i].rbn=RB_P[k%5]);
 // a character saved before v140 no longer exists: back to the new default
 try{const c=JSON.parse(localStorage.getItem('wc-char')||'null');if(c&&c.rb&&!/^[PMFC]\d+$/.test(c.rb)){c.rb=null;localStorage.setItem('wc-char',JSON.stringify(c))}}catch(e){}}
const MHSK={pos:pool[0].b.map(b=>b.position.clone()),inv:pool[0].m.skeleton.boneInverses};
function rbSkel(o,A){const S=A?A.sk:MHSK;for(let i=0;i<18;i++)o.b[i].position.copy(S.pos[i]);o.m.skeleton.boneInverses=S.inv;o.hipOff=A?A.sk.hip-BP.hips[2]:0}
/* v192: nobody ever wears the old simple body while their own is still loading: a passer-by takes a look that is already here (and keeps it), others appear once they are ready.
   Phones fetch the 36 people slowly, one after the other, instead of all in the first seconds (100 MB of pictures to unpack at the worst moment). */
const rbOK=i=>{const A=RBX.cache[LOOKS[i].rbn];return !!(A&&(A.ready||A.fail))},PEDS_=new Set(LK.ped);
function rbReady(g){if(rbOK(g))return g;const f=LOOKS[g].def.sex,a=LK.ped.filter(rbOK),b=a.filter(i=>LOOKS[i].def.sex===f);return b.length?pick(b):a.length?pick(a):g}
function rbAdopt(h,look){if(!rbOK(look.g)&&PEDS_.has(look.g))look.g=rbReady(look.g)}
function rbLook(L){if(!L.rbn)return null;const A=RBX.load(L.rbn);if(!A.ready)return null;A.used=game.time;A.off=false;return A}
let rbSweepT=0;function rbSweep(){if(game.time<rbSweepT)return;rbSweepT=game.time+6;
  for(const n in RBX.cache){const A=RBX.cache[n];if(!A.ready||A.off||A.used===undefined||game.time-A.used<50)continue;A.off=true;A.geo.dispose();if(A.far)A.far.dispose();for(const m of A.mats)for(const k of['map','normalMap','roughnessMap'])if(m[k])m[k].dispose()}}

/* v52: max anisotropic filtering on desktop (runs after the world is built, again for streamed content) */
if(!window.__ULTRA&&window.__MT0!=='1'&&window.__WCQ!=='low'){const AMX=Math.min(window.__LITE?4:16,renderer.capabilities.getMaxAnisotropy()),_amx=window.__wcAMX=AMX,gl_=renderer.getContext(),ex_=gl_.getExtension('EXT_texture_filter_anisotropic'),K=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','bumpMap'],done=new WeakSet();const af=()=>{if(AMX<=1)return;scene.traverse(o=>{const ms=o.material;if(!ms)return;for(const m of Array.isArray(ms)?ms:[ms])for(const k of K){const t=m[k];if(!t||t.__wcGPU||done.has(t))continue;done.add(t);if(t.anisotropy<AMX&&(t.image||t.isDataTexture)&&t.minFilter!==THREE.NearestFilter){t.anisotropy=AMX;/* v154: only the filter setting of the texture on the GPU is changed; it used to send every picture of the game again (9 s, 30 s and every minute) */const w=renderer.properties.get(t).__webglTexture;if(w&&ex_){renderer.state.activeTexture(gl_.TEXTURE0);renderer.state.bindTexture(gl_.TEXTURE_2D,w);gl_.texParameterf(gl_.TEXTURE_2D,ex_.TEXTURE_MAX_ANISOTROPY_EXT,AMX)}}}})};setTimeout(af,9000);setTimeout(af,30000);setInterval(af,60000)}
/* v112: alpha-to-coverage on alpha-cut leaves/railings/grass while the MSAA post target is on (no shimmer on cut-out edges; a GL state, no shader recompile) */
{const a2=()=>{const on=!!(POST&&POST.on);scene.traverse(o=>{const ms=o.material;if(!ms)return;for(const m of Array.isArray(ms)?ms:[ms])if(m.alphaTest>0&&m.alphaToCoverage!==on)m.alphaToCoverage=on})};setTimeout(a2,8000);setTimeout(a2,25000);setInterval(a2,20000)}
/* v137: the player's own avatar loads first and alone (it used to queue behind ~40 others, so the game opened on the old procedural body);
   window.__WCME() = it and all its textures are ready (startGame waits for it). The other avatars follow once it is done. */
function wcMeName(){try{const c=JSON.parse(localStorage.getItem('wc-char')||'null');if(c&&c.rb)return c.rb;const s=JSON.parse(localStorage.getItem(SAVE)||'null');return LOOKS[LK.player[(s&&s.outfit|0)||0]].rbn}catch(e){return LOOKS[LK.player[0]].rbn}}
window.__WCME=()=>{const A=RBX.cache[wcMeName()];return !A||A.fail||(A.ready&&!(A.pend>0))};
setTimeout(()=>{const me=wcMeName();RBX.load(me);const t0=Date.now();
 (function rest(){if(!__WCME()&&Date.now()-t0<15000)return setTimeout(rest,120);const Q=[...new Set([...LK.ped,...LK.cop,...LOOKS.keys()].map(i=>LOOKS[i].rbn))].filter(n=>n&&n!==me),MB=window.__MOB||window.__LITE;let i=0;
  const f=Q.filter(n=>n[0]==='F'),m=Q.filter(n=>n[0]!=='F');Q.length=0;while(f.length||m.length){if(m.length)Q.push(m.shift());if(f.length)Q.push(f.shift())}
  (function nx(){if(i>=Q.length)return;if(MB&&i>=6&&!window.__wcStarted)return setTimeout(nx,400);RBX.load(Q[i++]);if(MB)setTimeout(nx,i<6?0:i<14?1500:5000);else nx()})()})()},0);
