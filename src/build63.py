import sys
# v74: the iPad / phone crash loop. Crash detection now sees every crash, not only the ones in the first 25 s:
#  - wc-boot stays set for the whole session on touch devices (refreshed every minute), and is cleared only when the page is
#    hidden / closed AFTER the game started. A load that hangs and is left, or a crash while playing, now counts.
#  - one crashed load steps the quality down (full -> lite -> ultra), new key wc-mtier5 so every device starts fresh.
R = [
 ("(function(){var c=function(){try{localStorage.removeItem('wc-boot')}catch(e){}};addEventListener('pagehide',c);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')c()})})();",
  "(function(){var c=function(){if(!window.__wcStarted)return;try{localStorage.removeItem('wc-boot')}catch(e){}};addEventListener('pagehide',c);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')c();else if(window.__wcStarted&&window.__MOB){try{localStorage.setItem('wc-boot',String(Date.now()))}catch(e){}}})})();"),
 ("setTimeout(()=>{try{localStorage.removeItem('wc-boot')}catch(e){}},25000)});",
  "if(!window.__MOB)setTimeout(()=>{try{localStorage.removeItem('wc-boot')}catch(e){}},25000);else setInterval(()=>{try{if(document.visibilityState!=='hidden')localStorage.setItem('wc-boot',String(Date.now()))}catch(e){}},60000)});"),
 ("window.__MTIER=(function(){", "window.__MT0=((navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||''))||/iPad|iPhone|iPod/.test(navigator.userAgent))?'1':'0';window.__MTIER=(function(){"),
 ("localStorage.getItem('wc-mtier4')||'0|0|0'", "localStorage.getItem('wc-mtier5')||(window.__MT0||'0')+'|0|0'"),
 ("localStorage.setItem('wc-mtier4',", "localStorage.setItem('wc-mtier5',"),
 ("if(c>=2){t=Math.min(2,t+1)", "if(c>=1){t=Math.min(2,t+1)"),
 ("else if((c=0)||(t>0&&Date.now()-ts>3*864e5)){t=0;ts=0}if(0){}else if(t>0&&Date.now()-ts>3*864e5){t=0;ts=0}", "else if((c=0)||(t>+window.__MT0&&Date.now()-ts>3*864e5)){t=+window.__MT0;ts=0}"),
 ("const R=window.__REAL,C=window.__RCAR;if(!R)return;", "const R=window.__REAL,C=window.__RCAR;if(!R||window.__LITE)return;"),
 # v74.2: no start screen every time: when there is a saved game the game continues straight away (sound starts on the first touch/key)
 ("requestAnimationFrame(t=>{last=t;tick(t+1);window.__wcStarted=true;", "requestAnimationFrame(t=>{last=t;tick(t+1);window.__wcStarted=true;try{if(!/test/.test(location.hash)&&game.mode==='menu'){const s_=load();if(s_)setTimeout(()=>{if(game.mode!=='menu')return;startGame(s_);const au=()=>{try{audioInit()}catch(e){}};addEventListener('pointerdown',au,{once:true});addEventListener('keydown',au,{once:true});addEventListener('touchend',au,{once:true})},400)}}catch(e){}"),
 # v74.2: procedural car templates (37 types x ~4.2 MB) drop their CPU copies after upload on lite (iPad/iPhone); dents need them, so no dents there
 ("g.setIndex(b.i);g.computeBoundingSphere();return g}", "g.setIndex(b.i);g.computeBoundingSphere();if(window.__LITE){g.computeBoundingBox();const dr=function(){this.array=null};for(const k in g.attributes)g.attributes[k].onUpload(dr);if(g.index)g.index.onUpload(dr)}return g}"),
 ("function dentCar(c,px,pz,nx,nz,amt){if(!c||c.dead||c.gone||amt<.015||c.custom)return;", "function dentCar(c,px,pz,nx,nz,amt){if(!c||c.dead||c.gone||amt<.015||c.custom)return;if(!c.dmg&&c.mB&&!c.mB.geometry.attributes.position.array)return;"),
 ("גרסה 73 · אבן יהודה כמו", "גרסה 74.1 · האייפד לא קורס: פחות זיכרון, זיהוי קריסות בכל רגע, ירידת איכות אחרי קריסה אחת · אבן יהודה כמו"),
 ("textContent='גרסה 73 · עולם פתוח", "textContent='גרסה 74.1 · עולם פתוח"),
 ("vb.textContent='גרסה 73'", "vb.textContent='גרסה 74.1'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
