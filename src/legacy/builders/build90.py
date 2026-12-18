# v101 phase 1 (rendering): warm Israeli afternoon light and start time, a "medium" quality step, anisotropic filtering on Android phones.
# Summer sky: clouds much sparser (the street photos show a clear pale sky).
# (sRGB output, ACES grade, HDR MSAA target, bloom, SSAO, PCF soft shadows and the HDRI environment were already in place.)
import sys
R = [
 ("hour:10,fadeT", "hour:15.5,fadeT"),
 ("float cov=.47;", "float cov=.62;"),
 ("y:{top:'#5d9bd2',hor:'#dfe9ec',sun:'#fff0d2',hem:'#cfe4f2',gr:'#a3957c'", "y:{top:'#5d9bd2',hor:'#e6e8e2',sun:'#ffe3bd',hem:'#d3e2ea',gr:'#ad9572'"),
 ("shadow.mapSize.set(window.__MAC?2048:4096,window.__MAC?2048:4096)", "shadow.mapSize.set(window.__MAC||window.__WCQ==='med'?2048:4096,window.__MAC||window.__WCQ==='med'?2048:4096)"),
 ("let pr=window.__WCQ==='max'?", "let pr=window.__WCQ==='med'?Math.min(window.devicePixelRatio||1,1.15):window.__WCQ==='max'?"),
 ("  if(!POST)return null;", "  if(!POST||window.__WCQ==='med')return null;"),
 ("if(!window.__LITE&&!window.__ULTRA&&window.__WCQ!=='low'){const AMX=Math.min(16,renderer.capabilities.getMaxAnisotropy())",
  "if(!window.__ULTRA&&window.__MT0!=='1'&&window.__WCQ!=='low'){const AMX=Math.min(window.__LITE?4:16,renderer.capabilities.getMaxAnisotropy())"),
 ('<option value="high">גבוהה', '<option value="high">גבוהה<option value="med">בינונית (מחשב חלש / טלפון חזק)'),
 ("גרסה 100 · הכול בתלת-ממד", "גרסה 101 · שלב 1 תאורה: אור אחר-צהריים חמים של ישראל, הגדרת איכות בינונית · גרסה 100 · הכול בתלת-ממד"),
 ("textContent='גרסה 100 · עולם פתוח", "textContent='גרסה 101 · עולם פתוח"),
 ("vb.textContent='גרסה 100'", "vb.textContent='גרסה 101'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
