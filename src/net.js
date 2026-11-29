/* ---------- NET: free serverless multiplayer for the stand-alone app (no Claude "room" there).
   Players find each other through public WebTorrent trackers (plain WebSocket, used only to swap WebRTC offers/answers),
   then talk directly over WebRTC data channels (full mesh, up to 20). Same shape as the Claude room API, so mp.js can use either:
   NET.join(name) -> {emit, on, presence, onPeers, leave} ---------- */
const NET=(()=>{
  const TRACKERS=window.__WC_TRACKERS||['wss://tracker.openwebtorrent.com','wss://tracker.webtorrent.dev','wss://tracker.btorrent.xyz'];
  const ICE=window.__WC_ICE||[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}];
  const AB='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',rid=n=>{let s='';for(let i=0;i<n;i++)s+=AB[Math.floor(Math.random()*AB.length)];return s};
  const ME=rid(20),OFFERS=10,REANNOUNCE=25000,STALE=15000;
  const ok=typeof RTCPeerConnection!=='undefined'&&typeof WebSocket!=='undefined';
  async function ihash(s){try{const b=await crypto.subtle.digest('SHA-1',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,20)}
    catch(e){let h1=0x811c9dc5,h2=0x1234567;for(let i=0;i<s.length;i++){h1=Math.imul(h1^s.charCodeAt(i),16777619);h2=Math.imul(h2^s.charCodeAt(i),2246822519)}return((h1>>>0).toString(16).padStart(8,'0')+(h2>>>0).toString(16).padStart(8,'0')+'0000').slice(0,20)}}
  const gathered=pc=>new Promise(res=>{if(pc.iceGatheringState==='complete')return res();const t=setTimeout(res,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);res()}})});
  function join(name){
    let alive=true,ih=null,mine=null,peersCb=null,closeCb=null,dirty=false;const P=new Map(),H=new Map(),socks=[],timers=[];
    const say=(c,o)=>{try{if(c.dc&&c.dc.readyState==='open')c.dc.send(JSON.stringify(o))}catch(e){}};
    const list=()=>{const a=[{peer:ME,sameTab:true,kind:'viewer',presence:mine}];for(const[id,c]of P)if(c.dc&&c.dc.readyState==='open')a.push({peer:id,kind:'viewer',presence:c.pres||null});return a};
    const kill=c=>{try{c.dc&&c.dc.close()}catch(e){}try{c.pc.close()}catch(e){}};
    function drop(id,c){const cur=P.get(id);if(cur&&(!c||cur===c)){P.delete(id);kill(cur);dirty=true}}
    function wire(id,pc,oid,dc){const c={pc,dc:null,oid,pres:null,seen:Date.now()};
      const bind=d=>{c.dc=d;d.onopen=()=>{const cur=P.get(id);
          if(cur&&cur!==c&&cur.dc&&cur.dc.readyState==='open'){ // both sides opened a link: keep the one with the smaller offer id (both agree)
            if(cur.oid<c.oid){kill(c);return}kill(cur)}
          P.set(id,c);c.seen=Date.now();if(mine)say(c,{t:'p',d:mine});dirty=true};
        d.onmessage=e=>{c.seen=Date.now();let m;try{m=JSON.parse(e.data)}catch(x){return}if(P.get(id)!==c)return;
          if(m.t==='p'){c.pres=m.d;dirty=true}else if(m.t==='e'){const L=H.get(m.k);if(L)for(const f of L)try{f({data:m.d,peer:id,sameTab:false})}catch(x){console.warn(x)}}};
        d.onclose=()=>drop(id,c)};
      if(dc)bind(dc);else pc.ondatachannel=e=>bind(e.channel);
      pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')drop(id,c)};
      if(!P.has(id))P.set(id,c);return c}
    // ---- trackers
    function tracker(url){const T={url,ws:null,offers:new Map(),tries:0};socks.push(T);
      const send=o=>{try{if(T.ws&&T.ws.readyState===1)T.ws.send(JSON.stringify(o))}catch(e){}};
      async function announce(){if(!alive||!T.ws||T.ws.readyState!==1)return;
        for(const[oid,o]of T.offers)if(!o.used){try{o.pc.close()}catch(e){}T.offers.delete(oid)}
        const offers=[];await Promise.all(Array.from({length:OFFERS},async()=>{try{const pc=new RTCPeerConnection({iceServers:ICE}),dc=pc.createDataChannel('wc',{ordered:false,maxRetransmits:0});
            await pc.setLocalDescription(await pc.createOffer());await gathered(pc);const oid=rid(20);T.offers.set(oid,{pc,dc,used:false});offers.push({offer_id:oid,offer:{type:'offer',sdp:pc.localDescription.sdp}})}catch(e){}}));
        if(!alive)return;send({action:'announce',info_hash:ih,peer_id:ME,numwant:offers.length,offers,event:'started',uploaded:0,downloaded:0,left:0})}
      function open(){if(!alive)return;let ws;try{ws=new WebSocket(url)}catch(e){return}T.ws=ws;
        ws.onopen=()=>{T.tries=0;announce();for(const d of[4000,10000,18000])timers.push(setTimeout(announce,d))};
        ws.onclose=()=>{if(!alive)return;T.ws=null;T.tries++;timers.push(setTimeout(open,Math.min(60000,3000*T.tries)))};
        ws.onerror=()=>{};
        ws.onmessage=async e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(!alive||m.info_hash!==ih||!m.peer_id||m.peer_id===ME)return;
          const id=m.peer_id;
          if(m.offer&&m.offer_id){const cur=P.get(id);if(cur&&cur.dc&&cur.dc.readyState==='open')return;if(P.size>=24)return;
            try{const pc=new RTCPeerConnection({iceServers:ICE});wire(id,pc,m.offer_id,null);await pc.setRemoteDescription(m.offer);await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);
              send({action:'announce',info_hash:ih,peer_id:ME,to_peer_id:id,offer_id:m.offer_id,answer:{type:'answer',sdp:pc.localDescription.sdp}})}catch(x){console.warn('net answer',x)}}
          else if(m.answer&&m.offer_id){const o=T.offers.get(m.offer_id);if(!o||o.used)return;const cur=P.get(id);if(cur&&cur.dc&&cur.dc.readyState==='open')return;
            o.used=true;T.offers.delete(m.offer_id);try{wire(id,o.pc,m.offer_id,o.dc);await o.pc.setRemoteDescription(m.answer)}catch(x){console.warn('net offer',x)}}};
        T.announce=announce}
      open();return T}
    // ---- housekeeping: re-announce, stale peers, throttled peer list (10x/s)
    timers.push(setInterval(()=>{for(const T of socks)T.announce&&T.announce()},REANNOUNCE));
    timers.push(setInterval(()=>{const now=Date.now();for(const[id,c]of P){if(c.dc&&c.dc.readyState==='open'){if(now-c.seen>STALE)drop(id,c)}else if(now-c.seen>20000)drop(id,c)}
      for(const[,c]of P)if(c.dc&&c.dc.readyState==='open'&&now-c.ping>4000||c.ping===undefined){c.ping=now;say(c,{t:'k'})}},2000));
    timers.push(setInterval(()=>{if(dirty&&peersCb){dirty=false;try{peersCb({peers:list()})}catch(e){console.warn(e)}}},100));
    const ready=ihash('white-city:'+name).then(h=>{ih=h;if(alive)for(const u of TRACKERS)tracker(u)});
    return{
      presence(o){mine=o;dirty=true;const s=JSON.stringify({t:'p',d:o});for(const[,c]of P)try{if(c.dc&&c.dc.readyState==='open')c.dc.send(s)}catch(e){}return Promise.resolve()},
      emit(k,d){const s=JSON.stringify({t:'e',k,d});for(const[,c]of P)try{if(c.dc&&c.dc.readyState==='open')c.dc.send(s)}catch(e){}return Promise.resolve()},
      on(k,f){if(!H.has(k))H.set(k,[]);H.get(k).push(f)},
      onPeers(f,onClose){peersCb=f;closeCb=onClose||null;dirty=true},
      leave(){alive=false;for(const t of timers){clearInterval(t);clearTimeout(t)}for(const T of socks){try{T.ws&&T.ws.close()}catch(e){}for(const[,o]of T.offers)try{o.pc.close()}catch(e){}}for(const[,c]of P)kill(c);P.clear();if(closeCb)try{closeCb()}catch(e){}return Promise.resolve()},
      get size(){let n=0;for(const[,c]of P)if(c.dc&&c.dc.readyState==='open')n++;return n},ready};
  }
  return{ok,me:ME,join};
})();
