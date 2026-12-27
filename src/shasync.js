/* ---------- v164: shaders are compiled in the background ----------
   The longest freezes (up to 0.6 s) were frames in which something new came into view and the browser had to finish compiling its shader before it could go on.
   Now a new shader is only STARTED (two or three a frame) and the object is drawn from the frame in which the graphics driver reports it ready; an object whose
   material merely changed keeps its old shader until then. three.js itself is untouched: the two WebGL calls that would wait are intercepted while an object
   of the game's own scene (or its shadow) is drawn. Shaders are also never thrown away, so leaving and entering a shop does not compile them again.
   SHC.sync(true) = wait as before (loading, photos of a room). Debug: window.__SHC {n started, wait still compiling, skip objects left out in the last frame}; ?nosha = off. */
const SHC=(()=>{
  const gl=renderer.getContext(),OFF=/[?&]nosha\b/.test(location.search),ext=gl.getExtension('KHR_parallel_shader_compile'),DONE=0x91B1,UNI=35718,E_={sha:1,p:null},T=new Map(),props=renderer.properties,ob=renderer.renderBufferDirect,cp=gl.createProgram.bind(gl),lp=gl.linkProgram.bind(gl),gp=gl.getProgramParameter.bind(gl);
  if(!/[?&]sherr\b/.test(location.search))renderer.debug.checkShaderErrors=false;// asking for the error text also waits
  const S={n:0,wait:0,skip:0,sk:0,on:false},MAXN=window.__MOB?2:3,MAXF=window.__MOB?2:4,LIM=6;// at most 6 ms a frame for new shaders
  let tS=0,fr=0,act=false,made=0,fin=0,ms=0,LV=-1,hold=0;
  const ready=p=>{const t=T.get(p);if(!t)return true;if(fin>=MAXF||ms>LIM&&fin>0)return false;
    if(performance.now()-t[0]>12000||(ext?gp(p,DONE):fr-t[1]>=4&&fin<1)){T.delete(p);fin++;if(!tS)tS=performance.now();return true}return false};
  gl.createProgram=()=>{if(act&&(made>=MAXN||ms>LIM&&made+fin>0&&S.rush<=0)){E_.p=null;throw E_}if(act&&!tS)tS=performance.now();made++;return cp()};
  gl.linkProgram=p=>{S.n++;lp(p);T.set(p,[performance.now(),fr])};
  gl.getProgramParameter=(p,k)=>{if(k===UNI&&T.has(p)){if(act){if(!ready(p)){E_.p=p;throw E_}}else T.delete(p)}return gp(p,k)};
  const keep=q=>{if(q&&!q.__k&&renderer.info.programs.length<(window.__MOB?360:700)){q.__k=1;q.usedTimes++}};
  const draw=(a,b,g,m,o,r)=>{const k=made+fin;tS=0;act=true;try{ob.call(renderer,a,b,g,m,o,r)}finally{act=false;if(made+fin!==k&&tS)ms+=performance.now()-tS}};
  renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){
    if(mat._gr<0&&props.get(mat).currentProgram)mat._gr=1;
    if(!S.on||hold||sc!==scene&&sc!==null){return ob.call(renderer,cam,sc,geo,mat,obj,grp)}
    const p=props.get(mat),had=p.currentProgram;
    if(!had){if(p.__n?!ready(p.__n):made>=MAXN){S.sk++;return}}
    else if(p.__w&&ready(p.__w)){p.__w=null;p.__version=-1}
    const I=!!obj.isInstancedMesh;if(had&&p.__i!==undefined&&p.__i!==I)p.__version=-1;// the shader in use was made for the other kind of object (one / many copies)
    const v0=p.__version,l0=p.lightsStateVersion;
    try{draw(cam,sc,geo,mat,obj,grp);if(p.currentProgram!==had||p.__i===undefined){p.__n=null;p.__i=I;keep(p.currentProgram)}if(p.lightsStateVersion>LV)LV=p.lightsStateVersion;return}catch(e){if(e!==E_)throw e}
    const np=E_.p;S.sk++;
    if(!had){p.__n=np;p.__version=-1;return}
    if(p.lightsStateVersion>LV)LV=p.lightsStateVersion;
    if(p.__i===I&&(v0!==mat.version||l0!==LV)){// the material changed: the old shader goes on until the new one is ready
      const U=p.uniforms,L=p.uniformsList;if(U&&L&&L.every(u=>U[u.id])){p.__version=mat.version;p.lightsStateVersion=LV;p.__w=np||cp0;try{draw(cam,sc,geo,mat,obj,grp);S.sk--;return}catch(e){/* the old shader does not fit any more (e.g. the number of shadows changed): left out until the new one is ready */}}}
    p.__version=-1};
  const cp0={};// "not started yet, try again in the next frame": never in T, so always ready
  S.frame=()=>{if((++fr===4||window.__wcBoot)&&!OFF)S.on=true;/* v192: straight from the first picture when the game opens in play: all shaders are compiled at the same time behind the loading picture, not one after the other *//* the first pictures (behind the loading screen) wait as before */ms=0;made=S.rush>0?-60:0;fin=S.rush>0?-60:0;if(S.rush>0)S.rush--;S.skip=S.sk;S.sk=0;if(ext&&T.size&&!(fr&3))for(const p of T.keys())if(gp(p,DONE))T.delete(p);S.wait=T.size};
  S.sync=b=>{hold=Math.max(0,hold+(b?1:-1))};
  S.rush=0;// frames in which as many as needed are started (behind the starting curtain)
  return window.__SHC=S})();
