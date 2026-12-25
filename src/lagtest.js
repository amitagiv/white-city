/* ---------- v172: "what makes my game lag?" ----------
   A test the player runs on their own device (Tab panel → 🔍, or open the page with ?lagtest). It draws the place you stand at as fast as the device can, waits for the
   graphics card after every picture (readPixels), then switches one feature off at a time and measures again: the difference is what that feature costs HERE.
   Every third measurement is the untouched picture, so a device that warms up does not spoil the result. Nothing is saved until "fix" is pressed; nothing is sent anywhere,
   the report is text you can copy. Always on: LAG.rec notes the long frames (> 90 ms) and what the game was doing in them. Debug: window.__LAG {R report, F freezes, start}. */
const LAG=(()=>{
  const gl=renderer.getContext(),px=new Uint8Array(4),now=()=>performance.now(),L={busy:false,no:{},F:[],R:null,cur:{},sec:{}},I=renderer.info;
  // ---- sections of a frame (always on, a handful of clock reads)
  const SEC={step:'תנועה, מכוניות ואנשים',scene:'הכנת הרחוב',ppl:'הנפשת אנשים',world:'עצים, מסך וקול',draw:'שליחת התמונה לכרטיס המסך'};let t0=0;
  L.b=()=>{t0=now();for(const k in SEC)L.cur[k]=0};L.m=k=>{const t=now();L.cur[k]+=t-t0;t0=t};
  // ---- freezes while playing
  let pw=0,ps=null,c0=[0,0,0,0];const cnt=()=>[window.__SHC?__SHC.n:0,I.memory.textures,I.memory.geometries,window.__GOV?__GOV.log.length:0];let nf=0,sl=0;
  L.rec=(real,work,skip)=>{const ms=real*1000,c=cnt();if(!skip&&game.mode==='play'&&!L.busy&&ms<4000){nf++;if(ms>90){sl++;const d=c.map((x,i)=>x-c0[i]);let why;
      if(pw>ms*.55){const k=Object.keys(ps).sort((a,b)=>ps[b]-ps[a])[0];why='game:'+k}else why=d[3]?'quality':d[0]>0?'shader':d[1]>1?'pictures':d[2]>3?'models':'browser';
      L.F.push({at:Math.round(game.time),ms:Math.round(ms),work:Math.round(pw),why,d,x:Math.round(focus.x),z:Math.round(focus.z)});if(L.F.length>200)L.F.shift()}}
    pw=work;ps=Object.assign({},L.cur);c0=c};
  const WHY={shader:'הכנת חומרים חדשים (שיידרים)',pictures:'טעינת תמונות לכרטיס המסך',models:'טעינת דגמים חדשים',quality:'המשחק שינה איכות לבד',browser:'הדפדפן, הזיכרון או תוכנה אחרת במחשב'};
  // ---- the measurements: [key, name, what to change, how much the change hurts the look]
  const hide=(A,keep,vis)=>{const s=A.filter(a=>a!==keep);A.length=0;if(keep)A.push(keep);for(const a of s)vis&&vis(a);return()=>{const h=new Set(A);for(const a of s)if(!h.has(a))A.push(a)}};
  const T=[['res','חדות התמונה (חצי מהפיקסלים)',{res:.7},3],['sh','צללים',{sh:0},6],['ao','הצללה בפינות',{ao:0},1],['fx','זוהר וקולנוע',null,9],['refl','השתקפויות',{refl:0},2],['mb','טשטוש תנועה',{mb:0},1],['beam','קרני שמש',{beam:0},1],
    ['grass','דשא תלת־ממדי',{grass:0},2],['tree','פירוט עצים',{tree:.4},3],['det','פירוט חפצים',{det:.5},3],['vd','מרחק ראייה',{vd:.4},4],['ppl','אנשים',null,5],['cars','מכוניות',null,5]];
  let Q=[],q=null,S=null,un=null,O=null,H=null,start0=0,esc=null;
  const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[s.length>>1]:0};
  const one=()=>{const a=now();frame(1/60);const b=now();gl.bindFramebuffer(gl.FRAMEBUFFER,null);renderer.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const c=now();return[c-a,b-a]};
  const set=k=>{const t=k&&T.find(t=>t[0]===k);PERF.trial(t&&t[2]||{});if(k==='fx')L.no.fx=1;if(k==='ppl'){const p=PEDS;PEDS=0;const r=hide(humans,player.hum);un=()=>{PEDS=p;r()}}
    if(k==='cars'){const p=TRAFFIC;TRAFFIC=0;const r=hide(cars,player.car,c=>{c.g.visible=false});un=()=>{TRAFFIC=p;r()}}};
  const unset=()=>{L.no.fx=0;if(un){un();un=null}};
  L.start=()=>{if(L.busy||game.mode!=='play')return false;L.busy=true;PERF.open(false);clearInput();Q=[];T.forEach((t,i)=>{if(i%2===0)Q.push(null);if(PERF.can(t[0]))Q.push(t[0])});Q.push(null);
    S={tot:Q.length,base:[],r:[],real:[],sec:{},c0:[I.programs.length,I.memory.textures,I.memory.geometries],fps:PERF.fps,mode:PERF.mode,ms:now()};q=undefined;
    O=document.createElement('div');O.id='wclag';O.innerHTML='<style>'+CSS+'</style><div class="bar"><b>🔍 בודקים מה תוקע את המשחק…</b><i><u></u></i><span>אל תזוזו. התמונה תהבהב כמה פעמים.</span></div>';document.body.appendChild(O);
    H=O.querySelector('u');esc=e=>{e.stopImmediatePropagation();e.preventDefault();if(e.code==='Escape'&&e.type==='keydown')L.stop()};for(const n of['keydown','keyup'])addEventListener(n,esc,true);return true};
  L.stop=()=>{unset();PERF.trial(null);for(const n of['keydown','keyup'])removeEventListener(n,esc,true);L.busy=false;if(O){O.remove();O=null}};
  // called by tick() instead of a normal frame
  L.run=()=>{try{if(document.hidden)return;const T1=now();if(q===undefined){if(!Q.length)return end();q=Q.shift();S.warm=0;S.a=[];S.j=[];S.t=now();S.s={};S.calls=0;S.tri=0;set(q);H.style.width=100*(1-Q.length/S.tot)+'%'}
      do{CENV.at=null;const r=one();S.warm++;
        if(!S.on){const rd=now()-S.t;if(S.warm>=(L.few?1:5)&&rd>250&&(!window.__SHC||!__SHC.wait&&!__SHC.skip)||rd>6000){S.on=now()}}
        else{S.a.push(r[0]);S.j.push(r[1]);if(q===null)for(const k in SEC)(S.sec[k]=S.sec[k]||[]).push(L.cur[k]);
          if(now()-S.on>(q===null?700:900)&&S.a.length>=(L.few||7)||now()-S.on>6000){const m=med(S.a),j=med(S.j);if(q===null)S.base.push([m,j,S.r.length]);else S.r.push([q,m,j]);unset();S.on=0;q=undefined;return}}
      }while(now()-T1<28)}catch(e){console.warn('LAG',e);L.stop()}};
  const gpu=()=>{const e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)).replace(/^ANGLE \(|\)$/g,'').slice(0,90)};
  function end(){const B=S.base,at=i=>{let a=B[0],b=B[B.length-1];for(const x of B){if(x[2]<=i)a=x;if(x[2]>i){b=x;break}}return[(a[0]+b[0])/2,(a[1]+b[1])/2]},base=med(B.map(b=>b[0])),js=med(B.map(b=>b[1])),noise=Math.max(...B.map(b=>b[0]))-Math.min(...B.map(b=>b[0]));
    const r=S.r.map(([k,m,j],i)=>{const b=at(i);return{k,save:b[0]-m,js:b[1]-j}}).sort((a,b)=>b.save-a.save),sec={};for(const k in S.sec)sec[k]=med(S.sec[k]);
    L.R={v:VER,base,js,wait:base-js,noise,r,sec,gpu:gpu(),pr,w:canvas.width,h:canvas.height,gov:window.__GOV?[__GOV.g,__GOV.c]:0,mode:S.mode,mob:!!window.__MOB,tier:window.__MTIER||0,mem:navigator.deviceMemory||0,cores:navigator.hardwareConcurrency||0,x:Math.round(focus.x),z:Math.round(focus.z),calls:I.render.calls,secs:Math.round((now()-S.ms)/1000)};
    L.stop();show_()}
  const VER=172;
  // which switches bring this device to a calm 60 pictures a second with the least harm to the look
  L.plan=(R,goal)=>{let m=R.base;const o={},pick=[],lim=goal||14.5;const W=Object.fromEntries(T.map(t=>[t[0],t[3]]));
    for(const e of R.r.filter(e=>e.save>Math.max(.4,R.noise*.5)&&T.find(t=>t[0]===e.k)[2]&&e.k!=='res'&&e.k!=='sh').sort((a,b)=>b.save/W[b.k]-a.save/W[a.k])){if(m<=lim)break;Object.assign(o,T.find(t=>t[0]===e.k)[2]);m-=e.save*.85;pick.push(e.k)}
    const g=k=>{const e=R.r.find(e=>e.k===k);return e?Math.max(0,e.save):0};
    if(m>lim&&g('sh')>1){const l=m-lim<g('sh')*.35?2:1;o.sh=l;m-=g('sh')*(l===2?.3:.55);pick.push('sh')}
    if(m>lim&&g('res')>1){const pp=g('res')/.51,need=Math.min(.7,(m-lim)/pp);o.res=Math.round(Math.sqrt(1-need)*20)/20;m-=pp*need;pick.push('res')}
    return{o,pick,ms:m}};
  const NAME=k=>T.find(t=>t[0]===k)[1],f1=x=>(Math.round(x*10)/10).toFixed(1);
  const CSS=`#wclag{position:fixed;inset:0;z-index:95;direction:rtl;font:500 15px/1.45 system-ui,sans-serif;color:#eef3f7}#wclag .bar{position:absolute;left:50%;top:calc(16px + env(safe-area-inset-top));transform:translateX(-50%);width:min(460px,90vw);box-sizing:border-box;background:rgba(14,22,32,.92);border-radius:14px;padding:14px 18px}#wclag i{display:block;height:8px;border-radius:4px;background:#2d3d4e;margin:10px 0;overflow:hidden}#wclag u{display:block;height:100%;width:0;background:#ffb25c}
#wclag .c{position:absolute;inset:0;margin:auto;width:min(560px,96vw);height:fit-content;max-height:94vh;overflow:auto;box-sizing:border-box;background:rgba(14,22,32,.97);border-radius:16px;padding:18px 20px;-webkit-overflow-scrolling:touch}#wclag h3{margin:0 0 6px;font-size:20px}#wclag h4{margin:14px 0 4px;color:#ffcf96;font-size:15px}#wclag p{margin:4px 0}#wclag .r{display:grid;grid-template-columns:minmax(0,1fr) 34% 66px;gap:8px;align-items:center;min-height:25px;font-size:14px}#wclag .r i{margin:0}#wclag .r em{font-style:normal;text-align:left;direction:ltr}
#wclag .b{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}#wclag button{flex:1 1 150px;border:0;border-radius:10px;background:#2d3d4e;color:#fff;font:600 15px system-ui;padding:12px;min-height:44px;cursor:pointer}#wclag button.m{background:#ffb25c;color:#2a1500}#wclag small{opacity:.7}`;
  L.text=()=>{const R=L.R,F=L.F;return'WCLAG '+JSON.stringify({v:R.v,ms:+f1(R.base),js:+f1(R.js),wait:+f1(R.wait),noise:+f1(R.noise),save:Object.fromEntries(R.r.map(e=>[e.k,+f1(e.save)])),sec:Object.fromEntries(Object.entries(R.sec).map(([k,v])=>[k,+f1(v)])),gpu:R.gpu,px:[R.w,R.h,+pr.toFixed(2)],gov:R.gov,mode:R.mode,mob:R.mob,tier:R.tier,mem:R.mem,cores:R.cores,at:[R.x,R.z],frames:nf,slow:sl,freezes:F.slice().sort((a,b)=>b.ms-a.ms).slice(0,12).map(f=>[f.at,f.ms,f.work,f.why,...f.d])})};
  L.verdict=R=>{const res=R.r.find(e=>e.k==='res'),px_=res?res.save/.51/R.base:0,fps=1000/R.base;if(window.__SWGL)return'הדפדפן לא משתמש בכרטיס המסך. זו הסיבה לתקיעות: הפעילו "האצת חומרה" בהגדרות הדפדפן.';
    if(R.base<15)return'במקום הזה המכשיר עומד בקצב בלי בעיה. אם יש תקיעות, הן קפיאות קצרות (למטה) ולא עומס קבוע.';if(R.js>R.base*.6)return'המעבד הוא צוואר הבקבוק: יותר מדי דברים נפרדים לצייר ולחשב.';return px_>.45?'כרטיס המסך הוא צוואר הבקבוק, בעיקר בגלל מספר הפיקסלים.':'כרטיס המסך הוא צוואר הבקבוק, בעיקר בגלל כמות הפרטים והאפקטים.'};
  function show_(){const R=L.R,P=L.plan(R),old=document.pointerLockElement;if(old)document.exitPointerLock();game.mode='world';O=document.createElement('div');O.id='wclag';const mx=Math.max(1,...R.r.map(e=>e.save)),row=(n,v,m,t)=>`<div class="r"><span>${n}</span><i><u style="width:${Math.max(0,Math.min(100,100*v/m))}%"></u></i><em>${t||f1(v)+' ms'}</em></div>`;
    const by={};for(const f of L.F){const e=by[f.why]||(by[f.why]={n:0,mx:0});e.n++;e.mx=Math.max(e.mx,f.ms)}const fz=Object.entries(by).sort((a,b)=>b[1].n-a[1].n).slice(0,5).map(([k,e])=>`<p>• ${k.startsWith('game:')?SEC[k.slice(5)]:WHY[k]}: ${e.n} פעמים, הכי ארוכה ${(e.mx/1000).toFixed(2)} שניות</p>`).join('');
    const vis=R.r.filter(e=>e.save>Math.max(.15,R.noise*.35));
    O.innerHTML=`<style>${CSS}</style><div class="c"><h3>🔍 מה תוקע את המשחק</h3><p><b>${L.verdict(R)}</b></p><p>תמונה אחת לוקחת ${f1(R.base)} אלפיות שנייה, כלומר עד ${Math.round(1000/R.base)} תמונות בשנייה. ל־60 צריך פחות מ־16.7.</p>
<h4>כמה זמן חוסכים כשמכבים כל דבר</h4>${vis.map(e=>row(NAME(e.k),e.save,mx)).join('')||'<p>שום דבר בודד לא מכביד במיוחד.</p>'}<h4>העבודה של המעבד בכל תמונה</h4>${Object.entries(R.sec).sort((a,b)=>b[1]-a[1]).map(([k,v])=>row(SEC[k],v,Math.max(1,R.js))).join('')}
<h4>קפיאות מאז שהתחלתם לשחק</h4>${fz||'<p>לא היו.</p>'}<p><small></small></p><div class="b"></div></div>`;O.querySelector('small').textContent=R.gpu+' · '+R.w+'×'+R.h+' · סטייה אפשרית ±'+f1(R.noise/2)+' ms';
    const B=O.querySelector('.b'),bt=(t,f,c)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>f(b);if(c)b.className=c;B.appendChild(b);return b},close=()=>{O.remove();O=null;if(game.mode==='world')game.mode='play';canvas.focus()};
    if(P.pick.length)bt('✅ תקנו לפי הבדיקה',()=>{PERF.use(P.o);close()},'m');bt('📋 העתקת הדוח',b=>{const s=L.text(),ok=()=>b.textContent='הועתק ✓',alt=()=>{const t=document.createElement('textarea');t.value=s;t.style.cssText='width:100%;height:90px;direction:ltr;font:12px monospace;margin-top:8px';O.querySelector('.c').appendChild(t);t.select();try{if(document.execCommand('copy'))ok()}catch(e){}};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(s).then(ok,alt):alt()});bt('▶️ חזרה למשחק',close);
    document.body.appendChild(O);O.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape')close()});O.tabIndex=-1;O.focus({preventScroll:true})}
  L.show=show_;
  if(/[?&]lagtest\b/.test(location.search)){const t=setInterval(()=>{if(game.mode==='play'&&nf>0){clearInterval(t);setTimeout(()=>L.start(),12000)}},1000)}
  return window.__LAG=L})();
