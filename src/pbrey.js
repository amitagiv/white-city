  // ---------------------------------------------------------------- v102 phase 2: photo-scanned CC0 PBR materials (Poly Haven) for Even Yehuda.
  // Colour + normal + roughness for the near plaster and Jerusalem-stone walls, the clay roof tiles (its displacement map also drives the
  // v100 roof relief), garden walls. Loaded after start; the procedural canvases stay until each set arrives. Each colour map is scaled so its
  // mean (linear) equals the old texture's mean, so the measured roof/wall vertex colours keep their tone.
  {const L=new THREE.TextureLoader(),AN=window.__MT0==='1'?4:Math.min(window.__LITE?4:8,renderer.capabilities.getMaxAnisotropy()),B=(window.__MODEL_BASE||'')+'tex/ey/';
    const meanOf=img=>{try{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.drawImage(img,0,0,32,32);const d=g.getImageData(0,0,32,32).data;const s=[0,0,0];
      const lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};for(let i=0;i<d.length;i+=4){s[0]+=lin(d[i]);s[1]+=lin(d[i+1]);s[2]+=lin(d[i+2])}const n=d.length/4;return[s[0]/n,s[1]/n,s[2]/n]}catch(e){return null}};
    const ld=(f,srgb)=>new Promise(res=>L.load(B+f,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=AN;if(srgb)t.encoding=THREE.sRGBEncoding;res(t)},undefined,()=>res(null)));
    const apply=(m,name,o)=>{if(!m)return;o=o||{};Promise.all([ld(name+'_diff.jpg',true),o.nor===false?null:ld(name+'_nor.jpg'),o.rough===false?null:ld(name+'_rough.jpg')]).then(([d,n,r])=>{
      if(!d)return;const a=m.map&&m.map.image?meanOf(m.map.image):null,b=meanOf(d.image);
      if(a&&b){const k=[a[0]/b[0],a[1]/b[1],a[2]/b[2]],mx=Math.max(k[0],k[1],k[2]);if(mx>1.25){k[0]*=1.25/mx;k[1]*=1.25/mx;k[2]*=1.25/mx}m.color.setRGB(m.color.r*k[0],m.color.g*k[1],m.color.b*k[2])}if(o.lift)m.color.multiplyScalar(o.lift);
      m.map=d;if(n){m.normalMap=n;m.normalScale=new THREE.Vector2(o.ns||1,o.ns||1)}if(r){m.roughnessMap=r;m.roughness=o.rg||1}m.needsUpdate=true;if(o.then)o.then()})};
    apply(N3.n_pl,'plaster',{ns:.2,lift:1.16,rough:false,then:()=>{N3.n_pl.color.multiply(new THREE.Color(1.03,1,.94));N3.n_pl.roughness=.86}});// v112: cream, smooth painted plasterapply(N3.n_st,'stone',{ns:.45});
    apply(MATS.roofT,'roof',{ns:1,then:()=>{if(window.__RELIEF&&__RELIEF.RU.roofT)ld('roof_disp.jpg').then(t=>{if(t)__RELIEF.RU.roofT.value=t})}});
    apply(MATS.gwS,'stonew',{nor:false,rough:false});apply(MATS.gwP,'plasterw',{nor:false,rough:false});
    window.__PBREY=1}
