/* ---------- v110: ניהול מרכז קרסו — manage the shops of the Karaso centre.
   The management counter stands at the back of the sunken courtyard (karaso2.js, window.__KARMGR); the two little stairs on the left and right
   lead down to it. E at the counter opens the panel: every Karaso shop (the eshop LIVE entries of B1115, ground floor and upstairs) can be bought,
   upgraded (levels 1–5), given a price level (low / normal / high) and staff; owned shops earn money in real time (capped at 8 h) that you collect
   at the counter. Saved in localStorage `wc-karmgr`. Debug: window.__KMG. */
const KMG=(()=>{
  const KEY='wc-karmgr';let S={s:{},t:Date.now()};try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.s)S=j}catch(e){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
  const CATB={super:90,pharm:80,clinic:70,cafe:55,rest:60,pizza:50,fast:50,fish:55,deli:45,fashion:50,sport:50,barber:30,bank:75,office:40,florist:30,books:30,cinema:70,bakery:40,grill:50,bar:55,photo:30,gym:45,laundry:30};
  const PR=[{n:'זול',m:.75,c:1.25},{n:'רגיל',m:1,c:1},{n:'יקר',m:1.35,c:.72}];
  let shops=null;
  function list(){if(shops&&shops.length)return shops;const B=window.__KARB;if(!B||!window.__INT)return[];const seen=new Set();
    shops=__INT.LIVE().filter(d=>d.k==='eshop'&&d.sh&&Math.hypot(d.x-B.cx,d.z-B.cz)<70&&!seen.has(d.sh.name)&&seen.add(d.sh.name)).map(d=>({name:d.sh.name,cat:d.sh.cat||'office',sub:d.sh.sub||'',up:!!d.up,bg:d.sh.bg||'#345'}));return shops}
  const st=n=>S.s[n];
  const base=sh=>CATB[sh.cat]||45;
  const buyCost=sh=>Math.round(base(sh)*150/50)*50;
  const upCost=(sh,o)=>Math.round(base(sh)*40*o.lv*o.lv/50)*50;
  const staffCost=(sh,o)=>Math.round(base(sh)*12*(o.st+1)/10)*10;
  const rate=(sh,o)=>o?base(sh)*o.lv*PR[o.pr].m*PR[o.pr].c*(1+.25*o.st)*(sh.up?.9:1):0; // ₪ per real minute
  function tick(){const now=Date.now(),dm=Math.min(480,(now-S.t)/60000);S.t=now;if(dm<=0)return;for(const sh of list()){const o=st(sh.name);if(o)o.acc=Math.min(rate(sh,o)*480,(o.acc||0)+rate(sh,o)*dm)}save()}
  setInterval(()=>{if(shops)tick()},15000);
  // ---- panel
  let el=null;
  const css=`#wckmg{position:fixed;inset:0;z-index:9000;background:rgba(6,12,20,.72);display:flex;align-items:center;justify-content:center;font:15px system-ui,Arial,sans-serif;direction:rtl}
#wckmg .bx{background:#f6f3ec;color:#1d2228;width:min(860px,94vw);max-height:88vh;overflow:auto;border-radius:14px;box-shadow:0 10px 40px #0008}
#wckmg .hd{position:sticky;top:0;background:#0f2f4a;color:#fff;padding:14px 18px;display:flex;gap:12px;align-items:center;justify-content:space-between;border-bottom:4px solid #e8c46a}
#wckmg .hd b{font-size:20px}#wckmg .hd .m{color:#e8c46a;font-weight:700}
#wckmg button{font:inherit;border:0;border-radius:8px;padding:6px 10px;cursor:pointer;background:#0f2f4a;color:#fff}#wckmg button:disabled{opacity:.35;cursor:default}
#wckmg button.g{background:#2e7d4f}#wckmg button.y{background:#c8922a}#wckmg button.x{background:#9a2a2a}
#wckmg .row{display:grid;grid-template-columns:1.6fr 1fr 1fr 2.6fr;gap:8px;align-items:center;padding:10px 16px;border-bottom:1px solid #ddd6c8}
#wckmg .nm{font-weight:700}#wckmg .sb{font-size:12px;color:#6b6457}#wckmg .tag{display:inline-block;width:10px;height:10px;border-radius:3px;margin-left:6px;vertical-align:middle}
#wckmg .ac{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-start}#wckmg .ft{padding:12px 16px;font-size:12px;color:#6b6457}`;
  const fmt=n=>'₪'+Math.round(n).toLocaleString('he-IL');
  function render(){if(!el)return;tick();const L=list();let tot=0,acc=0;for(const sh of L){const o=st(sh.name);if(o){tot+=rate(sh,o)*60;acc+=o.acc||0}}
    const rows=L.map((sh,i)=>{const o=st(sh.name);const own=!!o;
      const act=own?`<button data-a="up" data-i="${i}" ${o.lv>=5||player.money<upCost(sh,o)?'disabled':''}>שדרוג ${o.lv<5?fmt(upCost(sh,o)):'(מקס׳)'}</button><button class="y" data-a="pr" data-i="${i}">מחיר: ${PR[o.pr].n}</button><button data-a="st" data-i="${i}" ${o.st>=4||player.money<staffCost(sh,o)?'disabled':''}>עובד/ת +${o.st<4?' '+fmt(staffCost(sh,o)):''}</button>`
        :`<button class="g" data-a="buy" data-i="${i}" ${player.money<buyCost(sh)?'disabled':''}>קנייה ${fmt(buyCost(sh))}</button>`;
      return`<div class="row"><div><span class="tag" style="background:${sh.bg}"></span><span class="nm"></span><div class="sb">${sh.up?'קומה עליונה':'קומת קרקע'}</div></div><div>${own?'רמה '+o.lv+' · '+o.st+' עובדים':'<span class="sb">לא בבעלותך</span>'}</div><div>${own?fmt(rate(sh,o)*60)+' לשעה':'<span class="sb">~'+fmt(base(sh)*60*1)+' לשעה</span>'}</div><div class="ac">${act}</div></div>`}).join('');
    el.innerHTML=`<div class="bx"><div class="hd"><div><b>ניהול מרכז קרסו</b><div style="font-size:13px;opacity:.85">הכנסות: ${fmt(tot)} לשעה · בקופה: <span class="m">${fmt(acc)}</span> · בכיס: <span class="m">${fmt(player.money)}</span></div></div><div style="display:flex;gap:8px"><button class="g" data-a="col" ${acc<1?'disabled':''}>גביית הכנסות</button><button class="x" data-a="close">✕</button></div></div>${rows||'<div class="row">טוען את רשימת החנויות…</div>'}<div class="ft">חנויות שבבעלותך מרוויחות גם כשאתה לא כאן (עד 8 שעות). מחיר זול מביא יותר לקוחות, יקר מרוויח יותר על כל לקוח.</div></div>`;
    const nms=el.querySelectorAll('.nm');L.forEach((sh,i)=>{if(nms[i])nms[i].textContent=sh.name})}
  function click(e){const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a,sh=list()[+b.dataset.i];
    if(a==='close'){close();return}
    if(a==='col'){let acc=0;for(const s2 of list()){const o=st(s2.name);if(o){acc+=o.acc||0;o.acc=0}}if(acc>=1){money(Math.round(acc));toast('גבית הכנסות',fmt(acc)+' ממרכז קרסו',2.6)}}
    else if(a==='buy'&&sh&&!st(sh.name)&&player.money>=buyCost(sh)){money(-buyCost(sh));S.s[sh.name]={lv:1,pr:1,st:0,acc:0};toast('קנית את '+sh.name,'החנות מרוויחה בשבילך',2.6)}
    else if(sh&&st(sh.name)){const o=st(sh.name);if(a==='up'&&o.lv<5&&player.money>=upCost(sh,o)){money(-upCost(sh,o));o.lv++}else if(a==='pr'){o.pr=(o.pr+1)%3}else if(a==='st'&&o.st<4&&player.money>=staffCost(sh,o)){money(-staffCost(sh,o));o.st++}}
    save();render()}
  function key(e){if(!KMG.on)return;e.stopPropagation();if(e.code==='Escape'||(e.code==='KeyE'&&!e.repeat)){e.preventDefault();close()}}
  function open(){tick();if(!el){if(!document.getElementById('wckmgcss')){const s=document.createElement('style');s.id='wckmgcss';s.textContent=css;document.head.appendChild(s)}el=document.createElement('div');el.id='wckmg';el.addEventListener('click',click);document.body.appendChild(el)}
    el.style.display='flex';if(typeof unlock==='function')unlock();setTimeout(()=>window.addEventListener('keydown',key,true),50);render();KMG.on=true}
  function close(){if(el)el.style.display='none';window.removeEventListener('keydown',key,true);KMG.on=false}
  function prompt(){const M=window.__KARMGR;if(!M||player.car||player.veh||!player.hum||KMG.on)return null;const h=player.hum;if(Math.hypot(h.x-M.x,h.z-M.z)>2.2||Math.abs(h.y-M.y)>1.5)return null;
    return{k:'E',t:'ניהול החנויות של מרכז קרסו',f:open}}
  (window.__wcPH=window.__wcPH||[]).push(prompt);
  const api={open,close,list,S,on:false,rate};window.__KMG=api;return api})();
