/* ---------- cars update ---------- */
const parked=[];
function parkCars(){
  for(let k=0;k<54;k++){const z=Math.floor(sr()*2),i=Math.floor(sr()*(N+1)),j=Math.floor(sr()*N),u=srr(16,48),s=sr()<.5?1:-1;let o;
    if(z)o={x:roadC(i)+s*6.75,z:roadC(j)+u,h:s>0?PI:0};else o={x:roadC(j)+u,z:roadC(i)+s*6.75,h:s>0?PI/2:-PI/2};
    if(parked.some(q=>hyp(q.x-o.x,q.z-o.z)<7))continue;const e=sr();o.id=parkPick(e);o.col=o.id==='van'?'#e9ebe8':spick(carCols);parked.push(o)}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(blockType(i,j)==='L'||blockType(i,j)==='G'){const c=blockC(i,j);for(let q=0;q<(blockType(i,j)==='L'?5:2);q++)parked.push({x:c.x-16.5+Math.floor(sr()*11)*3,z:c.z+17.5*(blockType(i,j)==='G'?1:sr()<.5?1:-1),h:sr()<.5?0:PI,id:spick(CIVIL),col:spick(carCols)})}
  parked.push({x:SPOT.police.x-8,z:SPOT.police.z+2,h:PI/2,id:'police'},{x:SPOT.hospital.x+9,z:SPOT.hospital.z+2,h:PI/2,id:CT.c_amb?'c_amb':'taxi'},{x:-281,z:-176,h:0,id:'sport',col:'#e6783a'});
}
function updateParked(){for(const p of parked){const d=hyp(p.x-focus.x,p.z-focus.z);if(p.c&&(p.c.gone||p.c.dead&&game.time-(p.c.deadT||0)>30))p.c=null;if(!p.c&&d<165&&(d>70||!game.warm)){if(!cars.some(c=>hyp(c.x-p.x,c.z-p.z)<4.4)){p.c=newCar(p.id,p.x,p.z,p.h,p.col?{col:p.col}:{});p.c.sleep=true;if(p.dress)p.dress(p.c)}}else if(p.c&&!p.c.mine&&!p.c.keep&&d>185){removeCar(p.c);p.c=null}}}
function updateCars(dt){
  let tr=0;ISR.update(dt);INT.update(dt);FAC3.update(dt);GLASS.update(dt);NAV.update(dt);WCCULL();try{window.__wcPreUp&&__wcPreUp(renderer,scene)}catch(e){}EXTRA.update(dt);WILD.update(dt);LIFE.update(dt);EYC.update(dt);try{window.__FOLW&&__FOLW.update(dt)}catch(e){if(!window.__folErr){window.__folErr=1;console.warn('FOLW',e)}}EXTRA2.update(dt);FX114.update(dt);CRW.update(dt);RAIN.update(dt);LIFEWX.update(dt);CATS.update(dt);V46.update(dt);try{RCAR.update(dt)}catch(e){if(!window.__rcErr){window.__rcErr=1;console.warn('RCAR',e)}}
  for(const c of cars.slice()){if(c.gone)continue;if(c.remote)continue;
    if(c.autoClose>0){c.autoClose-=dt;if(c.autoClose<=0)c.doorT=0}
    if(c.held>0&&c.ai&&!c.dead){c.held-=dt;c.inT=0;c.inS=0;c.inH=true;if(c.ai.mode==='traffic')tr++;c.vx*=Math.exp(-7*dt);c.vz*=Math.exp(-7*dt)}
    else if(c.ai&&!c.dead){if(c.ai.mode==='traffic'){tr++;updateTrafficCar(c,dt)}else if(c.ai.mode==='cop')updateCopCar(c,dt);else if(c.ai.mode==='race')updateRacer(c,dt);else if(c.ai.mode==='road')ISR.drive(c,dt)}
    if(c.gone)continue;
    const d=pd(c);if(!c.keep&&c!==player.car){if((c.traffic||c.cop)&&!c.mine&&d>205){removeCar(c);continue}if(c.mine&&d>320){removeCar(c);continue}if(c.dead&&c.smk<=.1&&(d>60||!onScreen(c.x,c.z))){removeCar(c);continue}if(c.dead&&c.y<-1&&d>20){removeCar(c);continue}}
    stepCar(c,dt);
  }
  collideCars();
  game.tT=(game.tT||0)-dt;if(game.tT<=0&&tr<TRAFFIC){game.tT=.15;spawnTraffic()}
  game.pT=(game.pT||0)-dt;if(game.pT<=0){game.pT=.5;updateParked()}
}

