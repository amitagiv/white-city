const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const N=+process.argv[2]||4;const pages=[];
for(let i=0;i<N;i++){const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',i,e.message));p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log('c',i,m.text().slice(0,150))});await p.goto('http://localhost:8080/nettest.html');pages.push(p)}
const t0=Date.now();
await Promise.all(pages.map((p,i)=>p.evaluate(i=>{window.R=NET.join('wc-world-TEST01');window.L=[];window.E=[];R.onPeers(ch=>{window.L=ch.peers});R.on('hit',m=>E.push(m.data));setInterval(()=>R.presence({v:1,x:i,t:Date.now()}),50)},i)));
for(let s=0;s<60;s++){await new Promise(r=>setTimeout(r,1000));const c=await Promise.all(pages.map(p=>p.evaluate(()=>L.filter(q=>!q.sameTab&&q.presence).length)));if(c.every(x=>x===N-1)){console.log('all connected after',(Date.now()-t0)/1000,'s',c);break}if(s%5==4)console.log(s+1,'s',c)}
await pages[0].evaluate(()=>R.emit('hit',{to:'x',d:5}));await new Promise(r=>setTimeout(r,500));
console.log('hits received',await Promise.all(pages.map(p=>p.evaluate(()=>E.length))));
await pages[1].evaluate(()=>R.leave());await new Promise(r=>setTimeout(r,1500));
console.log('after one leaves',await Promise.all(pages.map(p=>p.evaluate(()=>L.filter(q=>!q.sameTab).length))));
await b.close();process.exit(0)})();
