import sys
# v48: real cars (VDrift models: Dacia Logan, Dacia Supernova, Trabant, Mini, Nissan 350Z, Ferrari 360, Dodge Challenger) with full interiors
RC = open('realcars.js', encoding='utf8').read()
R = [
 ("window.__EXTRA=EXTRA;", "window.__EXTRA=EXTRA;\n" + RC),
 ("V46.update(dt);", "V46.update(dt);try{RCAR.update(dt)}catch(e){if(!window.__rcErr){window.__rcErr=1;console.warn('RCAR',e)}}"),
 ("גרסה 47.1 · הליכה טבעית · ", "גרסה 48.1 · תא נהג אמיתי בכל רכב · הליכה טבעית · "),
 ("vb.textContent='גרסה 47.1'", "vb.textContent='גרסה 49'"),
 ("o.b[3].scale.setScalar(me?.001:1)}m.visible=true;", "o.b[3].scale.setScalar(me?.001:1)}m.visible=!(((c&&c===player.car)||(!c&&h===player.hum&&player.car))&&player.car&&player.car._realOn&&(FPON||carZoom===3));"),
 ("_va.set(c.t.W*.21,c.id==='bus'?2.2:c.t.roof[1]-.24,(c.t.seat||-.05)-.07);c.b.localToWorld(_va);",
  "if(c._realOn&&c._real&&c._real.eye)_va.copy(c._real.eye);else _va.set(c.t.W*.21,c.id==='bus'?2.2:c.t.roof[1]-.24,(c.t.seat||-.05)-.07);c.b.localToWorld(_va);"),
 ("if(p===V.m.pil||(V.fp&&p===V.fp.G))return;", "if(p===V.m.pil||(V.fp&&p===V.fp.G)||p.userData.wcck)return;"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build39 ok')
