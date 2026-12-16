import sys
# v79: iPad/iPhone crash ("A problem repeatedly occurred"). Under iPad emulation the textures alone were ~1.1 GB:
#  the real car / aircraft GLB textures (2048 px, loaded after init) never went through the phone shrink, and every
#  other texture was allowed up to 1024 px. On iOS (__MT0) every texture is now capped at 512 px the moment it is
#  uploaded (Texture.needsUpdate setter): images, ImageBitmaps from GLTFLoader and canvases; a shrunk canvas is
#  redrawn from its source on later updates (WeakRef, so static sources can be freed). The player's HD skin stays 1024.
HOOK = r"""
if(window.__MT0==='1'){const ND=Object.getOwnPropertyDescriptor(THREE.Texture.prototype,'needsUpdate'),SH=new WeakMap();
  const shrink=t=>{if(t.isDataTexture||t.isCubeTexture||t.isVideoTexture||t.isCompressedTexture||t.isRenderTargetTexture||t.isDepthTexture)return;
    const im=t.image;if(!im||Array.isArray(im)||im.data)return;
    if(t.__wcDst&&im===t.__wcDst){const s=t.__wcSrc&&t.__wcSrc.deref&&t.__wcSrc.deref();if(s&&s.width)try{im.getContext('2d').drawImage(s,0,0,im.width,im.height)}catch(e){}return}
    const w=im.width,h=im.height;if(!w||!h)return;const M=im.__wcKeep?1024:Math.min(512,window.__TEXMAX||512);if(Math.max(w,h)<=M)return;
    let c=SH.get(im);if(!c){try{c=wcShrinkImg(im,M)}catch(e){return}SH.set(im,c)}
    if(typeof HTMLCanvasElement!=='undefined'&&im instanceof HTMLCanvasElement&&typeof WeakRef!=='undefined'){t.__wcSrc=new WeakRef(im);t.__wcDst=c}
    t.image=c};
  Object.defineProperty(THREE.Texture.prototype,'needsUpdate',{configurable:true,get:ND&&ND.get,set(v){if(v===true)try{shrink(this)}catch(e){}ND.set.call(this,v)}})}
"""
R = [
 ("window.__TEXMAX=(!window.__ULTRA&&window.__WCQ!=='low'&&true)?1024:512;",
  "window.__TEXMAX=(!window.__ULTRA&&window.__WCQ!=='low'&&window.__MT0!=='1')?1024:512;"),
 ("function wcShrinkImg(im,M){", HOOK + "function wcShrinkImg(im,M){"),
 ("גרסה 78 · פרטים מקרוב: סדקים, אבק, עובש, חורים, עץ עם סיבים · תיקוני מכוניות · עוד מכוניות משפחתיות · גוף ראשון עם כל הגוף",
  "גרסה 79 · תיקון קריסה באייפד: כל הטקסטורות באייפד ובאייפון קטנות יותר · " + "פרטים מקרוב, מכוניות משפחתיות, גוף ראשון"),
 ("textContent='גרסה 78 · עולם פתוח", "textContent='גרסה 79 · עולם פתוח"),
 ("vb.textContent='גרסה 78'", "vb.textContent='גרסה 79'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
