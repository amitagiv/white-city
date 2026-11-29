import sys
# v38.3: phones in landscape like a real mobile game: compact landscape HUD, full screen + landscape lock on the first touch
# (Android / installed app), "rotate your phone" screen in portrait.
CSS = r"""
@media (pointer:coarse){#buildtag{display:none!important}}
@media (orientation:landscape) and (max-height:520px){
 .touch #radar{top:max(8px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));width:104px}.touch #mini{width:104px;height:78px}.touch #radar .bar{height:5px;margin-top:4px}
 .touch #stat{top:max(8px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left))}.touch #money{font-size:26px}.touch #stars{height:16px}.touch #stars i{width:15px;height:15px}.touch #gun{font-size:17px;margin-top:2px}.touch #clock{font-size:16px}
 .touch #obj{top:max(8px,env(safe-area-inset-top));right:calc(max(10px,env(safe-area-inset-right)) + 116px);max-width:24vw;font-size:12px;line-height:1.25}.touch #obj b{font-size:17px}.touch #timer{font-size:22px}
 .touch #zone{bottom:66px;top:auto;right:50%;transform:translateX(50%);font-size:18px;white-space:nowrap}
 .touch #speed{bottom:max(8px,env(safe-area-inset-bottom));font-size:30px}
 .touch #prompt{bottom:auto;top:30%}.touch #sub{bottom:24%}
 .touch #stick{width:112px;height:112px;left:max(18px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom))}
 .touch .tb{width:54px!important;height:54px!important;font-size:12px}
 .touch .tb[data-k="fire"]{right:max(20px,env(safe-area-inset-right))!important;bottom:88px!important;width:66px!important;height:66px!important}
 .touch .tb[data-k="jump"]{right:max(26px,env(safe-area-inset-right))!important;bottom:20px!important}
 .touch .tb[data-k="enter"]{right:calc(max(20px,env(safe-area-inset-right)) + 78px)!important;bottom:104px!important}
 .touch .tb[data-k="run"]{right:calc(max(20px,env(safe-area-inset-right)) + 76px)!important;bottom:34px!important}
 .touch .tb[data-k="use"]{right:calc(max(20px,env(safe-area-inset-right)) + 146px)!important;bottom:26px!important}
 .touch .tb[data-k="gun"]{right:calc(max(20px,env(safe-area-inset-right)) + 148px)!important;bottom:96px!important;width:46px!important;height:46px!important}
 #wcmp{top:max(52px,calc(env(safe-area-inset-top) + 44px))!important;font-size:11px!important;padding:2px 8px!important}
 .touch .tb[data-k="pause"],.touch .tb[data-k="friends"],.touch .tb[data-k="settings"]{width:40px!important;height:40px!important;top:max(8px,env(safe-area-inset-top))!important}
}
#wcrot{display:none}
@media (orientation:portrait) and (pointer:coarse) and (max-width:600px){#wcrot{display:flex;position:fixed;inset:0;z-index:999998;background:#0d1622;color:#fff;flex-direction:column;align-items:center;justify-content:center;text-align:center;direction:rtl;font:700 20px system-ui,sans-serif;padding:24px}
 #wcrot i{font-style:normal;font-size:64px;display:block;margin-bottom:14px;animation:wcr 1.6s ease-in-out infinite}@keyframes wcr{0%,25%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}}
"""
ROT = ('<div id="wcrot"><i>📱</i>סובבו את הטלפון לרוחב'
       '<div style="font:400 14px system-ui;opacity:.7;margin-top:10px">אם המסך לא מסתובב, בטלו את נעילת הסיבוב בטלפון</div></div>')
FS = ("<script>(function(){var busy=false;function fs(){var d=document.documentElement,rq=d.requestFullscreen||d.webkitRequestFullscreen;"
      "if(busy||document.fullscreenElement||document.webkitFullscreenElement||!rq)return;busy=true;var p;try{p=rq.call(d,{navigationUI:'hide'})}catch(e){busy=false;return}"
      "Promise.resolve(p).then(function(){try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(function(){})}catch(e){}}).catch(function(){}).then(function(){busy=false})}"
      "addEventListener('pointerdown',function(e){if(e.pointerType==='touch')fs()},true);})();</script>")
R = [
 ("@media(prefers-reduced-motion:reduce){", CSS + "@media(prefers-reduced-motion:reduce){"),
 ('<body><div id="wcload"', '<body>' + ROT + '<div id="wcload"'),
 ("</body>", FS + "</body>"),
 ("גרסה 38.2 · חיפה", "גרסה 38.4 · חיפה"),
]
for fn in sys.argv[1:]:
    s = open(fn).read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w').write(s)
print('build28 ok')
