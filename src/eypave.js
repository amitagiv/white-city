  // ---------------------------------------------------------------- v146: the real paving of Even Yehuda, street by street (KartaView street photos,
  //  Amit's walk videos and the GovMap colour of every sidewalk, tools/evenyehuda/gm_street.py; all reference only).
  //  Every brick is computed in the shader from its own place in the laying pattern (rows / herringbone / squares) and takes its own colour from the
  //  style's palette, so no tile ever repeats; pale sand in the joints, a bevel, a tiny tilt per brick, stains; from far it fades to the mean colour.
  //  The pattern follows the direction of the street. Styles: ir_wh red herringbone, ir_wm random mix (red / dark red / grey / faded per brick),
  //  ir_wd dusty red rows with cream 40 cm squares (הבנים), ir_wp salmon rows (העצמאות north), ir_wc cream-grey rows (הנוטר), ir_wr deep red (the walk).
  const WKST={
    ir_wh:{p:1,j:'#a08a78',c:{'#96665d':5,'#a07066':4,'#8a5e56':4,'#a97b71':2,'#7f5851':2}},
    ir_wm:{p:1,j:'#93877a',c:{'#94675a':5,'#7b4f47':3,'#a27a69':3,'#8f8a84':4,'#79756f':3,'#b39a8b':1,'#654540':2}},
    ir_wd:{p:0,j:'#b5a28f',dot:1,c:{'#8f7065':5,'#987a6e':4,'#86685f':4,'#a08478':2,'#7d655d':2}},
    ir_wp:{p:0,j:'#b59a88',c:{'#b0816f':5,'#ba8c79':4,'#a67866':4,'#c19a88':2}},
    ir_wc:{p:0,j:'#8d8672',c:{'#a39d86':5,'#aea78f':4,'#98927c':4,'#b5ae98':2,'#8f8a78':2}},
    ir_wy:{p:0,j:'#9a8d78',c:{'#aea088':5,'#b8aa91':4,'#a1947f':4,'#c2b59c':2,'#978b78':2,'#ac967c':1}},// v152: yellow sand pavers
    ir_wr:{p:1,j:'#6f5a4e',c:{'#80544f':5,'#8a5d57':4,'#764c47':4,'#92645d':3,'#6c4743':2,'#9d746c':1}}};
  // v171: the brick face (sand skin, pits) is our own map; damp dark middles, worn pale edges and thin dark joints as in the walk videos
  const PVF={value:detT};__TX('pv_face.jpg',0,1).then(t=>{if(t)PVF.value=t});
  const WKM={};const wkMat=(k,o)=>{const S=WKST[k]||o,pal=[];for(const h in S.c)for(let i=0;i<S.c[h];i++)pal.push(C(h));const N=32,d=new Uint8Array(N*4),mean=new THREE.Color(0,0,0);// the palette, weights baked in
    for(let i=0;i<N;i++){const c=pal[Math.floor((i+.5)*pal.length/N)],s=c.clone().convertLinearToSRGB();d[i*4]=s.r*255;d[i*4+1]=s.g*255;d[i*4+2]=s.b*255;d[i*4+3]=255;mean.r+=c.r/N;mean.g+=c.g/N;mean.b+=c.b/N}
    const T=new THREE.DataTexture(d,N,1,THREE.RGBAFormat);T.magFilter=T.minFilter=THREE.NearestFilter;T.wrapS=THREE.RepeatWrapping;T.needsUpdate=true;
    const m=new THREE.MeshStandardMaterial({map:detT,roughness:.88,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});m.extensions={derivatives:true};m.color.setRGB(.66,.655,.65);/* measured against the street photos (sidewalks 185,166,153 beside asphalt 140) */
    m.userData.tdCls=null;m.defines=Object.assign(m.defines||{},{WKP:S.p,WKDOT:S.dot?1:0});m.customProgramCacheKey=()=>'wk172';
    m.onBeforeCompile=s=>{s.uniforms.wkT={value:T};s.uniforms.wkJ={value:C(S.j)};s.uniforms.wkA={value:mean};s.uniforms.wkU={value:S.u||1};s.uniforms.pvF=PVF;
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D wkT;uniform vec3 wkJ,wkA;uniform float wkU;float wkF=0.;vec2 wkN=vec2(0.);float wkR=0.;
uniform sampler2D pvF;float wkH(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}`)
      .replace('#include <map_fragment>',`{vec2 p=vUv*wkU*10.,o,sz,l;vec2 fw=fwidth(p);float px=max(fw.x,fw.y);wkF=1.-smoothstep(.45,1.5,px);
 float big=texture2D(map,vUv*wkU*.043).r*.6+texture2D(map,vUv.yx*wkU*.171+.3).r*.4,fin=texture2D(map,vUv*wkU*1.7).r;
 vec3 far=wkA*.95,col=far;
 if(wkF>0.){
 #if WKP==0
  float r=floor(p.y);o=vec2(floor((p.x+mod(r,2.))*.5)*2.-mod(r,2.),r);sz=vec2(2.,1.);
 #elif WKP==1
  vec2 c=floor(p);float d=mod(c.x-c.y,4.);o=c;if(d<.5)sz=vec2(2.,1.);else if(d<1.5){o.x-=1.;sz=vec2(2.,1.);}else if(d<2.5){o.y-=1.;sz=vec2(1.,2.);}else sz=vec2(1.,2.);
 #else
  o=floor(p*.5)*2.;sz=vec2(2.);
 #endif
  float cr=0.;
 #if WKDOT==1
  {vec2 g=vec2(20.,14.);float gr=floor(p.y/g.y);vec2 q=vec2(p.x+mod(gr,2.)*10.,p.y),b=floor(q/g),lq=q-b*g;if(lq.x>=6.&&lq.x<10.&&lq.y>=5.&&lq.y<9.){cr=1.;o=b*g+vec2(6.-mod(gr,2.)*10.,5.);sz=vec2(4.);}}
 #endif
  l=p-o;vec2 id=o+sz*.37;float h=wkH(id),h2=wkH(id+17.3);
  col=mix(wkA,pow(texture2D(wkT,vec2(h,.5)).rgb,vec3(2.2)),.5)*(.94+.12*h2);if(cr>.5)col=vec3(.41,.372,.30)*(.8+.34*h2)*(.72+.56*fin);
  vec2 e2=min(l,sz-l);float e=min(e2.x,e2.y),jw=.02,aa=max(px,.02);vec3 fc=texture2D(pvF,(h2>.5?p.yx:p)*.1667+vec2(h,h2)*3.).rgb;float jn=1.-smoothstep(jw,jw+aa*1.4,e);
  col*=1.+(fc.b-.5)*1.1;float q9=wkH(id+9.7),mid=smoothstep(.05,.26,e+(texture2D(map,vUv*wkU*.55+h).r-.55)*.7);
  col*=1.-.27*mid*step(.80,q9)*(.5+.5*h2);col*=1.+.24*(1.-smoothstep(.03,.15,e))*step(q9,.34);col*=.88+.12*smoothstep(.0,.07,e);
  col=mix(col,mix(wkA*.36,wkJ,smoothstep(.56,.72,texture2D(map,vUv*wkU*.31+.7).r)*.75)*(.8+.4*fc.b),jn*.92*smoothstep(1.2,.3,px));
  {vec2 sp=(h2>.5?p.yx:p)*vec2(.09,.5);float sf=texture2D(pvF,sp+h).b;col*=1.+smoothstep(.66,.8,sf)*.4*step(.5,q9);}// pale scuffs
  vec2 sg=vec2(e2.x<e2.y?(l.x<sz.x*.5?-1.:1.):0.,e2.x<e2.y?0.:(l.y<sz.y*.5?-1.:1.));
  wkN=(sg*(1.-smoothstep(.015,.075,e))*.34+(vec2(h2,wkH(id+5.1))-.5)*.06+(h2>.5?fc.yx-.5:fc.xy-.5)*.7)*wkF;col=mix(far,col,wkF);wkR=(h2-.5)*.12*wkF;}
 col*=(.8+.4*big)*(.9+.2*fin*wkF);col=mix(col,vec3(dot(col,vec3(.35,.5,.15)))*vec3(1.1,1.,.86),smoothstep(.5,.8,big)*.28);
 diffuseColor.rgb*=col;}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness+wkR,.3,1.);')
      .replace('#include <normal_fragment_maps>',`if(wkF>0.){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vUv),s1=dFdy(vUv);vec3 kA=cross(q1,normal),kB=cross(normal,q0);vec3 tT=kA*s0.x+kB*s1.x,tB=kA*s0.y+kB*s1.y;
 float iq=inversesqrt(max(max(dot(tT,tT),dot(tB,tB)),1e-12));normal=normalize(normal+(tT*wkN.x+tB*wkN.y)*iq);}`)};
    return m};
  for(const k in WKST)WKM[k]=wkMat(k);
  IRM.ir_walk=wkMat('ir_walk',{p:0,j:'#6b564b',c:{'#80544a':4,'#8b5e50':4,'#744c43':3,'#94695b':2,'#6b4a43':2,'#847169':2}});IRM.ir_walk.userData.wk=1;
  Object.assign(IRM,WKM);window.__WKM=WKM;
  // direction of every street, in stretches that turn less than 12° (bricks are laid along the kerb; the cut between two stretches is a real cut)
  const WKG=[];ROADS.forEach((R,ri)=>{R.ri=ri;R.ga=[];let a0=null,id=0;for(let i=0;i<R.P.length-1;i++){const a=Math.atan2(R.P[i+1][1]-R.P[i][1],R.P[i+1][0]-R.P[i][0]);let d=a0===null?9:Math.abs(a-a0);if(d>PI)d=2*PI-d;if(d>.21){a0=a;id=WKG.length;WKG.push([Math.cos(a),Math.sin(a)])}R.ga.push(id)}});
  const wkRoad=(x,z)=>{const near=(md,f)=>{let bd=md,b=null;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const S=RG.get(rk(x+a*30,z+c*30));if(S)for(const ri of S){const R=ROADS[ri];if(!f(R))continue;for(let i=0;i<R.P.length-1;i++){const q=segD(x,z,R.P[i],R.P[i+1]);if(q[0]<bd){bd=q[0];b=[R,R.ga[i],q[0]]}}}}return b};
    return near(15,R=>DRIVE.has(R.cls)&&R.cls!=='service')||near(18,R=>true)};
  // which street has which paving: photographed streets first, then the aerial colour (cream / grey), then one style per street name
  const WKN=new Map(),wkStyle=(x,z,R)=>{const wl=window.__WALKL;
    if(wl)for(const q of wl)if(Math.abs(q[0]-x)<16&&Math.abs(q[1]-z)<16)return 'ir_wr';
    if(!R)return 'ir_wh';if(R.n==='הנוטר'||x>2360&&x<2560&&z<-6830&&z>-7120&&[1104,1105,2076,2079,2080,2063].includes(R.ri))return 'ir_wy';
    if(R.n==='הבנים')return x<2150?'ir_wd':x<2300?'ir_wh':'ir_wd';if(R.n==='מרבד הקסמים')return 'ir_wh';if(R.n==='העצמאות')return z<-6830?'ir_wp':'ir_wm';
    const e=typeof EYSTR!=='undefined'?EYSTR[R.ri]:null;if(e&&e[2])return [0,'ir_wc','ir_wy','ir_wd','ir_wm','ir_wh','ir_wp','ir_wr'][e[2]];/* v152: the hue measured on the orthophoto */
    const k=R.n||('#'+R.ga[0]);let v=WKN.get(k);if(v===undefined){let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;h=(h*.6180339)%1;v=h<.36?'ir_wm':h<.62?'ir_wh':h<.84?'ir_wd':'ir_wp';WKN.set(k,v)}return v};
  let wkA=0;const wkName=(x,z)=>{const q=wkRoad(x,z);wkA=q?q[1]:0;return wkStyle(x,z,q&&q[0])};
  // asphalt age per street from the aerial (dark = new, pale = old)
  const asCol=(()=>{const M=new Map();return(x,z)=>{const q=typeof EYSTR!=='undefined'?nearRoad(x,z,12,R=>DRIVE.has(R.cls)):null,l=q&&EYSTR[q.R.ri]?EYSTR[q.R.ri][1]:0,k=l?Math.max(100,Math.min(155,Math.round(l/5)*5)):124;let c=M.get(k);if(!c){const f=Math.pow(k/124,1.7);c=new THREE.Color(f*(k>124?1.02:1),f,f*(k>124?.97:1.02));M.set(k,c)}return c}})();
