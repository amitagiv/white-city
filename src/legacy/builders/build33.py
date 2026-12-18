import sys, os
# v43: phone flight controls (throttle lever, collective, rudder, gear/flaps/brakes/camera/exit, stick inversion);
# phone graphics: in-shader ACES + colour grade like the desktop post pass, soft vignette, and resolution that climbs while the frame rate allows
D = os.path.dirname(os.path.abspath(__file__))
FLY = open(os.path.join(D, 'flytouch.js'), encoding='utf8').read()
TONE = r"""renderer.outputEncoding=THREE.sRGBEncoding;
if(window.__LITE){try{THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) { vec3 c=color*toneMappingExposure*.95; c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.08); c=mix(c,c*vec3(1.06,1.,.92),smoothstep(.35,.95,l)); c=mix(c,c*vec3(.92,.99,1.08),(1.-smoothstep(0.,.32,l))*.8); c=(c-.45)*1.06+.45; return clamp(c,0.,1.); }');
  renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.05;
  const vg=document.createElement('div');vg.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 58%,rgba(0,0,0,.22) 100%)';canvas.insertAdjacentElement('afterend',vg)}catch(e){}}
"""
R = [
 ("renderer.outputEncoding=THREE.sRGBEncoding;\n", TONE),
 ("let hudT=0,miniT=0;", FLY + "\nlet hudT=0,miniT=0;"),
 ("if(slow>(isTouch()?1.4:2.5)){slow=0;", "if(slow>(isTouch()?1.4:2.5)){slow=0;tick.cap=Math.max(.6,pr-.2);tick.ft=tick.fn=tick.fs=0;"),
 ("  frame(dt);\n}", "  if(isTouch()&&real<.5&&game.mode==='play'){tick.ft=(tick.ft||0)+real;tick.fn=(tick.fn||0)+1;if(real>.028)tick.fs=(tick.fs||0)+1;\n    if(tick.ft>5){const mx=Math.min(tick.cap||9,Math.min(window.devicePixelRatio||1,2));if(tick.ft/tick.fn<.0185&&tick.fs/tick.fn<.02&&pr<mx-.01){pr=Math.min(mx,Math.round((pr+.2)*100)/100);resize()}tick.ft=tick.fn=tick.fs=0}}\n  frame(dt);\n}"),
 ("el=document.createElement('div');el.style.cssText='position:fixed;top:158px;left:10px;", "el=document.createElement('div');el.className='wcnav';el.style.cssText='position:fixed;top:158px;left:10px;"),
 ("hud=document.createElement('div');hud.style.cssText='position:fixed;left:10px;bottom:max(64px,env(safe-area-inset-bottom));", "hud=document.createElement('div');hud.className='wcmach';hud.style.cssText='position:fixed;left:10px;bottom:max(64px,env(safe-area-inset-bottom));"),
 ("V.m.pil.visible=true;sfx('door');camPitch=-.18;", "V.m.pil.visible=true;sfx('door');camPitch=-.18;if(isTouch()){toast('',V.type==='heli'?'מסוק: ▲▼ עלייה וירידה · המקל השמאלי מטה ומסיע · ◀▶ סיבוב':V.type==='plane'?'מטוס: מנוף המצערת מימין · המקל השמאלי לגובה והטיה · ◀▶ הגה כיוון':'סירה: המקל לגז והיגוי',5);return}"),
 ("hud=document.createElement('div');hud.style.cssText='position:fixed;left:50%;bottom:14px;", "hud=document.createElement('div');hud.className='wcins';hud.style.cssText='position:fixed;left:50%;bottom:14px;"),
 ("גרסה 42 · מפת עולם מלאה · צבעי מטוסים אמיתיים · ", "גרסה 43 · שליטה בטיסה בטלפון · גרפיקה משופרת · "),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    c = s.count("(st?-st.y:e)"); assert c == 2, c; s = s.replace("(st?-st.y:e)", "(st?-st.y*(window.__wcInv?__wcInv():1):e)")
    open(fn, 'w', encoding='utf8').write(s)
print('build33 ok')
