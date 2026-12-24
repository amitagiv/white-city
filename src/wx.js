/* ---------- v155: weather, date and sun of the real Even Yehuda ----------
   WX (window.__WX) = the one weather state everything reads. `sel` (settings, localStorage wc-wx): 'auto' = drawn from the monthly climate table
   (tools/weather/climate_ey.json) for today's real date, seeded per day so everybody gets the same day; each game day after that (24 minutes) is another
   seeded day of the same month; 'live' = the weather there right now from Open-Meteo (fixed coordinates of the town, nothing about the player is sent),
   falling back to 'auto' when it cannot be reached; or one fixed look. Smooth values: cov clouds 0-1, haze light beams, rain 0-1, fog, dust, wind m/s
   (wx,wz = its direction), dark = how much the clouds take away, wet / pud = wet ground and puddles (they dry slowly after the rain), flash = lightning,
   temp C. The sun follows the date: season() / sunset() / alt(hour). date (admin panel) replaces today. */
const WX=(()=>{const CLIM=/*@include tools/weather/climate_ey.json*/;
  // [clouds, haze, rain, fog, dust, wind m/s, dark]
  const K={clear:[.17,0,0,0,0,2,0],few:[.3,0,0,0,0,2.5,0],scattered:[.43,.04,0,0,0,3,0],overcast:[.8,.12,0,0,0,4,.34],drizzle:[.86,.05,.17,.12,0,3.5,.42],rain:[.92,0,.45,.24,0,6.5,.56],pour:[.97,0,.88,.45,0,10,.7],storm:[1,0,1,.4,0,14,.82],fog:[.62,.1,0,1,0,.8,.3],sharav:[.36,.1,0,.0,1,7,.08]};
  const HE={clear:['בהיר','☀️'],few:['מעט עננים','🌤️'],scattered:['מעונן חלקית','⛅'],overcast:['מעונן','☁️'],drizzle:['טפטוף','🌦️'],rain:['גשם','🌧️'],pour:['גשם שוטף','🌧️'],storm:['סופת ברקים','⛈️'],fog:['ערפל','🌫️'],sharav:['שרב','🌡️']};
  const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
  const rg=s=>{s=(s*2654435761)>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
  // today's date in Israel, wherever the player sits
  const today=()=>{try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);return{y:p[0],m:p[1],d:p[2]}}catch(e){const d=new Date();return{y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate()}}};
  const CUM=[0,31,59,90,120,151,181,212,243,273,304,334];let idx=0,lh=-1,PL=null,pk='',T0=today(),tT=0;
  const W={sel:(/[?&]wx=(\w+)/.exec(location.search)||[])[1]||LS('wc-wx')||'auto',look:'few',cov:.3,haze:0,mist:0,rain:0,fog:0,dust:0,wind:2,wx:1,wz:.3,dark:0,wet:0,pud:0,flash:0,temp:20,jump:1,K,HE,CLIM,date:null,power:1,windSet:null,live:null,liveT:0,liveErr:'',freeze:false,bolts:[],
    set(s){W.sel=K[s]||s==='live'?s:'auto';LS('wc-wx',W.sel);W.jump=0;if(W.sel==='live')ask()},
    get now(){return W.date||T0},get month(){return W.now.m},get doy(){return CUM[W.now.m-1]+W.now.d},
    // share of the way between months: smooth monthly values
    clim(k){const n=W.now,x=n.m-1+(n.d-15)/30,a=((Math.floor(x)%12)+12)%12,f=x-Math.floor(x);return CLIM.months[a][k]*(1-f)+CLIM.months[(a+1)%12][k]*f},
    season(){const d=W.doy;return d>=335||d<60?'winter':d<130?'spring':d<166?'early':d<266?'summer':'autumn'},
    // sun: declination for the date, latitude 32.27, solar noon from the equation of time
    dst(){const d=W.doy;return d>=86&&d<299?1:0},
    noon(){const B=2*PI*(W.doy-81)/364;return 11.674-(9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B))/60+W.dst()},
    sun(h){const f=.5632,dl=-.40928*Math.cos(2*PI*(W.doy+10)/365),H=(h-W.noon())*PI/12;return[-Math.cos(dl)*Math.sin(H),Math.sin(f)*Math.sin(dl)+Math.cos(f)*Math.cos(dl)*Math.cos(H),Math.cos(H)*Math.cos(dl)*Math.sin(f)-Math.sin(dl)*Math.cos(f)]},
    day(){const dl=-.40928*Math.cos(2*PI*(W.doy+10)/365);return Math.acos(clamp((-.0145-Math.sin(.5632)*Math.sin(dl))/(Math.cos(.5632)*Math.cos(dl)),-1,1))*12/PI},
    sunset(){return W.noon()+W.day()},sunrise(){return W.noon()-W.day()},
    // the plan of one day: list of [from hour, to hour, look], the rest is the day's base look
    plan(i){const n=W.now,k=n.y+'-'+n.m+'-'+n.d+'-'+i;if(PL&&pk===k)return PL;pk=k;const r=rg((n.y*372+n.m*31+n.d)*97+i*7919),C=CLIM.months[n.m-1],P={ev:[],base:'clear',dT:(r()-.5)*4},wetDay=r()<W.clim('days')/30.4&&C.days>0;/* June-September: never */for(let q=0;q<3;q++)r();
      if(wetDay){P.base=r()<.6?'scattered':'overcast';P.dT-=1.5;const mm=C.days>.3?C.mm/C.days:4,N=1+Math.floor(r()*3),th=r()<W.clim('thunder');let h=r()*7;
        for(let q=0;q<N;q++){const L=1.6+r()*3.2,s=mm*(.4+r()*1.4),g=th&&q===0?'storm':s>17?'pour':s>7?'rain':'drizzle';P.ev.push([h-1,h,'overcast'],[h,h+L*.25,g==='drizzle'?g:'rain'],[h+L*.25,h+L*.8,g],[h+L*.8,h+L,'drizzle'],[h+L,h+L+.8,'overcast']);h+=L+1.5+r()*5;if(h>22)break}}
      else{const q=r();if(q<W.clim('sharav')/30.4){P.base='sharav';P.dT=8+r()*4}else{const c=W.clim('cloud'),z=r();P.base=z<c*.3?'overcast':z<c?'scattered':z<c+.32?'few':'clear'}
        if(P.base!=='sharav'&&r()<W.clim('fog')/30.4)P.ev.push([3.5,W.sunrise()+1.6,'fog'])}
      return PL=P},
    at(h,i){const P=W.plan(i===undefined?idx:i);let l=P.base;for(const e of P.ev)if(h>=e[0]&&h<e[1])l=e[2];return l},
    name(){return HE[W.look]||HE.few},
    step(dt){const h=game.hour||12;if(lh>=0&&lh-h>12)idx++;else if(lh>=0&&h-lh>12&&idx)idx--;lh=h;if((tT-=dt)<0){tT=60;const t=today();if(t.d!==T0.d)idx=0;T0=t;if(W.sel==='live')ask()}
      const L=W.live&&performance.now()-W.liveT<45*6e4?W.live:null;W.look=K[W.sel]?W.sel:W.sel==='live'&&L?L.look:W.at(h);
      const T=K[W.look],p=T[2]?clamp(W.power,.3,1.6):1,j=W.jump,k=j?1:Math.min(1,dt*.05),q=(a,b,m)=>a+(b-a)*(m&&!j?Math.min(1,k*m):k);W.jump=0;
      // a mist lies over the night lamps on some evenings (light beams only)
      W.mist=T[2]||T[4]?0:((W.doy*7+idx*13)%10)/10<.45?.6:0;
      W.cov=q(W.cov,T[0]);W.haze=q(W.haze,T[1]+W.mist*nightF*.8);W.rain=q(W.rain,Math.min(1.25,T[2]*p),2.2);W.fog=q(W.fog,W.sel==='fog'?T[3]:0);/* v168: Amit wants to see everything: fog only when it is picked by hand */W.dust=q(W.dust,T[4]);W.dark=q(W.dark,T[6]);if(W.rain<.004&&!T[2])W.rain=0;
      const wd=W.windSet!=null?W.windSet:L&&W.sel==='live'?L.wind:T[5]*(.85+.15*Math.sin(game.time*.13));W.wind=q(W.wind,wd);{const a=T[4]?2.6:.18+Math.sin(game.time*.011)*.3;W.wx=Math.cos(a);W.wz=Math.sin(a)*.8}
      const hi=W.clim('hi'),lo=W.clim('lo'),c=.5-.5*Math.cos((h-3.2)/ (h<14.5&&h>3.2?11.3:12.7)*PI),P=W.plan(idx),t=L&&W.sel==='live'?L.temp:lo+(hi-lo)*(h>3.2&&h<14.5?c:.5+.5*Math.cos(((h+24-14.5)%24)/12.7*PI))+(K[W.sel]?(T[4]?9:0):P.dT)-(T[2]?2.5:T[3]?1.5:0);W.temp+=(t-W.temp)*(j?1:Math.min(1,dt*.05));
      // the ground: wet within half a minute of rain, dry again after 2-4 game hours (sun and warmth help)
      if(W.rain>.02){W.wet=Math.min(1,W.wet+dt*(.01+.09*W.rain));W.pud=Math.min(clamp(W.rain*1.25,.12,1),W.pud+dt*(.002+.022*W.rain))}
      else{const d=(.35+Math.max(0,W.temp-8)*.04)*(1.4-nightF*.8-W.dark*.6);W.pud=Math.max(0,W.pud-dt*.0042*d);if(W.pud<.35)W.wet=Math.max(0,W.wet-dt*.0065*d)}
      if(j&&T[2]){W.wet=1;W.pud=clamp(T[2]*1.1,.2,1)}else if(j&&!T[2]){W.wet=W.pud=0}
      W.flash=Math.max(0,W.flash-dt*5)}};
  // how fast careful drivers go, and how much daylight is missing (lights on)
  W.road=()=>1-.12*W.wet-.2*Math.min(1,W.rain)-.3*W.fog-.1*W.dust;W.dim=()=>Math.max(nightF,INTON?0:Math.min(1,Math.max(W.dark*1.15-.1,W.fog*.95,W.rain>.05?.6:0)));
  W.icon=()=>{const n=W.name()[1];return nightF>.5&&(W.look==='clear'||W.look==='few')?'🌙':n};
  // WMO weather codes -> looks
  const code=(c,cl,mm)=>c===0?'clear':c===1?'few':c===2?'scattered':c===3?'overcast':c===45||c===48?'fog':c>=51&&c<=57?'drizzle':c===61||c===80||c===66?(mm>2.5?'rain':'drizzle'):c===63||c===81?'rain':c===65||c===67||c===82?'pour':c>=95?'storm':c>=71&&c<=86?'rain':cl>75?'overcast':cl>40?'scattered':'few';
  let busy=false,last=-1e9;W.code=code;
  function ask(){if(busy||performance.now()-last<9*6e4)return;busy=true;last=performance.now();const A=typeof AbortController!=='undefined'?new AbortController():null,to=setTimeout(()=>A&&A.abort(),9000);
    fetch('https://api.open-meteo.com/v1/forecast?latitude=32.27&longitude=34.89&current=weather_code,precipitation,cloud_cover,wind_speed_10m,temperature_2m',{signal:A?A.signal:undefined,credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>{if(!r.ok)throw Error('http '+r.status);return r.json()}).then(j=>{const c=j.current;if(!c||typeof c.weather_code!=='number')throw Error('no data');
      W.live={look:code(c.weather_code,+c.cloud_cover||0,(+c.precipitation||0)*4),temp:+c.temperature_2m,wind:Math.max(.5,(+c.wind_speed_10m||0)/3.6)};W.liveT=performance.now();W.liveErr=''}).catch(e=>{W.liveErr=String(e&&e.message||e);last=performance.now()-7*6e4}).then(()=>{clearTimeout(to);busy=false;if(W.onLive)W.onLive()})}
  if(!K[W.sel]&&W.sel!=='live')W.sel='auto';if(W.sel==='live')setTimeout(ask,1500);
  return window.__WX=W})();
/* ---------- v155: the seasons ----------
   SEAS (window.__SEAS): what the date does to the town. U = [wild ground green 0-1, dust on the leaves, -, -] and F = flowers [yellow, white, red anemones, sea squill]
   go to the ground shaders (eyterrain, eyground3d, wild); BL[variant] = two blossoms per tree kind [r,g,b,share]: jacarandas purple in May-June and flame trees
   red in June-July (variant 2), almond blossom in late January-February (a share of the small trees, variant 3). Dates: usual flowering times on the Sharon. */
const SEAS=(()=>{const tz=(d,a,b,c,e)=>{if(d<a-1)d+=365;return d<a?0:d<b?(d-a)/(b-a):d<=c?1:d<e?(e-d)/(e-c):0};
  const v=()=>[new THREE.Vector4(1,1,1,0),new THREE.Vector4(1,1,1,0)],S={U:{value:new THREE.Vector4()},F:{value:new THREE.Vector4()},BL:[v(),v(),v(),v(),v(),v()],fruit:0,wash:0,d:-1,
    // GLSL shared by near leaves and far tree pictures: b1,b2 = the blossoms of this kind, p = where the tree stands
    GL:'vec4 wcBh(vec3 p,vec4 b1,vec4 b2){float h=fract(sin(dot(floor(p.xz*2.),vec2(12.9898,78.233)))*43758.5453);return h<b1.a?vec4(b1.rgb,1.):h>1.-b2.a?vec4(b2.rgb,1.):vec4(0.);}',
    FR:'if(vBl.a>.5){float bl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vBl.rgb*clamp(.35+bl*4.5,.4,1.3),.86);}',
    step(){const d=WX.doy;if(WX.wet>.6)S.wash=1;else S.wash=Math.max(0,S.wash-.00002);const g=tz(d,308,350,96+365,132+365)||tz(d,-60,-15,96,132);S.U.value.x=g;S.U.value.y=Math.max(0,tz(d,140,205,300,330)*(1-S.wash*.9));if(d===S.d&&S.done)return;S.d=d;S.done=1;
      S.U.value.z=tz(d,45,75,112,130);S.F.value.set(tz(d,45,75,112,130),tz(d,20,45,100,125),tz(d,22,40,66,82),tz(d,235,255,290,306));
      S.BL[2][0].set(.38,.27,.60,.42*tz(d,118,134,166,184));S.BL[2][1].set(.72,.10,.035,.24*tz(d,148,164,205,226));S.BL[3][0].set(.93,.80,.83,.16*tz(d,18,28,52,66));S.fruit=tz(d,300,345,105+365,140+365)||tz(d,-65,-20,105,140)}};
  return window.__SEAS=S})();
