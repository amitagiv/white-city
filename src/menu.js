/* ---------- v50: start menu — a slow cinematic flight along the coast behind a glass panel; play / continue / character / settings / controls ---------- */
const MENU=(()=>{
  const st=document.createElement('style');st.textContent=`
#menu{background:linear-gradient(to left,rgba(6,18,28,.9),rgba(6,18,28,.55) 38%,rgba(6,18,28,0) 70%)!important}
#menu .in{gap:14px!important}
#menu h1{text-shadow:0 6px 40px rgba(0,0,0,.45);animation:wcIn 1.2s ease-out both}
#menu h1 span{background:linear-gradient(90deg,#3cc4c6,#8fe8ff,#3cc4c6);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:wcSh 6s linear infinite}
#menu p{animation:wcIn 1.2s .2s ease-out both;opacity:.92}
#menu .btns{animation:wcIn 1.2s .35s ease-out both}
#menu .btns button{min-width:150px;border-radius:12px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:transform .15s,background .15s}
#menu .btns button:hover{transform:translateY(-2px)}
#menu #keys1{display:none;background:rgba(6,18,28,.55);padding:12px;border-radius:12px}
#menu.wckeys #keys1{display:grid}
#wcmtag{font:600 13px system-ui,sans-serif;opacity:.7;letter-spacing:.02em}
@keyframes wcIn{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}
@keyframes wcSh{to{background-position:-200% 0}}`;document.head.appendChild(st);
  const mk=(box,t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=e=>{e.preventDefault();f(b)};box.appendChild(b);return b};
  const box=document.querySelector('#menu .btns');
  if(box){mk(box,'👤 עיצוב דמות',()=>{try{V46.panel(true)}catch(e){}});
    mk(box,'⚙️ הגדרות',()=>{try{__EXTRA.settings(true)}catch(e){}});
    mk(box,'🎮 שליטה',()=>{document.getElementById('menu').classList.toggle('wckeys')});
    const tg=document.createElement('div');tg.id='wcmtag';tg.textContent='גרסה 193 · עולם פתוח · אבן יהודה והשרון';box.parentNode.insertBefore(tg,box.nextSibling)}
  // v192: the game opens without the start menu, so what it offered is in the pause menu (II / Esc)
  const pb=document.querySelector('#pause .btns');
  if(pb){mk(pb,'👤 עיצוב דמות',()=>{setPause(false);try{V46.panel(true)}catch(e){}});
    mk(pb,'⚙️ הגדרות',()=>{setPause(false);try{__EXTRA.settings(true)}catch(e){}});
    mk(pb,'🆕 משחק חדש',b=>{if(!b.t||performance.now()-b.t>5000){b.t=performance.now();b.textContent='למחוק ולהתחיל מחדש? לחצו שוב';setTimeout(()=>{b.textContent='🆕 משחק חדש'},5000);return}b.t=0;b.textContent='🆕 משחק חדש';show('pause',false);startGame(null)})}
  // the menu never holds the mouse
  setInterval(()=>{if(game.mode==='menu'&&document.pointerLockElement)try{document.exitPointerLock()}catch(e){}},300);
  // cinematic camera: a loop over the coast, the beach, the marina and out over the waves
  const K=[[-330,26,-160,-120,4,-40],[-420,14,20,-200,2,60],[-360,9,180,-120,1,120],[-260,30,300,-60,4,120],[-150,60,240,40,10,0],[-300,22,-60,-120,2,-120]];
  const p=new THREE.Vector3(),q=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3();
  function cam(c){const t=performance.now()/1000/14,n=K.length,i=Math.floor(t)%n,j=(i+1)%n,u=t-Math.floor(t),s=u*u*(3-2*u);
    p.set(K[i][0],K[i][1],K[i][2]).lerp(a.set(K[j][0],K[j][1],K[j][2]),s);q.set(K[i][3],K[i][4],K[i][5]).lerp(b.set(K[j][3],K[j][4],K[j][5]),s);
    c.position.copy(p);c.up.set(0,1,0);c.lookAt(q);c.updateMatrixWorld(true)}
  return{cam,t:q}})();
