/* ---------- assign Rocketbox avatars to the game's looks ---------- */
const RB_M=['Male_Adult_01','Male_Adult_02','Male_Adult_03','Male_Adult_06','Male_Adult_07','Male_Adult_09','Male_Adult_10','Male_Adult_11','Male_Adult_12','Male_Adult_13','Male_Adult_14','Male_Adult_16','Male_Adult_20','Male_Adult_08','Male_Adult_17'],
  RB_F=['Female_Adult_01','Female_Adult_02','Female_Adult_03','Female_Adult_04','Female_Adult_05','Female_Adult_07','Female_Adult_08','Female_Adult_09','Female_Adult_11','Female_Adult_12','Female_Adult_13','Female_Adult_14','Female_Adult_15','Female_Adult_17','Female_Party_02','Business_Female_02'];
{let a=0,b=0;LK.ped.forEach(i=>{LOOKS[i].rbn=LOOKS[i].def.sex==='f'?RB_F[b++%RB_F.length]:RB_M[a++%RB_M.length]});
 LK.cop.forEach((i,k)=>LOOKS[i].rbn=LOOKS[i].def.sex==='f'?'Security_Female_01':k%2?'Police_Male_03':'Police_Male_01');
 LK.thug.forEach((i,k)=>LOOKS[i].rbn=['Male_Adult_18','Male_Adult_04','Male_Adult_17'][k%3]);
 LK.clerk.forEach((i,k)=>LOOKS[i].rbn=LOOKS[i].def.sex==='f'?['Female_Adult_13','Female_Adult_05','Female_Adult_09'][k%3]:['Male_Adult_02','Male_Adult_14','Male_Adult_10'][k%3]);
 LK.player.forEach((i,k)=>LOOKS[i].rbn=['Male_Adult_08','Male_Adult_04','Male_Adult_01','Business_Male_02','Male_Adult_17'][k%5]);}
const MHSK={pos:pool[0].b.map(b=>b.position.clone()),inv:pool[0].m.skeleton.boneInverses};
function rbSkel(o,A){const S=A?A.sk:MHSK;for(let i=0;i<18;i++)o.b[i].position.copy(S.pos[i]);o.m.skeleton.boneInverses=S.inv;o.hipOff=A?A.sk.hip-BP.hips[2]:0}
function rbLook(L){if(!L.rbn)return null;const A=RBX.load(L.rbn);if(!A.ready)return null;A.used=game.time;A.off=false;return A}
let rbSweepT=0;function rbSweep(){if(game.time<rbSweepT)return;rbSweepT=game.time+6;
  for(const n in RBX.cache){const A=RBX.cache[n];if(!A.ready||A.off||A.used===undefined||game.time-A.used<50)continue;A.off=true;A.geo.dispose();for(const m of A.mats)for(const k of['map','normalMap','roughnessMap'])if(m[k])m[k].dispose()}}

/* v52: max anisotropic filtering on desktop (runs after the world is built, again for streamed content) */
if(!window.__ULTRA&&window.__MT0!=='1'&&window.__WCQ!=='low'){const AMX=Math.min(window.__LITE?4:16,renderer.capabilities.getMaxAnisotropy()),_amx=window.__MOB?(window.__wcAMX=AMX):0,K=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','bumpMap'],done=new WeakSet();const af=()=>{if(AMX<=1)return;scene.traverse(o=>{const ms=o.material;if(!ms)return;for(const m of Array.isArray(ms)?ms:[ms])for(const k of K){const t=m[k];if(!t||done.has(t))continue;done.add(t);if(t.anisotropy<AMX&&(t.image||t.isDataTexture)&&t.minFilter!==THREE.NearestFilter){t.anisotropy=AMX;t.needsUpdate=true}}})};setTimeout(af,9000);setTimeout(af,30000);setInterval(af,60000)}
/* v112: alpha-to-coverage on alpha-cut leaves/railings/grass while the MSAA post target is on (no shimmer on cut-out edges; a GL state, no shader recompile) */
{const a2=()=>{const on=!!(POST&&POST.on);scene.traverse(o=>{const ms=o.material;if(!ms)return;for(const m of Array.isArray(ms)?ms:[ms])if(m.alphaTest>0&&m.alphaToCoverage!==on)m.alphaToCoverage=on})};setTimeout(a2,8000);setTimeout(a2,25000);setInterval(a2,20000)}
/* v137: the player's own avatar loads first and alone (it used to queue behind ~40 others, so the game opened on the old procedural body);
   window.__WCME() = it and all its textures are ready (startGame waits for it). The other avatars follow once it is done. */
function wcMeName(){try{const c=JSON.parse(localStorage.getItem('wc-char')||'null');if(c&&c.rb)return c.rb;const s=JSON.parse(localStorage.getItem(SAVE)||'null');return LOOKS[LK.player[(s&&s.outfit|0)||0]].rbn}catch(e){return LOOKS[LK.player[0]].rbn}}
window.__WCME=()=>{const A=RBX.cache[wcMeName()];return !A||A.fail||(A.ready&&!(A.pend>0))};
setTimeout(()=>{const me=wcMeName();RBX.load(me);const t0=Date.now();
 (function rest(){if(!__WCME()&&Date.now()-t0<15000)return setTimeout(rest,120);const seen={};seen[me]=1;for(const L of LOOKS)if(L.rbn&&!seen[L.rbn]){seen[L.rbn]=1;RBX.load(L.rbn)}})()},0);
