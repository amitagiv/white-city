import sys
# v56: the installed phone app shows the latest, sharpest version of everything:
#  - the player's own character loads the HD (v52) skin on phones too, at 1024 px (NPCs keep the small set)
#  - phones with >=6 GB RAM keep world textures at up to 1024 px instead of 512 (crash-guard / ULTRA / low quality still 256-512)
#  - (build_app.py) the home-screen app checks for a new version on every launch and every return to the app, and reloads
#    onto it straight away while still on the start menu
R = [
 # phone texture budget, decided in <head> right after the crash guard
 ("if(window.__ULTRA)window.__LITE=true;localStorage.setItem(bk,String(Date.now()))}catch(e){}",
  "if(window.__ULTRA)window.__LITE=true;localStorage.setItem(bk,String(Date.now()))}catch(e){}"
  "window.__TEXMAX=(!window.__ULTRA&&window.__WCQ!=='low'&&(navigator.deviceMemory||0)>=6)?1024:512;"),
 # image loader on phones: HD character files -> 1024 px (and kept out of the later shrink pass), the rest -> __TEXMAX
 ("if(im&&im.width&&Math.max(im.width,im.height)>512){t.image=wcShrinkImg(im,512);t.needsUpdate=true}",
  "const hd=/\\/hd\\//.test(url),M=hd?1024:(window.__TEXMAX||512);if(im&&im.width&&Math.max(im.width,im.height)>M){t.image=wcShrinkImg(im,M);t.needsUpdate=true}if(hd&&t.image)t.image.__wcKeep=1;"),
 # post-init shrink pass
 ("if(Math.max(im.width,im.height)<(window.__ULTRA?512:1024))continue;",
  "if(im.__wcKeep&&!window.__ULTRA)continue;if(Math.max(im.width,im.height)<(window.__ULTRA?512:window.__TEXMAX>512?1025:1024))continue;"),
 ("const c=wcShrinkImg(im,window.__ULTRA?256:512);", "const c=wcShrinkImg(im,window.__ULTRA?256:(window.__TEXMAX||512));"),
 # HD skin for the player's own avatar on phones
 ("const RBHD=new Set(", "function wcIsPlayerRB(n){try{const c=JSON.parse(localStorage.getItem('wc-char')||'null');if(c&&c.rb)return n===c.rb;"
  "const s=JSON.parse(localStorage.getItem(SAVE)||'null');return n===LOOKS[LK.player[(s&&s.outfit|0)||0]].rbn}catch(e){return n==='Male_Adult_08'}}\nconst RBHD=new Set("),
 ("if(RBHD.has(n)&&!window.__LITE&&!window.__ULTRA&&window.__WCQ!=='low')",
  "if(RBHD.has(n)&&!window.__ULTRA&&window.__WCQ!=='low'&&(!window.__LITE||wcIsPlayerRB(n)))"),
 # version label
 ("גרסה 55 · שכונת העוקבים: כל עוקב באינסטגרם = בניין חדש · ",
  "גרסה 56 · באפליקציה: הדמות ב־HD, טקסטורות חדות ועדכון מיידי · שכונת העוקבים: כל עוקב באינסטגרם = בניין חדש · "),
 ("textContent='גרסה 55 · עולם פתוח", "textContent='גרסה 56 · עולם פתוח"),
 ("vb.textContent='גרסה 55'", "vb.textContent='גרסה 56'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
