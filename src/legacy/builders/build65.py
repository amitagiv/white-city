import sys
# v76: Mac runs smoother + Even Yehuda streets look more real.
#  Mac (desktop, platform Mac, no touch; window.__MAC): pixel ratio starts at 1.2 instead of 1.6 (Retina screens rendered 2.6x the pixels
#  through the full post pipeline), 2048 sun shadow map instead of 4096, reflection cube every 1.5 s instead of 0.5 s, the quality governor
#  reacts after 1.4 s of slow frames (was 2.5) and may switch the post pipeline off (with the PC colour grade as tone mapping), like touch devices.
#  Even Yehuda (evenyehuda.js): finer asphalt (smaller gravel, hairline cracks, faint patches), muted red-grey pavers, hedges are leafy
#  bushes instead of flat green boxes (not on iOS).
R = [
 ("let pr=window.__WCQ==='max'?Math.min((window.devicePixelRatio||1)*1.5,2.6):Math.min(window.devicePixelRatio||1,window.__LITE?1:1.6)",
  "window.__MAC=/Mac/.test(navigator.platform||'')&&!(navigator.maxTouchPoints>1);let pr=window.__WCQ==='max'?Math.min((window.devicePixelRatio||1)*1.5,2.6):Math.min(window.devicePixelRatio||1,window.__LITE?1:window.__MAC?1.2:1.6)"),
 ("shadow.mapSize.set(4096,4096)", "shadow.mapSize.set(window.__MAC?2048:4096,window.__MAC?2048:4096)"),
 ("CENV.t-=dt;if(CENV.t>0)return;CENV.t=.5;", "CENV.t-=dt;if(CENV.t>0)return;CENV.t=window.__MAC?1.5:.5;"),
 ("if(slow>(isTouch()?1.4:2.5))", "if(slow>(isTouch()||window.__MAC?1.4:2.5))"),
 ("else if(POST&&POST.on&&isTouch()){", "else if(POST&&POST.on&&(isTouch()||window.__MAC)){"),
 ("for(const q of BUSH)bushes.push(q);", "for(const q of BUSH)bushes.push(q);for(const q of HQW)bushes.push(q);window.__HQW=HQW;"),  # hedges after the v69 in-town bush filter (build58)
 ("גרסה 75 · אייפד: עולם קל יותר בזיכרון (חצי), ממשיכים ישר למשחק השמור", "גרסה 76.1 · מק רץ חלק יותר, כבישים ומדרכות אמיתיים, גדר חיה מצמחים · אייפד: עולם קל יותר"),
 ("textContent='גרסה 75 · עולם פתוח", "textContent='גרסה 76.1 · עולם פתוח"),
 ("vb.textContent='גרסה 75'", "vb.textContent='גרסה 76.1'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
