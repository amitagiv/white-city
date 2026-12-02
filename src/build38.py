import sys
# v47: no mouse cursor while playing (only in the pause menu and other menus), auto re-lock on click;
#      running keeps its forward lean (the upright-back fix only applies at walking speed), so the jog/sprint read as real running
CUR = r"""
/* v47: hide the cursor whenever the game is being played; it only shows in menus (pause, settings, map, character, shops) */
{const st=document.createElement('style');st.textContent='body.wcnocur,body.wcnocur *{cursor:none!important}';document.head.appendChild(st);
 setInterval(()=>{const play=game.mode==='play'&&!isTouch();document.body.classList.toggle('wcnocur',play)},100);
 {const vb=document.createElement('div');vb.id='wcver';vb.textContent='גרסה 47.1';vb.style.cssText='position:fixed;left:max(14px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));z-index:60;background:#ffb25c;color:#2a1500;font:800 18px system-ui,sans-serif;padding:6px 14px;border-radius:10px;direction:rtl;pointer-events:none';document.body.appendChild(vb);setInterval(()=>{vb.style.display=game.mode==='menu'?'block':'none'},300)}
 canvas.addEventListener('mousedown',()=>{if(game.mode==='play'&&!document.pointerLockElement)lock()});
 addEventListener('keydown',e=>{if(game.mode==='play'&&!document.pointerLockElement&&!isTouch()&&!/Escape|KeyP/.test(e.code)){try{lock()}catch(err){}}})}
"""
R = [
 ("const up=.6*(1-M[2]);", "const up=.6*(1-M[2])*(1-.8*smooth(2.4,4.2,h.asp||0));"),
 ("V46.update(dt);", "V46.update(dt);"),
 ("window.__RESPAWN=respawnNow;", "window.__RESPAWN=respawnNow;" + CUR),
 ("גרסה 46 · K התחדשות · L עיצוב דמות · אנימציות חדשות · ", "גרסה 47.1 · הליכה טבעית · ריצה אמיתית · בלי סמן עכבר · K התחדשות · L עיצוב דמות · "),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build38 ok')
