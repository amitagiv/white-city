#!/usr/bin/env python3
"""Stand-alone app build (installable PWA) of White City.

Run after `node build.mjs` (or build_all.py):  python build_app.py
Output: app/  (upload the whole folder to any free static host: Netlify Drop, Cloudflare Pages, GitHub Pages)
        app.zip (same thing zipped)
- three.js is served locally (no CDN), assets come from www/{rb,env,tex}
- manifest + icons + service worker (offline after the first visit, updates when online)
- multiplayer uses NET (public WebTorrent trackers + WebRTC) because the Claude room isn't available outside claude.ai
"""
import os, shutil, re, zipfile, time

ROOT = os.path.dirname(os.path.abspath(__file__))
WWW, DIST, SRC, OUT = (os.path.join(ROOT, d) for d in ('www', 'dist', 'app_src', 'app'))
CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'

HEAD = ('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0c2028">'
        '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="עיר לבנה">'
        '<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" type="image/png" href="icon-192.png">')

INSTALL = r"""<script>
(function(){
  // Always the newest version: look for an update on every launch and whenever the app comes back to the screen (home-screen apps
  // are usually resumed, not reloaded). A new version takes over at once; still on the start menu -> reload onto it right away,
  // mid-game -> it loads next time the app opens.
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
    var had=!!navigator.serviceWorker.controller,moved=false,reg=null;
    var onMenu=function(){var m=document.getElementById('menu');return !m||getComputedStyle(m).display!=='none'};
    navigator.serviceWorker.addEventListener('controllerchange',function(){if(!had||moved)return;moved=true;if(onMenu())location.reload();else window.__wcUpd=1});
    addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){reg=r;r.update().catch(function(){})}).catch(function(){})});
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&reg)reg.update().catch(function(){})});
    setInterval(function(){if(reg&&document.visibilityState==='visible')reg.update().catch(function(){})},30*60*1000);
  }
  var standalone=(window.matchMedia&&(matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches))||navigator.standalone;
  if(standalone)return;
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||''));var dp=null,bar=null;
  function show(txt,btn){if(bar)bar.remove();bar=document.createElement('div');bar.style.cssText='position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:1000000;background:#14202e;color:#fff;font:600 15px system-ui,sans-serif;direction:rtl;padding:10px 14px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.45);display:flex;gap:10px;align-items:center;max-width:94vw';
    var t=document.createElement('span');t.textContent=txt;bar.appendChild(t);
    if(btn){var b=document.createElement('button');b.textContent='התקנה';b.style.cssText='border:0;border-radius:10px;background:#1f9d55;color:#fff;font:700 15px system-ui;padding:8px 14px';b.onclick=function(){dp.prompt();dp.userChoice.finally(function(){bar.remove()})};bar.appendChild(b)}
    var x=document.createElement('button');x.textContent='✕';x.style.cssText='border:0;background:none;color:#fff;font:700 18px system-ui;padding:4px 6px';x.onclick=function(){bar.remove()};bar.appendChild(x);
    document.body.appendChild(bar);setTimeout(function(){if(bar)bar.remove()},25000)}
  addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;show('להוסיף את עיר לבנה למסך הבית?',true)});
  if(ios)addEventListener('load',function(){setTimeout(function(){show('להתקנה: לוחצים על "שיתוף" ⬆️ ואז "הוספה למסך הבית"',false)},2500)});
  // Start-menu button: "add the game to the home screen" (Android: the browser's install prompt; otherwise a how-to sheet).
  function sheet(){var o=document.createElement('div');o.id='wcadd';o.style.cssText='position:fixed;inset:0;z-index:1000001;background:rgba(4,12,20,.78);display:flex;align-items:center;justify-content:center;direction:rtl;font:500 17px system-ui,sans-serif;color:#fff';
    var st=ios?['לוחצים על כפתור השיתוף <b>⬆️</b> (למטה בספארי, או למעלה באייפד).','גוללים ובוחרים <b>„הוספה למסך הבית”</b>.','לוחצים <b>„הוסף”</b>, ופותחים את עיר לבנה מהאייקון.']
      :/Android/.test(navigator.userAgent)?['לוחצים על התפריט <b>⋮</b> למעלה בכרום.','בוחרים <b>„התקנת אפליקציה”</b> (או „הוספה למסך הבית”).','מאשרים, ופותחים את עיר לבנה מהאייקון.']
      :['בכרום או אדג׳: לוחצים על סמל ההתקנה <b>⊕</b> בשורת הכתובת.','או: תפריט <b>⋮</b> ← <b>„התקנת עיר לבנה”</b>.','בטלפון: סורקים את הקוד בדף ההורדה.'];
    o.innerHTML='<div style="background:#13303b;border-radius:20px;padding:22px 22px 18px;max-width:min(440px,92vw);box-shadow:0 10px 40px rgba(0,0,0,.5)"><div style="display:flex;gap:12px;align-items:center;margin-bottom:12px"><img src="icon-192.png" style="width:52px;height:52px;border-radius:12px"><b style="font-size:21px">הוספת עיר לבנה למסך הבית</b></div><ol style="margin:0 0 14px;padding-inline-start:22px;line-height:1.6">'+st.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ol><p style="margin:0 0 14px;color:#b9d3dc;font-size:15px">המשחק נפתח מהאייקון במסך מלא, כמו אפליקציה, ועובד גם בלי אינטרנט.</p><button style="width:100%;border:0;border-radius:12px;background:#1f9d55;color:#fff;font:700 17px system-ui;padding:12px">הבנתי</button></div>';
    o.onclick=function(e){if(e.target===o||e.target.tagName==='BUTTON')o.remove()};document.body.appendChild(o)}
  function addBtn(){var m=document.querySelector('#menu .btns');if(!m||document.getElementById('wcaddb'))return;var b=document.createElement('button');b.id='wcaddb';b.textContent='📲 הוספה למסך הבית';b.style.cssText='background:#1f9d55;color:#fff;border-color:#1f9d55';
    b.onclick=function(e){e.stopPropagation();if(dp){dp.prompt();dp.userChoice.finally(function(){dp=null})}else sheet()};m.appendChild(b)}
  addEventListener('load',addBtn);setTimeout(addBtn,3000);
  addEventListener('appinstalled',function(){var b=document.getElementById('wcaddb');if(b)b.remove();if(bar)bar.remove()});
})();
</script>"""


def main():
    # followers.json: the live follower count (שכונת העוקבים). An edit made straight on GitHub in docs/ wins when its count is higher.
    import json as _j
    fw, fd = os.path.join(WWW, 'followers.json'), os.path.join(ROOT, 'docs', 'followers.json')
    try:
        if os.path.exists(fd) and _j.load(open(fd, encoding='utf-8')).get('count', 0) > _j.load(open(fw, encoding='utf-8')).get('count', 0):
            shutil.copy(fd, fw)
    except Exception as e:
        print('followers.json sync skipped:', e)
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    s = open(os.path.join(DIST, 'index.html'), encoding='utf-8').read()
    assert s.count(CDN) == 1
    s = s.replace(CDN, 'three.min.js')
    assert s.count('<head>') == 1 and s.count('</body>') == 1
    s = s.replace('<head>', '<head>' + HEAD, 1).replace('</body>', INSTALL + '</body>', 1)
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(s)
    shutil.copy(os.path.join(WWW, 'three.min.js'), OUT)
    shutil.copy(os.path.join(WWW, 'followers.json'), OUT)
    for d in ('rb', 'env', 'tex', 'models'):
        shutil.copytree(os.path.join(WWW, d), os.path.join(OUT, d))
    for f in os.listdir(SRC):
        if f.endswith('.png') or f.endswith('.cmd') or f.endswith('.ps1') or f in ('download.html', 'diag.html', 'govmap.html', 'govmap_pts.json'):
            shutil.copy(os.path.join(SRC, f), OUT)
    ver = re.search(r'גרסה ([0-9.]+)', s)
    ver = (ver.group(1) if ver else 'x') + '-' + time.strftime('%Y%m%d%H%M%S')
    open(os.path.join(OUT, 'sw.js'), 'w', encoding='utf-8').write(open(os.path.join(SRC, 'sw.js'), encoding='utf-8').read().replace('__VERSION__', ver))
    import json
    man = {"name": "עיר לבנה", "short_name": "עיר לבנה", "lang": "he", "dir": "rtl", "start_url": "./", "scope": "./", "id": "./",
           "display": "fullscreen", "display_override": ["fullscreen", "standalone"], "orientation": "landscape",
           "background_color": "#0c2028", "theme_color": "#0c2028",
           "description": "משחק עולם פתוח בתל אביב, ירושלים, חיפה ואילת",
           "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
                     {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
                     {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
    open(os.path.join(OUT, 'manifest.webmanifest'), 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, indent=1))
    z = os.path.join(ROOT, 'app.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for base, _, files in os.walk(OUT):
            for f in files:
                p = os.path.join(base, f)
                zf.write(p, os.path.join('white-city', os.path.relpath(p, OUT)))
    # GitHub Pages serves the repo's docs/ folder: keep it an exact copy of app/
    docs = os.path.join(ROOT, 'docs')
    # docs/permits/, docs/sources.md and docs/characters.md are hand-written records (data sources, permits): kept across rebuilds
    keep = {}
    for k in ('permits', 'sources.md', 'characters.md'):
        kp = os.path.join(docs, k)
        if os.path.isdir(kp): keep[k] = ('d', {os.path.relpath(os.path.join(r, f), kp): open(os.path.join(r, f), 'rb').read() for r, _, fs in os.walk(kp) for f in fs})
        elif os.path.isfile(kp): keep[k] = ('f', open(kp, 'rb').read())
    if os.path.isdir(docs):
        shutil.rmtree(docs)
    shutil.copytree(OUT, docs)
    for k, (t, v) in keep.items():
        kp = os.path.join(docs, k)
        if t == 'f': open(kp, 'wb').write(v)
        else:
            for rel, data in v.items():
                os.makedirs(os.path.dirname(os.path.join(kp, rel)), exist_ok=True); open(os.path.join(kp, rel), 'wb').write(data)
    open(os.path.join(docs, '.nojekyll'), 'w').close()
    n = sum(len(f) for _, _, f in os.walk(OUT))
    print('APP OK -> app/ (%d files), app.zip (%d MB), version %s' % (n, os.path.getsize(z) // 2**20, ver))


if __name__ == '__main__':
    main()
