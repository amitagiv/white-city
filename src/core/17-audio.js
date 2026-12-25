/* ---------- audio ---------- */
const AU={ctx:null,on:true,eng:null,st:0};
const STATIONS=['רדיו כבוי','גלי חול','הרחוב 99','תחנת הלילה'];
function audioInit(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  try{
    const c=AU.ctx=new A();AU.master=c.createGain();AU.master.gain.value=AU.on?.6*(window.__VOL===undefined?1:window.__VOL):0;AU.master.connect(c.destination);
    const len=c.sampleRate,b=AU.noise=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    const eg=c.createGain();eg.gain.value=0;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;lp.connect(eg);eg.connect(AU.master);
    const o1=c.createOscillator(),o2=c.createOscillator();o1.type='sawtooth';o2.type='square';o1.connect(lp);const g2=c.createGain();g2.gain.value=.35;o2.connect(g2);g2.connect(lp);o1.start();o2.start();AU.eng={eg,lp,o1,o2};
    const sg=c.createGain();sg.gain.value=0;const so=c.createOscillator();so.type='triangle';so.connect(sg);sg.connect(AU.master);so.start();AU.siren={sg,so};
    const skg=c.createGain();skg.gain.value=0;const ns=c.createBufferSource();ns.buffer=b;ns.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=2.5;ns.connect(bp);bp.connect(skg);skg.connect(AU.master);ns.start();AU.skid=skg;
    AU.music=c.createGain();AU.music.gain.value=0;AU.music.connect(AU.master);AU.next=0;AU.step=0;
  }catch(e){AU.ctx=null}
}
function tone(f,t,d,type,v,dest,f2){const c=AU.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g);g.connect(dest||AU.master);o.start(t);o.stop(t+d+.02)}
function noise(t,d,v,freq,type,dest){const c=AU.ctx;if(!c)return;const s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;const f=c.createBiquadFilter();f.type=type||'lowpass';f.frequency.value=freq;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(f);f.connect(g);g.connect(dest||AU.master);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
function sfx(n,x,z){if(window.__VIBF&&x===undefined)window.__VIBF(n);
  if(!AU.ctx||!AU.on)return;let v=1;if(x!==undefined){const d=hyp(x-focus.x,z-focus.z);if(d>110)return;v=1/(1+d*.06)}
  const t=AU.ctx.currentTime;
  if(n==='pistol'){noise(t,.16,.55*v,2600);tone(180,t,.1,'square',.2*v,null,50)}
  else if(n==='smg'){noise(t,.09,.4*v,3200);tone(220,t,.06,'square',.14*v,null,70)}
  else if(n==='shotgun'){noise(t,.34,.75*v,1500);tone(110,t,.2,'square',.28*v,null,35)}
  else if(n==='punch'){noise(t,.09,.5*v,600);tone(120,t,.09,'sine',.4*v,null,50)}
  else if(n==='swing')noise(t,.08,.16*v,1200,'bandpass');
  else if(n==='crash'){noise(t,.35,.6*v,1400);tone(90,t,.2,'sawtooth',.25*v,null,40)}
  else if(n==='bump')noise(t,.14,.3*v,700);
  else if(n==='boom'){noise(t,1.3,1*v,420);tone(70,t,.9,'sine',.9*v,null,22)}
  else if(n==='cash'){tone(880,t,.09,'square',.09);tone(1320,t+.08,.16,'square',.09)}
  else if(n==='pick'){tone(520,t,.08,'triangle',.22);tone(780,t+.07,.14,'triangle',.22)}
  else if(n==='reload'){noise(t+.1,.05,.3,2600,'bandpass');noise(t+.55,.06,.35,1800,'bandpass');tone(220,t+.6,.05,'square',.08)}
  else if(n==='rifle'){noise(t,.14,.55*v,3000);tone(170,t,.1,'square',.2*v,null,48)}
  else if(n==='copen'){noise(t,.05,.3*v,1900);tone(210,t+.01,.05,'square',.08*v,null,120);noise(t+.07,.32,.07*v,900,'bandpass')}
  else if(n==='cwin')tone(150,t,.9,'sawtooth',.03*v,null,175);
  else if(n==='door'){noise(t,.1,.35,500);tone(140,t+.03,.08,'square',.12,null,60)}
  else if(n==='horn'){tone(392,t,.4,'sawtooth',.11*v);tone(494,t,.4,'sawtooth',.11*v)}
  else if(n==='win'){[523,659,784,1047].forEach((f,k)=>tone(f,t+k*.13,.35,'triangle',.22))}
  else if(n==='fail'){[392,330,262,196].forEach((f,k)=>tone(f,t+k*.17,.35,'triangle',.2))}
  else if(n==='star'){tone(660,t,.12,'sawtooth',.07);tone(440,t+.12,.16,'sawtooth',.07)}
  else if(n==='slide'){noise(t,.32,.16*v,900,'bandpass');noise(t+.3,.05,.3*v,420)}
  else if(n==='glass'){noise(t,.05,.5*v,5200,'highpass');noise(t+.02,.5,.34*v,6800,'highpass');for(let k=0;k<9;k++)tone(2100+Math.random()*4200,t+.02+k*.035+Math.random()*.05,.09,'triangle',.07*v)}
  else if(n==='crackg'){noise(t,.03,.4*v,4200,'highpass');tone(2900,t,.05,'triangle',.12*v,null,1500)}
  else if(n==='click')tone(300,t,.04,'square',.08);
}
const mf=m=>440*Math.pow(2,(m-69)/12);
function musicTick(){
  const c=AU.ctx;if(!c||!AU.music)return;const s=AU.st,on=player.car&&s&&game.mode==='play';
  AU.music.gain.setTargetAtTime(on?.32:0,c.currentTime,.15);if(!on){AU.next=0;return}
  if(AU.next<c.currentTime)AU.next=c.currentTime+.06;
  const bpm=[0,104,122,78][s],st=60/bpm/4;
  while(AU.next<c.currentTime+.25){
    const t=AU.next,k=AU.step%16,bar=Math.floor(AU.step/16)%4,M=AU.music;
    if(s===1){const ch=[[57,60,64],[55,59,62],[53,57,60],[55,59,62]][bar];if(k%8===0)tone(130,t,.18,'sine',.9,M,42);if(k%8===4)noise(t,.14,.35,2200,'bandpass',M);if(k%4===2)ch.forEach(n=>tone(mf(n+12),t,.13,'triangle',.18,M));if([0,3,6,10,12].includes(k))tone(mf(ch[0]-24),t,.24,'triangle',.5,M);if(bar%2&&k%3===0)tone(mf([76,74,72,69,67,69][k/3|0]),t,.2,'square',.06,M)}
    else if(s===2){const r=[45,45,48,43][bar];if(k%4===0)tone(150,t,.16,'sine',1,M,40);if(k%4===2)noise(t,.05,.25,7000,'highpass',M);if(k%8===4)noise(t,.15,.4,1800,'bandpass',M);if(k%2===1)tone(mf(r),t,.12,'sawtooth',.22,M);if([0,3,6,8,11,14].includes(k))[0,3,7].forEach(n=>tone(mf(r+24+n),t,.1,'sawtooth',.07,M))}
    else{const ch=[[50,57,60,65],[48,55,59,64],[46,53,57,62],[45,52,55,61]][bar];if(k===0)ch.forEach(n=>tone(mf(n+12),t,1.9,'sine',.16,M));if(k===0||k===10)tone(110,t,.2,'sine',.8,M,40);if(k===4||k===12)noise(t,.18,.2,1400,'bandpass',M);if(k%2===0)noise(t,.03,.08,8000,'highpass',M);if([3,6,11,14].includes(k))tone(mf(ch[k%4]+24),t,.5,'triangle',.11,M)}
    AU.step++;AU.next+=st;
  }
}
function audioFrame(dt){
  const c=AU.ctx;if(!c||!AU.eng)return;const t=c.currentTime,p=player.car,play=game.mode==='play';
  if(p&&play&&!p.dead){const v=Math.abs(p.vf||0),g=(v%11)/11,r=.25+Math.min(v/p.t.max,1)*.35+g*.4;AU.eng.o1.frequency.setTargetAtTime(45+r*95,t,.05);AU.eng.o2.frequency.setTargetAtTime(22+r*48,t,.05);AU.eng.lp.frequency.setTargetAtTime(260+r*700+(Math.abs(p.throttle)>.1?350:0),t,.08);AU.eng.eg.gain.setTargetAtTime(.09+Math.abs(p.throttle)*.05,t,.08);AU.skid.gain.setTargetAtTime(p.slip>4&&p.onG?Math.min(.16,(p.slip-4)*.025):0,t,.05)}
  else{AU.eng.eg.gain.setTargetAtTime(0,t,.06);AU.skid.gain.setTargetAtTime(0,t,.05)}
  let nd=1e9;if(play)for(const k of cars)if(k.cop&&k.siren&&!k.dead)nd=Math.min(nd,hyp(k.x-focus.x,k.z-focus.z));
  AU.siren.so.frequency.setTargetAtTime(720+Math.sin(game.time*5)*260,t,.04);AU.siren.sg.gain.setTargetAtTime(nd<120?.07/(1+nd*.05):0,t,.1);
  musicTick();
}

