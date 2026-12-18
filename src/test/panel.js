(function(){const E=document.createElement('div');E.style.cssText='position:fixed;left:6px;top:6px;z-index:999;color:#7f7;font:13px monospace;background:rgba(0,0,0,.65);padding:4px;max-width:70vw;pointer-events:none;white-space:pre-wrap';document.body.appendChild(E);
window.addEventListener('error',e=>{E.textContent+='ERR '+e.message+' @'+e.lineno+'\n'});
const W=window.__wc;if(!W){E.textContent='no hook';return}
let sc=-1,yawOff=0,pit=-.15,lab='';
const V=(T,c,x,y,z)=>new T.Vector3(c.x+x,c.y+y,c.z+z);const K=()=>window.__car0,R=k=>window.__row[k];
const S=[
 ['sedan front 3/4',12,1,0,-.1,T=>[V(T,K(),3.6,1.3,4.6),V(T,K(),0,.6,.3),45]],
 ['sedan rear 3/4',12,1,0,-.1,T=>[V(T,K(),-3.4,1.4,-4.6),V(T,K(),0,.6,-.3),45]],
 ['sedan side',12,1,0,-.1,T=>[V(T,K(),5.5,1.0,0),V(T,K(),0,.6,0),45]],
 ['wheel close',12,1,0,-.1,T=>[V(T,K(),1.9,.55,2.3),V(T,K(),.9,.35,1.35),40]],
 ['row overview',12,1,0,-.1,T=>[V(T,K(),7,3.5,-3),V(T,K(),-1,.5,22),55]],
 ['sport+hatch',12,1,0,-.1,T=>[V(T,R(0),4,1.4,5),V(T,R(0),-1,.5,2),50]],
 ['pickup+van',12,1,0,-.1,T=>[V(T,R(2),4.5,1.8,-4),V(T,R(3),0,1,-2),55]],
 ['police+taxi+swat',12,1,0,-.1,T=>[V(T,R(4),5,2,5),V(T,R(5),0,.6,0),55]],
 ['driver view',12,3,0,-.07,null],
 ['chase',12,1,0,-.14,null],
 ['sunset 3/4',18.3,1,0,-.1,T=>[V(T,K(),3.6,1.3,4.6),V(T,K(),0,.6,.3),45]],
 ['night front',22,1,0,-.1,T=>[V(T,K(),2.5,1.2,8),V(T,K(),0,.6,0),50]],
 ['night rear',22,1,0,-.1,T=>[V(T,K(),-2,1.3,-7),V(T,K(),0,.6,0),50]],
 ['night driver',22,3,0,-.07,null],
 ['people lineup',12,1,0,-.1,T=>{const h=window.__ppl[5];return[new T.Vector3(h.x,1.5,h.z+4.2),new T.Vector3(h.x,1.0,h.z),50]}],
 ['face m',12,1,0,-.1,T=>{const h=window.__ppl[1];return[new T.Vector3(h.x+.12,1.66,h.z+.62),new T.Vector3(h.x,1.63,h.z),40]}],
 ['face f',12,1,0,-.1,T=>{const h=window.__ppl[0];return[new T.Vector3(h.x+.12,1.66,h.z+.62),new T.Vector3(h.x,1.63,h.z),40]}],
 ['face 3/4',12,1,0,-.1,T=>{const h=window.__ppl[3];return[new T.Vector3(h.x+.45,1.68,h.z+.45),new T.Vector3(h.x,1.62,h.z),40]}],
 ['body f',12,1,0,-.1,T=>{const h=window.__ppl[2];return[new T.Vector3(h.x+.6,1.2,h.z+2.2),new T.Vector3(h.x,.95,h.z),45]}],
 ['walkers',12,1,0,-.1,T=>{window.__spd=[0,1.3,1.4,2.2,3.2,4.5,6,1.2,1.5,5,3,0];const h=window.__ppl[5];return[new T.Vector3(h.x,1.25,h.z-5.2),new T.Vector3(h.x,.9,h.z),48]}],
 ['hand',12,1,0,-.1,T=>{const h=window.__ppl[1];return[new T.Vector3(h.x+.55,.95,h.z+.35),new T.Vector3(h.x+.21,.82,h.z),40]}]];
function go(k){sc=k%S.length;window.__face=sc>=14&&sc<=18;window.__spd=null;const s=S[sc];W.game.hour=s[1];lab=s[0];yawOff=s[3];pit=s[4];window.__setZoom(s[2]);window.__cam=s[5]||null}
setTimeout(()=>{try{W.startGame(null);const X=W.roadC(3)+1.6,Z0=W.roadC(4)+14,h=0;const p=W.player.hum;p.x=X+5;p.z=Z0;const c=W.newCar('sedan',X,Z0,h,{col:'#7d0f14'});W.enterCar(c);window.__car0=c;
  const ids=['sport','hatch','pickup','van','police','taxi','swat'];window.__row=ids.map((id,k)=>{const o=W.newCar(id,X+(k%2?-3.2:0),Z0+8+k*7,h,{col:['#1b2f55','#a8adb1','#121416','#e9ebe8',0,0,0][k]||undefined});o.keep=true;return o});
  const PP=[];const lk=[...W.LK.ped.slice(0,8),W.LK.cop[0],W.LK.thug[1],W.LK.player[0],W.LK.clerk[1]];lk.forEach((g,k)=>{const h=W.newHuman(X-4.5+k*.85,Z0-5,{look:{g,k:1},state:'stand',h:0,keep:true,sd:6.5+k*6});PP.push(h)});window.__ppl=PP;
  (function F(){PP.forEach((h,k)=>{h.x=X-4.5+k*.85;h.z=Z0-5;h.h=window.__face?0:Math.PI/2;h.sp=(window.__spd||[])[k]||0;h.vx=h.vz=0;h.state='stand';h.ai=h.ai||{}});requestAnimationFrame(F)})();
  go(0);window.__go=go;
  (function L(){const c=W.player.car;if(c){W.inp.lastMouse=W.game.time;c.inT=0;c.inS=0;W.setCam(c.h+yawOff,pit)}E.firstChild?0:0;E.dataset.l=lab;E.textContent=E.textContent.split('\n').filter(l=>l.startsWith('ERR')).join('\n')+'\n['+sc+'] '+lab+'  fps '+(W.renderer.info.render.calls)+' calls';requestAnimationFrame(L)})();
 }catch(e){E.textContent+='X '+e.stack}},900);
})();
